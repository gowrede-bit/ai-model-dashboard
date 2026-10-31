import { describe, it, expect } from 'vitest';
import { catalogueOnlyModels, catalogueOnlyKey } from './catalogueOnly';
import type { AIModel } from '../types/model';
import type { ReferencePriceSnapshot } from '../types/referencePrices';

/**
 * The catalogue-only list — the models a third-party price catalogue lists and no provider's
 * own endpoint hands us.
 *
 * The rule is per-provider, and the tests below pin down why that matters: a model id is not
 * a model, and a gateway serving one vendor's weights must not suppress the vendor's own row.
 */

const model = (over: Partial<AIModel>): AIModel =>
  ({
    id: 'x',
    name: 'X',
    shortName: 'X',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#000',
    category: 'chat',
    categoryLabel: 'Chat',
    description: '',
    contextWindow: 0,
    parameterSize: '',
    freeTierType: '',
    status: 'operational',
    statusMessage: '',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: []
    },
    pricing: { freeTier: false, freeTierDescription: '', priceSource: 'publisher' },
    rateLimits: {},
    bestFor: [],
    recommendedFallbacks: [],
    apiFormat: 'openai',
    tags: [],
    openCodeCompatible: true,
    requiresCreditCard: false,
    ...over
  }) as AIModel;

const snapshot = (entries: Record<string, Partial<ReferencePriceSnapshot['entries'][string]>>) =>
  ({
    scope: '',
    sources: {},
    entries: Object.fromEntries(
      Object.entries(entries).map(([key, value]) => [
        key,
        { source: 'litellm', modelKey: '', catalogueProvider: '', input: null, output: null, cacheRead: null, observedOn: '2026-10-29', ...value }
      ])
    )
  }) as unknown as ReferencePriceSnapshot;

describe('catalogueOnlyModels', () => {
  it('keeps a model no provider endpoint lists', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({ 'together:llama-x': { input: 1, output: 2 } }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows).toHaveLength(1);
    expect(rows[0][1]).toBe('llama-x');
  });

  it('drops a model the same provider already lists', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({ 'together:llama-x': { input: 1, output: 2 } }),
      curated: [model({ id: 'llama-x', providerId: 'together' })],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows).toHaveLength(0);
  });

  it('does not let one provider suppress another provider’s row', () => {
    // Together lists it; Anthropic's own endpoint does not. Anthropic's row is the one worth
    // showing, so dropping it because a gateway serves the same weights would be backwards.
    const rows = catalogueOnlyModels({
      reference: snapshot({ 'anthropic:claude-x': { input: 1, output: 2 } }),
      curated: [model({ id: 'claude-x', providerId: 'together' })],
      providerEndpoints: ['together:claude-x'],
      registryKeys: []
    });
    expect(rows).toHaveLength(1);
    expect(rows[0][0]).toBe('anthropic');
  });

  it('matches the registry by vendor, not by model name alone', () => {
    // `together/llama-x` in the registry is Together's listing. It must not suppress Anthropic's.
    const kept = catalogueOnlyModels({
      reference: snapshot({ 'anthropic:llama-x': { input: 1, output: 2 } }),
      curated: [],
      providerEndpoints: [],
      registryKeys: ['together/llama-x']
    });
    expect(kept).toHaveLength(1);

    // The same vendor does suppress its own row.
    const dropped = catalogueOnlyModels({
      reference: snapshot({ 'together:llama-x': { input: 1, output: 2 } }),
      curated: [],
      providerEndpoints: [],
      registryKeys: ['together/llama-x']
    });
    expect(dropped).toHaveLength(0);
  });

  it('drops listings that are not chat models', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'together:text-embedding-3-small': { input: 0.1, output: 0 },
        'together:whisper-1': { input: 0.1, output: 0 },
        'together:sora-2': { input: 1, output: 2 },
        'together:BAAI/bge-base-en-v1.5': { input: 0.1, output: 0 },
        'together:llama-guard-3-8b': { input: 0.1, output: 0 },
        'together:lyria-3.5': { input: 0.1, output: 0 },
        'together:ft:gpt-4o-2024-08-06': { input: 1, output: 2 },
        'together:llama-x': { input: 1, output: 2 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['llama-x']);
  });

  it('keeps chat models that merely accept images or speak', () => {
    // A vision model and an audio-output chat model both answer a chat request, so their
    // per-token price is a real figure and the unit on the page applies to them.
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'qwen:qwen3-vl-plus': { input: 1, output: 2 },
        'openai:gpt-audio-1.5': { input: 1, output: 2 },
        'openai:gpt-5-codex': { input: 1, output: 2 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1]).sort()).toEqual([
      'gpt-5-codex',
      'gpt-audio-1.5',
      'qwen3-vl-plus'
    ]);
  });

  it('drops catalogue keys that are not models at all', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'openai:container': { input: 1, output: 2 },
        'deepseek:search': { input: 1, output: 2 },
        'openai:gpt-5': { input: 1, output: 2 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['gpt-5']);
  });

  it('drops a dated snapshot when the model it points at is also listed', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'openai:gpt-5-nano': { input: 0.1, output: 0.4 },
        'openai:gpt-5-nano-2025-08-07': { input: 0.1, output: 0.4 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['gpt-5-nano']);
  });

  it('keeps a dated id when it is the only spelling of that model', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({ 'cohere:command-a-03-2025': { input: 2.5, output: 10 } }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['command-a-03-2025']);
  });

  it('drops an alias when the model it points at is also listed', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'google:gemini-flash': { input: 0.1, output: 0.4 },
        'google:gemini-flash-latest': { input: 0.1, output: 0.4 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['gemini-flash']);
  });

  it('groups by provider, then cheapest first inside the group', () => {
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'together:zeta': { input: 5, output: 10 },
        'openai:beta': { input: 9, output: 10 },
        'together:alpha': { input: 5, output: 10 },
        'openai:alpha': { input: 1, output: 2 },
        'together:cheap': { input: 0.1, output: 0.2 }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    // OpenAI before Together; inside each, the cheaper row first.
    expect(rows.map((row) => `${row[0]}:${row[1]}`)).toEqual([
      'openai:alpha',
      'openai:beta',
      'together:cheap',
      'together:alpha',
      'together:zeta'
    ]);
  });

  it('reads the price store’s trailing packaging segment off the key', () => {
    // The store keys are `provider:model:` — the trailing segment is the packaging slot, empty
    // for most entries. Leaving it on made every comparison miss.
    const rows = catalogueOnlyModels({
      reference: snapshot({ 'together:llama-x:': { input: 1, output: 2 } }),
      curated: [model({ id: 'llama-x', providerId: 'together' })],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows).toHaveLength(0);
  });

  it('keeps a one-sided price, and drops a row with no price at all', () => {
    // One side published is still a price; both null is "not published", which is not a row
    // on a page about prices. `referencePriceFor` applies the same rule to the same rows.
    const rows = catalogueOnlyModels({
      reference: snapshot({
        'together:half-priced': { input: 1, output: null },
        'together:unpriced': { input: null, output: null }
      }),
      curated: [],
      providerEndpoints: [],
      registryKeys: []
    });
    expect(rows.map((row) => row[1])).toEqual(['half-priced']);
    expect(rows[0][3]).toBeNull();
  });
});

describe('catalogueOnlyKey', () => {
  it('uses the catalogue’s own identity rule', () => {
    // The same rule the site groups families on, so this module introduces no second identity
    // claim the app is not already making.
    expect(catalogueOnlyKey('meta-llama/Llama-3.3-70B-Instruct')).toBe(
      catalogueOnlyKey('llama-3.3-70b')
    );
  });
});
