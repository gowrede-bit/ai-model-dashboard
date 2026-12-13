import type { AIModel, FreeTierType, MetricValue } from '../types/model';
import { seriesSpanMs } from './sparklineScale';

/**
 * Effective-value selectors.
 *
 * Every metric is either something this client observed or explicitly unknown. There are no
 * fallback estimates: the catalogue used to carry hand-written latency, throughput and uptime
 * figures that were never sourced from vendor documentation, and showing them — even labelled
 * "est." — implied a provenance that did not exist. If we did not measure it, the UI says so.
 *
 * These live outside the component module so both UI and services can use them without
 * importing React, and so the component file only exports a component.
 *
 * ## Numbers are grouped by a fixed locale
 *
 * Every `toLocaleString` here passes `'en-US'` explicitly. Left unpinned it uses the runtime's
 * default, and the pages are prerendered on a server that need not share the reader's locale:
 * the box runs under an Indian locale, so the HTML a crawler received said `1,60,000 TPM` while
 * a browser in the US rendered `160,000 TPM` from the same figure. Grouping does not change the
 * number, but two documents disagreeing about how to write it is exactly the kind of quiet
 * inconsistency this project tries not to ship.
 */

/** Measured client RTT, or unknown until a probe completes. */
export function latencyOf(model: AIModel): MetricValue {
  return model.metrics.latencyMs !== null
    ? { value: model.metrics.latencyMs, source: 'live' }
    : { value: null, source: 'unavailable' };
}

/** Measured throughput, or unknown until a real stream is observed. */
export function throughputOf(model: AIModel): MetricValue {
  return model.metrics.tokensPerSec !== null
    ? { value: model.metrics.tokensPerSec, source: 'live' }
    : { value: null, source: 'unavailable' };
}

/**
 * Time to first token. Deliberately never derived — it requires a real inference call, so
 * without an API key the honest answer is "unknown", not a plausible-looking number.
 */
export function ttftOf(model: AIModel): MetricValue {
  return model.metrics.ttftMs !== null
    ? { value: model.metrics.ttftMs, source: 'live' }
    : { value: null, source: 'unavailable' };
}

/**
 * Measured throughput for ranking, or null when unmeasured. Returning null rather than a
 * stand-in keeps unprobed models out of throughput comparisons entirely, instead of ranking
 * them on a number nobody took.
 */
export function comparableThroughput(model: AIModel): number | null {
  return model.metrics.tokensPerSec;
}

/** A gateway round trip described by its distribution rather than by one draw from it. */
export interface RttSummary {
  median: number;
  p95: number;
  count: number;
  /**
   * Real time the readings span, in ms, or null when there is only one to span.
   *
   * The chart now plots readings at their true times, so the *shape* already shows a burst and a
   * long sweep differently. This number is still stated because a 130px-wide sparkline cannot be
   * read to the minute: the shape says "these were unevenly spaced", this says "over 8.8 min".
   */
  spanMs: number | null;
}

/**
 * The measured values alone, in the order the readings happened.
 *
 * The chart plots numbers, so this is the one place the `RttSample` wrapper is unwrapped. Kept
 * beside the summary so both read the same series the same way — and derived from `rttSeriesOf`
 * rather than filtering `rttHistory` again, so the values and the times it is plotted against
 * cannot be two different sets of readings.
 */
export function rttValuesOf(model: AIModel): number[] {
  return rttSeriesOf(model).map((point) => point.value);
}

/**
 * The reading times alone, parallel to `rttValuesOf` by construction.
 *
 * These are what give the chart a horizontal axis: `at` is the x coordinate, so the reader can
 * see that ten pings landed inside twenty seconds and that nothing was measured for an hour
 * afterwards. Dropping them — as the chart used to — made every series evenly spaced whether it
 * was or not.
 */
export function rttTimesOf(model: AIModel): number[] {
  return rttSeriesOf(model).map((point) => point.at);
}

/**
 * The gateway series as `{ at, value }` pairs, oldest first.
 *
 * The single unwrap point for the chart. Readings that cannot be plotted are dropped here rather
 * than in the renderer: a non-finite value or timestamp would otherwise reach the SVG path as a
 * `NaN` and take the whole line with it, and `rttValuesOf`/`rttTimesOf` both read this so they
 * can never disagree about which readings exist.
 */
