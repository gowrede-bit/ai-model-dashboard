import { describe, expect, it } from 'vitest';
import { formatResetAt, parseKeyRateLimit } from './keyRateLimit';

/**
 * The client half of the rate-limit reading: validate what arrived, then say it in words.
 *
 * The rule under test is that a malformed reading is dropped rather than repaired. Coercing a
 * missing `remaining` to 0 would render "0 of 50 left" for a provider that sent no headers at
 * all — the exact opposite of the truth, and the most alarming possible way to be wrong.
 */

describe('parseKeyRateLimit', () => {
  it('accepts a well-formed reading', () => {
    expect(
      parseKeyRateLimit({ limit: 50, remaining: 37, resetAt: '2026-10-05T00:00:00.000Z' })
    ).toEqual({ limit: 50, remaining: 37, resetAt: '2026-10-05T00:00:00.000Z' });
  });

  it('keeps a genuine zero remaining', () => {
    expect(parseKeyRateLimit({ limit: 50, remaining: 0, resetAt: null })).toEqual({
      limit: 50,
      remaining: 0,
      resetAt: null
    });
  });

  it('drops a reading with no limit', () => {
    expect(parseKeyRateLimit({ remaining: 37 })).toBeUndefined();
  });

  it('drops a reading with no remaining', () => {
    // The important one: repairing this to 0 would claim the key is exhausted.
    expect(parseKeyRateLimit({ limit: 50 })).toBeUndefined();
  });

  it('drops non-finite numbers', () => {
    expect(parseKeyRateLimit({ limit: Number.NaN, remaining: 1 })).toBeUndefined();
    expect(parseKeyRateLimit({ limit: Number.POSITIVE_INFINITY, remaining: 1 })).toBeUndefined();
    expect(parseKeyRateLimit({ limit: '50', remaining: 1 })).toBeUndefined();
  });

  it('drops anything that is not an object', () => {
    expect(parseKeyRateLimit(undefined)).toBeUndefined();
    expect(parseKeyRateLimit(null)).toBeUndefined();
    expect(parseKeyRateLimit('50/37')).toBeUndefined();
    expect(parseKeyRateLimit(37)).toBeUndefined();
  });

  it('keeps a scope the provider actually stated', () => {
    expect(
      parseKeyRateLimit({ limit: 14400, remaining: 14370, scope: 'requests', resetAt: null })
    ).toEqual({ limit: 14400, remaining: 14370, scope: 'requests', resetAt: null });
  });

  it('drops a scope it does not recognise rather than showing a mislabelled number', () => {
    expect(
      parseKeyRateLimit({ limit: 50, remaining: 37, scope: 'bananas', resetAt: null })?.scope
    ).toBeUndefined();
    expect(
      parseKeyRateLimit({ limit: 50, remaining: 37, scope: 42, resetAt: null })?.scope
    ).toBeUndefined();
  });

  it('omits the scope when the provider did not state one', () => {
    // OpenRouter sends a bare `x-ratelimit-limit`, which does not say what it counts.
    expect(parseKeyRateLimit({ limit: 50, remaining: 37, resetAt: null })?.scope).toBeUndefined();
  });

  it('reports an unreadable reset as null rather than inventing a time', () => {
    expect(parseKeyRateLimit({ limit: 50, remaining: 1, resetAt: 1791158400000 })).toEqual({
      limit: 50,
      remaining: 1,
      resetAt: null
    });
    expect(parseKeyRateLimit({ limit: 50, remaining: 1 })).toEqual({
      limit: 50,
      remaining: 1,
      resetAt: null
    });
  });
});

describe('formatResetAt', () => {
  const NOW = new Date('2026-10-04T12:00:00.000Z');

  it('counts minutes when the window closes within the hour', () => {
    expect(formatResetAt('2026-10-04T12:30:00.000Z', NOW)).toBe('in 30m');
  });

  it('counts hours and minutes', () => {
    expect(formatResetAt('2026-10-04T16:12:00.000Z', NOW)).toBe('in 4h 12m');
  });

  it('drops the minutes when they are exactly zero', () => {
    expect(formatResetAt('2026-10-04T16:00:00.000Z', NOW)).toBe('in 4h');
  });

  it('switches to days past 24 hours', () => {
    expect(formatResetAt('2026-10-06T15:00:00.000Z', NOW)).toBe('in 2d 3h');
  });

  it('says the window has already rolled over rather than showing a negative duration', () => {
    // A stored reading can outlive its window. "in -1h" would be nonsense.
    expect(formatResetAt('2026-10-04T11:00:00.000Z', NOW)).toBe('window reset');
  });

  it('returns null when there is no usable reset time', () => {
    expect(formatResetAt(null, NOW)).toBeNull();
    expect(formatResetAt('not a date', NOW)).toBeNull();
  });
});
