/**
 * Server-side real inference measurement.
 *
 * This is the same measurement `src/services/inferenceProbe.ts` performs in the browser — an
 * actual streaming chat completion, with time-to-first-token taken at the moment the first
 * content delta arrives and decode speed measured over the generation window — but issued from
 * Node instead of from a page.
 *
 * The reason to move it is not performance, it is reachability. A browser cannot read a response
 * from a provider that omits CORS headers, and cannot make the request at all from a context with
 * a restrictive CSP. Both of those are properties of the page, not of the model, and both were
 * silently turning "unmeasurable here" into an empty chart. Node has neither constraint, so the
 * set of measurable models is now the set of models that genuinely exist — NVIDIA NIM included.
 *
 * The rules are unchanged and non-negotiable:
 *  - Nothing is derived. TTFT is observed or the call failed.
 *  - A failed call produces **no sample**, so a failure can never be drawn as a reading.
 *  - A token count the provider did not report is marked `tokensEstimated`.
 */

import { readRateLimit } from './rateLimit.mjs';

/**
 * The prompt every measurement uses.
 *
 * Short and deterministic, so calls stay cheap and comparable between models — and **long enough
 * to time**.
 *
 * It used to ask for the numbers 1 to 20, about sixty tokens, and almost every provider delivered
 * that in a single chunk. The decode window — first content token to last — was then under 200 ms,
 * which is the floor below which a tokens-per-second figure is refused, so the speed column was
 * empty for almost every model: not because the measurement failed, but because there was no
 * window to divide by. Asking for a hundred numbers makes the answer long enough for a provider
 * that streams progressively to spread it over a window that can be timed.
 *
 * A provider that delivers the whole answer in one chunk still reports no speed, and that is the
 * honest answer: the stream really did arrive buffered.
 */
export const MEASUREMENT_PROMPT =
  'Reply with the numbers 1 to 100 separated by single spaces. Output nothing else.';

/**
 * How many tokens a measurement may produce.
 *
 * Enough for the hundred numbers above (~200 tokens), and no more: a measurement should be small
 * and quick, and the reader's own call is on their plan.
 */
export const MEASUREMENT_MAX_TOKENS = 256;

/** Caps a single measurement so a hung provider cannot stall a sweep. */
const MEASUREMENT_TIMEOUT_MS = 30_000;

/**
 * The narrowest decode window that can support a tokens-per-second figure.
 *
 * Mirrors `MIN_DECODE_WINDOW_MS` in `src/services/inferenceProbe.ts` — the browser path and this
 * one must abstain under the same condition, or the same model would report a speed when measured
 * from Node and none when measured from the page. A test asserts the two values match.
 */
export const MIN_DECODE_WINDOW_MS = 200;

/**
 * Our catalogue ids are internal labels, not provider model ids — `groq-llama-3.3-70b` is not a
 * Groq id and `deepseek-v3-direct` is not a DeepSeek one. Mirrors `toUpstreamModelId` in
 * `src/services/apiProber.ts`.
 */
export function deriveUpstreamId(modelId) {
  return modelId
    .replace(/^(?:groq|openrouter|or)-/, '')
    .replace(/-free$/, '')
    .replace(/__/g, '/');
}

