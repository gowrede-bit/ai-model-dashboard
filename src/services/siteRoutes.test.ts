import { describe, it, expect } from 'vitest';
import { APP_PATH, LANDING_PATH, appPath, isLandingPath } from './siteRoutes';

describe('siteRoutes', () => {
  it('sends the root to the landing page', () => {
    expect(isLandingPath('/')).toBe(true);
    // `currentPathname()` returns '' during server rendering.
    expect(isLandingPath('')).toBe(true);
    expect(LANDING_PATH).toBe('/');
  });

  it('sends every other path to the app', () => {
    expect(isLandingPath('/app')).toBe(false);
    expect(isLandingPath('/models/gpt-4o')).toBe(false);
    expect(isLandingPath('/compare/gpt-4o-vs-claude-sonnet-5-5')).toBe(false);
    expect(isLandingPath('/privacy')).toBe(false);
    expect(isLandingPath('/app/')).toBe(false);
  });

  it('builds dashboard links with an encoded tab', () => {
    expect(appPath()).toBe(APP_PATH);
    expect(appPath('compare')).toBe('/app?tab=compare');
    expect(appPath('a b')).toBe('/app?tab=a%20b');
  });
});
