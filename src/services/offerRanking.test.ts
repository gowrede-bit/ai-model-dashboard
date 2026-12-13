import { describe, it, expect } from 'vitest';

import { rankOffers, pricePerMillion, measuredRtt } from './offerRanking';
import { isRecommendable } from './modelLifecycle';
import { makeModel, makeRttSamples } from '../test/makeModel';

/**
 * The rule under test, and the one the UI repeats:
 *
 *   An offer is ranked on measured RTT and published price. A dimension it does not carry is
 *   charged at the neutral 0.5, **not** at the best value.
 *
 * The tempting implementation — treat a missing price as free and a missing round trip as
 * instantly fast — hands every recommendation to the provider that publishes the least. These
 * tests exist to stop that.
 */

const priced = (id: string, input: number, output: number, rtt?: number) =>
  makeModel(
    {
      id,
      shortName: id,
      pricing: { freeTier: input === 0 && output === 0, freeTierDescription: 'test', inputPerMillion: input, outputPerMillion: output, priceSource: 'publisher' }
    },
    rtt === undefined ? {} : { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
  );

/** A discovered listing: the provider published an id and nothing else. */
const undocumented = (id: string) => makeModel({ id, shortName: id, pricing: { freeTier: false, freeTierDescription: 'Not published by the provider', priceSource: 'publisher' } });

describe('pricePerMillion — absent is not zero', () => {
  it('reports null when the provider published no price at all', () => {
    // The catalogue's `Not published` state. Treating it as 0 would make this the cheapest offer
    // in every family it appears in.
    expect(pricePerMillion(undocumented('a'))).toBeNull();
  });

  it('sums the published halves, and accepts a half-published price', () => {
    expect(pricePerMillion(priced('a', 3, 15))).toBe(18);
    expect(pricePerMillion(makeModel({ pricing: { freeTier: false, freeTierDescription: '', inputPerMillion: 2, priceSource: 'publisher' } }))).toBe(2);
  });

  it('treats a genuinely published zero as free', () => {
    expect(pricePerMillion(priced('a', 0, 0))).toBe(0);
  });
});

describe('measuredRtt — a failed probe is not a fast gateway', () => {
  it('reports null when no round trip completed', () => {
    expect(measuredRtt(makeModel({}, { probed: true, latencyMs: null }))).toBeNull();
  });

  it('reports the measured round trip', () => {
    expect(measuredRtt(makeModel({}, { latencyMs: 143, probed: true }))).toBe(143);
  });
});

describe('rankOffers — an unmeasured dimension cannot win', () => {
  it('does not let a provider that publishes no price be the cheapest', () => {
    // The silent offer is the trap: treating "no published price" as 0 would make it the winner.
    const ranking = rankOffers([
      priced('cheap', 1, 1),
      priced('dear', 10, 10),
      undocumented('silent')
    ]);

    expect(ranking.cheapest?.id).toBe('cheap');
    // And the recommendation follows the same evidence, not the absence of it.
    expect(ranking.recommended?.id).toBe('cheap');
    expect(ranking.pricedCount).toBe(2);
  });

  it('does not let an unprobed gateway be the fastest', () => {
    // Same trap on the other dimension: an unmeasured gateway is not an instant one.
    const ranking = rankOffers([
      makeModel({ id: 'quick' }, { latencyMs: 100, probed: true, rttHistory: makeRttSamples([100]) }),
      makeModel({ id: 'slow' }, { latencyMs: 900, probed: true, rttHistory: makeRttSamples([900]) }),
      makeModel({ id: 'unprobed' })
    ]);

    expect(ranking.fastest?.id).toBe('quick');
    expect(ranking.measuredCount).toBe(2);
  });

  it('withholds the cheapest badge when only one offer published a price', () => {
    // "Cheapest of one" is a statement about the catalogue's coverage, not a comparison.
    const ranking = rankOffers([priced('only', 1, 1), undocumented('silent')]);
    expect(ranking.cheapest).toBeNull();
    expect(ranking.pricedCount).toBe(1);
  });

  it('withholds the fastest badge when only one offer has been measured', () => {
    const ranking = rankOffers([
      makeModel({ id: 'measured' }, { latencyMs: 400, probed: true, rttHistory: makeRttSamples([400]) }),
      makeModel({ id: 'idle' })
    ]);
    expect(ranking.fastest).toBeNull();
    expect(ranking.measuredCount).toBe(1);
  });
});

describe('rankOffers — the composite', () => {
  it('prefers the offer that is both cheaper and faster', () => {
    const ranking = rankOffers([
      priced('slow-expensive', 10, 10, 900),
      priced('fast-cheap', 1, 1, 100)
    ]);
    expect(ranking.recommended?.id).toBe('fast-cheap');
    expect(ranking.cheapest?.id).toBe('fast-cheap');
    expect(ranking.fastest?.id).toBe('fast-cheap');
  });

  it('picks the balance, not the winner of either single dimension', () => {
    // `mid` is second on both; the two extremes win one dimension each. A composite should prefer
    // the offer with no bad dimension.
    const ranking = rankOffers([
      priced('cheap-slow', 1, 1, 1000),
      priced('dear-fast', 100, 100, 100),
      priced('mid', 50, 50, 500)
    ]);
    expect(ranking.recommended?.id).toBe('mid');
  });

  it('charges an absent dimension at the neutral 0.5, not at the worst value', () => {
    // All three offers publish a price and none has a measured round trip. With one dimension,
    // each score must be `0.25 + 0.5 × priceIndex`: the missing half contributes 0.5 × 0.5, not
    // 0.5 × 1.0. The old formula added 0.5 outright and scored these 0.5, 0.75 and 1.0.
    const ranking = rankOffers([
      priced('cheap', 1, 1),
      priced('middle', 5.5, 5.5),
      priced('dear', 10, 10)
    ]);
    const scoreOf = (id: string) => ranking.scores.find((entry) => entry.model.id === id)?.score;

    expect(scoreOf('cheap')).toBeCloseTo(0.25, 6);
    expect(scoreOf('middle')).toBeCloseTo(0.5, 6);
    expect(scoreOf('dear')).toBeCloseTo(0.75, 6);
  });

  it('lets the neutral charge keep a cheap unmeasured offer competitive', () => {
    // `cheap` is the cheapest offer but has no RTT; `mid` and `fast` are fully measured. The
    // documented neutral charge gives `cheap` 0.25 and lets it win. Charging the absent RTT at
    // the worst value gave it 0.5, tying the measured offers and handing them the tie-break.
    const ranking = rankOffers([
      priced('cheap', 1, 1),
      priced('mid', 5.5, 5.5, 500),
      priced('fast', 10, 10, 100),
      priced('slow', 10, 10, 900)
    ]);
    expect(ranking.recommended?.id).toBe('cheap');
  });

  it('states its basis as the dimensions the pool could compare', () => {
    const both = rankOffers([priced('a', 1, 1, 100), priced('b', 2, 2, 200)]);
    expect(both.basis.sort()).toEqual(['price', 'rtt']);

    // Before the first telemetry sweep no offer has a round trip, so price alone decides.
    const priceOnly = rankOffers([priced('a', 1, 1), priced('b', 2, 2)]);
    expect(priceOnly.basis).toEqual(['price']);
    expect(priceOnly.recommended?.id).toBe('a');
    expect(priceOnly.measuredCount).toBe(0);

    const rttOnly = rankOffers([
      makeModel({ id: 'a' }, { latencyMs: 900, probed: true }),
      makeModel({ id: 'b' }, { latencyMs: 100, probed: true })
    ]);
    expect(rttOnly.basis).toEqual(['rtt']);
    expect(rttOnly.recommended?.id).toBe('b');
  });
});

describe('rankOffers — when nothing can be compared', () => {
  it('declines to recommend rather than ordering arbitrarily', () => {
    const ranking = rankOffers([undocumented('a'), undocumented('b')]);
    expect(ranking.undecided).toBe(true);
    expect(ranking.recommended).toBeNull();
    expect(ranking.basis).toEqual([]);
    expect(ranking.pricedCount).toBe(0);
    expect(ranking.measuredCount).toBe(0);
  });

  it('still lists every offer, so the drawer can show all providers', () => {
    const ranking = rankOffers([undocumented('a'), undocumented('b')]);
    expect(ranking.scores).toHaveLength(2);
    expect(ranking.scores.every((entry) => entry.score === null)).toBe(true);
  });

  it('returns an empty, undecided ranking for no offers', () => {
    const ranking = rankOffers([]);
    expect(ranking.undecided).toBe(true);
    expect(ranking.scores).toEqual([]);
  });
});

describe('rankOffers — lifecycle', () => {
  const listed = (
    id: string,
    lifecycle: 'active' | 'preview' | 'unverified' | 'deprecated' | 'retired',
    input: number,
    rtt?: number
  ) =>
    makeModel(
      {
        id,
        shortName: id,
        lifecycle,
        status:
          lifecycle === 'retired' || lifecycle === 'deprecated' ? 'deprecated' : 'operational',
        pricing: {
          freeTier: false,
          freeTierDescription: 'test',
          inputPerMillion: input,
          outputPerMillion: input,
          priceSource: 'publisher'
        }
      },
      rtt === undefined ? {} : { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
    );

  it('never recommends or badges a dead or unchecked offer', () => {
    // The retired offer is the cheapest and fastest. It must still lose to a live one: the cost
    // of a request that fails is not its list price.
    const ranking = rankOffers([
      listed('retired', 'retired', 0, 10),
      listed('unverified', 'unverified', 0.5, 20),
      listed('deprecated', 'deprecated', 1, 30),
      listed('active', 'active', 10, 900),
      listed('active-backup', 'active', 20, 1000)
    ]);

    expect(ranking.recommended?.id).toBe('active');
    expect(ranking.cheapest?.id).toBe('active');
    expect(ranking.fastest?.id).toBe('active');
    expect(ranking.pricedCount).toBe(2);
    expect(ranking.measuredCount).toBe(2);
    // Ineligible rows keep their published figures but carry no index or score, so the drawer can
    // show them without implying they competed.
    for (const entry of ranking.scores.filter((score) => !isRecommendable(score.model))) {
      expect(entry.priceIndex).toBeNull();
      expect(entry.rttIndex).toBeNull();
      expect(entry.score).toBeNull();
    }
  });

  it('orders live offers before caveated history', () => {
    const ranking = rankOffers([
      listed('retired', 'retired', 1, 100),
      listed('unverified', 'unverified', 2, 200),
      listed('deprecated', 'deprecated', 3, 300),
      listed('active', 'active', 4, 400),
      listed('active-unmeasured', 'active', 5)
    ]);

    expect(ranking.scores.map((entry) => entry.model.id)).toEqual([
      'active',
      'active-unmeasured',
      'unverified',
      'deprecated',
      'retired'
    ]);
  });

  it('does not let a dead price stretch the live normalisation range', () => {
    const ranking = rankOffers([listed('active-cheap', 'active', 10), listed('retired-free', 'retired', 0)]);
    const active = ranking.scores.find((entry) => entry.model.id === 'active-cheap');
    expect(active?.priceIndex).toBe(0);
    // Only one eligible offer published a price, so it cannot be called "cheapest of" anything.
    expect(ranking.cheapest).toBeNull();
  });
});

describe('rankOffers — ordering and determinism', () => {
  it('orders offers best-first', () => {
    const ranking = rankOffers([
      priced('worst', 10, 10, 900),
      priced('best', 1, 1, 100),
      priced('middle', 5, 5, 500)
    ]);
    expect(ranking.scores.map((entry) => entry.model.id)).toEqual(['best', 'middle', 'worst']);
  });

  it('places unrankable offers after the ranked ones', () => {
    const ranking = rankOffers([undocumented('silent'), priced('priced', 1, 1, 100)]);
    expect(ranking.scores[0].model.id).toBe('priced');
    expect(ranking.scores[1].model.id).toBe('silent');
  });

  it('is stable for equal offers regardless of input order', () => {
    const a = priced('aaa', 1, 1, 100);
    const b = priced('bbb', 1, 1, 100);
    expect(rankOffers([a, b]).recommended?.id).toBe('aaa');
    expect(rankOffers([b, a]).recommended?.id).toBe('aaa');
  });

  it('marks exactly one recommendation when anything is rankable', () => {
    const ranking = rankOffers([priced('a', 1, 1, 100), priced('b', 2, 2, 200)]);
    expect(ranking.scores.filter((entry) => entry.isRecommended)).toHaveLength(1);
  });
});
