/**
 * The local measurement service's HTTP surface.
 *
 * Seven routes, all same-origin with the app:
 *
 *   GET  /api/health         — is the service up, and which providers have a key in the vault or `.env`
 *   GET  /api/keys           — the machine key vault, so any browser on this machine has the same keys
 *   GET  /api/keys/revision  — a fingerprint of the vault, so an open browser can notice a change cheaply
 *   PUT  /api/keys           — replace the vault with the key set the UI just saved
 *   POST /api/telemetry      — sweep every gateway server-side and return real round trips
 *                              (send `Accept: application/x-ndjson` to receive one line per gateway
 *                              as each answers, instead of the whole batch at the end)
 *   POST /api/measure        — run a real streaming inference call and return the sample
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
import {
  providersWithVaultKeys,
  readVault,
  vaultExists,
  vaultRevision,
  writeVault
} from './keyVault.mjs';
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

/** The loopback names a request may be addressed to. */
const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1']);

/**
 * Was this request *addressed to* this machine?
 *
 * `originIsLocal` answers a different question — "did a local page send this" — and it cannot
 * answer this one, because **a same-origin GET carries no `Origin` header at all**. So on a
 * published deployment, `curl https://the-site/api/keys` was indistinguishable from a request by
 * the local app, and every `/api` route answered it. That was measured, not assumed: a production
 * server handed back the whole vault to a request carrying `Host: my-modelpulse.example.com`.
 *
 * `Host` is the part that cannot be omitted. A request to a deployed hostname is addressed to that
 * hostname, whatever a proxy forwards, and a browser cannot forge it. Requiring loopback here is
 * what keeps this service a *machine* feature: published, every route refuses, `detectLocalService`
 * reports the service absent, and the app falls back to browser-only storage — so each visitor uses
 * their own keys in their own browser and nobody ever sees anybody else's.
 *
 * Deliberately checked on **every** route, not just the key ones. The measurement routes spend API
 * credit and the vault hands out credentials; a service that is safe only in the routes someone
 * remembered to guard is not safe.
 */
function hostIsLocal(req) {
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

  // Addressed to a public hostname: this is a published deployment, and none of this belongs on
  // one. Checked first, because it is the one guard that does not depend on a header the caller
  // can leave out. See `hostIsLocal`.
  if (!hostIsLocal(req)) {
    sendJson(res, 403, {
      ok: false,
      reason:
        'This measurement service runs only on the machine it is installed on. A published copy of the app stores keys in each visitor\'s own browser instead.'
    });
    return true;
  }

  if (!originIsLocal(req)) {
    sendJson(res, 403, { ok: false, reason: 'This service only accepts requests from the local app.' });
    return true;
  }

  if (path === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      // Names only. The key itself is never sent here.
      envKeyProviders: providersWithEnvKeys(),
      // Reported separately from `.env` rather than merged into it: "I put this in a file by hand"
      // and "the app saved this on this machine" are different facts, and the UI says which.
      vaultKeyProviders: providersWithVaultKeys()
    });
    return true;
  }

  /**
   * The machine key vault.
   *
   * This is the route that makes a key entered in one browser show up in every other browser on
   * the same machine, and it is the reason the vault exists at all.
   *
   * Reading keys back out is a deliberate trade, not an oversight. The alternative — write-only —
   * would mean a second browser could *use* the keys but never display or edit them, so the "API
   * Keys & Config" panel would show an empty form over working credentials. A cross-origin page
   * cannot read this: no CORS headers are sent, so a `GET` from another origin is answered but
   * unreadable, and the `PUT` below is `application/json` and therefore preflighted and refused
   * outright. `originIsLocal` covers the rest.
   */
  if (path === '/api/keys' && req.method === 'GET') {
    const keys = readVault();
    // `exists` distinguishes "never written" from "deliberately emptied" — the client seeds the
    // former from its own copy and treats the latter as the truth. See `vaultExists`.
    sendJson(res, 200, { ok: true, keys, providers: Object.keys(keys), exists: vaultExists() });
    return true;
  }

  /**
   * Has the vault changed? A fingerprint, not the contents.
   *
   * An already-open browser polls this to find out that another browser saved a key. It is a
   * separate route rather than a flag on `GET /api/keys` precisely so the poll does not move the
   * whole secret set across the wire every few seconds — the point of a revision is that the
   * cheap question stays cheap.
   */
  if (path === '/api/keys/revision' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, revision: vaultRevision() });
    return true;
  }

  if (path === '/api/keys' && req.method === 'PUT') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    if (body?.keys !== undefined && (typeof body.keys !== 'object' || body.keys === null || Array.isArray(body.keys))) {
      sendJson(res, 400, { ok: false, reason: '`keys` must be an object of provider id to key.' });
      return true;
    }

    // Replace, not merge — the UI saves the whole set, so a key it dropped has to go.
    const written = writeVault(body?.keys ?? {});
    sendJson(res, 200, { ok: true, providers: Object.keys(written) });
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

    // The browser's own key wins; the machine vault is next; `.env` is the last fallback. Either
    // way the key stays on this machine and goes only to the provider it belongs to.
    const { key, source } = resolveKey(model.providerId, body?.apiKey);
    if (!key) {
      sendJson(res, 200, {
        ok: false,
        kind: 'no-key',
        reason: `No API key configured for ${model.providerName ?? model.providerId}. Add one under "API Keys & Config" — it is saved on this machine, so every browser here will have it — or put it in a .env file next to package.json.`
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
