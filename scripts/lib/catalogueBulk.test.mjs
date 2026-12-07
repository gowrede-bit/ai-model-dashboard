import { describe, it, expect } from 'vitest';

import {
  buildProviderRow,
  buildReferenceRow,
  listingId,
  priceLine,
  selectBulkRows
} from './catalogueBulk.mjs';

const PROVIDERS = new Map([
  ['deepinfra', { id: 'deepinfra', name: 'DeepInfra', color: '#0EA5E9', website: 'https://deepinfra.com' }],
  ['together', { id: 'together', name: 'Together AI', color: '#0F6FFF', website: 'https://together.ai' }]
]);
const ENDPOINTS = new Map([
  ['deepinfra', 'https://api.deepinfra.com/v1/openai/chat/completions'],
  ['together', 'https://api.together.xyz/v1/chat/completions']
]);

const providerEntry = (overrides = {}) => ({
  source: 'deepinfra',
  modelId: 'anthropic/claude-fable-5',
  provider: null,
  input: 10,
  output: 50,
  cacheRead: null,
  context: 1000000,
  maxOutput: 64000,
  description: 'A published description.',
  modality: null,
  released: '2026-10-01',
  at: '2026-12-06',
  ...overrides
});

const referenceEntry = (overrides = {}) => ({
  source: 'litellm',
  modelKey: 'together_ai/qwen3-235b',
  catalogueProvider: 'Together',
  input: 0.22,
  output: 0.88,
  cacheRead: null,
  contextWindow: 262144,
  maxOutput: null,
  observedOn: '2026-12-06',
  ...overrides
});

describe('a row from a provider\'s own endpoint', () => {
  it('carries the price the provider published, as a publisher price', () => {
    const row = buildProviderRow({
      rail: 'deepinfra',
      entry: providerEntry(),
      railState: { url: 'https://api.deepinfra.com/v1/openai/models', label: 'DeepInfra' },
      provider: PROVIDERS.get('deepinfra'),
      endpointUrl: ENDPOINTS.get('deepinfra')
    });

    expect(row.pricing.priceSource).toBe('publisher');
    expect(row.pricing.inputPerMillion).toBe(10);
    expect(row.pricing.outputPerMillion).toBe(50);
    expect(row.pricing.source.authority).toBe('vendor');
    expect(row.pricing.source.readAt).toBe('2026-12-06');
  });

  it('cites the source for every fact it states', () => {
    const row = buildProviderRow({
      rail: 'deepinfra',
      entry: providerEntry(),
      railState: { url: 'https://api.deepinfra.com/v1/openai/models', label: 'DeepInfra' },
      provider: PROVIDERS.get('deepinfra'),
      endpointUrl: ENDPOINTS.get('deepinfra')
    });

    expect(row.provenance.contextWindow.readAt).toBe('2026-12-06');
    expect(row.provenance.maxOutputTokens.readAt).toBe('2026-12-06');
    expect(row.provenance.description.readAt).toBe('2026-12-06');
    // Nothing was published for the modality, so nothing is stated and nothing is cited.
    expect(row.modality).toBeUndefined();
    expect(row.provenance.modality).toBeUndefined();
  });

  it('leaves a field the endpoint published nothing for unstated', () => {
    const row = buildProviderRow({
      rail: 'deepinfra',
      entry: providerEntry({ context: null, maxOutput: null, description: null, released: null }),
      railState: { url: 'https://api.deepinfra.com/v1/openai/models', label: 'DeepInfra' },
      provider: PROVIDERS.get('deepinfra'),
      endpointUrl: ENDPOINTS.get('deepinfra')
    });

    expect(row.contextWindow).toBeUndefined();
    expect(row.maxOutputTokens).toBeUndefined();
    expect(row.releaseDate).toBeUndefined();
  });

  it('is a current choice on the provider, with nothing measured', () => {
    // The provider published this listing on its own endpoint today — the same evidence the
    // live discovery reads — so the row is a current choice on that rail, exactly as the live
    // row for the same listing is. What has not been checked is the publisher's own model list.
    const row = buildProviderRow({
      rail: 'deepinfra',
      entry: providerEntry(),
      railState: { url: 'https://api.deepinfra.com/v1/openai/models', label: 'DeepInfra' },
      provider: PROVIDERS.get('deepinfra'),
      endpointUrl: ENDPOINTS.get('deepinfra')
    });

    expect(row.lifecycle).toBe('active');
    expect(row.metrics.probed).toBe(false);
    expect(row.statusMessage).toMatch(/not observed/i);
  });

  it('says which half of the price the source published', () => {
    expect(priceLine({ input: 1.5, output: 6 }, 'DeepInfra')).toBe('Input $1.50/1M · Output $6.00/1M, per DeepInfra');
    expect(priceLine({ input: 1.5, output: null }, 'DeepInfra')).toBe('Input $1.50/1M, per DeepInfra');
    expect(priceLine({ input: null, output: 6 }, 'DeepInfra')).toBe('Output $6.00/1M, per DeepInfra');
  });
});

