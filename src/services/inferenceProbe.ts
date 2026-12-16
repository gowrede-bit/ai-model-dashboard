import type { AIModel, InferenceSample, KeyRateLimit, ProviderId } from '../types/model';
import { getUserApiKeys, servingProviderId, servingProviderName } from './apiProber';
import type { UserApiKeys } from './apiProber';
import { resolveUpstreamModelId } from './modelIdResolver';
import { isFreeToCall } from './metricSelectors';

/**
 * Real per-model measurement.
 *
 * The gateway probe in `providerStatusService` measures the round trip to a provider's status
 * endpoint, which tells you nothing about a specific model and cannot observe time-to-first-token
 * or decode speed. This module instead makes an actual streaming inference call with the user's
 * own key and records what happened.
 *
 * The rules that matter:
 *  - Nothing is derived. TTFT is the moment the first content delta arrived, and throughput is
 *    measured over the generation window.
 *  - A call that fails produces **no sample at all**, so a failure can never look like a reading.
 *  - When the provider returns no usage block, the token count is marked `tokensEstimated` rather
 *    than passed off as reported.
 *  - Formats we cannot speak are reported as unsupported rather than attempted and fudged.
 */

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
 * Enough for the hundred numbers above (~200 tokens), and no more. Mirrors
 * `MEASUREMENT_MAX_TOKENS` in `server/inferenceMeasure.mjs` — the browser path and the server's
 * must ask for the same, or the same model would be measured two different ways.
 */
export const MEASUREMENT_MAX_TOKENS = 256;

/** Caps a single measurement so a hung provider cannot stall a sweep. */
const MEASUREMENT_TIMEOUT_MS = 30_000;

/**
 * The narrowest decode window that can support a tokens-per-second figure.
 *
 * A rate is tokens divided by the time they took. If the window is shorter than a few frames of
 * streaming, it is not measuring generation — it is measuring how fast the provider flushed its
 * buffer. The real case that set this number: a free OpenRouter model reported 64 output tokens
 * against an 83ms window, which reads as 771 t/s. 200ms is comfortably above a buffered flush and
 * far below any genuine completion long enough to time.
 *
 * Below it the sample is still kept — `ttftMs`, `totalMs` and the token count are all real — and
 * only `tokensPerSec` abstains. Mirrored in `server/inferenceMeasure.mjs` for the local service
 * path; a test fails if the two drift apart.
 */
export const MIN_DECODE_WINDOW_MS = 200;

/**
 * Providers verified to send **no** `Access-Control-Allow-Origin`, on either the preflight or the
 * response.
 *
 * Checked live with an `OPTIONS` preflight and a real `POST` carrying an `Origin` header: NVIDIA
 * NIM answered both without a single CORS header, so a browser cannot read its response at all
 * and no API key changes that. Reported up front rather than letting the user watch a doomed
 * request fail and assume their key was wrong.
 *
 * Every other provider in the catalogue was verified to permit browser calls. If this list ever
 * grows, the honest fix is a small server-side proxy, not a workaround in the client.
 */
const BROWSER_BLOCKED_PROVIDERS: Partial<Record<ProviderId, string>> = {
  nvidia_nim:
    'NVIDIA NIM sends no CORS headers, so a browser cannot read its responses. This is a limitation of the endpoint rather than of your key — it needs a server-side or local proxy.'
};

/**
 * Guard against a provider answering HTTP 200 with a JSON error object instead of a stream.
 *
 * MiniMax's legacy path did exactly this: a rejected key came back as `200` with
 * `{"base_resp":{"status_code":1004,...}}`, so a status-code check alone saw success and the
 * failure only surfaced later as "the stream produced no content" — a misleading explanation for
 * what was really an auth error. Returns null when the response looks like a real stream.
 */
