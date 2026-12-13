#!/usr/bin/env node
/**
 * Build the price index data.
 *
 * ## Why this is a build step
 *
 * The price index is computed from `src/data/registrySnapshot.ts`, which is 392 KB and
 * deliberately kept out of the browser bundle — it is a maintainer artifact, not app state.
 * The page still has to show the numbers, so the computation is projected into a small
 * generated module that both renderers import.
 *
 * Doing the projection at build time also means the page cannot disagree with itself: the
 * React page and the prerendered document read the same constant, computed once, by the same
 * function the tests exercise.
 *
 * ## What it holds
 *
 * The level (median input and output price, with the counts it was taken over) and the
 * largest moves in each direction. The full 114-change ledger stays in the snapshot; putting
 * it in the bundle would cost more than the page is worth.
 *
 * Run:  node scripts/build-price-index.mjs
 */
import { register } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;
const OUT_TS = join(ROOT, 'src', 'data', 'priceIndexData.ts');
const OUT_JSON = join(ROOT, 'src', 'data', 'priceIndexData.json');

/**
 * The ledger, when this machine has it.
 *
 * Optional on purpose. The site must build on a machine that has never collected a price:
 * CI, a fresh clone, a contributor's laptop. When the database is absent the page keeps the
 * registry-only figures it has always shown — it does not fail, and it does not invent a
 * number. On the server the ledger is present, so the deployment gets the five-year block.
 *
 * Opened read-only: a build step must not be able to change the ledger.
 */
function readLedger() {
  const path =
    process.env.LEDGER_DB ||
    join(ROOT, '..', 'my assistant', 'jarvis', 'data', 'price_history.db');
  if (!existsSync(path)) return null;
  let db;
  try {
    db = new DatabaseSync(path, { readOnly: true });
    const totals = db
      .prepare(
        `SELECT COUNT(*) AS readings,
                COUNT(DISTINCT canonical_key) AS identities,
                COUNT(DISTINCT provider) AS providers,
                MIN(observed_on) AS firstDay,
                MAX(observed_on) AS lastDay
           FROM price_snapshots`
      )
      .get();
    const rows = db
      .prepare(
        `SELECT kind, source, detected_on AS detectedOn,
                model_key AS modelKey, canonical_key AS canonicalKey,
                from_value AS "from", to_value AS "to"
           FROM price_changes
          WHERE kind IN ('input','output')`
      )
      .all();
    return { totals, rows };
  } catch (error) {
    console.warn(`[price-index] ledger not read: ${error.message}`);
    return null;
  } finally {
    try {
      db?.close();
    } catch {
      /* already closed */
    }
  }
}

/**
 * The committed ledger block, for a machine that has no ledger of its own.
 *
 * The block is the five-year measurement, and the committed file is the source the SITE-02
 * static fallback reads for its boundary date. A build on a machine that has never collected a
 * price — CI, a fresh clone, the keeper's worktree — would otherwise replace that block with
 * `null`, and the rebuild would publish **less** than the build before it, which is the thing
 * the deploy script warns about.
 *
 * So the committed block is carried over: the registry part of the index is refreshed from the
 * snapshot this machine has, and the measurement history stays exactly as it was recorded.
 *
 * This is also what lets the keeper's daily catalogue pass be verified. It runs in a worktree
 * with no ledger, and it regenerated the index without one — which failed the site's own
 * `priceIndexDataDrift` check and made the keeper discard the whole pass, on 2026-11-27 and
 * every day since.
 */
export function committedLedger(path = OUT_JSON) {
  try {
    const previous = JSON.parse(readFileSync(path, 'utf8'));
    return previous?.ledger ?? null;
  } catch {
    return null;
  }
}

