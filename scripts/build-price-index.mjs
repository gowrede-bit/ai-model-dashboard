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
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

register('./lib/ts-resolve.mjs', import.meta.url);

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;
const OUT_TS = join(ROOT, 'src', 'data', 'priceIndexData.ts');
const OUT_JSON = join(ROOT, 'src', 'data', 'priceIndexData.json');

const { REGISTRY_SNAPSHOT } = await import(src('data/registrySnapshot.ts'));
const { priceIndex } = await import(src('services/priceIndex.ts'));

const index = priceIndex(REGISTRY_SNAPSHOT, { limit: 10 });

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
    `median $${index.medianInput ?? '—'} per 1M input; ${index.priced} priced, ${index.free} free`
);
