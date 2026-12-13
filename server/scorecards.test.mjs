import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { buildScorecards, percentile } from './scorecards.mjs';

const INDEX = {
  providers: [
    { id: 'alpha', name: 'Alpha', statusPageUrl: 'https://alpha.example/status' },
    { id: 'beta', name: 'Beta', statusPageUrl: null }
  ]
};

const CATALOGUE = [
  { id: 'alpha-one', providerId: 'alpha', lifecycle: 'active', freeTier: true, inputPerMillion: 1, outputPerMillion: 2, contextWindow: 1000 },
  { id: 'alpha-old', providerId: 'alpha', lifecycle: 'retired', freeTier: false, inputPerMillion: 3, outputPerMillion: 4, contextWindow: 1000, deprecatedAt: null, retiredAt: '2026-12-01' },
  { id: 'beta-one', providerId: 'beta', lifecycle: 'active', freeTier: false, inputPerMillion: 5, outputPerMillion: 6, contextWindow: 2000 }
];

function snapshots(daysByProvider) {
  return {
    history: () => new Map(Object.entries(daysByProvider)),
    recordingSince: () => '2026-12-01'
  };
}

describe('provider scorecards', () => {
  it('carries the vantage with the numbers', () => {
    // A p50 printed without saying where it was measured reads like a population median, and a
    // reader then compares it with a benchmark from another continent and calls one of them
    // wrong. The vantage travels with the figures.
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [{ day: '2026-12-03', status: 'operational', worstStatus: 'operational', latencyMs: 100 }]
      }),
      catalogue: CATALOGUE
    });
    const alpha = cards.find((card) => card.id === 'alpha');
    assert.ok(alpha.vantage);
    assert.match(alpha.vantage.vantage, /not a population median/);
    assert.equal(alpha.vantage.cadence, 'six-hourly');
    assert.ok(alpha.vantage.notComparableTo.some((line) => /benchmark/i.test(line)));
  });

  it('computes the nearest-rank percentile and refuses an empty set', () => {
    assert.equal(percentile([], 95), null);
    assert.equal(percentile([10, 20, 30, 40], 50), 20);
    assert.equal(percentile([10, 20, 30, 40], 95), 40);
  });

  it('keeps the denominator visible and never returns a composite score', () => {
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [
          { day: '2026-12-01', status: 'operational', worstStatus: 'operational', latencyMs: 100 },
          { day: '2026-12-02', status: 'operational', worstStatus: 'down', latencyMs: 900 },
          { day: '2026-12-03', status: 'unknown', worstStatus: 'unknown' }
        ]
      }),
      catalogue: CATALOGUE
    });
    const alpha = cards.find((card) => card.id === 'alpha');
    assert.equal(alpha.reliability.measuredDays, 2);
    assert.equal(alpha.reliability.badDays, 1);
    assert.equal(alpha.reliability.uptimePct, 50);
    assert.equal(alpha.reliability.p95LatencyMs, 900);
    assert.equal(alpha.models.total, 2);
    assert.equal(alpha.models.freeToStart, 1);
    assert.equal(alpha.models.retired, 1);
    assert.equal(alpha.models.deprecatedInWindow, 1);
    assert.ok(!Object.prototype.hasOwnProperty.call(alpha, 'score'));

    const beta = cards.find((card) => card.id === 'beta');
    assert.equal(beta.reliability.uptimePct, null);
    assert.equal(beta.reliability.measuredDays, 0);
  });
});