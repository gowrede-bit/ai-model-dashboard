import { describe, it, expect } from 'vitest';
import {
  canonicalPair,
  comparePagePath,
  modelPagePath,
  readPathView
} from './pageSlugs';
import { MODELS_DATA } from '../data/modelsData';

/**
 * These paths are the crawlable surface, so the tests are mostly about what a *wrong* path
 * does: a stale id, a truncated slug, a pair whose model was removed. None of those may render
 * a half-empty page — they degrade to null and the app shows its normal view.
 */

const KNOWN = new Set(['claude-3-5-sonnet', 'gpt-5', 'a-vs-b-model', 'llama-3.3-70b-nim']);

describe('modelPagePath / comparePagePath', () => {
  it('builds the two page shapes without a trailing slash', () => {
    // One canonical spelling per page. `/models/gpt-5/` is a redirect, not a second URL.
    expect(modelPagePath('gpt-5')).toBe('/models/gpt-5');
    expect(comparePagePath('gpt-5', 'claude-3-5-sonnet')).toBe(
      '/compare/gpt-5-vs-claude-3-5-sonnet'
    );
  });

  it('canonicalises a pair by id order', () => {
    // One page per pair: the two orderings must not become two competing pages.
    expect(canonicalPair('gpt-5', 'claude-3-5-sonnet')).toEqual(['claude-3-5-sonnet', 'gpt-5']);
    expect(canonicalPair('claude-3-5-sonnet', 'gpt-5')).toEqual(['claude-3-5-sonnet', 'gpt-5']);
  });
});

describe('readPathView', () => {
  it('reads a model page, with or without the trailing slash', () => {
    expect(readPathView('/models/gpt-5/', KNOWN)).toEqual({ kind: 'model', id: 'gpt-5' });
    expect(readPathView('/models/gpt-5', KNOWN)).toEqual({ kind: 'model', id: 'gpt-5' });
  });

  it('reads a comparison page', () => {
    expect(readPathView('/compare/gpt-5-vs-claude-3-5-sonnet/', KNOWN)).toEqual({
      kind: 'compare',
      ids: ['gpt-5', 'claude-3-5-sonnet']
    });
  });

  it('returns null for an id the catalogue does not hold', () => {
    // A removed model's page must not render an empty shell that looks broken.
    expect(readPathView('/models/retired-model/', KNOWN)).toBeNull();
    expect(readPathView('/compare/retired-vs-gpt-5/', KNOWN)).toBeNull();
  });

  it('returns null for anything that is not a page shape', () => {
    for (const path of ['/', '/models/', '/models/gpt-5/extra/', '/compare/', '/about', '', '/model/gpt-5/']) {
      expect(readPathView(path, KNOWN), path).toBeNull();
    }
  });

  it('does not resolve a pair where only one side exists', () => {
    expect(readPathView('/compare/gpt-5-vs-nothing/', KNOWN)).toBeNull();
  });

  it('tries every separator when an id contains one', () => {
    // `a-vs-b-model` contains the separator. The resolver must not cut it in the middle: only
    // the split that leaves two real ids is accepted.
    expect(readPathView('/compare/a-vs-b-model-vs-gpt-5/', KNOWN)).toEqual({
      kind: 'compare',
      ids: ['a-vs-b-model', 'gpt-5']
    });
  });

  it('decodes percent-encoded ids', () => {
    const encoded = new Set(['weird id']);
    expect(readPathView('/models/weird%20id/', encoded)).toEqual({ kind: 'model', id: 'weird id' });
  });

  it('returns null rather than throwing on malformed encoding', () => {
    expect(readPathView('/models/%E0%A4%A/', KNOWN)).toBeNull();
  });
});

describe('the real catalogue', () => {
  const ids = new Set(MODELS_DATA.map((model) => model.id));

  it('every curated id is URL-safe, so a slug needs no escaping', () => {
    for (const id of ids) {
      expect(encodeURIComponent(id), id).toBe(id);
      expect(id).not.toContain('-vs-');
    }
  });

  it('round-trips every curated model through its page path', () => {
    for (const model of MODELS_DATA) {
      expect(readPathView(modelPagePath(model.id), ids), model.id).toEqual({
        kind: 'model',
        id: model.id
      });
    }
  });

  it('round-trips a pair through its canonical path', () => {
    const [a, b] = canonicalPair(MODELS_DATA[0].id, MODELS_DATA[1].id);
    expect(readPathView(comparePagePath(a, b), ids)).toEqual({ kind: 'compare', ids: [a, b] });
  });
});
