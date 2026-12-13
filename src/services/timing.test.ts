import { describe, it, expect, beforeEach } from 'vitest';

import { clockResolutionMs, elapsedMs, resetClockResolution } from './timing';

describe('the clock', () => {
  beforeEach(() => {
    resetClockResolution();
  });

  it('resolves no finer than a millisecond', () => {
    // The site publishes whole milliseconds. A clock that can resolve 100µs is finer than the
    // unit the page reports in.
    expect(clockResolutionMs()).toBeGreaterThanOrEqual(1);
  });

  it('never reports a round trip as faster than the clock can tell', () => {
    // The old code floored at 12ms, which did not make a reading more honest — it made a real
    // 4ms request look like 12ms. The floor is the clock's own resolution now.
    const startedAt = performance.now();
    const elapsed = elapsedMs(startedAt);

    expect(elapsed).toBeGreaterThanOrEqual(1);
    expect(elapsed).toBeLessThan(50);
  });

  it('measures a delay it can actually see', async () => {
    const startedAt = performance.now();
    await new Promise((resolve) => setTimeout(resolve, 25));
    const elapsed = elapsedMs(startedAt);

    expect(elapsed).toBeGreaterThanOrEqual(20);
    expect(elapsed).toBeLessThan(250);
  });

  it('refuses to invent a reading from a clock that went backwards', () => {
    // A `performance.now()` in the future means the measurement is not one. Reporting the
    // resolution is the least wrong answer: a small number that says "at least this fast".
    expect(elapsedMs(performance.now() + 1000)).toBeGreaterThanOrEqual(1);
  });
});
