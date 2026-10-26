import type { AIModel, HealthStatus, ModelFamily, ModelLifecycle } from '../types/model';

/**
 * Lifecycle helpers.
 *
 * These deliberately live outside the component tree: the ranking, the catalogue filters, the
 * fallback router and the seed validator all need the same answer, and a second implementation
 * would let the card call a model retired while the drawer still offers it as a provider.
 */

/** The lifecycle of one listing, deriving from the legacy status when no explicit value exists. */
export function lifecycleOf(model: AIModel): ModelLifecycle {
  if (model.lifecycle) return model.lifecycle;
  return model.status === 'deprecated' ? 'deprecated' : 'active';
}

/** True when a listing may be suggested as a provider to use. */
export function isRecommendable(model: AIModel): boolean {
  const lifecycle = lifecycleOf(model);
  return lifecycle === 'active' || lifecycle === 'preview';
}

/** True when the publisher no longer serves the model. */
export function isRetired(model: AIModel): boolean {
  return lifecycleOf(model) === 'retired';
}

/** True when the publisher has announced retirement but may still serve it. */
export function isDeprecated(model: AIModel): boolean {
  return lifecycleOf(model) === 'deprecated';
}

/** True when the catalogue has not checked the entry against a current source. */
export function isUnverified(model: AIModel): boolean {
  return lifecycleOf(model) === 'unverified';
}

/** Sort order: live first, then unverified, then explicitly retiring, then dead. */
export const LIFECYCLE_RANK: Record<ModelLifecycle, number> = {
  active: 0,
  preview: 1,
  unverified: 2,
  deprecated: 3,
  retired: 4
};

/** The best lifecycle among a set of offers. */
export function bestLifecycle(models: AIModel[]): ModelLifecycle {
  if (models.length === 0) return 'unverified';
  return models
    .map(lifecycleOf)
    .sort((a, b) => LIFECYCLE_RANK[a] - LIFECYCLE_RANK[b])[0];
}

/** The best lifecycle among a family's offers. */
export function familyLifecycle(family: ModelFamily): ModelLifecycle {
  return family.lifecycle ?? bestLifecycle(family.offers);
}

/**
 * Whether a health value describes a fault.
 *
 * `deprecated` is a lifecycle verdict, not an outage. The old `familyHasIssues` treated every
 * non-operational status as a fault, which put retired models under "Outages / degraded".
 */
export function isHealthIssue(status: HealthStatus): boolean {
  return status === 'degraded' || status === 'down' || status === 'rate_limited';
}

/** Human labels for badges. */
export function lifecycleLabel(lifecycle: ModelLifecycle): string {
  switch (lifecycle) {
    case 'active': return 'Active';
    case 'preview': return 'Preview';
    case 'deprecated': return 'Deprecated';
    case 'retired': return 'Retired';
    case 'unverified': return 'Unverified';
  }
}

/** The successor named by a model, if the catalogue has one. */
export function successorOf(model: AIModel, models: AIModel[]): AIModel | null {
  if (!model.successorId) return null;
  return models.find((candidate) => candidate.id === model.successorId) ?? null;
}

/**
 * How long a catalogue check stays "fresh" before the UI should say so.
 *
 * This is a display threshold, not a claim that the facts expired. A provider can change a price
 * the day after a check; ninety days is simply long enough that a reader should be told the date
 * rather than shown the figure as if it were read today.
 */
export const STALE_AFTER_DAYS = 90;

/** Whole days between an ISO date and `now`, or null when the date is absent/malformed. */
export function daysSince(date: string | undefined, now = new Date()): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const then = Date.parse(`${date}T00:00:00Z`);
  const today = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(then) || !Number.isFinite(today)) return null;
  return Math.max(0, Math.floor((today - then) / 86_400_000));
}

/** Whether a row's last check is old enough to warn about. Unknown dates are not "fresh". */
export function isStale(model: AIModel, now = new Date()): boolean {
  const days = daysSince(model.lastVerified, now);
  return days === null || days > STALE_AFTER_DAYS;
}
