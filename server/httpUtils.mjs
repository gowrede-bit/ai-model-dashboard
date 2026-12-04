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
import { gzip as gzipCallback } from 'node:zlib';
import { promisify } from 'node:util';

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

/**
 * The content types worth compressing.
 *
 * A built asset is text — JavaScript, CSS, HTML, JSON, XML, SVG — and text compresses by an
 * order of magnitude. The bundle the reader downloads before the app is usable is over two
 * megabytes of it, and it grows with the catalogue, so an uncompressed response turns every
 * new model into a slower first load. Compressing is what makes that growth affordable.
 */
export const COMPRESSIBLE_TYPES = new Set([
  'application/atom+xml',
  'application/json',
  'application/ld+json',
  'application/rss+xml',
  'application/xml',
  'application/javascript',
  'image/svg+xml',
  'text/css',
  'text/html',
  'text/javascript',
  'text/plain',
  'text/xml'
]);

/** Below this size, compressing costs more than it saves. */
export const COMPRESSION_MIN_BYTES = 1024;

/**
 * Does the reader's request accept gzip?
 *
 * `gzip` is checked by name rather than by a quality table because the encoding is applied
 * to bytes the server already holds; the only decision that matters is whether the reader
 * can read what comes back.
 */
export function acceptsGzip(req) {
  const header = req?.headers?.['accept-encoding'];
  if (typeof header !== 'string' || header.length === 0) return false;
  return header
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .some((part) => part === 'gzip' || part.startsWith('gzip;'));
}

/** gzip, as a promise. `node:zlib` is in the standard library, so this costs no dependency. */
export const gzipAsync = promisify(gzipCallback);

/**
 * The compressed body, or null when the bytes should be sent as they are.
 *
 * Null means "not compressed", and it is returned rather than the original bytes so the
 * caller cannot accidentally send a body whose length does not match its header.
 */
export async function compressBody(body, type, req) {
  const base = String(type ?? '').split(';')[0].trim();
  if (!COMPRESSIBLE_TYPES.has(base)) return null;
  if (body.length < COMPRESSION_MIN_BYTES) return null;
  if (!acceptsGzip(req)) return null;
  return gzipAsync(body);
}

/**
 * The `vary` value for a response, with one more reason added.
 *
 * A response can vary for more than one reason — the CORS routes vary on `Origin`, and a
 * compressed response varies on `Accept-Encoding` — and `writeHead` **replaces** a header set
 * earlier with `setHeader` rather than merging it. So the two are joined here, or the
 * compression silently drops the `Origin` from the `vary` of a CORS route, and a cache in
 * front of the server is then free to hand one origin's answer to another.
 */
export function mergeVary(res, value, existingHeader) {
  const wanted = String(value ?? '').trim();
  const parts = [];
  const current =
    existingHeader ?? (typeof res?.getHeader === 'function' ? res.getHeader('vary') : undefined);
  const existing = Array.isArray(current) ? current.join(', ') : current;
  if (typeof existing === 'string') {
    for (const part of existing.split(',')) {
      const trimmed = part.trim();
      if (trimmed) parts.push(trimmed);
    }
  }
  if (wanted && !parts.some((part) => part.toLowerCase() === wanted.toLowerCase())) {
    parts.push(wanted);
  }
  return parts.join(', ');
}

/**
 * Write a JSON response, with the length set so keep-alive connections behave.
 *
 * The body is compressed when the reader can read it back, because the JSON routes answer
 * with the site's own measurements — the history, the price index, the status — and those are
 * the largest things the page asks for.
 */
export async function sendJson(res, status, payload, headers = {}) {
  const body = Buffer.from(JSON.stringify(payload));
  const compressed = await compressBody(body, 'application/json', res.req);
  const outHeaders = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers
  };
  if (compressed) {
    outHeaders['content-encoding'] = 'gzip';
    outHeaders.vary = mergeVary(res, 'Accept-Encoding', headers.vary);
    outHeaders['content-length'] = compressed.length;
    res.writeHead(status, outHeaders);
    res.end(compressed);
    return;
  }
  outHeaders['content-length'] = body.length;
  res.writeHead(status, outHeaders);
  res.end(body);
}

/** The content types the build's files carry. */
export const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
};

/**
 * The content type of one served file, from its path inside the build.
 *
 * The extension decides it, with one exception: the feeds under `/rss/` are RSS, not generic
 * XML, and a feed served as `application/octet-stream` is a feed a reader has to download
 * rather than one a browser reads. The sitemap is plain XML and stays that way.
 */
export function contentTypeFor(relativePath) {
  const relative = String(relativePath ?? '').replace(/\\/g, '/');
  if (relative.startsWith('/rss/') && relative.endsWith('.xml')) {
    return 'application/rss+xml; charset=utf-8';
  }
  const extension = relative.slice(relative.lastIndexOf('.')).toLowerCase();
  return MIME_TYPES[extension] ?? 'application/octet-stream';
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
