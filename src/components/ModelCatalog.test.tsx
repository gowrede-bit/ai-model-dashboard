import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

/**
 * The first-sweep progress strip is *additive*, and that is the whole point of these tests.
 *
 * The catalogue is real static data — names, context windows, rate limits, free tiers — and it
 * is on screen the instant the bundle runs. Only the *measured* fields are legitimately empty
 * before the first sweep, and each card says "Not probed" for its provider gateway rather than
 * inventing a reading. Swapping the grid for skeletons for 5–13s would trade true information
 * for a wait indicator, which is the opposite of what this app is for.
 *
 * So: the strip may appear, the cards must stay. If someone later "improves" this into a
 * skeleton grid, the assertion that every model name is still present is what should stop them.
 */

const noop = () => {};

function render(models: ReturnType<typeof makeModel>[]): string {
  // The filter state lives above the catalogue (see `CatalogFiltersProvider`), so a bare
  // `<ModelCatalog>` has no provider and throws — wrapping here is mandatory, not optional.
  return renderToString(
    <CatalogFiltersProvider searchQuery="">
      <ModelCatalog
        families={groupModelsIntoFamilies(models)}
        searchQuery=""
        variant="main"
        onInspectModel={noop}
        onCopyConfig={noop}
        onFallbackClick={noop}
        onProbeResult={noop}
      />
    </CatalogFiltersProvider>
  );
}

describe('ModelCatalog — first-sweep progress strip', () => {
  /**
   * React SSR separates adjacent text nodes with `<!-- -->`, so a sentence with an interpolated
   * number arrives split — `3<!-- --> of <!-- -->18<!-- --> done`. Strip the separators before
   * matching, or `toContain('3 of 18 done')` can never succeed.
   */
  const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

  const renderWithProgress = (
    models: ReturnType<typeof makeModel>[],
    firstSweepProgress: { done: number; total: number } | null
  ): string =>
    visibleText(
      renderToString(
        <CatalogFiltersProvider searchQuery="">
          <ModelCatalog
            families={groupModelsIntoFamilies(models)}
            searchQuery=""
            variant="main"
            firstSweepProgress={firstSweepProgress}
            onInspectModel={noop}
            onCopyConfig={noop}
            onFallbackClick={noop}
            onProbeResult={noop}
          />
        </CatalogFiltersProvider>
      )
    );

  it('announces the sweep and still renders every card while it runs', () => {
    const models = [
      makeModel({ id: 'a', providerId: 'groq', providerName: 'Groq', name: 'Llama 3.3 70B' }),
      makeModel({ id: 'b', providerId: 'mistral', providerName: 'Mistral AI', name: 'Mistral Small 3' })
    ];
    const html = renderWithProgress(models, { done: 3, total: 18 });

    expect(html).toContain('Measuring provider gateways');
    expect(html).toContain('3 of 18 probed');

    // The cards are not replaced: both names are still on the page, and the gateway status says
    // it has not been probed rather than repeating an empty chart on every card.
    for (const model of models) {
      expect(html).toContain(model.name);
    }
    expect(html).toContain('Not probed');
    expect(html).not.toContain('Provider gateway round trip');
  });

  it('omits the counter until a gateway has actually answered', () => {
    // A frozen "0 of 18" reads as a stuck bar, and on the local-service path the sweep is a
    // single round trip so it would sit at zero for the whole wait.
    const html = renderWithProgress(
      [makeModel({ id: 'a', providerId: 'groq', providerName: 'Groq' })],
      { done: 0, total: 18 }
    );

    expect(html).toContain('Measuring provider gateways');
    expect(html).not.toContain('0 of 18');
  });

  it('renders no strip at all once the sweep is over', () => {
    const html = render([makeModel({ id: 'a', providerId: 'groq', providerName: 'Groq' })]);

    expect(html).not.toContain('Measuring provider gateways');
  });
});
