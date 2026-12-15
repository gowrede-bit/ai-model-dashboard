/**
 * Provider scorecards, computed from what the server actually recorded.
 *
 * ## What a scorecard is, and what it refuses to be
 *
 * It is a set of raw components: how many days were measured, how many answered cleanly, the p95
 * of the latencies that were recorded, how many days were bad, how many models the catalogue
 * lists, how many are free to start, and how many were deprecated or retired in the window. Every
 * number states its own denominator.
 *
 * It is **not** a composite score. A single number would hide which component moved, and the whole
 * point of this project is that a reader can see the components. A provider with 100% uptime over
 * three measured days is not the same as one with 99% over ninety, and the card says which it is.
 */
import { providerCallLatencyFor } from './providerCallLatency.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The worst state recorded during a day, falling back to its last reading. */
function stateOf(day) {
  return day?.worstStatus ?? day?.status ?? 'unknown';
}

function latencyOf(day) {
  const value = day?.worstLatencyMs ?? day?.latencyMs;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * The day's repeat request — the round trip over a connection that was already open.
 *
 * This is the figure that compares with an application in steady state. The first request pays
 * for DNS, TCP and TLS, and on this collector that was the difference between 480ms and 198ms
 * for OpenAI, and between 2555ms and 316ms for Qwen.
 */
function warmLatencyOf(day) {
  const value = day?.worstWarmLatencyMs ?? day?.warmLatencyMs;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * How many warm readings are needed before they are worth summarising.
 *
 * Three is the smallest number from which a percentile says anything at all: with one reading
 * the "p50" is that reading, and with two it is whichever of the two is lower. Below that, the
 * first-request figures are used and the card says which basis it is on.
 */
const WARM_READINGS_MIN = 3;

/** Nearest-rank percentile. Returns null when there is nothing to rank. */
export function percentile(values, p) {
  const sorted = values.filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

function withinDays(date, sinceIso) {
  if (typeof date !== 'string' || date === '') return false;
  return date.slice(0, 10) >= sinceIso;
}

/**
 * @param {object} options
 * @param {{ providers?: Array<object> }} options.statusIndex
 * @param {ReturnType<import('./cloud/statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {Array<object>} options.catalogue
 * @param {number} [options.days]
 * @param {Map<string, object>|Record<string, object>|null} [options.callLatency]
 *   The provider-level real-call figures, keyed by provider id. A provider with no real calls
 *   gets **no** call figure — the gateway reading is not a substitute for one, because the two
 *   measure different things.
 */
export function buildScorecards({ statusIndex, snapshots, catalogue, days = 90, callLatency = null }) {
  const since = snapshots?.recordingSince?.() ?? null;
  const history = snapshots?.history?.({ days }) ?? new Map();
  const entries = Array.isArray(catalogue) ? catalogue : [];
  const sinceIso = new Date(Date.now() - Math.max(0, days - 1) * DAY_MS).toISOString().slice(0, 10);

  return (statusIndex?.providers ?? []).map((provider) => {
    const providerModels = entries.filter((entry) => (entry.providerId ?? entry.servingProviderId) === provider.id);
    const recorded = history.get(provider.id) ?? [];
    const measured = recorded.filter((day) => stateOf(day) !== 'unknown');
    const clean = measured.filter((day) => stateOf(day) === 'operational').length;
    const firstRequestLatencies = recorded.map(latencyOf).filter((value) => value !== null);
    const warmLatencies = recorded.map(warmLatencyOf).filter((value) => value !== null);
    // The warm figures are the ones that compare with an application in steady state, so they are
    // preferred — once there are enough of them to summarise. Before that, and for the days
    // recorded before the collector took them, the first-request figures are used and the card
    // says which basis it is on rather than blending the two.
    const useWarm = warmLatencies.length >= WARM_READINGS_MIN;
    const latencies = useWarm ? warmLatencies : firstRequestLatencies;
    const badDays = measured.filter((day) => ['down', 'degraded'].includes(stateOf(day))).length;
    const last = measured[measured.length - 1] ?? null;

    const deprecatedInWindow = providerModels.filter(
      (entry) =>
        withinDays(entry.deprecatedAt, sinceIso) || withinDays(entry.retiredAt, sinceIso)
    ).length;

    return {
      id: provider.id,
      name: provider.name,
      statusPageUrl: provider.statusPageUrl ?? null,
      current: last
        ? {
            day: last.day,
            state: stateOf(last),
            latencyMs: latencyOf(last),
            warmLatencyMs: warmLatencyOf(last)
          }
        : null,
      models: {
        total: providerModels.length,
        freeToStart: providerModels.filter((entry) => entry.freeTier === true).length,
        priced: providerModels.filter(
          (entry) => entry.inputPerMillion !== null && entry.inputPerMillion !== undefined
        ).length,
        retired: providerModels.filter((entry) => entry.lifecycle === 'retired').length,
        deprecated: providerModels.filter((entry) => entry.lifecycle === 'deprecated').length,
        deprecatedInWindow
      },
      reliability: {
        windowDays: days,
        measuredDays: measured.length,
        cleanDays: clean,
        uptimePct: measured.length === 0 ? null : Math.round((clean / measured.length) * 1000) / 10,
        badDays,
        p95LatencyMs: percentile(latencies, 95),
        medianLatencyMs: percentile(latencies, 50),
        /**
         * Which kind of latency the percentiles above are.
         *
         * `warm` is the repeat request over a connection that was already open — the request time
         * an application in steady state sees. `first` is the request that opened the connection,
         * handshake included. The card never blends them, because a percentile of mixed bases is
         * not a measurement of anything.
         */
        latencyBasis: useWarm ? 'warm' : 'first',
        /** How many readings the percentiles are computed from. */
        latencyDays: latencies.length,
        /** How many days carry a warm reading, whether or not they were used. */
        warmDays: warmLatencies.length,
        recordingSince: since
      },
      /**
       * Where these readings come from.
       *
       * The latency percentiles are **one machine's** view of a provider: the site's own
       * collector, in one place, on one network, six-hourly. That is enough to say whether a
       * provider was answering, and enough to compare it with itself over time. It is not a
       * population median, and a reader who assumes it is will compare a 180 ms figure with a
       * benchmark measured on a different continent and conclude one of them is wrong.
       *
       * So the vantage travels with the numbers.
       */
      vantage: {
        source: "the site's own collector",
        cadence: 'six-hourly',
        vantage: 'one machine, one network — not a population median',
        /**
         * What the latency figures on this card actually measure.
         *
         * `warm` is the repeat request over a connection that was already open: the request time
         * an application in steady state sees. `first` is the request that opened the connection,
         * with DNS, TCP and TLS inside it — which is what a reader comparing the site with a
         * benchmark would otherwise assume, and the reason a first-request figure looks so much
         * worse than the provider really is.
         */
        latency: useWarm
          ? 'warm request time — the connection was already open'
          : 'first request — DNS, TCP and TLS included',
        comparableTo: [
          'the same provider on the same collector over time',
          'other providers measured by the same collector'
        ],
        notComparableTo: [
          'a lab benchmark from another network or region',
          'the latency a reader sees from their own machine'
        ]
      },
      /**
       * What a **real call** to this provider feels like.
       *
       * The request time above is the provider's front door. This is the call: the time to
       * first token, the decode speed, the models it covers and what the calls cost. It is
       * `null` when the site has made no real call to this provider — never the request time
       * wearing a different label.
       */
      callLatency: providerCallLatencyFor(callLatency, provider.id),
      // Deliberately absent: a single headline score, and a price-change count the recorded data
      // cannot support. The page says "not recorded" for those rather than inventing a figure.
      priceChangesInWindow: null
    };
  });
}

/** The components, as sentences, for a page or a terminal. */
export function scorecardLines(scorecard) {
  if (!scorecard) return [];
  const { reliability, models } = scorecard;
  const lines = [
    `${scorecard.name}`,
    `  models                 ${models.total} (${models.priced} priced, ${models.freeToStart} with a free tier)`,
    `  lifecycle              ${models.retired} retired, ${models.deprecated} deprecated (${models.deprecatedInWindow} in the last ${reliability.windowDays} days)`
  ];
  if (reliability.measuredDays === 0) {
    lines.push(`  reliability            not measured yet (recording since ${reliability.recordingSince ?? 'unknown'})`);
    return lines;
  }
  lines.push(
    `  uptime                 ${reliability.uptimePct}% over ${reliability.measuredDays} measured day${reliability.measuredDays === 1 ? '' : 's'} (${reliability.badDays} bad)`
  );
  lines.push(
    `  latency                p50 ${reliability.medianLatencyMs ?? '—'}ms · p95 ${reliability.p95LatencyMs ?? '—'}ms`
  );
  /**
   * The real call, when there is one.
   *
   * The request time above is the provider's front door. This is what a developer waits for:
   * the time to first token, how many calls it is based on, which models it covers and what the
   * calls cost. A provider with no real calls gets no line here — silence is the honest answer,
   * because there is no measurement to report.
   */
  const call = scorecard.callLatency;
  if (call) {
    lines.push(
      `  real call               ${
        call.medianTtftMs === null
          ? `too few calls to summarise (${call.samples})`
          : `p50 ${call.medianTtftMs}ms to first token · p95 ${call.p95TtftMs ?? '—'}ms`
      } · ${call.samples} call${call.samples === 1 ? '' : 's'} across ${call.models} model${call.models === 1 ? '' : 's'} · cost $${call.costUsd.toFixed(4)}`
    );
    for (const model of call.perModel ?? []) {
      lines.push(
        `    ${model.shortName ?? model.modelId}          ${model.medianTtftMs ?? '—'}ms to first token · ${model.samples} call${model.samples === 1 ? '' : 's'}`
      );
    }
  }
  return lines;
}