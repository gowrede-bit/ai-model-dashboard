import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { makeModel } from '../test/makeModel';
import {
  detectLocalService,
  measureModelViaService,
  streamProvidersViaService,
  resetLocalServiceCache
} from './localMeasureService';

/**
 * The service is optional by design: the dashboard has to behave exactly as it did before when it
 * is absent, so every entry point here answers "not available" rather than throwing.
 */

const realFetch = globalThis.fetch;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });
}

const HEALTHY = {
  ok: true,
  service: 'modelpulse-local-measurement',
  version: 1,
  envKeyProviders: ['groq', 'openai'],
  vaultKeyProviders: ['deepseek']
};

beforeEach(() => {
  resetLocalServiceCache();
});

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

describe('detectLocalService', () => {
  it('reports unavailable when there is no service to reach', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    await expect(detectLocalService()).resolves.toEqual({
      available: false,
      envKeyProviders: [],
      vaultKeyProviders: []
    });
  });

  it('reports unavailable when something else answers /api/health', async () => {
    // Any dev server can answer that path. Only ours is allowed to unlock server-side measurement.
    globalThis.fetch = vi.fn(async () => jsonResponse({ ok: true })) as unknown as typeof fetch;

    await expect(detectLocalService()).resolves.toEqual({
      available: false,
      envKeyProviders: [],
      vaultKeyProviders: []
    });
  });

  it('reports the providers that hold a key in .env, and those in the vault', async () => {
    globalThis.fetch = vi.fn(async () => jsonResponse(HEALTHY)) as unknown as typeof fetch;

    await expect(detectLocalService()).resolves.toEqual({
      available: true,
      envKeyProviders: ['groq', 'openai'],
      vaultKeyProviders: ['deepseek']
    });
  });

  it('treats an older service that reports no vault as having an empty one', async () => {
    // The health payload gained `vaultKeyProviders` with the vault itself. A service still running
    // from before that must not crash the client — it just has no machine keys to report.
    globalThis.fetch = vi.fn(async () =>
      jsonResponse({ ok: true, service: 'modelpulse-local-measurement', version: 1, envKeyProviders: ['groq'] })
    ) as unknown as typeof fetch;

    await expect(detectLocalService()).resolves.toEqual({
      available: true,
      envKeyProviders: ['groq'],
      vaultKeyProviders: []
    });
  });

  it('asks only once per session', async () => {
    const spy = vi.fn(async () => jsonResponse(HEALTHY));
    globalThis.fetch = spy as unknown as typeof fetch;

    await detectLocalService();
    await detectLocalService();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('streamProvidersViaService', () => {
  const targets = { groq: 'https://api.groq.com' };
  const encoder = new TextEncoder();

  function ndjsonResponse(chunks: Uint8Array[]) {
    return new Response(
      new ReadableStream<Uint8Array>({
        start(controller) {
          for (const chunk of chunks) controller.enqueue(chunk);
          controller.close();
        }
      }),
      { status: 200, headers: { 'content-type': 'application/x-ndjson; charset=utf-8' } }
    );
  }

  it('returns false when the service is absent, so the caller can fall back', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    await expect(streamProvidersViaService(targets, () => {})).resolves.toBe(false);
  });

  it('hands over each reading while the sweep is still running', async () => {
    // The point of the streamed path. `closedBy` records whether the first reading was published
    // while the response was still open — a buffering implementation would only reach the probe
    // after the stream ended. The 20ms safety close keeps that failure fast instead of hanging.
    let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;
    let closedBy: 'probe' | 'buffer' | null = null;

    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controllerRef = controller;
            controller.enqueue(encoder.encode('{"ok":true,"streaming":true,"total":1}\n'));
            controller.enqueue(
              encoder.encode(
                '{"probe":{"providerId":"groq","latencyMs":143,"status":"operational","httpCode":401,"statusVerified":true}}\n'
              )
            );
            setTimeout(() => {
              if (closedBy === null) {
                closedBy = 'buffer';
                controller.close();
              }
            }, 20);
          }
        }),
        { status: 200, headers: { 'content-type': 'application/x-ndjson; charset=utf-8' } }
      );
    }) as unknown as typeof fetch;

    const applied: Array<{ id: string; latency: number | null }> = [];

    const handled = await streamProvidersViaService(targets, (providerId, probe) => {
      if (closedBy === null) closedBy = 'probe';
      applied.push({ id: providerId, latency: probe.latencyMs });
      controllerRef?.close();
    });

    expect(closedBy).toBe('probe');
    expect(applied).toEqual([{ id: 'groq', latency: 143 }]);
    expect(handled).toBe(true);
  });

  it('keeps a null latency null, so a failed probe draws no point', async () => {
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return ndjsonResponse([
        encoder.encode('{"ok":true,"streaming":true,"total":2}\n'),
        encoder.encode(
          '{"probe":{"providerId":"groq","latencyMs":143,"status":"operational","httpCode":401,"statusVerified":true}}\n'
        ),
        encoder.encode(
          '{"probe":{"providerId":"nvidia_nim","latencyMs":null,"status":"degraded","httpCode":null,"statusVerified":false,"errorMessage":"ENOTFOUND"}}\n'
        ),
        encoder.encode('{"done":true,"count":2}\n')
      ]);
    }) as unknown as typeof fetch;

    const seen: Record<string, number | null> = {};
    const handled = await streamProvidersViaService(targets, (providerId, probe) => {
      seen[providerId] = probe.latencyMs;
    });

    expect(handled).toBe(true);
    expect(seen).toEqual({ groq: 143, nvidia_nim: null });
  });

  it('takes a buffered body from a service that did not stream', async () => {
    // An older build, or anything that buffers the response, still returns every reading — the
    // caller must not be forced to re-probe every gateway from the browser.
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({
        ok: true,
        probes: {
          groq: { latencyMs: 143, status: 'operational', httpCode: 401, statusVerified: true }
        }
      });
    }) as unknown as typeof fetch;

    const seen: Array<{ id: string; latency: number | null }> = [];
    const handled = await streamProvidersViaService(targets, (providerId, probe) => {
      seen.push({ id: providerId, latency: probe.latencyMs });
    });

    expect(handled).toBe(true);
    expect(seen).toEqual([{ id: 'groq', latency: 143 }]);
  });

  it('returns false for an unusable buffered body rather than claiming a sweep', async () => {
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({ ok: true, somethingElse: true });
    }) as unknown as typeof fetch;

    await expect(streamProvidersViaService(targets, () => {})).resolves.toBe(false);
  });
});

