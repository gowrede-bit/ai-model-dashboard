/**
 * First-party, cookieless analytics.
 *
 * The privacy page promises no third-party script and no cookie, so this is the whole system:
 * a browser-generated random session id (kept in `sessionStorage`, gone when the tab closes), an
 * allowlisted event name, and a few primitive properties. No IP is stored, no request header is
 * copied into a row, and no identifier survives a new tab. Do Not Track is honoured by dropping
 * the event before it is written.
 *
 * The point is to answer "which surfaces are used" without building a profile of a reader. An
 * event that cannot answer a product question does not belong in the allowlist.
 */
import { randomBytes } from 'node:crypto';

const MAX_BODY_BYTES = 4 * 1024;
const RETENTION_DAYS = 120;
const MAX_PROPS = 8;

export const ANALYTICS_EVENTS = new Set([
  'page_view',
  'tab_view',
  'model_view',
  'provider_view',
  'compare_view',
  'search',
  'filter_apply',
  'model_measure',
  'run_saved',
  'fallback_copy',
  'alert_subscribed',
  'stack_created',
  'stack_updated',
  'stack_published',
  'stack_exported',
  'alert_channel_added',
  'alert_channel_tested',
  'trial_started',
  'checkout_started',
  'checkout_completed',
  'cli_check',
  'mcp_call'
]);

export function createAnalyticsSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      session_id TEXT,
      day        TEXT NOT NULL,
      props      TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_day ON analytics_events(day);
    CREATE INDEX IF NOT EXISTS idx_analytics_name ON analytics_events(name, day);
  `);
}

function cleanSession(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return /^[A-Za-z0-9_-]{8,64}$/.test(trimmed) ? trimmed : null;
}

function cleanProps(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out = {};
  let count = 0;
  for (const [key, raw] of Object.entries(value)) {
    if (count >= MAX_PROPS) break;
    if (!/^[a-z][a-z0-9_]{0,39}$/i.test(key)) continue;
    if (typeof raw === 'string') {
      out[key] = raw.slice(0, 120);
    } else if (typeof raw === 'number' && Number.isFinite(raw)) {
      out[key] = raw;
    } else if (typeof raw === 'boolean') {
      out[key] = raw;
    } else {
      continue;
    }
    count += 1;
  }
  return out;
}

export function createAnalyticsStore(db, { now = () => Date.now() } = {}) {
  createAnalyticsSchema(db);

  function record({ name, sessionId = null, props = {} } = {}) {
    if (!ANALYTICS_EVENTS.has(name)) return false;
    const at = new Date(now());
    db.prepare(
      'INSERT INTO analytics_events (id, name, session_id, day, props, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      `ev_${randomBytes(9).toString('base64url')}`,
      name,
      cleanSession(sessionId),
      at.toISOString().slice(0, 10),
      JSON.stringify(cleanProps(props)),
      at.toISOString()
    );
    return true;
  }

  function prune() {
    const cutoff = new Date(now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
    db.prepare('DELETE FROM analytics_events WHERE created_at < ?').run(cutoff);
  }

  /** Aggregate counts only. There is no per-session read path by design. */
  function summary({ days = 30 } = {}) {
    const since = new Date(now() - Math.max(1, Math.min(365, days)) * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return db
      .prepare(
        'SELECT name, day, COUNT(*) AS n FROM analytics_events WHERE day >= ? GROUP BY name, day ORDER BY day ASC, name ASC'
      )
      .all(since);
  }

  return { record, prune, summary };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('too large');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text.trim() === '' ? {} : JSON.parse(text);
}

/** Per-address burst limit. Nothing about the address is stored. */
function burstLimiter({ limit = 60, windowMs = 60_000, now = () => Date.now() } = {}) {
  const hits = new Map();
  return function allowed(key) {
    const at = now();
    const recent = (hits.get(key) ?? []).filter((time) => at - time < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(at);
    hits.set(key, recent);
    return true;
  };
}

export function createAnalyticsRoutes({ store, log = console.error } = {}) {
  const allowed = burstLimiter({});

  return async function handleAnalyticsRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (!url.pathname.startsWith('/events-api/')) return false;

    const origin = req.headers.origin;
    if (origin) {
      try {
        const parsed = new URL(origin);
        const host = req.headers.host ?? '';
        if (parsed.host !== host) {
          sendJson(res, 403, { ok: false, code: 'origin_not_allowed' });
          return true;
        }
      } catch {
        sendJson(res, 403, { ok: false, code: 'origin_not_allowed' });
        return true;
      }
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'cache-control': 'no-store' });
      res.end();
      return true;
    }
    if (url.pathname === '/events-api/health') {
      sendJson(res, 200, { ok: true, service: 'modelpulse-events' });
      return true;
    }
    if (req.method !== 'POST' || url.pathname !== '/events-api/event') {
      sendJson(res, 404, { ok: false, code: 'not_found' });
      return true;
    }

    // Do Not Track is a request not to collect. Honouring it costs one header read.
    if (req.headers.dnt === '1') {
      res.writeHead(204, { 'cache-control': 'no-store' });
      res.end();
      return true;
    }
    const ip = req.socket?.remoteAddress ?? 'unknown';
    if (!allowed(ip)) {
      sendJson(res, 429, { ok: false, code: 'rate_limited' });
      return true;
    }

    try {
      const body = await readJson(req);
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      if (!ANALYTICS_EVENTS.has(name)) {
        sendJson(res, 400, { ok: false, code: 'unknown_event' });
        return true;
      }
      store.record({ name, sessionId: body?.sessionId, props: body?.props });
      res.writeHead(204, { 'cache-control': 'no-store' });
      res.end();
      return true;
    } catch (err) {
      log(`[modelpulse] analytics event rejected: ${err?.message ?? err}`);
      sendJson(res, 400, { ok: false, code: 'bad_event' });
      return true;
    }
  };
}