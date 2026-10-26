import { describe, expect, it } from 'vitest';

import { MIN_DECODE_WINDOW_MS as BROWSER_MIN } from './inferenceProbe';
import { MIN_DECODE_WINDOW_MS as SERVER_MIN } from '../../server/inferenceMeasure.mjs';

/**
 * The browser and the local service both measure the same thing and must abstain under the same
 * condition.
 *
 * The two implementations are deliberately separate files — the service runs under bare `node`
 * with no build step, so it cannot import the TypeScript module — which means the threshold is
 * written twice. If they drift, the same model reports a decode speed when measured from Node and
 * none when measured from the page, and nothing else in the suite would notice: each side's tests
 * only ever compare against its own copy of the constant.
 *
 * This is the one test that reads both.
 */
describe('decode-window floor', () => {
  it('is the same number in the browser path and the local service', () => {
    expect(BROWSER_MIN).toBe(SERVER_MIN);
  });

  it('is wide enough to reject a buffered flush and short enough to accept a real stream', () => {
    // The case that set it: 64 tokens against an 83ms window read as 771 t/s.
    expect(BROWSER_MIN).toBeGreaterThan(83);
    // A completion long enough to time comfortably clears it.
    expect(BROWSER_MIN).toBeLessThan(1000);
  });
});
