import type { KeyRateLimit } from '../types/model';

/**
 * The client side of the caller's key's rate-limit headroom.
 *
 * Two jobs, both of which have to happen before a reading is rendered: reject a reading that did
 * not arrive intact, and turn a reset timestamp into something readable. Kept in one module so the
 * measurement-service client and the persistence layer cannot disagree about what a valid reading
 * is — the same reason `normaliseProbe` is shared between the batched and streamed sweep paths.
 */

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Validate a reading that arrived from outside this module.
 *
 * Used at both boundaries — the measurement service's JSON response and `localStorage` — because
 * neither is trustworthy: one is a network payload, the other can hold data written by an older
 * version of the app.
 *
 * A malformed reading is **dropped, never repaired**. Coercing a missing `remaining` to 0 would
 * render "0 of 50 left" for a provider that simply sent no headers, which is the opposite of the
 * truth, and the whole point of this reading is that it can be trusted about a scarce resource.
 */
export function parseKeyRateLimit(raw: unknown): KeyRateLimit | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const source = raw as Record<string, unknown>;
  if (!isFiniteNumber(source.limit) || !isFiniteNumber(source.remaining)) return undefined;

  return {
    limit: source.limit,
    remaining: source.remaining,
    // Only when it is one of the two values the reader can actually produce. Anything else is
    // dropped rather than shown, because a wrong scope would mislabel what the number counts.
    scope: source.scope === 'requests' || source.scope === 'tokens' ? source.scope : undefined,
    // Null is a real answer: no reset header, or one that cannot be read unambiguously. It maps to
    // null rather than to a fabricated timestamp, so the UI can say "reset unknown" honestly.
    resetAt: typeof source.resetAt === 'string' ? source.resetAt : null
  };
}

/**
 * "in 4h 12m", or null when there is no usable reset time.
 *
 * The window boundary is the provider's, so this is only ever a countdown against the clock the
 * reader already has. A time already in the past means the window has rolled over since the
 * reading was taken, which is reported as such rather than as a negative duration.
 */
export function formatResetAt(resetAt: string | null, now: Date): string | null {
  if (resetAt === null) return null;

  const at = Date.parse(resetAt);
  if (!Number.isFinite(at)) return null;

  const deltaMs = at - now.getTime();
  if (deltaMs <= 0) return 'window reset';

  const minutes = Math.round(deltaMs / 60_000);
  if (minutes < 60) return `in ${Math.max(1, minutes)}m`;

  const hours = Math.floor(minutes / 60);
  const spareMinutes = minutes % 60;
  if (hours < 24) return spareMinutes === 0 ? `in ${hours}h` : `in ${hours}h ${spareMinutes}m`;

  const days = Math.floor(hours / 24);
  const spareHours = hours % 24;
  return spareHours === 0 ? `in ${days}d` : `in ${days}d ${spareHours}h`;
}
