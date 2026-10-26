import { describe, expect, it } from 'vitest';
import { findCatalogueEntry, searchCatalogue, tokenize } from './catalog.mjs';

/**
 * The catalogue digest's search is what every recommendation stands on, so these pin the two
 * things that could quietly break a recommendation: the tokeniser dropping the words that carry
 * meaning, and a filter being ignored (a "free only" search returning paid models is a wrong
 * answer, confidently given).
 */

const DIGEST = {
  entries: [
    {
      id: 'qwen-2.5-coder-32b',
      name: 'Alibaba: Qwen 2.5 Coder 32B Instruct',
      shortName: 'Qwen 2.5 Coder',
      provider: 'Alibaba',
      servingProvider: null,
      category: 'coding',
      categoryLabel: 'Coding',
      description: 'A code model with 131k context.',
      contextWindow: 131072,
      freeTier: true,
      freeTierType: '100% Free',
      status: 'operational',
      inputPerMillion: 0.2,
      outputPerMillion: 0.4,
      priceSource: 'publisher',
      bestFor: ['coding'],
      tags: ['code'],
      origin: 'curated'
    },
    {
      id: 'claude-opus-4-5',
      name: 'Anthropic: Claude Opus 4.5',
      shortName: 'Claude Opus 4.5',
      provider: 'Anthropic',
      servingProvider: null,
      category: 'reasoning',
      categoryLabel: 'Reasoning',
      description: 'The frontier reasoning model.',
      contextWindow: 200000,
      freeTier: false,
      freeTierType: 'Freemium / Paid',
      status: 'operational',
      inputPerMillion: 5,
      outputPerMillion: 25,
      priceSource: 'publisher',
      bestFor: ['reasoning'],
      tags: [],
      origin: 'curated'
    },
    {
      id: 'meta-llama/llama-3.3-70b-instruct',
      name: 'Meta: Llama 3.3 70B Instruct',
      shortName: 'llama-3.3-70b-instruct',
      provider: 'Meta',
      servingProvider: 'OpenRouter',
      category: null,
      categoryLabel: null,
      description: 'Open-weight model on a gateway listing.',
      contextWindow: 128000,
      freeTier: null,
      freeTierType: null,
      status: null,
      inputPerMillion: 0.12,
      outputPerMillion: 0.3,
      priceSource: 'gateway',
      bestFor: [],
      tags: [],
      origin: 'registry'
    }
  ]
};

describe('tokenize', () => {
  it('drops stop words and single characters, keeps the signal', () => {
    expect(tokenize('What is the best free model for coding?')).toEqual(['free', 'coding']);
  });

  it('splits version punctuation and drops single characters', () => {
    // "2.5" splits on the dot and both halves are single characters, so they are dropped — a
    // search for "qwen 2.5 coder" is a search for "qwen coder", which is the honest tokenisation
    // of a version string with no separator rule to preserve it.
    expect(tokenize('Qwen 2.5 Coder 32B')).toEqual(['qwen', 'coder', '32b']);
  });

  it('returns an empty list for a non-string', () => {
    expect(tokenize(undefined)).toEqual([]);
  });
});

describe('searchCatalogue — lifecycle', () => {
  const digest = {
    entries: [
      {
        ...DIGEST.entries[1],
        id: 'claude-3-5-sonnet',
        name: 'Anthropic: Claude 3.5 Sonnet',
        shortName: 'Claude 3.5 Sonnet',
        status: 'deprecated',
        lifecycle: 'retired',
        successorId: 'claude-sonnet-5-5',
        successorLabel: 'Claude Sonnet 5.5'
      }
    ]
  };

  it('does not offer a retired model as something to use', () => {
    expect(searchCatalogue(digest, { query: 'claude' })).toEqual([]);
  });

  it('can answer a historical question when asked explicitly', () => {
    const [entry] = searchCatalogue(digest, { query: 'claude', includeHistorical: true });
    expect(entry.id).toBe('claude-3-5-sonnet');
    expect(entry.lifecycle).toBe('retired');
    expect(entry.successorLabel).toBe('Claude Sonnet 5.5');
  });
});

describe('searchCatalogue', () => {
  it('finds a model by name, and ranks the curated entry first', () => {
    const results = searchCatalogue(DIGEST, { query: 'opus' });
    expect(results[0].id).toBe('claude-opus-4-5');
  });

  it('applies freeOnly conjunctively — a paid model never rides along', () => {
    const ids = searchCatalogue(DIGEST, { query: 'model', filters: { freeOnly: true } }).map((r) => r.id);
    expect(ids).toContain('qwen-2.5-coder-32b');
    expect(ids).not.toContain('claude-opus-4-5');
    // `freeTier: null` — "not published" — is not free, so the registry row is excluded too.
    expect(ids).not.toContain('meta-llama/llama-3.3-70b-instruct');
  });

  it('applies the price filter against published numbers only', () => {
    const ids = searchCatalogue(DIGEST, {
      query: 'model',
      filters: { maxInputPerMillion: 0.5 }
    }).map((r) => r.id);
    expect(ids).not.toContain('claude-opus-4-5');
    expect(ids).toContain('qwen-2.5-coder-32b');
  });

  it('applies the context-window floor', () => {
    const ids = searchCatalogue(DIGEST, {
      query: 'model',
      filters: { minContextWindow: 150000 }
    }).map((r) => r.id);
    expect(ids).toEqual(['claude-opus-4-5']);
  });

  it('matches providers by maker or serving gateway', () => {
    expect(searchCatalogue(DIGEST, { query: 'llama', filters: { provider: 'openrouter' } })).toHaveLength(1);
    expect(searchCatalogue(DIGEST, { query: 'llama', filters: { provider: 'meta' } })).toHaveLength(1);
  });

  it('caps the result count at the requested limit', () => {
    expect(searchCatalogue(DIGEST, { query: 'model', limit: 2 })).toHaveLength(2);
  });

  it('returns nothing for a query with no matches', () => {
    expect(searchCatalogue(DIGEST, { query: 'zebra embroidery' })).toEqual([]);
  });

  it('tolerates a missing digest without throwing', () => {
    expect(searchCatalogue(null, { query: 'anything' })).toEqual([]);
  });

  it('projects the fields the model needs, with nulls intact', () => {
    const [entry] = searchCatalogue(DIGEST, { query: 'opus' });
    expect(entry.contextWindow).toBe(200000);
    expect(entry.freeTier).toBe(false);
    expect(entry.priceSource).toBe('publisher');
  });
});

describe('findCatalogueEntry', () => {
  it('matches by exact id, case-insensitively', () => {
    expect(findCatalogueEntry(DIGEST, 'Claude-Opus-4-5')?.id).toBe('claude-opus-4-5');
  });

  it('matches by short name', () => {
    expect(findCatalogueEntry(DIGEST, 'qwen 2.5 coder')?.id).toBe('qwen-2.5-coder-32b');
  });

  it('returns null when nothing matches', () => {
    expect(findCatalogueEntry(DIGEST, 'nope')).toBeNull();
    expect(findCatalogueEntry(null, 'anything')).toBeNull();
  });
});
