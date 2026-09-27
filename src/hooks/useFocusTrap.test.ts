import { describe, it, expect } from 'vitest';
import { isTrapEligible, nextTrapTarget } from './useFocusTrap';

/**
 * The hook's DOM wiring is not covered here — a jsdom test could not run reliably in this
 * environment (the workspace path contains spaces, which broke vitest's worker spawn). These
 * tests cover the two decisions that actually carry logic: which elements are eligible, and
 * where Tab should move at a boundary. Both were sources of real bugs.
 */

describe('isTrapEligible', () => {
  const el = (attrs: Record<string, string> = {}) => ({
    hasAttribute: (name: string) => name in attrs,
    getAttribute: (name: string) => attrs[name] ?? null
  });

  it('accepts an ordinary element', () => {
    expect(isTrapEligible(el())).toBe(true);
  });

  it('rejects an element hidden via the hidden attribute', () => {
    expect(isTrapEligible(el({ hidden: '' }))).toBe(false);
  });

  it('rejects an element marked aria-hidden', () => {
    expect(isTrapEligible(el({ 'aria-hidden': 'true' }))).toBe(false);
  });

  it('accepts an element explicitly marked aria-hidden="false"', () => {
    expect(isTrapEligible(el({ 'aria-hidden': 'false' }))).toBe(true);
  });

  it('does not depend on offsetParent', () => {
    // Regression guard for the original bug: offsetParent is null inside a `position: fixed`
    // ancestor, which is exactly what .modal-backdrop is. An eligibility check that consulted
    // it matched nothing and left Tab dead inside the dialog. The interface here deliberately
    // does not expose offsetParent at all.
    const element = el();
    expect('offsetParent' in element).toBe(false);
    expect(isTrapEligible(element)).toBe(true);
  });
});

describe('nextTrapTarget', () => {
  const items = ['first', 'middle', 'last'];

  it('wraps forward from the last item to the first', () => {
    expect(nextTrapTarget(items, 'last', false)).toBe('first');
  });

  it('wraps backward from the first item to the last', () => {
    expect(nextTrapTarget(items, 'first', true)).toBe('last');
  });

  it('leaves focus alone in the middle of the list', () => {
    // Intervening here would swallow ordinary tabbing.
    expect(nextTrapTarget(items, 'middle', false)).toBeNull();
    expect(nextTrapTarget(items, 'middle', true)).toBeNull();
  });

  it('does not wrap the wrong way at a boundary', () => {
    // Shift+Tab on the last item, or Tab on the first, is normal movement.
    expect(nextTrapTarget(items, 'last', true)).toBeNull();
    expect(nextTrapTarget(items, 'first', false)).toBeNull();
  });

  it('returns null when there is nothing to focus', () => {
    expect(nextTrapTarget([], 'anything', false)).toBeNull();
  });

  it('handles a single item by keeping focus on it', () => {
    // With one control, both directions must wrap back to that same control.
    expect(nextTrapTarget(['only'], 'only', false)).toBe('only');
    expect(nextTrapTarget(['only'], 'only', true)).toBe('only');
  });

  it('returns null when the active element is outside the list', () => {
    expect(nextTrapTarget(items, 'elsewhere', false)).toBeNull();
    expect(nextTrapTarget(items, null, false)).toBeNull();
  });
});