async function rejectNonStreamResponse(response: Response): Promise<MeasurementOutcome | null> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;

  const body = await response.text().catch(() => '');
  return {
    kind: 'failed',
    reason: `The provider returned an error object instead of a stream${
      body ? `: ${body.replace(/\s+/g, ' ').slice(0, 320)}` : '.'
    }`
  };
}

export type MeasurementOutcome =
  | { kind: 'measured'; sample: InferenceSample }
  | { kind: 'no-key'; reason: string }
  | { kind: 'unsupported'; reason: string }
  /**
   * `rateLimit` rides along on a refusal when the provider sent the headers anyway. A 429 is the
   * moment the remaining quota matters most, so the reading is not thrown away with the failure.
   */
  | { kind: 'failed'; reason: string; rateLimit?: KeyRateLimit };

function describeError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      return `No response within ${MEASUREMENT_TIMEOUT_MS / 1000}s.`;
    }
    // A browser-side CORS refusal surfaces as an opaque TypeError, which is by far the most
    // common failure here, so name the likely cause rather than saying "failed to fetch".
    if (err.name === 'TypeError') {
      return 'Request blocked before a response arrived — most often the provider does not allow direct browser calls (CORS), or the key is not valid for this endpoint.';
    }
    return err.message;
  }
  return 'Unknown error.';
}

/**
 * Walk an SSE body, yielding each parsed `data:` payload.
 *
 * Chunks do not respect event boundaries — a single read can end mid-JSON — so the trailing
 * fragment is kept in a buffer until its terminating blank line arrives. The previous playground
 * implementation split each raw chunk independently and silently dropped anything that straddled
 * a read boundary.
 */
async function consumeSse(
  body: ReadableStream<Uint8Array>,
  onPayload: (payload: Record<string, unknown>) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    // The last element is an incomplete event; keep it for the next read.
    buffer = events.pop() ?? '';

    for (const event of events) {
      for (const line of event.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          onPayload(JSON.parse(payload) as Record<string, unknown>);
        } catch {
          // A malformed frame is skipped rather than aborting a measurement we can still take.
        }
      }
    }
  }
}

interface StreamAccumulator {
  /** Elapsed ms at the first content token, or null until one arrives. */
  firstTokenAt: number | null;
  /** Elapsed ms at the most recent content token. The end of the decode window. */
  lastTokenAt: number;
  contentChars: number;
  reportedTokens: number | null;
}

/**
 * Record a content delta.
 *
 * The first one fixes time-to-first-token; every one moves the last-token mark that closes the
 * decode window. Kept in raw fractional milliseconds rather than rounded, because rounding each
 * end before subtracting can turn a real window into a zero-width one.
 */
function markContent(acc: StreamAccumulator, startedAt: number, chars: number): void {
  const elapsed = performance.now() - startedAt;
  if (acc.firstTokenAt === null) acc.firstTokenAt = elapsed;
  acc.lastTokenAt = elapsed;
  acc.contentChars += chars;
}

