/**
 * What a developer feels, per provider.
 *
 * ## Why this exists
 *
 * The gateway round trip is a **front-door** measurement: it says how long the provider's door
 * took to answer. It is not what a caller feels, because a call is not a door. The site's own
 * inference samples say how much more there is: paired against the same day's gateway reading,
 * a real call's time to first token was a **median 392 ms** above it, and the ping understated
 * what the caller feels by **82%** on Groq and **469%** on Google.
 *
 * So the site already measures the thing that matters — it makes real streaming calls and keeps
 * the time to first token, the total time and the decode speed — but it only shows those on the
 * individual model's card. The provider-level figures (the scorecards, the status page, the
 * public API) still published the ping.
 *
 * This module turns the real calls into the provider-level figure, with the model names beside
 * it, because a time to first token belongs to a **model** and only to a model: a provider's
 * "latency" is a spread from its fastest model to its slowest, and publishing the spread's
 * median without saying which models it covers would be the same mistake as publishing a ping
 * without saying which server it hit.
 *
 * ## What it refuses to publish
 *
 * - **Nothing**, when there are no real calls. There is no fallback to the gateway reading here:
 *   the caller decides what to publish when there is no call evidence, and the honest answer for
 *   a provider with no calls is "not measured".
 * - **An aggregate from fewer than three samples.** With one sample a "median" is that sample,
 *   and with two it is whichever of the two is lower. Below three, the provider-level figure is
 *   absent and the per-model figures stand on their own.
 * - **A figure without its model list.** Every aggregate here travels with the models it covers.
 *
 * ## The cost
 *
 * `costUsd` is what the site's own calls cost in API charges. A call made on a provider's free
 * allowance costs nothing and is recorded with no cost at all, so the sum is the cash that left
 * the account — not the list price of the tokens, which would describe a call nobody paid for.
 */

/** The window the figures are computed over. */
export const CALL_LATENCY_WINDOW_DAYS = 7;

/**
 * How many real calls a provider needs before its aggregate is published.
 *
 * Three is the smallest number from which a median says anything: with one sample the median
 * is that sample, and with two it is the lower of the two.
 */
export const CALL_LATENCY_MIN_SAMPLES = 3;

