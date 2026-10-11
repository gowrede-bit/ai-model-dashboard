import { describe, it, expect } from 'vitest';
import { bucketByMinute, maxBy, bucketMsForSpan, DEFAULT_BUCKET_MS } from './bucketByMinute';

describe('bucketByMinute', () => {
  it('returns an empty array for empty input', () => {
    expect(bucketByMinute([])).toEqual([]);
  });

  it('emits one bucket per minute with min/max/count', () => {
    const samples = [
      { at: '2026-10-04T07:00:00Z', value: 100 },
      { at: '2026-10-04T07:00:30Z', value: 200 },
      { at: '2026-10-04T07:01:10Z', value: 150 }
    ];
    const buckets = bucketByMinute(samples);
    expect(buckets).toHaveLength(2);

    // 07:00 bucket has 100 and 200
    expect(buckets[0].min).toBe(100);
    expect(buckets[0].max).toBe(200);
    expect(buckets[0].count).toBe(2);

    // 07:01 bucket has just 150
    expect(buckets[1].min).toBe(150);
    expect(buckets[1].max).toBe(150);
    expect(buckets[1].count).toBe(1);
  });

  it('aligns bucket starts to whole minutes', () => {
    const samples = [{ at: '2026-10-04T07:00:37Z', value: 50 }];
    const [b] = bucketByMinute(samples);
    // 07:00:37 falls in the 07:00 bucket
    expect(new Date(b.t).toISOString()).toBe('2026-10-04T07:00:00.000Z');
  });

  it('sorts buckets chronologically even if input is unsorted', () => {
    const samples = [
      { at: '2026-10-04T07:02:00Z', value: 30 },
      { at: '2026-10-04T07:00:00Z', value: 10 },
      { at: '2026-10-04T07:01:00Z', value: 20 }
    ];
    const buckets = bucketByMinute(samples);
    expect(buckets.map((b) => b.max)).toEqual([10, 20, 30]);
  });

  it('silently skips samples whose timestamp cannot be parsed', () => {
    const samples = [
      { at: 'not-a-date', value: 999 },
      { at: '2026-10-04T07:00:00Z', value: 5 }
    ];
    const buckets = bucketByMinute(samples);
    expect(buckets).toHaveLength(1);
    expect(buckets[0].max).toBe(5);
  });

  it('rejects a non-positive bucket size', () => {
    expect(() => bucketByMinute([], 0)).toThrow();
    expect(() => bucketByMinute([], -1)).toThrow();
  });

  it('respects a custom bucket size', () => {
    const samples = [
      { at: '2026-10-04T07:00:00Z', value: 1 },
      { at: '2026-10-04T07:00:30Z', value: 5 },
      { at: '2026-10-04T07:02:00Z', value: 50 }  // separate 2-min bucket
    ];
    const buckets = bucketByMinute(samples, 120_000);
    expect(buckets).toHaveLength(2);
    expect(buckets[0].min).toBe(1);
    expect(buckets[0].max).toBe(5);
    expect(buckets[1].max).toBe(50);
  });

  it('maxBy returns just the per-bucket max', () => {
    const samples = [
      { at: '2026-10-04T07:00:00Z', value: 1 },
      { at: '2026-10-04T07:00:30Z', value: 5 },
      { at: '2026-10-04T07:01:00Z', value: 3 }
    ];
    const buckets = bucketByMinute(samples);
    expect(maxBy(buckets)).toEqual([5, 3]);
  });
});

describe('bucketMsForSpan', () => {
  it('narrows the bucket as the span shortens', () => {
    // The regression guard. Five measurements taken inside forty seconds all landed in one
    // one-minute bucket, so the chart drew a single bar — and one bar cannot show a range, which
    // is the only reason the chart exists.
    expect(bucketMsForSpan(40_000)).toBeLessThan(DEFAULT_BUCKET_MS);
    expect(bucketMsForSpan(10_000)).toBeLessThan(bucketMsForSpan(40_000));
    expect(bucketMsForSpan(40_000)).toBeLessThan(bucketMsForSpan(300_000));
  });

  it('keeps a short session to a readable number of bars', () => {
    // Each tier should land under roughly a dozen bars across the drawer's plot.
    for (const span of [8_000, 40_000, 300_000, 1_200_000, 7_200_000]) {
      expect(span / bucketMsForSpan(span)).toBeLessThanOrEqual(12);
    }
  });

  it('never returns a bucket longer than the span it was given', () => {
    // A bucket longer than the span would draw one bar for readings that are plainly separated.
    for (const span of [5_000, 25_000, 90_000, 400_000, 1_500_000, 9_000_000]) {
      expect(bucketMsForSpan(span)).toBeLessThanOrEqual(span);
    }
  });

  it('falls back to the default when there is no span to choose from', () => {
    expect(bucketMsForSpan(null)).toBe(DEFAULT_BUCKET_MS);
    expect(bucketMsForSpan(0)).toBe(DEFAULT_BUCKET_MS);
    expect(bucketMsForSpan(Number.NaN)).toBe(DEFAULT_BUCKET_MS);
  });
});