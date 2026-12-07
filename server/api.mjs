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
 *   GET  /api/telemetry/history — the round trips the server has already measured, for the chart
 *   GET  /api/inference/history — the generations the server has already measured (TTFT, tokens/s)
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
 *
 * The one exception is `GET /api/telemetry/history`, which is public on purpose: it reads the
 * round trips the server has already measured — no keys, no credit, no side effect — and the same
 * facts are already published on `/status`.
 */
import { probeGateways } from './gatewayProbe.mjs';
import {
  hostIsLocal,
  originIsLocal,
  readJsonBody,
  sendJson
} from './httpUtils.mjs';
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

/**
 * Read a number from the query string, clamped to a range.
 *
 * A query string is written by whoever made the request, so it is read as a *hint* and bounded
 * on both sides: `hours=0` must not mean "no history", and `limit=100000` must not mean "read
 * the table". A value that is not a number falls back to the default.
 */
function clampNumber(raw, fallback, min, max) {
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

/**
 * Handle an `/api/*` request.
 *
 * Returns `true` when the request was handled, so a middleware chain can fall through to the
 * static handler otherwise.
 *
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {{
 *   readRttHistory?: (options: { sinceMs?: number, limit?: number }) => object,
 *   readInferenceHistory?: (options: { sinceMs?: number, limit?: number }) => object,
 *   readStatusHistory?: (options: { days?: number }) => Map<string, Array<object>>,
 *   inferenceOutcomes?: () => object
 * }} [options]
 */
export async function handleApiRequest(req, res, options = {}) {
  const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
  if (!path.startsWith('/api/')) return false;

  /**
   * The gateway round-trip history.
   *
   * The one route here that is **public**, and deliberately so.
   *
   * Every other `/api/*` route is refused for a non-local host, because the measurement service
   * spends the machine's API credit and holds its keys. This one reads nothing but the history
   * the server has already measured — a gateway id, an instant and a round-trip time — and it
   * publishes the same facts on `/status` already. It is also the answer to a reader who asked
   * why the chart opened on a single point: the series exists, it was simply never written down.
   *
   * It is a plain `GET` with no body, no keys and no side effect, so there is nothing here for a
   * caller to abuse beyond reading the table.
   */
  if (path === '/api/telemetry/history' && req.method === 'GET') {
    const read = options.readRttHistory;
    if (typeof read !== 'function') {
      await sendJson(res, 503, { ok: false, reason: 'The gateway history is not available on this server.' });
      return true;
    }

    const query = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams;
    // The window and the depth are clamped rather than trusted: a request cannot ask for the
    // whole table, and a typo cannot ask for a window of zero.
    const hours = clampNumber(query.get('hours'), 168, 1, 24 * 30);
    const limit = clampNumber(query.get('limit'), 40, 1, 500);

    const history = read({ sinceMs: Date.now() - hours * 60 * 60 * 1000, limit });

    // The latest recorded state of each gateway, when the server has one.
    //
    // The round trips above are the *chart*; this is the *verdict*. A reader's browser cannot
    // always reach a gateway itself — some block a cross-origin read — and the models on those
    // gateways then sat in "Status unknown" while the site had measured them. The verdict comes
    // with the day it was recorded, so it is read as what it is: the server's measurement, not a
    // live one from the reader's own machine.
    const states = typeof options.readGatewayStates === 'function' ? options.readGatewayStates() : {};

    await sendJson(res, 200, {
      ok: true,
      generatedAt: new Date().toISOString(),
      hours,
      limit,
      ...history,
      states
    });
    return true;
  }

  /**
   * The measured generations: time-to-first-token and tokens per second.
   *
   * Public for the same reason as the gateway history above — it reads what the server has
   * already measured, holds no key, and spends nothing on the way out. The figures are the
   * provider's own stream: the first token's instant, the token count it reported, and the
   * window between them.
   *
   * The `outcomes` block says, per target, what the last attempt did — measured, refused for
   * want of allowance, or failed — so an empty chart has a stated reason rather than a silence.
   */
  if (path === '/api/inference/history' && req.method === 'GET') {
    const read = options.readInferenceHistory;
    if (typeof read !== 'function') {
      await sendJson(res, 503, { ok: false, reason: 'The inference history is not available on this server.' });
      return true;
    }

    const query = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams;
    const hours = clampNumber(query.get('hours'), 168, 1, 24 * 30);
    const limit = clampNumber(query.get('limit'), 30, 1, 200);

    const history = read({ sinceMs: Date.now() - hours * 60 * 60 * 1000, limit });
    const outcomes =
      typeof options.inferenceOutcomes === 'function' ? options.inferenceOutcomes() : {};

    await sendJson(res, 200, {
      ok: true,
      generatedAt: new Date().toISOString(),
      hours,
      limit,
      ...history,
      outcomes
    });
    return true;
  }

  /**
   * The provider uptime history, as JSON.
   *
   * The same history the status page draws, in the shape a program can read. The page's bars
   * are a drawing of this table, and a reader with a terminal should be able to check one
   * against the other without taking the page's word for it.
   *
   * Public, like the two history routes above: it reads measurements already taken, holds no
   * key, and spends nothing on the way out.
   */
  if (path === '/api/status' && req.method === 'GET') {
    const read = options.readStatusHistory;
    if (typeof read !== 'function') {
      await sendJson(res, 503, { ok: false, reason: 'The status history is not available on this server.' });
      return true;
    }

    const query = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams;
    const days = clampNumber(query.get('days'), 30, 1, 365);

    const history = read({ days });
    const providers = {};
    for (const [providerId, entries] of history) providers[providerId] = entries;

    await sendJson(res, 200, {
      ok: true,
      generatedAt: new Date().toISOString(),
      days,
      providers,
      feed: '/status/rss.xml'
    });
    return true;
  }

  // Addressed to a public hostname: this is a published deployment, and none of this belongs on
  // one. Checked first, because it is the one guard that does not depend on a header the caller
  // can leave out. See `hostIsLocal`.
  if (!hostIsLocal(req)) {
    await sendJson(res, 403, {
      ok: false,
      reason:
        'This measurement service runs only on the machine it is installed on. A published copy of the app stores keys in each visitor\'s own browser instead.'
    });
    return true;
  }

  if (!originIsLocal(req)) {
    await sendJson(res, 403, { ok: false, reason: 'This service only accepts requests from the local app.' });
    return true;
  }

  if (path === '/api/health' && req.method === 'GET') {
    await sendJson(res, 200, {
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
    await sendJson(res, 200, { ok: true, keys, providers: Object.keys(keys), exists: vaultExists() });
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
    await sendJson(res, 200, { ok: true, revision: vaultRevision() });
    return true;
  }

  if (path === '/api/keys' && req.method === 'PUT') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      await sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    if (body?.keys !== undefined && (typeof body.keys !== 'object' || body.keys === null || Array.isArray(body.keys))) {
      await sendJson(res, 400, { ok: false, reason: '`keys` must be an object of provider id to key.' });
      return true;
    }

    // Replace, not merge — the UI saves the whole set, so a key it dropped has to go.
    const written = writeVault(body?.keys ?? {});
    await sendJson(res, 200, { ok: true, providers: Object.keys(written) });
    return true;
  }

  if (path === '/api/telemetry' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      await sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    // Streaming is opt-in, so the batched shape stays the default and nothing that already calls
    // this route has to change.
    const wantsStream = String(req.headers.accept ?? '').includes('application/x-ndjson');
    if (!wantsStream) {
      const probes = await probeGateways(body?.targets);
      await sendJson(res, 200, { ok: true, probes });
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
      await sendJson(res, 400, { ok: false, reason: String(err?.message ?? 'Malformed request body.') });
      return true;
    }

    const model = body?.model;
    if (!model || typeof model.id !== 'string') {
      await sendJson(res, 400, { ok: false, kind: 'failed', reason: 'No model was supplied to measure.' });
      return true;
    }

    // The browser's own key wins; the machine vault is next; `.env` is the last fallback. Either
    // way the key stays on this machine and goes only to the provider it belongs to.
    const { key, source } = resolveKey(model.providerId, body?.apiKey);
    if (!key) {
      await sendJson(res, 200, {
        ok: false,
        kind: 'no-key',
        reason: `No API key configured for ${model.providerName ?? model.providerId}. Add one under "API Keys & Config" — it is saved on this machine, so every browser here will have it — or put it in a .env file next to package.json.`
      });
      return true;
    }

    const outcome = await measureModel({ model, apiKey: key, modelsUrl: body?.modelsUrl });
    await sendJson(res, 200, { ...outcome, keySource: source });
    return true;
  }

  await sendJson(res, 404, { ok: false, reason: `Unknown endpoint: ${path}` });
  return true;
}
