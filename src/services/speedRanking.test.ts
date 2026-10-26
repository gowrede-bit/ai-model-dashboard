import { describe, expect, it } from 'vitest';
import { makeModel } from '../test/makeModel';
import { rankByThroughput } from './speedRanking';

function withSpeed(id: string, tokensPerSec: number | null) {
  return makeModel({ id }, { tokensPerSec });
}

describe('rankByThroughput', () => {
  it('returns nothing when no model has been measured', () => {
    expect(rankByThroughput([withSpeed('a', null), withSpeed('b', null)])).toEqual([]);
  });

  it('ranks measured models fastest first with positions from 1', () => {
    const ranked = rankByThroughput([
      withSpeed('slow', 40),
      withSpeed('fast', 240),
      withSpeed('mid', 120)
    ]);

    expect(ranked.map((entry) => [entry.model.id, entry.tokensPerSec, entry.rank])).toEqual([
      ['fast', 240, 1],
      ['mid', 120, 2],
      ['slow', 40, 3]
    ]);
  });

  it('excludes unmeasured models entirely rather than ranking them last at zero', () => {
    const ranked = rankByThroughput([withSpeed('measured', 90), withSpeed('unmeasured', null)]);

    expect(ranked.map((entry) => entry.model.id)).toEqual(['measured']);
  });

  it('ignores a zero or impossible reading rather than drawing it as a measurement', () => {
    const ranked = rankByThroughput([withSpeed('zero', 0), withSpeed('real', 90)]);

    expect(ranked.map((entry) => entry.model.id)).toEqual(['real']);
  });
});
