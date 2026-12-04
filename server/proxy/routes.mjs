/**
 * The `/v1/*` surface: the universal endpoint developers point their OpenAI SDK at.
 *
 *   POST /v1/chat/completions — standard OpenAI JSON in; an OpenAI-shaped answer (or SSE stream
 *                               of one) out, whichever gateway serves it best right now
 *   GET  /v1/models          — which gateways can be routed to, and in which dialect
 *
 * ## Why this route exists at all
 *
 * Switching to this service is a base-URL change: `https://api.openai.com/v1` becomes
 * `http://127.0.0.1:4173/v1` and nothing else moves. That works because the request body is
 * the OpenAI format every SDK already emits, and the fallback chain is declared in the body:
 *
 *     {
 *       "model": "openai/gpt-4o",
 *       "fallbacks": ["anthropic/claude-sonnet-4-5", "google/gemini-2.5-flash"],
 *       "messages": [{ "role": "user", "content": "hello" }]
 *     }
 *
 * ## Why it is loopback-only
 *
 * It spends the *user's* API credit through the machine's key vault, exactly like `/api/measure`.
 * So it carries the same two guards as `/api/*` — `hostIsLocal` and `originIsLocal` — imported
 * from `httpUtils.mjs` rather than reimplemented, because a second copy of the one rule that
 * must never drift is a second chance to get it wrong. On a published host every `/v1/*` route
 * refuses; the proxy is a machine feature, not a hosted service, and that is deliberate: no
 * billing, no abuse surface, no key that ever leaves the machine except to its own provider.
 */
import { SSE_DONE, sseFrame, translateUpstreamStream } from './dialects.mjs';
import { CHAT_GATEWAY_IDS, EXCLUDED_CHAT_GATEWAYS, GATEWAYS, gatewayIdHint, parseModelSpec } from './gateways.mjs';
import { hostIsLocal, originIsLocal, readJsonBody, sendJson } from '../httpUtils.mjs';
import { runWithFallback } from './router.mjs';
import { resolveKey as resolveProviderKey } from '../providerKeys.mjs';

/** Keys accepted from the request body: gateway id → key. Junk entries are dropped. */
const GATEWAY_ID = /^[a-z0-9][a-z0-9_]{0,39}$/;

const LOCAL_ONLY_REASON =
  'This proxy runs only on the machine it is installed on. It answers on loopback (127.0.0.1 / localhost) and spends your own API keys — a published copy would have to store somebody else\'s.';

/** One OpenAI-shaped error body — the shape every SDK already expects and parses. */
async function sendOpenAiError(res, status, type, message) {
  await sendJson(res, status, { error: { message, type, code: null } });
}

/** Map a router failure to the HTTP status the caller should see. */
function statusForFailure(error) {
  switch (error?.type) {
    case 'no_models':
    case 'translation':
      return 400;
    case 'no_usable_key':
      return 401;
    default:
      // Fatal upstream failures surface the provider's own status; everything else is "nobody
      // upstream served this", which is a 502, not a 500 — the proxy itself is healthy.
      return error?.httpStatus >= 400 && error?.httpStatus <= 599 ? error.httpStatus : 502;
  }
}

/** Parse `fallbacks[]` into specs, dropping non-strings and duplicates of earlier entries. */
function buildSpecs(body) {
  const defaultGateway = typeof body?.gateway === 'string' ? body.gateway : null;
  const primary = parseModelSpec(body?.model, defaultGateway);
  const specs = [primary];
  const seen = new Set([primary.spec]);

  const fallbacks = Array.isArray(body?.fallbacks) ? body.fallbacks : [];
  for (const entry of fallbacks) {
    let spec;
    try {
      spec = parseModelSpec(entry, defaultGateway);
    } catch {
      continue; // One bad fallback entry must not sink the request; the chain skips it.
    }
    if (seen.has(spec.spec)) continue;
    seen.add(spec.spec);
    specs.push(spec);
  }

  return specs;
}

/** Key lookup the router uses: request body → machine vault → .env, per gateway. */
function makeKeyResolver(body, specs) {
  const apiKey = typeof body?.apiKey === 'string' && body.apiKey.trim() !== '' ? body.apiKey.trim() : null;
  const primaryGateway = specs[0]?.gatewayId ?? null;
  const apiKeys = {};
  if (body?.apiKeys && typeof body.apiKeys === 'object' && !Array.isArray(body.apiKeys)) {
    for (const [gatewayId, value] of Object.entries(body.apiKeys)) {
      if (!GATEWAY_ID.test(gatewayId)) continue;
      if (typeof value !== 'string' || value.trim() === '') continue;
      apiKeys[gatewayId] = value.trim();
    }
  }

  return (gatewayId) => {
    const fromBody = apiKeys[gatewayId] ?? (gatewayId === primaryGateway ? apiKey : null);
    return resolveProviderKey(gatewayId, fromBody);
  };
}

