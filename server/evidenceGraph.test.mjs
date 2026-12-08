import { describe, expect, it } from 'vitest';
import { buildEvidenceGraph, clampDays } from './evidenceGraph.mjs';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const at = (daysAgo, hoursAgo = 0) =>
  new Date(NOW - daysAgo * DAY - hoursAgo * 60 * 60 * 1000).toISOString();
const day = (daysAgo) => at(daysAgo).slice(0, 10);

/** The digest the assistant actually holds: curated rows plus their registry door. */
const digest = {
  generatedAt: at(0),
  entries: [
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      shortName: 'gpt-4o',
      provider: 'OpenAI',
      providerId: 'openai',
      servingProvider: null,
      category: 'chat',
      categoryLabel: 'Fast Chat',
      lifecycle: 'active',
      contextWindow: 128000,
      inputPerMillion: 2.5,
      outputPerMillion: 10,
      priceSource: 'publisher',
      lastVerified: at(2),
      officialDocUrl: 'https://platform.openai.com/docs/models/gpt-4o',
      source: { url: 'https://openai.com/api/pricing', readAt: at(2), authority: 'publisher' },
      origin: 'curated'
    },
    {
      id: 'openai/gpt-4o',
      name: 'GPT-4o (OpenRouter)',
      shortName: 'gpt-4o',
      provider: 'OpenAI',
      providerId: 'openai',
      servingProvider: 'OpenRouter',
      gatewayId: 'openrouter',
      lifecycle: 'active',
      contextWindow: 128000,
      inputPerMillion: 2.6,
      outputPerMillion: 10.4,
      priceSource: 'gateway',
      lastVerified: at(1),
      source: { url: 'https://openrouter.ai/api/v1/models', readAt: at(1), authority: 'gateway' },
      origin: 'registry'
    },
    {
      id: 'qwen-2.5-coder-32b',
      name: 'Qwen 2.5 Coder 32B',
      shortName: 'qwen-coder',
      provider: 'Qwen',
      providerId: 'qwen',
      servingProvider: 'GroqCloud',
      gatewayId: 'groq',
      category: 'coding',
      categoryLabel: 'Coding',
      lifecycle: 'active',
      contextWindow: 131072,
      inputPerMillion: 0,
      outputPerMillion: 0,
      priceSource: 'publisher',
      lastVerified: at(3),
      source: { url: 'https://groq.com/pricing', readAt: at(3), authority: 'publisher' },
      origin: 'curated'
    }
  ]
};

function makeStores(overrides = {}) {
  const calls = { queryHistory: [], rttHistory: [], statusHistory: [], inferenceHistory: [] };
  const base = {
    calls,
    catalogue: async () => digest,
    queryHistory: (catalogueId, options) => {
      calls.queryHistory.push([catalogueId, options]);
      if (catalogueId === 'gpt-4o') {
        return {
          ok: true,
          days: 3,
          firstDay: day(10),
          lastDay: day(0),
          gaps: [day(5)],
          current: { day: day(0), source: 'litellm', input: 2.5, output: 10, usage: null },
          lowest: 2.5,
          highest: 3,
          moves: [{ kind: 'input', from: 3, to: 2.5, day: day(0) }]
        };
      }
      return { ok: false, reason: 'no_ledger_identity', id: catalogueId };
    },
    rttHistory: (options) => {
      calls.rttHistory.push(options);
      return {
        gateways: {
          openai: [
            { at: at(1), ms: 250 },
            { at: at(60), ms: 900 }
          ],
          openrouter: [
            { at: at(2), ms: 180 },
            { at: at(1), ms: 200 }
          ],
          groq: [{ at: at(1), ms: 90 }]
        },
        sampleCount: 5,
        oldestAt: at(60),
        newestAt: at(1)
      };
    },
    statusHistory: (options) => {
      calls.statusHistory.push(options);
      return new Map([
        // The publisher's own endpoint was last observed 60 days ago: outside a 30-day window
        // it is not evidence, and the graph must not turn its absence into a fabricated row.
        ['openai', [{ day: day(60), status: 'down', latencyMs: null, httpCode: 503 }]],
        ['openrouter', [{ day: day(1), status: 'operational', latencyMs: 180, httpCode: 200 }]],
        ['groq', [{ day: day(2), status: 'degraded', latencyMs: null, httpCode: 429 }]]
      ]);
    },
    inferenceHistory: (options) => {
      calls.inferenceHistory.push(options);
      return {
        samples: {
          'gpt-4o': [
            { at: at(1), ttftMs: 90, totalMs: 800, outputTokens: 100, tokensPerSec: 140.8 },
            { at: at(60), ttftMs: 200, totalMs: 2000, outputTokens: 50, tokensPerSec: 30 }
          ],
          'qwen-2.5-coder-32b': [
            { at: at(2), ttftMs: 40, totalMs: 500, outputTokens: 80, tokensPerSec: 170 }
          ]
        },
        sampleCount: 3,
        oldestAt: at(60),
        newestAt: at(1)
      };
    }
  };
  return { ...base, ...overrides, calls };
}

