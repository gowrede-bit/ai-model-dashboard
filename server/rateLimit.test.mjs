import { describe, expect, it } from 'vitest';

import { parseResetTime, readRateLimit } from './rateLimit.mjs';

/**
 * The calling key's rate-limit headroom, held to the standard every other figure in this app is
 * held to: measured, or explicitly unknown.
 *
 * The dangerous failures here run in both directions. Absence must not become "0 left" — that
 * would tell someone their key is exhausted when the provider simply said nothing — and it must
 * not become "unlimited" either, which is the same mistake with the sign flipped.
 */

/** A `Headers.get`-shaped reader over a plain object, case-insensitive like the real thing. */
function headerReader(map) {
  const lowered = new Map(Object.entries(map).map(([key, value]) => [key.toLowerCase(), value]));
  return (name) => lowered.get(String(name).toLowerCase()) ?? null;
}

describe('readRateLimit', () => {
  it('reads the X-RateLimit family a real provider sends', () => {
    const reading = readRateLimit(
      headerReader({
        'X-RateLimit-Limit': '50',
        'X-RateLimit-Remaining': '37',
        'X-RateLimit-Reset': '1791158400000'
      })
    );

    expect(reading).toEqual({
      limit: 50,
      remaining: 37,
      // 1791158400000 is a whole number of days after the epoch, so it lands exactly on midnight.
      resetAt: '2026-10-05T00:00:00.000Z'
    });
  });

  it('reads the IETF RateLimit family too', () => {
    const reading = readRateLimit(
      headerReader({ 'RateLimit-Limit': '100', 'RateLimit-Remaining': '0' })
    );

    expect(reading).toEqual({ limit: 100, remaining: 0, resetAt: null });
  });

  it('prefers X-RateLimit when a provider sends both families', () => {
    const reading = readRateLimit(
      headerReader({
        'X-RateLimit-Limit': '50',
        'X-RateLimit-Remaining': '37',
        'RateLimit-Limit': '999',
        'RateLimit-Remaining': '999'
      })
    );

    expect(reading?.limit).toBe(50);
  });

  it('returns nothing when the provider publishes no rate-limit headers at all', () => {
    // The common case. A reading must not be invented here.
    expect(readRateLimit(headerReader({ 'content-type': 'text/event-stream' }))).toBeNull();
  });

  it('returns nothing for a remaining with no limit behind it', () => {
    // Half a reading invites a percentage to be computed from a number that was never sent.
    expect(readRateLimit(headerReader({ 'X-RateLimit-Remaining': '37' }))).toBeNull();
  });

  it('returns nothing for a limit with no remaining', () => {
    // A limit alone says nothing about what is left today.
    expect(readRateLimit(headerReader({ 'X-RateLimit-Limit': '50' }))).toBeNull();
  });

  it('rejects a value that is not a whole number', () => {
    expect(
      readRateLimit(headerReader({ 'X-RateLimit-Limit': '50', 'X-RateLimit-Remaining': 'lots' }))
    ).toBeNull();
    expect(
      readRateLimit(headerReader({ 'X-RateLimit-Limit': '50', 'X-RateLimit-Remaining': '3.5' }))
    ).toBeNull();
  });

  it('treats an empty header as absent rather than as zero', () => {
    const reading = readRateLimit(
      headerReader({ 'X-RateLimit-Limit': '50', 'X-RateLimit-Remaining': '   ' })
    );
    expect(reading).toBeNull();
  });

  it('accepts a genuine zero remaining', () => {
    // Zero is a real answer and must survive — this is the value that tells someone to stop.
    const reading = readRateLimit(
      headerReader({ 'X-RateLimit-Limit': '50', 'X-RateLimit-Remaining': '0' })
    );
    expect(reading).toEqual({ limit: 50, remaining: 0, resetAt: null });
  });

  it("reads Groq's suffixed family and records what it counts", () => {
    // The real shape Groq documents. An exact-name lookup for `x-ratelimit-limit` finds nothing
    // here, which is how a Groq 429 rendered no reading while the headers sat in the response.
    const reading = readRateLimit(
      headerReader({
        'x-ratelimit-limit-requests': '14400',
        'x-ratelimit-remaining-requests': '14370',
        'x-ratelimit-reset-requests': '2m59.56s'
      }),
      Date.parse('2026-10-05T12:00:00.000Z')
    );

    expect(reading).toEqual({
      limit: 14400,
      remaining: 14370,
      scope: 'requests',
      // 2m59.56s after 12:00:00.000.
      resetAt: '2026-10-05T12:02:59.560Z'
    });
  });

  it('prefers the request budget over the token budget when both are present', () => {
    // The request budget is what a person actually runs out of when measuring models.
    const reading = readRateLimit(
      headerReader({
        'x-ratelimit-limit-requests': '14400',
        'x-ratelimit-remaining-requests': '14370',
        'x-ratelimit-limit-tokens': '18000',
        'x-ratelimit-remaining-tokens': '17997'
      })
    );

    expect(reading.limit).toBe(14400);
    expect(reading.scope).toBe('requests');
  });

  it('reads the token family when there is no request family', () => {
    const reading = readRateLimit(
      headerReader({
        'x-ratelimit-limit-tokens': '18000',
        'x-ratelimit-remaining-tokens': '17997'
      })
    );

    expect(reading).toEqual({
      limit: 18000,
      remaining: 17997,
      scope: 'tokens',
      resetAt: null
    });
  });

  it('records no scope for an unsuffixed limit, which does not say what it counts', () => {
    // OpenRouter sends `x-ratelimit-limit` with no suffix, so requests-vs-tokens is not stated.
    // Guessing one would be inventing a fact the header does not carry.
    const reading = readRateLimit(
      headerReader({ 'X-RateLimit-Limit': '50', 'X-RateLimit-Remaining': '37' })
    );

    expect(reading.scope).toBeUndefined();
  });

  it('falls through to the next family when one is incomplete', () => {
    // A suffixed remaining with no suffixed limit must not be half-reported — the unsuffixed
    // family still gets its turn rather than the whole reading being abandoned.
    const reading = readRateLimit(
      headerReader({
        'x-ratelimit-remaining-requests': '9',
        'x-ratelimit-limit': '50',
        'x-ratelimit-remaining': '37'
      })
    );

    expect(reading).toEqual({ limit: 50, remaining: 37, resetAt: null });
  });

  it('survives a reader that is not a function', () => {
    expect(readRateLimit(undefined)).toBeNull();
    expect(readRateLimit(null)).toBeNull();
  });
});

