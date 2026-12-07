import { describe, it, expect } from 'vitest';

import {
  parseDeepInfra,
  parseNovita,
  parseHuggingFace,
  parseSource,
  readingKey,
  diffReadings
} from './providerPriceSources.mjs';

/**
 * Fixtures are the real response shapes, trimmed — captured from the live endpoints on
 * 2026-10-25, because a parser tested against an imagined shape tests the imagination.
 */
const deepInfraBody = {
  data: [
    {
      id: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
      metadata: { pricing: { input_tokens: 0.02, output_tokens: 0.04 } }
    },
    {
      id: 'deepseek-ai/DeepSeek-V4-Flash-0731',
      metadata: {
        pricing: { input_tokens: 0.06, output_tokens: 0.18, cache_read_tokens: 0.015 }
      }
    },
    { id: 'some/model-with-no-price', metadata: {} },
    { id: 'another/model', metadata: { pricing: { input_tokens: 'nonsense', output_tokens: -1 } } }
  ]
};

const novitaBody = {
  data: [
    {
      id: 'deepseek/deepseek-v4.1-flash-1017',
      pricing: {
        prompt: { price_per_m: 3000, price_per_m_decimal: '0.3' },
        completion: { price_per_m: 12000, price_per_m_decimal: '1.2' },
        input_cache_read: { price_per_m: 60, price_per_m_decimal: '0.006' }
      }
    },
    {
      id: 'some/model-with-integers-only',
      pricing: { prompt: { price_per_m: 500 }, completion: { price_per_m: 1000 } }
    }
  ]
};

const huggingFaceBody = {
  data: [
    {
      id: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
      providers: [
        { provider: 'novita', pricing: { input: 0.3, output: 1.2 } },
        { provider: 'baseten', pricing: { input: 0.5, output: 2.0 } },
        { provider: 'groq' }
      ]
    },
    { id: 'some/model-with-no-providers' }
  ]
};

describe('parseDeepInfra', () => {
  it('takes the published figures as they are, with no scaling', () => {
    // The unit is USD per 1M tokens, verified against deepinfra.com/pricing's own column
    // headers. 0.02 means $0.02 — a parser that "helpfully" scaled it would corrupt every price.
    const [first] = parseDeepInfra(deepInfraBody);
    expect(first).toEqual({
      source: 'deepinfra',
      modelId: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
      provider: null,
      input: 0.02,
      output: 0.04,
      cacheRead: null,
      // The same listing publishes these, so they are read with it. The fixture publishes none,
      // so none is stated. DeepInfra's listing has no modality field at all, so there is no key.
      context: null,
      maxOutput: null,
      description: null,
      released: null
    });
  });

  it('keeps the cached-read price when published, null when not', () => {
    const [, flash, noPrice] = parseDeepInfra(deepInfraBody);
    expect(flash.cacheRead).toBe(0.015);
    expect(noPrice).toEqual({
      source: 'deepinfra',
      modelId: 'some/model-with-no-price',
      provider: null,
      input: null,
      output: null,
      cacheRead: null,
      context: null,
      maxOutput: null,
      description: null,
      released: null
    });
  });

  it('reads the context window, the maximum output and the description the listing published', () => {
    // The same endpoint publishes these beside the price, so a row drafted from it can state
    // them — with the same citation and the same day, because it is the same reading.
    const [reading] = parseDeepInfra({
      data: [
        {
          id: 'anthropic/claude-fable-5',
          created: 1_700_000_000,
          metadata: {
            context_length: 1_000_000,
            max_tokens: 64_000,
            description: 'A published description.',
            pricing: { input_tokens: 10, output_tokens: 50 }
          }
        }
      ]
    });

    expect(reading.context).toBe(1_000_000);
    expect(reading.maxOutput).toBe(64_000);
    expect(reading.description).toBe('A published description.');
    expect(reading.released).toBe('2023-11-14');
  });

  it('treats an unparseable or negative figure as unpublished, never as zero', () => {
    const [, , , garbage] = parseDeepInfra(deepInfraBody);
    expect(garbage.input).toBeNull();
    expect(garbage.output).toBeNull();
  });

  it('returns nothing for a body that is not a list', () => {
    expect(parseDeepInfra({})).toEqual([]);
    expect(parseDeepInfra(null)).toEqual([]);
  });
});

describe('parseNovita', () => {
  it('reads the per-million decimal string, which states its own unit', () => {
    const [flash] = parseNovita(novitaBody);
    expect(flash).toEqual({
      source: 'novita',
      modelId: 'deepseek/deepseek-v4.1-flash-1017',
      provider: null,
      input: 0.3,
      output: 1.2,
      cacheRead: 0.006,
      context: null,
      maxOutput: null,
      description: null,
      modality: null,
      released: null
    });
  });

  it('reads the window, the maximum output and the modalities the listing published', () => {
    const [flash] = parseNovita({
      data: [
        {
          id: 'deepseek/deepseek-v4.1-flash-1017',
          context_size: 131072,
          max_output_tokens: 8192,
          description: 'A published description.',
          input_modalities: ['text'],
          output_modalities: ['text'],
          created: 1_700_000_000,
          pricing: { prompt: { price_per_m_decimal: '0.3' }, completion: { price_per_m_decimal: '1.2' } }
        }
      ]
    });

    expect(flash.context).toBe(131072);
    expect(flash.maxOutput).toBe(8192);
    expect(flash.modality).toBe('text->text');
    expect(flash.description).toBe('A published description.');
  });

  it('never derives a price from the scaled integer field', () => {
    // The integer 500 is the same price as "0.05" only under an assumed ×10000 scale. The
    // decimal field states the price outright; without it the figure is unpublished, not guessed.
    const [, integersOnly] = parseNovita(novitaBody);
    expect(integersOnly.input).toBeNull();
    expect(integersOnly.output).toBeNull();
    expect(integersOnly.cacheRead).toBeNull();
  });
});

