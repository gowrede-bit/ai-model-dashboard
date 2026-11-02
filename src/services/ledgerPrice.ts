/**
 * Price history from the local ledger — the client side.
 *
 * ## Where these numbers come from, and what they are not
 *
 * The registry snapshot on this site records today's price and then only the values that
 * moved; it cannot answer "what did this cost in March" because it never stored a March
 * row. The price ledger in the assistant repo does: dated readings from four public
 * catalogues, back to 2021-11, rebuilt from their own git histories.
 *
 * Every figure here is therefore a **third-party catalogue transcription** — LiteLLM,
 * models.dev, OpenRouter or the Internet Archive reading a page. It is never presented
 * as the publisher's own rate, and the source that won each day is named on the point,
 * which is the same distinction the model cards already draw between a publisher's price
 * and a transcription of one.
 *
 * ## Why the chart is a step line, not a curve
 *
 * A reading is a fact about one day. Nothing here knows what the price was between two
 * readings, so the line holds the last observed level and steps to the next one. A day
 * with no reading is a GAP and is drawn as one — never bridged by a straight segment,
 * which would assert a price nobody observed.
 */

export interface LedgerPoint {
  day: string;
  source: string;
  input: number | null;
  output: number | null;
  usage: number | null;
}

export interface LedgerMove {
  kind: string;
  from: number | null;
  to: number | null;
  day: string;
}

export interface LedgerHistory {
  ok: true;
  id: string;
  canonicalKey: string;
  requestedDays: number;
  days: number;
  firstDay: string;
  lastDay: string;
  gaps: string[];
  series: LedgerPoint[];
  current: LedgerPoint | null;
  lowest: number | null;
  highest: number | null;
  inputOutputDays: number;
  usageOnlyDays: number;
  moves: LedgerMove[];
}

export interface LedgerCoverage {
  ok: true;
  generatedAt: string | null;
  catalogueIds: number;
  identities: number;
  matched: number;
  year: number;
  quarter: number;
  month: number;
  any: number;
}

export type LedgerResponse =
  | LedgerHistory
  | { ok: false; reason: string; id?: string; detail?: string; howToFix?: string }
  | LedgerCoverage
  | { ok: false; reason: string };

export const HISTORY_URL = (id: string, days?: number) =>
  `/api/price-history/${encodeURIComponent(id)}${days ? `?days=${days}` : ''}`;
export const COVERAGE_URL = '/api/price-history';

/** The level a reader sees "now" — the most recent reading, never an average. */
export function currentLevel(history: LedgerHistory): string {
  const p = history.current;
  if (!p) return 'no reading';
  if (p.input !== null && p.output !== null) return `$${p.input} / $${p.output}`;
  if (p.input !== null) return `$${p.input} in`;
  if (p.output !== null) return `$${p.output} out`;
  if (p.usage !== null) return `$${p.usage} (one published price, side not stated)`;
  return 'not published';
}

/**
 * A step path for the observed series.
 *
 * It only connects CONSECUTIVE days, so a day with no reading BREAKS the line rather
 * than being bridged — drawing across the space would assert a price for a day nobody
 * read. Between two adjacent days the line holds the older level and steps to the newer
 * one: no diagonal, because nothing here knows the price moved gradually.
 *
 * A day that published only the other side is skipped rather than plotted as zero.
 */
export function stepPath(
  series: LedgerPoint[],
  value: (p: LedgerPoint) => number | null,
  width = 100,
  height = 30
): string {
  const pts = series
    .map((p) => ({ day: p.day, v: value(p) }))
    .filter((x): x is { day: string; v: number } => x.v !== null && x.v > 0);
  if (pts.length === 0) return '';
  const prices = pts.map((x) => x.v);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const span = hi - lo || 1;
  const firstDay = Date.parse(pts[0].day);
  const lastDay = Date.parse(pts[pts.length - 1].day);
  const daySpan = (lastDay - firstDay) / 86400000;
  const x = (day: string) =>
    daySpan <= 0 ? width / 2
      : ((Date.parse(day) - firstDay) / 86400000 / daySpan) * width;
  const y = (v: number) => height - ((v - lo) / span) * (height - 2) - 1;

  let d = '';
  let prev: string | null = null;
  let prevY: number | null = null;
  for (const { day, v } of pts) {
    const cx = x(day);
    const cy = y(v);
    // Only CONSECUTIVE days are connected. `series` holds the days that were observed,
    // so two entries can be three calendar days apart, and drawing across that space
    // would assert a price for a day nobody read. A gap breaks the line.
    const adjacent = prev !== null && (Date.parse(day) - Date.parse(prev)) / 86400000 === 1;
    if (prevY === null || !adjacent) {
      d += `M ${cx.toFixed(2)} ${cy.toFixed(2)}`;
    } else {
      // Hold the older level, then step: no diagonal between two observations.
      d += ` H ${cx.toFixed(2)} V ${cy.toFixed(2)}`;
    }
    prev = day;
    prevY = cy;
  }
  return d;
}

/** Plain-language depth, for a caption a reader can check. */
export function depthSentence(history: LedgerHistory): string {
  if (history.days === 0) return 'no readings in the ledger';
  const gaps = history.gaps.length;
  const gapNote = gaps === 0
    ? 'every day in that span has a reading'
    : `${gaps} day${gaps === 1 ? '' : 's'} in that span have none`;
  return `${history.days} readings, ${history.firstDay} to ${history.lastDay} — ${gapNote}`;
}

export function moveLabel(kind: string): string {
  switch (kind) {
    case 'input': return 'input';
    case 'output': return 'output';
    case 'usage': return 'published price';
    case 'cache_read': return 'cached read';
    case 'context': return 'context window';
    case 'release_date': return 'release date';
    default: return kind;
  }
}
