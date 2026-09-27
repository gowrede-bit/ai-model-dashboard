import type { AIModel, FreeTierType, MetricValue } from '../types/model';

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
 * Context window for display, or an em dash when the source publishes none.
 *
 * Most providers' `/models` endpoints report only an id and an owner, so a discovered model
 * genuinely has no context window to show. Substituting a default would be read as a
 * specification, which is why these render "—" instead.
 */
export function contextWindowLabel(
  model: AIModel,
  style: 'short' | 'exact' = 'short',
  suffix = ''
): string {
  const value = model.contextWindow;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '—';
  const formatted = style === 'exact' ? value.toLocaleString() : `${Math.round(value / 1000).toLocaleString()}k`;
  return `${formatted}${suffix}`;
}

/** Rough word capacity implied by the context window, or null when it is unknown. */
export function contextWordsLabel(model: AIModel): string | null {
  const value = model.contextWindow;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return `~${Math.round((value * 0.75) / 1000)}k words capacity`;
}

/** Sorts by context window, treating an unknown window as the smallest. */
export function contextSortValue(model: AIModel): number {
  return typeof model.contextWindow === 'number' ? model.contextWindow : -1;
}

/**
 * Human-readable rate limit, or an explicit "not published" when the source supplied none.
 *
 * The UI used to render a missing `rpm` as "Unlimited", which is a claim the data does not
 * support: a provider that publishes no rate limit is not the same as one that imposes none.
 * Registry-sourced models carry no rate limits at all, so this case is now common rather than
 * hypothetical.
 */
export function rateLimitLabel(model: AIModel): string {
  const { rpm, rpd, tpm } = model.rateLimits;
  const parts: string[] = [];
  if (typeof rpm === 'number') parts.push(`${rpm} RPM`);
  if (typeof rpd === 'number') parts.push(`${rpd.toLocaleString()} RPD`);
  if (typeof tpm === 'number') parts.push(`${tpm.toLocaleString()} TPM`);
  return parts.length > 0 ? parts.join(' · ') : 'Not published';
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
  if (typeof rpd === 'number') parts.push(`${rpd.toLocaleString()} RPD`);
  if (typeof tpm === 'number') parts.push(`${tpm.toLocaleString()} TPM`);
  if (parts.length > 0) return parts.join(' · ');
  return notes ?? 'No other limit published';
}
