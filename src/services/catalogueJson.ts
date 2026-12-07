import type { AIModel } from '../types/model';

/**
 * The catalogue's bulk rows, fetched as a file rather than bundled.
 *
 * ## Why a file
 *
 * The catalogue grew from 116 committed listings to over a thousand, and the rows carry their
 * citations with them: every price names the source that published it and the day it was read.
 * That is ~2.8MB of JSON — 112KB once compressed, which is a fine download and an absurd thing
 * to put inside the JavaScript bundle the reader downloads for the app itself. So the rows are
 * served as `public/catalogue.json`, fetched once during boot, and cached by the server like any
 * other asset.
 *
 * ## What it holds
 *
 * One row per listing, drafted from the project's own cited snapshots: the OpenRouter registry,
 * the prices DeepInfra, Novita and the Hugging Face router publish on their own `/models`
 * endpoints, and the prices LiteLLM and models.dev transcribe from vendor-published prices.
 *
 * Every row is `unverified`: a reading of what a source published, not a fact a person checked.
 * The hand-curated rows are not in this file and always win.
 */
export interface CatalogueJsonPayload {
  /** What this file is, in the file itself. */
  scope: string;
  /** When the rows were drafted. */
  generatedAt: string;
  /** How many rows and models the file carries. */
  counts: { rows: number; models: number; catalogueModels?: number };
  /** How many rows each rail contributes. */
  byRail: Record<string, number>;
  /** The rows themselves. */
  rows: AIModel[];
}

/** The path the file is served from. */
export const CATALOGUE_JSON_PATH = '/catalogue.json';

/**
 * A row is usable when it names a listing and a rail and carries the shape the app renders.
 *
 * Anything else is dropped rather than half-rendered: a row without a price object would make
 * `priceLabel` read `undefined`, and a row without an id could not be addressed at all.
 */
export function usableCatalogueRows(value: unknown): AIModel[] {
  if (!Array.isArray(value)) return [];
  const rows: AIModel[] = [];
  for (const row of value) {
    if (!row || typeof row !== 'object') continue;
    const candidate = row as Partial<AIModel>;
    if (typeof candidate.id !== 'string' || candidate.id === '') continue;
    if (typeof candidate.providerId !== 'string') continue;
    if (!candidate.pricing || typeof candidate.pricing !== 'object') continue;
    if (!candidate.metrics || typeof candidate.metrics !== 'object') continue;
    rows.push(candidate as AIModel);
  }
  return rows;
}

/**
 * Fetch the bulk catalogue rows.
 *
 * Returns null when the file is not there or does not answer — the app then runs on the
 * curated catalogue alone, which is what it always did. A missing file must not be a broken
 * page.
 */
export async function fetchCatalogueJson(
  fetchImpl: typeof fetch = fetch
): Promise<{ rows: AIModel[]; payload: CatalogueJsonPayload | null }> {
  try {
    const response = await fetchImpl(CATALOGUE_JSON_PATH, {
      signal: AbortSignal.timeout(10_000),
      // The file changes once a day. Revalidate rather than reuse: a stale catalogue is still a
      // catalogue, but the counts the reader sees should be the ones the site publishes today.
      cache: 'no-cache'
    });
    if (!response.ok) return { rows: [], payload: null };
    const payload = (await response.json()) as CatalogueJsonPayload;
    const rows = usableCatalogueRows(payload?.rows);
    return { rows, payload };
  } catch {
    return { rows: [], payload: null };
  }
}
