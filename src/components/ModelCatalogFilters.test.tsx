import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel } from '../test/makeModel';

/**
 * The rail and the grid read the SAME filter state.
 *
 * The reported bug: clicking a filter in the side rail highlighted it in the rail but the grid
 * went on showing all 154 models. The cause was ownership, not wiring — `App` renders the
 * catalogue as two sibling `<ModelCatalog>` instances (`variant="rail"` in the `<aside>`,
 * `variant="main"` in the `<main>`), and each instance owned its own `useState` and created its
 * own context provider. A provider is only shared when it sits above *both* consumers, so each
 * surface read a private copy and neither could influence the other.
 *
 * The fix moved ownership into `CatalogFiltersProvider`, which `App` wraps around both.
 *
 * Scope note, so this file is not trusted for more than it proves: these render through
 * `react-dom/server`, which never runs handlers, so they pin the *structure* — one provider
 * above both surfaces, both surfaces honouring its values — and NOT that a click propagates.
 * `ModelCatalogFilterInteraction.test.tsx` is the guard for the click path itself.
 */

const noop = () => {};

/** React SSR splits adjacent text nodes with `<!-- -->`; join them before matching. */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

/** Labels of the rail chips currently rendered as pressed. */
const pressedFilterLabels = (html: string): string[] =>
  [...html.matchAll(/aria-pressed="true"><span class="mp-filter__label">([^<]*)<\/span>/g)].map(
    (m) => m[1]
  );

interface RenderPairOptions {
  selectedCategory?: string;
  selectedProvider?: string;
  searchQuery?: string;
}

/** Renders the rail and the main stage as siblings, exactly as `App` mounts them. */
function renderCatalogPair(
  models: ReturnType<typeof makeModel>[],
  { selectedCategory, selectedProvider, searchQuery = '' }: RenderPairOptions = {}
): string {
  return visibleText(
    renderToString(
      <CatalogFiltersProvider
        searchQuery={searchQuery}
        initialFilters={{ selectedCategory, selectedProvider }}
      >
        <aside className="mp-shell__rail">
          <ModelCatalog
            models={models}
            searchQuery={searchQuery}
            variant="rail"
            onInspectModel={noop}
            onCopyConfig={noop}
            onFallbackClick={noop}
            onProbeResult={noop}
          />
        </aside>
        <main className="mp-shell__main">
          <ModelCatalog
            models={models}
            searchQuery={searchQuery}
            variant="main"
            onInspectModel={noop}
            onCopyConfig={noop}
            onFallbackClick={noop}
            onProbeResult={noop}
          />
        </main>
      </CatalogFiltersProvider>
    )
  );
}

const catalog = () => [
  makeModel({ id: 'coder', name: 'Qwen 2.5 Coder 32B', category: 'coding' }),
  makeModel({ id: 'reasoner', name: 'DeepSeek R1 70B', category: 'reasoning' }),
  makeModel({ id: 'chatter', name: 'Llama 3.3 70B', category: 'chat' })
];

describe('catalogue filters are shared between the rail and the grid', () => {
  it('applies a capability filter to the grid, not just the rail chip', () => {
    const html = renderCatalogPair(catalog(), { selectedCategory: 'coding' });

    // The rail reports the filter as pressed...
    expect(pressedFilterLabels(html)).toContain('Coding');
    expect(pressedFilterLabels(html)).not.toContain('All capabilities');

    // ...and the grid is actually filtered. This is the assertion that failed before the fix:
    // the toolbar still read "3 of 3 models" and all three cards rendered.
    expect(html).toContain('1 of 3 models');
    expect(html).toContain('Qwen 2.5 Coder 32B');
    expect(html).not.toContain('DeepSeek R1 70B');
    expect(html).not.toContain('Llama 3.3 70B');
  });

  it('applies a provider filter to the grid', () => {
    const models = [
      makeModel({ id: 'a', name: 'Groq Llama', providerId: 'groq', providerName: 'Groq' }),
      makeModel({ id: 'b', name: 'Mistral Small', providerId: 'mistral', providerName: 'Mistral AI' })
    ];
    const html = renderCatalogPair(models, { selectedProvider: 'mistral' });

    expect(pressedFilterLabels(html)).toContain('Mistral AI');
    expect(html).toContain('1 of 2 models');
    expect(html).toContain('Mistral Small');
    expect(html).not.toContain('Groq Llama');
  });

  it('leaves the grid unfiltered when no filter is set', () => {
    // Guards the other direction: the shared state must not filter anything by default.
    const html = renderCatalogPair(catalog());

    expect(html).toContain('3 of 3 models');
    expect(pressedFilterLabels(html)).toContain('All capabilities');
  });
});

describe('ModelCatalog does not own the filter state', () => {
  it('refuses to render without a CatalogFiltersProvider above it', () => {
    // This is the structural half of the fix. `ModelCatalog` is mounted twice by `App`, so if it
    // ever goes back to owning its own `useState` the two surfaces silently diverge again — and
    // nothing on screen would say so. Requiring an ancestor provider makes that regression fail
    // loudly at render time instead of quietly in production.
    expect(() =>
      renderToString(
        <ModelCatalog
          models={catalog()}
          searchQuery=""
          variant="main"
          onInspectModel={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      )
    ).toThrow(/CatalogFiltersContext/);
  });
});
