import { describe, it, expect } from 'vitest';
import { catalogueFreshness, freshnessSummary } from './catalogueFreshness';
import { makeModel } from '../test/makeModel';
import type { AIModel } from '../types/model';

const NOW = new Date('2026-10-21T12:00:00Z');

/**
 * The freshness count is the only place the catalogue admits, in aggregate, how much of it is
 * current. That makes it a credibility surface rather than a nicety, so the tests below are
 * about the distinctions it must not blur.
 */
describe('catalogueFreshness', () => {
  it('counts each lifecycle state separately', () => {
    const models = [
      makeModel({ id: 'a', lastVerified: '2026-10-21' }),
      makeModel({ id: 'b', lastVerified: '2026-10-21' }),
      makeModel({ id: 'c', lastVerified: '2026-10-21' }),
      makeModel({ id: 'd', lastVerified: '2026-10-21' }),
      makeModel({ id: 'e', lastVerified: '2026-10-21' })
    ];
    // The lifecycle lives in the model itself for these fixtures; set it per row.
    models[0].lifecycle = 'active';
    models[1].lifecycle = 'deprecated';
    models[2].lifecycle = 'retired';
    models[3].lifecycle = 'unverified';
    models[4].lifecycle = 'preview';

    const freshness = catalogueFreshness(models, NOW);
    expect(freshness.total).toBe(5);
    expect(freshness.active).toBe(1);
    expect(freshness.preview).toBe(1);
    expect(freshness.deprecated).toBe(1);
    expect(freshness.retired).toBe(1);
    expect(freshness.unverified).toBe(1);
  });

  it('separates a row that was never checked from one that has aged out', () => {
    const models = [
      makeModel({ id: 'fresh', lastVerified: '2026-10-20' }),
      makeModel({ id: 'old', lastVerified: '2026-01-01' }),
      makeModel({ id: 'never', lastVerified: undefined })
    ];

    const freshness = catalogueFreshness(models, NOW);
    // Both gaps count as stale, but they are different claims and are counted apart.
    expect(freshness.stale).toBe(2);
    expect(freshness.staleChecked).toBe(1);
    expect(freshness.unchecked).toBe(1);
  });

  it('does not call a row stale on the day it was checked', () => {
    const freshness = catalogueFreshness(
      [makeModel({ id: 'today', lastVerified: '2026-10-21' })],
      NOW
    );
    expect(freshness.stale).toBe(0);
    expect(freshness.daysSinceNewestCheck).toBe(0);
  });

  it('reports the newest and oldest check dates', () => {
    const freshness = catalogueFreshness(
      [
        makeModel({ id: 'a', lastVerified: '2026-10-17' }),
        makeModel({ id: 'b', lastVerified: '2026-10-21' }),
        makeModel({ id: 'c', lastVerified: '2026-10-06' })
      ],
      NOW
    );
    expect(freshness.newestChecked).toBe('2026-10-21');
    expect(freshness.oldestChecked).toBe('2026-10-06');
  });

  it('says nothing about dates when no row was ever checked', () => {
    const freshness = catalogueFreshness(
      [makeModel({ id: 'a', lastVerified: undefined })],
      NOW
    );
    expect(freshness.newestChecked).toBeNull();
    expect(freshness.oldestChecked).toBeNull();
    expect(freshness.daysSinceNewestCheck).toBeNull();
  });

  it('ignores a malformed date rather than counting it as a check', () => {
    // A date that is not ISO-shaped is not a check. Counting it would turn a typo into a
    // claim that somebody verified something.
    const freshness = catalogueFreshness(
      [makeModel({ id: 'a', lastVerified: 'last Tuesday' as unknown as string })],
      NOW
    );
    expect(freshness.unchecked).toBe(1);
    expect(freshness.newestChecked).toBeNull();
  });
});

describe('freshnessSummary', () => {
  it('uses the same words the lifecycle badges use', () => {
    const models: AIModel[] = [
      makeModel({ id: 'a', lastVerified: '2026-10-21' }),
      makeModel({ id: 'b', lastVerified: '2026-10-21' })
    ];
    models[0].lifecycle = 'unverified';
    models[1].lifecycle = 'active';

    const summary = freshnessSummary(catalogueFreshness(models, NOW));
    expect(summary).toContain('Unverified');
    expect(summary).toContain('Active');
  });

  it('names the two kinds of gap separately', () => {
    const models = [
      makeModel({ id: 'a', lastVerified: '2026-01-01' }),
      makeModel({ id: 'b', lastVerified: undefined })
    ];
    const summary = freshnessSummary(catalogueFreshness(models, NOW));
    expect(summary).toContain('checked over 90 days ago');
    expect(summary).toContain('never checked');
  });
});
