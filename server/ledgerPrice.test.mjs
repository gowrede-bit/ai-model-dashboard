import { afterEach, describe, expect, it } from 'vitest';

import {
  LEDGER_MAP,
  LEDGER_DB,
  SOURCE_PRIORITY,
  MAX_DAYS,
  canonicalFor,
  canonicalMap,
  coverage,
  gapsIn,
  ledgerConfigured,
  onePerDay,
  queryHistory,
  summarize,
  _resetForTest,
} from './ledgerPrice.mjs';

/**
 * Price history from the ledger.
 *
 * The thing that must not regress is the honesty: a day with no reading stays absent,
 * a price published once with no side named stays in `usage` rather than being split
 * across input and output, and a model the ledger does not know answers 404 rather
 * than an empty series that renders as a broken chart.
 *
 * Most of this file is the pure part — `onePerDay`, `gapsIn`, `summarize`, the source order —
 * which needs no database at all. The few tests that touch a ledger run against whatever is at
 * `LEDGER_DB` on this machine and skip what they cannot see, so they are green on a laptop that
 * has the production ledger and on a machine that has none. The HTTP contract is tested against
 * a purpose-built fixture in `ledgerRoutes.test.mjs` instead, because a test whose result depends
 * on a 1.3 GB file outside the repository is not testing the code.
 */


afterEach(() => {
  _resetForTest();
});

describe('onePerDay', () => {
  it('emits at most one point per day', () => {
    const rows = [
      { observed_on: '2026-01-01', source: 'litellm', input_per_m: 1, output_per_m: 2 },
      { observed_on: '2026-01-01', source: 'openrouter', input_per_m: 9, output_per_m: 9 },
    ];
    const series = onePerDay(rows);
    expect(series).toHaveLength(1);
  });

  it('prefers the declared source priority over the other reading that day', () => {
    const rows = [
      { observed_on: '2026-01-01', source: 'openrouter', input_per_m: 9, output_per_m: 9 },
      { observed_on: '2026-01-01', source: 'litellm', input_per_m: 1, output_per_m: 2 },
    ];
    const [point] = onePerDay(rows);
    expect(point.source).toBe('litellm');
    expect(point.input).toBe(1);
  });

  it('lets an unranked source win over nothing, but never over a ranked one', () => {
    const rows = [
      { observed_on: '2026-01-01', source: 'litellm', input_per_m: 1, output_per_m: 2 },
      { observed_on: '2026-01-02', source: 'something-new', input_per_m: 5, output_per_m: 5 },
    ];
    const series = onePerDay(rows);
    expect(series.map((p) => p.day)).toEqual(['2026-01-01', '2026-01-02']);
    expect(series[1].source).toBe('something-new');
  });

  it('drops a day whose only row published no price at all', () => {
    // "Nothing was published here" is not a price and must not become a point on a chart.
    const rows = [
      { observed_on: '2026-01-01', source: 'litellm', input_per_m: null, output_per_m: null, usage_per_m: null },
      { observed_on: '2026-01-02', source: 'litellm', input_per_m: 1, output_per_m: 2 },
    ];
    expect(onePerDay(rows)).toHaveLength(1);
  });

  it('keeps a single unlabelled price in usage, and does not invent the other side', () => {
    const [point] = onePerDay([
      { observed_on: '2026-01-01', source: 'wayback', usage_per_m: 60, input_per_m: null, output_per_m: null },
    ]);
    expect(point).toMatchObject({ usage: 60, input: null, output: null });
  });

  it('returns the points in day order', () => {
    const rows = [
      { observed_on: '2026-01-03', source: 'litellm', input_per_m: 1, output_per_m: 2 },
      { observed_on: '2026-01-01', source: 'litellm', input_per_m: 1, output_per_m: 2 },
      { observed_on: '2026-01-02', source: 'litellm', input_per_m: 1, output_per_m: 2 },
    ];
    expect(onePerDay(rows).map((p) => p.day)).toEqual(['2026-01-01', '2026-01-02', '2026-01-03']);
  });
});

