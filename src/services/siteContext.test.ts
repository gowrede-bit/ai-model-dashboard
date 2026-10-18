import { describe, it, expect } from 'vitest';
import { buildSiteContext, type SiteContextModel } from './siteContext';

/**
 * The site context is the assistant's entire awareness of the page, so its contract is worth
 * pinning: filters that are "all" are dropped rather than sent as noise, and — the load-bearing
 * half — every unknown arrives as `null`, because a placeholder would read to the model as a
 * published figure. Same discipline the catalogue enforces, carried into the assistant's world.
 */

const MODEL: SiteContextModel = {
  name: 'Alibaba: Qwen 2.5 Coder 32B Instruct',
  shortName: 'Qwen 2.5 Coder',
  providerName: 'Alibaba',
  categoryLabel: 'Coding',
  contextWindow: 131072,
  freeTierType: '100% Free',
  status: 'operational',
  pricing: { inputPerMillion: 0.2, outputPerMillion: 0.4, priceSource: 'publisher' },
  metrics: { latencyMs: 210, tokensPerSec: null }
};

describe('buildSiteContext', () => {
  it('carries the tab, the trimmed search, and the counts', () => {
    const context = buildSiteContext({
      tab: 'catalog',
      searchQuery: '  qwen  ',
      filters: {},
      previewedModel: null,
      visibleModelCount: 154,
      measurementCount: 12
    });

    expect(context.tab).toBe('catalog');
    expect(context.searchQuery).toBe('qwen');
    expect(context.visibleModelCount).toBe(154);
    expect(context.measurementCount).toBe(12);
    expect(context.previewedModel).toBeNull();
  });

  it('drops "all" filters and keeps the real ones', () => {
    const context = buildSiteContext({
      tab: 'catalog',
      searchQuery: '',
      filters: {
        selectedProvider: 'all',
        selectedFreeTier: 'all',
        selectedCategory: 'coding',
        selectedStatus: 'operational'
      },
      previewedModel: null,
      visibleModelCount: 0,
      measurementCount: 0
    });

    expect(context.filters).toEqual({ category: 'coding', status: 'operational' });
  });

  it('projects the previewed model with measured figures marked by presence', () => {
    const context = buildSiteContext({
      tab: 'catalog',
      searchQuery: '',
      filters: {},
      previewedModel: MODEL,
      visibleModelCount: 1,
      measurementCount: 1
    });

    expect(context.previewedModel).toMatchObject({
      name: MODEL.name,
      provider: 'Alibaba',
      contextWindow: 131072,
      inputPerMillion: 0.2,
      priceSource: 'publisher',
      measuredLatencyMs: 210,
      measuredTokensPerSec: null // never measured — null, not 0
    });
  });

  it('keeps every unknown a null, never a default', () => {
    const bare: SiteContextModel = {
      name: 'Registry Listing',
      shortName: 'listing',
      providerName: 'Meta',
      categoryLabel: '',
      freeTierType: 'Not published',
      status: 'operational',
      pricing: {},
      metrics: { latencyMs: null, tokensPerSec: null }
    };

    const context = buildSiteContext({
      tab: 'catalog',
      searchQuery: '',
      filters: {},
      previewedModel: bare,
      visibleModelCount: 0,
      measurementCount: 0
    });

    expect(context.previewedModel).toEqual({
      name: 'Registry Listing',
      shortName: 'listing',
      provider: 'Meta',
      categoryLabel: '',
      contextWindow: null,
      freeTierType: 'Not published',
      status: 'operational',
      inputPerMillion: null,
      outputPerMillion: null,
      priceSource: null,
      measuredLatencyMs: null,
      measuredTokensPerSec: null
    });
  });
});
