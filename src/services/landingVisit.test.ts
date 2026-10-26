// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import {
  LANDING_VISITED_KEY,
  hasVisitedLanding,
  isForcedIntro,
  isTimerHoldRequested,
  markLandingVisited,
  shouldSkipLanding
} from './landingVisit';

describe('landingVisit', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('treats a browser with no marker as a first visit', () => {
    expect(hasVisitedLanding()).toBe(false);
    expect(shouldSkipLanding('/', '')).toBe(false);
  });

  it('sends a returning visitor from the root straight to the dashboard', () => {
    markLandingVisited();

    expect(localStorage.getItem(LANDING_VISITED_KEY)).toBe('1');
    expect(hasVisitedLanding()).toBe(true);
    expect(shouldSkipLanding('/', '')).toBe(true);
    expect(shouldSkipLanding('/', '?utm_source=launch')).toBe(true);
  });

  it('never applies the shortcut to a model, legal or dashboard path', () => {
    markLandingVisited();

    for (const pathname of ['/app', '/models/claude-sonnet-4', '/methodology', '/compare/a-vs-b']) {
      expect(shouldSkipLanding(pathname, '')).toBe(false);
    }
  });

  it('lets ?intro=1 force the landing for a returning visitor', () => {
    markLandingVisited();

    expect(isForcedIntro('?intro=1')).toBe(true);
    expect(isForcedIntro('?intro')).toBe(true);
    expect(isForcedIntro('?utm_source=launch')).toBe(false);
    expect(shouldSkipLanding('/', '?intro=1')).toBe(false);
  });

  it('only holds the handoff when an audit explicitly asks with ?hold=1', () => {
    expect(isTimerHoldRequested('?intro=1&hold=1')).toBe(true);
    expect(isTimerHoldRequested('?hold=1')).toBe(true);
    expect(isTimerHoldRequested('?intro=1')).toBe(false);
    expect(isTimerHoldRequested('?intro=1&hold=0')).toBe(false);
  });

  it('keeps the pre-bundle guard in index.html in sync with this key', () => {
    expect(indexHtml).toContain(LANDING_VISITED_KEY);
    expect(indexHtml).toContain("has('intro')");
  });

  it('fails open when storage is unavailable', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('blocked', 'SecurityError');
      }
    });

    try {
      expect(hasVisitedLanding()).toBe(false);
      expect(() => markLandingVisited()).not.toThrow();
      expect(shouldSkipLanding('/', '')).toBe(false);
    } finally {
      if (original) Object.defineProperty(window, 'localStorage', original);
    }
  });
});