export function rttSeriesOf(model: AIModel): Array<{ at: number; value: number }> {
  return model.metrics.rttHistory
    .filter((sample) => Number.isFinite(sample.at) && Number.isFinite(sample.value))
    .map((sample) => ({ at: sample.at, value: sample.value }));
}

/** A duration a person can read at a glance. */
export function formatSpan(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)}s`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${minutes < 10 ? minutes.toFixed(1) : Math.round(minutes)} min`;
  return `${(minutes / 60).toFixed(1)} h`;
}

/**
 * Below this, a series is reported as a value and not summarised.
 *
 * With three samples a "p95" is simply the maximum, and with one it is the reading itself. Showing
 * a percentile over a sample that small would dress one measurement up as a distribution, which is
 * the failure this whole module exists to prevent — so below the floor the caller shows the raw
 * reading and says how many samples it has.
 */
export const MIN_RTT_SAMPLES_FOR_SUMMARY = 3;

/**
 * The gateway round-trip samples as a median and a p95, or null when there are too few.
 *
 * The client keeps up to `RTT_SWEEP_HISTORY_LIMIT` readings per provider and used to display only
 * the newest one — a single draw from a distribution already held in memory. That is why a gateway
 * bouncing between 40ms and 800ms looked identical to a steady one: both showed whichever number
 * happened to arrive last.
 *
 * `count` travels with the figures because they are only as meaningful as the sample behind them,
 * and the UI must be able to say "median 216ms over 40 readings" rather than "median 216ms".
 *
 * Non-finite entries are dropped rather than propagated — a `NaN` reaching `Math.min` would
 * silently produce a summary that describes nothing.
 */
export function rttSummaryOf(model: AIModel): RttSummary | null {
  const samples = rttSeriesOf(model);
  if (samples.length < MIN_RTT_SAMPLES_FOR_SUMMARY) return null;

  const sorted = samples.map((sample) => sample.value).sort((a, b) => a - b);

  const middle = sorted.length / 2;
  const median =
    sorted.length % 2 === 1
      ? sorted[(sorted.length - 1) / 2]
      : Math.round((sorted[middle - 1] + sorted[middle]) / 2);

  // Nearest-rank, deliberately not interpolated: a round trip that was never observed must not be
  // invented by averaging two that were. The cost is that p95 equals the maximum on a small
  // sample, which is true and is why `count` is always shown beside it.
  const p95 = sorted[Math.ceil(0.95 * sorted.length) - 1];

  // Taken from the timestamps rather than assumed from the sample count: the whole point is that
  // the interval between readings is not fixed.
  const spanMs = seriesSpanMs(samples.map((sample) => sample.at));

  return { median, p95, count: sorted.length, spanMs };
}

/**
 * The summary as one line, or null when there is nothing to summarise.
 *
 * Kept here rather than in the component so the drawer and the card cannot word the same figures
 * differently. The span travels with the figures because the chart is 130px wide on a card —
 * enough to see that the readings were unevenly spaced, not enough to read the interval off.
 */
export function rttSummaryLabel(model: AIModel): string | null {
  const summary = rttSummaryOf(model);
  if (!summary) return null;
  const span = summary.spanMs !== null ? ` · over ${formatSpan(summary.spanMs)}` : '';
  return `median ${summary.median}ms · p95 ${summary.p95}ms · n=${summary.count}${span}`;
}

/**
 * The free-tier values that actually mean "free".
 *
 * Deliberately an allow-list rather than `!== 'Freemium / Paid'`. "We do not know what this
 * costs" must never be presented as "it costs nothing", which is what a deny-list did once
 * `Not published` existed.
 */
export const KNOWN_FREE_TIERS: FreeTierType[] = [
  '100% Free',
  'Free Daily Quota',
  'Free Trial Credits'
];

/**
 * Whether a real call to this model costs nothing.
 *
 * Strict on purpose, and **both** halves must hold. A published price of exactly zero means no
 * call can bill. An *absent* price is not zero — the rule this module exists for is that "we do
 * not know what this costs" must never be read as "it costs nothing" — so an unpriced model is
 * not free here either.
 *
 * `freeTierType` is deliberately not consulted. A free *tier* is a plan, not a per-call price: a
 * model with a free tier and a published rate bills every call beyond the allowance, so it is not
 * a safe target for a batch that runs one real call per model.
 *
 * This is the gate on the batch measurement action. Sweeping the whole catalogue would spend money
 * on whichever models happen to be paid, without the user choosing which ones — the per-model
 * button remains for a deliberate paid measurement.
 */
