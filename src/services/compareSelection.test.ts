import { describe, it, expect } from 'vitest';

import {
  MAX_COMPARE_MODELS,
  canAddCompareModel,
  formatCompareIds,
  parseCompareIds,
  resolveCompareModels,
  withCompareModel,
  withoutCompareModel
} from './compareSelection';
import { makeModel, makeRegistryModel } from '../test/makeModel';

/**
 * The selection rules are where the compare tab's one visible limit lives, so they are tested
 * directly rather than through the UI. `parseCompareIds` is also the URL's grammar — a stale or
 * hand-edited link must degrade to a usable comparison, never to a broken one.
 */

describe('parseCompareIds', () => {
  it('reads a comma list in order', () => {
    expect(parseCompareIds('a,b,c')).toEqual(['a', 'b', 'c']);
  });

  it('returns nothing for null, undefined and empty', () => {
    expect(parseCompareIds(null)).toEqual([]);
    expect(parseCompareIds(undefined)).toEqual([]);
    expect(parseCompareIds('')).toEqual([]);
  });

  it('trims whitespace and drops empties', () => {
    expect(parseCompareIds(' a , , b ,')).toEqual(['a', 'b']);
  });

  it('dedupes, keeping first position', () => {
    // Order is the reader's: the leftmost column is the one they added first, so a repeated id
    // must not move its own column or anything after it.
    expect(parseCompareIds('b,a,b,c,a')).toEqual(['b', 'a', 'c']);
  });

  it('truncates at the cap instead of rejecting the whole list', () => {
    expect(parseCompareIds(['a', 'b', 'c', 'd', 'e', 'f'].join(','))).toEqual([
      'a',
      'b',
      'c',
      'd'
    ]);
    expect(MAX_COMPARE_MODELS).toBe(4);
  });
});

describe('formatCompareIds', () => {
  it('is the inverse of the parse', () => {
    expect(formatCompareIds(['a', 'b'])).toBe('a,b');
    expect(parseCompareIds(formatCompareIds(['a', 'b', 'c']))).toEqual(['a', 'b', 'c']);
  });

  it('re-applies the cap and dedupe on the way out', () => {
    // The URL is written from state the UI already bounds, but a second write path — a future
    // action, a restored session — must not be able to overshoot the table.
    expect(formatCompareIds(['a', 'a', 'b', 'c', 'd', 'e'])).toBe('a,b,c,d');
  });
});

describe('resolveCompareModels', () => {
  const models = [makeModel({ id: 'a' }), makeModel({ id: 'b' }), makeRegistryModel()];

  it('resolves ids in selection order', () => {
    expect(resolveCompareModels(['b', 'a'], models).map((m) => m.id)).toEqual(['b', 'a']);
  });

  it('drops an unknown id silently rather than rendering an empty column', () => {
    expect(resolveCompareModels(['a', 'not-real', 'b'], models).map((m) => m.id)).toEqual([
      'a',
      'b'
    ]);
  });

  it('resolves gateway listings by their own id', () => {
    // A registry id is namespaced and long; it is still the id the picker put in the URL.
    expect(resolveCompareModels([models[2].id], models).map((m) => m.id)).toEqual([models[2].id]);
  });

  it('does not invent a family or publisher match', () => {
    // Family keys are deliberately not accepted: two gateways of one model differ in price and
    // measured speed, and guessing which one a link meant would pick a winner for the reader.
    expect(resolveCompareModels(['test-model', 'or-openai__gpt-4o-mini'], models)).toHaveLength(1);
  });

  it('dedupes the resolved result even if the input was not', () => {
    expect(resolveCompareModels(['a', 'a'], models).map((m) => m.id)).toEqual(['a']);
  });

  it('stops at the cap whatever produced the input', () => {
    // The last function before the table. A link is capped at parse time and the picker at add
    // time, but a selection that arrives here overshooting — a restored session, a future
    // action — must still not widen the table.
    const many = ['a', 'b', 'c', 'd', 'e'].map((id) => makeModel({ id }));
    expect(resolveCompareModels(many.map((m) => m.id), many).map((m) => m.id)).toEqual([
      'a',
      'b',
      'c',
      'd'
    ]);
  });
});

describe('withCompareModel / withoutCompareModel / canAddCompareModel', () => {
  it('adds a new id', () => {
    expect(withCompareModel(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('refuses a duplicate', () => {
    expect(withCompareModel(['a', 'b'], 'a')).toEqual(['a', 'b']);
  });

  it('refuses past the cap, even if the guard was skipped', () => {
    const full = ['a', 'b', 'c', 'd'];
    expect(withCompareModel(full, 'e')).toEqual(full);
    expect(canAddCompareModel(full)).toBe(false);
    expect(canAddCompareModel(['a'])).toBe(true);
  });

  it('removes an id, and is a no-op when absent', () => {
    expect(withoutCompareModel(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
    expect(withoutCompareModel(['a', 'b'], 'zzz')).toEqual(['a', 'b']);
  });
});
