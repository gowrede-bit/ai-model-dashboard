import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runEvidenceTool } from './evidenceTool.mjs';
import { TOOL_SPECS } from './prompt.mjs';

// The data layer is owned separately. This virtual fake pins the adapter's contract without
// creating a stub server/evidenceGraph.mjs or depending on that module's implementation.
const { buildEvidenceGraph } = vi.hoisted(() => ({ buildEvidenceGraph: vi.fn() }));
vi.mock('../evidenceGraph.mjs', () => ({ buildEvidenceGraph }));

const stores = {
  modelIds: ['qwen-2.5-coder-32b'],
  gatewayIds: ['openrouter', 'groq']
};

function recordedGraph(modelId, gatewayId, days) {
  return {
    ok: true,
    model: {
      id: modelId,
      name: 'Qwen 2.5 Coder 32B',
      shortName: 'Qwen Coder',
      providerId: 'qwen',
      gatewayId,
      category: 'coding',
      lifecycle: 'active',
      contextWindow: 131072,
      priceSource: 'gateway',
      sources: ['https://example.test/model']
    },
    listings: [
      {
        providerId: 'qwen',
        gatewayId,
        providerName: 'Qwen',
        upstreamModelId: 'qwen/qwen-2.5-coder-32b-instruct',
        endpointUrl: 'https://example.test/v1/chat/completions',
        price: {
          input: 0.1,
          output: 0.2,
          cacheRead: null,
          priceSource: 'gateway',
          sourceUrl: 'https://example.test/pricing',
          readAt: '2026-11-14T12:00:00.000Z'
        },
        contextWindow: 131072,
        lifecycle: 'active'
      }
    ],
    priceHistory: {
      days,
      firstDay: '2026-11-01',
      lastDay: '2026-11-14',
      gaps: 1,
      current: { day: '2026-11-14', input: 0.1, output: 0.2 },
      lowest: { day: '2026-11-14', input: 0.1, output: 0.2 },
      highest: { day: '2026-11-01', input: 0.12, output: 0.24 },
      moves: [{ day: '2026-11-14', field: 'input', from: 0.12, to: 0.1 }]
    },
    latency: {
      count: 2,
      latestMs: 180,
      p50: 170,
      p95: 180,
      oldestAt: '2026-11-14T11:00:00.000Z',
      newestAt: '2026-11-14T12:00:00.000Z',
      series: [
        { at: '2026-11-14T11:00:00.000Z', latencyMs: 160 },
        { at: '2026-11-14T12:00:00.000Z', latencyMs: 180 }
      ]
    },
    statuses: [
      { gatewayId, day: '2026-11-14', status: 'operational', latencyMs: 180, httpCode: 200 }
    ],
    inferences: [
      {
        modelId,
        at: '2026-11-14T12:00:00.000Z',
        ttftMs: 90,
        totalMs: 800,
        outputTokens: 100,
        tokensPerSec: 140.8
      }
    ]
  };
}

beforeEach(() => {
  buildEvidenceGraph.mockReset();
  buildEvidenceGraph.mockImplementation((store, { modelId, gatewayId, days }) => {
    if (modelId && !store.modelIds.includes(modelId)) return { ok: false, reason: 'unknown_model' };
    if (gatewayId && !store.gatewayIds.includes(gatewayId)) {
      return { ok: false, reason: 'unknown_gateway' };
    }
    return recordedGraph(
      modelId ?? 'qwen-2.5-coder-32b',
      gatewayId ?? 'openrouter',
      days
    );
  });
});

describe('runEvidenceTool', () => {
  it('returns the complete recorded-evidence shape and forwards the selected subject', async () => {
    const result = await runEvidenceTool(
      { modelId: 'qwen-2.5-coder-32b', gatewayId: 'openrouter', days: 14 },
      stores
    );

    expect(buildEvidenceGraph).toHaveBeenCalledWith(stores, {
      modelId: 'qwen-2.5-coder-32b',
      gatewayId: 'openrouter',
      days: 14
    });
    expect(Object.keys(result)).toEqual([
      'ok',
      'model',
      'listings',
      'priceHistory',
      'latency',
      'statuses',
      'inferences'
    ]);
    expect(result).toMatchObject({
      ok: true,
      model: { id: 'qwen-2.5-coder-32b', gatewayId: 'openrouter', lifecycle: 'active' },
      priceHistory: { days: 14, firstDay: '2026-11-01', lastDay: '2026-11-14', gaps: 1 },
      latency: { count: 2, latestMs: 180, p50: 170, p95: 180 }
    });
    expect(result.listings[0].price).toMatchObject({ input: 0.1, output: 0.2, priceSource: 'gateway' });
    expect(result.statuses).toEqual([
      { gatewayId: 'openrouter', day: '2026-11-14', status: 'operational', latencyMs: 180, httpCode: 200 }
    ]);
    expect(result.inferences[0]).toMatchObject({ modelId: 'qwen-2.5-coder-32b', ttftMs: 90 });
  });

  it.each([
    [{ modelId: 'not-a-model' }, 'unknown_model'],
    [{ gatewayId: 'not-a-gateway' }, 'unknown_gateway']
  ])('preserves the %s failure as %s', async (args, reason) => {
    await expect(runEvidenceTool(args, stores)).resolves.toEqual({ ok: false, reason });
  });

  it('defaults and bounds the requested history window', async () => {
    await runEvidenceTool({ modelId: 'qwen-2.5-coder-32b' }, stores);
    await runEvidenceTool({ modelId: 'qwen-2.5-coder-32b', days: 0 }, stores);
    await runEvidenceTool({ modelId: 'qwen-2.5-coder-32b', days: 91 }, stores);
    await runEvidenceTool({ modelId: 'qwen-2.5-coder-32b', days: 7.8 }, stores);

    expect(buildEvidenceGraph.mock.calls.map(([, options]) => options.days)).toEqual([30, 1, 90, 7]);
    const declaration = TOOL_SPECS.find((spec) => spec.function.name === 'evidence_graph');
    expect(declaration.function.parameters.properties.days).toMatchObject({
      type: 'number',
      minimum: 1,
      maximum: 90,
      default: 30
    });
  });

  it('says the evidence is unavailable when the deployment wired no stores', async () => {
    await expect(runEvidenceTool({ modelId: 'qwen-2.5-coder-32b' }, null)).resolves.toEqual({
      ok: false,
      reason: 'evidence_unavailable'
    });
    expect(buildEvidenceGraph).not.toHaveBeenCalled();
  });

  it('returns plain JSON data, with no Maps, Dates or functions', async () => {
    const result = await runEvidenceTool({ gatewayId: 'groq', days: 30 }, stores);

    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    const visit = (value) => {
      expect(value).not.toBeInstanceOf(Map);
      expect(value).not.toBeInstanceOf(Date);
      expect(typeof value).not.toBe('function');
      if (value && typeof value === 'object') {
        for (const child of Object.values(value)) visit(child);
      }
    };
    visit(result);
  });
});
