/**
 * Reference price snapshot — the shared shape, and the one place it is written.
 *
 * Two producers fill this store, and they must agree exactly:
 *
 * - `scripts/import-reference-prices.mjs` reads the catalogues out of Jarvis's price ledger
 *   (a local SQLite file). It runs on the owner's machine.
 * - `scripts/fetch-reference-prices.mjs` fetches the catalogues from their public sources.
 *   It runs in CI, where no local ledger exists.
 *
 * Both normalise to the same row shape and call the same builder, so a figure cannot be
 * recorded one way locally and another way in the cloud. The unit rule lives in the fetcher
 * (LiteLLM publishes per-token floats; models.dev publishes per-1M) — the ledger already
 * stores per-1M, so its importer needs no conversion.
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const OUT_TS = join(ROOT, 'src', 'data', 'referencePriceSnapshot.ts');
export const KNOWN_OUT_TS = join(ROOT, 'src', 'data', 'knownModelSnapshot.ts');
export const MIRROR = join(ROOT, '.workbuddy-ai', 'registry', 'reference-prices.json');
export const KNOWN_MIRROR = join(ROOT, '.workbuddy-ai', 'registry', 'known-models.json');
export const MARKER = 'export const REFERENCE_PRICE_SNAPSHOT: ReferencePriceSnapshot = ';

export const SOURCE_URLS = {
  litellm: 'https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json',
  modelsdev: 'https://github.com/sst/models.dev'
};

/**
 * The snapshot payload, with the scope statement that travels inside the generated file.
 *
 * The scope is not decoration: it is the only place a reader of the file learns that these are
 * third-party transcriptions rather than the vendors' own endpoints.
 */
export function buildSnapshot({ entries, sources, generatedAt = new Date().toISOString() }) {
  return {
    scope:
      "LiteLLM's and models.dev's model catalogues — third-party transcriptions of "
      + "vendor-published prices — normalised to USD per 1M tokens. One entry per (provider, "
      + 'model), keyed `${providerId}:${upstreamModelId}` for exact lookup. LiteLLM is the '
      + 'wider catalogue and is imported first; models.dev fills only what it lacks. These '
      + "are NOT the vendors' own endpoints and NOT this project's observations: they render "
      + 'as "(litellm listing)" / "(models.dev listing)" with read dates, and a model absent '
      + 'here keeps "Not published". Provider slugs that price a rail ModelPulse cannot '
      + 'discover are skipped, as are Azure (deployment-named keys) and Bedrock '
      + '(region-qualified ids) — a coincidence is not a match.',
    generatedAt,
    sources,
    entries
  };
}

/**
 * The payload without `generatedAt`.
 *
 * The timestamp changes on every run, so committing it would make every run a commit even
 * when no price moved — the chain would stop being able to say "nothing to commit". The
 * mirror keeps it; the committed file is a statement about prices, not about wall-clock time.
 */
function withoutGeneratedAt(payload) {
  const { generatedAt: _generatedAt, ...rest } = payload;
  // Sorted keys: the catalogues' JSON order is not information, and an unsorted object turns a
  // reordered source file into a whole-file diff.
  const entries = Object.fromEntries(
    Object.entries(rest.entries ?? {}).sort(([a], [b]) => a.localeCompare(b))
  );
  return { ...rest, entries };
}

/** Write the snapshot and its JSON mirror. */
export async function writeSnapshot(payload) {
  const header = [
    '/**',
    ' * Reference price snapshot - GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/import-reference-prices.mjs  (local, from Jarvis\'s ledger)',
    ' *         or:  node scripts/fetch-reference-prices.mjs   (CI, from the public catalogues)',
    ' *',
    ' * LiteLLM and models.dev catalogue prices on the recorded days. These are third-party',
    ' * transcriptions of vendor-published prices - not the vendors\' own endpoints - so every',
    ' * figure renders as "(litellm listing)" or "(models.dev listing)" with its read date.',
    ' * LiteLLM is imported first and models.dev only fills what it lacks. Lookup is exact:',
    ' * a model absent here has no reference price, and none is invented.',
    ' */',
    "import type { ReferencePriceSnapshot } from '../types/referencePrices';",
    '',
    MARKER + JSON.stringify(withoutGeneratedAt(payload), null, 2) + ';',
    ''
  ].join('\n');
  await writeFile(OUT_TS, header, 'utf8');
  await mkdir(dirname(MIRROR), { recursive: true });
  await writeFile(MIRROR, JSON.stringify(payload, null, 2), 'utf8');
}

/** Count entries by source, for the console summary both producers print. */
export function countBySource(entries) {
  const bySource = {};
  for (const entry of Object.values(entries)) {
    bySource[entry.source] = (bySource[entry.source] ?? 0) + 1;
  }
  return bySource;
}

/**
 * The known-but-not-callable snapshot, with the scope statement that travels inside it.
 *
 * A separate file from the reference snapshot on purpose. The reference snapshot is imported by
 * the browser bundle; four thousand rows of other people's price tables have no business
 * inside the JavaScript every reader downloads. This one is read by the build, and the page it
 * feeds fetches its rows at runtime.
 */
export function buildKnownModelSnapshot({ rows, sources, generatedAt = new Date().toISOString() }) {
  return {
    scope:
      "The models the third-party price catalogues publish for rails ModelPulse cannot call — " +
      'Bedrock, Azure, Vertex, Replicate and the hosts with no adapter here. Each row keeps ' +
      "the catalogue's own key, the price it published and the day it was read. These are " +
      "NOT catalogue rows: this site cannot measure them, copy them into a configuration or " +
      'route to them, and the index that publishes them says so on every row.',
    generatedAt,
    sources,
    rows
  };
}

/**
 * Write the known-model snapshot and its JSON mirror.
 *
 * The rows are sorted by their key so a reordering upstream is not a whole-file diff, and the
 * timestamp is left out of the committed file for the same reason the reference snapshot leaves
 * it out: a timestamp that changes on every run makes every run a commit, even when nothing
 * moved. The mirror keeps it.
 */
export async function writeKnownModelSnapshot(payload) {
  const { generatedAt: _generatedAt, ...committed } = payload;
  const header = [
    '/**',
    ' * Known-model snapshot - GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/import-reference-prices.mjs  (local, from Jarvis\'s ledger)',
    ' *         or:  node scripts/fetch-reference-prices.mjs   (public catalogues)',
    ' *',
    ' * The models the price catalogues publish for rails this site cannot call. Each row keeps',
    ' * the catalogue\'s own key, its price and the day it was read. This file is NOT part of',
    ' * the reader\'s bundle: the build reads it, and the page it feeds fetches its rows.',
    ' */',
    "import type { KnownModelSnapshot } from '../types/referencePrices';",
    '',
    'export const KNOWN_MODEL_SNAPSHOT: KnownModelSnapshot = ' +
      JSON.stringify(
        {
          ...committed,
          rows: [...(committed.rows ?? [])].sort((a, b) =>
            `${a.catalogueProvider}/${a.modelKey}`.localeCompare(`${b.catalogueProvider}/${b.modelKey}`)
          )
        },
        null,
        2
      ) +
      ';',
    ''
  ].join('\n');
  await writeFile(KNOWN_OUT_TS, header, 'utf8');
  await mkdir(dirname(KNOWN_MIRROR), { recursive: true });
  await writeFile(KNOWN_MIRROR, JSON.stringify(payload, null, 2), 'utf8');
}
