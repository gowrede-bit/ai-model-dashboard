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
const { REFERENCE_PRICE_SNAPSHOT } = await import(src('data/referencePriceSnapshot.ts'));
const { PROVIDER_PRICE_SNAPSHOT } = await import(src('data/providerPriceSnapshot.ts'));
const { MODELS_DATA } = await import(src('data/modelsData.ts'));
const { priceIndex } = await import(src('services/priceIndex.ts'));

const index = priceIndex(REGISTRY_SNAPSHOT, { limit: 10 });

/**
 * Models a price catalogue lists but no provider endpoint hands us.
 *
 * These are deliberately NOT cards in the catalogue: a price-book row means "someone wrote this
 * down", not "the provider serves it today", and a card is a claim about the second thing. They
 * are published here, on the page whose subject is prices, labelled as catalogue entries — the
 * reader can see the coverage without the catalogue vouching for models it never reached.
 *
 * Dated variants of a model we already show are dropped, and so are non-chat listings: both
 * would pad the list with rows that are not a distinct chat model.
 */
const curatedIds = new Set(
  MODELS_DATA.flatMap((m) => [m.id, m.upstreamModelId].filter(Boolean).map((s) => String(s).toLowerCase()))
);
const providerIds = new Set(Object.values(PROVIDER_PRICE_SNAPSHOT.prices).map((e) => e.modelId.toLowerCase()));
const registryIds = new Set(Object.keys(REGISTRY_SNAPSHOT.latest).map((k) => k.toLowerCase()));

const isDatedVariant = (m) => /(20\d{2}[-_]?\d{2}[-_]?\d{2}|-latest|-preview)$/i.test(m);
const isNonChat = (m) => /(embed|rerank|transcribe|whisper|tts|dall|flux|stable-diffusion|moderation|image)/i.test(m);

const unlisted = [];
const seen = new Set();
for (const [key, entry] of Object.entries(REFERENCE_PRICE_SNAPSHOT.entries)) {
  const [providerId, ...rest] = key.split(/:(.+)/);
  // The store's keys are `provider:model:` — the trailing segment is the packaging slot, empty
  // for most entries. It is not part of the id, and leaving it on made every comparison miss.
  const modelId = rest.join(':').replace(/:$/, '');
  const lower = modelId.toLowerCase();
  if (providerIds.has(lower) || registryIds.has(lower) || curatedIds.has(lower)) continue;
  if (isDatedVariant(modelId) || isNonChat(modelId)) continue;
  const dedupe = `${providerId}:${lower}`;
  if (seen.has(dedupe)) continue;
  seen.add(dedupe);
  unlisted.push([providerId, modelId, entry.input ?? null, entry.output ?? null, entry.source]);
}
unlisted.sort((a, b) => (a[2] ?? 1e9) - (b[2] ?? 1e9) || String(a[1]).localeCompare(String(b[1])));
index.unlisted = unlisted;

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
    `${unlisted.length} catalogue-only`
);
