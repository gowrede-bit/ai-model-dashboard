import type { AIModel, InferenceSample } from '../types/model';
import { INFERENCE_SAMPLE_LIMIT } from './applyProbe';
import { registryModelId } from '../../shared/registryListingId.mjs';

/**
 * The measured generations the server keeps.
 *
 * ## Why this exists
 *
 * Time-to-first-token and tokens per second cannot be observed by a ping. They are properties
 * of a **generation**, so the only way to measure one is to make one — a real streaming call
 * that costs a call on the provider's plan.
 *
 * The reader can always press "Measure this model" and get a reading, and that reading is kept
 * in their browser. But a chart built from one click is a chart with one point, and the series
 * dies with the tab.
 *
 * So the server keeps its own: on a schedule, it measures models that are free to call and
 * records what came back. The page loads that history on boot, next to the reader's own
 * samples, and the TTFT and Tokens/s charts open on a series instead of on a single point.
 *
 * ## The provenance is kept
 *
 * A server sample is a measurement of *the machine that hosts the site*, of *its* key, over *its*
 * connection. It is not the reader's measurement, and the sample says `source: 'server'` so the
 * chart and the caption can say so too.
 */

/** How long to wait for the history. */
const HISTORY_TIMEOUT_MS = 5000;

/** The default window: a week of the server's measurements. */
const HISTORY_HOURS = 24 * 7;

/** One model's stored samples, oldest first. */
export type ServerInferenceHistory = Record<string, InferenceSample[]>;

/**
 * Fetch the server's measurements.
 *
 * Degrades to an empty map, never throws: the app must keep working as a purely client-side
 * build, opened from a static file, where there is no server to ask.
 */
