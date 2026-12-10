#!/usr/bin/env node
/**
 * Reference price import — the third-party catalogues, read out of Jarvis's price ledger.
 *
 * Run:  node scripts/import-reference-prices.mjs [--db <path>] [--quiet]
 *       npm run import:reference-prices
 *
 * ## Why this exists
 *
 * Most providers publish no machine-readable price at all — their prices live on a pricing
 * page, not in an API. Jarvis, the local assistant, keeps a ledger of two public catalogues
 * that transcribe those vendors' published prices: LiteLLM's
 * `model_prices_and_context_window.json` and models.dev's catalogue. This script reads the
 * latest day of each and projects them into a snapshot the catalogue can look up by exact
 * model id.
 *
 * ## What the figures are, and are not
 *
 * They are a **third-party catalogue's transcription** of a vendor's published price. Not the
 * vendor's own endpoint, not this project's observation. Every entry therefore renders as
 * `priceSource: 'reference'` — "(litellm listing)" / "(models.dev listing)" — and carries the
 * day it was read. A model neither catalogue lists keeps "Not published"; nothing is
 * fuzzy-matched into place.
 *
 * ## The two catalogues, and which wins
 *
 * LiteLLM is the wider transcription, so it is imported first and models.dev only fills what
 * it lacks. Measured 2026-10-25: LiteLLM 745 entries, models.dev +72 new — Groq's real ids
 * (`llama-3.3-70b-versatile`), Qwen's full catalogue, Cohere, Perplexity's sonar. Where both
 * list the same model the wider catalogue's figure stands; a disagreement between two third
 * parties is recorded, not resolved by a third opinion.
 *
 * ## The ledger is read, never written
 *
 * The database is opened read-only. Jarvis owns that file; this script takes a reading and
 * leaves. The default path assumes the two projects sit side by side under `workspace/gow/`;
 * override with `--db` or `JARVIS_PRICE_DB` when they do not.
 *
 * Re-running is a projection of the same days: identical input, identical output.
 */
import { register } from 'node:module';
import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT_TS = join(ROOT, 'src', 'data', 'referencePriceSnapshot.ts');
const MIRROR = join(ROOT, '.workbuddy-ai', 'registry', 'reference-prices.json');
const MARKER = 'export const REFERENCE_PRICE_SNAPSHOT: ReferencePriceSnapshot = ';
const DEFAULT_DB = resolve(ROOT, '..', 'my assistant', 'jarvis', 'data', 'price_history.db');

const SOURCE_URLS = {
  litellm: 'https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json',
  modelsdev: 'https://github.com/sst/models.dev'
};

const { toReferenceEntries } = await import('./lib/referencePriceImport.mjs');
const { buildKnownModelSnapshot, writeKnownModelSnapshot } = await import(
  './lib/referenceSnapshot.mjs'
);

/** One source's latest day and rows, or null when the ledger holds none. */
function readSource(db, source) {
  const day = db
    .prepare('SELECT MAX(observed_on) AS day FROM price_snapshots WHERE source = ?')
    .get(source);
  if (!day?.day) return null;
  const rows = db
    .prepare(
      `SELECT model_key, provider, input_per_m, output_per_m, cache_read_per_m, observed_on
         FROM price_snapshots
        WHERE source = ? AND observed_on = ?
        ORDER BY model_key`
    )
    .all(source, day.day);
  return { day: day.day, rows };
}

function writeLedger(payload) {
  const header = [
    '/**',
    ' * Reference price snapshot - GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/import-reference-prices.mjs',
    ' *',
    ' * LiteLLM and models.dev catalogue prices, read out of the Jarvis price ledger on the',
    ' * recorded days. These are third-party transcriptions of vendor-published prices - not',
    " * the vendors' own endpoints - so every figure renders as \"(litellm listing)\" or",
    ' * "(models.dev listing)" with its read date. LiteLLM is imported first and models.dev',
    ' * only fills what it lacks. Lookup is exact: a model absent here has no reference price.',
    ' */',
    "import type { ReferencePriceSnapshot } from '../types/referencePrices';",
    '',
    MARKER + JSON.stringify(payload, null, 2) + ';',
    ''
  ].join('\n');
  return writeFile(OUT_TS, header, 'utf8');
}

