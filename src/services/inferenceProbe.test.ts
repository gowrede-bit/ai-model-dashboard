import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { measureModelWithKey, isMeasurableFormat, measurableTargets, MIN_DECODE_WINDOW_MS } from './inferenceProbe';
import { API_KEYS_STORAGE_KEY } from './apiProber';
import { clearModelListCache } from './modelIdResolver';
import { makeModel, makeRegistryModel } from '../test/makeModel';
import type { AIModel } from '../types/model';

/**
 * A streaming SSE response built from the given raw chunks, delivered one read at a time with a
 * gap between them.
 *
 * The gap is not decoration. Enqueuing every frame in a single tick would put every content token
 * at the same instant, collapsing the decode window to zero — a stream no provider actually
 * produces, and one that would make the throughput assertions meaningless.
 */
function sseResponse(chunks: string[], status = 200, gapMs = 4): Response {
  const encoder = new TextEncoder();
  let index = 0;
  // `highWaterMark: 0` makes the producer wait for a reader before each frame. Without it the
  // stream can run ahead and buffer every frame while the test worker is busy, so the reader sees
  // them in one burst and the decode window collapses to zero. That was a real source of flaky
  // throughput assertions under the full suite, not a production bug.
  const body = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (index >= chunks.length) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(chunks[index++]));
        await new Promise((resolve) => setTimeout(resolve, gapMs));
      }
    },
    { highWaterMark: 0 }
  );
  return new Response(body, { status, headers: { 'Content-Type': 'text/event-stream' } });
}

/** Pretend the user has saved a key for one provider. */
function withKey(providerId: string, key = 'test-key'): void {
  vi.stubGlobal('localStorage', {
    getItem: (name: string) =>
      name === API_KEYS_STORAGE_KEY ? JSON.stringify({ [providerId]: key }) : null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {}
  });
}

