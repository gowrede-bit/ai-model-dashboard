import { describe, it, expect } from 'vitest';

import {
  buildViewQuery,
  isTabKey,
  readViewFromUrl,
  readViewFromLocation,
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
      model: 'claude-3-5-sonnet',
      compare: []
    });
  });

  it('returns nulls for an empty search', () => {
    expect(readViewFromUrl('')).toEqual({ tab: null, model: null, compare: [] });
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
      model: null,
      compare: []
    });
  });
});

describe('compare links', () => {
  it('reads the list, in order', () => {
    expect(readViewFromUrl('?compare=a,b,c')).toEqual({
      tab: 'compare',
      model: null,
      compare: ['a', 'b', 'c']
    });
  });

  it('lands on the compare tab without an explicit ?tab=', () => {
    // The one parameter whose presence names its own view — a shared comparison that opened on
    // the grid would make the reader hunt for the tab the link was about.
    expect(readViewFromUrl('?compare=a,b').tab).toBe('compare');
  });

  it('lets an explicit tab win', () => {
    expect(readViewFromUrl('?tab=catalog&compare=a,b')).toEqual({
      tab: 'catalog',
      model: null,
      compare: ['a', 'b']
    });
  });

  it('drops empties, dedupes, and trims', () => {
    expect(readViewFromUrl('?compare=%20a%20,,b,a,').compare).toEqual(['a', 'b']);
  });

  it('truncates rather than rejecting a link past the cap', () => {
    // A link naming six models should compare four of them, not none.
    expect(readViewFromUrl('?compare=a,b,c,d,e,f').compare).toEqual(['a', 'b', 'c', 'd']);
  });

  it('treats an empty compare as no compare', () => {
    expect(readViewFromUrl('?compare=')).toEqual({ tab: null, model: null, compare: [] });
    expect(readViewFromUrl('?tab=quota&compare=').tab).toBe('quota');
  });
});

describe('isTabKey', () => {
  it('accepts exactly the tabs in TAB_KEYS', () => {
    for (const tab of TAB_KEYS) expect(isTabKey(tab)).toBe(true);
    expect(isTabKey('catalogue')).toBe(false);
    expect(isTabKey('compare')).toBe(true);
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

  it('writes the compare list on the compare tab', () => {
    expect(buildViewQuery({ tab: 'compare', model: null, compare: ['a', 'b'] })).toBe(
      'tab=compare&compare=a%2Cb'
    );
  });

  it('writes nothing about compare on any other tab', () => {
    // A selection that outlived the tab would be a stale fact in the URL.
    expect(buildViewQuery({ tab: 'catalog', model: 'a', compare: ['a', 'b'] })).toBe('model=a');
  });

  it('omits an empty compare list', () => {
    expect(buildViewQuery({ tab: 'compare', model: null, compare: [] })).toBe('tab=compare');
    expect(buildViewQuery({ tab: 'compare', model: null })).toBe('tab=compare');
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

  it('round-trips a compare selection', () => {
    const query = buildViewQuery({ tab: 'compare', model: null, compare: ['a', 'b'] });
    expect(readViewFromUrl(query)).toEqual({ tab: 'compare', model: null, compare: ['a', 'b'] });
  });
});

describe('readViewFromLocation', () => {
  const known = new Set(['claude-3-5-sonnet', 'gpt-4o', 'llama-3.3-70b-nim']);

  it('prefers a path-based model page over search params', () => {
    const view = readViewFromLocation('?tab=compare&model=gpt-4o', '/models/claude-3-5-sonnet/', known);
    expect(view).toEqual({ tab: 'catalog', model: 'claude-3-5-sonnet', compare: [] });
  });

  it('prefers a path-based compare page over search params', () => {
    const view = readViewFromLocation('?tab=catalog', '/compare/claude-3-5-sonnet-vs-gpt-4o/', known);
    expect(view).toEqual({ tab: 'compare', model: null, compare: ['claude-3-5-sonnet', 'gpt-4o'] });
  });

  it('falls back to search params when the path names nothing', () => {
    const view = readViewFromLocation('?tab=quota', '/about/', known);
    expect(view).toEqual({ tab: 'quota', model: null, compare: [] });
  });

  it('falls back when the model id is not in the catalogue', () => {
    const view = readViewFromLocation('', '/models/not-a-model/', known);
    expect(view).toEqual({ tab: null, model: null, compare: [] });
  });

  it('accepts a path without a trailing slash', () => {
    const view = readViewFromLocation('', '/models/gpt-4o', known);
    expect(view).toEqual({ tab: 'catalog', model: 'gpt-4o', compare: [] });
  });

  it('ignores a malformed compare slug that does not resolve both ids', () => {
    const view = readViewFromLocation('', '/compare/claude-3-5-sonnet-vs-unknown/', known);
    expect(view).toEqual({ tab: null, model: null, compare: [] });
  });

  it('resolves an id containing -vs- by trying every split point', () => {
    // Hypothetical: an id literally named 'a-vs-b' and a real id 'c'. The first split
    // ('a' vs 'b-vs-c') fails; the second ('a-vs-b' vs 'c') succeeds.
    const ids = new Set(['a-vs-b', 'c']);
    const view = readViewFromLocation('', '/compare/a-vs-b-vs-c/', ids);
    expect(view).toEqual({ tab: 'compare', model: null, compare: ['a-vs-b', 'c'] });
  });
});
