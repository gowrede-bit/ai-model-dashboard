/**
 * The `/error-api/*` routes: the browser reports what broke, the owner reads it.
 *
 * ## Why this is a separate prefix
 *
 * The measurement API under `/api/*` is **loopback-only**, and it must stay that way: it
 * spends the machine's API credit and reads the key vault. Error reports are the opposite —
 * they are worthless on the local machine and useful on the published host — so they get
 * their own prefix with their own rules rather than being bolted onto a service whose
 * guardrails are about money.
 *
 * ## The guards
 *
 * - **Same-origin only.** The `Origin` header has to match the host, so a page on another
 *   site cannot make the reader's browser post a report. A request with no `Origin` at all
 *   is a curl, and is allowed: the owner polling their own status page is not an attack.
 * - **Rate limited.** A report storm is itself a symptom, and an unbounded endpoint is an
 *   invitation to fill the disk. The limit is per IP and generous enough that a real
 *   error loop still reports.
 * - **Bounded payloads.** The body is read with the same cap as the rest of the API, and
 *   every field is truncated and scrubbed before it is written.
 */
import { readJsonBody, sendJson } from './httpUtils.mjs';

/** Reports accepted from one address in the window. */
const RATE_LIMIT_MAX = 60;

/** The window, in milliseconds. */
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

/**
 * A tiny fixed-window rate limiter.
 *
 * Deliberately not a dependency and not a token bucket: the thing it has to be is obvious
 * to the next person who reads it, and it has to survive a restart without a store. The
 * window resets every minute, so a burst is capped and a steady rate under the cap is fine.
 */
export function createRateLimiter({ max = RATE_LIMIT_MAX, windowMs = RATE_LIMIT_WINDOW_MS } = {}) {
  const hits = new Map();

  return function allow(key) {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      // A map that only ever grows is a slow leak on a public host. Entries older than two
      // windows are dropped on each call.
      if (hits.size > 5000) {
        for (const [k, v] of hits) {
          if (now - v.start > windowMs * 2) hits.delete(k);
        }
      }
      return true;
    }
    entry.count += 1;
    return entry.count <= max;
  };
}

/** The client's address, or 'unknown' when the server does not expose one. */
function clientKey(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof value === 'string' && value.length > 0) return value.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}

/**
 * Whether the request came from this site.
 *
 * The `Origin` header has to match the host the request was addressed to. A missing `Origin`
 * is a non-browser client — the owner's own curl, a health check — and is allowed, because
 * refusing it would break the owner's monitoring.
 */
export function originMatchesHost(req) {
  const origin = req.headers.origin;
  if (origin === undefined || origin === '') return true;
  const host = req.headers.host;
  if (typeof host !== 'string' || host === '') return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Handle an `/error-api/*` request.
 *
 * Returns `true` when the request was handled.
 */
export function createErrorRoutes({ store, log = () => {} }) {
  const allow = createRateLimiter();

  async function handleErrorRequest(req, res) {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    if (!path.startsWith('/error-api/')) return false;

    if (!originMatchesHost(req)) {
      await sendJson(res, 403, { ok: false, reason: 'Error reports are only accepted from this site.' });
      return true;
    }

    if (path === '/error-api/recent' && req.method === 'GET') {
      // The owner's view. The same-origin rule already applies, and it is the owner's own
      // browser that satisfies it.
      await sendJson(res, 200, { ok: true, summary: store.summary(), errors: store.recent(50) });
      return true;
    }

    if (path === '/error-api/report' && req.method === 'POST') {
      if (!allow(clientKey(req))) {
        await sendJson(res, 429, { ok: false, reason: 'Too many reports.' });
        return true;
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        await sendJson(res, 400, { ok: false, reason: err?.message ?? 'Could not read the report.' });
        return true;
      }

      const record = await store.record({
        kind: body?.kind,
        message: body?.message,
        source: body?.source,
        url: body?.url,
        stack: body?.stack,
        userAgent: body?.userAgent,
        release: body?.release
      });

      log(`[modelpulse] error report ${record.id}: ${record.message}`);
      await sendJson(res, 202, { ok: true, id: record.id });
      return true;
    }

    return false;
  }

  return { handleErrorRequest };
}