export async function fetchInferenceHistory({
  hours = HISTORY_HOURS,
  limit = INFERENCE_SAMPLE_LIMIT
}: { hours?: number; limit?: number } = {}): Promise<ServerInferenceHistory> {
  try {
    const response = await fetch(`/api/inference/history?hours=${hours}&limit=${limit}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(HISTORY_TIMEOUT_MS)
    });
    if (!response.ok) return {};

    const payload = (await response.json()) as {
      ok?: unknown;
      samples?: unknown;
    };
    if (payload?.ok !== true || !payload.samples || typeof payload.samples !== 'object') return {};

    return parseSamples(payload.samples as Record<string, unknown>);
  } catch {
    return {};
  }
}

/**
 * Validate the server's payload.
 *
 * The response is data, not trust: a sample with no time-to-first-token, or a negative one,
 * would draw a point below zero on the chart. Anything that does not parse is dropped rather
 * than repaired.
 */
function parseSamples(raw: Record<string, unknown>): ServerInferenceHistory {
  const result: ServerInferenceHistory = {};
  for (const [modelId, value] of Object.entries(raw)) {
    if (!Array.isArray(value)) continue;

    const samples: InferenceSample[] = [];
    for (const entry of value) {
      if (!entry || typeof entry !== 'object') continue;
      const raw_ = entry as Record<string, unknown>;

      const ttftMs = Number(raw_.ttftMs);
      const totalMs = Number(raw_.totalMs);
      if (!Number.isFinite(ttftMs) || ttftMs <= 0) continue;
      if (!Number.isFinite(totalMs) || totalMs <= 0) continue;

      const at = typeof raw_.at === 'string' ? raw_.at : '';
      if (Number.isNaN(Date.parse(at))) continue;

      const tokensPerSec = raw_.tokensPerSec;
      const decodeWindowMs = raw_.decodeWindowMs;

      samples.push({
        at,
        ttftMs,
        totalMs,
        outputTokens: Number.isFinite(Number(raw_.outputTokens)) ? Number(raw_.outputTokens) : 0,
        tokensEstimated: raw_.tokensEstimated === true,
        // A null rate is a real answer: the decode window was too short to divide by. `Number(null)`
        // is 0, which would turn "not observable" into "no tokens at all" on the chart.
        tokensPerSec:
          typeof tokensPerSec === 'number' && Number.isFinite(tokensPerSec) ? tokensPerSec : null,
        decodeWindowMs:
          typeof decodeWindowMs === 'number' && Number.isFinite(decodeWindowMs)
            ? decodeWindowMs
            : undefined,
        costUsd: Number.isFinite(Number(raw_.costUsd)) ? Number(raw_.costUsd) : null,
        modelId,
        upstreamModelId:
          typeof raw_.upstreamModelId === 'string' ? raw_.upstreamModelId : undefined,
        source: 'server'
      });
    }

    if (samples.length > 0) {
      samples.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
      result[modelId] = samples;
    }
  }
  return result;
}

/** One listing the server has measured, with the newest reading it holds. */
export type ServerMeasuredListing = {
  /** The listing's catalogue id — the same id the public endpoint and the status page use. */
  id: string;
  /** How many readings the server holds for it, in the window that was fetched. */
  readings: number;
  latestAt: string;
  latestTtftMs: number | null;
  latestTokensPerSec: number | null;
};

/**
 * What the server has measured, for the empty state.
 *
 * A listing with no measurements of its own is not the same as a site that has measured
 * nothing. When the chart is empty the reader needs to know which of the two it is looking at,
 * and where the readings that *do* exist are — otherwise "no measurements yet" reads as "nothing
 * has ever been measured" and the reader leaves with the wrong idea.
 *
 * The summary is what makes that distinction possible: the listings the server measured, how
 * many readings each holds, and the newest reading's own figures. It is a pointer, never a
 * substitute — another listing's numbers are never drawn on this listing's chart.
 */
export function summariseServerMeasurements(
  history: ServerInferenceHistory
): ServerMeasuredListing[] {
  const listings: ServerMeasuredListing[] = [];
  for (const [id, samples] of Object.entries(history ?? {})) {
    if (!Array.isArray(samples) || samples.length === 0) continue;
    const latest = samples[samples.length - 1];
    if (!latest) continue;
    listings.push({
      id,
      readings: samples.length,
      latestAt: latest.at,
      latestTtftMs: Number.isFinite(latest.ttftMs) ? latest.ttftMs : null,
      latestTokensPerSec:
        typeof latest.tokensPerSec === 'number' && Number.isFinite(latest.tokensPerSec)
          ? latest.tokensPerSec
          : null
    });
  }
  // Newest first: the reading a reader would look for is the most recent one.
  return listings.sort((a, b) => Date.parse(b.latestAt) - Date.parse(a.latestAt));
}

/**
 * Fold the server's samples into the models they belong to.
 *
 * A sample already held is not added twice: the reader may have measured the same model
 * themselves, and a chart with the same point drawn twice is a chart with a different
 * distribution than the one that was measured.
 *
 * The newest sample also becomes the headline figure — the same rule the browser's own stored
 * samples follow — so a card shows the latest measurement rather than "no measurement" while
 * the chart below it has a series.
 *
 * ## The join is by listing, not by name
 *
 * A sample is matched to a catalogue row two ways, and the second is the one that matters:
 *
 * 1. by the catalogue id, when the two agree; and
 * 2. by the **upstream listing id** — the id the provider itself uses, which both the sample
 *    and the row carry.
 *
 * The two naming conventions cannot agree, and deliberately so. A catalogue id is a page slug,
 * so it cannot carry OpenRouter's `:free` suffix (a colon in a slug is a different page), and
 * the server names the listing it called with that suffix. So the server measured
 * `or-google__gemma-4-31b-it:free` while the catalogue row is `or-google__gemma-4-31b-it` —
 * the same listing, two names. Joining on the upstream id matches **the listing that was
 * measured**, which is the only join that cannot copy one listing's numbers onto another.
 */
export function applyServerInferenceHistory(
  models: AIModel[],
  history: ServerInferenceHistory,
  limit: number = INFERENCE_SAMPLE_LIMIT
): AIModel[] {
  if (!history || Object.keys(history).length === 0) return models;

  // The same samples, indexed by the listing the provider was asked for.
  const byUpstream = new Map<string, InferenceSample[]>();
  for (const [modelId, samples] of Object.entries(history)) {
    for (const sample of samples ?? []) {
      const listing = sample.upstreamModelId ?? registryModelId(modelId);
      if (!listing) continue;
      const list = byUpstream.get(listing);
      if (list) list.push(sample);
      else byUpstream.set(listing, [sample]);
    }
  }

  return models.map((model) => {
    const stored = [
      ...(history[model.id] ?? []),
      ...(model.upstreamModelId ? (byUpstream.get(model.upstreamModelId) ?? []) : [])
    ];
    if (stored.length === 0) return model;

    const existing = model.metrics.inferenceSamples ?? [];
    const seen = new Set(existing.map((sample) => `${sample.source ?? 'local'}:${sample.at}`));

    const merged = [...existing];
    for (const sample of stored) {
      const key = `${sample.source ?? 'local'}:${sample.at}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(sample);
    }

    merged.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const kept = merged.slice(-limit);

    const latest = kept[kept.length - 1];
    return {
      ...model,
      metrics: {
        ...model.metrics,
        inferenceSamples: kept,
        ttftMs: latest?.ttftMs ?? model.metrics.ttftMs,
        // The newest sample's own figure, including a null rate. A sample whose decode window
        // was too short to divide by is a real answer — "not observable" — and it must not be
        // papered over with an older reading.
        tokensPerSec: latest ? latest.tokensPerSec : model.metrics.tokensPerSec
      }
    };
  });
}