export function isFreeToCall(model: AIModel): boolean {
  return model.pricing.inputPerMillion === 0 && model.pricing.outputPerMillion === 0;
}

/**
 * Context window for display, or an em dash when the source publishes none.
 *
 * Most providers' `/models` endpoints report only an id and an owner, so a discovered model
 * genuinely has no context window to show. Substituting a default would be read as a
 * specification, which is why these render "—" instead.
 *
 * Takes the field rather than the whole `AIModel` so a `ModelFamily` — which carries the widest
 * window any of its providers advertises — can be passed to the same formatter. One formatter
 * means the card and the drawer cannot disagree about what "—" means.
 */
export function contextWindowLabel(
  source: { contextWindow?: number },
  style: 'short' | 'exact' = 'short',
  suffix = ''
): string {
  const value = source.contextWindow;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '—';
  const exact = value.toLocaleString('en-US');
  const short = `${Math.round(value / 1000).toLocaleString('en-US')}k`;
  return `${style === 'exact' ? exact : short}${suffix}`;
}

/** Rough word capacity implied by the context window, or null when it is unknown. */
export function contextWordsLabel(source: { contextWindow?: number }): string | null {
  const value = source.contextWindow;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return `~${Math.round((value * 0.75) / 1000)}k words capacity`;
}

/** Sorts by context window, treating an unknown window as the smallest. */
export function contextSortValue(source: { contextWindow?: number }): number {
  return typeof source.contextWindow === 'number' ? source.contextWindow : -1;
}

/**
 * Human-readable rate limit, or an explicit "not published" when the source supplied none.
 *
 * The UI used to render a missing `rpm` as "Unlimited", which is a claim the data does not
 * support: a provider that publishes no rate limit is not the same as one that imposes none.
 * Registry-sourced models carry no rate limits at all, so this case is now common rather than
 * hypothetical.
 */
export function rateLimitLabel(model: {
  rateLimits: { rpm?: number; rpd?: number; tpm?: number };
}): string {
  const { rpm, rpd, tpm } = model.rateLimits;
  const parts: string[] = [];
  if (typeof rpm === 'number') parts.push(`${rpm} RPM`);
  if (typeof rpd === 'number') parts.push(`${rpd.toLocaleString('en-US')} RPD`);
  if (typeof tpm === 'number') parts.push(`${tpm.toLocaleString('en-US')} TPM`);
  return parts.length > 0 ? parts.join(' · ') : 'Not published';
}

/**
 * Money, at the precision the figures are actually published at.
 *
 * Prices in this catalogue span four orders of magnitude — `$0.14` to `$60` per 1M — so a fixed
 * two decimals either rounds the cheap end into uselessness (`$0.14` → `$0.14`, fine) or pads the
 * expensive end with noise. `Number(v.toFixed(4))` keeps both readable and drops trailing zeros.
 */
export function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `$${Number(value.toFixed(4))}`;
}

/**
 * A listing's published price, or an explicit "Not published".
 *
 * Split into input and output rather than summed: a model that is cheap to read and expensive to
 * write is a different proposition from one that costs the same in both directions, and the
 * ranking's single number is only good for ordering. `Not published` is a real state — most
 * providers' `/models` endpoints report no pricing at all — and it must never render as `$0`.
 *
 * A gateway's listing is qualified inline. An aggregator sets its own margin, so its figure is
 * not the publisher's rate, and the two used to render with identical wording. Qualifying here
 * rather than at each call site means the card, the drawer and the comparison list cannot
 * disagree about what the number means.
 */
