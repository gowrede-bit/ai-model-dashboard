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
 * Why the catalogue file did or did not load.
 *
 * 'missing' — the server answered 404: the file is not being served.
 * 'error'   — the server answered, but not with the file (a 500, or an HTML page).
 * 'offline' — the request never completed.
 *
 * These are distinguished because the app *tells the reader* when the catalogue is incomplete:
 * without the file the page still works, but it lists only the handful of models the browser
 * could reach, and a silent drop from ~1,200 models to a few hundred reads as "the catalogue
 * shrank" rather than "the file did not load".
 */
export type CatalogueFileStatus = 'ok' | 'missing' | 'error' | 'offline';

export interface CatalogueFileResult {
  /** The usable rows the file carried. */
  rows: AIModel[];
  /** The file itself, when it loaded. */
  payload: CatalogueJsonPayload | null;
  /** How the fetch went. */
  status: CatalogueFileStatus;
  /** The reason, in words — the HTTP status or the network error. */
  detail: string | null;
}

/**
 * The sentence the page shows when the catalogue file did not load.
 *
 * Without the file the page still works, but the model count drops from ~1,200 to the few
 * hundred a browser can reach — and a count that silently halves reads as "the catalogue lost
 * most of its models", which is not what happened and cannot be undone from the page. So the
 * notice names the reason, names the count the reader is actually looking at, and says what to
 * do next.
 *
 * Returns null when there is nothing to report, so the caller can render it unconditionally.
 */
export function describeCatalogueFileIssue(
  status: CatalogueFileStatus | 'pending',
  detail: string | null,
  modelCount: number
): string | null {
  if (status === 'ok' || status === 'pending') return null;

  const reason =
    status === 'missing'
      ? 'the catalogue file is not being served'
      : status === 'offline'
        ? 'the catalogue file could not be fetched'
        : 'the catalogue file could not be read';
  const because = detail ? ` (${detail})` : '';
  const plural = modelCount === 1 ? '' : 's';

  return `${reason}${because}, so this page lists only the ${modelCount} model${plural} it could reach. Reload once the catalogue is served.`;
}

/**
 * Fetch the bulk catalogue rows.
 *
 * Returns no rows when the file is not there or does not answer — the app then runs on the
 * curated catalogue alone, which is what it always did. A missing file must not be a broken
 * page, but it must not be silent either: the caller shows the reason.
 */
export async function fetchCatalogueJson(
  fetchImpl: typeof fetch = fetch
): Promise<CatalogueFileResult> {
  try {
    const response = await fetchImpl(CATALOGUE_JSON_PATH, {
      signal: AbortSignal.timeout(10_000),
      // The file changes once a day. Revalidate rather than reuse: a stale catalogue is still a
      // catalogue, but the counts the reader sees should be the ones the site publishes today.
      cache: 'no-cache'
    });
    if (!response.ok) {
      return {
        rows: [],
        payload: null,
        status: response.status === 404 ? 'missing' : 'error',
        detail: `HTTP ${response.status}`
      };
    }

    let payload: CatalogueJsonPayload | null = null;
    try {
      payload = (await response.json()) as CatalogueJsonPayload;
    } catch {
      // The server answered, but not with the file — a fallback page, an error page, or a proxy
      // error. Different from 'missing' because the file may well be there behind the proxy.
      return { rows: [], payload: null, status: 'error', detail: 'the response was not JSON' };
    }

    const rows = usableCatalogueRows(payload?.rows);
    return { rows, payload, status: 'ok', detail: null };
  } catch (error) {
    return {
      rows: [],
      payload: null,
      status: 'offline',
      detail: error instanceof Error ? error.message : 'the request did not complete'
    };
  }
}