describe('measureModelViaService', () => {
  const model = makeModel({ id: 'groq-llama-3.3-70b' });

  it('returns null when the service is absent', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    await expect(measureModelViaService(model, 'key')).resolves.toBeNull();
  });

  it('maps a measured sample onto the client shape', async () => {
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({
        ok: true,
        keySource: 'env',
        sample: {
          at: '2026-09-27T01:00:00.000Z',
          ttftMs: 240,
          totalMs: 1400,
          decodeWindowMs: 1160,
          outputTokens: 20,
          tokensEstimated: false,
          tokensPerSec: 17,
          costUsd: 0.0000158,
          modelId: model.id,
          upstreamModelId: 'llama-3.3-70b-versatile'
        }
      });
    }) as unknown as typeof fetch;

    const outcome = await measureModelViaService(model, '');

    expect(outcome).toEqual({
      kind: 'measured',
      sample: {
        at: '2026-09-27T01:00:00.000Z',
        ttftMs: 240,
        totalMs: 1400,
        decodeWindowMs: 1160,
        outputTokens: 20,
        tokensEstimated: false,
        tokensPerSec: 17,
        costUsd: 0.0000158,
        modelId: 'groq-llama-3.3-70b',
        upstreamModelId: 'llama-3.3-70b-versatile'
      }
    });
  });

  it('keeps a null rate null rather than turning it into a zero', async () => {
    // The provider delivered the whole completion in one burst, so no decode window existed. A 0
    // would draw a point on the chart claiming the model decoded nothing.
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({
        ok: true,
        sample: {
          at: '2026-09-27T01:00:00.000Z',
          ttftMs: 240,
          totalMs: 260,
          decodeWindowMs: 0,
          outputTokens: 5,
          tokensEstimated: false,
          tokensPerSec: null,
          costUsd: null,
          modelId: model.id
        }
      });
    }) as unknown as typeof fetch;

    const outcome = await measureModelViaService(model, 'key');

    expect(outcome?.kind).toBe('measured');
    if (outcome?.kind !== 'measured') return;
    expect(outcome.sample.tokensPerSec).toBeNull();
    expect(outcome.sample.decodeWindowMs).toBe(0);
    expect(outcome.sample.ttftMs).toBe(240);
  });

  it('passes a no-key verdict straight through', async () => {
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({ ok: false, kind: 'no-key', reason: 'No API key configured for Groq.' });
    }) as unknown as typeof fetch;

    await expect(measureModelViaService(model, '')).resolves.toEqual({
      kind: 'no-key',
      reason: 'No API key configured for Groq.'
    });
  });

  it('sends no key field at all when the browser has none, so .env can supply it', async () => {
    const bodies: unknown[] = [];
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      bodies.push(JSON.parse(String(init?.body)));
      return jsonResponse({ ok: false, kind: 'failed', reason: 'nope' });
    }) as unknown as typeof fetch;

    await measureModelViaService(model, '   ');

    expect(bodies).toHaveLength(1);
    expect((bodies[0] as { apiKey?: string }).apiKey).toBeUndefined();
  });

  it('returns null for an unrecognised payload rather than inventing a sample', async () => {
    globalThis.fetch = vi.fn(async (url: string) => {
      if (String(url).includes('/api/health')) return jsonResponse(HEALTHY);
      return jsonResponse({ ok: true, somethingElse: true });
    }) as unknown as typeof fetch;

    await expect(measureModelViaService(model, 'key')).resolves.toBeNull();
  });
});