describe('a row from a third-party catalogue', () => {
  it('labels the price as a transcription, not the vendor\'s own figure', () => {
    const row = buildReferenceRow({
      rail: 'together',
      modelId: 'qwen3-235b',
      entry: referenceEntry(),
      sourceState: { sourceUrl: 'https://github.com/BerriAI/litellm', sourceDay: '2026-12-06' },
      provider: PROVIDERS.get('together'),
      endpointUrl: ENDPOINTS.get('together')
    });

    expect(row.pricing.priceSource).toBe('reference');
    expect(row.pricing.source.authority).toBe('secondary');
    expect(row.pricing.source.readAt).toBe('2026-12-06');
    expect(row.pricing.inputPerMillion).toBe(0.22);
  });

  it('stays unverified, because nobody read that rail\'s own list', () => {
    // The catalogue says the rail serves the model; the rail has not said so. The row says so
    // too — and the status count does not treat the epistemic state as a veto on an observation.
    const row = buildReferenceRow({
      rail: 'together',
      modelId: 'qwen3-235b',
      entry: referenceEntry(),
      sourceState: { sourceUrl: 'https://github.com/BerriAI/litellm', sourceDay: '2026-12-06' },
      provider: PROVIDERS.get('together'),
      endpointUrl: ENDPOINTS.get('together')
    });

    expect(row.lifecycle).toBe('unverified');
  });

  it('keeps a model the catalogue listed but priced nowhere', () => {
    // The catalogue published the model and its window; it published no price. The row says
    // "Not published" for the price and keeps the window it did publish.
    const row = buildReferenceRow({
      rail: 'together',
      modelId: 'qwen3-235b',
      entry: referenceEntry({ input: null, output: null }),
      sourceState: { sourceUrl: 'https://github.com/BerriAI/litellm', sourceDay: '2026-12-06' },
      provider: PROVIDERS.get('together'),
      endpointUrl: ENDPOINTS.get('together')
    });

    expect(row.pricing.inputPerMillion).toBeUndefined();
    expect(row.contextWindow).toBe(262144);
  });

  it('drops a listing the catalogue said nothing about', () => {
    const row = buildReferenceRow({
      rail: 'together',
      modelId: 'qwen3-235b',
      entry: referenceEntry({ input: null, output: null, contextWindow: null }),
      sourceState: { sourceUrl: 'https://github.com/BerriAI/litellm', sourceDay: '2026-12-06' },
      provider: PROVIDERS.get('together'),
      endpointUrl: ENDPOINTS.get('together')
    });

    expect(row).toBeNull();
  });
});

describe('selecting the rows', () => {
  it('skips a listing the catalogue already carries', () => {
    const { rows, rejected } = selectBulkRows({
      providerPrices: { 'deepinfra:anthropic/claude-fable-5': providerEntry() },
      referencePrices: {},
      coveredListings: new Set(['deepinfra:claudefable5']),
      providers: PROVIDERS,
      endpoints: ENDPOINTS
    });

    expect(rows).toHaveLength(0);
    expect(rejected['already-in-catalogue']).toBe(1);
  });

  it('skips a rail this app cannot call', () => {
    const { rows, rejected } = selectBulkRows({
      providerPrices: {},
      referencePrices: { 'together:qwen3-235b': referenceEntry() },
      coveredListings: new Set(),
      providers: PROVIDERS,
      endpoints: new Map([['deepinfra', ENDPOINTS.get('deepinfra')]])
    });

    expect(rows).toHaveLength(0);
    expect(rejected['no-endpoint']).toBe(1);
  });

  it('takes the cheapest published entry when a model is listed by several providers', () => {
    // The Hugging Face router lists one model per underlying provider, each at its own rate.
    const { rows } = selectBulkRows({
      providerPrices: {
        'huggingface:qwen/qwen3:akashml': { ...providerEntry({ source: 'huggingface', modelId: 'qwen/qwen3', provider: 'akashml', input: 2, output: 4 }) },
        'huggingface:qwen/qwen3:novita': { ...providerEntry({ source: 'huggingface', modelId: 'qwen/qwen3', provider: 'novita', input: 1, output: 3 }) }
      },
      referencePrices: {},
      coveredListings: new Set(),
      providers: new Map([['huggingface', { id: 'huggingface', name: 'HF Inference Providers', color: '#FBBF24', website: 'https://huggingface.co' }]]),
      endpoints: new Map([['huggingface', 'https://router.huggingface.co/v1/chat/completions']])
    });

    expect(rows).toHaveLength(1);
    expect(rows[0].pricing.inputPerMillion).toBe(1);
  });

  it('uses the id the runtime discovery would use', () => {
    expect(listingId('deepinfra', 'anthropic/claude-fable-5')).toBe('deepinfra-anthropic-claude-fable-5');
  });
});
