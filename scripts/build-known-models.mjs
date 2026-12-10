#!/usr/bin/env node
/**
 * The known-models index — the models the catalogues price for hosts this site cannot call.
 *
 * Run:  node scripts/build-known-models.mjs [--quiet]
 *
 * ## What it does
 *
 * Reads the committed known-model snapshot — the rows the reference price import used to throw
 * away — and writes `public/known-models.json`: one section per declared rail, with the rail's
 * count, its reason, and a sample of its rows. Each row keeps the catalogue's own key, the
 * price that catalogue published and the day it was read.
 *
 * ## What it will not do
 *
 * It does not publish the upstream table wholesale. The site's own API page says that a resale
 * of the registry dump is not this site's to give away, and a bulk copy of somebody else's price
 * catalogue is exactly that. What it publishes is an **index**: which rails, how many models on
 * each, why each one is not callable, and a sample of the rows — with the catalogue cited by
 * name so a reader can go to the source for the rest.
 *
 * The rows never enter the catalogue, and nothing here changes a number in the filter rail.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

register('./lib/ts-resolve.mjs', import.meta.url);

import {
  KNOWN_MODEL_RAILS,
  KNOWN_MODEL_ROWS_PER_RAIL,
  RAILS_THIS_SITE_SERVES,
  knownRailForSlug,
  withoutRegionPrefix
} from '../src/data/knownModels.ts';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'known-models.json');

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
  const quiet = process.argv.includes('--quiet');
  const snapshot = await readGenerated('knownModelSnapshot.ts', 'KNOWN_MODEL_SNAPSHOT');
  const rows = snapshot.rows ?? [];

  /** The rows for each declared rail, keyed by the rail id. */
  const byRail = new Map();
  for (const rail of KNOWN_MODEL_RAILS) byRail.set(rail.id, []);
  /** Rows on rails this site serves, on synthetic test rows, and on everything else. */
  let servedElsewhere = 0;
  let uncovered = 0;

  for (const row of rows) {
    const rail = knownRailForSlug(row.catalogueProvider);
    if (!rail) {
      if (RAILS_THIS_SITE_SERVES.includes(row.catalogueProvider)) servedElsewhere += 1;
      else uncovered += 1;
      continue;
    }
    byRail.get(rail.id).push(row);
  }

  const rails = [];
  for (const rail of KNOWN_MODEL_RAILS) {
    const railRows = byRail.get(rail.id) ?? [];
    if (railRows.length === 0) continue;

    // What a row on this rail is. A region-qualified rail publishes one model under many ids,
    // so its models are counted with the region stripped; the id count is reported beside it.
    const modelIds = new Set();
    for (const row of railRows) {
      const key = row.modelKey.startsWith(`${row.catalogueProvider}/`)
        ? row.modelKey.slice(row.catalogueProvider.length + 1)
        : row.modelKey;
      modelIds.add(rail.kind === 'region-qualified' ? withoutRegionPrefix(key) : key);
    }

    // The sample is the rows a reader would recognise: the ones with a published price, and
    // among those the ones with the largest published context window. Sorting by id alone
    // would open every section with an image model's name — `1024-x-1024/...` — which tells a
    // reader nothing about the rail.
    const sorted = [...railRows].sort((a, b) => {
      const pricedA = a.input != null || a.output != null ? 0 : 1;
      const pricedB = b.input != null || b.output != null ? 0 : 1;
      if (pricedA !== pricedB) return pricedA - pricedB;
      const windowA = a.contextWindow ?? -1;
      const windowB = b.contextWindow ?? -1;
      if (windowA !== windowB) return windowB - windowA;
      return a.modelKey.localeCompare(b.modelKey);
    });
    const sample = sorted.slice(0, KNOWN_MODEL_ROWS_PER_RAIL).map((row) => ({
      modelKey: row.modelKey,
      modelId: row.modelKey.startsWith(`${row.catalogueProvider}/`)
        ? row.modelKey.slice(row.catalogueProvider.length + 1)
        : row.modelKey,
      input: row.input,
      output: row.output,
      contextWindow: row.contextWindow ?? null,
      observedOn: row.observedOn,
      source: row.source
    }));

    rails.push({
      id: rail.id,
      label: rail.label,
      kind: rail.kind,
      why: rail.why,
      /** The number the page calls "models on this rail". */
      count: modelIds.size,
      /** How many listings the catalogue holds for the rail. */
      listings: railRows.length,
      /** How many of those listings carry a published price. */
      priced: railRows.filter((row) => row.input != null || row.output != null).length,
      /** The rows the page shows. */
      rows: sample,
      /** Whether the page shows every listing or a sample of them. */
      complete: sorted.length <= KNOWN_MODEL_ROWS_PER_RAIL,
      /** How the sample was chosen, so the page can say it. */
      sampleRule: 'the priced rows with the largest published context window'
    });
  }

  const payload = {
    scope:
      'The models the third-party price catalogues publish for hosts AI Model Pulse cannot call. ' +
      'Each row keeps the catalogue’s own key, the price that catalogue published and the day ' +
      'it was read. These are NOT catalogue rows: this site cannot measure them, copy them into ' +
      'a configuration or route to them, and the page says so on every section.',
    generatedAt: new Date().toISOString(),
    sources: snapshot.sources ?? {},
    rowsPerRail: KNOWN_MODEL_ROWS_PER_RAIL,
    /** The rails this site serves and therefore does not list here. */
    servedElsewhere,
    /** Rows on hosts outside the declared rails — the scope note explains them. */
    uncovered,
    rails
  };

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(payload), 'utf8');

  if (!quiet) {
    const total = rails.reduce((sum, rail) => sum + rail.count, 0);
    console.log(
      `known models — ${rails.length} rail(s), ${total} model(s) this site cannot call`
    );
    for (const rail of rails) {
      console.log(
        `  ${rail.label.padEnd(26)} ${String(rail.count).padStart(5)} model(s) · ` +
          `${rail.listings} listing(s) · showing ${rail.rows.length}`
      );
    }
    console.log(`  file:    ${OUT}`);
  }
}

main().catch((err) => {
  console.error(`build-known-models: ${err?.message ?? err}`);
  process.exitCode = 1;
});