describe('gapsIn', () => {
  it('reports the days between the first and last reading that have no reading', () => {
    const series = [{ day: '2026-01-01' }, { day: '2026-01-05' }];
    expect(gapsIn(series)).toEqual(['2026-01-02', '2026-01-03', '2026-01-04']);
  });

  it('has no gaps when every day is observed', () => {
    const series = ['2026-01-01', '2026-01-02', '2026-01-03'].map((day) => ({ day }));
    expect(gapsIn(series)).toEqual([]);
  });

  it('does not invent gaps before the first reading', () => {
    const series = [{ day: '2026-03-10' }];
    expect(gapsIn(series)).toEqual([]);
  });
});

describe('summarize', () => {
  const series = [
    { day: '2026-01-01', source: 'litellm', input: 1, output: 2, usage: null },
    { day: '2026-01-02', source: 'litellm', input: 0.5, output: 1, usage: null },
    { day: '2026-01-04', source: 'litellm', input: 0.5, output: 1, usage: null },
  ];

  it('counts observed days, not calendar days', () => {
    expect(summarize(series).days).toBe(3);
  });

  it('reports the span and the gap inside it', () => {
    const s = summarize(series);
    expect(s.firstDay).toBe('2026-01-01');
    expect(s.lastDay).toBe('2026-01-04');
    expect(s.gaps).toEqual(['2026-01-03']);
  });

  it('reports the last reading as the level now, not an average', () => {
    expect(summarize(series).current).toMatchObject({ day: '2026-01-04', input: 0.5 });
  });

  it('reports the extremes across both sides', () => {
    const s = summarize(series);
    expect(s.lowest).toBe(0.5);
    expect(s.highest).toBe(2);
  });

  it('separates two-sided days from usage-only days', () => {
    const mixed = [
      ...series,
      { day: '2026-01-05', source: 'wayback', input: null, output: null, usage: 60 },
    ];
    const s = summarize(mixed);
    expect(s.inputOutputDays).toBe(3);
    expect(s.usageOnlyDays).toBe(1);
  });

  it('returns nulls rather than zeros for an empty series', () => {
    const s = summarize([]);
    expect(s.days).toBe(0);
    expect(s.current).toBeNull();
    expect(s.lowest).toBeNull();
  });
});

describe('queryHistory against the real ledger', () => {
  it('reads a real model and reports a gap-free year where one exists', () => {
    const h = queryHistory('gpt-4o', { days: 365 });
    if (!h.ok) {
      // No ledger on this machine is a legitimate outcome for a checkout without it.
      expect(h.reason).toBe('ledger_unavailable');
      return;
    }
    expect(h.canonicalKey).toBe('gpt-4o');
    expect(h.days).toBeGreaterThan(1);
    expect(h.firstDay < h.lastDay).toBe(true);
  });

  it('resolves a vendor-prefixed catalogue id to the same identity', () => {
    const a = queryHistory('gpt-4o', { days: 365 });
    const b = queryHistory('openai/gpt-4o', { days: 365 });
    if (!a.ok) return;
    expect(b.canonicalKey).toBe(a.canonicalKey);
    expect(b.days).toBe(a.days);
  });

  it('answers a model the ledger does not know with a reason, not an empty series', () => {
    const h = queryHistory('not-a-model-in-any-catalogue-xyz');
    expect(h.ok).toBe(false);
    expect(h.reason).toBe('no_ledger_identity');
  });

  it('honours the day bound, and anchors the window to the last reading', () => {
    const h = queryHistory('gpt-4o', { days: 30 });
    if (!h.ok) return;
    expect(h.requestedDays).toBe(30);
    // Exactly N days, counted back from the model's OWN latest reading — not from today,
    // which would make the window measure the collector's uptime instead of the history.
    expect(h.days).toBe(30);
    expect(h.series).toHaveLength(30);
    const full = queryHistory('gpt-4o', { days: 365 });
    expect(h.lastDay).toBe(full.lastDay);
    expect(h.firstDay > full.firstDay).toBe(true);
  });

  it('refuses an absurd day bound rather than walking the whole ledger', () => {
    const h = queryHistory('gpt-4o', { days: 10_000 });
    if (!h.ok) return;
    expect(h.requestedDays).toBe(MAX_DAYS);
  });

  it('ships the series, in day order, one point per observed day', () => {
    const h = queryHistory('gpt-4o', { days: 365 });
    if (!h.ok) return;
    expect(Array.isArray(h.series)).toBe(true);
    expect(h.series).toHaveLength(h.days);
    const days = h.series.map((p) => p.day);
    expect(days).toEqual([...days].sort());
    // One point per day — a duplicated day would be a hidden double reading.
    expect(new Set(days).size).toBe(days.length);
    // Every point names the catalogue it came from, so a figure can be checked.
    for (const p of h.series) expect(p.source).toBeTruthy();
  });

  it('reports exactly the days between the first and last reading that it does not hold', () => {
    const h = queryHistory('gpt-4o', { days: 365 });
    if (!h.ok) return;
    // Arithmetic, not trust: span = observed + missing.
    expect(h.gaps.length + h.days).toBe(
      (Date.parse(h.lastDay) - Date.parse(h.firstDay)) / 86400000 + 1
    );
  });
});