describe('buildEvidenceGraph', () => {
  it('keeps one listing per door, each with its own price, source and day', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { modelId: 'gpt-4o' });

    expect(graph.ok).toBe(true);
    expect(graph.model).toMatchObject({
      id: 'gpt-4o',
      providerId: 'openai',
      gatewayId: 'openai',
      priceSource: 'publisher'
    });
    expect(graph.listings.map((listing) => listing.gatewayId)).toEqual(['openai', 'openrouter']);

    const direct = graph.listings[0];
    expect(direct.price).toMatchObject({
      input: 2.5,
      output: 10,
      priceSource: 'publisher',
      sourceUrl: 'https://openai.com/api/pricing',
      readAt: at(2)
    });
    const gateway = graph.listings[1];
    expect(gateway.price).toMatchObject({
      input: 2.6,
      output: 10.4,
      priceSource: 'gateway',
      sourceUrl: 'https://openrouter.ai/api/v1/models'
    });
    expect(gateway.upstreamModelId).toBe('openai/gpt-4o');
    expect(graph.model.sources).toContain('https://openai.com/api/pricing');
    expect(graph.model.sources).toContain('https://platform.openai.com/docs/models/gpt-4o');
  });

  it('reduces the ledger window and keeps the recorded moves', async () => {
    const stores = makeStores();
    const graph = await buildEvidenceGraph(stores, { modelId: 'gpt-4o', days: 14 });

    expect(stores.calls.queryHistory).toEqual([['gpt-4o', { days: 14 }]]);
    expect(graph.priceHistory).toEqual({
      days: 3,
      firstDay: day(10),
      lastDay: day(0),
      gaps: [day(5)],
      current: { day: day(0), source: 'litellm', input: 2.5, output: 10, usage: null },
      lowest: 2.5,
      highest: 3,
      moves: [{ kind: 'input', from: 3, to: 2.5, day: day(0) }]
    });
  });

  it('says "no history" with null rather than an empty chart', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { modelId: 'qwen-2.5-coder-32b' });

    expect(graph.ok).toBe(true);
    expect(graph.priceHistory).toBeNull();
  });

  it('says "no latency" with null rather than a fast model', async () => {
    const stores = makeStores({
      rttHistory: () => ({ gateways: {}, sampleCount: 0, oldestAt: null, newestAt: null })
    });
    const graph = await buildEvidenceGraph(stores, { modelId: 'qwen-2.5-coder-32b' });

    expect(graph.latency).toBeNull();
  });

  it('leaves out a gateway whose only reading is outside the window', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { modelId: 'gpt-4o' });

    expect(graph.statuses).toEqual([
      { gatewayId: 'openrouter', day: day(1), status: 'operational', latencyMs: 180, httpCode: 200 }
    ]);
  });

  it('bounds the round trips and generations to the requested days', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { modelId: 'gpt-4o', days: 30 });

    expect(graph.latency.count).toBe(1);
    expect(graph.latency.series).toEqual([
      { at: at(1), latencyMs: 250, source: 'gateway_round_trip' }
    ]);
    expect(graph.latency.p50).toBe(250);
    expect(graph.latency.p95).toBe(250);
    expect(graph.inferences).toHaveLength(1);
    expect(graph.inferences[0]).toMatchObject({ modelId: 'gpt-4o', ttftMs: 90 });
  });

  it('pairs two page rows for the same upstream model, keeping both prices', async () => {
    const pageEntry = (overrides) => ({
      id: 'row',
      name: 'Claude Fable 5',
      provider: 'Anthropic',
      providerId: 'anthropic',
      gatewayId: 'deepinfra',
      upstreamModelId: 'anthropic/claude-fable-5',
      lifecycle: 'active',
      inputPerMillion: 1,
      outputPerMillion: 2,
      priceSource: 'publisher',
      source: { url: 'https://deepinfra.test/pricing', readAt: at(1) },
      origin: 'catalogue',
      ...overrides
    });
    const stores = makeStores({
      catalogue: async () => ({
        entries: [
          pageEntry({ id: 'deepinfra-claude' }),
          pageEntry({
            id: 'together-claude',
            gatewayId: 'together',
            inputPerMillion: 0.9,
            source: { url: 'https://together.test/pricing', readAt: at(2) }
          }),
          pageEntry({ id: 'other-model', upstreamModelId: 'other/model' })
        ]
      })
    });

    const graph = await buildEvidenceGraph(stores, { modelId: 'deepinfra-claude' });

    expect(graph.listings.map((listing) => listing.gatewayId)).toEqual(['deepinfra', 'together']);
    expect(graph.listings[1].price).toMatchObject({
      input: 0.9,
      sourceUrl: 'https://together.test/pricing'
    });
  });

  it('gets a model wrong by name, not by guessing: unknown_model', async () => {
    await expect(
      buildEvidenceGraph(makeStores(), { modelId: 'not-a-model' })
    ).resolves.toEqual({ ok: false, reason: 'unknown_model' });
  });

  it('refuses a gateway it never recorded: unknown_gateway', async () => {
    await expect(
      buildEvidenceGraph(makeStores(), { gatewayId: 'not-a-gateway' })
    ).resolves.toEqual({ ok: false, reason: 'unknown_gateway' });
  });

  it('refuses a question with no subject at all', async () => {
    await expect(buildEvidenceGraph(makeStores(), {})).resolves.toEqual({
      ok: false,
      reason: 'missing_subject'
    });
  });

  it('describes a gateway on its own, with no invented model', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { gatewayId: 'openrouter', days: 30 });

    expect(graph.ok).toBe(true);
    expect(graph.model).toBeNull();
    expect(graph.listings).toHaveLength(1);
    expect(graph.listings[0].providerId).toBe('openai');
    expect(graph.priceHistory).toBeNull();
    expect(graph.latency.count).toBe(2);
    expect(graph.statuses).toEqual([
      { gatewayId: 'openrouter', day: day(1), status: 'operational', latencyMs: 180, httpCode: 200 }
    ]);
    expect(graph.inferences).toEqual([]);
  });

  it('pairs the requested gateway with the model and filters the statuses to it', async () => {
    const graph = await buildEvidenceGraph(makeStores(), {
      modelId: 'gpt-4o',
      gatewayId: 'openrouter'
    });

    expect(graph.model.gatewayId).toBe('openrouter');
    expect(graph.latency.count).toBe(2);
    expect(graph.statuses.map((row) => row.gatewayId)).toEqual(['openrouter']);
  });

  it('returns plain JSON, with no Maps, Dates or undefined values', async () => {
    const graph = await buildEvidenceGraph(makeStores(), { modelId: 'gpt-4o' });
    expect(JSON.parse(JSON.stringify(graph))).toEqual(graph);
  });
});

describe('clampDays', () => {
  it('defaults to 30 and bounds to 1..90', () => {
    expect(clampDays(undefined)).toBe(30);
    expect(clampDays(0)).toBe(1);
    expect(clampDays(91)).toBe(90);
    expect(clampDays(7.8)).toBe(7);
    expect(clampDays('nonsense')).toBe(30);
  });
});
