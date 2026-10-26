import { describe, it, expect } from 'vitest';
import { makeFamily, makeModel } from '../test/makeModel';
import { applyLifecycles, applyModelLifecycle } from '../data/modelLifecycle';
import {
  bestLifecycle,
  daysSince,
  familyLifecycle,
  isHealthIssue,
  isRecommendable,
  isStale,
  lifecycleOf
} from './modelLifecycle';

describe('lifecycleOf', () => {
  it('uses the explicit lifecycle when present', () => {
    expect(lifecycleOf(makeModel({ lifecycle: 'retired', status: 'deprecated' }))).toBe('retired');
    expect(lifecycleOf(makeModel({ lifecycle: 'unverified', status: 'operational' }))).toBe(
      'unverified'
    );
  });

  it('derives deprecated from the legacy status for uncatalogued rows', () => {
    expect(lifecycleOf(makeModel({ status: 'deprecated' }))).toBe('deprecated');
    expect(lifecycleOf(makeModel({ status: 'operational' }))).toBe('active');
  });
});

describe('recommendability', () => {
  it('accepts only active and preview rows', () => {
    expect(isRecommendable(makeModel({ lifecycle: 'active' }))).toBe(true);
    expect(isRecommendable(makeModel({ lifecycle: 'preview' }))).toBe(true);
    expect(isRecommendable(makeModel({ lifecycle: 'unverified' }))).toBe(false);
    expect(isRecommendable(makeModel({ lifecycle: 'deprecated' }))).toBe(false);
    expect(isRecommendable(makeModel({ lifecycle: 'retired' }))).toBe(false);
  });

  it('does not let a retired listing hide behind an operational status', () => {
    expect(isRecommendable(makeModel({ lifecycle: 'retired', status: 'operational' }))).toBe(false);
  });
});

describe('bestLifecycle', () => {
  it('reports the best offer, not the first one', () => {
    const offers = [
      makeModel({ id: 'retired', familyId: 'shared', lifecycle: 'retired' }),
      makeModel({ id: 'active', familyId: 'shared', lifecycle: 'active' }),
      makeModel({ id: 'unverified', familyId: 'shared', lifecycle: 'unverified' })
    ];
    expect(bestLifecycle(offers)).toBe('active');
    expect(familyLifecycle(makeFamily(...offers))).toBe('active');
  });

  it('reports a family as retired only when every offer is retired', () => {
    const family = makeFamily(
      makeModel({ id: 'a', familyId: 'shared-retired', lifecycle: 'retired' }),
      makeModel({ id: 'b', familyId: 'shared-retired', lifecycle: 'retired' })
    );
    expect(family.lifecycle).toBe('retired');
  });
});

describe('freshness', () => {
  const now = new Date('2026-10-20T12:00:00Z');

  it('counts whole days from an ISO check date', () => {
    expect(daysSince('2026-10-17', now)).toBe(3);
    expect(daysSince('2026-10-20', now)).toBe(0);
    expect(daysSince(undefined, now)).toBeNull();
    expect(daysSince('not-a-date', now)).toBeNull();
  });

  it('marks an old or missing check as stale', () => {
    expect(isStale(makeModel({ lastVerified: '2026-10-17' }), now)).toBe(false);
    expect(isStale(makeModel({ lastVerified: '2026-01-01' }), now)).toBe(true);
    // An unverified row has no date; the UI must not imply it is fresh.
    expect(isStale(makeModel({ lastVerified: undefined }), now)).toBe(true);
  });
});

describe('isHealthIssue', () => {
  it('does not treat a lifecycle verdict as an outage', () => {
    expect(isHealthIssue('deprecated')).toBe(false);
    expect(isHealthIssue('down')).toBe(true);
    expect(isHealthIssue('degraded')).toBe(true);
    expect(isHealthIssue('rate_limited')).toBe(true);
  });
});

describe('applyModelLifecycle', () => {
  it('turns retired and deprecated rows into deprecated health so a green dot cannot survive', () => {
    const [retired] = applyLifecycles([
      makeModel({ id: 'claude-3-5-sonnet', status: 'operational' }),
      makeModel({ id: 'claude-sonnet-5-5', shortName: 'Claude Sonnet 5.5', status: 'operational' })
    ]);
    expect(retired.lifecycle).toBe('retired');
    expect(retired.status).toBe('deprecated');
    expect(retired.successorId).toBe('claude-sonnet-5-5');
    expect(retired.successorLabel).toBe('Claude Sonnet 5.5');
  });

  it('keeps unverified rows operational but marks the epistemic state', () => {
    const unverified = applyModelLifecycle(
      makeModel({ id: 'qwq-32b-preview', status: 'operational' })
    );
    expect(unverified.lifecycle).toBe('unverified');
    expect(unverified.status).toBe('operational');
    expect(unverified.statusMessage).toMatch(/not listed/i);
  });

  it('records an announced future removal date separately from a past retirement', () => {
    // OpenAI deprecated the GPT-4 series on 2026-10-14 and removed it on 2027-01-14. The model
    // still answers, so calling it retired would be false — and the date that matters to a reader
    // is the one in the future.
    const deprecated = applyModelLifecycle(makeModel({ id: 'gpt-4o', status: 'operational' }));
    expect(deprecated.lifecycle).toBe('deprecated');
    expect(deprecated.status).toBe('deprecated');
    expect(deprecated.deprecatedAt).toBe('2026-10-14');
    expect(deprecated.retiresAt).toBe('2027-01-14');
    expect(deprecated.retiredAt).toBeUndefined();
    expect(deprecated.successorId).toBe('gpt-6-luna');
  });
});
