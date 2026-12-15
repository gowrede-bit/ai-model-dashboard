import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  MIN_DECODE_WINDOW_MS,
  deriveUpstreamId,
  measureModel,
  normaliseModelId,
  resolveUpstreamId
} from './inferenceMeasure.mjs';

/**
 * The measurement contract, held to the same standard as the browser implementation it mirrors:
 * nothing is derived, and a failed call produces no sample at all.
 *
 * Plain JavaScript on purpose — these modules are `.mjs` so the service runs under bare `node`
 * with no build step, and the tests match what they import.
 */

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

const MODEL = {
  id: 'groq-llama-3.3-70b',
  shortName: 'Llama 3.3 70B',
  providerId: 'groq',
  providerName: 'Groq',
  endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
  apiFormat: 'openai',
  outputPerMillion: 0.79
};

/**
 * Build an SSE response from raw frame strings, delivered one read at a time with a gap between
 * them.
 *
 * The gap is not decoration. Enqueuing every frame in a single tick would put every content token
 * at the same instant, collapsing the decode window to zero — a stream no provider actually
 * produces, and one that would make the throughput assertions meaningless.
 *
 * `gapMs` is a parameter because the gap is now also the thing under test: below
 * `MIN_DECODE_WINDOW_MS` the measurement must abstain from a rate. The default 4ms is a buffered
 * flush; a test that wants a real rate passes a gap wide enough to clear the floor.
 */
function sseResponse(frames, status = 200, extraHeaders = {}, gapMs = 4) {
  const encoder = new TextEncoder();
  let index = 0;
  // Consumer-driven, like the browser test helper: no pre-buffering that could collapse the gap
  // between frames when the test worker is busy.
  const body = new ReadableStream(
    {
      async pull(controller) {
        if (index >= frames.length) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(frames[index++]));
        await new Promise((resolve) => setTimeout(resolve, gapMs));
      }
    },
    { highWaterMark: 0 }
  );
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/event-stream', ...extraHeaders }
  });
}

const OPENAI_FRAMES = [
  'data: {"choices":[{"delta":{"content":"1 2"}}]}\n\n',
  'data: {"choices":[{"delta":{"content":" 3 4"}}]}\n\n',
  'data: {"choices":[{"delta":{"content":" 5"}}],"usage":{"completion_tokens":5}}\n\n',
  'data: [DONE]\n\n'
];

describe('deriveUpstreamId', () => {
  it('strips our own namespacing rather than sending it to the provider', () => {
    expect(deriveUpstreamId('groq-llama-3.3-70b')).toBe('llama-3.3-70b');
    expect(deriveUpstreamId('or-deepseek__deepseek-r1:free')).toBe('deepseek/deepseek-r1:free');
    expect(deriveUpstreamId('gpt-4o')).toBe('gpt-4o');
  });
});

describe('normaliseModelId', () => {
  it('makes separators and the models/ prefix irrelevant', () => {
    expect(normaliseModelId('models/gemini-2.0-flash')).toBe(normaliseModelId('gemini_2.0_flash'));
    expect(normaliseModelId('llama-3.3-70b')).toBe('llama3370b');
  });
});

describe('resolveUpstreamId', () => {
  it('prefers a hand-set id over anything derived', async () => {
    const resolution = await resolveUpstreamId(
      { ...MODEL, upstreamModelId: 'claude-3-5-sonnet-latest' },
      'key',
      'https://example.test/models'
    );
    expect(resolution).toEqual({ kind: 'explicit', id: 'claude-3-5-sonnet-latest' });
  });

  it('falls back to the derived id when no model list is available', async () => {
    const resolution = await resolveUpstreamId(MODEL, 'key', undefined);
    expect(resolution).toEqual({ kind: 'derived', id: 'llama-3.3-70b' });
  });

  it('matches an id from the provider own list', async () => {
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: [{ id: 'llama-3.3-70b-versatile' }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        })
    );

    const resolution = await resolveUpstreamId(MODEL, 'key', 'https://api.groq.com/openai/v1/models');
    expect(resolution).toEqual({ kind: 'resolved', id: 'llama-3.3-70b-versatile' });
  });

  it('refuses to guess when several ids match', async () => {
    // Picking one would report a different model's numbers as this model's, which is worse than
    // failing. The real candidates are returned so the caller can show them.
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: [{ id: 'llama-3.3-70b-a' }, { id: 'llama-3.3-70b-b' }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        })
    );

    const resolution = await resolveUpstreamId(MODEL, 'key', 'https://api.groq.com/openai/v1/models');
    expect(resolution.kind).toBe('unresolved');
    expect(resolution.candidates).toEqual(['llama-3.3-70b-a', 'llama-3.3-70b-b']);
  });
});

