import { afterEach, describe, expect, it, vi } from 'vitest';

import {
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
 */
function sseResponse(frames, status = 200) {
  const encoder = new TextEncoder();
  let index = 0;
  const body = new ReadableStream({
    async pull(controller) {
      if (index >= frames.length) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(frames[index++]));
      await new Promise((resolve) => setTimeout(resolve, 4));
    }
  });
  return new Response(body, { status, headers: { 'content-type': 'text/event-stream' } });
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
  it('records TTFT and decode speed from a real stream', async () => {
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES));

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
    globalThis.fetch = vi.fn(async () => sseResponse(OPENAI_FRAMES));

    const outcome = await measureModel({ model: MODEL, apiKey: 'test-key' });

    expect(outcome.ok).toBe(true);
    const sample = outcome.sample;

    // Asserted as an identity rather than a fixed number, so it does not depend on machine speed.
    expect(sample.decodeWindowMs).toBeGreaterThan(0);
    expect(sample.tokensPerSec).toBe(
      Math.round(sample.outputTokens / (sample.decodeWindowMs / 1000))
    );

    // The request total is strictly larger: it also spans the closing frame and the teardown,
    // which is exactly why it is not the denominator.
    expect(sample.totalMs).toBeGreaterThanOrEqual(sample.ttftMs + sample.decodeWindowMs);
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
