import type { AIModel } from '../types/model';

/**
 * The side-by-side comparison selection — parsing, writing, and resolving it.
 *
 * A comparison is a **list of catalogue ids**, because that is what a link carries and what the
 * picker produces. Everything here is pure: the component owns React state, `App` owns the URL,
 * and this module owns the rules both of them follow — the cap, the dedupe, and the resolution
 * against whatever the catalogue currently holds.
 *
 * The cap is a product decision, not a storage one: four models is the widest table that still
 * fits a laptop screen at readable width, and Vellum's comparison view — the competitor this
 * tab answers — tops out at four as well. A longer list would silently degrade into a scroll
 * prison where nobody reads the columns past the third.
 */
export const MAX_COMPARE_MODELS = 4;

/**
 * Parse a raw `?compare=` value into a clean id list.
 *
 * Accepts the shape a person actually writes in a URL — `a,b,c`, occasionally with spaces or
 * duplicates, occasionally longer than the cap. Rules, in order:
 *
 *   - split on commas, trim, drop empties (`?compare=a,,b` is a typo, not a third model);
 *   - dedupe, **keeping first position** (order is the reader's: the leftmost column is the one
 *     they added first);
 *   - truncate at the cap rather than reject the whole link — a link naming six models should
 *     compare four of them, not none.
 *
 * There is no validation here against the catalogue: that is `resolveCompareModels`'s job, and
 * keeping the two apart means a stale id costs you one column, not the whole comparison.
 */
export function parseCompareIds(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const part of raw.split(',')) {
    const id = part.trim();
    if (id === '' || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
    if (ids.length >= MAX_COMPARE_MODELS) break;
  }
  return ids;
}

/** The `?compare=` value for a selection — the exact inverse of `parseCompareIds`. */
export function formatCompareIds(ids: string[]): string {
  return parseCompareIds(ids.join(',')).join(',');
}

/**
 * The models a selection names, in selection order, unknowns dropped silently.
 *
 * An id that is not in the catalogue is **absent from the result and absent from the table** —
 * never rendered as an empty column. That happens for real: a link shared before a registry
 * refresh, or a listing that was removed. The picker only ever adds ids it resolved itself, so
 * the common case never exercises the drop.
 *
 * The cap is applied here too, not just in `parseCompareIds` and `withCompareModel`, because
 * this is the last function before the table: whatever produced the selection, the columns it
 * can produce stop at the cap.
 *
 * Resolution is by exact listing id only. A family key is deliberately not accepted: the
 * catalogue is now organised by model, so the tempting shortcut is to also match the grouping
 * key — but two gateways of one model have different prices and different measured speeds, and
 * a link that silently compares one of them under the family's name would pick a winner for the
 * reader. The ids written are the ids read.
 */
export function resolveCompareModels(ids: string[], models: AIModel[]): AIModel[] {
  const resolved: AIModel[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) continue;
    const model = models.find((candidate) => candidate.id === id);
    if (!model) continue;
    seen.add(id);
    resolved.push(model);
    if (resolved.length >= MAX_COMPARE_MODELS) break;
  }
  return resolved;
}

/**
 * The selection with one more model, or unchanged when it cannot be added.
 *
 * The caller is expected to check `canAddCompareModel` first and say why, but returning the
 * original list on a full set means a stray double-click cannot overflow the table even if the
 * UI guard is wrong. Defence in depth for the one rule that has a visible cost.
 */
export function withCompareModel(current: string[], id: string): string[] {
  if (current.includes(id) || current.length >= MAX_COMPARE_MODELS) return current;
  return [...current, id];
}

/** The selection with one fewer, or unchanged when it was not there. */
export function withoutCompareModel(current: string[], id: string): string[] {
  return current.filter((entry) => entry !== id);
}

/** Whether another model fits, given the current selection. */
export function canAddCompareModel(current: string[]): boolean {
  return current.length < MAX_COMPARE_MODELS;
}
