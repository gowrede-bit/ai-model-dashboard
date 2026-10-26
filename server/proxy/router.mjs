/**
 * The fallback loop: one conversation, a chain of gateways, zero dropped connections.
 *
 * The developer sends one request. This module walks the chain — primary first, then each
 * `fallbacks[]` entry in order — and returns the first answer that counts as *the provider
 * serving you right now*:
 *
 *   - **Retryable:** HTTP 429 (rate limited), any 5xx, 408 (the provider itself asked for a
 *     retry), and network failures (DNS, connection refused, timeout — the same "this rail is
 *     not answering you" class, since from behind the proxy they are indistinguishable from a
 *     dead gateway). These move the chain to the next spec.
 *   - **Fatal:** 400, 401, 403, 404, 422 … The provider answered, and what it said is about the
 *     *request*, not the moment. Falling back here would hide a bad key or a bad prompt behind
 *     a successful call somewhere else — a silent, untrustworthy success. These stop the chain
 *     and surface the upstream status verbatim.
 *
 * ## Why the connection never drops
 *
 * Nothing is written to the client until a gateway has answered 200. Every failure class above
 * happens *before* that, so a failing primary costs latency, not a broken response. The one
 * thing the loop cannot undo is a stream that fails *mid-body* — but it cannot be undone by any
 * proxy, because the client has already received part of the answer; `routes.mjs` ends that
 * stream with an explicit error frame rather than pretending nothing happened.
 *
 * ## Key resolution
 *
 * Keys are found per attempt through an injected `resolveKey(gatewayId)` — request body first,
 * then the machine vault, then `.env` (the same priority `providerKeys.resolveKey` gives
 * `/api/measure`). A gateway with no key at all is a *retryable* miss: the chain moves on, and
 * the failure is recorded. An all-keys-missing chain answers `no_usable_key` with the list of
 * what to add, not a generic 500.
 */
import { buildUpstreamRequest, toOpenAiResponse } from './dialects.mjs';
import { gatewayFor } from './gateways.mjs';

/** A per-attempt ceiling. Generous: a cold Qwen call measured ~2.8s, a dead socket fails fast. */
export const ATTEMPT_TIMEOUT_MS = 120_000;

/** Is this status the kind that another provider should be tried for? */
export function isRetryableStatus(status) {
  return status === 408 || status === 429 || (typeof status === 'number' && status >= 500);
}

/** One attempt's record. Kept for the caller (logging, tests, and the response's `attempts`). */
function attemptRecord(spec, outcome, extra = {}) {
  return { spec: spec.spec, gateway: spec.gatewayId, model: spec.modelId, outcome, ...extra };
}

/** The key to use for a gateway: the resolved one, or a placeholder for the local runtimes. */
function keyFor(spec, resolveKey) {
  const resolved = resolveKey?.(spec.gatewayId) ?? { key: null, source: null };
  if (resolved.key) return resolved;

  const placeholder = gatewayFor(spec.gatewayId)?.keyPlaceholder;
  return placeholder ? { key: placeholder, source: 'placeholder' } : resolved;
}

/** A short, bounded slice of an upstream error body — enough to explain, not enough to leak. */
async function errorSnippet(response) {
  try {
    return (await response.text()).slice(0, 300);
  } catch {
    return '';
  }
}

/**
 * Run one spec. Resolves with the upstream `Response` (caller owns the body from here), or with
 * a failure describing why this gateway is not serving this request.
 *
 * Never throws for provider-side outcomes: a rejected fetch is *data* here (an unreachable
 * gateway is a normal day), returned as `{ ok: false, retryable: true, message }`.
 */
