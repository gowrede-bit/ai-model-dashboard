/**
 * Standalone server: the built app plus the local measurement service, on one origin.
 *
 * `npm run dev` gets the same API through Vite middleware, but that only helps while developing.
 * This is the entry point for actually *using* the dashboard: it serves `dist/` and the `/api/*`
 * routes together, so the page and the service share an origin and the browser needs no CORS
 * exception to talk to it.
 *
 * Binds to 127.0.0.1 by default. The measurement service spends API credit on request, so it must
 * not be reachable from the network unless someone asks for that deliberately with `HOST=0.0.0.0`
 * — which is what you do when this machine *is* the server for a published site.
 *
 * Note that raising the bind address does not widen the measurement API: `hostIsLocal` in
 * `api.mjs` still refuses every `/api/*` route whose `Host` is not loopback, so a remote visitor
 * gets the app and the account service and nothing else. The key vault stays on this machine.
 */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { handleApiRequest } from './api.mjs';
import { createCloudServices } from './cloud/index.mjs';
import { createDataApiRoutes } from './dataApi.mjs';
import { loadDotEnv } from './env.mjs';
import {
  canonicalPathname,
  compressBody,
  contentTypeFor,
  hostIsLocal,
  mergeVary,
  sendJson
} from './httpUtils.mjs';
import { buildSecurityHeaders } from './securityHeaders.mjs';
import { querySelectsAView } from './crawlerPolicy.mjs';
import { createErrorStore } from './errorLog.mjs';
import { createErrorRoutes } from './errorRoutes.mjs';
import { healthPayload } from './health.mjs';
import { handleLedgerPriceRequest } from './ledgerRoutes.mjs';
import { providersWithVaultKeys } from './keyVault.mjs';
import { handleProxyRequest } from './proxy/routes.mjs';
import { renderStatusPage } from './statusPage.mjs';
import { getNote, listNotes, publicNote, renderNotePage, renderNotesFeed, renderNotesPage } from './growthNotes.mjs';
import { buildInstrumentationReport } from './instrumentationReport.mjs';
import { renderStatusFeed } from './statusFeed.mjs';
import { providersWithEnvKeys } from './providerKeys.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST_DIR = join(ROOT, 'dist');

/**
 * The generated indexes, read **per request**, not once at startup.
 *
 * They are rewritten by the daily chain and the six-hourly status build. Reading them at
 * startup meant a long-lived process reported yesterday's figures on `/healthz` while the
 * pages it served were current — and the external watchdog uses exactly those timestamps,
 * so the false staleness was an outage waiting to happen. `/status` reads the index per
 * request too, so a provider added to the catalogue appears without a restart.
 */
async function readGeneratedJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
}

const readPriceIndex = () => readGeneratedJson(join(ROOT, 'src', 'data', 'priceIndexData.json'));
const readStatusIndex = () => readGeneratedJson(join(ROOT, 'server', 'data', 'status-index.json'));

/**
 * Read `.env` here, at module scope, and not inside `main()`.
 *
 * It used to happen in `main()`, which is later than it looks: `HOST` and `PORT` are read three
 * lines below, so `PORT=5180` in `.env` was silently ignored and the server bound 4173 anyway.
 * Module scope is the earliest point this file controls — the imported modules have already been
 * evaluated by then, which is why anything they need from the environment must be read where it
 * is used rather than captured at import (see `cloud/razorpay.mjs`).
 */
loadDotEnv(ROOT);

const HOST = (process.env.HOST ?? '127.0.0.1').trim() || '127.0.0.1';
const PORT = Number(process.env.PORT ?? 4173);

/**
 * Is the build being served a private (noindex) one?
 *
 * Read from the artefact rather than from a second environment variable, because the two would
 * drift the day someone rebuilds without restarting the server: `dist/index.html` is written by
 * `vite.config.ts` with the tag when `SITE_NOINDEX=true`, and the shell is what the browser and
 * the prerenderer both start from. Asking the file the server is actually serving is the only
 * answer that cannot disagree with it.
 *
 * It exists for the two pages this server generates itself — `/status` and its feed — which
 * bypass the shell and so would otherwise stay indexable in a launch where every other document
 * says `noindex,nofollow`.
 */