/**
 * Handle a `/v1/*` request. Returns `true` when handled, so the middleware chain can fall through.
 */
export async function handleProxyRequest(req, res) {
  const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
  if (!path.startsWith('/v1/')) return false;

  // Both guards, always, before parsing anything: this route spends credit and reads the vault.
  if (!hostIsLocal(req) || !originIsLocal(req)) {
    await sendJson(res, 403, { ok: false, reason: LOCAL_ONLY_REASON });
    return true;
  }

  if (path === '/v1/models' && req.method === 'GET') {
    await sendJson(res, 200, {
      object: 'list',
      data: CHAT_GATEWAY_IDS.map((id) => ({ id, name: GATEWAYS[id].name, dialect: GATEWAYS[id].dialect })),
      notRouted: Object.keys(EXCLUDED_CHAT_GATEWAYS).map((id) => ({ id, reason: EXCLUDED_CHAT_GATEWAYS[id] }))
    });
    return true;
  }

  if (path !== '/v1/chat/completions' || req.method !== 'POST') {
    await sendOpenAiError(res, 404, 'invalid_request_error', `Unknown endpoint: ${path}. Use POST /v1/chat/completions.`);
    return true;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    await sendOpenAiError(res, 400, 'invalid_request_error', String(err?.message ?? 'Malformed request body.'));
    return true;
  }

  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    await sendOpenAiError(res, 400, 'invalid_request_error', '`messages` must be a non-empty array.');
    return true;
  }

  let specs;
  try {
    specs = buildSpecs(body);
  } catch (err) {
    await sendOpenAiError(res, 400, 'invalid_request_error', `${String(err?.message ?? 'Bad model spec.')} ${gatewayIdHint()}`);
    return true;
  }

  const wantsStream = body?.stream === true;

  // Node's `IncomingMessage` carries no `signal` (that is a fetch concept), so client
  // disconnect is bridged the http way: an aborted when the response closes. `AbortSignal`
  // then reaches fetch through the router exactly as a caller's provided signal would.
  const controller = new AbortController();
  res.on('close', () => controller.abort());

  const outcome = await runWithFallback({
    specs,
    body,
    resolveKey: makeKeyResolver(body, specs),
    signal: controller.signal,
    fetchImpl: globalThis.fetch
  });

  if (!outcome.ok) {
    if (res.writableEnded || res.destroyed) return true; // the client left; nothing to tell it
    await sendOpenAiError(res, statusForFailure(outcome.error), outcome.error.type, outcome.error.message);
    return true;
  }

  // The winning spec and the full chain, as headers: visible to a developer debugging why the
  // request cost what it cost, invisible to a client that ignores headers.
  const chainHeader = outcome.attempts.map((entry) => entry.spec).join(', ');
  const winHeaders = { 'x-mp-used': outcome.spec.spec, 'x-mp-chain': chainHeader };

  if (!wantsStream) {
    await sendJson(res, 200, outcome.response, winHeaders);
    return true;
  }

  if (!outcome.stream.body) {
    await sendOpenAiError(res, 502, 'upstream', `${outcome.spec.spec} answered 200 with no stream body.`);
    return true;
  }

  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-store',
    // Belt and braces for anything that might buffer the response on the way to the client.
    'x-accel-buffering': 'no',
    ...winHeaders
  });

  try {
    const upstream = translateUpstreamStream(
      outcome.spec.gatewayId,
      outcome.stream.body,
      outcome.spec.spec
    );
    for await (const piece of upstream) {
      if (res.writableEnded || res.destroyed) break;
      res.write(sseFrame(piece));
    }
    if (!res.writableEnded && !res.destroyed) res.end(SSE_DONE);
  } catch (err) {
    // A stream that dies mid-body: the client already has part of the answer, so an honest
    // error frame is the only remaining option — not a silent truncation.
    if (!res.writableEnded && !res.destroyed) {
      res.end(
        sseFrame({ error: { message: String(err?.message ?? 'The upstream stream failed.'), type: 'upstream_stream' } }) +
          SSE_DONE
      );
    }
  }
  return true;
}
