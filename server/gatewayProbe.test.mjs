import { afterEach, describe, expect, it, vi } from 'vitest';

import { healthFromHttpStatus, probeGateway, probeGateways } from './gatewayProbe.mjs';

/**
 * The server-side probe exists because the browser one cannot be trusted to be *able* to observe.
 * What must not change while moving it is the honesty contract: a failed request reports no
 * latency, and `statusVerified` is only true when a real status code was read.
 *
 * Plain JavaScript on purpose — these modules are `.mjs` so the service runs under bare `node`
 * with no build step, and the tests match what they import.
 */

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

/** A response whose body can be drained, so the probe can release the connection. */
function response(status) {
  return new Response('{}', { status, headers: { 'content-type': 'application/json' } });
}

describe('healthFromHttpStatus', () => {
  it('treats a refused unauthenticated request as a healthy gateway', () => {
    // 401/403 means the API answered and is refusing us for lack of credentials. Reporting that
    // as an outage would mark every provider as broken the moment we probed without a key.
    expect(healthFromHttpStatus(200)).toBe('operational');
    expect(healthFromHttpStatus(401)).toBe('operational');
    expect(healthFromHttpStatus(403)).toBe('operational');
    expect(healthFromHttpStatus(404)).toBe('operational');
  });

  it('maps throttling and server faults to their own verdicts', () => {
    expect(healthFromHttpStatus(429)).toBe('rate_limited');
    expect(healthFromHttpStatus(500)).toBe('down');
    expect(healthFromHttpStatus(503)).toBe('down');
  });
});

describe('probeGateway', () => {
  it('reports the real round trip and the real status code', async () => {
    globalThis.fetch = vi.fn(async () => response(200));

    const probe = await probeGateway('openai', 'https://status.openai.com/api/v2/status.json');

    expect(probe.latencyMs).toBeGreaterThanOrEqual(1);
    expect(probe.httpCode).toBe(200);
    expect(probe.statusVerified).toBe(true);
    expect(probe.status).toBe('operational');
    expect(probe.errorMessage).toBeUndefined();
  });

  it('reads the status code, so a 5xx is visible instead of guessed at', async () => {
    // This is the whole point of probing from Node: in the browser a CORS-blocked gateway falls
    // back to an opaque ping that cannot see 500 at all.
    globalThis.fetch = vi.fn(async () => response(503));

    const probe = await probeGateway('groq', 'https://api.groq.com/openai/v1/models');

    expect(probe.status).toBe('down');
    expect(probe.httpCode).toBe(503);
    expect(probe.statusVerified).toBe(true);
  });

  it('claims no latency when the request never completed', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });

    const probe = await probeGateway('nvidia_nim', 'https://integrate.api.nvidia.com/v1/models');

    // The time taken to fail is not a round trip, and putting it on the chart would draw a
    // fabricated point.
    expect(probe.latencyMs).toBeNull();
    expect(probe.statusVerified).toBe(false);
    expect(probe.status).toBe('degraded');
    expect(probe.errorMessage).toContain('fetch failed');
  });

  it('never reports a timeout as an outage', async () => {
    // `down` is reserved for a gateway that answered with a 5xx — the one verdict that is
    // evidence rather than absence of evidence. A probe that received no answer says so.
    globalThis.fetch = vi.fn(async () => {
      const err = new Error('timed out');
      err.name = 'TimeoutError';
      throw err;
    });

    const probe = await probeGateway('mistral', 'https://api.mistral.ai/v1/models');

    expect(probe.status).toBe('degraded');
    expect(probe.latencyMs).toBeNull();
    expect(probe.statusVerified).toBe(false);
    expect(probe.errorMessage).toContain('two attempts');
  });

  it('retries a timeout once, because gateways are variable', async () => {
    // Qwen answered in 2.8s on one sweep and exceeded the window on the next. One slow response
    // must not read as an outage.
    let calls = 0;
    globalThis.fetch = vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        const err = new Error('timed out');
        err.name = 'TimeoutError';
        throw err;
      }
      return response(401);
    });

    const probe = await probeGateway('qwen', 'https://dashscope.aliyuncs.com/compatible-mode/v1/models');

    // Three requests: the first attempt that timed out, the retry that answered, and the repeat
    // over the connection the retry opened.
    expect(calls).toBe(3);
    expect(probe.latencyMs).toBeGreaterThanOrEqual(1);
    expect(probe.status).toBe('operational');
    expect(probe.httpCode).toBe(401);
  });

  it('reports the repeat request over the connection the first one opened', async () => {
    // The first request pays for DNS, TCP and TLS; the repeat pays only for the request, which
    // is what an application in steady state sees. Publishing only the first made every
    // provider look far slower than it is.
    globalThis.fetch = vi.fn(async () => response(200));

    const probe = await probeGateway('openai', 'https://api.openai.com/v1/models');

    expect(typeof probe.latencyMs).toBe('number');
    expect(typeof probe.warmLatencyMs).toBe('number');
    // The verdict still comes from the first request: it is the one that says whether the
    // gateway is answering.
    expect(probe.httpCode).toBe(200);
    expect(probe.status).toBe('operational');
  });

  it('keeps the first reading when the repeat does not complete', async () => {
    // A failed repeat is not a failed measurement: the first request still completed, so its
    // round trip is still a round trip.
    let calls = 0;
    globalThis.fetch = vi.fn(async () => {
      calls += 1;
      if (calls === 2) throw new TypeError('fetch failed');
      return response(200);
    });

    const probe = await probeGateway('openai', 'https://api.openai.com/v1/models');

    expect(typeof probe.latencyMs).toBe('number');
    expect(probe.warmLatencyMs).toBeNull();
    expect(probe.status).toBe('operational');
  });

  it('does not retry a connection error that is not a timeout', async () => {
    // ENOTFOUND will not fix itself within a sweep, and retrying every dead host doubles the cost
    // of the sweep for nothing.
    let calls = 0;
    globalThis.fetch = vi.fn(async () => {
      calls += 1;
      throw new TypeError('fetch failed');
    });

    const probe = await probeGateway('microsoft', 'https://models.inference.ai.azure.com');

    expect(calls).toBe(1);
    expect(probe.status).toBe('degraded');
    expect(probe.errorMessage).toContain('fetch failed');
  });
});

