import { describe, expect, it } from 'vitest';

import { median, priceIndex } from './priceIndex';
import type { RegistryChange, RegistryModel, RegistrySnapshot } from '../types/registry';

/** A registry model with everything the tests do not care about filled in. */
function model(overrides: Partial<RegistryModel> = {}): RegistryModel {
  return {
    at: '2026-10-17',
    source: 'openrouter',
    name: 'Test model',
    context: 100_000,
    maxOutput: 8_000,
    input: 1,
    output: 2,
    cacheRead: null,
    modality: 'text->text',
    knowledgeCutoff: null,
    huggingFaceId: null,
    moderated: null,
    released: null,
    expires: null,
    reasoning: false,
    description: null,
    ...overrides
  };
}

function snapshot(
  models: Record<string, RegistryModel>,
  changes: RegistryChange[] = []
): RegistrySnapshot {
  return {
    scope: 'test',
    generatedAt: '2026-10-17T00:00:00.000Z',
    firstRunAt: '2026-10-08T00:00:00.000Z',
    tracked: Object.keys(models).length,
    latest: models,
    changes
  };
}

function change(overrides: Partial<RegistryChange> = {}): RegistryChange {
  return {
    at: '2026-10-11',
    id: 'a',
    field: 'input',
    from: 1,
    to: 2,
    source: 'openrouter',
    ...overrides
  };
}

describe('median', () => {
  it('takes the middle of an odd list', () => {
    expect(median([3, 1, 2])).toBe(2);
  });

  it('averages the two middles of an even list', () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it('is null when there is nothing to take it over', () => {
    expect(median([])).toBeNull();
  });

  it('ignores values that are not finite', () => {
    expect(median([1, Number.NaN, 3])).toBe(2);
  });
});

describe('priceIndex', () => {
  it('counts the models it can price, and the ones listed at zero', () => {
    const index = priceIndex(
      snapshot({
        a: model({ input: 0 }),
        b: model({ input: null }),
        c: model({ input: 2 })
      })
    );
    expect(index.tracked).toBe(3);
    expect(index.priced).toBe(1);
    expect(index.free).toBe(1);
    expect(index.unpriced).toBe(1);
  });

  it('takes the median over positive prices only', () => {
    const index = priceIndex(
      snapshot({
        a: model({ input: 0 }),
        b: model({ input: 1 }),
        c: model({ input: 3 }),
        d: model({ input: 5 })
      })
    );
    // A zero folded in would drag the median from 3 to 2 — and no model became cheaper.
    expect(index.medianInput).toBe(3);
    expect(index.medianOutput).toBe(2);
  });

  it('leaves the percentage undefined when the model was free', () => {
    const index = priceIndex(
      snapshot({ a: model({ input: 0.075 }) }, [change({ from: 0, to: 0.075 })])
    );
    expect(index.rises[0].percent).toBeNull();
    expect(index.rises[0].delta).toBe(0.075);
  });

  it('sorts a model that started charging above every percentage rise', () => {
    const index = priceIndex(
      snapshot(
        { a: model({ input: 0.075 }), b: model({ input: 12 }) },
        [
          change({ id: 'b', from: 1, to: 12 }), // +1100%
          change({ id: 'a', from: 0, to: 0.075 }) // was free
        ]
      )
    );
    expect(index.rises.map((move) => move.id)).toEqual(['a', 'b']);
  });

  it('sorts falls by the largest percentage first', () => {
    const index = priceIndex(
      snapshot(
        { a: model(), b: model() },
        [change({ id: 'a', from: 10, to: 9 }), change({ id: 'b', from: 1, to: 0.1 })]
      )
    );
    expect(index.falls.map((move) => move.id)).toEqual(['b', 'a']);
  });

  it('groups the movements by the day the reading saw them', () => {
    const index = priceIndex(
      snapshot(
        { a: model(), b: model(), c: model() },
        [
          change({ at: '2026-10-17', id: 'a', from: 1, to: 2 }),
          change({ at: '2026-10-17', id: 'b', from: 2, to: 1 }),
          change({ at: '2026-10-09', id: 'c', from: 1, to: 3 })
        ]
      )
    );
    expect(index.days).toEqual([
      { day: '2026-10-09', up: 1, down: 0 },
      { day: '2026-10-17', up: 1, down: 1 }
    ]);
    expect(index.up).toBe(2);
    expect(index.down).toBe(1);
    expect(index.changes).toBe(3);
  });

  it('counts each model once however many times it moved', () => {
    const index = priceIndex(
      snapshot(
        { a: model() },
        [
          change({ at: '2026-10-09', from: 1, to: 2 }),
          change({ at: '2026-10-11', from: 2, to: 3 })
        ]
      )
    );
    expect(index.changes).toBe(2);
    expect(index.modelsChanged).toBe(1);
  });

  it('ignores changes to fields that are not the input price', () => {
    const index = priceIndex(
      snapshot({ a: model() }, [change({ field: 'output', from: 1, to: 9 })])
    );
    expect(index.changes).toBe(0);
    expect(index.rises).toEqual([]);
  });

  it('keeps only the largest moves when a limit is given', () => {
    const changes = Array.from({ length: 20 }, (_, i) =>
      change({ id: `m${i}`, from: 1, to: 1 + i })
    );
    const models = Object.fromEntries(changes.map((entry) => [entry.id, model()]));
    const index = priceIndex(snapshot(models, changes), { limit: 5 });
    expect(index.rises).toHaveLength(5);
    // The largest rise is the last one generated: 1 → 20.
    expect(index.rises[0].to).toBe(20);
  });

  it('finds the largest move by dollars, not by percent', () => {
    const index = priceIndex(
      snapshot(
        { a: model(), b: model() },
        [
          change({ id: 'a', from: 0.002, to: 0.09 }), // +4,400%, but 8.8 cents
          change({ id: 'b', from: 2, to: 4 }) // +100%, but $2
        ]
      )
    );
    expect(index.largestAbsolute?.id).toBe('b');
    expect(index.largestAbsolute?.delta).toBe(2);
  });

  it('reports the largest rise that has a percentage, not the free one', () => {
    const index = priceIndex(
      snapshot(
        { a: model(), b: model() },
        [
          change({ id: 'a', from: 0, to: 1 }), // started charging: no percentage
          change({ id: 'b', from: 1, to: 3 }) // +200%
        ]
      )
    );
    expect(index.largestPercentRise?.id).toBe('b');
    expect(index.largestPercentRise?.percent).toBe(200);
  });

  it('measures the span between the first reading and the last', () => {
    const index = priceIndex(
      snapshot({ a: model() }, []),
      {}
    );
    expect(index.spanDays).toBe(9);
  });

  it('drops a vendor prefix the name repeats', () => {
    const index = priceIndex(
      snapshot(
        { a: model({ name: 'DeepSeek: DeepSeek Flash Latest' }), b: model({ name: 'Z.AI: GLM 5.2' }) },
        [change({ id: 'a', from: 1, to: 2 }), change({ id: 'b', from: 1, to: 2 })]
      )
    );
    const names = index.rises.map((move) => move.name);
    expect(names).toContain('DeepSeek Flash Latest');
    expect(names).toContain('Z.AI: GLM 5.2');
  });

  it('falls back to the model id when the model has left the listing', () => {
    const index = priceIndex(snapshot({}, [change({ id: 'gone/model', from: 1, to: 2 })]));
    expect(index.rises[0].name).toBe('model');
  });
});