async function attempt({ spec, body, apiKey, signal, fetchImpl }) {
  const startedAt = Date.now();
  let init;
  try {
    init = buildUpstreamRequest({
      gatewayId: spec.gatewayId,
      modelId: spec.modelId,
      body,
      apiKey,
      stream: body?.stream === true,
      spec: spec.spec
    });
  } catch (err) {
    // A translation failure is about the *request*, not the provider: stop the chain.
    return { ok: false, retryable: false, message: err?.message ?? String(err), httpStatus: 400 };
  }

  let response;
  try {
    response = await fetchImpl(init.url, {
      method: 'POST',
      headers: init.headers,
      body: init.body,
      signal: signal ?? AbortSignal.timeout(ATTEMPT_TIMEOUT_MS)
    });
  } catch (err) {
    // A rejected fetch is data, not an exception: an unreachable gateway is a normal day,
    // and the chain's whole job is to move to the next spec when one is having one. The
    // doc comment on this function has promised that since it was written; the try/catch
    // is it being true. `name` is carried so an AbortError is distinguishable by the
    // caller from a plain network failure.
    return {
      ok: false,
      retryable: true,
      message: `${spec.spec} was unreachable: ${err?.message ?? String(err)}`,
      errorName: err?.name ?? null,
      elapsedMs: Date.now() - startedAt
    };
  }

  if (!response.ok) {
    const snippet = await errorSnippet(response);
    return {
      ok: false,
      retryable: isRetryableStatus(response.status),
      httpStatus: response.status,
      message: `${spec.spec} answered HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`,
      elapsedMs: Date.now() - startedAt
    };
  }

  return { ok: true, response, elapsedMs: Date.now() - startedAt };
}

/**
 * Walk the chain until a gateway serves the request.
 *
 * Returns one of:
 *   - `{ ok: true, spec, attempts, response }`               — non-streaming; `response` is the
 *     already-converted OpenAI-shaped completion
 *   - `{ ok: true, spec, attempts, stream: Response }`       — streaming; headers arrived and
 *     the body is the upstream's, to be translated as it flows (see `routes.mjs`)
 *   - `{ ok: false, error: { type, message, httpStatus? }, attempts }` — nothing answered
 */
export async function runWithFallback({ specs, body, resolveKey, signal, fetchImpl = globalThis.fetch, onAttempt }) {
  if (!Array.isArray(specs) || specs.length === 0) {
    return {
      ok: false,
      attempts: [],
      error: { type: 'no_models', message: 'No model spec was supplied.' }
    };
  }

  const streaming = body?.stream === true;
  const attempts = [];

  for (const spec of specs) {
    const { key, source } = keyFor(spec, resolveKey);
    if (!key) {
      attempts.push(attemptRecord(spec, 'no-key', { message: `No API key for ${spec.gatewayId}.` }));
      continue;
    }

    const result = await attempt({ spec, body, apiKey: key, signal, fetchImpl });

    if (result.ok) {
      attempts.push(attemptRecord(spec, 'ok', { httpStatus: result.response.status, elapsedMs: result.elapsedMs }));
      if (streaming) {
        return { ok: true, spec, attempts, stream: result.response, keySource: source };
      }

      let json;
      try {
        json = await result.response.json();
      } catch {
        return {
          ok: false,
          attempts,
          error: {
            type: 'bad_upstream_body',
            httpStatus: result.response.status,
            message: `${spec.spec} answered HTTP ${result.response.status} but its body was not JSON.`
          }
        };
      }

      try {
        return {
          ok: true,
          spec,
          attempts,
          keySource: source,
          response: toOpenAiResponse(spec.gatewayId, json, spec.spec)
        };
      } catch (err) {
        return {
          ok: false,
          attempts,
          error: { type: 'translation', httpStatus: result.response.status, message: err?.message ?? String(err) }
        };
      }
    }

    // Failure: record it, and decide whether the chain continues.
    const outcome = result.retryable ? 'retryable' : 'fatal';
    attempts.push(
      attemptRecord(spec, outcome, {
        httpStatus: result.httpStatus ?? null,
        elapsedMs: result.elapsedMs ?? null,
        message: result.message
      })
    );
    onAttempt?.(attempts[attempts.length - 1]);
    if (!result.retryable) {
      return { ok: false, attempts, error: { type: 'upstream', httpStatus: result.httpStatus, message: result.message } };
    }
  }

  const missingKey = attempts.every((entry) => entry.outcome === 'no-key');
  return {
    ok: false,
    attempts,
    error: missingKey
      ? {
          type: 'no_usable_key',
          message: `No API key for any model in the chain: ${specs.map((spec) => spec.gatewayId).join(', ')}. Add one under "API Keys & Config" or in .env.`
        }
      : {
          type: 'all_providers_failed',
          message: `Every model in the chain failed: ${attempts.map((entry) => `${entry.spec} (${entry.outcome})`).join('; ')}.`
        }
  };
}