describe('probeGateways', () => {
  it('skips entries that are not http URLs', async () => {
    globalThis.fetch = vi.fn(async (url) => response(String(url).includes('down') ? 500 : 200));

    const probes = await probeGateways({
      openai: 'https://status.openai.com/api/v2/status.json',
      anthropic: 'https://status.claude.com/api/v2/status.json',
      ollama: 'not-a-url'
    });

    expect(Object.keys(probes).sort()).toEqual(['anthropic', 'openai']);
    expect(probes.openai.latencyMs).toBeGreaterThanOrEqual(1);
    expect(probes.anthropic.latencyMs).toBeGreaterThanOrEqual(1);
  });

  it('never has two probes in flight at once', async () => {
    // The regression guard for the reported "all the providers have the same graph".
    //
    // This sweep used to fire every gateway through `Promise.allSettled`. Concurrent requests
    // contend for one outbound path, so every gateway waits in the same queue and they all report
    // the same number — measured, a 3122ms spread between fastest and slowest collapsed to 415ms
    // with just two in flight, and a gateway that genuinely takes 2.8s was published as 390ms.
    // Sequential is the whole fix, so assert the ceiling rather than the ordering.
    let inFlight = 0;
    let peak = 0;

    globalThis.fetch = vi.fn(async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      return response(200);
    });

    await probeGateways({
      openai: 'https://status.openai.com/api/v2/status.json',
      anthropic: 'https://status.claude.com/api/v2/status.json',
      groq: 'https://api.groq.com/openai/v1/models',
      deepseek: 'https://api.deepseek.com',
      mistral: 'https://api.mistral.ai/v1/models'
    });

    expect(peak).toBe(1);
  });

  it('keeps sweeping after one provider fails, rather than abandoning the batch', async () => {
    // `allSettled` used to guarantee this. A plain sequential loop does not, so it is pinned here.
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('groq')) throw new TypeError('fetch failed');
      return response(200);
    });

    const probes = await probeGateways({
      openai: 'https://status.openai.com/api/v2/status.json',
      groq: 'https://api.groq.com/openai/v1/models',
      deepseek: 'https://api.deepseek.com'
    });

    expect(Object.keys(probes).sort()).toEqual(['deepseek', 'groq', 'openai']);
    expect(probes.groq.latencyMs).toBeNull();
    expect(probes.groq.status).toBe('degraded');
    // The providers after the failure still got a real reading.
    expect(probes.deepseek.latencyMs).toBeGreaterThanOrEqual(1);
    expect(probes.deepseek.status).toBe('operational');
  });

  it('returns an empty map for an empty or missing target list', async () => {
    expect(await probeGateways(undefined)).toEqual({});
    expect(await probeGateways({})).toEqual({});
  });

  it('publishes each reading before the next gateway is even probed', async () => {
    // The whole reason `onProbe` exists. Without it a caller only sees the result once every
    // gateway has answered, so a gateway that replied in ~130ms waits ~12s to be published.
    // Batching would order these as fetch, fetch, publish, publish.
    //
    // Each gateway is asked twice: the first request, and the repeat over the connection it
    // opened. Both belong to that gateway, so both are published together.
    const events = [];

    globalThis.fetch = vi.fn(async (url) => {
      events.push(`fetch:${String(url).includes('slow') ? 'slow' : 'fast'}`);
      return response(200);
    });

    await probeGateways({ fast: 'https://fast', slow: 'https://slow' }, (probe) => {
      events.push(`publish:${probe.providerId}`);
    });

    expect(events).toEqual([
      'fetch:fast',
      'fetch:fast',
      'publish:fast',
      'fetch:slow',
      'fetch:slow',
      'publish:slow'
    ]);
  });

  it('finishes the sweep even when the consumer of a reading throws', async () => {
    // The realistic case is a client that navigated away mid-sweep and left the response socket
    // closed. Aborting there would waste the probes already in flight.
    globalThis.fetch = vi.fn(async () => response(200));

    const probes = await probeGateways({ openai: 'https://a', groq: 'https://b' }, () => {
      throw new Error('the reader went away');
    });

    expect(Object.keys(probes).sort()).toEqual(['groq', 'openai']);
    expect(probes.openai.statusVerified).toBe(true);
  });
});
