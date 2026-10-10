import { describe, it, expect } from 'vitest';

import {
  buildViewQuery,
  isTabKey,
  readViewFromUrl,
  resolveDeepLinkFamily,
  DEFAULT_TAB,
  TAB_KEYS
} from './deepLink';
import { groupModelsIntoFamilies } from './modelIdentity';
import { MODELS_DATA } from '../data/modelsData';

/**
 * A shared link is the whole point of these functions, so the tests are mostly about what a link
 * does when it is *wrong* — stale, hand-edited, or truncated. None of those should be able to
 * break the page; all of them should land on the default view.
 */

describe('readViewFromUrl', () => {
  it('reads a tab and a model', () => {
    expect(readViewFromUrl('?tab=fallbacks&model=claude-3-5-sonnet')).toEqual({
      tab: 'fallbacks',
      model: 'claude-3-5-sonnet'
    });
  });

  it('returns nulls for an empty search', () => {
    expect(readViewFromUrl('')).toEqual({ tab: null, model: null });
  });

  it('works with or without the leading question mark', () => {
    // `URLSearchParams` accepts both, and a hand-written link may have either.
    expect(readViewFromUrl('tab=quota').tab).toBe('quota');
    expect(readViewFromUrl('?tab=quota').tab).toBe('quota');
  });

  it('ignores an unknown tab rather than failing', () => {
    // A renamed or misspelled section must degrade to the default view, not an error page.
    expect(readViewFromUrl('?tab=settings').tab).toBeNull();
    expect(readViewFromUrl('?tab=').tab).toBeNull();
  });

  it('ignores an empty or whitespace-only model', () => {
    // `?model=` with no value would otherwise resolve to nothing and, worse, be written back.
    expect(readViewFromUrl('?model=').model).toBeNull();
    expect(readViewFromUrl('?model=%20%20').model).toBeNull();
  });

  it('trims a model id', () => {
    expect(readViewFromUrl('?model=%20claude-3-5-sonnet%20').model).toBe('claude-3-5-sonnet');
  });

  it('ignores unrelated parameters', () => {
    expect(readViewFromUrl('?utm_source=twitter&tab=playground&ref=hn')).toEqual({
      tab: 'playground',
      model: null
    });
  });
});

describe('isTabKey', () => {
  it('accepts exactly the four tabs', () => {
    for (const tab of TAB_KEYS) expect(isTabKey(tab)).toBe(true);
    expect(isTabKey('catalogue')).toBe(false);
    expect(isTabKey(null)).toBe(false);
  });
});

describe('resolveDeepLinkFamily', () => {
  const families = groupModelsIntoFamilies(MODELS_DATA);

  it('resolves a grouping key', () => {
    // The key is opaque, so it is the less likely of the two to be typed by hand — but it is what
    // the app itself knows a model by, and a link copied out of the app should keep working.
    expect(resolveDeepLinkFamily('llama3370b', families)?.key).toBe('llama3370b');
  });

  it('resolves any listing id in the family', () => {
    // The readable form, and the one a person would write: a real catalogue id.
    const byListing = resolveDeepLinkFamily('llama-3.3-70b-nim', families);
    expect(byListing?.key).toBe('llama3370b');
    // Two different ids, one model — which is the whole point of the grouping.
    expect(resolveDeepLinkFamily('groq-llama-3.3-70b', families)?.key).toBe(byListing?.key);
  });

  it('returns null for an unknown value instead of guessing', () => {
    expect(resolveDeepLinkFamily('not-a-model', families)).toBeNull();
    expect(resolveDeepLinkFamily('', families)).toBeNull();
  });

  it('does not resolve a model that only differs by version or size', () => {
    // Guards against a fuzzy match: `llama-3.1-405b-nim` is a different model from `llama3370b`
    // and a link naming it must not silently open the wrong one.
    const other = resolveDeepLinkFamily('llama-3.1-405b-nim', families);
    expect(other?.key).not.toBe('llama3370b');
  });
});

describe('buildViewQuery', () => {
  it('omits the default tab so a plain visit stays at a clean root', () => {
    expect(buildViewQuery({ tab: DEFAULT_TAB, model: null })).toBe('');
  });

  it('writes a non-default tab', () => {
    expect(buildViewQuery({ tab: 'quota', model: null })).toBe('tab=quota');
  });

  it('writes the model alongside the tab', () => {
    expect(buildViewQuery({ tab: 'fallbacks', model: 'claude-3-5-sonnet' })).toBe(
      'tab=fallbacks&model=claude-3-5-sonnet'
    );
  });

  it('omits an empty model rather than writing a bare parameter', () => {
    expect(buildViewQuery({ tab: 'fallbacks', model: null })).toBe('tab=fallbacks');
    expect(buildViewQuery({ tab: 'fallbacks', model: '' })).toBe('tab=fallbacks');
  });

  it('round-trips through readViewFromUrl', () => {
    // The property that matters for a shareable link: what the app writes is what it can read.
    for (const tab of TAB_KEYS) {
      const query = buildViewQuery({ tab, model: 'claude-3-5-sonnet' });
      const parsed = readViewFromUrl(query);
      expect(parsed.tab ?? DEFAULT_TAB, `${tab} should round-trip`).toBe(tab);
      expect(parsed.model).toBe('claude-3-5-sonnet');
    }
  });
});
