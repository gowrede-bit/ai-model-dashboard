import { describe, expect, it } from 'vitest';
import { MODELS_DATA } from './modelsData';
import {
  BEST_TOPICS,
  PROVIDER_PAGES,
  bestPagePath,
  bestTopicLastVerified,
  providerPagePath,
  providerPageSlug,
  rankBestModels,
  readBestPage,
  readProviderPage
} from './directoryPages';
import { isRecommendable } from '../services/modelLifecycle';

describe('provider pages', () => {
  it('uses one stable, URL-safe slug per provider', () => {
    expect(providerPageSlug('anthropic')).toBe('anthropic');
    expect(providerPageSlug('nvidia_nim')).toBe('nvidia-nim');
    expect(providerPageSlug('z_ai')).toBe('z-ai');
    expect(providerPagePath('nvidia_nim')).toBe('/providers/nvidia-nim');
  });

  it('builds a page only for providers with curated rows', () => {
    expect(PROVIDER_PAGES.length).toBeGreaterThan(0);
    expect(new Set(PROVIDER_PAGES.map((page) => page.slug)).size).toBe(PROVIDER_PAGES.length);
    for (const page of PROVIDER_PAGES) {
      expect(page.models.length).toBeGreaterThan(0);
      expect(page.currentModels.length + page.historicalModels.length).toBe(page.models.length);
      expect(page.currentModels.every(isRecommendable)).toBe(true);
      expect(page.historicalModels.every((model) => !isRecommendable(model))).toBe(true);
    }
  });

  it('reads a provider path, with an optional trailing slash, and rejects unknown slugs', () => {
    const page = PROVIDER_PAGES[0];
    expect(readProviderPage(page.path)).toEqual(page);
    expect(readProviderPage(`${page.path}/`)).toEqual(page);
    expect(readProviderPage('/providers/not-a-provider')).toBeNull();
    expect(readProviderPage('/providers/')).toBeNull();
    expect(readProviderPage('/provider/anthropic')).toBeNull();
  });
});

describe('best lists', () => {
  it('exposes unique paths and readable filters', () => {
    expect(BEST_TOPICS.length).toBeGreaterThanOrEqual(5);
    expect(new Set(BEST_TOPICS.map((topic) => topic.slug)).size).toBe(BEST_TOPICS.length);
    for (const topic of BEST_TOPICS) {
      expect(bestPagePath(topic.slug)).toBe(`/best/${topic.slug}`);
      expect(readBestPage(bestPagePath(topic.slug))).toBe(topic);
      expect(readBestPage(`${bestPagePath(topic.slug)}/`)).toBe(topic);
      expect(topic.formula.length).toBeGreaterThan(20);
      expect(topic.caveat.length).toBeGreaterThan(20);
    }
    expect(readBestPage('/best/not-a-list')).toBeNull();
  });

  it('never ranks a retired or unverified model', () => {
    for (const topic of BEST_TOPICS) {
      expect(rankBestModels(topic).every(isRecommendable)).toBe(true);
    }
  });

  it('ranks the cheapest list by input price', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'cheap-models');
    if (!topic) throw new Error('cheap-models topic is missing');
    const prices = rankBestModels(topic).map((model) => model.pricing.inputPerMillion as number);

    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('keeps the coding list under the named output-price ceiling', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'coding-models-under-10-dollars');
    if (!topic) throw new Error('coding-models-under-10-dollars topic is missing');
    for (const model of rankBestModels(topic)) {
      expect(model.category).toBe('coding');
      expect(model.pricing.outputPerMillion as number).toBeLessThan(10);
    }
  });

  it('orders reasoning models by published output price', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'reasoning-models');
    if (!topic) throw new Error('reasoning-models topic is missing');
    const prices = rankBestModels(topic).map(
      (model) => model.pricing.outputPerMillion as number
    );

    expect(prices.length).toBeGreaterThan(0);
    expect(rankBestModels(topic).every((model) => model.category === 'reasoning')).toBe(true);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('keeps the long-context list above the stated window and in descending order', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'long-context-models');
    if (!topic) throw new Error('long-context-models topic is missing');
    const windows = rankBestModels(topic).map((model) => model.contextWindow as number);

    expect(windows.length).toBeGreaterThan(0);
    expect(windows.every((window) => window >= 200_000)).toBe(true);
    expect(windows).toEqual([...windows].sort((a, b) => b - a));
  });

  it('excludes paid and unpublished tiers from the free list', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'free-models');
    if (!topic) throw new Error('free-models topic is missing');
    for (const model of rankBestModels(topic)) {
      expect(model.freeTierType).not.toBe('Freemium / Paid');
      expect(model.freeTierType).not.toBe('Not published');
    }
  });

  it('reports a check date only when a ranked row has one', () => {
    for (const topic of BEST_TOPICS) {
      const date = bestTopicLastVerified(topic);
      if (date !== null) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(rankBestModels(topic).length).toBeLessThanOrEqual(MODELS_DATA.length);
    }
  });
});
