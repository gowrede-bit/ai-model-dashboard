import { describe, expect, it, vi } from 'vitest';

import { parseModelSpec } from './gateways.mjs';
import { isRetryableStatus, runWithFallback } from './router.mjs';

/**
 * The fallback loop, against a stubbed fetch.
 *
 * What is pinned: a 429/5xx/network failure moves the chain, a 401/400 stops it (falling back on
 * a bad key would disguise a credential problem as a successful call), a missing key is a skip
 * rather than an error, and nothing reaches the client until a gateway has answered 200.
 */

const body = { messages: [{ role: 'user', content: 'hi' }] };
const SPECS = ['anthropic/claude-sonnet-4-5', 'openai/gpt-4o'].map((spec) => parseModelSpec(spec));
const ALL_KEYS = () => ({ key: 'k', source: 'test' });

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { 'content-type': 'application/json' } });
}

describe('isRetryableStatus', () => {
  it('retries 429, 408 and 5xx; refuses to retry auth or validation failures', () => {
    expect([429, 408, 500, 502, 503].every(isRetryableStatus)).toBe(true);
    expect([400, 401, 403, 404, 422].some(isRetryableStatus)).toBe(false);
  });
});

describe('runWithFallback', () => {
  it('uses the primary when it answers', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ id: 'a', choices: [{ message: { content: 'first' } }] }));

    const outcome = await runWithFallback({ specs: SPECS, body, resolveKey: ALL_KEYS, fetchImpl });

    expect(outcome.ok).toBe(true);
    expect(outcome.spec.spec).toBe('anthropic/claude-sonnet-4-5');
    expect(outcome.response.model).toBe('anthropic/claude-sonnet-4-5');
    expect(outcome.attempts).toEqual([
      { spec: 'anthropic/claude-sonnet-4-5', gateway: 'anthropic', model: 'claude-sonnet-4-5', outcome: 'ok', httpStatus: 200, elapsedMs: expect.any(Number) }
    ]);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('falls back to the next spec on 429', async () => {
    const fetchImpl = vi.fn(async (url) =>
      url.includes('anthropic') ? jsonResponse({ error: 'rate limited' }, 429) : jsonResponse({ id: 'b', choices: [{ message: { content: 'second' } }] })
    );

    const outcome = await runWithFallback({ specs: SPECS, body, resolveKey: ALL_KEYS, fetchImpl });

    expect(outcome.ok).toBe(true);
    expect(outcome.spec.spec).toBe('openai/gpt-4o');
    expect(outcome.response.choices[0].message.content).toBe('second');
    expect(outcome.attempts.map((entry) => entry.outcome)).toEqual(['retryable', 'ok']);
    expect(outcome.attempts[0].httpStatus).toBe(429);
  });

  it('falls back on 500 and on a network failure alike', async () => {
    const calls = [];
    const fetchImpl = vi.fn(async (url) => {
      calls.push(url);
      if (calls.length === 1) return jsonResponse({}, 503);
      if (calls.length === 2) throw new TypeError('fetch failed');
      return jsonResponse({ id: 'c', choices: [] });
    });

    const outcome = await runWithFallback({ specs: [...SPECS, parseModelSpec('groq/llama-3.3-70b')], body, resolveKey: ALL_KEYS, fetchImpl });

    expect(outcome.ok).toBe(true);
    expect(outcome.spec.spec).toBe('groq/llama-3.3-70b');
    expect(outcome.attempts.map((entry) => entry.outcome)).toEqual(['retryable', 'retryable', 'ok']);
  });

  it('stops the chain on a fatal status instead of disguising it', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: 'invalid x-api-key' }, 401));

    const outcome = await runWithFallback({ specs: SPECS, body, resolveKey: ALL_KEYS, fetchImpl });

    expect(outcome.ok).toBe(false);
    expect(outcome.error).toMatchObject({ type: 'upstream', httpStatus: 401 });
    expect(outcome.attempts).toHaveLength(1);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('skips a gateway with no key and uses one that has it', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ id: 'd', choices: [] }));
    const resolveKey = (gatewayId) => (gatewayId === 'openai' ? { key: 'k', source: 'test' } : { key: null, source: null });

    const outcome = await runWithFallback({ specs: SPECS, body, resolveKey, fetchImpl });

    expect(outcome.ok).toBe(true);
    expect(outcome.spec.spec).toBe('openai/gpt-4o');
    expect(outcome.attempts[0]).toMatchObject({ outcome: 'no-key' });
  });

  it('reports no_usable_key when the whole chain is unkeyed', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}));

    const outcome = await runWithFallback({
      specs: [parseModelSpec('groq/llama-3.3-70b'), parseModelSpec('deepseek/deepseek-chat')],
      body,
      resolveKey: () => ({ key: null, source: null }),
      fetchImpl
    });

    expect(outcome.ok).toBe(false);
    expect(outcome.error.type).toBe('no_usable_key');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('uses a placeholder key for the local runtimes', async () => {
    const fetchImpl = vi.fn(async (_url, init) => {
      expect(init.headers.authorization).toBe('Bearer ollama');
      return jsonResponse({ id: 'e', choices: [] });
    });

    const outcome = await runWithFallback({
      specs: [parseModelSpec('ollama/llama3')],
      body,
      resolveKey: () => ({ key: null, source: null }),
      fetchImpl
    });

    expect(outcome.ok).toBe(true);
  });

  it('returns an open stream once a gateway answers 200', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ id: 's' }));

    const outcome = await runWithFallback({
      specs: SPECS,
      body: { ...body, stream: true },
      resolveKey: ALL_KEYS,
      fetchImpl
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.stream).toBeInstanceOf(Response);
    expect(outcome.attempts.map((entry) => entry.outcome)).toEqual(['ok']);
  });

  it('reports every failure when nothing in the chain serves', async () => {
    const fetchImpl = vi.fn(async (url) => jsonResponse({}, url.includes('anthropic') ? 429 : 500));

    const outcome = await runWithFallback({ specs: SPECS, body, resolveKey: ALL_KEYS, fetchImpl });

    expect(outcome.ok).toBe(false);
    expect(outcome.error.type).toBe('all_providers_failed');
    expect(outcome.error.message).toContain('anthropic/claude-sonnet-4-5 (retryable)');
  });

  it('refuses an empty chain', async () => {
    const outcome = await runWithFallback({ specs: [], body, resolveKey: ALL_KEYS, fetchImpl: vi.fn() });
    expect(outcome.error.type).toBe('no_models');
  });
});
