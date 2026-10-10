import type { AIModel, InferenceSample } from '../types/model';
import { parseKeyRateLimit } from './keyRateLimit';

export const MEASUREMENTS_STORAGE_KEY = 'modelpulse_inference_samples';

/** Per-model cap. Matches `INFERENCE_SAMPLE_LIMIT` in `applyProbe`. */
export const MAX_STORED_SAMPLES_PER_MODEL = 30;

/**
 * Real measurements survive a reload.
 *
 * They are the only expensive data this app produces — every one of them spends API credit — and
 * they previously lived in React state alone. Reloading the page therefore wiped them, and the
 * TTFT and decode-speed charts went blank again, which reads exactly like the measurements never
 * worked in the first place.
 *
 * Gateway RTT is deliberately *not* persisted: it costs nothing to recollect and refreshes within
 * seconds of load, so storing it would only add staleness.
 */

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Defensive: `localStorage` can hold anything, including data written by an older version. */
function parseSample(value: unknown): InferenceSample | null {
  if (!value || typeof value !== 'object') return null;

  const raw = value as Record<string, unknown>;
  if (typeof raw.modelId !== 'string' || !isFiniteNumber(raw.ttftMs) || !isFiniteNumber(raw.totalMs)) {
    return null;
  }

  return {
    at: typeof raw.at === 'string' ? raw.at : new Date(0).toISOString(),
    ttftMs: raw.ttftMs,
    totalMs: raw.totalMs,
    outputTokens: isFiniteNumber(raw.outputTokens) ? raw.outputTokens : 0,
    tokensEstimated: raw.tokensEstimated === true,
    // Null rather than 0: a stored sample whose provider sent everything in one burst genuinely
    // has no rate, and 0 would draw a point on the chart claiming it decoded nothing.
    tokensPerSec: isFiniteNumber(raw.tokensPerSec) ? raw.tokensPerSec : null,
    decodeWindowMs: isFiniteNumber(raw.decodeWindowMs) ? raw.decodeWindowMs : undefined,
    costUsd: isFiniteNumber(raw.costUsd) ? raw.costUsd : null,
    modelId: raw.modelId,
    upstreamModelId: typeof raw.upstreamModelId === 'string' ? raw.upstreamModelId : undefined,
    // The key's remaining quota at the moment of the call. Survives a reload because the reset
    // countdown is only meaningful against the time the call was made, which `at` records.
    rateLimit: parseKeyRateLimit(raw.rateLimit)
  };
}

/** Stored samples by model id. Returns an empty map for missing, malformed or unreadable data. */
export function loadStoredSamples(): Record<string, InferenceSample[]> {
  try {
    const raw = localStorage.getItem(MEASUREMENTS_STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const result: Record<string, InferenceSample[]> = {};
    for (const [modelId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(value)) continue;
      const samples = value
        .map(parseSample)
        .filter((sample): sample is InferenceSample => sample !== null)
        .slice(-MAX_STORED_SAMPLES_PER_MODEL);
      if (samples.length > 0) result[modelId] = samples;
    }
    return result;
  } catch {
    return {};
  }
}

export function saveStoredSamples(samples: Record<string, InferenceSample[]>): void {
  try {
    localStorage.setItem(MEASUREMENTS_STORAGE_KEY, JSON.stringify(samples));
  } catch {
    // Storage can be full or blocked. Losing the cache is not worth breaking the app over.
  }
}

/** Pull the measured samples out of the model list, for persistence. */
export function collectSamples(models: AIModel[]): Record<string, InferenceSample[]> {
  const result: Record<string, InferenceSample[]> = {};
  for (const model of models) {
    const samples = model.metrics.inferenceSamples;
    if (samples && samples.length > 0) result[model.id] = samples;
  }
  return result;
}

/**
 * Re-attach stored samples to the catalogue and promote the newest one into the headline metrics,
 * so the model cards show measured values too and not just the charts.
 */
export function applyStoredSamples(
  models: AIModel[],
  stored: Record<string, InferenceSample[]>
): AIModel[] {
  return models.map((model) => {
    const samples = stored[model.id];
    if (!samples || samples.length === 0) return model;

    const latest = samples[samples.length - 1];
    return {
      ...model,
      metrics: {
        ...model.metrics,
        inferenceSamples: samples,
        ttftMs: latest.ttftMs,
        tokensPerSec: latest.tokensPerSec
      }
    };
  });
}

/** Total number of stored measurements, for reporting. */
export function countStoredSamples(stored: Record<string, InferenceSample[]>): number {
  return Object.values(stored).reduce((total, samples) => total + samples.length, 0);
}