const PRIVATE_LAUNCH_BUILD = (() => {
  try {
    return readFileSync(join(DIST_DIR, 'index.html'), 'utf8').includes(
      'name="robots" content="noindex'
    );
  } catch {
    return false;
  }
})();

/**
 * The paths that are the app shell rather than a generated document.
 *
 * `/app` was the only one for a long time, so `/billing` — which `resolveSiteRoute` in
 * `src/services/routeResolution.ts` treats as the app, and which the dashboard links to — fell
 * through to the 404 document on the deployed server while working fine under Vite's dev
 * fallback. Measured 2026-10-24: `GET /billing` answered 404 with the "Page not found" title on a
 * production build. Both are listed here so the router and the server agree.
 */
const SPA_PATHS = new Set(['/app', '/billing']);



/**
 * Resolve a request path inside `dist`, refusing anything that escapes it.
 *
 * `normalize` collapses `..` before the prefix check, so `/../../etc/passwd` cannot walk out of
 * the served directory.
 */
function resolveStaticPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const safe = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  return join(DIST_DIR, safe);
}

/**
 * The cache lifetime for a file, by what it is.
 *
 * Two rules, and the distinction between them is the whole point:
 *
 * 1. **Hashed assets are immutable.** A file under `assets/` has a content hash in its name,
 *    so a changed file has a changed name and the old URL can never serve new content. It is
 *    therefore safe to tell the browser to keep it for a year. Without this header, every
 *    visit re-downloaded 700 kB — Lighthouse measured a 749 KiB saving on the landing page
 *    alone, and that was with a warm connection.
 *
 * 2. **Documents are never cached.** An HTML document is the one thing whose content changes
 *    without its URL changing, so it gets `no-cache`: the browser may store it, but it must
 *    revalidate before using it. A `sitemap.xml` or a `robots.txt` is the same case.
 *
 * The middle case is a file that is neither: a logo, a font, an icon. Those are content-
 * addressed too in this build, but they are served from a stable path, so they get a short
 * lifetime and a revalidation rather than a year.
 */
