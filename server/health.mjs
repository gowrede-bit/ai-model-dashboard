/**
 * The public health signal.
 *
 * `/healthz` answers one question an external monitor can act on: **is the site serving,
 * and is the data behind it recent enough to be worth serving?** A 200 with a stale index
 * is the failure mode a plain "is the port open" check cannot see — the process is healthy,
 * the page renders, and every number on it is a week old.
 *
 * This is deliberately separate from `/api/health`. That route is the local measurement
 * service: it reports which providers have keys and it refuses every non-loopback host
 * because it can spend the machine's credit. This one is public, read-only, and contains
 * no secrets — only build timestamps and a verdict.
 *
 * The age limit is 72 hours, not 24. The price chain runs once a day at 09:00 and the
 * status probe every six hours; a single missed run is weather, three missed days is a
 * broken machine. A limit tight enough to catch the first missed run would page on every
 * deploy window and every provider outage, and an alarm that cries wolf gets ignored.
 */

/** How old the generated indexes may be before the site is not healthy. */
export const MAX_DATA_AGE_HOURS = 72;

function ageHours(value, now) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const at = Date.parse(value);
  if (Number.isNaN(at)) return null;
  // A future timestamp is clock skew, not staleness. Clamp it to zero rather than
  // reporting a negative age that reads as "younger than now" in arithmetic but as
  // nonsense in the JSON.
  return Math.max(0, (now - at) / 3_600_000);
}

/**
 * Build the `/healthz` body.
 *
 * `statusIndex` is the object the server already loads (`cloud.statusIndex`);
 * `priceIndex` is the generated `priceIndexData.json`. Either may be missing on a
 * checkout that has not run the build, and that is a problem to report, not a crash.
 */
export function healthPayload({
  statusIndex = null,
  priceIndex = null,
  now = Date.now(),
  maxAgeHours = MAX_DATA_AGE_HOURS
} = {}) {
  const statusAt = statusIndex?.generatedAt ?? null;
  const priceAt = priceIndex?.generatedAt ?? null;
  const statusAge = ageHours(statusAt, now);
  const priceAge = ageHours(priceAt, now);
  const problems = [];

  if (statusAge === null) {
    problems.push('the status index has no readable generatedAt');
  } else if (statusAge > maxAgeHours) {
    problems.push(`the status index is ${statusAge.toFixed(1)} h old`);
  }

  if (priceAge === null) {
    problems.push('the price index has no readable generatedAt');
  } else if (priceAge > maxAgeHours) {
    problems.push(`the price index is ${priceAge.toFixed(1)} h old`);
  }

  return {
    ok: problems.length === 0,
    service: 'modelpulse',
    checkedAt: new Date(now).toISOString(),
    statusGeneratedAt: statusAt,
    priceGeneratedAt: priceAt,
    maxDataAgeHours: maxAgeHours,
    problems
  };
}
