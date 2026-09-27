import type { AIModel, InferenceSample, ProviderId } from '../types/model';
import type { ProviderProbe } from './providerStatusService';

/** How many real inference samples to keep per model. */
export const INFERENCE_SAMPLE_LIMIT = 30;

/**
 * Fold a batch of provider probe results into the models belonging to those providers.
 *
 * Extracted from the component so the merge rules are testable without rendering React. The
 * important one is that **a failed probe adds no sample**: `latencyMs` is null when no round trip
 * completed, and treating that as a reading is what put fabricated points on the chart.
 *
 * TTFT and throughput are deliberately untouched. A reachability probe cannot observe either.
 */
export function applyProviderProbes(
  models: AIModel[],
  probeMap: Partial<Record<ProviderId, ProviderProbe>>,
  historyLimit: number
): AIModel[] {
  return models.map((model) => {
    const probed = probeMap[model.providerId];
    if (!probed) return model;

    // Real samples are preserved; a failed probe simply contributes nothing. The current
    // reading becomes unknown rather than being back-filled with a stale value.
    const rttHistory =
      probed.latencyMs !== null
        ? [...model.metrics.rttHistory, probed.latencyMs].slice(-historyLimit)
        : model.metrics.rttHistory;

    return {
      ...model,
      status: probed.status,
      metrics: {
        ...model.metrics,
        latencyMs: probed.latencyMs,
        rttHistory,
        lastHttpCode: probed.httpCode,
        statusVerified: probed.statusVerified,
        // Cleared on a successful probe, so a stale reason cannot outlive the failure it
        // described and be read as current.
        lastProbeError: probed.latencyMs === null ? probed.errorMessage : undefined,
        probed: true,
        lastChecked: 'Live probe'
      }
    };
  });
}

/**
 * Append a real inference sample to the model it came from.
 *
 * Only the target model changes. The top-level `ttftMs` and `tokensPerSec` are set to the newest
 * sample so they always describe the most recent real call rather than an average the UI would
 * have to explain. A failed measurement produces no sample and therefore never reaches here,
 * which is what keeps a failure from appearing as a reading.
 */
export function applyInferenceSample(
  models: AIModel[],
  sample: InferenceSample,
  limit: number = INFERENCE_SAMPLE_LIMIT
): AIModel[] {
  return models.map((model) => {
    if (model.id !== sample.modelId) return model;

    const inferenceSamples = [...(model.metrics.inferenceSamples ?? []), sample].slice(-limit);

    return {
      ...model,
      metrics: {
        ...model.metrics,
        inferenceSamples,
        ttftMs: sample.ttftMs,
        tokensPerSec: sample.tokensPerSec
      }
    };
  });
}
