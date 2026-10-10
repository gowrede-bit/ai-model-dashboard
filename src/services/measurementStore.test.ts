import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  loadStoredSamples,
  saveStoredSamples,
  collectSamples,
  applyStoredSamples,
  countStoredSamples,
  MEASUREMENTS_STORAGE_KEY,
  MAX_STORED_SAMPLES_PER_MODEL
} from './measurementStore';
import { makeModel } from '../test/makeModel';
import type { InferenceSample } from '../types/model';

/** A minimal in-memory localStorage. */
function installStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear()
  });
  return store;
}

const sample = (over: Partial<InferenceSample> = {}): InferenceSample => ({
  at: '2026-09-26T16:00:00.000Z',
  ttftMs: 180,
  totalMs: 1400,
  outputTokens: 40,
  tokensEstimated: false,
  tokensPerSec: 32,
  costUsd: 0.0001,
  modelId: 'a',
  ...over
});

afterEach(() => vi.unstubAllGlobals());

describe('loadStoredSamples', () => {
  it('returns nothing when there is no stored data', () => {
    installStorage();
    expect(loadStoredSamples()).toEqual({});
  });

  it('returns nothing rather than throwing on malformed JSON', () => {
    installStorage({ [MEASUREMENTS_STORAGE_KEY]: 'not json{' });
    expect(loadStoredSamples()).toEqual({});
  });

  it('ignores a stored value that is not an object', () => {
    installStorage({ [MEASUREMENTS_STORAGE_KEY]: JSON.stringify([1, 2, 3]) });
    expect(loadStoredSamples()).toEqual({});
  });

  it('drops individual entries that are not valid samples', () => {
    // localStorage can hold anything, including data from an older version of the app.
    installStorage({
      [MEASUREMENTS_STORAGE_KEY]: JSON.stringify({
        good: [sample({ modelId: 'good' })],
        bad: [{ modelId: 'bad', ttftMs: 'not a number' }],
        alsoBad: 'nope'
      })
    });

    const loaded = loadStoredSamples();
    expect(Object.keys(loaded)).toEqual(['good']);
  });

  it('keeps only the newest samples up to the cap', () => {
    const many = Array.from({ length: 50 }, (_, i) => sample({ modelId: 'a', ttftMs: i }));
    installStorage({ [MEASUREMENTS_STORAGE_KEY]: JSON.stringify({ a: many }) });

    const loaded = loadStoredSamples();
    expect(loaded.a).toHaveLength(MAX_STORED_SAMPLES_PER_MODEL);
    // The newest survive, not the oldest.
    expect(loaded.a[loaded.a.length - 1].ttftMs).toBe(49);
  });
});

describe('saveStoredSamples / loadStoredSamples round trip', () => {
  it('survives a write and read', () => {
    installStorage();
    saveStoredSamples({ a: [sample({ modelId: 'a', ttftMs: 210 })] });

    expect(loadStoredSamples().a[0].ttftMs).toBe(210);
  });

  it('does not throw when storage refuses the write', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota exceeded');
      },
      removeItem: () => {},
      clear: () => {}
    });

    expect(() => saveStoredSamples({ a: [sample()] })).not.toThrow();
  });

  it('carries the key rate-limit reading across a reload', () => {
    // Worth keeping: the reading is about the key, not the model, so recollecting it means
    // spending another call — and the reset countdown is only meaningful against the time of the
    // call, which the sample's own `at` records.
    installStorage();
    saveStoredSamples({
      a: [
        sample({
          modelId: 'a',
          rateLimit: { limit: 50, remaining: 37, resetAt: '2026-10-05T00:00:00.000Z' }
        })
      ]
    });

    expect(loadStoredSamples().a[0].rateLimit).toEqual({
      limit: 50,
      remaining: 37,
      resetAt: '2026-10-05T00:00:00.000Z'
    });
  });

  it('drops a malformed stored reading rather than repairing it', () => {
    // Repairing `{ limit: 50 }` would render "0 of 50 left" for a provider that simply sent no
    // headers — the most alarming possible way to be wrong.
    installStorage({
      [MEASUREMENTS_STORAGE_KEY]: JSON.stringify({
        a: [{ ...sample({ modelId: 'a' }), rateLimit: { limit: 50 } }]
      })
    });

    expect(loadStoredSamples().a[0].rateLimit).toBeUndefined();
  });

  it('leaves a sample that never had a reading without one', () => {
    installStorage();
    saveStoredSamples({ a: [sample({ modelId: 'a' })] });

    expect(loadStoredSamples().a[0].rateLimit).toBeUndefined();
  });
});

describe('collectSamples', () => {
  it('picks up only the models that have measurements', () => {
    const models = [
      makeModel({ id: 'measured' }, { inferenceSamples: [sample({ modelId: 'measured' })] }),
      makeModel({ id: 'untouched' })
    ];

    expect(Object.keys(collectSamples(models))).toEqual(['measured']);
  });

  it('returns nothing for an unmeasured catalogue', () => {
    expect(collectSamples([makeModel({ id: 'a' })])).toEqual({});
  });
});

describe('applyStoredSamples', () => {
  it('reattaches samples and promotes the newest into the headline metrics', () => {
    const models = [makeModel({ id: 'a' })];
    const stored = {
      a: [sample({ modelId: 'a', ttftMs: 900, tokensPerSec: 10 }), sample({ modelId: 'a', ttftMs: 120, tokensPerSec: 88 })]
    };

    const [restored] = applyStoredSamples(models, stored);

    expect(restored.metrics.inferenceSamples).toHaveLength(2);
    // The card should show the latest reading, not the first.
    expect(restored.metrics.ttftMs).toBe(120);
    expect(restored.metrics.tokensPerSec).toBe(88);
  });

  it('leaves models without stored samples exactly as they were', () => {
    const models = [makeModel({ id: 'a' }), makeModel({ id: 'b' })];
    const restored = applyStoredSamples(models, { a: [sample({ modelId: 'a' })] });

    expect(restored[1]).toBe(models[1]);
    expect(restored[1].metrics.inferenceSamples).toBeUndefined();
  });

  it('is a no-op when there is nothing stored', () => {
    const models = [makeModel({ id: 'a' })];
    expect(applyStoredSamples(models, {})).toEqual(models);
  });
});

describe('countStoredSamples', () => {
  it('counts every sample across every model', () => {
    expect(countStoredSamples({ a: [sample(), sample()], b: [sample()] })).toBe(3);
    expect(countStoredSamples({})).toBe(0);
  });
});
