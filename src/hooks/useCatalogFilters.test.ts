import { describe, it, expect } from 'vitest';
import { makeFamily, makeModel } from '../test/makeModel';
import {
  computeCatalogCounts,
  familyHasIssues,
  familyIsOperational
} from './useCatalogFilters';

const active = makeModel(
  { id: 'active', familyId: 'active', lifecycle: 'active' },
  { probed: true, statusVerified: true }
);
const retired = makeModel({
  id: 'retired',
  familyId: 'retired',
  lifecycle: 'retired',
  status: 'deprecated'
});
const down = makeModel(
  { id: 'down', familyId: 'down', lifecycle: 'active', status: 'down' },
  { probed: true, statusVerified: true }
);
const unobserved = makeModel({ id: 'unobserved', familyId: 'unobserved', lifecycle: 'active' });

describe('familyHasIssues', () => {
  it('does not count a retirement as an outage', () => {
    expect(familyHasIssues(makeFamily(retired))).toBe(false);
  });

  it('does count a health fault', () => {
    expect(familyHasIssues(makeFamily(down))).toBe(true);
  });
});

describe('familyIsOperational', () => {
  it('requires observed evidence, not the status a registry row assumes', () => {
    // `toDiscoveredModel` marks registry rows operational before anything has been probed.
    // Counting that assumption is what inflated the rail to 653 operational models.
    expect(familyIsOperational(makeFamily(unobserved))).toBe(false);
  });

  it('is true for an observed operational row with no faults', () => {
    expect(familyIsOperational(makeFamily(active))).toBe(true);
  });

  it('is false for a faulty row and for a retired row', () => {
    expect(familyIsOperational(makeFamily(down))).toBe(false);
    expect(familyIsOperational(makeFamily(retired))).toBe(false);
  });
});

describe('computeCatalogCounts', () => {
  const families = [
    makeFamily(active),
    makeFamily(retired),
    makeFamily(down),
    makeFamily(unobserved)
  ];

  it('hides retired rows from the facet counts by default', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.totalFamilies).toBe(4);
    expect(counts.retired).toBe(1);
    expect(counts.byCategory.all).toBe(3);
    expect(counts.operational).toBe(1);
    expect(counts.issues).toBe(1);
  });

  it('does not count an unprobed registry row as operational', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.unknown).toBe(1);
    expect(counts.operationalObserved).toBe(1);
    expect(counts.observedTotal).toBe(2);
  });

  it('partitions the visible catalogue across the three status rows', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.operational + counts.issues + counts.unknown).toBe(counts.byCategory.all);
  });

  it('includes retired rows when the reader asks for them', () => {
    const counts = computeCatalogCounts(families, true);
    expect(counts.byCategory.all).toBe(4);
    expect(counts.retired).toBe(1);
    // A retired row has no observed operational status and no fault, so it joins `unknown`
    // when it is visible rather than disappearing from the status rows' total.
    expect(counts.operational + counts.issues + counts.unknown).toBe(counts.byCategory.all);
  });
});
