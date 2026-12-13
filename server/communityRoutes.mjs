/**
 * The opt-in community measurement surface.
 *
 *   POST /measurements-api/sample      one opt-in sample
 *   GET  /api/v1/community/:modelId    the aggregate, or the count below the threshold
 *
 * The POST is deliberately small, public and unauthenticated: requiring an account to contribute
 * would make the network a function of sign-ups, and requiring nothing is safe because the payload
 * contains no identity. The rate limit is per connection and in memory; no address is stored.
 */
import { aggregate, MIN_SAMPLES } from './community.mjs';

const MAX_BODY_BYTES = 4 * 1024;

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
    ...headers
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

function limiter({ limit = 120, windowMs = 60_000 } = {}) {
  const hits = new Map();
  return (key) => {
    const at = Date.now();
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

export function createCommunityRoutes({ store }) {
  const allowed = limiter({});

  return async function handleCommunityRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');

    if (url.pathname === '/measurements-api/sample') {
      const origin = req.headers.origin;
      if (origin) {
        try {
          if (new URL(origin).host !== (req.headers.host ?? '')) {
            sendJson(res, 403, { ok: false, code: 'origin_not_allowed' });
            return true;
          }
        } catch {
          sendJson(res, 403, { ok: false, code: 'origin_not_allowed' });
          return true;
        }
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'access-control-allow-origin': '*' });
        res.end();
        return true;
      }
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, code: 'method_not_allowed' });
        return true;
      }
      if (req.headers.dnt === '1') {
        res.writeHead(204, { 'cache-control': 'no-store' });
        res.end();
        return true;
      }
      if (!allowed(req.socket?.remoteAddress ?? 'unknown')) {
        sendJson(res, 429, { ok: false, code: 'rate_limited' });
        return true;
      }
      try {
        const body = await readJson(req);
        // Consent is the switch. A request that does not affirm it is dropped, not recorded.
        if (body?.consent !== true) {
          sendJson(res, 400, { ok: false, code: 'consent_required' });
          return true;
        }
        const recorded = store.record({
          modelId: body?.modelId,
          providerId: body?.providerId,
          ttftMs: body?.ttftMs,
          tokensPerSec: body?.tokensPerSec,
          latencyMs: body?.latencyMs,
          region: body?.region
        });
        sendJson(res, recorded ? 202 : 400, { ok: recorded, code: recorded ? undefined : 'invalid_sample' });
        return true;
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_sample' });
        return true;
      }
    }

    const match = /^\/api\/v1\/community\/([^/]+)$/.exec(url.pathname);
    if (match) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { ok: false, code: 'method_not_allowed' });
        return true;
      }
      let modelId;
      try {
        modelId = decodeURIComponent(match[1]);
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_id' });
        return true;
      }
      const samples = store.samples(modelId);
      sendJson(
        res,
        200,
        {
          ok: true,
          modelId,
          minSamples: MIN_SAMPLES,
          aggregate: aggregate(samples)
        },
        { 'cache-control': 'public, max-age=60' }
      );
      return true;
    }

    return false;
  };
}