/** Lowercase and strip separators, so `llama-3.3-70b` and `models/llama-3.3-70b` compare equal. */
export function normaliseModelId(id) {
  return id.toLowerCase().replace(/^models\//, '').replace(/[^a-z0-9]/g, '');
}

/**
 * Pick the id the provider actually expects.
 *
 * Matching stays deliberately strict — an exact normalised match, or a containment that is
 * *unique*. A looser match would silently measure a different model and file its numbers under
 * this one, which is worse than failing. When nothing matches safely the real candidates are
 * returned so the caller can show them.
 */
export async function resolveUpstreamId(model, apiKey, modelsUrl) {
  if (typeof model.upstreamModelId === 'string' && model.upstreamModelId !== '') {
    return { kind: 'explicit', id: model.upstreamModelId };
  }

  const derived = deriveUpstreamId(model.id);

  if (typeof modelsUrl !== 'string' || !modelsUrl.startsWith('http')) {
    return { kind: 'derived', id: derived };
  }

  let available = [];
  try {
    const response = await fetch(modelsUrl, {
      headers: { Authorization: `Bearer ${apiKey}`, accept: 'application/json' },
      signal: AbortSignal.timeout(8000)
    });
    if (response.ok) {
      const json = await response.json();
      available = Array.isArray(json?.data)
        ? json.data.map((entry) => (typeof entry?.id === 'string' ? entry.id : '')).filter(Boolean)
        : [];
    }
  } catch {
    // A missing list is not fatal — fall through and let the provider judge the derived id.
    available = [];
  }

  if (available.length === 0) return { kind: 'derived', id: derived };

  const target = normaliseModelId(derived);
  if (target === '') return { kind: 'derived', id: derived };

  const exact = available.find((id) => normaliseModelId(id) === target);
  if (exact) return { kind: 'resolved', id: exact };

  const containing = available.filter((id) => normaliseModelId(id).includes(target));
  if (containing.length === 1) return { kind: 'resolved', id: containing[0] };

  return {
    kind: 'unresolved',
    id: derived,
    candidates: (containing.length > 0 ? containing : available).slice(0, 8)
  };
}

/**
 * Walk an SSE body, invoking `onPayload` for each parsed `data:` frame.
 *
 * Chunks do not respect event boundaries — one read can end mid-JSON — so a trailing fragment is
 * held back until its blank-line terminator arrives. Splitting each raw chunk independently drops
 * anything that straddles a read boundary, which under-reports token counts.
 */
async function consumeSse(body, onPayload) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const event of events) {
      for (const line of event.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          onPayload(JSON.parse(payload));
        } catch {
          // A malformed frame is skipped rather than aborting a measurement we can still take.
        }
      }
    }
  }
}

function buildSample(model, acc, startedAt, rateLimit) {
  const totalMs = Math.max(1, Math.round(performance.now() - startedAt));

  if (acc.firstTokenAt === null) {
    return {
      ok: false,
      kind: 'failed',
      reason:
        'The stream finished without emitting any content, so time-to-first-token could not be observed.'
    };
  }

  const ttftMs = Math.round(acc.firstTokenAt);
  const tokensEstimated = acc.reportedTokens === null;
  const outputTokens = tokensEstimated
    ? Math.max(1, Math.round(acc.contentChars / 4))
    : acc.reportedTokens;

  // Output tokens over the decode window — first content token to last content token.
  //
  // Not `totalMs - ttftMs`: `totalMs` is read after the reader drains, so it also contains the
  // closing frame and the connection teardown. Those are not generation time, and on a short
  // completion they are a large fraction of the total, which understates the rate.
  const decodeWindowMs = Math.max(0, Math.round(acc.lastTokenAt - acc.firstTokenAt));

  // A rate needs a window wide enough to contain the tokens it divides. A zero-width window is
  // one burst; a *short* window is a buffered stream — 64 tokens against 83ms reads as 771 t/s
  // because only the tail of the stream is inside the window while the token count is the
  // provider's total. Below the floor the speed abstains and the time-to-first-token stands.
  // Mirrored in `src/services/inferenceProbe.ts`; a test fails if the two drift apart.
  const tokensPerSec =
    decodeWindowMs >= MIN_DECODE_WINDOW_MS
      ? Math.round(outputTokens / (decodeWindowMs / 1000))
      : null;

  const outputPrice = model.outputPerMillion;
  const costUsd =
    !tokensEstimated && typeof outputPrice === 'number'
      ? Number(((outputTokens / 1_000_000) * outputPrice).toFixed(8))
      : null;

  const sample = {
    at: new Date().toISOString(),
    ttftMs,
    totalMs,
    decodeWindowMs,
    outputTokens,
    tokensEstimated,
    tokensPerSec,
    costUsd,
    modelId: model.id,
    upstreamModelId: acc.upstreamModelId
  };

  // Omitted rather than defaulted. Most providers publish no rate-limit headers at all, and a
  // `null` here would force every reader to decide what it means. Absence already means the right
  // thing — not published — and it is the one value that can never be mistaken for "unlimited".
  if (rateLimit) sample.rateLimit = rateLimit;

  return { ok: true, sample };
}

/**
 * Guard against a provider answering HTTP 200 with a JSON error object instead of a stream.
 *
 * MiniMax's legacy path did exactly this — a rejected key came back as `200` with a JSON error
 * body — so a status check alone saw success and the failure only surfaced later as "the stream
 * produced no content", which points at the wrong cause. Returns null when the response is a
 * real stream.
 */
async function rejectNonStreamResponse(response) {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;

  const body = await response.text().catch(() => '');
  return {
    ok: false,
    kind: 'failed',
    reason: `The provider returned an error object instead of a stream${
      body ? `: ${body.replace(/\s+/g, ' ').slice(0, 320)}` : '.'
    }`
  };
}

