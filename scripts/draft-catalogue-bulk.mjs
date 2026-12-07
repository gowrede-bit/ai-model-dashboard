#!/usr/bin/env node
/**
 * Catalogue bulk — every model the project's own cited sources publish.
 *
 * Run:  node scripts/draft-catalogue-bulk.mjs [--dry-run] [--quiet]
 *
 * ## What it does
 *
 * Reads the committed snapshots — the provider price snapshot (DeepInfra's, Novita's and the Hugging
 * Face router's own `/models` endpoints) and the reference price snapshot (LiteLLM's and
 * models.dev's transcriptions of vendor-published prices) — and drafts one catalogue row per
 * listing, with every fact citing the source it came from and the day it was read.
 *
 * The rows are written to `public/catalogue.json` rather than into the bundle. At the measured
 * size (about 1,300 rows) that is ~1MB of JSON, which has no business inside the JavaScript the
 * reader downloads for the app itself; as a file it is fetched once during boot, compressed on
 * the wire, and served by the static fallback as well as by the server.
 *
 * ## What it will not do
 *
 * It never invents a value, never overwrites the curated catalogue, and never states a fact a
 * source did not publish. A listing with no published price is not a price; a listing with no
 * published context window leaves the field out and says so in the row's `missing` list.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

register('./lib/ts-resolve.mjs', import.meta.url);

import { selectBulkRows } from './lib/catalogueBulk.mjs';
import { normaliseKey, selectIntake, coveredKeysFor } from './lib/catalogueIntake.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'catalogue.json');

/** Reads one generated snapshot module and returns its object. */
async function readGenerated(file, exportName) {
  const text = await readFile(join(ROOT, 'src', 'data', file), 'utf8');
  const marker = `export const ${exportName}:`;
  const start = text.indexOf(marker);
  if (start === -1) throw new Error(`${file}: no ${exportName} export`);
  const from = start + marker.length;
  const eq = text.indexOf('=', from);
  return JSON.parse(text.slice(eq + 1).trim().replace(/;\s*$/, ''));
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const quiet = args.has('--quiet');

  const providerSnapshot = await readGenerated('providerPriceSnapshot.ts', 'PROVIDER_PRICE_SNAPSHOT');
  const referenceSnapshot = await readGenerated('referencePriceSnapshot.ts', 'REFERENCE_PRICE_SNAPSHOT');
  const registrySnapshot = await readGenerated('registrySnapshot.ts', 'REGISTRY_SNAPSHOT');

  const { PROVIDERS } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'providersData.ts')).href);
  const { PROVIDER_CHAT_URL } = await import(
    pathToFileURL(join(ROOT, 'src', 'services', 'providerModelCatalog.ts')).href
  );
  const { CURATED_MODELS, CATALOGUE_INTAKE } = await import(
    pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href
  );

  // The listings the catalogue already carries: the hand-curated rows and the registry intake
  // rows. A bulk row for one of these would be a second card for the same listing.
  const coveredListings = new Set();
  const remember = (model) => {
    const rail = model?.gatewayId ?? model?.providerId;
    const upstream = model?.upstreamModelId ?? model?.id;
    if (!rail || !upstream) return;
    coveredListings.add(`${rail}:${normaliseKey(upstream)}`);
  };
  for (const model of CURATED_MODELS ?? []) remember(model);
  for (const row of CATALOGUE_INTAKE?.rows ?? []) remember(row.model);

  // The app's provider records, with the source states the rows cite.
  const providers = new Map();
  for (const provider of PROVIDERS) {
    providers.set(provider.id, {
      ...provider,
      priceSourceState: providerSnapshot.sources?.[
        { deepinfra: 'deepinfra', novita: 'novita', huggingface: 'huggingface' }[provider.id]
      ],
      referenceSourceState: referenceSnapshot.sources?.[
        provider.id === 'huggingface' ? 'litellm' : undefined
      ]
    });
  }
  // The reference snapshot's source states are per catalogue, not per rail; each rail that has
  // reference entries cites the catalogue that priced it.
  for (const [key, entry] of Object.entries(referenceSnapshot.entries ?? {})) {
    const rail = key.slice(0, key.indexOf(':'));
    const provider = providers.get(rail);
    if (!provider) continue;
    provider.referenceSourceState = referenceSnapshot.sources?.[entry.source] ?? provider.referenceSourceState;
  }

  const endpoints = new Map(Object.entries(PROVIDER_CHAT_URL));

  const { rows, rejected, byRail } = selectBulkRows({
    providerPrices: providerSnapshot.prices,
    referencePrices: referenceSnapshot.entries,
    coveredListings,
    providers,
    endpoints
  });

  // ── The registry listings the intake left out ─────────────────────────
  // The intake admits at most 25 new rows a run, inside a 45-day recency window, so most of the
  // registry's 450-odd listings never reached the committed catalogue. They are read here with
  // the same builder and the same rules the intake uses — the window and the cap are what this
  // catalogue no longer needs, not the checks.
  const today = new Date().toISOString().slice(0, 10);
  const intakeRows = selectIntake({
    latest: registrySnapshot.latest ?? {},
    coveredKeys: coveredKeysFor(CURATED_MODELS ?? []),
    today
  }).rows;
  const committedIds = new Set((CATALOGUE_INTAKE?.rows ?? []).map((row) => row.model.id));
  let registryAdded = 0;
  for (const row of intakeRows) {
    if (committedIds.has(row.model.id)) continue;
    rows.push(row.model);
    registryAdded += 1;
    byRail.openrouter = (byRail.openrouter ?? 0) + 1;
  }

  // One row per listing, in a stable order: by rail, then by id.
  rows.sort((a, b) => (a.providerId === b.providerId ? a.id.localeCompare(b.id) : a.providerId.localeCompare(b.providerId)));

  // How many *models* the rows describe, on the app's own family key — and how many the whole
  // catalogue would then hold, with the curated rows and the committed intake.
  const families = new Set(rows.map((row) => normaliseKey(row.upstreamModelId ?? row.id)));
  const catalogueFamilies = new Set(families);
  for (const model of CURATED_MODELS ?? []) catalogueFamilies.add(normaliseKey(model.upstreamModelId ?? model.id));
  for (const row of CATALOGUE_INTAKE?.rows ?? []) {
    catalogueFamilies.add(normaliseKey(row.model.upstreamModelId ?? row.model.id));
  }

  const payload = {
    scope:
      'Catalogue rows drafted from the project\'s own cited snapshots: the OpenRouter registry, the prices ' +
      'DeepInfra, Novita and the Hugging Face router publish on their own /models endpoints, and the prices ' +
      'LiteLLM and models.dev transcribe from vendor-published prices. Every fact names the source it came ' +
      'from and the day it was read; a field nobody published is named in the row\'s `missing` list and left ' +
      'out. Rows are `unverified` readings, not checked facts, and the curated catalogue always wins over them.',
    generatedAt: new Date().toISOString(),
    counts: {
      rows: rows.length,
      models: families.size,
      catalogueModels: catalogueFamilies.size,
      registryRows: registryAdded
    },
    byRail,
    rejected,
    rows
  };

  if (args.has('--dry-run')) {
    console.log(`would write ${rows.length} row(s) covering ${families.size} model(s)`);
    console.log(`  the catalogue would hold ${catalogueFamilies.size} model(s)`);
    console.log(`  by rail: ${Object.entries(byRail).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r}=${n}`).join(' ')}`);
    console.log(`  rejected: ${Object.entries(rejected).map(([k, v]) => `${k}=${v}`).join(' ') || 'none'}`);
    return;
  }

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(payload), 'utf8');

  if (!quiet) {
    console.log(`catalogue bulk — ${rows.length} row(s), ${families.size} model(s)`);
    console.log(`  the catalogue would hold ${catalogueFamilies.size} model(s)`);
    console.log(`  by rail: ${Object.entries(byRail).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r}=${n}`).join(' ')}`);
    console.log(`  rejected: ${Object.entries(rejected).map(([k, v]) => `${k}=${v}`).join(' ') || 'none'}`);
    console.log(`  file:    ${OUT}`);
  }
}

main().catch((err) => {
  console.error(`draft-catalogue-bulk FAILED: ${err?.stack ?? err}`);
  process.exitCode = 1;
});