const openAiDelta = (content: string) =>
  `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;

afterEach(() => {
  vi.unstubAllGlobals();
});

// The model-list cache is module-level, so it must not carry a provider's list between cases.
beforeEach(() => clearModelListCache());

describe('isMeasurableFormat', () => {
  it('accepts the two formats the app can speak', () => {
    expect(isMeasurableFormat(makeModel({ apiFormat: 'openai' }))).toBe(true);
    expect(isMeasurableFormat(makeModel({ apiFormat: 'anthropic' }))).toBe(true);
  });

  it('rejects formats it cannot speak honestly', () => {
    expect(isMeasurableFormat(makeModel({ apiFormat: 'custom' }))).toBe(false);
    expect(isMeasurableFormat(makeModel({ apiFormat: 'google' }))).toBe(false);
  });
});

/**
 * The set a measurement run would actually target.
 *
 * The header count and the batch action both read this, so a drift between "Measure 7 free" and
 * the seven models the run actually calls is impossible rather than merely unlikely. The critical
 * property is the first test: a paid model must never reach the batch, which runs one real call
 * per model.
 */
describe('measurableTargets', () => {
  const pricing = (inputPerMillion: number, outputPerMillion: number) => ({
    freeTier: inputPerMillion === 0,
    freeTierDescription: 'test',
    inputPerMillion,
    outputPerMillion,
    priceSource: 'publisher' as const
  });

  const free = (id: string, providerId: AIModel['providerId'] = 'groq') =>
    makeModel({ id, providerId, apiFormat: 'openai', pricing: pricing(0, 0) });

  const paid = (id: string, providerId: AIModel['providerId'] = 'groq') =>
    makeModel({ id, providerId, apiFormat: 'openai', pricing: pricing(0.15, 0.6) });

  const options = (over: Partial<Parameters<typeof measurableTargets>[1]> = {}) => ({
    keyedProviders: new Set<AIModel['providerId']>(['groq']),
    serviceAvailable: false,
    freeOnly: true,
    ...over
  });

  it('never includes a paid model, however many keys are configured', () => {
    // The batch runs one real call per model. A paid model reaching it spends the user's money
    // without them choosing which model to spend it on.
    const targets = measurableTargets([free('free-one'), paid('paid-one')], options());
    expect(targets.map((m) => m.id)).toEqual(['free-one']);
  });

  it('includes every free model it can reach', () => {
    const targets = measurableTargets(
      [free('a'), free('b'), free('c')],
      options()
    );
    expect(targets.map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });

  it('excludes a free model whose gateway has no key', () => {
    const targets = measurableTargets([free('a'), free('b', 'openai')], options());
    expect(targets.map((m) => m.id)).toEqual(['a']);
  });

  it('excludes a free model whose format cannot be spoken', () => {
    const unspoken = makeModel({ id: 'custom', apiFormat: 'custom', pricing: pricing(0, 0) });
    expect(measurableTargets([free('a'), unspoken], options()).map((m) => m.id)).toEqual(['a']);
  });

  it('still excludes a browser-blocked provider when no service is running', () => {
    const blocked = makeModel({
      id: 'blocked',
      providerId: 'nvidia_nim',
      apiFormat: 'openai',
      pricing: pricing(0, 0)
    });
    const withNvidiaKey = options({ keyedProviders: new Set<AIModel['providerId']>(['nvidia_nim']) });

    // A key is not enough: NVIDIA NIM sends no CORS headers, so the browser cannot read its
    // responses however well configured it is. Only the local service can reach it.
    expect(measurableTargets([blocked], withNvidiaKey)).toEqual([]);
    expect(measurableTargets([blocked], { ...withNvidiaKey, serviceAvailable: true })).toHaveLength(1);
  });

  it('includes paid models only when the free restriction is lifted', () => {
    // The per-model button covers a deliberate paid measurement; the batch does not.
    const targets = measurableTargets([free('a'), paid('b')], options({ freeOnly: false }));
    expect(targets.map((m) => m.id)).toEqual(['a', 'b']);
  });
});

describe('measureModelWithKey — preconditions', () => {
  it('reports a missing key rather than attempting a call', async () => {
    // No localStorage stub at all: getUserApiKeys falls back to {}.
    const outcome = await measureModelWithKey(makeModel());
    expect(outcome.kind).toBe('no-key');
  });

  it('takes the key set from its caller, so an adopted vault key is usable', async () => {
    // Storage is deliberately empty. The argument is App's adopted set, and it must be the one
    // the function consults — otherwise a key the header shows can still read as missing here.
    const outcome = await measureModelWithKey(makeModel({ apiFormat: 'custom' }), {
      groq: 'explicit-key'
    });
    expect(outcome.kind).toBe('unsupported');
  });

  it('reports an unsupported format instead of guessing at the request shape', async () => {
    withKey('groq');
    const outcome = await measureModelWithKey(makeModel({ apiFormat: 'custom' }));
    expect(outcome.kind).toBe('unsupported');
  });

  it('reports a model with no callable endpoint', async () => {
    withKey('groq');
    const outcome = await measureModelWithKey(makeModel({ endpointUrl: 'not-a-url' }));
    expect(outcome.kind).toBe('unsupported');
  });
});

describe('measureModelWithKey — a listing served by a gateway', () => {
  /**
   * Records every request, answering the model list with the gateway's own ids and everything
   * else with a stream. The list matters: it is fetched from the *serving* provider, and the
   * resolved id has to come from that id space.
   */
  const recordCalls = (modelsList: string[] = ['openai/gpt-4o-mini']) => {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push({ url: String(url), init });
        if (String(url).endsWith('/models')) {
          return new Response(JSON.stringify({ data: modelsList.map((id) => ({ id })) }), {
            status: 200
          });
        }
        return sseResponse([openAiDelta('1 '), 'data: [DONE]\n\n']);
      })
    );
    return calls;
  };

  it('calls the gateway endpoint with the gateway key, and resolves the id in the gateway id space', async () => {
    withKey('openrouter', 'or-key');
    const calls = recordCalls();

    const outcome = await measureModelWithKey(makeRegistryModel());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.upstreamModelId).toBe('openai/gpt-4o-mini');

    // OpenAI's own list could never contain `openai/gpt-4o-mini` — that is OpenRouter's id for
    // the model — so asking OpenAI was never going to resolve, and the derived id only ever
    // meant anything at OpenRouter.
    expect(calls.map((c) => c.url)).toContain('https://openrouter.ai/api/v1/models');

    const chat = calls.find((c) => c.url.endsWith('/chat/completions'));
    expect(chat?.url).toBe('https://openrouter.ai/api/v1/chat/completions');
    const headers = (chat?.init?.headers ?? {}) as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer or-key');
  });

  it('refuses to send the publisher key to the gateway, and names the key that is missing', async () => {
    // An OpenAI key alone cannot measure this listing. Sending it to OpenRouter would fail and
    // would hand a credential to a host it does not belong to, so the call is never attempted.
    withKey('openai', 'sk-publisher-key');
    const calls = recordCalls();

    const outcome = await measureModelWithKey(makeRegistryModel());

    expect(outcome.kind).toBe('no-key');
    expect(calls).toHaveLength(0);
    if (outcome.kind !== 'no-key') return;
    expect(outcome.reason).toContain('OpenRouter');
  });
});

describe('measureModelWithKey — OpenAI-compatible', () => {
  const model = (over: Partial<AIModel> = {}) =>
    makeModel({ id: 'm', providerId: 'groq', ...over });

  it('retries with the budget parameter the provider names', async () => {
    // The recent OpenAI models reject `max_tokens` by name and ask for `max_completion_tokens`.
    // The rejected request generated nothing, so the retry costs nothing but a round trip — and
    // without it the reader cannot measure those models at all.
    withKey('groq');
    const bodies: Record<string, unknown>[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        // The model list is fetched first, to resolve the id; only the chat call has a body.
        if (!init?.body) {
          return new Response(JSON.stringify({ data: [{ id: 'm' }] }), { status: 200 });
        }
        const body = JSON.parse(String(init.body)) as Record<string, unknown>;
        bodies.push(body);
        if (body.max_tokens !== undefined) {
          return new Response(
            JSON.stringify({
              error: {
                message:
                  "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.",
                type: 'invalid_request_error',
                param: 'max_tokens'
              }
            }),
            { status: 400, headers: { 'content-type': 'application/json' } }
          );
        }
        return sseResponse([
          openAiDelta('1 '),
          `data: ${JSON.stringify({ choices: [{ delta: {} }], usage: { completion_tokens: 20 } })}\n\n`,
          'data: [DONE]\n\n'
        ], 200, 250);
      })
    );

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    expect(bodies).toHaveLength(2);
    expect(bodies[0].max_tokens).toBeGreaterThan(0);
    expect(bodies[1].max_completion_tokens).toBeGreaterThan(0);
    expect(bodies[1].max_tokens).toBeUndefined();
  });

  it('does not retry a failure that has nothing to do with the parameter name', async () => {
    withKey('groq');
    const calls: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        // The model list is fetched first, to resolve the id; only the chat call has a body.
        if (!init?.body) {
          return new Response(JSON.stringify({ data: [{ id: 'm' }] }), { status: 200 });
        }
        calls.push(init.body);
        return new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), {
          status: 401,
          headers: { 'content-type': 'application/json' }
        });
      })
    );

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('failed');
    // One call, not two: a refused key is not a naming problem.
    expect(calls).toHaveLength(1);
  });

  it('measures TTFT, tokens and decode speed from a real stream', async () => {
    withKey('groq');
    // A gap wide enough to clear `MIN_DECODE_WINDOW_MS`: this test is about a streamed completion,
    // and the abstention case has its own test below.
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        openAiDelta('1 '),
        openAiDelta('2 '),
        `data: ${JSON.stringify({ choices: [{ delta: {} }], usage: { completion_tokens: 20 } })}\n\n`,
        'data: [DONE]\n\n'
      ], 200, 250)
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(outcome.sample.outputTokens).toBe(20);
    expect(outcome.sample.tokensEstimated).toBe(false);
    expect(outcome.sample.tokensPerSec).toBeGreaterThan(0);
    expect(outcome.sample.modelId).toBe('m');
  });

  it('derives the rate from the decode window, not from the whole request', async () => {
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        openAiDelta('1 '),
        openAiDelta('2 '),
        openAiDelta('3 '),
        `data: ${JSON.stringify({ choices: [{ delta: {} }], usage: { completion_tokens: 12 } })}\n\n`,
        'data: [DONE]\n\n'
      ], 200, 120)
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    const sample = outcome.sample;

    // The window is first content token to last content token, and the rate is the token count
    // over it. Asserted as an identity rather than a fixed number, so it does not depend on how
    // fast the machine happens to be.
    expect(sample.decodeWindowMs).toBeGreaterThanOrEqual(MIN_DECODE_WINDOW_MS);
    expect(sample.tokensPerSec).toBe(
      Math.round(sample.outputTokens / ((sample.decodeWindowMs as number) / 1000))
    );

    // The request total is strictly larger: it also spans the closing frame and the teardown,
    // which is exactly why it is not the denominator.
    expect(sample.totalMs).toBeGreaterThanOrEqual(sample.ttftMs + (sample.decodeWindowMs as number));
  });

  it('abstains from a rate when the window is too short to hold the tokens it divides', async () => {
    // The case that produced a 771 t/s reading in the wild: 64 output tokens against an 83ms
    // window. The stream was buffered, so the window covers only the tail while the token count is
    // the provider's usage total. Below the floor the honest answer is no rate — and the TTFT is
    // still a real observation, so the sample is kept.
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        openAiDelta('1 '),
        openAiDelta('2 '),
        `data: ${JSON.stringify({ choices: [{ delta: {} }], usage: { completion_tokens: 20 } })}\n\n`,
        'data: [DONE]\n\n'
      ])
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;

    // A window exists — this is not the one-burst case — it is simply too narrow.
    expect(outcome.sample.decodeWindowMs).toBeGreaterThan(0);
    expect(outcome.sample.decodeWindowMs).toBeLessThan(MIN_DECODE_WINDOW_MS);
    expect(outcome.sample.tokensPerSec).toBeNull();
    expect(outcome.sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(outcome.sample.outputTokens).toBe(20);
  });

  it('reports no rate at all when the whole completion arrives in one burst', async () => {
    // Not every provider streams token by token. With the first and last content token at the same
    // instant there is no decode window and therefore no rate — and dividing by a 1ms guard would
    // invent an enormous one that flattens every real point on the chart.
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        `data: ${JSON.stringify({ choices: [{ delta: { content: '1 2 3 4 5' } }], usage: { completion_tokens: 5 } })}\n\n`,
        'data: [DONE]\n\n'
      ])
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.decodeWindowMs).toBe(0);
    expect(outcome.sample.tokensPerSec).toBeNull();
    // The TTFT is still a real observation, so the sample is kept rather than discarded.
    expect(outcome.sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(outcome.sample.outputTokens).toBe(5);
  });

  it('parses an event split across two reads', async () => {
    // Chunks do not respect event boundaries. The old playground split each raw chunk
    // independently and silently dropped anything straddling a read.
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        'data: {"choices":[{"delta":{"content":"1"}}]}\n',
        '\ndata: {"choices":[{"delta":{"content":"2"}}],"usage":{"completion_tokens":2}}\n\n'
      ])
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    // Both deltas were seen, so the reported usage was picked up rather than the first event only.
    expect(outcome.sample.outputTokens).toBe(2);
  });

  it('flags an estimated token count when the provider reports no usage', async () => {
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([openAiDelta('12345678'), openAiDelta('12345678'), 'data: [DONE]\n\n'])
    ));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.tokensEstimated).toBe(true);
    // 16 characters at ~4 chars per token.
    expect(outcome.sample.outputTokens).toBe(4);
    // An estimate must never be turned into a cost figure.
    expect(outcome.sample.costUsd).toBeNull();
  });

  it('computes cost only from a reported token count and a published price', async () => {
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      sseResponse([
        openAiDelta('hello'),
        `data: ${JSON.stringify({ usage: { completion_tokens: 1_000_000 } })}\n\n`
      ])
    ));

    const outcome = await measureModelWithKey(
      model({ pricing: { freeTier: false, freeTierDescription: 'paid', outputPerMillion: 2.5, priceSource: 'publisher' } })
    );

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.costUsd).toBeCloseTo(2.5, 6);
  });

  it('returns a failure, not a sample, when the request is rejected', async () => {
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('invalid api key', { status: 401 })));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('failed');
    if (outcome.kind !== 'failed') return;
    expect(outcome.reason).toContain('401');
  });

  it('returns a failure when the stream carries no content', async () => {
    // A stream that emits nothing cannot produce a TTFT, and inventing one would be the whole
    // class of bug this app exists to avoid.
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () => sseResponse(['data: [DONE]\n\n'])));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('failed');
  });

  it('names CORS as the likely cause when the request never reaches the provider', async () => {
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));

    const outcome = await measureModelWithKey(model());

    expect(outcome.kind).toBe('failed');
    if (outcome.kind !== 'failed') return;
    expect(outcome.reason).toMatch(/CORS/);
  });
});

describe('measureModelWithKey — Anthropic', () => {
  const anthropicModel = () =>
    makeModel({
      id: 'claude-3-5-sonnet',
      providerId: 'anthropic',
      apiFormat: 'anthropic',
      endpointUrl: 'https://api.anthropic.com/v1/messages',
      upstreamModelId: 'claude-3-5-sonnet-latest'
    });

  it('reads the Anthropic event shape and sends the required headers', async () => {
    withKey('anthropic');
    const fetchMock = vi.fn(async () =>
      sseResponse([
        `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: '1 2 3' } })}\n\n`,
        `data: ${JSON.stringify({ type: 'message_delta', usage: { output_tokens: 42 } })}\n\n`
      ])
    );
    vi.stubGlobal('fetch', fetchMock);

    const outcome = await measureModelWithKey(anthropicModel());

    expect(outcome.kind).toBe('measured');
    if (outcome.kind !== 'measured') return;
    expect(outcome.sample.outputTokens).toBe(42);
    expect(outcome.sample.tokensEstimated).toBe(false);

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['x-api-key']).toBe('test-key');
    expect(headers['anthropic-version']).toBe('2023-06-01');
    // Without this Anthropic refuses browser-originated requests outright.
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');
  });

  it('sends the explicit upstream model id rather than our internal one', async () => {
    withKey('anthropic');
    const fetchMock = vi.fn(async () => sseResponse(['data: [DONE]\n\n']));
    vi.stubGlobal('fetch', fetchMock);

    await measureModelWithKey(anthropicModel());

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe('claude-3-5-sonnet-latest');
  });
});

describe('measureModelWithKey — known endpoint limitations', () => {
  it('refuses a provider that blocks browser calls, without spending a request', async () => {
    // Verified live: NVIDIA NIM sends no Access-Control-Allow-Origin on either the preflight or
    // the response, so a browser cannot read the reply and no key changes that. Better to say so
    // than to let the user watch a doomed request and blame their key.
    withKey('nvidia_nim');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const outcome = await measureModelWithKey(
      makeModel({
        id: 'n',
        providerId: 'nvidia_nim',
        endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions'
      })
    );

    expect(outcome.kind).toBe('unsupported');
    if (outcome.kind !== 'unsupported') return;
    expect(outcome.reason).toMatch(/CORS/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces a provider error object that arrives with HTTP 200', async () => {
    // MiniMax's legacy path answered a rejected key with 200 and an error body, so a status-code
    // check alone saw success and the real cause only surfaced as "the stream was empty".
    withKey('groq');
    vi.stubGlobal('fetch', vi.fn(async () =>
      new Response(
        JSON.stringify({ base_resp: { status_code: 1004, status_msg: 'login fail' } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    ));

    const outcome = await measureModelWithKey(makeModel({ id: 'm', providerId: 'groq' }));

    expect(outcome.kind).toBe('failed');
    if (outcome.kind !== 'failed') return;
    expect(outcome.reason).toContain('error object');
    expect(outcome.reason).toContain('1004');
  });

  it('refuses to guess a model id, and shows what the provider actually offers', async () => {
    // The catalogue's ids are internal labels. Sending `groq-llama-3.3-70b` produces
    // "model not found", so the provider's own list is consulted first — and when nothing
    // matches safely, the real ids are handed back instead of a guess being made.
    withKey('groq');
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) => {
      urls.push(String(url));
      return new Response(JSON.stringify({ data: [{ id: 'mixtral-8x7b-32768' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }));

    const outcome = await measureModelWithKey(
      makeModel({ id: 'groq-llama-3.3-70b', providerId: 'groq' })
    );

    expect(outcome.kind).toBe('failed');
    if (outcome.kind !== 'failed') return;
    expect(outcome.reason).toContain('mixtral-8x7b-32768');
    // Only the model-list request went out — no doomed inference call was made.
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('/models');
  });
});
