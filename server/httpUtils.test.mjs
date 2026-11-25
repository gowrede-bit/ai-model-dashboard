import { describe, expect, it } from 'vitest';
import { canonicalPathname } from './httpUtils.mjs';

describe('canonicalPathname', () => {
  it('removes the trailing slash from indexable pages', () => {
    expect(canonicalPathname('/models/gpt-5/')).toBe('/models/gpt-5');
    expect(canonicalPathname('/compare/gpt-5-vs-claude-sonnet-5-5/')).toBe(
      '/compare/gpt-5-vs-claude-sonnet-5-5'
    );
    expect(canonicalPathname('/privacy/')).toBe('/privacy');
    expect(canonicalPathname('/models/gpt-5///')).toBe('/models/gpt-5');
  });

  it('leaves the root and already-canonical paths alone', () => {
    expect(canonicalPathname('/')).toBeNull();
    expect(canonicalPathname('/models/gpt-5')).toBeNull();
    expect(canonicalPathname('/privacy')).toBeNull();
  });

  it('does not rewrite API or asset prefixes', () => {
    for (const pathname of [
      '/api/',
      '/api/telemetry/',
      '/auth-api/',
      '/assistant-api/',
      '/community-api/',
      '/proxy/',
      '/v1/',
      '/assets/'
    ]) {
      expect(canonicalPathname(pathname), pathname).toBeNull();
    }
  });

  it('ignores non-strings', () => {
    expect(canonicalPathname(undefined)).toBeNull();
    expect(canonicalPathname(null)).toBeNull();
  });
});
