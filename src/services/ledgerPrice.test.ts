import { describe, expect, it } from 'vitest';

import {
  HISTORY_URL,
  currentLevel,
  depthSentence,
  moveLabel,
  stepPath,
  type LedgerHistory,
} from './ledgerPrice';

/**
 * The price-history service's pure parts.
 *
 * What must not regress: the chart is a STEP line over the readings that exist, a day
 * that published one price without a side stays one price, and the depth sentence says
 * how many days in the span have no reading — because a reader who is shown a gap as a
 * bridge has been lied to.
 */

function point(day: string, input: number | null, output: number | null, usage: number | null = null) {
  return { day, source: 'litellm', input, output, usage };
}

function history(overrides: Partial<LedgerHistory> = {}): LedgerHistory {
  return {
    ok: true,
    id: 'x',
    canonicalKey: 'x',
    requestedDays: 365,
    days: 0,
    firstDay: '',
    lastDay: '',
    gaps: [],
    series: [],
    current: null,
    lowest: null,
    highest: null,
    inputOutputDays: 0,
    usageOnlyDays: 0,
    moves: [],
    ...overrides
  };
}

describe('urls', () => {
  it('encodes a model id so a slash cannot change the route', () => {
    expect(HISTORY_URL('openai/gpt-4o')).toBe('/api/price-history/openai%2Fgpt-4o');
  });

  it('carries the day bound when asked', () => {
    expect(HISTORY_URL('gpt-4o', 90)).toBe('/api/price-history/gpt-4o?days=90');
  });

  it('omits the bound when not asked', () => {
    expect(HISTORY_URL('gpt-4o')).toBe('/api/price-history/gpt-4o');
  });
});

describe('currentLevel', () => {
  it('shows both sides when the source published both', () => {
    expect(currentLevel(history({ current: point('2026-01-01', 2.5, 10) }))).toBe('$2.5 / $10');
  });

  it('never invents the other side when only one was published', () => {
    const h = history({ current: point('2026-01-01', 2, null) });
    expect(currentLevel(h)).toBe('$2 in');
  });

  it('says so when a single price carries no side', () => {
    // The honest row: one figure, side not stated. Splitting it would be a guess.
    const h = history({ current: point('2026-01-01', null, null, 60) });
    expect(currentLevel(h)).toContain('side not stated');
  });

  it('distinguishes "no reading" from "no price"', () => {
    expect(currentLevel(history({ current: null }))).toBe('no reading');
  });
});

describe('stepPath', () => {
  it('is empty when nothing plottable exists', () => {
    expect(stepPath([], (p) => p.input)).toBe('');
    expect(stepPath([point('2026-01-01', null, null, 60)], (p) => p.input)).toBe('');
  });

  it('produces horizontal segments with vertical steps, and no diagonals', () => {
    const series = [
      point('2026-01-01', 1, 2),
      point('2026-01-02', 1, 2),
      point('2026-01-03', 0.5, 1)
    ];
    const d = stepPath(series, (p) => p.input);
    expect(d.startsWith('M ')).toBe(true);
    // A step is H then V; a curve would use C or L.
    expect(d).not.toContain('C');
    expect(d).not.toContain(' L ');
  });

  it('skips a day with no reading rather than plotting zero', () => {
    // The gap day is absent from the series entirely, so it cannot be bridged: the
    // next point starts a new M instead of continuing the previous line.
    const series = [
      point('2026-01-01', 1, 2),
      point('2026-01-02', null, null),
      point('2026-01-03', 1, 2)
    ];
    const d = stepPath(series, (p) => p.input);
    expect(d.match(/M /g)?.length).toBe(2);
  });

  it('plots a single reading as one point', () => {
    const d = stepPath([point('2026-01-01', 3, 6)], (p) => p.input);
    expect(d).toMatch(/^M \d+\.\d+ \d+\.\d+$/);
  });
});

describe('depthSentence', () => {
  it('says every day is covered when there is no gap', () => {
    const h = history({
      days: 3,
      firstDay: '2026-01-01',
      lastDay: '2026-01-03',
      series: [point('2026-01-01', 1, 2), point('2026-01-02', 1, 2), point('2026-01-03', 1, 2)]
    });
    expect(depthSentence(h)).toContain('every day in that span has a reading');
  });

  it('counts the days with no reading, in the singular and plural', () => {
    const one = history({ days: 2, firstDay: '2026-01-01', lastDay: '2026-01-02', gaps: ['2026-01-03'] });
    expect(depthSentence(one)).toContain('1 day in that span');
    const two = history({ days: 2, firstDay: '2026-01-01', lastDay: '2026-01-02', gaps: ['a', 'b'] });
    expect(depthSentence(two)).toContain('2 days in that span');
  });

  it('says there is nothing when there is nothing', () => {
    expect(depthSentence(history())).toBe('no readings in the ledger');
  });
});

describe('moveLabel', () => {
  it('names the money movements and keeps the rest plain', () => {
    expect(moveLabel('input')).toBe('input');
    expect(moveLabel('output')).toBe('output');
    expect(moveLabel('usage')).toBe('published price');
    expect(moveLabel('cache_read')).toBe('cached read');
    expect(moveLabel('context')).toBe('context window');
  });

  it('passes an unknown kind through rather than dropping it', () => {
    expect(moveLabel('something_new')).toBe('something_new');
  });
});