function describeError(err) {
  if (err instanceof Error) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      return `No response within ${MEASUREMENT_TIMEOUT_MS / 1000}s.`;
    }
    if (err.cause?.code) {
      return `Network error (${err.cause.code}): ${err.message}`;
    }
    return err.message;
  }
  return 'Unknown error.';
}

/** The `Authorization`-style headers each supported request shape needs. */
function authHeaders(apiFormat, apiKey) {
  if (apiFormat === 'anthropic') {
    return {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    };
  }
  return {
    'content-type': 'application/json',
    authorization: `Bearer ${apiKey}`
  };
}

/**
 * The body of the measurement call.
 *
 * `maxTokens` is the measurement's own budget by default: enough for the hundred numbers the
 * prompt asks for, and no more. The **server's recorder** asks for the same, because a
 * reasoning model can spend its whole budget thinking and emit no content at all — and a stream
 * with no content has no first token to time.
 *
 * `useCompletionTokens` names the budget the way the newer OpenAI models want it. Both names
 * are in use in the wild and neither is universal: `max_tokens` is what most OpenAI-compatible
 * providers expect, and `max_completion_tokens` is what the recent OpenAI models **reject**
 * `max_tokens` for. The name is therefore not a guess made here — the call is made, and if the
 * provider says the name is unsupported, the measurement is retried with the other one.
 */
function requestBody(apiFormat, upstreamId, maxTokens = MEASUREMENT_MAX_TOKENS, useCompletionTokens = false) {
  if (apiFormat === 'anthropic') {
    return {
      model: upstreamId,
      max_tokens: maxTokens,
      stream: true,
      messages: [{ role: 'user', content: MEASUREMENT_PROMPT }]
    };
  }
  return {
    model: upstreamId,
    messages: [{ role: 'user', content: MEASUREMENT_PROMPT }],
    [useCompletionTokens ? 'max_completion_tokens' : 'max_tokens']: maxTokens,
    stream: true,
    // Not every provider honours this, which is exactly why tokensEstimated exists.
    stream_options: { include_usage: true }
  };
}

/**
 * Does the provider's own answer say the budget parameter was the wrong name?
 *
 * The wording is the provider's, not ours: OpenAI says "Unsupported parameter: 'max_tokens' is
 * not supported with this model. Use 'max_completion_tokens' instead." A provider that wanted
 * the other name says the same thing the other way round. Both are a **rejected request**, so
 * nothing was generated and nothing was charged — the retry is free.
 */
function budgetParameterRejected(detail) {
  if (typeof detail !== 'string' || detail === '') return false;
  return /max_(?:completion_)?tokens/i.test(detail) && /unsupported|not supported|unrecognized|unknown|invalid/i.test(detail);
}

/**
 * Record a content delta.
 *
 * The first one fixes time-to-first-token; every one moves the last-token mark that closes the
 * decode window. Kept in raw fractional milliseconds rather than rounded, because rounding each
 * end before subtracting can turn a real window into a zero-width one.
 */
function markContent(acc, chars) {
  const elapsed = performance.now() - acc.startedAt;
  if (acc.firstTokenAt === null) acc.firstTokenAt = elapsed;
  acc.lastTokenAt = elapsed;
  acc.contentChars += chars;
}

/**
 * Pull TTFT and a token count out of a streamed frame.
 *
 * OpenAI-shaped streams carry `choices[0].delta.content`; Anthropic carries `delta.text` on
 * `content_block_delta` and cumulative usage on `message_delta`. Both are handled here so the
 * measurement below stays short.
 */
function readFrame(apiFormat, payload, acc) {
  if (apiFormat === 'anthropic') {
    const text = payload?.delta?.text;
    if (typeof text === 'string' && text.length > 0) markContent(acc, text.length);
    if (typeof payload?.usage?.output_tokens === 'number') {
      acc.reportedTokens = payload.usage.output_tokens;
    }
    return;
  }

  const delta = payload?.choices?.[0]?.delta?.content;
  if (typeof delta === 'string' && delta.length > 0) markContent(acc, delta.length);
  if (typeof payload?.usage?.completion_tokens === 'number') {
    acc.reportedTokens = payload.usage.completion_tokens;
  }
}

/**
 * Measure one model with a real streaming call.
 *
 * `model` is the catalogue entry as the browser knows it — id, endpoint, format, price. The
 * server keeps no catalogue of its own, so the two can never disagree about which model is being
 * measured. `apiKey` is resolved by the caller (request first, then `.env`).
 */
