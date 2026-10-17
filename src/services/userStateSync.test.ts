import { beforeEach, describe, expect, it, vi } from 'vitest';

import { mergeSamples, parseSampleMap, pushMeasurements } from './userStateSync';
import type { SampleMap } from './userStateSync';
import { fetchState, putState } from './authClient';
import type { SyncedState } from './authClient';
import type { InferenceSample } from '../types/model';

/**
 * The measurement merge, which is the whole reason the account sync exists.
 *
 * The property that matters is **convergence**: pushing a merge back and forth must not duplicate
 * readings, and a browser that was offline for a week must not overwrite the account's history with
 * its stale copy. Both are only true if the merge is a union rather than a replace — and the push
 * itself has to be part of that union, or an open page can still delete another machine's newest
 * readings; those tests are at the bottom.
 */

/**
 * `pushMeasurements` is the one function here that talks to the service, so it runs against a
 * mocked `authClient` — the contract under test is what it *writes*, not how `fetch` works.
 */
vi.mock('./authClient', () => ({
  fetchState: vi.fn(),
  putState: vi.fn()
}));

/** A full reading, so the tests never construct a half-populated one by accident. */
function sample(overrides: { at: string } & Partial<InferenceSample>): InferenceSample {
  const { at, ...rest } = overrides;
  return {
    modelId: 'gpt-5',
    ttftMs: 300,
    totalMs: 900,
    outputTokens: 40,
    tokensEstimated: false,
    tokensPerSec: 50,
    costUsd: null,
    ...rest,
    at
  };
}

describe('parseSampleMap', () => {
  it('drops anything that is not a reading', () => {
    const parsed = parseSampleMap({
      good: [sample({ at: '2026-10-17T00:00:00.000Z' })],
      'no-array': 42,
      'empty-array': [],
      junk: [{ nope: true }]
    });

    expect(Object.keys(parsed)).toEqual(['good']);
    expect(parsed.good).toHaveLength(1);
  });

  it('returns nothing for a non-object', () => {
    expect(parseSampleMap(null)).toEqual({});
    expect(parseSampleMap('nope')).toEqual({});
    expect(parseSampleMap([1, 2])).toEqual({});
  });
});

