/**
 * The ledger's movements, projected into the price index.
 *
 * ## Why this is separate from `priceIndex()`
 *
 * `priceIndex()` reads `registrySnapshot.ts` — this site's OWN readings, which begin on the
 * day collection began and are therefore a few weeks deep. The ledger is a different thing:
 * four public catalogues walked back through their own git histories and the Internet
 * Archive, five years deep, 20,000 identities.
 *
 * They must not be merged into one number. "The median price moved 4% this month" means one
 * thing when it is computed from 430 listings this site watched, and another when it is
 * computed from 3.1 million catalogue rows. So the page shows both, each labelled with what
 * it is, and this module never touches the registry figures.
 *
 * ## What a "move" is here
 *
 * A row of `price_changes`: the same model, the same source, two adjacent observations that
 * disagree. It is a recorded fact, not a derived trend — `detected_on` is the day the second
 * value was read, and the source that recorded it is named on the row so a reader can check
 * it. A model that started charging (`$0 → $0.075`) has no percentage: zero is not a
 * denominator, and printing "0%" would be a different and false claim.
 *
 * ## Why the input is plain rows
 *
 * The build step is the only thing that can open SQLite, and it must stay thin: query, hand
 * over, write. Keeping the arithmetic here — typed, pure, no database, no filesystem — is
 * what lets it be tested against literal rows instead of against whatever the ledger happens
 * to contain today.
 */

/** A recorded move, as the ledger stores it. */
export interface LedgerChangeRow {
  /** `input`, `output`, `usage` or `cache_read`. */
  kind: string;
  /** The catalogue that recorded it: `litellm`, `modelsdev-history`, `openrouter`, … */
  source: string;
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  detectedOn: string;
  /** The source's own key — `openai/gpt-4o` on OpenRouter, `gpt-4o` in LiteLLM. */
  modelKey: string;
  /** The identity shared across sources. */
  canonicalKey: string;
  /** USD per 1M tokens before, or null when the source published none. */
  from: number | null;
  /** USD per 1M tokens after. */
  to: number | null;
}

/** How big the ledger is, read in one query. */
export interface LedgerTotals {
  readings: number;
  identities: number;
  providers: number;
  firstDay: string;
  lastDay: string;
}

export interface LedgerMove {
  /** The shared identity, which is what a reader would type. */
  id: string;
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  day: string;
  /** The catalogue that recorded it. */
  source: string;
  /** `input` or `output` — never `usage`, which names no side of the call. */
  kind: 'input' | 'output';
  from: number;
  to: number;
  /**
   * Percent change, or null when the price was zero before.
   *
   * Null is not zero: `$0 → $0.075` is a model that started charging.
   */
  percent: number | null;
}

export interface PriceIndexLedger {
  /** The ledger's last observed day — every figure below is as of this date. */
  asOf: string;
  /** The ledger's first observed day. */
  firstDay: string;
  /** Dated readings in the ledger. */
  readings: number;
  /** Distinct model identities. */
  identities: number;
  /** Distinct providers. */
  providers: number;
  /** Input- and output-price changes recorded across the whole history. */
  moves: number;
  /** How many of those raised the price. */
  up: number;
  /** How many lowered it. */
  down: number;
  /** Distinct models whose price moved. */
  modelsMoved: number;
  /** Moves per calendar year, oldest first — the shape of the history. */
  years: Array<{ year: string; moves: number }>;
  /** Which catalogues recorded the most moves, largest first. */
  sources: Array<{ source: string; moves: number }>;
  /** The largest rises by percent, largest first. */
  largestRises: LedgerMove[];
  /** The largest falls by percent, most negative first. */
  largestFalls: LedgerMove[];
  /** Days between the first and last observation, rounded. */
  spanDays: number;
}

const TOP = 8;

/** Percent change, or null when the earlier price was zero (or either side is missing). */
function percentChange(from: number, to: number): number | null {
  if (!Number.isFinite(from) || !Number.isFinite(to) || from <= 0) return null;
  return ((to - from) / from) * 100;
}

function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round(Math.abs(b - a) / 86_400_000);
}

/**
 * Project the ledger's change rows into the block the price page renders.
 *
 * `usage` moves are dropped, not folded in: a `usage` reading is a page that published one
 * figure and never said which side of the call it prices. Counting it as an input change
 * would be a claim the source never made. `cache_read` is dropped for the same reason — it
 * prices a different thing, so a "price change" that mixes them is not one series.
 */
export function ledgerPriceIndex(
  totals: LedgerTotals,
  rows: LedgerChangeRow[]
): PriceIndexLedger {
  const moves: LedgerMove[] = [];
  const models = new Set<string>();
  const perYear = new Map<string, number>();
  const perSource = new Map<string, number>();
  let up = 0;
  let down = 0;

  for (const row of rows) {
    if (row.kind !== 'input' && row.kind !== 'output') continue;
    if (typeof row.from !== 'number' || typeof row.to !== 'number') continue;
    if (!Number.isFinite(row.from) || !Number.isFinite(row.to)) continue;
    if (row.from === row.to) continue;
    if (!row.detectedOn) continue;

    if (row.to > row.from) up += 1;
    else down += 1;

    models.add(row.canonicalKey || row.modelKey);
    const year = row.detectedOn.slice(0, 4);
    perYear.set(year, (perYear.get(year) ?? 0) + 1);
    perSource.set(row.source, (perSource.get(row.source) ?? 0) + 1);

    moves.push({
      id: row.canonicalKey || row.modelKey,
      day: row.detectedOn,
      source: row.source,
      kind: row.kind,
      from: row.from,
      to: row.to,
      percent: percentChange(row.from, row.to)
    });
  }

  // Rank by percent, and only among moves that HAVE a percent. A model that started
  // charging sits in `moves` and in the totals, but it cannot be "the biggest rise" —
  // there is no before to divide by. The two lists are also sign-filtered: a table headed
  // "the largest rises" that ends in a -90% row would be its own contradiction.
  const ranked = moves.filter((move) => move.percent !== null);
  const largestRises = ranked
    .filter((move) => (move.percent ?? 0) > 0)
    .sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0) || b.to - a.to)
    .slice(0, TOP);
  const largestFalls = ranked
    .filter((move) => (move.percent ?? 0) < 0)
    .sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0) || a.to - b.to)
    .slice(0, TOP);

  return {
    asOf: totals.lastDay,
    firstDay: totals.firstDay,
    readings: totals.readings,
    identities: totals.identities,
    providers: totals.providers,
    moves: moves.length,
    up,
    down,
    modelsMoved: models.size,
    years: [...perYear.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([year, count]) => ({ year, moves: count })),
    sources: [...perSource.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({ source, moves: count })),
    largestRises,
    largestFalls,
    spanDays: daysBetween(totals.firstDay, totals.lastDay)
  };
}