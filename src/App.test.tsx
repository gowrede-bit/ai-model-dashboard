import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { MODELS_DATA } from './data/modelsData';
import { groupModelsIntoFamilies } from './services/modelIdentity';
import { CATALOG_TOP_N } from './components/ModelCatalog';


/** React escapes these five characters in text and attribute output. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Render smoke test.
 *
 * Renders the real component tree against the real seed data using `react-dom/server`, which
 * needs no DOM. Effects do not run here, so this does not exercise probing, but it does prove
 * the whole tree renders without throwing, that the catalogue reaches the page, and that the
 * retracted claims stay retracted.
 */
describe('App render', () => {
  const html = renderToString(<App />);

  /**
   * The same markup with React's text-node separators removed.
   *
   * Server rendering splits an interpolated phrase into separate text nodes and emits
   * `<!-- -->` between them, so `Show all {n} models` lands in the output as
   * `Show all <!-- -->26<!-- --> models` and a plain `toContain` on the phrase can never match.
   * Matching against this instead is what makes phrase assertions reliable.
   */
  const visible = html.replace(/<!-- -->/g, '');

  /**
   * The catalogue, as the page renders it: one card per **model**, not per provider listing.
   *
   * Derived with the same function the app uses rather than asserted against a hand-written
   * number, so a change to the grouping rule moves the expectation with it instead of failing
   * here for the wrong reason.
   */
  const families = groupModelsIntoFamilies(MODELS_DATA);

  it('renders the shell and every tab', () => {
    expect(html).toContain('ModelPulse AI');

    // The bar shows the short form. Asserted as rendered text, not as markup, so a label that
    // silently stops reaching the page fails here rather than passing off its tooltip.
    for (const label of ['Catalog', 'Fallbacks', 'Playground', 'Quota', 'Changelog']) {
      expect(html, label).toContain(`>${label}</span>`);
    }

    // Shortening the bar must not lose the descriptive name: each tab still spells it out in
    // its tooltip, so the full labels remain reachable.
    for (const full of [
      'Model Catalog',
      'Fallback Router',
      'Multi-Model Playground',
      'Free Quota calculator'
    ]) {
      expect(html, full).toContain(`title="${full}"`);
    }
  });

  /**
   * The grid opens scoped to a ranked subset, so only `CATALOG_TOP_N` names reach the page — and
   * the constant is imported rather than restated, so moving the scope moves the expectation with
   * it instead of failing here for the wrong reason.
   */
  const topN = Math.min(CATALOG_TOP_N, families.length);
  const topFamilies = families.slice(0, topN);

  it('renders a card per model in the ranked subset, not one per provider listing', () => {
    // A model that silently fails to reach the page is invisible in a type check. Names are
    // compared in escaped form because React entity-encodes characters such as `&`.
    for (const family of topFamilies) {
      expect(html, family.key).toContain(escapeHtml(family.name));
    }
    // And the grouping is doing real work: Llama 3.3 70B and DeepSeek-R1 are each offered by more
    // than one provider, so there are strictly fewer cards than listings.
    expect(families.length).toBeLessThan(MODELS_DATA.length);
  });

  it('scopes the grid to a ranked subset but never hides how many models exist', () => {
    // Scoping the opening view is only honest if the reader can still see the real size of the
    // catalogue, so the expand control has to name the full count — not "more", not nothing.
    if (families.length > CATALOG_TOP_N) {
      expect(visible).toContain(`Show all ${families.length} models`);
      expect(visible).toContain(`Top ${CATALOG_TOP_N} of`);
    }
  });

  it('does not render the retracted telemetry claims', () => {
    // Regression guard for the honesty fixes: the cadence was never 60 FPS, and nothing in the
    // app measures uptime.
    expect(html).not.toContain('60 FPS');
    expect(html).not.toContain('Uptime Health');
    expect(html).not.toContain('Live API Data Verified');
  });

  it('labels the hand-written example incident as not live', () => {
    // Effects do not run under server rendering, so the seed incident is what is on screen.
    expect(html).toContain('EXAMPLE INCIDENT');
    expect(html).not.toContain('ACTIVE PROVIDER INCIDENT');
  });

  it('renders a sparkline placeholder on every unprobed model card', () => {
    // The catalogue ships with empty rttHistory, so each card must draw the explicit empty state
    // rather than a fabricated line or nothing at all. One placeholder per **card**, which is one
    // per model — not one per catalogue listing.
    const placeholders = html.match(/awaiting probe/g) ?? [];
    expect(placeholders.length).toBe(topFamilies.length);
    expect(html).toContain('Provider gateway round trip: no samples yet');
  });

  it('labels gateway RTT rather than claiming a per-model measurement', () => {
    expect(html).toContain('Gateway latency');
  });

  it('renders an em dash, not a number, for metrics that were never measured', () => {
    // Every seed model ships unprobed, so no throughput figure can legitimately appear.
    expect(html).toContain('—');
    expect(html).not.toMatch(/\d+\s*t\/s/);
  });

  it('reports the operational share as unknown before any status is observed', () => {
    expect(html).toContain('Operational (observed)');
  });
});
