import { describe, it, expect } from 'vitest';

import {
  DEFAULT_CRITERIA,
  countMatchingCatalog,
  matchesCatalogCriteria,
  type CatalogCriteria
} from './catalogFiltering';
import { makeModel } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

/**
 * The filter rules, pinned.
 *
 * These are the rules the grid, the rail and the finder all use. The site's oldest bug was a
 * chip that counted one way and a click that filtered another, so the rules are worth pinning in
 * one place — and the point of this file is that there is only one implementation.
 */

const families = groupModelsIntoFamilies([
  makeModel({ id: 'coder', name: 'Qwen 2.5 Coder 32B', category: 'coding' }),
  makeModel({ id: 'reasoner', name: 'DeepSeek R1 70B', category: 'reasoning' }),
  makeModel({
    id: 'retired-one',
    name: 'Old Chat Model',
    category: 'chat',
    lifecycle: 'retired'
  })
]);

function criteria(overrides: Partial<CatalogCriteria> = {}): CatalogCriteria {
  return { ...DEFAULT_CRITERIA, ...overrides };
}

describe('matchesCatalogCriteria', () => {
  it('keeps a retired model out of the default catalogue', () => {
    const retired = families.find((family) => family.name === 'Old Chat Model')!;
    expect(matchesCatalogCriteria(retired, criteria())).toBe(false);
    expect(matchesCatalogCriteria(retired, criteria({ showRetired: true }))).toBe(true);
  });

  it('narrows by capability', () => {
    expect(countMatchingCatalog(families, criteria({ selectedCategory: 'coding' }))).toBe(1);
    expect(countMatchingCatalog(families, criteria({ selectedCategory: 'reasoning' }))).toBe(1);
    expect(countMatchingCatalog(families, criteria({ selectedCategory: 'vision' }))).toBe(0);
  });

  it('counts a model free on one gateway as free, once', () => {
    // `makeModel` defaults to a 100% Free tier, so every row is in the free set.
    expect(countMatchingCatalog(families, criteria({ selectedFreeTier: 'all_free' }))).toBe(2);
  });

  it('counts the whole catalogue when nothing is narrowed', () => {
    expect(countMatchingCatalog(families, criteria())).toBe(2);
  });

  it('searches the name, the description and the provider', () => {
    expect(countMatchingCatalog(families, criteria({ searchQuery: 'qwen' }))).toBe(1);
    // Two, not three: the retired row is out of scope until the reader asks for it, and a search
    // does not bring it back.
    expect(countMatchingCatalog(families, criteria({ searchQuery: 'groq' }))).toBe(2);
    expect(countMatchingCatalog(families, criteria({ searchQuery: 'nothing here' }))).toBe(0);
  });
});
