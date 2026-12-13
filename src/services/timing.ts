/**
 * Measuring elapsed time without inventing a minimum.
 *
 * ## Why this exists
 *
 * The browser's clock is not infinitely precise. `performance.now()` is deliberately coarsened
 * for privacy in some browsers — a millisecond in Firefox, a hundred microseconds in Chrome
 * without cross-origin isolation, more in others — so a round trip that completes between two
 * ticks reads as zero, and a reading can never be finer than the clock that took it.
 *
 * The old code papered over that with a fixed floor: 12 ms in the sweep, 15 ms in the model
 * probe. That floor did not make the numbers more honest, it made them **wrong in the other
 * direction**: a genuine 4 ms request over an open connection was published as 15 ms, and a
 * reader comparing the site with their own application saw a gap that was the floor, not the
 * network.
 *
 * So the floor is measured rather than guessed. Sample the clock until it moves, and that step
 * is the finest thing it can resolve: a reading is never reported below it, and never above it.
 *
 * ## Why the floor is never below a millisecond
 *
 * The figures are published in whole milliseconds. A clock that can resolve 100 µs is finer than
 * the unit the site reports in, and reporting `0.3ms` would be a precision the page does not
 * claim. The floor is therefore `max(1ms, the clock's own resolution)`.
 */

/** The measured resolution of the clock, in milliseconds. Cached after the first measurement. */
let cachedResolutionMs: number | null = null;

/**
 * The finest interval this browser's clock can resolve, in milliseconds.
 *
 * Measured by sampling until the value changes. The loop is bounded, because a clock that never
 * moves must not hang the page: in that case the resolution is reported as 1 ms, which is the
 * coarsest sensible answer.
 */
export function clockResolutionMs(): number {
  if (cachedResolutionMs !== null) return cachedResolutionMs;

  if (typeof performance === 'undefined' || typeof performance.now !== 'function') {
    cachedResolutionMs = 1;
    return cachedResolutionMs;
  }

  const start = performance.now();
  let previous = start;
  let resolution = 1;

  for (let i = 0; i < 1000; i += 1) {
    const now = performance.now();
    if (now !== previous) {
      resolution = now - previous;
      break;
    }
    previous = now;
  }

  cachedResolutionMs = Math.max(1, resolution);
  return cachedResolutionMs;
}

/**
 * The milliseconds since `startedAt`, rounded and never below the clock's resolution.
 *
 * @param startedAt A reading of `performance.now()` taken before the work began.
 */
export function elapsedMs(startedAt: number): number {
  const elapsed = performance.now() - startedAt;
  if (!Number.isFinite(elapsed) || elapsed < 0) return clockResolutionMs();
  return Math.max(clockResolutionMs(), Math.round(elapsed));
}

/**
 * Forget the measured clock resolution.
 *
 * The resolution is cached because it cannot change within a page, and measuring it on every
 * reading would be work for no benefit. The tests need to start from a known state, so this
 * exists for them.
 */
export function resetClockResolution(): void {
  cachedResolutionMs = null;
}
