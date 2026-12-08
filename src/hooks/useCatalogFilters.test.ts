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
/**
 * A row whose facts came from a catalogue rather than the publisher, but whose status was
 * observed — the shape every catalogue row has once its gateway has answered.
 */
const unverifiedButObserved = makeModel(
  { id: 'unverified', familyId: 'unverified', lifecycle: 'unverified' },
  { probed: true, statusVerified: true }
);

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

  it('counts an unverified row whose status was observed', () => {
    // The card said "Operational · reported by the official status feed" while the rail said
    // "Status unknown" — the same screenshot contradicting itself. `unverified` is a statement
    // about the row's *facts*; it is not a veto on an observation, and only the publisher can
    // retire a model.
    expect(familyIsOperational(makeFamily(unverifiedButObserved))).toBe(true);
  });
});

describe('the counts the rail shows', () => {
  it('counts a model free on two gateways once, and never counts an unknown tier as free', () => {
    // The "All free" chip used to add the tier counts together, which counted a model twice when
    // it was free on two gateways and swept in the models whose tier is *not published* — so the
    // number and the click disagreed.
    const freeTwice = makeModel({
      id: 'free-twice',
      familyId: 'free-twice',
      freeTierType: '100% Free'
    });
    const freeOtherTier = makeModel({
      id: 'free-other',
      familyId: 'free-other',
      freeTierType: 'Free Daily Quota'
    });
    const unknownTier = makeModel({
      id: 'unknown-tier',
      familyId: 'unknown-tier',
      freeTierType: 'Not published'
    });

    const counts = computeCatalogCounts([
      makeFamily(freeTwice),
      makeFamily(freeOtherTier),
      makeFamily(unknownTier)
    ]);

    expect(counts.freeModels).toBe(2);
    expect(counts.byFreeTier['100% Free']).toBe(1);
    expect(counts.byFreeTier['Free Daily Quota']).toBe(1);
    expect(counts.byFreeTier['Not published']).toBe(1);
  });

  it('keeps every capability in the catalogue visible as a chip', () => {
    // The rail listed three capabilities while the catalogue held six, so the numbers under
    // "All capabilities" added up to less than the total.
    const families = [
      makeFamily(makeModel({ id: 'c', familyId: 'c', category: 'chat' })),
      makeFamily(makeModel({ id: 'v', familyId: 'v', category: 'vision' })),
      makeFamily(makeModel({ id: 'r', familyId: 'r', category: 'reasoning' })),
      makeFamily(makeModel({ id: 'k', familyId: 'k', category: 'coding' })),
      makeFamily(makeModel({ id: 'e', familyId: 'e', category: 'embedding' })),
      makeFamily(makeModel({ id: 's', familyId: 's', category: 'search' }))
    ];

    const counts = computeCatalogCounts(families);

    expect(counts.byCategory.all).toBe(6);
    const chips = ['chat', 'vision', 'reasoning', 'coding', 'embedding', 'search'].map(
      (category) => counts.byCategory[category] ?? 0
    );
    expect(chips.reduce((sum, n) => sum + n, 0)).toBe(counts.byCategory.all);
  });
});

describe('computeCatalogCounts', () => {
  const families = [
    makeFamily(active),
    makeFamily(retired),
    makeFamily(down),
    makeFamily(unobserved),
    makeFamily(unverifiedButObserved)
  ];

  it('hides retired rows from the facet counts by default', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.totalFamilies).toBe(5);
    expect(counts.retired).toBe(1);
    expect(counts.byCategory.all).toBe(4);
    expect(counts.operational).toBe(2);
    expect(counts.issues).toBe(1);
  });

  it('does not count an unprobed registry row as operational', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.unknown).toBe(1);
    expect(counts.operationalObserved).toBe(2);
    expect(counts.observedTotal).toBe(3);
  });

  it('partitions the visible catalogue across the three status rows', () => {
    const counts = computeCatalogCounts(families);
    expect(counts.operational + counts.issues + counts.unknown).toBe(counts.byCategory.all);
  });

  it('includes retired rows when the reader asks for them', () => {
    const counts = computeCatalogCounts(families, true);
    expect(counts.byCategory.all).toBe(5);
    expect(counts.retired).toBe(1);
    // A retired row has no observed operational status and no fault, so it joins `unknown`
    // when it is visible rather than disappearing from the status rows' total.
    expect(counts.operational + counts.issues + counts.unknown).toBe(counts.byCategory.all);
  });
});
