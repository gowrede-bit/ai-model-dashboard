/**
 * The local measurement service's HTTP surface.
 *
 * Three routes, all same-origin with the app:
 *
 *   GET  /api/health     — is the service up, and which providers have a key in `.env`
 *   POST /api/telemetry  — sweep every gateway server-side and return real round trips
 *                          (send `Accept: application/x-ndjson` to receive one line per gateway
 *                          as each answers, instead of the whole batch at the end)
 *   POST /api/measure    — run a real streaming inference call and return the sample
 *
 * ## Why this is not just an open local API
 *
 * A local server that spends API credit on request is worth being careful with. Browsers will
 * happily let any page on the internet POST to `http://127.0.0.1:...` unless something stops it,
 * so two things do:
 *
 *  1. **No CORS headers are ever sent.** A cross-origin `application/json` POST triggers a
 *     preflight, and with no `Access-Control-Allow-Origin` the browser refuses to send the real
 *     request at all.
 *  2. **A non-local `Origin` is rejected outright.** That covers the simple-request cases a
 *     preflight would not.
 *
 * The service also binds to `127.0.0.1` only (see `index.mjs`), so it is not reachable from the
 * network.
 */
import { probeGateways } from './gatewayProbe.mjs';
import { measureModel } from './inferenceMeasure.mjs';
import { providersWithEnvKeys, resolveKey } from './providerKeys.mjs';

const SERVICE_NAME = 'modelpulse-local-measurement';
const SERVICE_VERSION = 1;

/** Generous enough for a full sweep payload, small enough that a mistake cannot exhaust memory. */
const MAX_BODY_BYTES = 512 * 1024;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
}

/** A same-origin or absent Origin is fine; anything else is a page we did not invite. */
function originIsLocal(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname === '::1';
  } catch {
    return false;
  }
}

async function readJsonBody(req) {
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

/**
 * Handle an `/api/*` request.
 *
 * Returns `true` when the request was handled, so a middleware chain can fall through to the
 * static handler otherwise.
 */
export async function handleApiRequest(req, res) {
  const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
  if (!path.startsWith('/api/')) return false;

  if (!originIsLocal(req)) {
    sendJson(res, 403, { ok: false, reason: 'This service only accepts requests from the local app.' });
    return true;
  }

  if (path === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      // Names only. The key itself is never sent to the browser.
      envKeyProviders: providersWithEnvKeys()
    });
    return true;
  }

  if (path === '/api/telemetry' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    // Streaming is opt-in, so the batched shape stays the default and nothing that already calls
    // this route has to change.
    const wantsStream = String(req.headers.accept ?? '').includes('application/x-ndjson');
    if (!wantsStream) {
      const probes = await probeGateways(body?.targets);
      sendJson(res, 200, { ok: true, probes });
      return true;
    }

    /**
     * One JSON object per line, flushed as each gateway answers.
     *
     * No `content-length`, so the response is chunked and genuinely incremental: the sweep still
     * takes ~12s, but the first reading reaches the page in whatever time the first gateway took
     * (~130ms measured) instead of after all ~20 have been probed.
     */
    res.writeHead(200, {
      'content-type': 'application/x-ndjson; charset=utf-8',
      'cache-control': 'no-store',
      // Belt and braces for anything that might buffer the response on the way to the page.
      'x-accel-buffering': 'no'
    });

    const write = (payload) => {
      // A client that navigated away mid-sweep leaves a closed socket; the sweep should finish
      // quietly rather than throw part-way through.
      if (res.writableEnded || res.destroyed) return;
      try {
        res.write(`${JSON.stringify(payload)}\n`);
      } catch {
        /* the reader is gone */
      }
    };

    write({ ok: true, streaming: true, total: Object.keys(body?.targets ?? {}).length });

    const probes = await probeGateways(body?.targets, (probe) => write({ probe }));

    write({ done: true, count: Object.keys(probes).length });
    if (!res.writableEnded && !res.destroyed) res.end();
    return true;
  }

  if (path === '/api/measure' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    const model = body?.model;
    if (!model || typeof model.id !== 'string') {
      sendJson(res, 400, { ok: false, kind: 'failed', reason: 'No model was supplied to measure.' });
      return true;
    }

    // The browser's own key wins; `.env` is the fallback. Either way the key stays on this
    // machine and goes only to the provider it belongs to.
    const { key, source } = resolveKey(model.providerId, body?.apiKey);
    if (!key) {
      sendJson(res, 200, {
        ok: false,
        kind: 'no-key',
        reason: `No API key configured for ${model.providerName ?? model.providerId}. Add one under "API Keys & Config", or put it in a .env file next to package.json.`
      });
      return true;
    }

    const outcome = await measureModel({ model, apiKey: key, modelsUrl: body?.modelsUrl });
    sendJson(res, 200, { ...outcome, keySource: source });
    return true;
  }

  sendJson(res, 404, { ok: false, reason: `Unknown endpoint: ${path}` });
  return true;
}