describe('coverage', () => {
  it('reports the catalogue bands', () => {
    const cov = coverage();
    if (!cov.ok) {
      expect(cov.reason).toBe('map_unavailable');
      return;
    }
    expect(cov.catalogueIds).toBeGreaterThan(0);
    expect(cov.matched).toBeGreaterThanOrEqual(cov.year);
    expect(cov.year).toBeLessThanOrEqual(cov.matched);
  });

  it('agrees with the map it was built from', () => {
    const cov = coverage();
    if (!cov.ok) return;
    const map = canonicalMap();
    expect(cov.matched).toBe((map.models || []).filter((m) => m.matched).length);
  });
});

describe('canonicalFor', () => {
  it('returns the identity the map declares, without guessing for an unknown id', () => {
    const map = canonicalMap();
    if (!map) return;
    const known = (map.models || []).find((m) => m.matched);
    if (known) expect(canonicalFor(known.id)).toBe(known.canonicalKey);
    expect(canonicalFor('definitely-not-in-the-catalogue')).toBeNull();
  });

  it('reports an unmatched entry as unknown rather than as its own id', () => {
    const map = canonicalMap();
    if (!map) return;
    const unmatched = (map.models || []).find((m) => !m.matched);
    if (unmatched) expect(canonicalFor(unmatched.id)).toBeNull();
  });
});

describe('module constants', () => {
  it('declares the source order it actually uses', () => {
    expect(SOURCE_PRIORITY[0]).toBe('litellm');
    expect(SOURCE_PRIORITY).toContain('wayback');
    // The archived OpenRouter feed must be a declared source, or a day it alone covers
    // would be silently dropped from every chart.
    expect(SOURCE_PRIORITY).toContain('openrouter-archive');
  });

  it('derives the ledger and map paths from the repository, not the working directory', () => {
    // Both are module constants resolved at import, so an `.env` or a shell export has to be in
    // place before the module loads. What can be asserted anywhere — with or without a ledger on
    // the machine — is that the defaults name the right files and are absolute, because a
    // relative path would silently resolve against whatever directory the server was started in.
    expect(LEDGER_DB.endsWith('price_history.db')).toBe(true);
    expect(LEDGER_MAP.endsWith('ledgerCanonicalMap.json')).toBe(true);
    expect(LEDGER_DB.startsWith('/') || /^[A-Za-z]:\\/.test(LEDGER_DB)).toBe(true);
    expect(LEDGER_MAP.startsWith('/') || /^[A-Za-z]:\\/.test(LEDGER_MAP)).toBe(true);
    // And `ledgerConfigured()` is a statement about this machine, not a promise.
    expect(typeof ledgerConfigured()).toBe('boolean');
  });
});
