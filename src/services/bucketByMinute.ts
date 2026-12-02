/**
 * Bucket samples into fixed windows and return min/max per bucket.
 *
 * The Apple Health heart-rate panel does this: each minute gets a single
 * vertical bar whose top is the max and whose bottom is the min for that
 * minute, so 8 hours of high-resolution data fits on a phone screen.
 *
 * Same shape for AI Model Pulse: TTFT and decode-speed samples carry an `at`
 * timestamp (InferenceSample.at), so we can collapse a stream of
 * measurements into one bar per window and recover detail the sparkline
 * flattened away.
 *
 * The window is the caller's choice, and a minute is only the default. A
 * fixed minute is wrong for a short session — five readings inside forty
 * seconds collapse into one bar, and one bar cannot show a range — so
 * callers with a span to hand use `bucketMsForSpan` to pick one.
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

/** The bucket size used when the caller has no span to choose from. */
export const DEFAULT_BUCKET_MS = 60_000;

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
  bucketMs: number = DEFAULT_BUCKET_MS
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

/**
 * Pick a bucket size from the span the readings actually cover.
 *
 * A fixed one-minute bucket is right for an all-day series and wrong for everything else. Five
 * measurements taken inside forty seconds all land in one minute, so the chart drew a single bar
 * — and a single bar cannot show a range, which is the only reason this chart exists. The
 * readings were there; the bucket size threw them away.
 *
 * The ladder therefore narrows as the span shortens, and is capped so a long session does not
 * produce a bar per pixel: each tier is chosen to land under about a dozen bars across the
 * drawer's ~420px plot.
 *
 * A span of `null` (one reading, or several sharing a timestamp) has nothing to choose from, so
 * the caller's default is used — with one bucket either way, the size does not matter.
 */
export function bucketMsForSpan(spanMs: number | null): number {
  if (spanMs === null || !Number.isFinite(spanMs) || spanMs <= 0) return DEFAULT_BUCKET_MS;
  if (spanMs <= 20_000) return 2_000;
  if (spanMs <= 120_000) return 10_000;
  if (spanMs <= 600_000) return 60_000;
  if (spanMs <= 1_800_000) return 300_000;
  return 3_600_000;
}