/** Nearest-rank percentile. Returns null when there is nothing to rank. */
export function percentile(values, p) {
  const sorted = values
    .filter((value) => typeof value === 'number' && Number.isFinite(value))
    .sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

/** The median, or null when there is nothing to take the median of. */
export function median(values) {
  return percentile(values, 50);
}

/**
 * @typedef {object} CallSample
 * @property {string} at ISO-8601 instant.
 * @property {number} ttftMs Time to first token.
 * @property {number|null} [totalMs]
 * @property {number|null} [tokensPerSec]
 * @property {number|null} [costUsd]
 * @property {string} [providerId] The **serving** provider.
 */

/**
 * Build the provider-level real-call figures.
 *
 * @param {Record<string, CallSample[]>} samplesByModel The inference history's own shape.
 * @param {object} [options]
 * @param {(modelId: string) => string|null} [options.nameOf] The model's display name.
 * @param {number} [options.windowDays]
 * @param {number} [options.minSamples]
 * @param {number} [options.now]
 * @param {number} [options.until] The end of the window, as an instant. The default is "now",
 *   but the keyless surfaces pass the start of today, because they publish the previous build.
 * @param {Record<string, number[]>|null} [options.requestTimes]
 *   The site's **first** request times per provider over the same window, in milliseconds. They
 *   are the front door the call had to knock at, and they are compared like with like: both are
 *   first requests, both open a connection.
 * @returns {Map<string, object>} providerId -> the figure. Absent when there is no evidence.
 */
export function buildProviderCallLatency(
  samplesByModel,
  {
    nameOf = () => null,
    windowDays = CALL_LATENCY_WINDOW_DAYS,
    minSamples = CALL_LATENCY_MIN_SAMPLES,
    now = Date.now(),
    until = Number.POSITIVE_INFINITY,
    requestTimes = null
  } = {}
) {
  const since = new Date(now - Math.max(0, windowDays) * 24 * 60 * 60 * 1000).toISOString();
  // The end of the window. The default is "no end", which is not a date the clock can print, so
  // it is spelled as the last instant a date can hold.
  const untilIso = Number.isFinite(until) ? new Date(until).toISOString() : '9999-12-31T23:59:59.999Z';
  const providers = new Map();

  for (const [modelId, samples] of Object.entries(samplesByModel ?? {})) {
    if (!Array.isArray(samples)) continue;

    for (const sample of samples) {
      if (!sample || typeof sample.at !== 'string' || sample.at < since || sample.at >= untilIso) continue;
      if (typeof sample.ttftMs !== 'number' || !Number.isFinite(sample.ttftMs)) continue;
      const providerId = sample.providerId;
      if (!providerId) continue;

      if (!providers.has(providerId)) {
        providers.set(providerId, { providerId, samples: [], models: new Map(), costUsd: 0 });
      }
      const provider = providers.get(providerId);
      provider.samples.push(sample);

      if (!provider.models.has(modelId)) provider.models.set(modelId, []);
      provider.models.get(modelId).push(sample);

      if (typeof sample.costUsd === 'number' && Number.isFinite(sample.costUsd)) {
        provider.costUsd += sample.costUsd;
      }
    }
  }

  const out = new Map();
  for (const [providerId, provider] of providers) {
    const ttfts = provider.samples.map((s) => s.ttftMs);
    const totals = provider.samples.map((s) => s.totalMs).filter((v) => typeof v === 'number');
    const speeds = provider.samples.map((s) => s.tokensPerSec).filter((v) => typeof v === 'number');

    const perModel = [...provider.models.entries()]
      .map(([modelId, samples]) => {
        const modelTtfts = samples.map((s) => s.ttftMs);
        const modelSpeeds = samples.map((s) => s.tokensPerSec).filter((v) => typeof v === 'number');
        const modelTotals = samples.map((s) => s.totalMs).filter((v) => typeof v === 'number');
        const modelCost = samples.reduce(
          (total, s) => (typeof s.costUsd === 'number' && Number.isFinite(s.costUsd) ? total + s.costUsd : total),
          0
        );
        return {
          modelId,
          shortName: nameOf(modelId) ?? null,
          samples: samples.length,
          medianTtftMs: median(modelTtfts),
          p95TtftMs: percentile(modelTtfts, 95),
          medianTotalMs: median(modelTotals),
          medianTokensPerSec: median(modelSpeeds),
          /** What the site's calls to this model cost. Zero for a call on a free allowance. */
          costUsd: Math.round(modelCost * 1e6) / 1e6,
          newestAt: samples.reduce((max, s) => (s.at > max ? s.at : max), samples[0].at)
        };
      })
      // Slowest first: the model that makes a caller wait is the one a reader wants to see.
      .sort((a, b) => (b.medianTtftMs ?? 0) - (a.medianTtftMs ?? 0));

    const newestAt = provider.samples.reduce((max, s) => (s.at > max ? s.at : max), provider.samples[0].at);
    const oldestAt = provider.samples.reduce((min, s) => (s.at < min ? s.at : min), provider.samples[0].at);

    const callMedian = provider.samples.length >= minSamples ? median(ttfts) : null;

    /**
     * The front door, compared like with like.
     *
     * The site's own **first** request to the same provider: the one that opened the connection.
     * The real call opened a connection too, so the two are the same kind of measurement and the
     * difference between them is the part a developer waits for that answering the door does not
     * cover.
     *
     * The comparison needs the aggregate on both sides, so it is absent until the provider has
     * enough calls to have one.
     */
    const request = (() => {
      const times = Array.isArray(requestTimes?.[providerId]) ? requestTimes[providerId] : [];
      const requestMedianMs = times.length ? median(times) : null;
      return {
        basis: 'first_request',
        medianMs: requestMedianMs,
        samples: times.length,
        differenceMs:
          callMedian !== null && requestMedianMs !== null ? callMedian - requestMedianMs : null
      };
    })();

    out.set(providerId, {
      providerId,
      basis: 'real_calls',
      /**
       * The aggregate is only published when there are enough calls behind it. The per-model
       * figures are always there, because one call to one model is still a measurement of that
       * model.
       */
      samples: provider.samples.length,
      models: perModel.length,
      medianTtftMs: callMedian,
      p95TtftMs: provider.samples.length >= minSamples ? percentile(ttfts, 95) : null,
      medianTotalMs: provider.samples.length >= minSamples && totals.length ? median(totals) : null,
      medianTokensPerSec: provider.samples.length >= minSamples && speeds.length ? median(speeds) : null,
      /** What the site's own measurements cost. A reader deserves to know who paid for them. */
      costUsd: Math.round(provider.costUsd * 1e6) / 1e6,
      /** The window the figures are computed over, so the number says how fresh it is. */
      windowDays,
      /** The front door this call knocked at, and the difference between the two. */
      request,
      /**
       * Where these readings come from.
       *
       * The same vantage the request figures carry: the site's own machine, on its own network.
       * A developer in another country sees another number, and the page says so rather than
       * pretending the figure is universal.
       */
      vantage: {
        source: "the site's own calls",
        vantage: 'one machine, one network — not a population median',
        notComparableTo: [
          'a lab benchmark from another network or region',
          'the latency a reader sees from their own machine'
        ]
      },
      perModel,
      newestAt,
      oldestAt
    });
  }

  return out;
}

/**
 * The figures as a plain object, keyed by provider id.
 *
 * A Map is the right shape inside the process and the wrong shape in a payload:
 * `JSON.stringify` turns a Map into `{}`. Every route that publishes these figures goes through
 * this, so a provider's figure can never be silently emptied by the serialiser.
 *
 * @param {Map<string, object>|Record<string, object>|null|undefined} figures
 * @returns {Record<string, object>}
 */
export function providerCallLatencyObject(figures) {
  const out = {};
  const entries = figures instanceof Map ? [...figures.entries()] : Object.entries(figures ?? {});
  for (const [providerId, figure] of entries) out[providerId] = figure;
  return out;
}

/**
 * One provider's figure, or null when there is no evidence for it.
 *
 * A provider with no real calls has **no** call figure — not a zero, not a fallback to the
 * gateway ping. The two measure different things, and substituting one for the other is the
 * mistake this module exists to avoid.
 *
 * @param {Map<string, object>|Record<string, object>|null|undefined} figures
 * @param {string} providerId
 * @returns {object|null}
 */
export function providerCallLatencyFor(figures, providerId) {
  if (!providerId) return null;
  if (figures instanceof Map) return figures.get(providerId) ?? null;
  return figures?.[providerId] ?? null;
}
