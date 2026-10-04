import { describe, it, expect } from 'vitest';
import { bucketByMinute, maxBy } from './bucketByMinute';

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