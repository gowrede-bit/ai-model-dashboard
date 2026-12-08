import { afterEach, describe, expect, it, vi } from 'vitest';
import { openAiChat, retryAfterMs } from './providers.mjs';

/**
 * The wire layer's rate-limit behaviour, driven by a stubbed `fetch`.
 *
 * These pin the two things a free tier makes load-bearing: the wait is the provider's own number
 * (never a backoff guess), and a 429 is retried *before* a token is yielded, so a reader never
 * watches half an answer restart. The failure that cannot be waited out — a body over the
 * per-request input ceiling, HTTP 413 — is deliberately *not* retried here; `engine.mjs` fixes
 * that by sending less, and `routes.mjs` explains it.
 */

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** An OpenAI-shaped SSE stream carrying one text delta and a usage frame. */
function openAiBody(text) {
  return [
    `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}`,
    '',
    `data: ${JSON.stringify({ usage: { prompt_tokens: 12, completion_tokens: 3 } })}`,
    '',
    'data: [DONE]',
    '',
    ''
  ].join('\n');
}

/** The 429 a spent per-minute budget comes back as, with the window the provider named. */
function rateLimited(retryAfter = '2') {
  return {
    ok: false,
    status: 429,
    headers: new Headers(retryAfter === null ? {} : { 'retry-after': retryAfter }),
    body: null,
    text: async () => '{"error":{"code":"rate_limit_exceeded"}}'
  };
}

function okResponse(text) {
  return { ok: true, status: 200, headers: new Headers(), body: new Response(openAiBody(text)).body };
}

function chat(onWait) {
  return openAiChat({
    baseUrl: 'https://api.groq.com/openai/v1',
    apiKey: 'test',
    model: 'qwen/qwen3.8-27b',
    messages: [{ role: 'user', content: 'hi' }],
    system: 'be honest',
    tools: [],
    onWait
  });
}

async function drain(stream, sink = []) {
  for await (const event of stream) sink.push(event);
  return sink;
}

describe('retryAfterMs', () => {
  it('reads seconds, which is the form every provider uses', () => {
    expect(retryAfterMs({ headers: new Headers({ 'retry-after': '13' }) })).toBe(13_000);
  });

  it('reads an HTTP-date, the other legal form', () => {
    const at = new Date(Date.now() + 4_000).toUTCString();
    const wait = retryAfterMs({ headers: new Headers({ 'retry-after': at }) });
    expect(wait).toBeGreaterThan(2_500);
    expect(wait).toBeLessThanOrEqual(4_100);
  });

  it('returns null rather than a guess when the provider named nothing', () => {
    expect(retryAfterMs({ headers: new Headers() })).toBeNull();
    expect(retryAfterMs(undefined)).toBeNull();
  });
});

describe('openAiChat under a rate limit', () => {
  it('waits out the window the provider named, then finishes the answer', async () => {
    vi.useFakeTimers();
    let call = 0;
    globalThis.fetch = vi.fn(async () => (call++ === 0 ? rateLimited('2') : okResponse('hello')));

    const waits = [];
    const sink = [];
    const turn = drain(chat((ms, attempt) => waits.push([ms, attempt])), sink);

    // Let the first fetch settle and the wait register before advancing the clock.
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(2_000);
    await turn;

    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    expect(waits).toEqual([[2_000, 1]]);
    expect(sink).toContainEqual({ type: 'text', text: 'hello' });
    expect(sink).toContainEqual({ type: 'usage', usage: { input: 12, output: 3 } });
  });

  it('never retries a body the provider refused for being too large', async () => {
    // 413 with a `retry-after` — Groq's shape for "Request too large ... reduce your message
    // size". Waiting cannot make the body smaller, so one request is all there should be.
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 413,
      headers: new Headers({ 'retry-after': '13' }),
      body: null,
      text: async () => '{"error":{"message":"Request too large ... reduce your message size"}}'
    }));

    await expect(drain(chat())).rejects.toMatchObject({
      status: 413,
      retryAfterMs: 13_000
    });
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('backs off on its own when the provider names no window', async () => {
    vi.useFakeTimers();
    let call = 0;
    globalThis.fetch = vi.fn(async () => (call++ === 0 ? rateLimited(null) : okResponse('ok')));

    const waits = [];
    const turn = drain(chat((ms, attempt) => waits.push([ms, attempt])));
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1_000);
    await turn;

    expect(waits).toEqual([[1_000, 1]]);
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });

  it('asks again immediately when the provider names a window that has already gone', async () => {
    globalThis.fetch = vi.fn(async () => rateLimited('0'));

    await expect(drain(chat())).rejects.toMatchObject({ status: 429, retryAfterMs: 0 });
    // No wait worth taking, and no second request: the answer was "now", not "a moment".
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('holds each wait to 20s and the whole stay to a minute', async () => {
    // A per-minute window can need most of a minute, and Groq's coarse `retry-after` can name far
    // more than that (`60` here). Three waits of 20s, then the error is the honest answer.
    vi.useFakeTimers();
    globalThis.fetch = vi.fn(async () => rateLimited('60'));

    const waits = [];
    const turn = drain(chat((ms, attempt) => waits.push([ms, attempt])));
    const settled = turn.catch((error) => error);

    await vi.advanceTimersByTimeAsync(60_000);
    const error = await settled;

    expect(waits).toEqual([
      [20_000, 1],
      [20_000, 2],
      [20_000, 3]
    ]);
    expect(globalThis.fetch).toHaveBeenCalledTimes(4);
    expect(error).toMatchObject({ status: 429, retryAfterMs: 60_000 });
  });

  it('abandons the wait when the reader closes the panel', async () => {
    vi.useFakeTimers();
    globalThis.fetch = vi.fn(async () => rateLimited('60'));
    const controller = new AbortController();

    const stream = openAiChat({
      baseUrl: 'https://api.groq.com/openai/v1',
      apiKey: 'test',
      model: 'qwen/qwen3.8-27b',
      messages: [{ role: 'user', content: 'hi' }],
      system: '',
      tools: [],
      signal: controller.signal
    });

    const turn = drain(stream);
    await vi.advanceTimersByTimeAsync(0);
    controller.abort();
    await expect(turn).rejects.toThrow(/aborted/i);
  });
});

describe('openAiChat when the provider reports an error inside a 200 stream', () => {
  it('raises the frame instead of ending the turn with no answer', async () => {
    // Measured against Groq on 2026-12-08: a malformed tool call produced HTTP 200 and one
    // `data: {"error":…}` frame with no trailing blank line. The engine saw no text and no tool
    // call and emitted `done`, so the reader got silence. The frame is a refusal, not a pause.
    const body = `data: ${JSON.stringify({
      error: {
        message:
          "tool call validation failed: parameters for tool fetch_url did not match schema: errors: [missing properties: 'url']"
      }
    })}`;
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      body: new Response(body).body
    }));

    const turn = drain(chat());

    await expect(turn).rejects.toMatchObject({ streamError: true });
    await expect(turn).rejects.toThrow(/tool call validation failed/);
  });
});