import { describe, expect, it } from 'vitest';
import { makeModel } from '../test/makeModel';
import type { AIModel } from '../types/model';
import {
  benchmarkReadingOf,
  benchmarkReadingsOf,
  benchmarkSortValue,
  formatBenchmarkScore
} from './benchmarkSelectors';

const SWE_SOURCE = {
  url: 'https://www.swebench.com/',
  authority: 'vendor' as const,
  title: 'SWE-bench Verified leaderboard',
  readAt: '2026-10-20'
};

describe('benchmarkReadingsOf', () => {
  it('returns nothing when no scores were recorded', () => {
    expect(benchmarkReadingsOf(makeModel())).toEqual([]);
  });

  it('returns nothing when the scores field is present but empty', () => {
    expect(benchmarkReadingsOf(makeModel({ benchmarks: {} }))).toEqual([]);
  });

  it('returns a recorded score with its definition and citation', () => {
    const model = makeModel({
      benchmarks: { 'swe-bench-verified': { score: 77.2, source: SWE_SOURCE } }
    });

    const readings = benchmarkReadingsOf(model);
    expect(readings).toHaveLength(1);
    expect(readings[0].id).toBe('swe-bench-verified');
    expect(readings[0].label).toBe('SWE-bench Verified');
    expect(readings[0].score).toBe(77.2);
    expect(readings[0].source).toBe(SWE_SOURCE);
  });

  it('keeps catalogue order regardless of the order scores were recorded in', () => {
    const model = makeModel({
      benchmarks: {
        'aime-2026': { score: 90, source: SWE_SOURCE },
        'swe-bench-verified': { score: 70, source: SWE_SOURCE },
        'gpqa-diamond': { score: 80, source: SWE_SOURCE }
      }
    });

    expect(benchmarkReadingsOf(model).map((r) => r.id)).toEqual([
      'swe-bench-verified',
      'gpqa-diamond',
      'aime-2026'
    ]);
  });

  it('drops a score with no citation — an unattributed benchmark is a rumour', () => {
    const model = makeModel({
      benchmarks: {
        'swe-bench-verified': { score: 99, source: undefined as never }
      }
    });

    expect(benchmarkReadingsOf(model)).toEqual([]);
  });

  it('drops a score whose citation has no URL', () => {
    const model = makeModel({
      benchmarks: {
        'swe-bench-verified': { score: 99, source: { ...SWE_SOURCE, url: '' } }
      }
    });

    expect(benchmarkReadingsOf(model)).toEqual([]);
  });

  it.each([NaN, -1, 101, Infinity])('drops the impossible score %s', (score) => {
    const model = makeModel({
      benchmarks: { 'swe-bench-verified': { score, source: SWE_SOURCE } }
    });

    expect(benchmarkReadingsOf(model)).toEqual([]);
  });

  it('drops a score for an unknown benchmark id rather than inventing a label', () => {
    const model = makeModel({
      benchmarks: { 'not-a-benchmark': { score: 50, source: SWE_SOURCE } } as unknown as AIModel['benchmarks']
    });

    expect(benchmarkReadingsOf(model)).toEqual([]);
  });
});

describe('benchmarkReadingOf', () => {
  it('finds the one asked for', () => {
    const model = makeModel({
      benchmarks: { 'gpqa-diamond': { score: 84.1, source: SWE_SOURCE } }
    });

    expect(benchmarkReadingOf(model, 'gpqa-diamond')?.score).toBe(84.1);
  });

  it('returns null when that benchmark has no displayable score', () => {
    expect(benchmarkReadingOf(makeModel(), 'hle')).toBeNull();
  });
});

describe('benchmarkSortValue', () => {
  it('is null when nothing was recorded — never a zero', () => {
    expect(benchmarkSortValue(makeModel())).toBeNull();
  });

  it('is the mean of the displayable scores', () => {
    const model = makeModel({
      benchmarks: {
        'swe-bench-verified': { score: 70, source: SWE_SOURCE },
        'gpqa-diamond': { score: 90, source: SWE_SOURCE }
      }
    });

    expect(benchmarkSortValue(model)).toBe(80);
  });

  it('averages only what is displayable, ignoring a dropped score', () => {
    const model = makeModel({
      benchmarks: {
        'swe-bench-verified': { score: 70, source: SWE_SOURCE },
        'gpqa-diamond': { score: 999, source: SWE_SOURCE }
      }
    });

    expect(benchmarkSortValue(model)).toBe(70);
  });
});

describe('formatBenchmarkScore', () => {
  it('renders one decimal and a percent sign, as leaderboards publish', () => {
    expect(formatBenchmarkScore(77.24)).toBe('77.2%');
    expect(formatBenchmarkScore(80)).toBe('80.0%');
  });
});
