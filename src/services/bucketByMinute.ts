/**
 * Bucket samples into one-minute intervals and return min/max per bucket.
 *
 * The Apple Health heart-rate panel does this: each minute gets a single
 * vertical bar whose top is the max and whose bottom is the min for that
 * minute, so 8 hours of high-resolution data fits on a phone screen.
 *
 * Same shape for ModelPulse: TTFT and decode-speed samples carry an `at`
 * timestamp (InferenceSample.at), so we can collapse a stream of
 * measurements into one bar per minute and recover detail the sparkline
 * flattened away.
 */

export interface MinMaxBucket {
  /** Start of the bucket, epoch ms (always aligned to bucketMs). */
  t: number;
  /** Smallest sample value inside this bucket. */
  min: number;
  /** Largest sample value inside this bucket. */
  max: number;
  /** Number of samples that landed in this bucket. */
  count: number;
}

/**
 * Group `samples` into `bucketMs`-sized windows and return min/max per window.
 * Buckets with no samples are not emitted. The result is sorted by `t`
 * ascending so the chart can paint left-to-right without reordering.
 *
 * Samples whose `at` cannot be parsed as a date are silently skipped — the
 * caller never benefits from a per-sample error path here, and the empty
 * state would mask the working ones.
 */
export function bucketByMinute(
  samples: ReadonlyArray<{ at: string; value: number }>,
  bucketMs: number = 60_000
): MinMaxBucket[] {
  if (bucketMs <= 0) throw new Error('bucketMs must be positive');
  if (samples.length === 0) return [];

  const buckets = new Map<number, MinMaxBucket>();
  for (const s of samples) {
    const ts = new Date(s.at).getTime();
    if (!Number.isFinite(ts)) continue;
    const t = Math.floor(ts / bucketMs) * bucketMs;
    const existing = buckets.get(t);
    if (existing) {
      existing.min = Math.min(existing.min, s.value);
      existing.max = Math.max(existing.max, s.value);
      existing.count += 1;
    } else {
      buckets.set(t, { t, min: s.value, max: s.value, count: 1 });
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.t - b.t);
}

/**
 * The flat, linear stream version — for callers that don't want to keep the
 * bucket object. Returns the max per bucket in bucket order; the index of the
 * result corresponds to the index in `bucketsByMinute`'s output.
 */
export function maxBy(buckets: ReadonlyArray<MinMaxBucket>): number[] {
  return buckets.map((b) => b.max);
}