describe('parseHuggingFace', () => {
  it('fans out one entry per underlying provider, carrying its name', () => {
    const readings = parseHuggingFace(huggingFaceBody);
    expect(readings).toEqual([
      {
        source: 'huggingface',
        modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
        provider: 'novita',
        input: 0.3,
        output: 1.2,
        cacheRead: null,
        context: null,
        released: null
      },
      {
        source: 'huggingface',
        modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
        provider: 'baseten',
        input: 0.5,
        output: 2.0,
        cacheRead: null,
        context: null,
        released: null
      }
    ]);
  });

  it('takes the context window from the provider entry that published one', () => {
    const [reading] = parseHuggingFace({
      data: [
        {
          id: 'qwen/qwen3-235b',
          created: 1_700_000_000,
          providers: [
            { provider: 'novita', pricing: { input: 0.3, output: 1.2 }, context_length: 262144 },
            { provider: 'baseten', pricing: { input: 0.5, output: 2.0 } }
          ]
        }
      ]
    });

    expect(reading.context).toBe(262144);
  });

  it('skips a provider with no published price rather than zeroing it', () => {
    const readings = parseHuggingFace(huggingFaceBody);
    expect(readings.some((r) => r.provider === 'groq')).toBe(false);
  });

  it('records no cached-read price — the shape does not publish one', () => {
    for (const reading of parseHuggingFace(huggingFaceBody)) {
      expect(reading.cacheRead).toBeNull();
    }
  });
});

describe('parseSource', () => {
  it('dispatches on the source id', () => {
    expect(parseSource('deepinfra', deepInfraBody)).toHaveLength(4);
    expect(parseSource('novita', novitaBody)).toHaveLength(2);
    expect(parseSource('huggingface', huggingFaceBody)).toHaveLength(2);
  });
});

describe('readingKey', () => {
  it('keys a direct source on source and model', () => {
    expect(readingKey({ source: 'deepinfra', modelId: 'a/b', provider: null })).toBe('deepinfra:a/b');
  });

  it('keys the HF router on the underlying provider too', () => {
    expect(readingKey({ source: 'huggingface', modelId: 'a/b', provider: 'novita' })).toBe(
      'huggingface:a/b:novita'
    );
  });
});

describe('diffReadings', () => {
  const prior = {
    'deepinfra:a/b': { source: 'deepinfra', modelId: 'a/b', provider: null, input: 0.1, output: 0.3, cacheRead: null, at: '2026-10-24' },
    'deepinfra:c/d': { source: 'deepinfra', modelId: 'c/d', provider: null, input: null, output: null, cacheRead: null, at: '2026-10-24' }
  };

  it('records nothing on the first run — the baseline carries the listing', () => {
    const { prices, fresh } = diffReadings({}, [
      { source: 'deepinfra', modelId: 'a/b', provider: null, input: 0.1, output: 0.3, cacheRead: null }
    ], '2026-10-25');
    expect(fresh).toEqual([]);
    expect(prices['deepinfra:a/b'].at).toBe('2026-10-25');
  });

  it('records a moved price with from and to', () => {
    const { fresh } = diffReadings(prior, [
      { source: 'deepinfra', modelId: 'a/b', provider: null, input: 0.2, output: 0.3, cacheRead: null }
    ], '2026-10-25');
    expect(fresh).toEqual([
      { at: '2026-10-25', key: 'deepinfra:a/b', source: 'deepinfra', modelId: 'a/b', provider: null, field: 'input', from: 0.1, to: 0.2 }
    ]);
  });

  it('records a price appearing, and one disappearing', () => {
    const appearing = diffReadings(prior, [
      { source: 'deepinfra', modelId: 'c/d', provider: null, input: 0.05, output: null, cacheRead: null }
    ], '2026-10-25');
    expect(appearing.fresh).toEqual([
      { at: '2026-10-25', key: 'deepinfra:c/d', source: 'deepinfra', modelId: 'c/d', provider: null, field: 'input', from: null, to: 0.05 }
    ]);

    const disappearing = diffReadings(prior, [
      { source: 'deepinfra', modelId: 'a/b', provider: null, input: null, output: 0.3, cacheRead: null }
    ], '2026-10-25');
    expect(disappearing.fresh).toEqual([
      { at: '2026-10-25', key: 'deepinfra:a/b', source: 'deepinfra', modelId: 'a/b', provider: null, field: 'input', from: 0.1, to: null }
    ]);
  });

  it('does not record one unpublished value replacing another', () => {
    const { fresh } = diffReadings(prior, [
      { source: 'deepinfra', modelId: 'a/b', provider: null, input: 0.1, output: 0.3, cacheRead: null },
      { source: 'deepinfra', modelId: 'c/d', provider: null, input: null, output: null, cacheRead: null }
    ], '2026-10-25');
    expect(fresh).toEqual([]);
  });

  it('leaves the prior prices of other sources untouched', () => {
    const { prices } = diffReadings(
      { 'novita:x/y': { source: 'novita', modelId: 'x/y', provider: null, input: 1, output: 2, cacheRead: null, at: '2026-10-24' } },
      [{ source: 'deepinfra', modelId: 'a/b', provider: null, input: 0.1, output: 0.3, cacheRead: null }],
      '2026-10-25'
    );
    expect(prices['novita:x/y']).toBeUndefined();
  });
});
