import { describe, expect, it } from 'vitest';

import { applyGatewayHistory, fetchGatewayHistory, fetchGatewayStates } from './gatewayHistory';
import type { AIModel, RttSample } from '../types/model';

/**
 * The server's stored gateway history.
 *
 * The two things that would quietly mislead are the ones these cover: a stored reading being
 * attributed to the reader's browser (it was measured by the server), and the same reading being
 * drawn twice when the live sweep and the server's round land on the same instant.
 */

function model(overrides: Partial<AIModel> = {}): AIModel {
  return {
    id: 'openrouter/claude-opus-5',
    providerId: 'anthropic',
    gatewayId: 'openrouter',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      rttHistory: [],
      lastHttpCode: null,
      statusVerified: false,
      probed: false,
      lastChecked: 'never'
    },
    ...overrides
  } as AIModel;
}

function withHistory(samples: RttSample[]): AIModel {
  const base = model();
  return { ...base, metrics: { ...base.metrics, rttHistory: samples } };
}

describe('folding the stored series in', () => {
  it('keys on the serving gateway, not the publisher', () => {
    // An OpenRouter listing is measured at OpenRouter's endpoint. Keying on the publisher would
    // put Anthropic's numbers on it.
    const updated = applyGatewayHistory([model()], {
      openrouter: [{ at: 1000, value: 412, source: 'server' }]
    });

    expect(updated[0].metrics.rttHistory).toEqual([{ at: 1000, value: 412, source: 'server' }]);
  });

  it('leaves a model whose gateway has no history alone', () => {
    const before = model();
    const updated = applyGatewayHistory([before], { openai: [{ at: 1000, value: 90, source: 'server' }] });
    expect(updated[0]).toBe(before);
  });

  it('keeps the live reading and adds the stored ones', () => {
    const live: RttSample = { at: 5000, value: 500, source: 'sweep' };
    const updated = applyGatewayHistory([withHistory([live])], {
      openrouter: [
        { at: 1000, value: 400, source: 'server' },
        { at: 2000, value: 420, source: 'server' }
      ]
    });

    expect(updated[0].metrics.rttHistory.map((s) => s.at)).toEqual([1000, 2000, 5000]);
  });

  it('does not draw the same reading twice', () => {
    // The live sweep and the server's own round can land on the same instant. A doubled point
    // changes the distribution the summary is computed from.
    const existing: RttSample = { at: 1000, value: 400, source: 'server' };
    const updated = applyGatewayHistory([withHistory([existing])], {
      openrouter: [{ at: 1000, value: 400, source: 'server' }]
    });

    expect(updated[0].metrics.rttHistory).toHaveLength(1);
  });

  it('does not let a long visit push the server record out of the chart', () => {
    const updated = applyGatewayHistory([model()], {
      openrouter: [{ at: 1000, value: 400, source: 'server' }]
    });
    expect(updated[0].metrics.rttHistory).toHaveLength(1);
  });

  it('keeps the newest readings when the server has more than the chart shows', () => {
    const stored = Array.from({ length: 60 }, (_, i) => ({
      at: 1000 + i,
      value: 100 + i,
      source: 'server' as const
    }));

    const updated = applyGatewayHistory([model()], { openrouter: stored }, 40);
    const series = updated[0].metrics.rttHistory;
    expect(series).toHaveLength(40);
    expect(series.at(-1)?.at).toBe(1059);
  });

  it('is a no-op with no history at all', () => {
    const before = model();
    expect(applyGatewayHistory([before], {})[0]).toBe(before);
  });
});

describe('reading the server response', () => {
  it('returns an empty map when the server is not there', async () => {
    // The app has to keep working as a static build with no server at all.
    const original = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    try {
      expect(await fetchGatewayHistory()).toEqual({});
    } finally {
      globalThis.fetch = original;
    }
  });

  it('drops a reading it cannot parse rather than repairing it', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          ok: true,
          gateways: {
            openrouter: [
              { at: '2026-11-28T06:00:00.000Z', ms: 412 },
              { at: 'not a date', ms: 300 },
              { at: '2026-11-28T07:00:00.000Z', ms: -5 },
              { at: '2026-11-28T08:00:00.000Z', ms: 'fast' }
            ]
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;
    try {
      const history = await fetchGatewayHistory();
      expect(history.openrouter).toEqual([
        { at: Date.parse('2026-11-28T06:00:00.000Z'), value: 412, source: 'server' }
      ]);
    } finally {
      globalThis.fetch = original;
    }
  });

  it('refuses a payload that is not the one it asked for', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ ok: false, gateways: { openrouter: [{ at: 'x', ms: 1 }] } }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })) as typeof fetch;
    try {
      expect(await fetchGatewayHistory()).toEqual({});
    } finally {
      globalThis.fetch = original;
    }
  });
});

describe('the server\'s verdicts', () => {
  it('reads the states the server recorded', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          ok: true,
          states: {
            groq: { status: 'operational', latencyMs: 143, httpCode: 200, day: '2026-12-07' },
            together: { status: 'degraded', latencyMs: 2400, httpCode: 503, day: '2026-12-07' }
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;
    try {
      const states = await fetchGatewayStates();
      expect(states.groq.status).toBe('operational');
      expect(states.groq.latencyMs).toBe(143);
      expect(states.together.status).toBe('degraded');
    } finally {
      globalThis.fetch = original;
    }
  });

  it('drops a verdict it cannot read rather than guessing at it', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          ok: true,
          states: {
            groq: { status: 'fine', latencyMs: 143, httpCode: 200, day: '2026-12-07' },
            together: { status: 'operational', latencyMs: 10, httpCode: 200, day: 'yesterday' }
          }
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;
    try {
      expect(await fetchGatewayStates()).toEqual({});
    } finally {
      globalThis.fetch = original;
    }
  });

  it('carries on without them when the server has none', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    try {
      expect(await fetchGatewayStates()).toEqual({});
    } finally {
      globalThis.fetch = original;
    }
  });
});
