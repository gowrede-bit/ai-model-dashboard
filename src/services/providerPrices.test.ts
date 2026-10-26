import { describe, it, expect } from 'vitest';

import {
  providerPriceFor,
  providerPricesForModel,
  providerPriceSourceState,
  providerPriceCount
} from './providerPrices';
import type { ProviderPriceSnapshot, ProviderPriceSourceId } from '../types/providerPrices';

/**
 * A fixture snapshot, so the reader is tested against shapes rather than live data — the live
 * prices move daily, and a test that asserted today's number would fail tomorrow for the right
 * reason and the wrong cause.
 */
const snapshot: ProviderPriceSnapshot = {
  scope: 'test fixture',
  generatedAt: '2026-10-25T12:00:00.000Z',
  firstRunAt: '2026-10-25T12:00:00.000Z',
  sources: {
    deepinfra: {
      url: 'https://api.deepinfra.com/v1/openai/models',
      authority: 'vendor',
      label: 'DeepInfra',
      note: "DeepInfra's own listing price.",
      readAt: '2026-10-25T12:00:00.000Z',
      ok: true,
      listings: 2
    },
    novita: {
      url: 'https://api.novita.ai/v3/openai/models',
      authority: 'vendor',
      label: 'Novita AI',
      note: "Novita's own listing price.",
      readAt: '2026-10-25T12:00:00.000Z',
      ok: true,
      listings: 1
    },
    huggingface: {
      url: 'https://router.huggingface.co/v1/models',
      authority: 'vendor',
      label: 'Hugging Face Inference Providers',
      note: 'The HF router pass-through price.',
      readAt: '2026-10-25T12:00:00.000Z',
      ok: true,
      listings: 2
    }
  },
  prices: {
    'deepinfra:meta-llama/Llama-3.3-70B-Instruct-Turbo': {
      source: 'deepinfra',
      modelId: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      provider: null,
      input: 0.1,
      output: 0.32,
      cacheRead: null,
      at: '2026-10-25'
    },
    'deepinfra:some/model-with-no-price': {
      source: 'deepinfra',
      modelId: 'some/model-with-no-price',
      provider: null,
      input: null,
      output: null,
      cacheRead: null,
      at: '2026-10-25'
    },
    'novita:deepseek/deepseek-v4.1-flash-1017': {
      source: 'novita',
      modelId: 'deepseek/deepseek-v4.1-flash-1017',
      provider: null,
      input: 0.3,
      output: 1.2,
      cacheRead: 0.006,
      at: '2026-10-25'
    },
    'huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita': {
      source: 'huggingface',
      modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
      provider: 'novita',
      input: 0.3,
      output: 1.2,
      cacheRead: null,
      at: '2026-10-25'
    },
    'huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten': {
      source: 'huggingface',
      modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
      provider: 'baseten',
      input: 0.5,
      output: 2.0,
      cacheRead: null,
      at: '2026-10-25'
    }
  },
  changes: []
};

describe('providerPriceFor', () => {
  it('returns the published price for a direct source, matched on the provider’s own id', () => {
    const entry = providerPriceFor('deepinfra', 'meta-llama/Llama-3.3-70B-Instruct-Turbo', snapshot);
    expect(entry?.input).toBe(0.1);
    expect(entry?.output).toBe(0.32);
    expect(entry?.source).toBe('deepinfra');
  });

  it('returns the cheapest published entry for the HF router, naming its provider', () => {
    // HF offers :cheapest as a documented routing policy, so the lowest published figure is a
    // fact about the published set — and unlike the default :fastest policy it does not move
    // with the provider order in the response.
    const entry = providerPriceFor('huggingface', 'deepseek-ai/DeepSeek-V4.1-Flash-1017', snapshot);
    expect(entry?.provider).toBe('novita');
    expect(entry?.input).toBe(0.3);
  });

  it('returns null for a listing whose reading holds no price', () => {
    // The source listed the model and published no figure. That is "Not published", not $0.
    expect(providerPriceFor('deepinfra', 'some/model-with-no-price', snapshot)).toBeNull();
  });

  it('returns null for a provider with no recorded source', () => {
    expect(providerPriceFor('openai', 'gpt-5', snapshot)).toBeNull();
    expect(providerPriceFor('groq', 'llama-3.3-70b-versatile', snapshot)).toBeNull();
  });

  it('returns null for an id the source never published', () => {
    expect(providerPriceFor('deepinfra', 'no/such-model', snapshot)).toBeNull();
  });
});

describe('providerPricesForModel', () => {
  it('lists every recorded reading, including the pricier ones', () => {
    const entries = providerPricesForModel('huggingface', 'deepseek-ai/DeepSeek-V4.1-Flash-1017', snapshot);
    expect(entries.map((e) => e.provider).sort()).toEqual(['baseten', 'novita']);
  });
});

describe('providerPriceSourceState', () => {
  it('exposes where a figure came from, so a card can cite it', () => {
    const state = providerPriceSourceState('deepinfra', snapshot);
    expect(state?.url).toBe('https://api.deepinfra.com/v1/openai/models');
    expect(state?.note).toContain('own listing price');
  });

  it('returns null for an unknown source', () => {
    // OpenRouter is a real source — of the registry snapshot, not of provider prices. Cast
    // because the point is exactly that it is not one of this store's sources.
    expect(providerPriceSourceState('openrouter' as ProviderPriceSourceId, snapshot)).toBeNull();
  });
});

describe('providerPriceCount', () => {
  it('counts the readings in the snapshot', () => {
    expect(providerPriceCount(snapshot)).toBe(5);
  });
});
