/**
 * Read a provider's rate-limit headroom off a real response.
 *
 * WHY THIS IS SERVER-SIDE. These figures are response **headers**, and a browser can only read a
 * header the provider exposes through `Access-Control-Expose-Headers`. Most do not. So the same
 * CORS wall that stops the browser reading an inference response also stops it reading the quota,
 * which is why this is captured where the inference call already happens — in Node.
 *
 * WHAT THE NUMBER MEANS. This is the headroom of **the key that made the call**, not a property of
 * the model. Two users with different keys get different numbers for the same model, and one key
 * can have headroom on one model and none on another when the provider meters per model. It is
 * therefore reported as the caller's own key's reading and must never be shown as a catalogue
 * fact — the catalogue cannot know it, and a vendor spec sheet is a different claim entirely.
 *
 * WHAT ABSENCE MEANS. Most providers send no rate-limit headers at all. Returning `null` is the
 * honest answer there, following the rule the rest of the app keeps: a figure is measured or
 * explicitly unknown, never defaulted. In particular, absence must never be rendered as
 * "unlimited".
 */

/**
 * Header families seen in the wild, most specific first.
 *
 * The names are NOT uniform. OpenRouter sends `x-ratelimit-limit`; Groq sends
 * `x-ratelimit-limit-requests` and `x-ratelimit-limit-tokens`, with a suffix naming what is being
 * counted. An exact-name lookup silently finds nothing on Groq — which is exactly what happened:
 * a Groq 429 rendered no reading at all while the headers were sitting right there in the response.
 *
 * `-requests` is preferred over `-tokens` because the request budget is what a person actually
 * runs out of when measuring models; the token budget is usually far larger.
 *
 * `scope` is recorded only where the header name states it. An unsuffixed `x-ratelimit-limit`
 * says nothing about whether it counts requests or tokens, so it gets no scope rather than a
 * guessed one.
 */
const FAMILIES = [
  { limit: 'x-ratelimit-limit-requests', remaining: 'x-ratelimit-remaining-requests',
    reset: 'x-ratelimit-reset-requests', scope: 'requests' },
  { limit: 'x-ratelimit-limit', remaining: 'x-ratelimit-remaining',
    reset: 'x-ratelimit-reset', scope: null },
  { limit: 'ratelimit-limit', remaining: 'ratelimit-remaining',
    reset: 'ratelimit-reset', scope: null },
  { limit: 'x-ratelimit-limit-tokens', remaining: 'x-ratelimit-remaining-tokens',
    reset: 'x-ratelimit-reset-tokens', scope: 'tokens' }
];

function firstHeader(getHeader, name) {
  const value = getHeader(name);
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/** A non-negative whole number, or null. "50.0" and "50 requests" are not whole numbers. */
function wholeNumber(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  return Number.isSafeInteger(value) ? value : null;
}

/**
 * A duration such as Groq's `2m59.56s`, `7.66s` or `1h2m3s`, in milliseconds, or null.
 *
 * The units make this unambiguous, which is why it can be read where a bare number cannot: `3600`
 * could be an epoch or a countdown, but `3600s` can only be a countdown. Groq's reset headers use
 * this shape, so without it its readings carry no reset time at all.
 */
const DURATION_RE = /^(?:(\d+(?:\.\d+)?)h)?(?:(\d+(?:\.\d+)?)m)?(?:(\d+(?:\.\d+)?)s)?$/;

function parseDurationMs(text) {
  const match = DURATION_RE.exec(text);
  if (!match) return null;
  if (match[1] === undefined && match[2] === undefined && match[3] === undefined) return null;
  const hours = match[1] === undefined ? 0 : Number(match[1]);
  const minutes = match[2] === undefined ? 0 : Number(match[2]);
  const seconds = match[3] === undefined ? 0 : Number(match[3]);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000;
}

/**
 * Epoch seconds, epoch milliseconds, a duration, or an HTTP-date — or null when unreadable.
 *
 * A bare number below 1e9 is deliberately NOT treated as an epoch. Several providers use this
 * header for "seconds from now", so `3600` would be read as 1970-01-01T01:00Z and put a
 * confidently wrong reset time on screen. Guessing between the two readings is worse than
 * admitting the value is ambiguous, so an ambiguous value is reported as unknown. A value with
 * explicit units (`3600s`) has no such ambiguity and is resolved against `now`.
 */
export function parseResetTime(raw, now = Date.now()) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (text === '') return null;

  if (/^\d+(\.\d+)?$/.test(text)) {
    const value = Number(text);
    // 1e12 ms and 1e9 s both land in 2001. Below that it is not a plausible epoch, it is a
    // duration, and a bare duration cannot be resolved to a wall-clock time without inventing a
    // "now" — which the caller's clock would then supply silently.
    const ms = value >= 1e12 ? value : value >= 1e9 ? value * 1000 : null;
    if (ms === null) return null;
    const date = new Date(ms);
    return Number.isFinite(date.getTime()) ? date.toISOString() : null;
  }

  const durationMs = parseDurationMs(text);
  if (durationMs !== null) return new Date(now + durationMs).toISOString();

  const parsed = Date.parse(text);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

/**
 * Read one rate-limit reading, or null when the provider published nothing usable.
 *
 * Carries no timestamp of its own: it is only ever attached to the sample of the call that
 * produced it, and that sample already records when the call happened. A second timestamp could
 * only ever disagree with the first.
 *
 * @param {(name: string) => string | null} getHeader  a `Headers.get`-shaped reader
 * @param {number} [now]  epoch ms the response arrived, for resolving duration resets
 * @returns {{limit: number, remaining: number, scope?: string, resetAt: string|null}|null}
 */
export function readRateLimit(getHeader, now = Date.now()) {
  if (typeof getHeader !== 'function') return null;

  for (const family of FAMILIES) {
    const limit = wholeNumber(firstHeader(getHeader, family.limit));
    const remaining = wholeNumber(firstHeader(getHeader, family.remaining));

    // Both are required. A remaining without a limit cannot be read as a fraction of anything, and
    // a limit without a remaining says nothing about what is left. Reporting half a reading would
    // invite a percentage to be computed from a number that was never sent — so an incomplete
    // family is skipped rather than half-reported, and the next family gets its turn.
    if (limit === null || remaining === null) continue;

    const reading = {
      limit,
      remaining,
      resetAt: parseResetTime(firstHeader(getHeader, family.reset), now)
    };
    // Only where the header name states it. An unsuffixed limit says nothing about what it counts.
    if (family.scope) reading.scope = family.scope;
    return reading;
  }

  return null;
}