describe('parseResetTime', () => {
  it('reads epoch milliseconds', () => {
    expect(parseResetTime('1791158400000')).toBe('2026-10-05T00:00:00.000Z');
  });

  it('reads epoch seconds', () => {
    expect(parseResetTime('1791158400')).toBe('2026-10-05T00:00:00.000Z');
  });

  it('reads an HTTP-date', () => {
    expect(parseResetTime('Mon, 05 Oct 2026 00:00:00 GMT')).toBe('2026-10-05T00:00:00.000Z');
  });

  it('reads a duration against the supplied clock', () => {
    // Groq's reset headers use this shape. The units make it unambiguous, which is why it can be
    // read where a bare number cannot.
    const now = Date.parse('2026-10-05T12:00:00.000Z');
    expect(parseResetTime('7.66s', now)).toBe('2026-10-05T12:00:07.660Z');
    expect(parseResetTime('2m59.56s', now)).toBe('2026-10-05T12:02:59.560Z');
    expect(parseResetTime('1h2m3s', now)).toBe('2026-10-05T13:02:03.000Z');
    expect(parseResetTime('45s', now)).toBe('2026-10-05T12:00:45.000Z');
  });

  it('refuses an ambiguous small number instead of guessing', () => {
    // Several providers use this header for "seconds from now", so 3600 could equally mean
    // 1970-01-01T01:00Z. Guessing between the two would put a confidently wrong reset time on
    // screen, and an unreadable value is better reported as unknown.
    expect(parseResetTime('3600')).toBeNull();
    expect(parseResetTime('0')).toBeNull();
  });

  it('returns null for anything it cannot read', () => {
    expect(parseResetTime('')).toBeNull();
    expect(parseResetTime('   ')).toBeNull();
    expect(parseResetTime('soon')).toBeNull();
    expect(parseResetTime(undefined)).toBeNull();
    expect(parseResetTime(null)).toBeNull();
    expect(parseResetTime(1791158400000)).toBeNull();
  });
});
