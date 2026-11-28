import type { AIModel, RttSample } from '../types/model';
import { appendRttSample, RTT_SERVER_HISTORY_LIMIT } from './applyProbe';

/**
 * The gateway round-trip history the server keeps.
 *
 * ## Why this exists
 *
 * The dashboard's live sweep measures every provider gateway from the browser, and those readings
 * used to live only while the tab was open. Reload the page and the chart was back to a single
 * point — "1 reading · too few to summarise" — which reads like the measurement never worked. It
 * did work; it was simply never written down anywhere.
 *
 * The server has been probing the same gateways on a schedule for the status page, so the fix is
 * to keep those readings too and load them here. The chart then opens on the server's record
 * instead of on the point the browser happened to take, and the history is the same for every
 * reader and every device, because it lives in the database rather than in one browser.
 *
 * ## The provenance is kept, not blurred
 *
 * A stored reading is filed as `source: 'server'` and a live one as `source: 'sweep'`. The two
 * are different instruments measuring the same gateway from different places — the machine that
 * hosts the site, and the reader's own browser — and the caption says so. Filing them all as one
 * source would let a chart imply that every point came from the same place.
 *
 * They are also capped separately, so a long visit cannot push the server's record out of the
 * chart and vice versa.
 */

/** How long to wait for the history. Long enough for a cold server, short enough not to delay boot. */
const HISTORY_TIMEOUT_MS = 5000;

/**
 * The default window: the whole record.
 *
 * Thirty days, which is the server's retention, so the chart opens on everything it has rather
 * than on a week of it. The per-source cap still decides how many points are drawn.
 */
const HISTORY_HOURS = 24 * 30;

/** One gateway's stored readings, oldest first. */
export type GatewayHistory = Record<string, RttSample[]>;

/**
 * Fetch the stored series.
 *
 * Degrades to an empty map, never throws: the app must keep working as a purely client-side
 * build, opened from a static file, where there is no server to ask.
 */
export async function fetchGatewayHistory({
  hours = HISTORY_HOURS,
  limit = RTT_SERVER_HISTORY_LIMIT
}: { hours?: number; limit?: number } = {}): Promise<GatewayHistory> {
  try {
    const response = await fetch(`/api/telemetry/history?hours=${hours}&limit=${limit}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(HISTORY_TIMEOUT_MS)
    });
    if (!response.ok) return {};

    const payload = (await response.json()) as {
      ok?: unknown;
      gateways?: unknown;
    };
    if (payload?.ok !== true || !payload.gateways || typeof payload.gateways !== 'object') return {};

    return parseGateways(payload.gateways as Record<string, unknown>);
  } catch {
    // No server, no network, a malformed body — all the same to the caller: no stored history.
    return {};
  }
}

/**
 * Validate the server's payload.
 *
 * The response is data, not trust: a reading with a non-numeric time or a negative duration would
 * draw a point at the wrong place on the chart or a line below zero. Anything that does not parse
 * is dropped rather than repaired.
 */
function parseGateways(raw: Record<string, unknown>): GatewayHistory {
  const result: GatewayHistory = {};
  for (const [gatewayId, value] of Object.entries(raw)) {
    if (!Array.isArray(value)) continue;

    const samples: RttSample[] = [];
    for (const entry of value) {
      if (!entry || typeof entry !== 'object') continue;
      const at = Date.parse(String((entry as { at?: unknown }).at ?? ''));
      const ms = Number((entry as { ms?: unknown }).ms);
      if (!Number.isFinite(at) || !Number.isFinite(ms) || ms <= 0) continue;
      samples.push({ at, value: ms, source: 'server' });
    }

    if (samples.length > 0) {
      // Oldest first, so the chart draws the readings in the order they happened.
      samples.sort((a, b) => a.at - b.at);
      result[gatewayId] = samples;
    }
  }
  return result;
}

/**
 * Fold the stored series into the models that use each gateway.
 *
 * Keyed on the **serving** gateway (`gatewayId`), the same key the live sweep uses — a listing
 * served by OpenRouter is measured at OpenRouter's endpoint, not at the publisher's.
 *
 * A reading already in the series is not added twice: the live sweep and the server's own rounds
 * can land on the same instant, and a chart with the same point drawn twice is a chart with a
 * different distribution than the one that was measured.
 */
export function applyGatewayHistory(
  models: AIModel[],
  history: GatewayHistory,
  limit: number = RTT_SERVER_HISTORY_LIMIT
): AIModel[] {
  if (!history || Object.keys(history).length === 0) return models;

  return models.map((model) => {
    const gatewayId = model.gatewayId ?? model.providerId;
    const stored = history[gatewayId];
    if (!stored || stored.length === 0) return model;

    // Newest N of the server's readings: the chart wants the recent window, and the server
    // keeps far more than the chart can show.
    const wanted = stored.length > limit ? stored.slice(-limit) : stored;

    const existing = model.metrics.rttHistory ?? [];
    const seen = new Set(existing.map((sample) => `${sample.source}:${sample.at}`));

    let merged = existing;
    for (const sample of wanted) {
      const key = `${sample.source}:${sample.at}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged = appendRttSample(merged, sample);
    }

    if (merged === existing) return model;
    return { ...model, metrics: { ...model.metrics, rttHistory: merged } };
  });
}
