import type { AIModel } from '../types/model';
import { lifecycleOf } from './modelLifecycle';

/**
 * The catalogue's own freshness, counted.
 *
 * ## Why this is a separate module
 *
 * Every individual row carries a `lastVerified` date, and the drawer shows it. That is a
 * *per-row* answer, and it has a gap: a reader looking at the first screen of the catalogue
 * cannot tell whether the rows in front of them are the checked ones or the unchecked ones. The
 * answer "3 of 50 rows have not been confirmed against the provider's current model list" is
 * only visible if somebody counts.
 *
 * So this module counts, once, and both renderers — the dashboard deck and the static
 * deprecation radar — read the same numbers. One source means the app and the crawlable page
 * cannot disagree about how fresh the catalogue is, which is the same rule the provider and
 * best-list pages already follow.
 *
 * ## What the counts mean
 *
 * - **active / preview** — the publisher still serves it, or says it will.
 * - **deprecated** — a removal date is announced. Still callable; do not start new work on it.
 * - **retired** — the publisher stopped serving it.
 * - **unverified** — nobody has checked this row against the provider's current model list.
 *   This is *not* a claim that the model is dead. It is a claim that we do not know.
 * - **stale** — the row was checked more than `STALE_AFTER_DAYS` ago, or never checked at all.
 *
 * The last two overlap on purpose: an unverified row is also stale, and saying so twice would
 * double-count it. `staleCount` therefore counts every row that is not demonstrably fresh,
 * and `staleCheckedCount` isolates the ones that *were* checked but have since aged out, so a
 * reader can tell "we never looked" from "we looked in March".
 */

import { STALE_AFTER_DAYS, daysSince } from './modelLifecycle';

export interface CatalogueFreshness {
  /** Every curated row in the catalogue. */
  total: number;
  active: number;
  preview: number;
  deprecated: number;
  retired: number;
  unverified: number;
  /**
   * Rows whose facts are older than the freshness window, or that were never checked.
   *
   * The two are counted separately below; this is their sum.
   */
  stale: number;
  /** Checked once, but too long ago to still be called fresh. */
  staleChecked: number;
  /** Never checked against a publisher's current model list. */
  unchecked: number;
  /** The newest check date anywhere in the catalogue, ISO, or null when nothing was checked. */
  newestChecked: string | null;
  /** The oldest check date anywhere in the catalogue, ISO, or null. */
  oldestChecked: string | null;
  /** How many days ago the newest check was, or null when nothing was ever checked. */
  daysSinceNewestCheck: number | null;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Count the catalogue's lifecycle states and check ages.
 *
 * `now` is a parameter rather than a call to `new Date()` inside the loop so a test can pin
 * the clock and a caller can render a consistent snapshot across a page.
 */
export function catalogueFreshness(
  models: AIModel[],
  now: Date = new Date()
): CatalogueFreshness {
  const counts = {
    total: models.length,
    active: 0,
    preview: 0,
    deprecated: 0,
    retired: 0,
    unverified: 0,
    staleChecked: 0,
    unchecked: 0
  };

  let newest: string | null = null;
  let oldest: string | null = null;

  for (const model of models) {
    const lifecycle = lifecycleOf(model);
    if (lifecycle === 'active') counts.active += 1;
    else if (lifecycle === 'preview') counts.preview += 1;
    else if (lifecycle === 'deprecated') counts.deprecated += 1;
    else if (lifecycle === 'retired') counts.retired += 1;
    else counts.unverified += 1;

    const checked = model.lastVerified;
    if (!checked || !ISO_DATE.test(checked)) {
      counts.unchecked += 1;
      continue;
    }

    if (newest === null || checked > newest) newest = checked;
    if (oldest === null || checked < oldest) oldest = checked;

    const age = daysSince(checked, now);
    if (age === null || age > STALE_AFTER_DAYS) counts.staleChecked += 1;
  }

  return {
    ...counts,
    stale: counts.staleChecked + counts.unchecked,
    newestChecked: newest,
    oldestChecked: oldest,
    daysSinceNewestCheck: newest === null ? null : daysSince(newest, now)
  };
}

/**
 * The one-line form, for a deck strip or a page subtitle.
 *
 * It states the split rather than a single verdict. "38 of 50 checked" hides the part that
 * matters — that 3 of the unchecked ones are unverified, which is a different statement from
 * "the check is old".
 *
 * Each state uses the **same word the badge uses** (`lifecycleLabel`), so a reader who sees
 * "Unverified" on a card sees "3 Unverified" in the count and does not have to learn a second
 * vocabulary. The words are therefore capitalised mid-sentence, which is a deliberate cost:
 * two vocabularies for one concept would be worse than an odd-looking sentence.
 */
export function freshnessSummary(freshness: CatalogueFreshness): string {
  const { total, active, preview, deprecated, retired, unverified, unchecked, staleChecked } =
    freshness;

  const parts: string[] = [];
  if (active > 0) parts.push(`${active} Active`);
  if (preview > 0) parts.push(`${preview} Preview`);
  if (deprecated > 0) parts.push(`${deprecated} Deprecated`);
  if (retired > 0) parts.push(`${retired} Retired`);
  if (unverified > 0) parts.push(`${unverified} Unverified`);

  const gaps: string[] = [];
  if (staleChecked > 0) gaps.push(`${staleChecked} checked over ${STALE_AFTER_DAYS} days ago`);
  if (unchecked > 0) gaps.push(`${unchecked} never checked`);

  const states = parts.join(' · ');
  const summary = `Catalogue: ${states} of ${total} rows`;
  return gaps.length > 0 ? `${summary} · ${gaps.join(' · ')}` : summary;
}