describe('measureModel', () => {
  it('retries with the budget parameter the provider names', async () => {
    // The recent OpenAI models reject `max_tokens` by name and ask for `max_completion_tokens`.
    // The rejected request generated nothing, so the retry costs nothing but a round trip — and
    // without it the measurement cannot run against those models at all.
    const bodies = [];
    globalThis.fetch = vi.fn(async (_url, init) => {
      const body = JSON.parse(init.body);
      bodies.push(body);
      if (body.max_tokens !== undefined) {
        return new Response(
          JSON.stringify({
            error: {
              message: "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.",
              type: 'invalid_request_error',
              param: 'max_tokens'
            }
          }),
          { status: 400, headers: { 'content-type': 'application/json' } }
        );
      }
      return sseResponse(OPENAI_FRAMES, 200, {}, 250);
    });

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(bodies).toHaveLength(2);
    expect(bodies[0].max_tokens).toBeGreaterThan(0);
    expect(bodies[1].max_completion_tokens).toBeGreaterThan(0);
    expect(bodies[1].max_tokens).toBeUndefined();
  });

  it('does not retry a failure that has nothing to do with the parameter name', async () => {
    const calls = [];
    globalThis.fetch = vi.fn(async (_url, init) => {
      calls.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), {
        status: 401,
        headers: { 'content-type': 'application/json' }
      });
    });

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(false);
    // One call, not two: a refused key is not a naming problem.
    expect(calls).toHaveLength(1);
  });

  it('records TTFT and decode speed from a real stream', async () => {
    // Wide enough between frames to clear `MIN_DECODE_WINDOW_MS` — this test is about a streamed
    // completion, and the abstention case has its own test below.
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES, 200, {}, 250));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(typeof outcome.sample.ttftMs).toBe('number');
    expect(outcome.sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(outcome.sample.totalMs).toBeGreaterThanOrEqual(1);
    expect(outcome.sample.tokensPerSec).toBeGreaterThan(0);
    expect(outcome.sample.modelId).toBe(MODEL.id);
    expect(outcome.sample.upstreamModelId).toBe('llama-3.3-70b');
  });

  it('uses the provider-reported token count and prices only against it', async () => {
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.sample.outputTokens).toBe(5);
    expect(outcome.sample.tokensEstimated).toBe(false);
    // 5 tokens at $0.79/1M.
    expect(outcome.sample.costUsd).toBeCloseTo((5 / 1_000_000) * 0.79, 10);
  });

  it('derives the rate from the decode window, not from the whole request', async () => {
    // A gap wide enough that the three content frames span more than the floor — a genuinely
    // streamed completion rather than a buffered flush.
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES, 200, {}, 120));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    const sample = outcome.sample;

    // Asserted as an identity rather than a fixed number, so it does not depend on machine speed.
    expect(sample.decodeWindowMs).toBeGreaterThanOrEqual(MIN_DECODE_WINDOW_MS);
    expect(sample.tokensPerSec).toBe(
      Math.round(sample.outputTokens / (sample.decodeWindowMs / 1000))
    );

    // The request total is strictly larger: it also spans the closing frame and the teardown,
    // which is exactly why it is not the denominator.
    expect(sample.totalMs).toBeGreaterThanOrEqual(sample.ttftMs + sample.decodeWindowMs);
  });

  it('abstains from a rate when the window is too short to hold the tokens it divides', async () => {
    // The real case this guards: a free OpenRouter model reported 64 output tokens against an
    // 83ms window, which reads as 771 t/s. The stream was buffered, so the window covers only the
    // tail while the token count is the provider's usage total. A number like that looks measured
    // and would sit at the top of the speed ranking.
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    const sample = outcome.sample;

    // A window exists — this is not the one-burst case — it is simply too narrow.
    expect(sample.decodeWindowMs).toBeGreaterThan(0);
    expect(sample.decodeWindowMs).toBeLessThan(MIN_DECODE_WINDOW_MS);
    expect(sample.tokensPerSec).toBeNull();

    // Everything that WAS observed is still recorded, so the call is not wasted: the drawer's
    // time-to-first-token series still gets its reading.
    expect(sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(sample.outputTokens).toBe(5);
    expect(sample.totalMs).toBeGreaterThan(0);
  });

  it('reports no rate at all when the whole completion arrives in one burst', async () => {
    // Not every provider streams token by token. With the first and last content token at the same
    // instant there is no decode window and therefore no rate — and dividing by a 1ms guard would
    // invent an enormous one that flattens every real point on the chart.
    globalThis.fetch = vi.fn(async () =>
      sseResponse([
        `data: ${JSON.stringify({ choices: [{ delta: { content: '1 2 3 4 5' } }], usage: { completion_tokens: 5 } })}\n\n`,
        'data: [DONE]\n\n'
      ])
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(outcome.sample.decodeWindowMs).toBe(0);
    expect(outcome.sample.tokensPerSec).toBeNull();
    // The TTFT is still a real observation, so the sample is kept rather than discarded.
    expect(outcome.sample.ttftMs).toBeGreaterThanOrEqual(0);
    expect(outcome.sample.outputTokens).toBe(5);
  });

  it('flags an estimated count, and claims no cost from it', async () => {
    // The provider returned no usage block, so the token count is ours. Reporting a price
    // derived from it would present an estimate as a billed figure.
    globalThis.fetch = vi.fn(async () =>
      sseResponse(['data: {"choices":[{"delta":{"content":"1 2 3 4"}}]}\n\n', 'data: [DONE]\n\n'])
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.sample.tokensEstimated).toBe(true);
    expect(outcome.sample.outputTokens).toBeGreaterThan(0);
    expect(outcome.sample.costUsd).toBeNull();
  });

  it('reports the calling key rate-limit headroom when the provider publishes it', async () => {
    // These arrive as response headers, and a browser can read a header only if the provider
    // exposes it through Access-Control-Expose-Headers — most do not. The service can read them,
    // which is the whole reason the reading is captured on this side of the boundary.
    globalThis.fetch = vi.fn(async () =>
      sseResponse(OPENAI_FRAMES, 200, {
        'X-RateLimit-Limit': '50',
        'X-RateLimit-Remaining': '37',
        'X-RateLimit-Reset': '1791158400000'
      })
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(outcome.sample.rateLimit).toEqual({
      limit: 50,
      remaining: 37,
      resetAt: '2026-10-05T00:00:00.000Z'
    });
  });

  it('omits the rate-limit reading entirely when the provider sends none', async () => {
    // Absence is the honest answer for the common case, and omitting the key is the one encoding
    // that cannot be misread downstream as "unlimited" or as "none left".
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(outcome.sample.rateLimit).toBeUndefined();
    expect('rateLimit' in outcome.sample).toBe(false);
  });

  it('reports the reading even when the call is refused for lack of quota', async () => {
    // The case that matters most: a 429 is when someone needs the reset time, and the response
    // still carries it. A failed call produces no *sample* — that rule is untouched — but the
    // headers are a real observation and must not be thrown away with the failure.
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ error: { message: 'Rate limit exceeded' } }), {
          status: 429,
          headers: {
            'content-type': 'application/json',
            'X-RateLimit-Limit': '50',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': '1791158400000'
          }
        })
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(false);
    expect(outcome.kind).toBe('failed');
    // No sample: a refusal must never be drawable as a reading.
    expect(outcome.sample).toBeUndefined();
    expect(outcome.rateLimit).toEqual({
      limit: 50,
      remaining: 0,
      resetAt: '2026-10-05T00:00:00.000Z'
    });
  });

  it('omits the reading on a refusal that carries no rate-limit headers', async () => {
    globalThis.fetch = vi.fn(async () => new Response('upstream exploded', { status: 500 }));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(false);
    expect('rateLimit' in outcome).toBe(false);
  });

  it('names retirement as the likely cause when the model is not in the provider list', async () => {
    // What a retired model looks like from here: the id resolves to nothing the provider lists.
    // The message must say that, because the old wording — "Could not match …" — described a
    // matching failure and sent the reader hunting for a bug in the app. The real case was
    // gemini-2.0-flash, shut down 2026-06-01, still sitting in the catalogue.
    let inferenceAttempted = false;
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('/models')) {
        return new Response(JSON.stringify({ data: [{ id: 'gemini-2.5-flash' }] }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }
      inferenceAttempted = true;
      throw new Error('no inference call should be made for an unresolved id');
    });

    const outcome = await measureModel({
      model: {
        ...MODEL,
        id: 'gemini-2.0-flash-free',
        shortName: 'Gemini 2.0 Flash',
        providerName: 'Google AI Studio'
      },
      apiKey: 'test-key',
      modelsUrl: 'https://generativelanguage.googleapis.com/v1beta/models'
    });

    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toContain('retired or renamed');
    expect(outcome.reason).toContain('Gemini 2.0 Flash');
    expect(outcome.reason).toContain('gemini-2.5-flash');
    expect(outcome.reason).not.toContain('Could not match');
    // Measuring something else and filing it under this name is the failure this guard prevents.
    expect(inferenceAttempted).toBe(false);
  });

  it('reassembles frames split across reads', async () => {
    // A single read can end mid-JSON. Splitting each chunk independently drops that frame and
    // under-reports the token count.
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"cont'));
        controller.enqueue(encoder.encode('ent":"1 2 3"}}],"usage":{"completion_tokens":3}}\n\n'));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      }
    });
    globalThis.fetch = vi.fn(
      async () => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } })
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(outcome.sample.outputTokens).toBe(3);
    expect(outcome.sample.ttftMs).not.toBeNull();
  });

  it('reads the Anthropic event shape', async () => {
    const anthropic = {
      ...MODEL,
      id: 'claude-3-5-sonnet',
      providerId: 'anthropic',
      endpointUrl: 'https://api.anthropic.com/v1/messages',
      apiFormat: 'anthropic'
    };
    globalThis.fetch = vi.fn(async () =>
      sseResponse([
        'data: {"type":"content_block_delta","delta":{"text":"1 2 3"}}\n\n',
        'data: {"type":"message_delta","usage":{"output_tokens":3}}\n\n'
      ])
    );

    const outcome = await measureModel({ model: anthropic, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    expect(outcome.sample.outputTokens).toBe(3);
  });

  it('produces no sample when the call fails', async () => {
    globalThis.fetch = vi.fn(async () => new Response('nope', { status: 401 }));

    const outcome = await measureModel({ model: MODEL, apiKey: 'bad-key' });

    expect(outcome.ok).toBe(false);
    expect(outcome.kind).toBe('failed');
    expect(outcome.reason).toContain('401');
    expect(outcome.sample).toBeUndefined();
  });

  it('produces no sample when the stream carries no content', async () => {
    globalThis.fetch = vi.fn(async () => sseResponse(['data: [DONE]\n\n']));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toContain('without emitting any content');
  });

  it('rejects a 200 carrying a JSON error body instead of a stream', async () => {
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ base_resp: { status_code: 1004 } }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        })
    );

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(false);
    expect(outcome.reason).toContain('error object instead of a stream');
  });

  it('reports an unsupported format rather than attempting it', async () => {
    const outcome = await measureModel({
      model: { ...MODEL, apiFormat: 'custom' },
      apiKey: 'test-key'
    });

    expect(outcome.ok).toBe(false);
    expect(outcome.kind).toBe('unsupported');
  });
});
