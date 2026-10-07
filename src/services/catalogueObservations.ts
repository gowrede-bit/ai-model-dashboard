import type { Observation, ObservedField } from '../types/catalogue';
import { CATALOGUE_OBSERVATIONS } from '../data/catalogueObservations';

/**
 * Reading the observation ledger.
 *
 * Observations and changelog entries are different claims and are kept apart: a changelog entry
 * says *we changed the catalogue*, an observation says *a source told us this*. A value can be
 * observed to have moved without anything in the catalogue changing — that is a drift, and
 * catching it is the entire point of checking daily.
 */

export const observationLedger = CATALOGUE_OBSERVATIONS;

/** Human labels for the observed fields. Kept here so the UI never hard-codes a field name. */
export const FIELD_LABELS: Record<ObservedField, string> = {
  contextWindow: 'context window',
  availability: 'availability',
  // Named after the vendor, because it is OpenRouter's price rather than the publisher's.
  openrouterPriceInput: 'OpenRouter input price / 1M',
  openrouterPriceOutput: 'OpenRouter output price / 1M'
};

/**
 * Whether one reading actually disagrees with the catalogue.
 *
 * Not simply `catalogue !== value`, because the fields are not symmetrical:
 *
 * - `contextWindow` is documented as *the widest any provider advertises*, a property of the
 *   model. A registry that advertises **less** is consistent with that rule, not a contradiction
 *   — only a **wider** reading means the catalogue is under-reporting. Flagging both directions
 *   produced a false row for a 32K-listing against a 128K claim, which is the ordinary case.
 * - `availability: present` agreeing with a listed model is the normal state. Reporting it would
 *   bury the real drifts in noise.
 * - Prices are only recorded at all when the entry is an OpenRouter listing, so a difference
 *   there is a genuine disagreement — the ledger never holds a cross-vendor price.
 */
function isDrift(o: Observation): boolean {
  if (o.catalogue === null || o.catalogue === o.value) return false;
  if (o.field === 'availability') return o.value !== 'present';
  if (o.field === 'contextWindow') {
    const claimed = Number(o.catalogue);
    const observed = Number(o.value);
    if (Number.isFinite(claimed) && Number.isFinite(observed)) return observed > claimed;
  }
  return true;
}

export interface Drift {
  modelId: string;
  field: ObservedField;
  /** What the catalogue claims. */
  catalogue: string | null;
  /** What the source reported. */
  observed: string;
  at: string;
  source: string;
}

/**
 * Observations where the source disagreed with the catalogue.
 *
 * Derived rather than stored: an observation is a drift only by comparison with its own
 * `catalogue` value. A stored flag would go stale against the values beside it.
 */
export function drifts(observations: Observation[] = observationLedger.observations): Drift[] {
  return observations
    .filter(isDrift)
    .map((o) => ({
      modelId: o.modelId,
      field: o.field,
      catalogue: o.catalogue,
      observed: o.value,
      at: o.at,
      source: o.source
    }))
    .sort((a, b) => b.at.localeCompare(a.at) || a.modelId.localeCompare(b.modelId));
}

/** The most recent reading for each (model, field), newest first. */
export function latestPerField(
  observations: Observation[] = observationLedger.observations
): Observation[] {
  const seen = new Map<string, Observation>();
  for (const o of observations) {
    const key = `${o.modelId}|${o.field}`;
    const existing = seen.get(key);
    if (!existing || o.at >= existing.at) seen.set(key, o);
  }
  return [...seen.values()].sort(
    (a, b) => a.modelId.localeCompare(b.modelId) || a.field.localeCompare(b.field)
  );
}

/** Distinct days the ledger has readings for. */
export function observationDays(
  observations: Observation[] = observationLedger.observations
): string[] {
  return [...new Set(observations.map((o) => o.at))].sort((a, b) => b.localeCompare(a));
}
