import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { buildScorecards, percentile, scorecardLines } from './scorecards.mjs';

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

  it('summarises the warm request time when there are enough warm readings', () => {
    // The first request pays for DNS, TCP and TLS; the repeat over the open connection is the
    // request time an application in steady state sees. Once there are enough repeat readings,
    // they are the ones summarised — and the card says which basis it is on rather than blending
    // two different quantities.
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [
          { day: '2026-12-01', status: 'operational', worstStatus: 'operational', latencyMs: 480, warmLatencyMs: 198 },
          { day: '2026-12-02', status: 'operational', worstStatus: 'operational', latencyMs: 520, warmLatencyMs: 210 },
          { day: '2026-12-03', status: 'operational', worstStatus: 'operational', latencyMs: 460, warmLatencyMs: 202 }
        ]
      }),
      catalogue: CATALOGUE
    });
    const alpha = cards.find((card) => card.id === 'alpha');
    assert.equal(alpha.reliability.latencyBasis, 'warm');
    assert.equal(alpha.reliability.latencyDays, 3);
    assert.equal(alpha.reliability.warmDays, 3);
    assert.equal(alpha.reliability.medianLatencyMs, 202);
    assert.equal(alpha.reliability.p95LatencyMs, 210);
    assert.match(alpha.vantage.latency, /warm request time/);
  });

  it('falls back to the first-request figures, and says so, when there are too few warm ones', () => {
    // Two readings are not a percentile: with one, the "p50" is that reading, and with two it is
    // whichever of the two is lower. Below three, the first-request figures are used and the card
    // says which basis it is on.
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [
          { day: '2026-12-01', status: 'operational', worstStatus: 'operational', latencyMs: 480, warmLatencyMs: 198 },
          { day: '2026-12-02', status: 'operational', worstStatus: 'operational', latencyMs: 520 }
        ]
      }),
      catalogue: CATALOGUE
    });
    const alpha = cards.find((card) => card.id === 'alpha');
    assert.equal(alpha.reliability.latencyBasis, 'first');
    assert.equal(alpha.reliability.medianLatencyMs, 480);
    assert.equal(alpha.reliability.warmDays, 1);
    assert.match(alpha.vantage.latency, /first request/);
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

  it('carries the real-call figure beside the request time, and names its basis', () => {
    // The request time is the provider's front door. The real-call figure is what a developer
    // waits for, and it travels with the models it covers — a time to first token belongs to a
    // model, not to a company.
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [{ day: '2026-12-03', status: 'operational', worstStatus: 'operational', latencyMs: 100 }]
      }),
      catalogue: CATALOGUE,
      callLatency: {
        alpha: {
          providerId: 'alpha',
          basis: 'real_calls',
          samples: 3,
          models: 1,
          medianTtftMs: 420,
          p95TtftMs: 700,
          medianTotalMs: 900,
          medianTokensPerSec: 48,
          costUsd: 0.0021,
          perModel: [{ modelId: 'alpha-one', shortName: 'Alpha One', samples: 3, medianTtftMs: 420 }]
        }
      }
    });

    const alpha = cards.find((card) => card.id === 'alpha');
    assert.equal(alpha.callLatency.basis, 'real_calls');
    assert.equal(alpha.callLatency.medianTtftMs, 420);
    assert.equal(alpha.callLatency.costUsd, 0.0021);
    assert.equal(alpha.callLatency.perModel[0].shortName, 'Alpha One');

    // A provider with no real calls gets **no** call figure. The request time is not a
    // substitute: it measures a different thing.
    const beta = cards.find((card) => card.id === 'beta');
    assert.equal(beta.callLatency, null);
  });

  it('prints the real-call figure in the terminal lines, with the models it covers', () => {
    const cards = buildScorecards({
      statusIndex: INDEX,
      snapshots: snapshots({
        alpha: [{ day: '2026-12-03', status: 'operational', worstStatus: 'operational', latencyMs: 100 }]
      }),
      catalogue: CATALOGUE,
      callLatency: {
        alpha: {
          providerId: 'alpha',
          basis: 'real_calls',
          samples: 3,
          models: 1,
          medianTtftMs: 420,
          p95TtftMs: 700,
          medianTotalMs: 900,
          medianTokensPerSec: 48,
          costUsd: 0.0021,
          perModel: [{ modelId: 'alpha-one', shortName: 'Alpha One', samples: 3, medianTtftMs: 420 }]
        }
      }
    });

    const lines = scorecardLines(cards.find((card) => card.id === 'alpha')).join('\n');
    assert.match(lines, /real call/);
    assert.match(lines, /420ms to first token/);
    assert.match(lines, /Alpha One/);
    assert.match(lines, /cost \$0\.0021/);
  });
});