describe('mergeSamples', () => {
  it('unions both sides and counts what came from where', () => {
    const local = { 'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })] };
    const remote = {
      'gpt-5': [
        sample({ at: '2026-10-17T00:00:00.000Z' }),
        sample({ at: '2026-10-18T00:00:00.000Z' })
      ]
    };

    const result = mergeSamples(local, remote);

    expect(result.merged['gpt-5']).toHaveLength(2);
    expect(result.addedFromRemote).toBe(1);
    expect(result.addedFromLocal).toBe(0);
  });

  it('counts what the account is missing, so the caller knows to push', () => {
    const local = { 'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })] };
    const result = mergeSamples(local, {});

    expect(result.addedFromRemote).toBe(0);
    expect(result.addedFromLocal).toBe(1);
  });

  it('converges — merging the same data twice changes nothing', () => {
    const local = { 'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })] };
    const remote = {
      'gpt-5': [
        sample({ at: '2026-10-18T00:00:00.000Z' }),
        sample({ at: '2026-10-19T00:00:00.000Z' })
      ]
    };

    const first = mergeSamples(local, remote).merged;
    const second = mergeSamples(first, remote);

    // The union is stable: pushing it back adds no duplicates.
    expect(second.merged).toEqual(first);
    expect(second.addedFromRemote).toBe(0);
    // And it correctly reports that the account is still missing this browser's own reading — which
    // is what makes the restore push the union back instead of dropping it on the floor.
    expect(second.addedFromLocal).toBe(1);
  });

  it('orders by time, so the newest reading is last however the two sides arrived', () => {
    const local = { 'gpt-5': [sample({ at: '2026-10-18T00:00:00.000Z' })] };
    const remote = { 'gpt-5': [sample({ at: '2026-10-01T00:00:00.000Z' })] };

    const { merged } = mergeSamples(local, remote);

    expect(merged['gpt-5'][0].at).toBe('2026-10-01T00:00:00.000Z');
    expect(merged['gpt-5'][1].at).toBe('2026-10-18T00:00:00.000Z');
  });

  it('keeps one model out of another', () => {
    const { merged } = mergeSamples(
      { 'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })] },
      { 'claude-5': [sample({ modelId: 'claude-5', at: '2026-10-17T00:00:00.000Z' })] }
    );

    expect(Object.keys(merged).sort()).toEqual(['claude-5', 'gpt-5']);
  });

  it('keeps the 30-per-model cap after merging', () => {
    const many = () =>
      Array.from({ length: 40 }, (_, i) =>
        sample({ at: `2026-10-${String((i % 28) + 1).padStart(2, '0')}T00:00:00.000Z`, ttftMs: i })
      );
    const local = { 'gpt-5': many() };
    const remote = { 'gpt-5': many().slice().reverse() };

    const { merged } = mergeSamples(local, remote);

    expect(merged['gpt-5'].length).toBeLessThanOrEqual(30);
  });
});

describe('pushMeasurements', () => {
  const accountHolding = (samples: unknown): SyncedState => ({
    measurements: { value: { samples }, updatedAt: '2026-10-17T00:00:00.000Z' }
  });

  /** The samples half of the last `putState` call — the document the account was handed. */
  const written = (): { key: string; samples: SampleMap } => {
    const [key, value] = vi.mocked(putState).mock.calls[0];
    return { key, samples: (value as { samples: SampleMap }).samples };
  };

  beforeEach(() => {
    vi.mocked(fetchState).mockReset();
    vi.mocked(putState).mockReset();
    vi.mocked(putState).mockResolvedValue(undefined);
  });

  it('writes the union, so a reading another machine added is not deleted by this one saving', async () => {
    const mine = sample({ at: '2026-10-17T00:00:00.000Z' });
    const theirs = sample({ at: '2026-10-18T00:00:00.000Z' });
    vi.mocked(fetchState).mockResolvedValue(accountHolding({ 'gpt-5': [theirs] }));

    const outcome = await pushMeasurements({ 'gpt-5': [mine] });

    expect(written().key).toBe('measurements');
    expect(written().samples['gpt-5']).toHaveLength(2);
    expect(outcome.merged['gpt-5']).toHaveLength(2);
    expect(outcome.addedFromRemote).toBe(1);
  });

  it('writes the local copy unchanged when the account holds nothing yet', async () => {
    vi.mocked(fetchState).mockResolvedValue({});

    const outcome = await pushMeasurements({
      'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })]
    });

    expect(written().samples['gpt-5']).toHaveLength(1);
    expect(outcome.addedFromRemote).toBe(0);
  });

  it('writes nothing at all when the account could not be read', async () => {
    // A browser that cannot ask what the account holds must not answer for it: writing its own
    // copy here is exactly how another machine's reading gets deleted.
    vi.mocked(fetchState).mockRejectedValue(new Error('offline'));

    await expect(
      pushMeasurements({ 'gpt-5': [sample({ at: '2026-10-17T00:00:00.000Z' })] })
    ).rejects.toThrow('offline');

    expect(putState).not.toHaveBeenCalled();
  });

  it('converges — pushing the union a second time writes the same readings', async () => {
    const mine = sample({ at: '2026-10-17T00:00:00.000Z' });
    const theirs = sample({ at: '2026-10-18T00:00:00.000Z' });
    vi.mocked(fetchState).mockResolvedValue(accountHolding({ 'gpt-5': [theirs] }));

    const first = await pushMeasurements({ 'gpt-5': [mine] });

    vi.mocked(fetchState).mockResolvedValue(accountHolding(first.merged));
    const second = await pushMeasurements(first.merged);

    expect(second.merged).toEqual(first.merged);
    expect(second.addedFromRemote).toBe(0);
  });
});
