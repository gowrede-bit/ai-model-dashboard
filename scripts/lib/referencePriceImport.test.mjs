import { describe, it, expect } from 'vitest';

import {
  LITELLM_PROVIDER_MAP,
  MODELSDEV_PROVIDER_MAP,
  stripProviderPrefix,
  toReferenceEntries
} from './referencePriceImport.mjs';

/**
 * Fixtures are the real ledger shapes: LiteLLM's mixed key conventions (bare for OpenAI and
 * Anthropic, prefixed for most, both for Gemini) and models.dev's (slug-keyed, vendor-named)
 * exactly as they appear in Jarvis's ledger.
 */
const litellmRows = [
  // OpenAI — bare key, no prefix.
  { model_key: 'gpt-4o', provider: 'openai', input_per_m: 2.5, output_per_m: 10, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Anthropic — bare key, no prefix.
  { model_key: 'claude-opus-5', provider: 'anthropic', input_per_m: 15, output_per_m: 75, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Google — prefixed key.
  { model_key: 'gemini/gemini-2.5-pro', provider: 'gemini', input_per_m: 1.25, output_per_m: 10, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Google — the same model under its bare key too. The prefixed form is the explicit one.
  { model_key: 'gemini-2.5-pro', provider: 'gemini', input_per_m: 1.25, output_per_m: 10, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Groq — prefixed, and the id keeps its namespace (that is Groq's own id).
  { model_key: 'groq/openai/gpt-oss-120b', provider: 'groq', input_per_m: 0.15, output_per_m: 0.6, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Qwen's rail is DashScope in LiteLLM, and DashScope also hosts other vendors' models.
  { model_key: 'dashscope/qwen-max', provider: 'dashscope', input_per_m: 1.6, output_per_m: 6.4, cache_read_per_m: null, observed_on: '2026-10-25' },
  { model_key: 'dashscope/deepseek-v4-flash', provider: 'dashscope', input_per_m: 0.2, output_per_m: 0.6, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Azure — deliberately unmapped: its keys are deployment names, not model ids.
  { model_key: 'azure/my-deployment', provider: 'azure', input_per_m: 5, output_per_m: 15, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Bedrock — deliberately unmapped: region-qualified ids that would not match.
  { model_key: 'bedrock/us.anthropic.claude-3-5-haiku-20241022-v1:0', provider: 'bedrock', input_per_m: 0.8, output_per_m: 4, cache_read_per_m: null, observed_on: '2026-10-25' },
  // A row with no attributable provider is skipped, not guessed at.
  { model_key: 'mystery-model', provider: null, input_per_m: 1, output_per_m: 2, cache_read_per_m: null, observed_on: '2026-10-25' },
  // A listed model with no published price is an entry with nulls, not a skipped row.
  { model_key: 'openai/some-unpriced-model', provider: 'openai', input_per_m: null, output_per_m: null, cache_read_per_m: null, observed_on: '2026-10-25' }
];

const modelsdevRows = [
  // Groq's real ids — the exact strings Groq's own endpoint publishes, which LiteLLM lacks.
  { model_key: 'groq/llama-3.3-70b-versatile', provider: 'Groq', input_per_m: 0.59, output_per_m: 0.79, cache_read_per_m: null, observed_on: '2026-10-25' },
  // Alibaba hosts Qwen under a slug of its own.
  { model_key: 'alibaba/qwen3-235b-a22b', provider: 'Alibaba', input_per_m: 0.7, output_per_m: 2.8, cache_read_per_m: null, observed_on: '2026-10-25' },
  // A vendor name that maps, with a key slug that is not vendor-direct, is a gateway row
  // wearing a vendor's name — skipped.
  { model_key: 'somegateway/gpt-4o', provider: 'OpenAI', input_per_m: 9, output_per_m: 9, cache_read_per_m: null, observed_on: '2026-10-25' },
  // A key slug that is vendor-direct under a display name that does not map is skipped too.
  { model_key: 'groq/llama-3.1-8b-instant', provider: 'ZenMux', input_per_m: 0.05, output_per_m: 0.08, cache_read_per_m: null, observed_on: '2026-10-25' }
];

describe('stripProviderPrefix', () => {
  it('strips the slug prefix when the key carries one', () => {
    expect(stripProviderPrefix('gemini', 'gemini/gemini-2.5-pro')).toBe('gemini-2.5-pro');
    expect(stripProviderPrefix('groq', 'groq/openai/gpt-oss-120b')).toBe('openai/gpt-oss-120b');
  });

  it('takes a bare key as published', () => {
    expect(stripProviderPrefix('openai', 'gpt-4o')).toBe('gpt-4o');
    expect(stripProviderPrefix('anthropic', 'claude-opus-5')).toBe('claude-opus-5');
  });
});

describe('toReferenceEntries — litellm', () => {
  const { entries, skipped, conflicts } = toReferenceEntries(litellmRows, 'litellm');

  it('keys entries for exact lookup on the provider’s own id', () => {
    expect(entries['openai:gpt-4o']).toMatchObject({
      source: 'litellm',
      modelKey: 'gpt-4o',
      catalogueProvider: 'openai',
      input: 2.5,
      output: 10,
      observedOn: '2026-10-25'
    });
    expect(entries['anthropic:claude-opus-5'].input).toBe(15);
    expect(entries['google:gemini-2.5-pro'].input).toBe(1.25);
    // Groq's own id keeps its namespace — that is the string Groq publishes.
    expect(entries['groq:openai/gpt-oss-120b'].input).toBe(0.15);
  });

  it('maps DashScope to the Qwen rail, including the other vendors it hosts', () => {
    expect(entries['qwen:qwen-max'].input).toBe(1.6);
    expect(entries['qwen:deepseek-v4-flash'].input).toBe(0.2);
  });

  it('prefers the explicitly prefixed key when a model is published twice', () => {
    expect(entries['google:gemini-2.5-pro'].modelKey).toBe('gemini/gemini-2.5-pro');
    expect(conflicts).toEqual([]);
  });

  it('records a conflict when the two published forms disagree', () => {
    const disagreed = toReferenceEntries(
      [
        { model_key: 'gemini/x', provider: 'gemini', input_per_m: 1, output_per_m: 2, cache_read_per_m: null, observed_on: '2026-10-25' },
        { model_key: 'x', provider: 'gemini', input_per_m: 9, output_per_m: 2, cache_read_per_m: null, observed_on: '2026-10-25' }
      ],
      'litellm'
    );
    expect(disagreed.conflicts).toEqual(['google:x: litellm(gemini/x) vs litellm(x)']);
    // The prefixed form still wins — deterministically, never by row order.
    expect(disagreed.entries['google:x'].input).toBe(1);
  });

  it('skips the rails whose keys would be a coincidence, not a match', () => {
    expect(Object.keys(entries).some((k) => k.startsWith('microsoft:'))).toBe(false);
    expect(Object.keys(entries).some((k) => k.startsWith('amazon:'))).toBe(false);
    expect(skipped).toBe(3); // azure, bedrock, and the null-provider row
  });

  it('keeps the rows for rails this site cannot call, dated and sourced', () => {
    // The rows are skipped from the catalogue — they are not models this site could measure —
    // but they are not thrown away either: the known-models index is built from exactly these.
    const { unmapped } = toReferenceEntries(litellmRows, 'litellm');
    expect(unmapped.map((row) => row.catalogueProvider).sort()).toEqual(['azure', 'bedrock']);
    const bedrock = unmapped.find((row) => row.catalogueProvider === 'bedrock');
    expect(bedrock).toMatchObject({
      source: 'litellm',
      modelKey: 'bedrock/us.anthropic.claude-3-5-haiku-20241022-v1:0',
      input: 0.8,
      output: 4,
      observedOn: '2026-10-25'
    });
  });

  it('keeps a listed-but-unpriced model as nulls, never as zero', () => {
    const entry = entries['openai:some-unpriced-model'];
    expect(entry).toBeDefined();
    expect(entry.input).toBeNull();
    expect(entry.output).toBeNull();
  });

  it('drops a negative or non-finite figure to null', () => {
    const { entries: e } = toReferenceEntries(
      [{ model_key: 'openai/bad', provider: 'openai', input_per_m: -5, output_per_m: Number.NaN, cache_read_per_m: null, observed_on: '2026-10-25' }],
      'litellm'
    );
    expect(e['openai:bad'].input).toBeNull();
    expect(e['openai:bad'].output).toBeNull();
  });
});

describe('toReferenceEntries — models.dev', () => {
  it('fills the ids LiteLLM does not carry, keyed the same way', () => {
    const { entries, filled } = toReferenceEntries(modelsdevRows, 'modelsdev');
    expect(entries['groq:llama-3.3-70b-versatile']).toMatchObject({
      source: 'modelsdev',
      modelKey: 'groq/llama-3.3-70b-versatile',
      catalogueProvider: 'Groq',
      input: 0.59,
      output: 0.79
    });
    expect(entries['qwen:qwen3-235b-a22b'].input).toBe(0.7);
    expect(filled).toBe(2);
  });

  it('skips a gateway row wearing a vendor’s display name', () => {
    const { entries, skipped } = toReferenceEntries(modelsdevRows, 'modelsdev');
    // `somegateway/gpt-4o` under the name "OpenAI" must not become `openai:gpt-4o`.
    expect(entries['openai:gpt-4o']).toBeUndefined();
    // And a vendor-direct slug under a name that does not map is skipped as well.
    expect(entries['groq:llama-3.1-8b-instant']).toBeUndefined();
    expect(skipped).toBe(2);
  });

  it('keeps nothing for the known-models index from models.dev', () => {
    // The index is built from the catalogues' own provider slugs. models.dev keys its rows by
    // slug and labels them by display name, so a row there cannot be attributed to a rail the
    // app cannot call — and a row whose *name* maps but whose *key* is a gateway's is not a
    // rail at all. So models.dev contributes no rows to the index.
    const { unmapped } = toReferenceEntries(modelsdevRows, 'modelsdev');
    expect(unmapped).toEqual([]);
  });

  it('fills only the gaps — the first catalogue’s figure stands', () => {
    const litellm = toReferenceEntries(litellmRows, 'litellm');
    const merged = toReferenceEntries(
      [
        { model_key: 'openai/gpt-4o', provider: 'OpenAI', input_per_m: 99, output_per_m: 99, cache_read_per_m: null, observed_on: '2026-10-25' },
        { model_key: 'groq/llama-3.3-70b-versatile', provider: 'Groq', input_per_m: 0.59, output_per_m: 0.79, cache_read_per_m: null, observed_on: '2026-10-25' }
      ],
      'modelsdev',
      litellm.entries
    );
    // LiteLLM's figure stands; the disagreement is recorded, not resolved by a third opinion.
    expect(merged.entries['openai:gpt-4o'].input).toBe(2.5);
    expect(merged.entries['openai:gpt-4o'].source).toBe('litellm');
    expect(merged.conflicts).toEqual(['openai:gpt-4o: litellm(gpt-4o) vs modelsdev(openai/gpt-4o)']);
    // The gap is filled.
    expect(merged.entries['groq:llama-3.3-70b-versatile'].source).toBe('modelsdev');
    expect(merged.filled).toBe(1);
  });
});

describe('the provider maps', () => {
  it('maps every slug in the litellm table to a distinct ModelPulse provider id', () => {
    const values = Object.values(LITELLM_PROVIDER_MAP);
    expect(new Set(values).size).toBe(values.length);
    for (const providerId of values) {
      expect(providerId).toMatch(/^[a-z0-9_]+$/);
    }
    // The rails whose keys would be a coincidence are absent by design.
    expect(LITELLM_PROVIDER_MAP.azure).toBeUndefined();
    expect(LITELLM_PROVIDER_MAP.bedrock).toBeUndefined();
  });

  it('maps every models.dev display name to a ModelPulse provider id', () => {
    const values = Object.values(MODELSDEV_PROVIDER_MAP);
    for (const providerId of values) {
      expect(providerId).toMatch(/^[a-z0-9_]+$/);
    }
    // The (China) variants are the same rail as their base vendor, so they map to the same
    // provider id by design — every other name maps to a distinct one.
    const bases = Object.entries(MODELSDEV_PROVIDER_MAP).filter(([name]) => !name.includes('(China)'));
    expect(new Set(Object.values(bases)).size).toBe(bases.length);
    // The display names are as the catalogue publishes them.
    expect(MODELSDEV_PROVIDER_MAP.Mistral).toBe('mistral');
    expect(MODELSDEV_PROVIDER_MAP['Z.AI']).toBe('z_ai');
    expect(MODELSDEV_PROVIDER_MAP['Zhipu AI']).toBe('zhipu');
    expect(MODELSDEV_PROVIDER_MAP['Moonshot AI']).toBe('moonshot');
  });
});
