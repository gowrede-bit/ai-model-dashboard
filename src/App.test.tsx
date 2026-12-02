import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { MODELS_DATA } from './data/modelsData';
import { groupModelsIntoFamilies } from './services/modelIdentity';
import { CATALOG_TOP_N } from './components/ModelCatalog';
import { LIFECYCLE_RANK } from './services/modelLifecycle';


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
  // The grid hides retired rows until "Show retired" is on, so its opening scope is the current
  // catalogue. The grouping assertions below still use the full family list.
  const currentFamilies = families.filter((family) => family.lifecycle !== 'retired');

  it('renders the shell and every tab', () => {
    expect(html).toContain('AI Model Pulse');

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
  // The grid's first sort key is lifecycle, then health and RTT. No seed model is down and no
  // gateway has been probed in server rendering, so lifecycle rank plus stable original order is
  // the same opening subset the component produces.
  const orderedFamilies = [...currentFamilies].sort(
    (a, b) => LIFECYCLE_RANK[a.lifecycle] - LIFECYCLE_RANK[b.lifecycle]
  );
  const topN = Math.min(CATALOG_TOP_N, orderedFamilies.length);
  const topFamilies = orderedFamilies.slice(0, topN);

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
    if (currentFamilies.length > CATALOG_TOP_N) {
      expect(visible).toContain(`Show all ${currentFamilies.length} models`);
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

  it('does not render a hand-written example incident as if it were live', () => {
    // Effects do not run under server rendering, so no live feed has answered. The seed incident
    // must not fill that silence: an example belongs in the sample preview, not in the alert slot.
    expect(html).not.toContain('EXAMPLE INCIDENT');
    expect(html).not.toContain('ACTIVE PROVIDER INCIDENT');
  });

  it('states the product and offers a clearly labelled sample on the empty first screen', () => {
    expect(visible).toContain('Measure real latency and cost across AI providers.');
    expect(visible).toContain('See a complete measurement');
    expect(visible).toContain('Illustrative numbers, clearly labelled');
  });

  it('hides retired rows by default and offers a way to reveal them', () => {
    expect(visible).toContain('Show retired');
    // The first screen is a list of things a reader can call. A retired model belongs behind the
    // toggle and on its own history page, not at the top of the default sort.
    expect(visible).not.toContain('Claude 3.5 Sonnet');
    expect(visible).toContain('Unverified');
  });

  it('keeps gateway telemetry out of the per-model cards', () => {
    // The sweep targets one endpoint per provider, so its round trip is a provider fact. Repeating
    // it on every card made dozens of listings look like they shared a fabricated measurement;
    // the provider header and gateway strip own it now.
    expect(html).not.toContain('Provider gateway round trip');
    expect(html).not.toContain('Gateway RTT');
    expect(html).not.toContain('Gateway latency');
    expect(html).not.toContain('awaiting probe');
    // The provider status itself remains, so the card still says whether that gateway answered.
    expect(visible).toContain('provider gateway');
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
