import { describe, expect, it } from 'vitest';

import { healthPayload, MAX_DATA_AGE_HOURS } from './health.mjs';

/**
 * The public health signal.
 *
 * The thing that must not regress is the distinction between "the process is up" and
 * "the data is current". A health check that only proves the first is the one that stays
 * green while the daily collection has been dead for a week.
 */

const NOW = Date.parse('2026-11-20T12:00:00.000Z');
const fresh = { generatedAt: '2026-11-20T06:00:00.000Z' };
const freshDate = { generatedAt: '2026-11-20' };

function payload(statusIndex, priceIndex, extra = {}) {
  return healthPayload({ statusIndex, priceIndex, now: NOW, ...extra });
}

describe('the public health payload', () => {
  it('is healthy when both indexes are recent', () => {
    const body = payload(fresh, freshDate);
    expect(body.ok).toBe(true);
    expect(body.problems).toEqual([]);
    expect(body.statusGeneratedAt).toBe(fresh.generatedAt);
    expect(body.priceGeneratedAt).toBe(freshDate.generatedAt);
    expect(body.maxDataAgeHours).toBe(MAX_DATA_AGE_HOURS);
    expect(body.checkedAt).toBe('2026-11-20T12:00:00.000Z');
  });

  it('is unhealthy when the status index is older than the limit', () => {
    const body = payload({ generatedAt: '2026-11-15T12:00:00.000Z' }, freshDate);
    expect(body.ok).toBe(false);
    expect(body.problems.join(' ')).toContain('status index is 120.0 h old');
  });

  it('is unhealthy when the price index is older than the limit', () => {
    const body = payload(fresh, { generatedAt: '2026-11-15' });
    expect(body.ok).toBe(false);
    expect(body.problems.join(' ')).toContain('price index is 132.0 h old');
  });

  it('reports a missing index rather than treating it as current', () => {
    const body = payload(null, freshDate);
    expect(body.ok).toBe(false);
    expect(body.problems.join(' ')).toContain('status index has no readable generatedAt');
  });

  it('reports an unreadable timestamp rather than treating it as current', () => {
    const body = payload({ generatedAt: 'not a date' }, freshDate);
    expect(body.ok).toBe(false);
    expect(body.problems.join(' ')).toContain('status index has no readable generatedAt');
  });

  it('treats clock skew as fresh, not as a negative age', () => {
    const body = payload({ generatedAt: '2026-11-20T18:00:00.000Z' }, freshDate);
    expect(body.ok).toBe(true);
  });

  it('honours a stricter limit when one is asked for', () => {
    const body = payload(fresh, freshDate, { maxAgeHours: 1 });
    expect(body.ok).toBe(false);
    expect(body.problems.join(' ')).toContain('status index is 6.0 h old');
  });
});