function cacheControlFor(filePath) {
  const relative = filePath.slice(DIST_DIR.length).replace(/\\/g, '/');
  if (relative.startsWith('/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (relative.endsWith('.html') || relative.endsWith('.xml') || relative.endsWith('.txt')) {
    return 'no-cache';
  }
  return 'public, max-age=3600, must-revalidate';
}

/**
 * Write a generated document, compressed when the reader can read it.
 *
 * The status page, the note pages and the notes feed are generated per request, so they are not
 * files and do not go through `sendFile` — but they are the same kind of text, and the feed and
 * the status page are two of the largest documents the site serves.
 */
async function sendDocument(res, body, type, req = null, headers = {}) {
  const bytes = Buffer.from(body);
  const compressed = await compressBody(bytes, type, req);
  const outHeaders = {
    'content-type': type,
    'cache-control': 'no-cache',
    ...(PRIVATE_LAUNCH_BUILD ? { 'x-robots-tag': 'noindex, nofollow' } : {}),
    ...headers
  };
  if (compressed) {
    outHeaders['content-encoding'] = 'gzip';
    outHeaders.vary = mergeVary(res, 'Accept-Encoding');
  }
  outHeaders['content-length'] = compressed ? compressed.length : bytes.length;
  res.writeHead(200, outHeaders);
  res.end(compressed ?? bytes);
}

/**
 * Write a generated HTML page, compressed when the reader can read it.
 *
 * The status page and the note pages are generated per request, so they are not files and do
 * not go through `sendFile` — but they are the same kind of text, and the status page is one of
 * the largest documents the site serves.
 */
async function sendHtml(res, html, req = null, headers = {}) {
  await sendDocument(res, html, 'text/html; charset=utf-8', req, headers);
}

async function sendFile(res, filePath, status = 200, req = null) {
  // The `Link` header the llms.txt convention recommends: it tells an agent that this
  // document is described by `/llms.txt`, and where to find the short version.
  //
  // It is on the documents rather than on every response, because it is about a document
  // and a stylesheet has no document to describe. There are no markdown editions of these
  // pages, so there is no `rel="alternate"` to advertise — and saying otherwise would point
  // an agent at a URL that does not exist.
  if (filePath.endsWith('.html')) {
    res.setHeader('link', '</llms.txt>; rel="describedby"');
  }
  const body = await readFile(filePath);
  const type = contentTypeFor(filePath.slice(DIST_DIR.length));

  const headers = {
    'content-type': type,
    'cache-control': cacheControlFor(filePath)
  };

  // The bytes are compressed when the reader can read them back and the type is text. The
  // `vary` header is not optional: a cache in front of the server must not hand a
  // compressed body to a reader that cannot read it.
  const compressed = await compressBody(body, type, req);
  if (compressed) {
    headers['content-encoding'] = 'gzip';
    headers.vary = mergeVary(res, 'Accept-Encoding');
  }
  headers['content-length'] = compressed ? compressed.length : body.length;

  res.writeHead(status, headers);
  res.end(compressed ?? body);
}

/**
 * The script hashes for the CSP, read once from the build.
 *
 * `dist/csp.json` is written by the prerenderer and holds the hash of **every** inline
 * script in the built document. It is read at startup rather than per request because a file
 * read on every request would be a needless cost, and because a missing file must not take
 * the server down — it only means the policy falls back to allowing inline scripts.
 *
 * ## Why all of them, and not just the first
 *
 * The list used to be read as `scriptHashes[0]`, which allowed exactly one inline script and
 * silently blocked every other one. With one inline script in the document — the
 * returning-visitor guard — that is invisible. The moment a second inline script appeared,
 * it would be blocked by a policy that looked correct, and the only symptom would be that
 * the second script quietly did nothing.
 *
 * That is the failure mode this whole project exists to avoid: a wrong result presented
 * exactly like a right one. So every hash in the list is allowed, and the list is hashed
 * into the policy rather than truncated to its first element.
 *
 * The fallback is logged rather than silent. A security header that quietly weakens itself
 * is the kind of thing nobody notices until it matters.
 */
let scriptHashes = [];
try {
  const csp = JSON.parse(await readFile(join(DIST_DIR, 'csp.json'), 'utf8'));
  const hashes = Array.isArray(csp?.scriptHashes) ? csp.scriptHashes : [];
  scriptHashes = hashes.filter((hash) => typeof hash === 'string' && hash.length > 0);
  if (scriptHashes.length === 0) {
    console.warn(
      '[modelpulse] dist/csp.json carries no script hash — the CSP will allow inline scripts.'
    );
  }
} catch {
  console.warn(
    '[modelpulse] dist/csp.json is missing (run `npm run build`) — the CSP will allow inline scripts.'
  );
}

/**
 * The site's own origin, for the canonical link on a generated page.
 *
 * The host the request arrived on, with the scheme the proxy says it used. The `Host` header
 * is the only authority the server has — and it is what the canonical tag has to match, or
 * the page tells a crawler it lives somewhere it does not.
 */
function siteOrigin(req) {
  const proto = requestIsSecure(req) ? 'https' : 'http';
  const host = req.headers.host;
  if (typeof host !== 'string' || host === '') return proto + '://localhost';
  return `${proto}://${host}`;
}

/**
 * Whether this request arrived over TLS.
 *
 * The server itself speaks plain HTTP and is normally behind a reverse proxy that terminates
 * TLS, so the `x-forwarded-proto` header is the only signal that a request was secure. It is
 * read from the header the proxy sets, and only the exact value `https` counts.
 */
function requestIsSecure(req) {
  const forwarded = req.headers['x-forwarded-proto'];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return typeof value === 'string' && value.trim().toLowerCase() === 'https';
}

/**
 * Send the security headers on a response.
 *
 * Applied to every response the server writes, not only the documents. A header that only
 * appears on HTML is a header that a `<script src>` response never carries, and the browser
 * applies the policy of the *document*, not of the resource — so the policy is set on the
 * document, and these are the headers that protect the transport around it.
 */
function applySecurityHeaders(req, res) {
  const headers = buildSecurityHeaders({
    https: requestIsSecure(req),
    scriptHashes
  });
  for (const [name, value] of Object.entries(headers)) {
    res.setHeader(name, value);
  }
}

async function serveStatic(req, res) {
  const requested = resolveStaticPath(req.url ?? '/');

  try {
    const info = await stat(requested);
    if (info.isFile()) {
      await sendFile(res, requested, 200, req);
      return;
    }
    // A prerendered page is a directory (`dist/models/<id>/`, `dist/privacy/`) whose
    // `index.html` is the document. A standard static host serves it at the directory
    // URL, and the build's crawlerable pages only matter if this one does too — falling
    // through to the SPA shell would hand every crawler an empty <div id="root">.
    if (info.isDirectory()) {
      try {
        await sendFile(res, join(requested, 'index.html'), 200, req);
        return;
      } catch {
        // No index in this directory — fall through to the 404 document below.
      }
    }
  } catch {
    // Not a file or directory — fall through to the 404 document below.
  }

  // `/app` and `/billing` are the only documents that need the SPA entry point. Every other
  // public path is a generated directory (`/models/x`, `/providers/x`, `/best/x`, a legal page) or
  // a real file. Unknown paths get the generated 404 document *and* a 404 status, rather than the
  // app shell with a 200 — the old fallback made every typo look indexable.
  const pathname = (req.url ?? '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (SPA_PATHS.has(pathname)) {
    try {
      await sendFile(res, join(DIST_DIR, 'index.html'), 200, req);
      return;
    } catch {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('dist/index.html is missing — run `npm run build` first.');
      return;
    }
  }

  try {
    res.setHeader('x-robots-tag', 'noindex, follow');
    await sendFile(res, join(DIST_DIR, '404.html'), 404, req);
    return;
  } catch {
    // An older build may not have the generated 404 document. Keep the status honest and the
    // response readable rather than serving the landing page as if the path existed.
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404 — page not found. Run `npm run build` to generate the styled 404 page.');
  }
}

async function main() {
  try {
    await stat(join(DIST_DIR, 'index.html'));
  } catch {
    console.error('[modelpulse] No build found in dist/. Run `npm run build` first.');
    process.exitCode = 1;
    return;
  }

  const cloud = await createCloudServices({
    rootDir: ROOT,
    env: process.env,
    noindex: PRIVATE_LAUNCH_BUILD
  });

  // The data API: programmatic access to price and status history with API keys.
  const handleDataApiRequest = createDataApiRoutes({ store: cloud.store, log: (message) => console.error(message) });

  // The error log. Self-hosted on purpose: the privacy page promises that nothing about the
  // reader leaves their machine, and handing JavaScript errors to a third-party service would
  // break that promise on exactly the pages that are already failing.
  const errorStore = createErrorStore({ rootDir: ROOT, log: (message) => console.error(message) });
  const errorRoutes = createErrorRoutes({ store: errorStore, log: (message) => console.error(message) });

  const server = createServer(async (req, res) => {
    // An opt-in request log.
    //
    // It exists because of a bug that only one browser showed: Safari never fetched the
    // assets at all, and the only way to see that was to watch the server's door. Chrome
    // rendered the same build perfectly, so the symptom — a page stuck on its boot frame —
    // had no explanation from the browser side either.
    //
    // `REQUEST_LOG=1` turns it on. It is off by default because a log line per request is
    // noise in a terminal that is also showing the app's startup output.
    if (process.env.REQUEST_LOG === '1') console.log('[req]', req.method, req.url);

    try {
      // The security headers go on before anything else, so a redirect, an error or a
      // document all carry them. A header applied only on the happy path is a header that
      // is missing exactly when something has already gone wrong.
      applySecurityHeaders(req, res);

      // One URL per page. The prerenderer writes directory indexes, and a crawler treats
      // `/models/x` and `/models/x/` as different URLs; the canonical form is the one without
      // the slash. Only GET/HEAD, so a malformed write cannot be silently redirected.
      if (req.method === 'GET' || req.method === 'HEAD') {
        const url = new URL(req.url ?? '/', 'http://localhost');
        // The app moved from `/?tab=…` to `/app?tab=…`. Old bookmarks and copied view URLs keep
        // working, and the landing page never has to render an app view and then undo it. Only the
        // three view keys redirect: a campaign URL such as `/?utm_source=…` is a landing address.
        const legacyRootView =
          url.pathname === '/' &&
          !url.searchParams.has('intro') &&
          ['tab', 'model', 'compare'].some((key) => url.searchParams.has(key));
        if (legacyRootView) {
          res.writeHead(301, { location: `/app${url.search}` });
          res.end();
          return;
        }
        const canonical = canonicalPathname(url.pathname);
        if (canonical) {
          res.writeHead(301, { location: `${canonical}${url.search}` });
          res.end();
          return;
        }
        // Query strings that select a **view** are not the canonical document, so they must not
        // be indexed separately — a crawler that finds one from a copied address or an external
        // link would otherwise index a duplicate of the page it came from.
        //
        // The landing's own control parameters (`?intro=1`, `?hold=1`) are the exception: they
        // adjust the landing rather than select a different document, so the landing with one of
        // them is still the landing, and it stays indexable. Getting this wrong would take the
        // root page out of the index for the sake of a parameter nobody searches for.
        if (
          url.search &&
          !/^\/(?:api|auth-api|assistant-api|community-api|error-api|proxy|v1)\//.test(url.pathname) &&
          querySelectsAView(url.searchParams)
        ) {
          res.setHeader('x-robots-tag', 'noindex, follow');
        }
        // `/app` is the dashboard and `/billing` is a signed-in page, not documents to rank. The
        // landing page at `/` owns the root's canonical; without this header a crawler that
        // reaches the app directly sees a second copy of the product with the landing's metadata.
        if (SPA_PATHS.has(url.pathname.replace(/\/+$/, ''))) {
          res.setHeader('x-robots-tag', 'noindex, follow');
        }

        // The public health signal. This is the route an EXTERNAL watchdog can reach:
        // `/api/health` is loopback-only by design, so a monitor outside this machine
        // cannot use it. The body carries no secrets — only the generated timestamps and
        // a verdict — and the status code is 503 when the data is missing or stale, so a
        // monitor does not have to parse prose to decide whether to alert.
        if (url.pathname === '/healthz' || url.pathname === '/healthz/') {
          const payload = healthPayload({
            statusIndex: await readStatusIndex(),
            priceIndex: await readPriceIndex()
          });
          await sendJson(
            res,
            payload.ok ? 200 : 503,
            payload,
            {
              'cache-control': 'no-store',
              ...(PRIVATE_LAUNCH_BUILD ? { 'x-robots-tag': 'noindex, nofollow' } : {})
            }
          );
          return;
        }

        // The status page. It is generated here rather than served as a file, because its
        // content is a measurement that changes every six hours — a prerendered copy would
        // be as stale as the last deploy, which is the opposite of what a status page is for.
        if (url.pathname === '/status' || url.pathname === '/status/') {
          const index = (await readStatusIndex()) ?? cloud.statusIndex;
          if (!index) {
            res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
            res.end('The status index has not been built. Run `npm run build:status-index`.');
            return;
          }
          const html = renderStatusPage({
            snapshots: cloud.snapshots,
            index,
            origin: siteOrigin(req),
            noindex: PRIVATE_LAUNCH_BUILD,
            // What this deployment can and cannot measure, published with the provider's own
            // words. A reader who finds a card with no number on it can see why here.
            instrumentation: buildInstrumentationReport({
              rtt: cloud.readRttHistory({ sinceMs: 0, limit: 500 }),
              inference: cloud.readInferenceHistory({ sinceMs: 0, limit: 200 }),
              outcomes: cloud.inferenceRecorder.outcomes()
            }),
            // What a developer feels, per provider, from the site's own real calls. Absent when
            // the deployment has made none, which leaves the section out rather than borrowing
            // the request time.
            callLatency: await cloud.readProviderCallLatency()
          });
          await sendHtml(res, html, req);
          return;
        }

        // The notes surface: where a GROW-01 publication lands on this site, and where a
        // withdrawal takes it away. Read-only from outside; the runtime writes the files.
        if (url.pathname === '/notes' || url.pathname === '/notes/') {
          const html = renderNotesPage({
            notes: listNotes(ROOT),
            origin: siteOrigin(req),
            noindex: PRIVATE_LAUNCH_BUILD
          });
          await sendHtml(res, html, req);
          return;
        }

        // One note on its own page. The runtime writes the note's canonical URL as
        // `<origin>/notes/<id>`, and the notes index links to it, so this route is what makes
        // that link resolve rather than 404.
        if (url.pathname.startsWith('/notes/') && !url.pathname.startsWith('/notes/rss')
            && !url.pathname.startsWith('/notes/feed')) {
          const id = decodeURIComponent(url.pathname.slice('/notes/'.length));
          const note = getNote(ROOT, id);
          if (note) {
            const html = renderNotePage({
              note,
              origin: siteOrigin(req),
              noindex: PRIVATE_LAUNCH_BUILD
            });
            await sendHtml(res, html, req);
            return;
          }
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('404 — no such note.');
          return;
        }

        if (url.pathname === '/notes/rss.xml' || url.pathname === '/notes/feed.xml') {
          const xml = renderNotesFeed({
            notes: listNotes(ROOT),
            origin: siteOrigin(req)
          });
          await sendDocument(res, xml, 'application/rss+xml; charset=utf-8', req);
          return;
        }

        if (url.pathname === '/growth-api/notes') {
          await sendJson(
            res,
            200,
            { ok: true, notes: listNotes(ROOT).map(publicNote) },
            { 'cache-control': 'no-cache' }
          );
          return;
        }

        if (url.pathname.startsWith('/growth-api/notes/')) {
          const id = decodeURIComponent(url.pathname.slice('/growth-api/notes/'.length));
          const note = getNote(ROOT, id);
          if (!note) {
            await sendJson(res, 404, { ok: false, reason: 'no such note' }, { 'cache-control': 'no-cache' });
            return;
          }
          await sendJson(
            res,
            200,
            { ok: true, note: publicNote(note) },
            { 'cache-control': 'no-cache' }
          );
          return;
        }

        // The status feed. Same history, different shape: one item per state change rather
        // than one bar per day. Generated here for the same reason the page is — a
        // prerendered copy would be a feed of the last deploy.
        if (url.pathname === '/status/rss.xml' || url.pathname === '/status/feed.xml') {
          const index = (await readStatusIndex()) ?? cloud.statusIndex;
          if (!index) {
            res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
            res.end('The status index has not been built. Run `npm run build:status-index`.');
            return;
          }
          const xml = renderStatusFeed({
            snapshots: cloud.snapshots,
            index,
            origin: siteOrigin(req)
          });
          await sendDocument(res, xml, 'application/rss+xml; charset=utf-8', req);
          return;
        }
      }

      // Data API: programmatic access with API keys, same origin as the account service.
      const handledDataApi = await handleDataApiRequest(req, res);
      if (handledDataApi) return;

      // Price history from the local ledger. Public data, so it answers on a published
      // hostname — unlike the measurement API under `/api/*`, which stays loopback-only
      // because it spends credit and holds keys.
      const handledLedger = await handleLedgerPriceRequest(req, res);
      if (handledLedger) return;

      // Stacks own `/s/*` and three `/auth-api/*` prefixes. They answer before the account router,
      // which returns 404 for anything under `/auth-api/` it does not know.
      const handledStacks = await cloud.handleStackRequest(req, res);
      if (handledStacks) return;

      // Saved playground runs: their public pages and their account API.
      const handledRuns = await cloud.handleRunRequest(req, res);
      if (handledRuns) return;

      // Open data. Public, CORS-open and independent of an account.
      const handledOpenData = await cloud.handleOpenDataRequest(req, res);
      if (handledOpenData) return;

      // Opt-in community samples and their aggregate.
      const handledCommunity = await cloud.handleCommunityRequest(req, res);
      if (handledCommunity) return;

      // The versioned public API and badges. They must answer before `/api/*`, whose guard
      // refuses every route on a published hostname.
      const handledPublicApi = await cloud.handlePublicApiRequest(req, res);
      if (handledPublicApi) return;
      const handledBadges = await cloud.handleBadgeRequest(req, res);
      if (handledBadges) return;
      const handledScorecards = await cloud.handleScorecardRequest(req, res);
      if (handledScorecards) return;
      const handledTools = await cloud.handleToolRequest(req, res);
      if (handledTools) return;

      // First-party analytics. Its own prefix so a missing event store cannot make an account
      // request fail, and so the privacy policy has one URL to name.
      const handledAnalytics = await cloud.handleAnalyticsRequest(req, res);
      if (handledAnalytics) return;

      // Accounts first: they are the one surface that must answer on a published hostname, and
      // `/auth-api/*` carries its own origin policy rather than inheriting the local-only guard.
      const handledAuth = await cloud.handleAuthRequest(req, res);
      if (handledAuth) return;

      // The assistant is published-host too, with its own prefix and its own guards.
      const handledAssistant = await cloud.handleAssistantRequest(req, res);
      if (handledAssistant) return;

      // Community decisions are public aggregates plus one append-only vote per
      // signed account or anonymous signed cookie.
      const handledCommunityDecision = await cloud.handleCommunityDecisionRequest(req, res);
      if (handledCommunityDecision) return;

      // Error reports. Their own prefix, because the measurement API under `/api/*` is
      // loopback-only and must stay that way — it spends the machine's API credit.
      const handledError = await errorRoutes.handleErrorRequest(req, res);
      if (handledError) return;

      // The fallback proxy: OpenAI-compatible in, Anthropic/Gemini/local out, with the
      // same loopback-only guards as the measurement API — it spends the machine's keys.
      const handledProxy = await handleProxyRequest(req, res);
      if (handledProxy) return;

      const handled = await handleApiRequest(req, res, {
        // The gateway round-trip history. The only `/api/*` route that answers a public host:
        // it reads measured facts, spends nothing and holds no key.
        readRttHistory: cloud.readRttHistory,
        // The measured generations, for the TTFT and Tokens/s charts. Read-only, like the one
        // above, and for the same reason.
        readInferenceHistory: cloud.readInferenceHistory,
        // The provider uptime history, so a reader can check the status page's bars against
        // the table they are drawn from.
        readStatusHistory: cloud.readStatusHistory,
        // The latest state of every gateway the server has probed, so a reader's browser can
        // use the site's own measurement instead of only what it can reach itself.
        readGatewayStates: cloud.readGatewayStates,
        inferenceOutcomes: () => cloud.inferenceRecorder.outcomes()
      });
      if (handled) return;

      /**
       * The fault-injection hook.
       *
       * The error path is the one nobody exercises: the document is generated, the server has
       * to return it with a 500 status, and an API caller has to get JSON rather than a page.
       * A regression in any of those is invisible until the day something breaks — which is
       * the worst possible time to find out that the error page is a blank screen.
       *
       * So the fault is injectable, and it is **off unless it is asked for**. The switch is
       * loopback-only, like every other route that can spend something or reveal something:
       * a public deployment cannot be told to start failing on demand.
       */
      if (hostIsLocal(req)) {
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
        if (pathname === '/__fail') {
          throw new Error('injected failure for the 500 path check');
        }
      }

      await serveStatic(req, res);
    } catch (err) {
      console.error('[modelpulse] Unhandled request error:', err);

      // An API caller wants JSON; a browser wants the page. The distinction is the
      // `Accept` header, and guessing wrong would show a reader a wall of JSON.
      const wantsJson =
        (req.headers.accept ?? '').includes('application/json') &&
        !(req.headers.accept ?? '').includes('text/html');

      if (wantsJson) {
        if (res.headersSent) {
          res.end();
          return;
        }
        await sendJson(res, 500, { ok: false, reason: 'Internal server error.' });
        return;
      }

      // The generated 500 document, with a real 500 status. A page that says "something
      // broke" and is served with a 200 would be a lie about the state of the server, and a
      // monitor would never see the failure.
      if (!res.headersSent) {
        try {
          await sendFile(res, join(DIST_DIR, '500.html'), 500, req);
          return;
        } catch {
          // An older build may not have the generated document. Keep the status honest and
          // the response readable rather than serving the landing page as if it worked.
          res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('500 — internal server error.');
          return;
        }
      }
      res.end();
    }
  });

  server.listen(PORT, HOST, () => {
    const envKeys = providersWithEnvKeys();
    const vaultKeys = providersWithVaultKeys();
    console.log(`\n  AI Model Pulse — app + measurement service + accounts`);
    console.log(`  ➜  http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/\n`);
    console.log(
      vaultKeys.length > 0
        ? `  ${vaultKeys.length} key(s) in the machine vault: ${vaultKeys.join(', ')}`
        : '  Machine vault is empty — keys you save in the app are stored here, so every browser on this machine has them.'
    );
    if (envKeys.length > 0) console.log(`  .env keys detected for: ${envKeys.join(', ')}`);

    console.log(`\n  Accounts`);
    console.log(`  ➜  ${cloud.store.countUsers()} account(s) in ${cloud.dbPath}`);
    console.log(`  ➜  code delivery: ${cloud.mailer.describe()}`);
    console.log(
      `  ➜  Google sign-in: ${
        cloud.google.configured ? 'on' : 'off — set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET'
      }`
    );
    console.log(
      `  ➜  GitHub sign-in: ${
        cloud.github.configured ? 'on' : 'off — set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET'
      }`
    );
    console.log(
      `  ➜  Microsoft sign-in: ${
        cloud.microsoft.configured
          ? `on (tenant: ${cloud.microsoft.tenant})`
          : 'off — set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET'
      }`
    );
    if (cloud.mailer.delivery === 'console') {
      console.log(
        '  ➜  no SMTP configured, so sign-in codes print here. Add SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS\n' +
          '     to .env to email them to real visitors instead.'
      );
    }
    if (HOST !== '127.0.0.1' && HOST !== 'localhost') {
      console.log(
        `\n  ⚠  Bound to ${HOST}: anyone who can reach this port can sign up. The measurement API and the\n` +
          `     key vault remain loopback-only.`
      );
    }

    // The assistant answers on the same host the accounts do, so it is reported beside them.
    if (cloud.assistant.config.configured) {
      const search = cloud.assistant.web.describe();
      console.log(
        `\n  Assistant\n` +
          `  ➜  ${cloud.assistant.config.provider} / ${cloud.assistant.config.model} (override with ASSISTANT_MODEL)\n` +
          `  ➜  web search: ${search.provider}${search.keyless ? ' (keyless)' : ''}`
      );
    } else {
      console.log(
        '\n  Assistant\n' +
          '  ➜  off — no provider key found. Add one (OpenRouter, OpenAI or Anthropic) and it switches on.'
      );
    }
    console.log('');
  });

  /**
   * Take one last backup before going down.
   *
   * `SIGINT` is what Ctrl-C sends, which is how this server will actually be stopped most days;
   * without this the newest backup could be six hours stale.
   */
  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n  ${signal} — saving a final backup…`);
    await cloud.runBackup().catch(() => {});
    server.close(() => {
      cloud.close();
      process.exit(0);
    });
    // Do not hang forever on a stuck connection.
    setTimeout(() => {
      cloud.close();
      process.exit(0);
    }, 3000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main();
