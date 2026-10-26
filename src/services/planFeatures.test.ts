import { describe, it, expect } from 'vitest';

import { PLAN_FEATURE_LABELS, planFeatureBullets, planFeatureLabel } from './planFeatures';

/**
 * The plan bullets.
 *
 * The billing page used to print the stored ids verbatim — `email_alerts`, `status_page` — which
 * is how the one page that explains what ₹299 buys came to read like a debug view. These tests pin
 * the sentences, and pin the two failure modes that would be worse than ugly copy: a paid feature
 * silently disappearing, and a broken JSON row taking the whole card down.
 */
describe('planFeatureLabel', () => {
  it('turns every id the plans actually carry into a sentence', () => {
    // The ids seeded in `store.mjs`. If a plan gains one, this list and the labels move together.
    const seeded = [
      'email_alerts',
      'status_page',
      'price_index',
      'data_api',
      'data_export',
      'pro_alerts',
      'history_365'
    ];

    for (const id of seeded) {
      const label = planFeatureLabel(id);
      expect(label, `${id} has no label`).toBe(PLAN_FEATURE_LABELS[id]);
      // A sentence, not the id with the underscores swapped out.
      expect(label).not.toBe(id);
      expect(label).not.toContain('_');
    }
  });

  it('keeps an unknown id visible instead of dropping a feature somebody paid for', () => {
    expect(planFeatureLabel('custom_domain')).toBe('Custom domain');
  });

  it('does not promise more than the data holds', () => {
    // `history_365` is a ceiling: four days of snapshots exist today. "Up to a year, as it accrues"
    // is the only wording that stays true next week and next year.
    expect(PLAN_FEATURE_LABELS.history_365).toContain('as it accrues');
  });
});

describe('planFeatureBullets', () => {
  it('reads the JSON array the database stores', () => {
    expect(planFeatureBullets({ features: '["email_alerts","data_api"]' })).toEqual([
      'Email alerts for the models you follow',
      'Programmatic data API'
    ]);
  });

  it('answers an empty list for a plan with no features, rather than throwing in render', () => {
    expect(planFeatureBullets({ features: '' })).toEqual([]);
    expect(planFeatureBullets({ features: 'not json' })).toEqual([]);
    expect(planFeatureBullets({ features: '{"a":1}' })).toEqual([]);
  });

  it('ignores empty and non-string entries', () => {
    expect(planFeatureBullets({ features: '["data_api","",null,7,"status_page"]' })).toEqual([
      'Programmatic data API',
      'The live status page'
    ]);
  });
});