export async function measureModel({ model, apiKey, modelsUrl, maxTokens = MEASUREMENT_MAX_TOKENS }) {
  const apiFormat = model?.apiFormat;
  if (apiFormat !== 'openai' && apiFormat !== 'anthropic') {
    return {
      ok: false,
      kind: 'unsupported',
      reason: `This service speaks the OpenAI and Anthropic chat formats; ${model?.shortName ?? 'this model'} uses "${apiFormat}", which it cannot measure honestly.`
    };
  }

  if (typeof model.endpointUrl !== 'string' || !model.endpointUrl.startsWith('http')) {
    return {
      ok: false,
      kind: 'unsupported',
      reason: `${model?.shortName ?? 'This model'} has no callable HTTP endpoint in the catalogue.`
    };
  }

  const resolution = await resolveUpstreamId(model, apiKey, modelsUrl);
  if (resolution.kind === 'unresolved') {
    // The id this model resolves to is not in the provider's list. That is a fact, and it has a
    // likely cause worth naming: the model has been retired or renamed.
    //
    // This used to read "Could not match …", which describes a matching failure and sent the
    // reader looking for a bug in the app. The real case was Google's gemini-2.0-flash, shut down
    // on 2026-06-01 — the catalogue entry was stale, and the app had detected that correctly while
    // wording it as though it had malfunctioned.
    return {
      ok: false,
      kind: 'failed',
      reason:
        `${model.shortName} is not among the models ${model.providerName ?? 'this provider'} ` +
        `currently lists, so nothing was measured — it may have been retired or renamed. ` +
        `Measuring a different model and filing its numbers under this name would be worse than ` +
        `reporting nothing. The provider lists: ${resolution.candidates.join(', ')}`
    };
  }

  const startedAt = performance.now();
  const acc = {
    firstTokenAt: null,
    lastTokenAt: 0,
    contentChars: 0,
    reportedTokens: null,
    startedAt,
    upstreamModelId: resolution.id
  };

  /**
   * The call, with the budget parameter's name settled by the provider if it has an opinion.
   *
   * The first attempt uses `max_tokens`, which most OpenAI-compatible providers expect. If the
   * provider answers that the name is not supported by this model, the measurement is retried
   * once with `max_completion_tokens` — the name the recent OpenAI models require. The rejected
   * attempt generated nothing, so the retry costs nothing but a round trip.
   */
  async function call(useCompletionTokens) {
    const response = await fetch(model.endpointUrl, {
      method: 'POST',
      headers: authHeaders(apiFormat, apiKey),
      body: JSON.stringify(requestBody(apiFormat, resolution.id, maxTokens, useCompletionTokens)),
      signal: AbortSignal.timeout(MEASUREMENT_TIMEOUT_MS)
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      // A refused call still carries the headers, and a 429 is precisely when the reading matters
      // most: the request was rejected for lack of quota, and the response says how much is left
      // and when the window rolls over. The rule that a failed call produces no *sample* is
      // unchanged — no latency, no token count is invented from a refusal — but the headers are a
      // real observation, so they are reported alongside the failure instead of discarded.
      const rateLimit = readRateLimit((name) => response.headers.get(name));
      return {
        ok: false,
        kind: 'failed',
        reason: `HTTP ${response.status}${detail ? `: ${detail.replace(/\s+/g, ' ').slice(0, 320)}` : ''}`,
        ...(rateLimit ? { rateLimit } : {})
      };
    }

    // The caller's remaining quota, if this provider publishes it. Read off the live response
    // because these are headers, and a browser usually cannot see them — the same CORS wall that
    // makes this service exist. Null when the provider sent nothing, which is the common case.
    const rateLimit = readRateLimit((name) => response.headers.get(name));

    const notAStream = await rejectNonStreamResponse(response);
    if (notAStream) return notAStream;

    if (!response.body) {
      return { ok: false, kind: 'failed', reason: 'The response had no readable body, so no stream could be measured.' };
    }

    await consumeSse(response.body, (payload) => readFrame(apiFormat, payload, acc));
    return buildSample(model, acc, startedAt, rateLimit);
  }

  try {
    const first = await call(false);
    if (first.ok) return first;
    // The provider named the parameter it wanted. Try the other name once.
    if (
      apiFormat === 'openai' &&
      budgetParameterRejected(first.reason) &&
      /max_completion_tokens/i.test(first.reason)
    ) {
      return await call(true);
    }
    return first;
  } catch (err) {
    return { ok: false, kind: 'failed', reason: describeError(err) };
  }
}