async function main() {
  // The TypeScript resolver has to be registered before the snapshot modules are imported.
  register('./lib/ts-resolve.mjs', import.meta.url);

  const { REGISTRY_SNAPSHOT } = await import(src('data/registrySnapshot.ts'));
  const { REFERENCE_PRICE_SNAPSHOT } = await import(src('data/referencePriceSnapshot.ts'));
  const { PROVIDER_PRICE_SNAPSHOT } = await import(src('data/providerPriceSnapshot.ts'));
  const { STATIC_PROVIDER_MODEL_IDS } = await import(src('data/providerModelIds.ts'));
  const { MODELS_DATA } = await import(src('data/modelsData.ts'));
  const { priceIndex } = await import(src('services/priceIndex.ts'));
  const { ledgerPriceIndex } = await import(src('services/priceIndexLedger.ts'));
  const { catalogueOnlyModels } = await import(src('services/catalogueOnly.ts'));

  const index = priceIndex(REGISTRY_SNAPSHOT, { limit: 10 });

  /**
   * Models a price catalogue lists but no provider's own endpoint hands us.
   *
   * These are deliberately NOT cards in the catalogue: a price-book row means "someone wrote this
   * down", not "the provider serves it today", and a card is a claim about the second thing. They
   * are published here, on the page whose subject is prices, labelled as catalogue entries — the
   * reader can see the coverage without the catalogue vouching for models it never reached.
   *
   * The rule itself lives in `src/services/catalogueOnly.ts` so it can be tested, and it is
   * per-provider: a model id is not a model. `claude-opus-5` on DeepInfra is a different offer
   * from `claude-opus-5` on Anthropic, so comparing ids across rails would drop the row that
   * matters most — the vendor whose own endpoint never listed the model.
   */
  const providerEndpoints = [
    ...Object.keys(PROVIDER_PRICE_SNAPSHOT.prices),
    ...Object.entries(STATIC_PROVIDER_MODEL_IDS).flatMap(([providerId, ids]) =>
      ids.map((id) => `${providerId}:${id}`)
    )
  ];

  const unlisted = catalogueOnlyModels({
    reference: REFERENCE_PRICE_SNAPSHOT,
    curated: MODELS_DATA,
    providerEndpoints,
    registryKeys: Object.keys(REGISTRY_SNAPSHOT.latest ?? {})
  });
  index.unlisted = unlisted;

  const ledger = readLedger();
  const carriedLedger = ledger ? null : committedLedger();
  index.ledger = ledger ? ledgerPriceIndex(ledger.totals, ledger.rows) : carriedLedger;

  const header = `/**
 * Price index data — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/build-price-index.mjs
 *
 * It is a projection of \`registrySnapshot.ts\`, which stays out of the bundle because it is
 * 392 KB of maintainer data. The page and the data cannot disagree: both renderers read this
 * constant, and the script computes it with the same \`priceIndex()\` the tests use.
 *
 * The numbers are a **level and a set of recorded movements**, not a time series. The
 * snapshot stores changes rather than full daily copies, so a historical median would be a
 * reconstruction — see the comment at the top of \`src/services/priceIndex.ts\`.
 *
 * Regenerate with:  npm run build:price-index
 */
import type { PriceIndex } from '../services/priceIndex';

export const PRICE_INDEX_DATA: PriceIndex = `;

  await writeFile(OUT_TS, `${header}${JSON.stringify(index, null, 2)};\n`, 'utf8');
  await writeFile(OUT_JSON, JSON.stringify(index, null, 2), 'utf8');

  console.log(
    `[price-index] ${index.changes} input-price changes across ${index.modelsChanged} models; ` +
      `median $${index.medianInput ?? '—'} per 1M input; ${index.priced} priced, ${index.free} free; ` +
      `${unlisted.length} catalogue-only` +
      (index.ledger
        ? `; ledger ${index.ledger.moves} moves over ${index.ledger.spanDays} days ` +
          `(${index.ledger.firstDay} → ${index.ledger.asOf})` +
          (carriedLedger
            ? ' — kept from the committed file: this machine has no ledger of its own'
            : '')
        : '; ledger not available')
  );
}

// Only a direct run writes the generated files. Importing this module for `committedLedger`
// — as scripts/buildPriceIndex.test.mjs does — used to rebuild and rewrite them as a side
// effect, which dirtied the tree on every `npm test`.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
