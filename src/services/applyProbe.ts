import type { AIModel, InferenceSample, ProviderId, RttSample } from '../types/model';
import type { ProviderProbe } from './providerStatusService';
import { isDeprecated, isRetired } from './modelLifecycle';

/** How many real inference samples to keep per model. */
export const INFERENCE_SAMPLE_LIMIT = 30;

/**
 * How many gateway readings to keep, **per instrument**.
 *
 * Deliberately a budget per source rather than one shared cap. With a single 40-slot array, forty
 * rapid clicks on Ping evicted the whole ~8.8 minutes of sweep history — and because the chart
 * drew both as one series, the result looked like ordinary traffic rather than like the sweep data
 * having been overwritten. Splitting the budget makes that impossible: a ping can only ever evict
 * an earlier ping.
 *
 * The manual budget is smaller because a manual ping is a deliberate act on one gateway, whereas
 * the sweep is what the chart is mostly *about*.
 */
export const RTT_SWEEP_HISTORY_LIMIT = 40;
export const RTT_MANUAL_HISTORY_LIMIT = 10;

/**
 * How many of the **server's** recorded readings to keep.
 *
 * Its own budget, for the same reason the sweep's is its own: the series is made of readings
 * from two instruments — the machine that hosts the site and the reader's browser — and a long
 * visit must not push the server's record out of the chart (or the other way round).
 */
export const RTT_SERVER_HISTORY_LIMIT = 40;

/**
 * Append one reading, evicting only from the instrument that produced it.
 *
 * Kept oldest-first by `at` so the chart draws in the order the readings actually happened,
 * whichever instrument produced them. Sorting rather than appending matters once two instruments
 * interleave: a ping that lands mid-sweep belongs in the middle of the series, not at the end.
 */
export function appendRttSample(history: RttSample[], sample: RttSample): RttSample[] {
  const limit =
    sample.source === 'manual'
      ? RTT_MANUAL_HISTORY_LIMIT
      : sample.source === 'server'
        ? RTT_SERVER_HISTORY_LIMIT
        : RTT_SWEEP_HISTORY_LIMIT;

  const sameSource = history
    .filter((existing) => existing.source === sample.source)
    .slice(-(limit - 1));
  const otherSource = history.filter((existing) => existing.source !== sample.source);

  return [...otherSource, ...sameSource, sample].sort((a, b) => a.at - b.at);
}

/**
 * Whether a **provider-level** observation may replace a model's own status.
 *
 * It may not, once the publisher has retired the model. Both instruments that write a status here
 * — a gateway probe and an official status feed — observe the *provider*, and a provider being up
 * says nothing about whether one of its models is still served. Anthropic's status page reported
 * `operational` while `claude-3-5-sonnet` had been retired for a year, and the app repeated it:
 * a dead model rendered as callable, with a retirement message underneath contradicting the pill.
 *
 * `deprecated` is a lifecycle verdict from the publisher. Only the publisher can lift it.
 */
export function mayAdoptProviderStatus(model: AIModel): boolean {
  return !isRetired(model) && !isDeprecated(model);
}

/**
 * Fold a batch of provider probe results into the models belonging to those providers.
 *
 * The important rule is that **a failed probe adds no sample**: `latencyMs` is null when no round
 * trip completed, and treating that as a reading is what put fabricated points on the chart.
 *
 * TTFT and throughput are deliberately untouched. A reachability probe cannot observe either.
 *
 * `at` is a parameter rather than a `Date.now()` inside the function so the merge stays pure —
 * React StrictMode invokes a state updater twice, and an updater that reads the clock would
 * produce two different series from the same probe.
 */
export function applyProviderProbes(
  models: AIModel[],
  probeMap: Partial<Record<ProviderId, ProviderProbe>>,
  at: number
): AIModel[] {
  return models.map((model) => {
    // A registry listing's `providerId` names the publisher, while `gatewayId` names the
    // endpoint that actually served the request. The probe measured the gateway, so attaching
    // its reading under the publisher put Anthropic's round trip on an OpenRouter listing and
    // made the card's provider header disagree with its own number. Key on the serving gateway.
    const gatewayId = model.gatewayId ?? model.providerId;
    const probed = probeMap[gatewayId];
    if (!probed) return model;

    // Real samples are preserved; a failed probe simply contributes nothing. The current
    // reading becomes unknown rather than being back-filled with a stale value.
    const rttHistory =
      probed.latencyMs !== null
        ? appendRttSample(model.metrics.rttHistory, { at, value: probed.latencyMs, source: 'sweep' })
        : model.metrics.rttHistory;

    return {
      ...model,
      // A reachability probe answers "is the provider's gateway up", not "is this model still
      // served" — see `mayAdoptProviderStatus`. The probe still owns `latencyMs`,
      // `lastHttpCode` and `statusVerified` for that model; it does not own its lifecycle.
      status: mayAdoptProviderStatus(model) ? probed.status : model.status,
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