function buildSample(
  model: AIModel,
  acc: StreamAccumulator,
  startedAt: number,
  upstreamModelId: string
): MeasurementOutcome {
  const totalMs = Math.max(1, Math.round(performance.now() - startedAt));

  if (acc.firstTokenAt === null) {
    return {
      kind: 'failed',
      reason:
        'The stream finished without emitting any content, so time-to-first-token could not be observed.'
    };
  }

  const ttftMs = Math.round(acc.firstTokenAt);
  const tokensEstimated = acc.reportedTokens === null;
  const outputTokens = tokensEstimated
    ? Math.max(1, Math.round(acc.contentChars / 4))
    : (acc.reportedTokens as number);

  // Output tokens over the decode window — first content token to last content token.
  //
  // Not `totalMs - ttftMs`: `totalMs` is read after the reader drains, so it also contains the
  // closing frame and the connection teardown. Those are not generation time, and on a short
  // completion they are a large fraction of the total, which understates the rate.
  const decodeWindowMs = Math.max(0, Math.round(acc.lastTokenAt - acc.firstTokenAt));

  // A rate needs a window wide enough to contain the tokens it divides.
  //
  // Two ways this goes wrong, and both produce a number that looks measured:
  //  - a zero-width window (one burst) — dividing by a 1ms guard invents an enormous rate;
  //  - a *short* window from a buffered stream. Measured on a real free-tier call: 64 output
  //    tokens against an 83ms window is 771 t/s, because the provider delivered the whole
  //    completion in a couple of frames, so `lastTokenAt - firstTokenAt` covers only the tail
  //    while `outputTokens` is the provider's usage total. No model writes 771 t/s.
  //
  // Below the floor the honest answer is no reading, not a fast-looking one: time-to-first-token
  // is still real and is still recorded, so the call is not wasted — only the speed abstains.
  // Keep in step with `server/inferenceMeasure.mjs`; `measurementThresholds.test.ts` fails if the
  // two disagree.
  const tokensPerSec =
    decodeWindowMs >= MIN_DECODE_WINDOW_MS
      ? Math.round(outputTokens / (decodeWindowMs / 1000))
      : null;

  // Cost is only claimed when both the token count and the published price are real.
  const outputPrice = model.pricing.outputPerMillion;
  const costUsd =
    !tokensEstimated && typeof outputPrice === 'number'
      ? Number(((outputTokens / 1_000_000) * outputPrice).toFixed(8))
      : null;

  return {
    kind: 'measured',
    sample: {
      at: new Date().toISOString(),
      ttftMs,
      totalMs,
      decodeWindowMs,
      outputTokens,
      tokensEstimated,
      tokensPerSec,
      costUsd,
      modelId: model.id,
      // Records which provider id was actually called, so a measurement can never be attributed
      // to a model the provider was not asked for.
      upstreamModelId
    }
  };
}

/**
 * Does the provider's own answer say the budget parameter was the wrong name?
 *
 * The wording is the provider's: OpenAI says "Unsupported parameter: 'max_tokens' is not
 * supported with this model. Use 'max_completion_tokens' instead." A rejected request generated
 * nothing, so the retry with the other name costs nothing but a round trip.
 */
function budgetParameterRejected(detail: string): boolean {
  if (!detail) return false;
  return /max_(?:completion_)?tokens/i.test(detail) && /unsupported|not supported|unrecognized|unknown|invalid/i.test(detail);
}

async function measureOpenAiCompatible(
  model: AIModel,
  apiKey: string,
  upstreamId: string
): Promise<MeasurementOutcome> {
  const startedAt = performance.now();
  /**
   * The call, with the budget parameter's name settled by the provider if it has an opinion.
   *
   * The first attempt uses `max_tokens`, which most OpenAI-compatible providers expect. If the
   * provider answers that the name is not supported by this model, the measurement is retried
   * once with `max_completion_tokens` — the name the recent OpenAI models require.
   */
  const call = async (useCompletionTokens: boolean): Promise<MeasurementOutcome> => {
    try {
      const response = await fetch(model.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: upstreamId,
          messages: [{ role: 'user', content: MEASUREMENT_PROMPT }],
          [useCompletionTokens ? 'max_completion_tokens' : 'max_tokens']: MEASUREMENT_MAX_TOKENS,
          stream: true,
          // Not every provider honours this, which is exactly why tokensEstimated exists.
          stream_options: { include_usage: true }
        }),
        signal: AbortSignal.timeout(MEASUREMENT_TIMEOUT_MS)
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        return {
          kind: 'failed',
          reason: `HTTP ${response.status}${detail ? `: ${detail.replace(/\s+/g, ' ').slice(0, 320)}` : ''}`
        };
      }
      const notAStream = await rejectNonStreamResponse(response);
      if (notAStream) return notAStream;

      if (!response.body) {
        return { kind: 'failed', reason: 'The response had no readable body, so no stream could be measured.' };
      }

      const acc: StreamAccumulator = { firstTokenAt: null, lastTokenAt: 0, contentChars: 0, reportedTokens: null };

      await consumeSse(response.body, (payload) => {
        const choices = payload.choices as { delta?: { content?: unknown } }[] | undefined;
        const delta = choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) markContent(acc, startedAt, delta.length);
        const usage = payload.usage as { completion_tokens?: unknown } | undefined;
        if (typeof usage?.completion_tokens === 'number') acc.reportedTokens = usage.completion_tokens;
      });

      return buildSample(model, acc, startedAt, upstreamId);
    } catch (err) {
      return { kind: 'failed', reason: describeError(err) };
    }
  };

  const first = await call(false);
  if (first.kind !== 'failed') return first;
  // The provider named the parameter it wanted. Try the other name once.
  if (budgetParameterRejected(first.reason) && /max_completion_tokens/i.test(first.reason)) {
    return call(true);
  }
  return first;
}

