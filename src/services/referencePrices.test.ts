import { describe, it, expect } from 'vitest';

import { referencePriceFor, referencePriceSourceState, referencePriceCount } from './referencePrices';
import type { ReferencePriceSnapshot } from '../types/referencePrices';

/**
 * A fixture snapshot, so the reader is tested against shapes rather than live data — the
 * catalogues move daily, and a test pinned to today's number would fail tomorrow for the right
 * reason and the wrong cause.
 */
const snapshot: ReferencePriceSnapshot = {
  scope: 'test fixture',
  generatedAt: '2026-10-25T12:00:00.000Z',
  sources: {
    litellm: {
      sourceDay: '2026-10-25',
      sourceUrl: 'https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json'
    },
    modelsdev: {
      sourceDay: '2026-10-24',
      sourceUrl: 'https://github.com/sst/models.dev'
    }
  },
  entries: {
    'openai:gpt-4o': {
      source: 'litellm',
      modelKey: 'gpt-4o',
      catalogueProvider: 'openai',
      input: 2.5,
      output: 10,
      cacheRead: null,
      observedOn: '2026-10-25'
    },
    'groq:llama-3.3-70b-versatile': {
      source: 'modelsdev',
      modelKey: 'groq/llama-3.3-70b-versatile',
      catalogueProvider: 'Groq',
      input: 0.59,
      output: 0.79,
      cacheRead: null,
      observedOn: '2026-10-24'
    },
    'openai:some-unpriced-model': {
      source: 'litellm',
      modelKey: 'openai/some-unpriced-model',
      catalogueProvider: 'openai',
      input: null,
      output: null,
      cacheRead: null,
      observedOn: '2026-10-25'
    }
  }
};

describe('referencePriceFor', () => {
  it('returns the transcribed price for a mapped provider, matched on its own id', () => {
    const entry = referencePriceFor('openai', 'gpt-4o', snapshot);
    expect(entry?.input).toBe(2.5);
    expect(entry?.output).toBe(10);
    expect(entry?.source).toBe('litellm');
  });

  it('names the catalogue the figure came from, so the label cannot lie', () => {
    const entry = referencePriceFor('groq', 'llama-3.3-70b-versatile', snapshot);
    expect(entry?.source).toBe('modelsdev');
    expect(entry?.input).toBe(0.59);
  });

  it('returns null for a provider no catalogue prices on AI Model Pulse’s rail', () => {
    // DeepInfra and Novita publish their own prices — those come from the provider store, not
    // from here, so this reader does not carry them at all.
    expect(referencePriceFor('deepinfra', 'meta-llama/Llama-3.3-70B-Instruct-Turbo', snapshot)).toBeNull();
    expect(referencePriceFor('huggingface', 'deepseek-ai/DeepSeek-V4.1-Flash-1017', snapshot)).toBeNull();
  });

  it('returns null for an id no catalogue lists — no fuzzy matching', () => {
    // A date suffix is a different row until a source says otherwise.
    expect(referencePriceFor('openai', 'gpt-4o-2024-08-06', snapshot)).toBeNull();
    expect(referencePriceFor('openai', 'gpt-4o-mini', snapshot)).toBeNull();
  });

  it('returns null for a listing whose reading holds no price', () => {
    expect(referencePriceFor('openai', 'some-unpriced-model', snapshot)).toBeNull();
  });
});

describe('referencePriceSourceState', () => {
  it('names the catalogue and the day its figures are true for', () => {
    const litellm = referencePriceSourceState('litellm', snapshot);
    expect(litellm?.sourceDay).toBe('2026-10-25');
    expect(litellm?.sourceUrl).toContain('litellm');
    const modelsdev = referencePriceSourceState('modelsdev', snapshot);
    expect(modelsdev?.sourceDay).toBe('2026-10-24');
    expect(modelsdev?.sourceUrl).toContain('models.dev');
  });

  it('returns null for a catalogue the snapshot does not carry', () => {
    expect(referencePriceSourceState('openrouter' as 'litellm', snapshot)).toBeNull();
  });
});

describe('referencePriceCount', () => {
  it('counts the entries in the snapshot', () => {
    expect(referencePriceCount(snapshot)).toBe(3);
  });
});
