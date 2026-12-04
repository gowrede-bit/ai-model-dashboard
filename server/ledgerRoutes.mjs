/**
 * Price-history routes — the ledger, over HTTP.
 *
 * ## Why this is its own module and not part of `/api/*`
 *
 * Every route under `/api/*` is loopback-only (`hostIsLocal` in `api.mjs`), because that
 * namespace spends the machine's API credit and holds the key vault. Price history is the
 * opposite: it is public data the site exists to publish, so these routes answer on the
 * published domain. They are wired in `index.mjs` next to the account and assistant
 * services, and never behind the local-only guard.
 *
 * ## What it returns, and what it refuses to return
 *
 * A series of dated readings — one per day, each naming the catalogue it was read from —
 * plus the movements the ledger recorded between them. No interpolation: a day with no
 * reading is absent from the array, and the response reports how many days inside the
 * span were unobserved, so a caller can see the holes instead of drawing a line through
 * them.
 *
 * ## No secrets, no writes
 *
 * The database is opened read-only by `ledgerPrice.mjs`, so the worst a request can do is
 * read slowly. There is no key here: the numbers are already published on the site.
 */
import { sendJson } from './httpUtils.mjs';
import {
  LEDGER_DB,
  coverage,
  ledgerConfigured,
  queryHistory,
} from './ledgerPrice.mjs';

const SERVICE_NAME = 'modelpulse-price-history';
const SERVICE_VERSION = 1;

/** Bounded so a hostile request cannot walk the entire ledger one model at a time. */
const MAX_PER_MINUTE = 120;
const WINDOW_MS = 60_000;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const seen = hits.get(ip) ?? [];
  const live = seen.filter((t) => now - t < WINDOW_MS);
  live.push(now);
  hits.set(ip, live);
  return live.length > MAX_PER_MINUTE;
}

/**
 * `true` when a request was handled.
 *
 * A request is handled (not passed to the next route) for every `/api/price-history...`
 * path, so a malformed one still gets a JSON explanation rather than falling through to
 * the SPA and rendering a chart that reads as broken.
 */
export async function handleLedgerPriceRequest(req, res) {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  const path = url.pathname;
  if (!path.startsWith('/api/price-history')) return false;

  const ip = req.socket?.remoteAddress ?? 'unknown';
  if (rateLimited(ip)) {
    await sendJson(res, 429, { ok: false, reason: 'rate_limited' });
    return true;
  }

  if (!ledgerConfigured()) {
    // The honest answer: the price ledger is a sibling project's database, and it is not
    // present on this machine. Nothing is fabricated to fill the gap.
    await sendJson(res, 503, {
      ok: false,
      reason: 'ledger_unavailable',
      detail: `no ledger database at ${LEDGER_DB}`,
      howToFix: 'set LEDGER_DB to the price_history.db produced by the assistant repo',
    });
    return true;
  }

  if (path === '/api/price-history' && req.method === 'GET') {
    const cov = coverage();
    if (!cov.ok) {
      await sendJson(res, 503, { ok: false, reason: cov.reason });
      return true;
    }
    await sendJson(res, 200, {
      ok: true,
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      ...cov,
      // Said plainly, because a reader comparing this to the registry snapshot deserves
      // to know which one is deep and which is a level.
      depth: 'dated readings from LiteLLM, models.dev, OpenRouter and the Internet Archive',
      provenance: 'third-party catalogues — not the publishers\' own listings',
    });
    return true;
  }

  const match = /^\/api\/price-history\/([^/]+)\/?$/.exec(path);
  if (match && req.method === 'GET') {
    const id = decodeURIComponent(match[1]);
    const days = Number(url.searchParams.get('days') ?? '');
    const result = queryHistory(id, Number.isFinite(days) && days > 0 ? { days } : {});
    if (!result.ok) {
      // 404 rather than an empty 200: "we have no history for that model" and "this model
      // has history and here is an empty array" are different facts.
      const status = result.reason === 'ledger_unavailable' ? 503 : 404;
      await sendJson(res, status, { ok: false, reason: result.reason, id });
      return true;
    }
    // The series itself is large and never cached by a proxy, so it says so.
    await sendJson(res, 200, {
      ok: true,
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      ...result,
      provenance: 'third-party catalogues — not the publishers\' own listings',
      gaps: result.gaps,
      note: 'one point per day; a day absent from `series` was never observed',
    });
    return true;
  }

  await sendJson(res, 404, {
    ok: false,
    reason: 'unknown_endpoint',
    endpoints: ['GET /api/price-history', 'GET /api/price-history/<catalogue-id>?days=N'],
  });
  return true;
}