export function priceLabel(model: AIModel): string {
  // Each half is rendered through a helper that returns null for "not published", so the three
  // cases below read off the rendered strings rather than re-testing the raw fields. Narrowing
  // does not carry from a boolean alias back to the value across a ternary, so this shape is also
  // the one that typechecks without casts.
  const render = (value: number | undefined): string | null =>
    typeof value === 'number' && Number.isFinite(value) ? formatMoney(value) : null;

  const input = render(model.pricing.inputPerMillion);
  const output = render(model.pricing.outputPerMillion);

  if (input === null && output === null) return 'Not published';

  const body =
    input !== null && output !== null
      ? `${input} in / ${output} out per 1M`
      : input !== null
        ? `${input} in per 1M · output not published`
        : `input not published · ${output} out per 1M`;

  // The qualifier is the whole point: a gateway listing, a third-party transcription and a
  // publisher's own rate are three different facts, and rendering them with identical wording
  // is how one of them gets read as another. A reference figure names its catalogue, read off
  // the source ref — so a second transcription cannot inherit the first one's label.
  if (model.pricing.priceSource === 'gateway') return `${body} (gateway listing)`;
  if (model.pricing.priceSource === 'reference') {
    return `${body} (${referenceCatalogueName(model.pricing.source?.url)} listing)`;
  }
  return body;
}

/**
 * The catalogue a reference figure was transcribed from, read off its source URL.
 *
 * Two catalogues are recorded — LiteLLM and models.dev — and the label must name the one the
 * figure actually came from, so a models.dev figure can never wear LiteLLM's label (or the
 * reverse). An unrecognised URL renders as "third-party catalogue" rather than guessing.
 */
function referenceCatalogueName(sourceUrl: string | undefined): string {
  if (!sourceUrl) return 'third-party catalogue';
  if (sourceUrl.includes('litellm')) return 'litellm';
  if (sourceUrl.includes('models.dev')) return 'models.dev';
  return 'third-party catalogue';
}

/**
 * A single combined figure, for compact rows where the split will not fit.
 *
 * This is the same sum the ranking orders by, so the number on the card and the ordering can
 * never disagree. Null when nothing was published — the caller renders its own empty state rather
 * than a zero.
 */
export function priceSummary(pricePerMillion: number | null): string | null {
  if (pricePerMillion === null) return null;
  if (pricePerMillion === 0) return 'Free';
  return `${formatMoney(pricePerMillion)} / 1M combined`;
}

/**
 * The limits other than RPM.
 *
 * For use directly beneath a headline that already shows RPM — otherwise the same figure appears
 * twice, which reads as two separate limits.
 */
export function rateLimitDetail(model: AIModel): string {
  const { rpd, tpm, notes } = model.rateLimits;
  const parts: string[] = [];
  if (typeof rpd === 'number') parts.push(`${rpd.toLocaleString('en-US')} RPD`);
  if (typeof tpm === 'number') parts.push(`${tpm.toLocaleString('en-US')} TPM`);
  if (parts.length > 0) return parts.join(' · ');
  return notes ?? 'No other limit published';
}

/**
 * How much a listing actually tells us about the model it names.
 *
 * Used to pick a model family's reference offer and to choose between two entries describing the
 * same provider's same listing, so it measures **documentation**, not quality or speed. A
 * hand-curated entry outranks a discovered one because the curator recorded pricing, a context
 * window and a real description; an entry discovered from a provider's `/models` endpoint carries
 * an id and nothing else.
 *
 * `familyId` is deliberately **not** scored. It was, briefly, on the theory that a curator setting
 * it meant the entry had been reviewed — but that made the reference offer a function of which
 * entry happened to carry an override, so declaring an identity on one listing silently moved the
 * whole family's name and specification block onto it. Documentation is documentation; identity
 * is a separate question and is answered in `modelIdentity`.
 *
 * Lives here rather than in `modelIdentity` because `offerRanking` needs it too, and importing it
 * from there would make the two modules mutually dependent.
 */
export function documentationScore(model: AIModel): number {
  let score = 0;
  if (model.pricing.inputPerMillion !== undefined || model.pricing.outputPerMillion !== undefined) {
    score += 4;
  }
  if (model.pricing.creditsOnSignup) score += 1;
  if (model.contextWindow !== undefined) score += 2;
  if (model.parameterSize) score += 1;
  if (model.bestFor.length > 0) score += 1;
  // Rate limits are optional on every source, so only a published one counts.
  if (model.rateLimits.rpm !== undefined) score += 1;
  if (model.upstreamModelId) score += 1;
  // A real description beats the "listed by the provider's own endpoint" placeholder.
  if (model.description.length > 120) score += 2;
  return score;
}