async function main() {
  const argv = process.argv.slice(2);
  const dbFlag = argv.indexOf('--db');
  const dbPath = dbFlag === -1 ? DEFAULT_DB : resolve(argv[dbFlag + 1]);
  const quiet = argv.includes('--quiet');

  if (!existsSync(dbPath)) {
    throw new Error(
      `Jarvis's price ledger was not found at ${dbPath}. ` +
        'Pass --db <path> or set JARVIS_PRICE_DB.'
    );
  }

  const db = new DatabaseSync(dbPath, { readOnly: true });
  const sources = {};
  const conflicts = [];
  let entries = {};
  let skipped = 0;
  /** The rows for rails this site cannot call — kept for the known-model index. */
  const unmapped = [];
  try {
    // LiteLLM first — the wider transcription. models.dev fills only the gaps.
    for (const source of ['litellm', 'modelsdev']) {
      const read = readSource(db, source);
      if (!read) {
        console.error(`import-reference-prices: the ledger holds no ${source} readings — skipped`);
        continue;
      }
      const projected = toReferenceEntries(read.rows, source, entries);
      entries = projected.entries;
      skipped += projected.skipped;
      unmapped.push(...projected.unmapped);
      conflicts.push(...projected.conflicts);
      sources[source] = { sourceDay: read.day, sourceUrl: SOURCE_URLS[source] };
    }
  } finally {
    db.close();
  }

  if (Object.keys(entries).length === 0) {
    throw new Error('no entries projected — run price_collect in Jarvis first');
  }

  const bySource = {};
  for (const entry of Object.values(entries)) {
    bySource[entry.source] = (bySource[entry.source] ?? 0) + 1;
  }

  const payload = {
    scope:
      "LiteLLM's and models.dev's model catalogues — third-party transcriptions of "
      + "vendor-published prices — read on the recorded days out of Jarvis's price ledger "
      + '(data/price_history.db), normalised to USD per 1M tokens. One entry per (provider, '
      + 'model), keyed `${providerId}:${upstreamModelId}` for exact lookup. LiteLLM is the '
      + 'wider catalogue and is imported first; models.dev fills only what it lacks. These '
      + "are NOT the vendors' own endpoints and NOT this project's observations: they render "
      + 'as "(litellm listing)" / "(models.dev listing)" with read dates, and a model absent '
      + 'here keeps "Not published". Provider slugs that price a rail ModelPulse cannot '
      + 'discover are skipped, as are Azure (deployment-named keys) and Bedrock '
      + '(region-qualified ids) — a coincidence is not a match.',
    generatedAt: new Date().toISOString(),
    sources,
    entries
  };

  await writeLedger(payload);
  await mkdir(dirname(MIRROR), { recursive: true });
  await writeFile(MIRROR, JSON.stringify(payload, null, 2), 'utf8');
  await writeKnownModelSnapshot(buildKnownModelSnapshot({ rows: unmapped, sources }));

  if (!quiet) {
    console.log(
      `reference prices — ${Object.keys(entries).length} entries `
        + `(${Object.entries(bySource).map(([s, n]) => `${s} ${n}`).join(' · ')})`
    );
    console.log(
      `  days:        ${Object.entries(sources).map(([s, st]) => `${s} @ ${st.sourceDay}`).join(' · ')}`
    );
    console.log(`  skipped:     ${skipped} rows (unmapped providers, null provider)`);
    if (conflicts.length > 0) {
      console.log(`  conflicts:   ${conflicts.length} — ${conflicts.slice(0, 5).join('; ')}`);
    }
    console.log(`  ledger:      ${OUT_TS}`);
  }
}

main().catch((err) => {
  console.error(`import-reference-prices: ${err?.message ?? err}`);
  process.exitCode = 1;
});