async function measureAnthropic(
  model: AIModel,
  apiKey: string,
  upstreamId: string
): Promise<MeasurementOutcome> {
  const startedAt = performance.now();
  try {
    const response = await fetch(model.endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        // Anthropic refuses browser-originated requests unless this is set explicitly.
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: upstreamId,
        max_tokens: MEASUREMENT_MAX_TOKENS,
        stream: true,
        messages: [{ role: 'user', content: MEASUREMENT_PROMPT }]
      }),
      signal: AbortSignal.timeout(MEASUREMENT_TIMEOUT_MS)
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return {
        kind: 'failed',
        reason: `HTTP ${response.status}${detail ? `: ${detail.replace(/\s+/g, ' ').slice(0, 320)}` : ''}`
      };
    }
    const notAStream = await rejectNonStreamResponse(response);
    if (notAStream) return notAStream;

    if (!response.body) {
      return { kind: 'failed', reason: 'The response had no readable body, so no stream could be measured.' };
    }

    const acc: StreamAccumulator = { firstTokenAt: null, lastTokenAt: 0, contentChars: 0, reportedTokens: null };

    await consumeSse(response.body, (payload) => {
      // Anthropic emits `content_block_delta` with `delta.text`, then a `message_delta`
      // carrying cumulative usage — a different shape from OpenAI's `choices[].delta.content`.
      const delta = payload.delta as { text?: unknown } | undefined;
      if (typeof delta?.text === 'string' && delta.text.length > 0) {
        markContent(acc, startedAt, delta.text.length);
      }
      const usage = payload.usage as { output_tokens?: unknown } | undefined;
      if (typeof usage?.output_tokens === 'number') acc.reportedTokens = usage.output_tokens;
    });

    return buildSample(model, acc, startedAt, upstreamId);
  } catch (err) {
    return { kind: 'failed', reason: describeError(err) };
  }
}

/**
 * Measure one model with the key configured for its provider.
 *
 * Returns a discriminated outcome rather than null so the UI can say *why* nothing was measured —
 * "no key", "unsupported format" and "the call failed" are three different situations.
 */
