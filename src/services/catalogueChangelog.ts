import type { CatalogueChange, CatalogueLedger } from '../types/catalogue';
import { CATALOGUE_CHANGELOG } from '../data/catalogueChangelog';

/**
 * Reading the catalogue changelog.
 *
 * Pure functions, no React and no DOM, for the same reason `deepLink` is separate from `App`:
 * they can be tested directly, and a component module may not export a non-component without
 * breaking React Fast Refresh.
 */

/** The ledger as the app sees it. */
export const ledger: CatalogueLedger = CATALOGUE_CHANGELOG;

/** Default window for the headline counts. Thirty days is roughly a release cycle here. */
export const SUMMARY_WINDOW_DAYS = 30;

export interface ChangelogDay {
  /** `YYYY-MM-DD`. */
  day: string;
  entries: CatalogueChange[];
}

/**
 * Entries grouped by calendar day, newest day first.
 *
 * Groups on the UTC date of `at` rather than a local one: the timestamps come from git author
 * dates and file mtimes, which are absolute, and shifting them into a viewer's timezone would
 * move an entry to a different day for different readers.
 */
export function groupByDay(entries: CatalogueChange[]): ChangelogDay[] {
  const byDay = new Map<string, CatalogueChange[]>();
  for (const entry of entries) {
    const day = entry.at.slice(0, 10);
    const bucket = byDay.get(day);
    if (bucket) bucket.push(entry);
    else byDay.set(day, [entry]);
  }
  return [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, list]) => ({ day, entries: list }));
}

export interface ChangelogSummary {
  added: number;
  removed: number;
  /** added − removed over the window. Negative means the catalogue shrank. */
  net: number;
  windowDays: number;
  /** Entries whose date falls inside the window. */
  inWindow: number;
}

/**
 * Counts over the last `days`, relative to `now`.
 *
 * `now` is a parameter rather than read from the clock so the result is testable and so the UI
 * cannot show a different number on every render.
 *
 * `spec-changed` is deliberately excluded from added/removed: a spec change is not a change in
 * catalogue membership, and folding it in would make the headline claim something it is not.
 */
export function summarise(
  entries: CatalogueChange[],
  now: Date,
  days: number = SUMMARY_WINDOW_DAYS
): ChangelogSummary {
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
  const recent = entries.filter((entry) => entry.at >= cutoff);
  const added = recent.filter((entry) => entry.kind === 'added').length;
  const removed = recent.filter((entry) => entry.kind === 'removed').length;
  return { added, removed, net: added - removed, windowDays: days, inWindow: recent.length };
}

/** How many entries of each kind the whole ledger holds — the lifetime totals. */
export function lifetimeCounts(entries: CatalogueChange[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const entry of entries) out[entry.kind] = (out[entry.kind] ?? 0) + 1;
  return out;
}

/**
 * A one-line description of where a change came from, for display next to the entry.
 *
 * The wording is load-bearing. `observed` must not read as authoritative: it means the change
 * was found in the working tree before it was committed, so its timestamp is the file's mtime
 * and says nothing about when or why the change was actually made.
 */
export function evidenceLabel(entry: CatalogueChange): string {
  if (entry.evidence === 'commit' && entry.commit) return `commit ${entry.commit}`;
  return 'observed in the working tree — not yet committed';
}

/** `YYYY-MM-DD` for display. Kept separate so the format is in one place. */
export function formatDay(day: string): string {
  return day;
}
