import { describe, it, expect } from 'vitest';
import { makeFamily, makeModel } from '../test/makeModel';
import {
  computeCatalogCounts,
  familyHasIssues
} from './useCatalogFilters';

const active = makeModel({ id: 'active', familyId: 'active', lifecycle: 'active' });
const retired = makeModel({
  id: 'retired',
  familyId: 'retired',
  lifecycle: 'retired',
  status: 'deprecated'
});
const down = makeModel({
  id: 'down',
  familyId: 'down',
  lifecycle: 'active',
  status: 'down'
});

describe('familyHasIssues', () => {
  it('does not count a retirement as an outage', () => {
    expect(familyHasIssues(makeFamily(retired))).toBe(false);
  });

  it('does count a health fault', () => {
    expect(familyHasIssues(makeFamily(down))).toBe(true);
  });
});

describe('computeCatalogCounts', () => {
  const families = [makeFamily(active), makeFamily(retired), makeFamily(down)];

  it('hides retired rows from the facet counts by default', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.totalFamilies).toBe(3);
    expect(counts.retired).toBe(1);
    expect(counts.byCategory.all).toBe(2);
    expect(counts.operational).toBe(1);
    expect(counts.issues).toBe(1);
  });

  it('includes retired rows when the reader asks for them', () => {
    const counts = computeCatalogCounts(families, true);
    expect(counts.byCategory.all).toBe(3);
    expect(counts.retired).toBe(1);
  });
});