export async function measureModelWithKey(
  model: AIModel,
  /**
   * The key set App holds, so a vault-adopted key is usable here even before this browser's own
   * copy has been read. Defaults to storage for callers outside the app shell.
   */
  keys: UserApiKeys = getUserApiKeys()
): Promise<MeasurementOutcome> {
  // The key belongs to whoever serves the model, not necessarily to its publisher — see
  // `servingProviderId`. Naming the serving provider in the failure message is the difference
  // between "add a key" and "add the *right* key".
  const apiKey = keys[servingProviderId(model)];

  if (!apiKey || !apiKey.trim()) {
    return {
      kind: 'no-key',
      reason: `No API key configured for ${servingProviderName(model)}${
        servingProviderId(model) === model.providerId
          ? ''
          : `, which serves this ${model.providerName} listing`
      }. Add one under "API Keys & Config" to measure this model.`
    };
  }

  if (!model.endpointUrl.startsWith('http')) {
    return {
      kind: 'unsupported',
      reason: `${model.shortName} has no callable HTTP endpoint in the catalogue.`
    };
  }

  // Checked before the key, because a key cannot help here.
  const browserBlocked = BROWSER_BLOCKED_PROVIDERS[servingProviderId(model)];
  if (browserBlocked) {
    return { kind: 'unsupported', reason: browserBlocked };
  }

  if (model.apiFormat !== 'openai' && model.apiFormat !== 'anthropic') {
    return {
      kind: 'unsupported',
      reason: `This app can speak the OpenAI and Anthropic chat formats; ${model.shortName} uses "${model.apiFormat}", which it cannot measure honestly.`
    };
  }

  // The catalogue id is an internal label, not necessarily the provider's id — see
  // `modelIdResolver`. Ask the provider's own list before sending anything.
  const resolution = await resolveUpstreamModelId(model, apiKey);

  if (resolution.kind === 'unresolved') {
    // Not in the provider's list. State that fact and name the likely cause — retired or renamed —
    // rather than describing it as a matching failure, which reads as a bug in the app. The real
    // case was Google's gemini-2.0-flash, shut down on 2026-06-01; the app detected it correctly
    // and then worded it as though it had malfunctioned.
    return {
      kind: 'failed',
      reason:
        `${model.shortName} is not among the models ${model.providerName ?? 'this provider'} ` +
        `currently lists, so nothing was measured — it may have been retired or renamed. ` +
        `Measuring a different model and filing its numbers under this name would be worse than ` +
        `reporting nothing. The provider lists: ${resolution.candidates.join(', ')}`
    };
  }

  if (model.apiFormat === 'anthropic') return measureAnthropic(model, apiKey, resolution.id);
  return measureOpenAiCompatible(model, apiKey, resolution.id);
}

/** Whether a model's format can be measured at all, regardless of whether a key is present. */
export function isMeasurableFormat(model: AIModel): boolean {
  return model.apiFormat === 'openai' || model.apiFormat === 'anthropic';
}

/**
 * Whether the provider permits a direct browser call.
 *
 * Used to keep the header's "Measure N" count honest: a provider that blocks CORS cannot be
 * measured no matter how many keys are configured, so counting it would promise something the
 * app cannot deliver.
 */
export function isBrowserCallable(model: AIModel): boolean {
  return BROWSER_BLOCKED_PROVIDERS[servingProviderId(model)] === undefined;
}

export interface MeasurableTargetOptions {
  /** Provider ids holding a key, in either the browser store or the service's `.env`. */
  keyedProviders: ReadonlySet<ProviderId>;
  /** True when the local measurement service is running. It reaches providers the browser cannot. */
  serviceAvailable: boolean;
  /**
   * Restrict to models whose published price is exactly zero.
   *
   * The batch action runs one real call per model, so without this it would spend money on
   * whichever models happen to be paid, without the user choosing which.
   */
  freeOnly?: boolean;
}

/**
 * The models a measurement run would actually target.
 *
 * Extracted because two places need the same answer — the header's "Measure N free" count and the
 * batch action itself — and a count that disagrees with the set it describes is worse than no
 * count. The button said "Measure 7" while the run measured a different 7 once, because the two
 * filters were written out separately and drifted.
 */
export function measurableTargets(models: AIModel[], options: MeasurableTargetOptions): AIModel[] {
  return models.filter((model) => {
    if (options.freeOnly && !isFreeToCall(model)) return false;
    if (!isMeasurableFormat(model)) return false;
    // The serving gateway's key, not the publisher's — a registry listing published by OpenAI is
    // served by OpenRouter and needs an OpenRouter key.
    if (!options.keyedProviders.has(servingProviderId(model))) return false;
    return options.serviceAvailable || isBrowserCallable(model);
  });
}
