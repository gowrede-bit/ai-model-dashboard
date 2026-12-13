import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LandingPage } from './LandingPage';
import { MODELS_DATA } from '../data/modelsData';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import { catalogueFreshness } from '../services/catalogueFreshness';

/**
 * The landing page has a different contract from the app: it must explain the product to a
 * stranger, not expose every measurement surface. These assertions are deliberately about the
 * things a rewrite could silently drop — the one headline, the three routes in, and the trust
 * claims that keep the positioning honest.
 */
describe('LandingPage', () => {
  const html = renderToString(<LandingPage />);
  const visible = html.replace(/<!-- -->/g, '');

  const familyCount = groupModelsIntoFamilies(MODELS_DATA).length;
  const gatewayCount = new Set(MODELS_DATA.map((model) => model.providerId)).size;

  it('renders exactly one headline with the positioning sentence', () => {
    expect(html.match(/<h1\b/g)?.length ?? 0).toBe(1);
    expect(visible).toContain('Your models.');
    expect(visible).toContain('Your keys.');
    expect(visible).toContain('Real numbers.');
  });

  it('offers the three routes into the product', () => {
    expect(visible).toContain('Measure a model');
    expect(visible).toContain('See live status');
    expect(visible).toContain('Explore the catalogue');

    expect(html).toContain('href="/app?tab=playground"');
    expect(html).toContain('href="#live-status"');
    expect(html).toContain('href="/app"');
  });

  it('states the provenance promise in plain language', () => {
    expect(visible).toContain('Measured or explicitly unknown');
    expect(visible).toContain('Your keys stay yours');
    expect(visible).toContain('Every figure carries its source');
    expect(visible).toContain('Retired models are never recommended');
  });

  it('explains the three steps without pretending a measurement exists yet', () => {
    for (const step of ['Add your key', 'Measure what answers', 'Route around failure']) {
      expect(visible).toContain(step);
    }
    // The live strip is server-rendered in its queued state, not with invented numbers.
    expect(visible).toContain('queued');
  });

  it('shows the real catalog scope rather than a hand-written number', () => {
    expect(visible).toContain(`${gatewayCount}`);
    expect(visible).toContain(`${familyCount}`);
    expect(visible).toContain('provider gateways in the curated catalogue');
    expect(visible).toContain('model families with lifecycle status');
  });

  it('puts the scale and the newest check date above the fold', () => {
    const newestCheck = catalogueFreshness(MODELS_DATA).newestChecked;
    expect(newestCheck).not.toBeNull();

    const proof = html.slice(html.indexOf('mp-landing__proof'), html.indexOf('mp-landing__visual'));
    expect(proof).toContain(`${gatewayCount}`);
    expect(proof).toContain(`${familyCount}`);
    expect(proof).toContain('config formats');
    expect(proof).toContain(newestCheck);
    expect(proof).toContain('newest catalogue check');
  });

  it('shows a real, labelled failover config without calling it a recommendation', () => {
    expect(visible).toContain('The outage answer is a config you can paste.');
    expect(visible).toContain('Worked example');
    expect(visible).toContain('Gemini 3.8 Flash');
    expect(visible).toContain('DeepSeek Flash');
    expect(visible).toContain('Claude Haiku 5.5');
    expect(visible).toContain('illustration rather than a recommendation');

    // The snippet is rendered by the same generator the app copies from, so the model and the
    // failover list are the catalogue's ids, not display labels. Decode the entities React puts
    // in a text node before matching the JSON.
    const text = visible.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
    expect(text).toContain('"model": "gemini-3.8-flash"');
    expect(text).toContain('"fallbacks": ["deepseek-flash", "claude-haiku-5-5"]');
    expect(html).toContain('href="/app?tab=fallbacks"');
  });

  it('does not carry the dashboard\'s example incident onto the landing', () => {
    expect(visible).not.toContain('EXAMPLE INCIDENT');
    expect(visible).not.toContain('ACTIVE PROVIDER INCIDENT');
  });

  it('shows the first-visit countdown with a pause control and an immediate exit', () => {
    expect(visible).toContain('First visit');
    expect(visible).toContain('dashboard opens in');
    expect(visible).toContain('Pause');
    expect(visible).toContain('Open now');
    expect(html).toContain('aria-label="Automatic dashboard handoff"');
    expect(html).toContain('href="/app"');
  });

  it('calls the live panel a probe, not a sample', () => {
    // "Sample" is reserved for the sealed, not-live measurement preview in the dashboard. The
    // landing panel is the opposite: a real probe from this browser.
    expect(visible).toContain('Live probe');
    expect(visible).toContain('A live probe');
    expect(visible).not.toContain('Live sample');
    expect(visible).not.toContain('A live sample');
  });

  it('keeps the AI Model Pulse community decision visible and honest', () => {
    expect(visible).toContain('Help AI Model Pulse choose what to publish next');
    expect(visible).toContain('It never proves a fact, price, security property');
  });
});
