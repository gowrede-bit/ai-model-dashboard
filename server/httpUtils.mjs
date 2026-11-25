/**
 * HTTP primitives shared by every route surface on this server.
 *
 * Extracted from `api.mjs` so the `/v1/*` proxy cannot drift from `/api/*` about the one thing
 * both must never get wrong: **a published copy of this application answers nothing that spends
 * API credit or reads the key vault**. Two guards make that true, and both live here once:
 *
 *  1. `hostIsLocal` — was the request *addressed to* this machine? `Host` is the one header a
 *     caller cannot omit, so it is the check that survives a same-origin GET (which carries no
 *     `Origin` at all) and a request through a proxy that forwards everything else.
 *  2. `originIsLocal` — did a *local page* send this? Covers the cross-origin POST cases, and
 *     is why no CORS header is ever sent: a preflight from another origin fails before the
 *     request exists.
 *
 * The helpers themselves are plain functions with no imports, so any module that needs to guard
 * a route can use them without dragging the whole service along.
 */

/** Generous enough for a full sweep payload or a long conversation, too small to exhaust memory. */
export const MAX_BODY_BYTES = 512 * 1024;

/**
 * The canonical spelling of a page path, or null when no redirect is needed.
 *
 * Directory URLs and file URLs are the same page to a reader and two pages to a crawler. The
 * generated site writes `dist/models/x/index.html` but publishes `/models/x`; this turns the
 * slash spelling into a 301 so both link equity and analytics land in one place. API and asset
 * prefixes are excluded because their trailing-slash behaviour is not ours to canonicalise.
 */
export function canonicalPathname(pathname) {
  if (typeof pathname !== 'string' || pathname === '/' || !pathname.endsWith('/')) return null;
  if (/^\/(?:api|auth-api|assistant-api|community-api|error-api|proxy|v1|assets)\//.test(pathname)) return null;
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? null : trimmed;
}

/** Write a JSON response, with the length set so keep-alive connections behave. */
export function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
    ...headers
  });
  res.end(body);
}

/** Read and parse a JSON request body, throwing on oversized or malformed input. */
export async function readJsonBody(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('Request body too large.');
    chunks.push(chunk);
  }

  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8');
  return text.trim() === '' ? {} : JSON.parse(text);
}

/** A same-origin or absent Origin is fine; anything else is a page we did not invite. */
export function originIsLocal(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname === '::1';
  } catch {
    return false;
  }
}

/** The loopback names a request may be addressed to. */
export const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1']);

/**
 * Was this request addressed to this machine?
 *
 * See the module comment — this is the guard that keeps credit-spending routes off any
 * published hostname, checked on *every* guarded route rather than the ones someone remembered.
 */
export function hostIsLocal(req) {
  const host = req.headers.host;
  if (typeof host !== 'string' || host === '') return false;

  try {
    // Bracket-stripped, because `new URL` reports IPv6 hosts as `[::1]`.
    const hostname = new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, '');
    return LOOPBACK_HOSTNAMES.has(hostname);
  } catch {
    return false;
  }
}
