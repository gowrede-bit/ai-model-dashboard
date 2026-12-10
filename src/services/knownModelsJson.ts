/**
 * The known-models index, fetched as a file rather than bundled.
 *
 * ## Why a file
 *
 * The index covers thousands of models on rails this site cannot call. The rows carry their
 * citations — the catalogue's own key, the price it published and the day it was read — so the
 * file is a few tens of kilobytes: a fine download and an absurd thing to put inside the
 * JavaScript every reader downloads for the app itself.
 *
 * ## What it holds
 *
 * One section per rail: how many models the catalogue publishes for it, why this site cannot
 * call it, and a sample of its rows. It is an **index**, not a copy of somebody else's price
 * table — the full table belongs to the catalogues that publish it, and they are cited by name.
 *
 * ## What it is not
 *
 * None of these rows is a catalogue row. They are not measured, not compared, not copied into a
 * configuration and not fallback-routed to, and the page says so on every section.
 */

/** One row of a rail's sample. */
export interface KnownModelSample {
  /** The catalogue's own key, verbatim. */
  modelKey: string;
  /** The key without the catalogue's provider prefix. */
  modelId: string;
  /** USD per 1M input tokens, or null when the catalogue published none. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** The context window the catalogue published, or null. */
  contextWindow: number | null;
  /** The day the catalogue was read. */
  observedOn: string;
  /** Which catalogue published the row. */
  source: 'litellm' | 'modelsdev';
}

/** One rail's section. */
export interface KnownRailSection {
  id: string;
  label: string;
  kind: 'region-qualified' | 'deployment' | 'versions' | 'platform';
  why: string;
  /** How many models the catalogue publishes for the rail. */
  count: number;
  /** How many listings the catalogue holds for the rail. */
  listings: number;
  /** How many of those listings carry a published price. */
  priced: number;
  /** The rows the page shows. */
  rows: KnownModelSample[];
  /** Whether every listing is shown, or a sample of them. */
  complete: boolean;
  /** How the sample was chosen, so the page can say it. */
  sampleRule?: string;
}

export interface KnownModelsPayload {
  scope: string;
  generatedAt: string;
  sources: Record<string, { sourceDay: string; sourceUrl: string }>;
  /** How many rows each rail shows. */
  rowsPerRail: number;
  /** Rows on rails this site serves, so they are not listed here. */
  servedElsewhere: number;
  /** Rows on hosts outside the declared rails. */
  uncovered: number;
  rails: KnownRailSection[];
}

/** The path the file is served from. */
export const KNOWN_MODELS_JSON_PATH = '/known-models.json';

/**
 * A rail section is usable when it names a rail, says how many models it holds and carries the
 * rows it claims to show.
 *
 * Anything else is dropped rather than half-rendered: a section with no count would put a
 * number on the page that nothing backs.
 */
export function usableKnownRails(value: unknown): KnownRailSection[] {
  if (!Array.isArray(value)) return [];
  const rails: KnownRailSection[] = [];
  for (const rail of value) {
    if (!rail || typeof rail !== 'object') continue;
    const candidate = rail as Partial<KnownRailSection>;
    if (typeof candidate.id !== 'string' || candidate.id === '') continue;
    if (typeof candidate.label !== 'string' || candidate.label === '') continue;
    if (typeof candidate.why !== 'string' || candidate.why === '') continue;
    if (typeof candidate.count !== 'number' || !Number.isFinite(candidate.count)) continue;
    if (!Array.isArray(candidate.rows)) continue;
    rails.push({
      id: candidate.id,
      label: candidate.label,
      kind: candidate.kind ?? 'platform',
      why: candidate.why,
      count: candidate.count,
      listings: candidate.listings ?? candidate.count,
      priced: candidate.priced ?? 0,
      rows: candidate.rows.filter(
        (row): row is KnownModelSample =>
          !!row && typeof row === 'object' && typeof row.modelKey === 'string'
      ),
      complete: candidate.complete === true,
      sampleRule: candidate.sampleRule
    });
  }
  return rails;
}

/**
 * Fetch the index.
 *
 * Returns an empty list when the file is not there or does not answer — the page then says the
 * index is unavailable rather than showing a broken table. A missing file must not be a broken
 * page.
 */
export async function fetchKnownModels(
  fetchImpl: typeof fetch = fetch
): Promise<{ rails: KnownRailSection[]; payload: KnownModelsPayload | null }> {
  try {
    const response = await fetchImpl(KNOWN_MODELS_JSON_PATH, {
      signal: AbortSignal.timeout(10_000),
      cache: 'no-cache'
    });
    if (!response.ok) return { rails: [], payload: null };
    const payload = (await response.json()) as KnownModelsPayload;
    return { rails: usableKnownRails(payload?.rails), payload };
  } catch {
    return { rails: [], payload: null };
  }
}
