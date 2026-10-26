// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';

/**
 * The legal route gate.
 *
 * The trust pages are written twice from one module — a static document by the prerender
 * script, this component by the app — and `readLegalPage` decides which one a browser at
 * `/privacy` sees. These tests prove the app half actually routes: a trust URL renders
 * the page rather than the dashboard, and an unknown URL falls back to the dashboard
 * rather than to a broken empty page.
 *
 * `renderToString` runs the state initialisers (which is where the pathname is read) but
 * not the effects, so this exercises the gate without the sweep, the probes or the boot.
 */
describe('App legal routing', () => {
  it('renders the privacy page at /privacy instead of the dashboard', () => {
    window.history.pushState({}, '', '/privacy');
    const html = renderToString(<App />);
    expect(html).toContain('What this site stores, what it measures');
    expect(html).not.toContain('class="mp-shell');
  });

  it('renders the methodology page at /methodology instead of the dashboard', () => {
    window.history.pushState({}, '', '/methodology');
    const html = renderToString(<App />);
    expect(html).toContain('What this site measures, what it records');
    expect(html).not.toContain('class="mp-shell');
  });

  it('falls back to the dashboard for a path that names no page', () => {
    window.history.pushState({}, '', '/definitely-not-a-page');
    const html = renderToString(<App />);
    expect(html).toContain('class="mp-shell');
  });

  it('renders the dashboard at the root', () => {
    window.history.pushState({}, '', '/');
    const html = renderToString(<App />);
    expect(html).toContain('class="mp-shell');
  });
});
