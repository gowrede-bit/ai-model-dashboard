import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel, makeRttSamples } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import { PAD_Y } from '../services/sparklineScale';
import type { ProviderId } from '../types/model';

/**
 * Every card draws the *same* number against the *same* axis.
 *
 * `sparklineScale.test.ts` covers the shared-domain maths and `LiveSparkline.test.tsx` covers the
 * override prop; what is pinned here is the wiring between them — that the catalogue actually
 * computes one axis for the grid and hands it to every card. Without it each card falls back to
 * scaling to its own peak, which is the state that produced the reported "every model shows the
 * same graph": charts whose heights carried no comparable meaning.
 */

const noop = () => {};

/**
 * A two-sample series renders as `M 0,<y0> L <W>,<y1>` where <W> is the sparkline's
 * viewBox width — 125 in the legacy inline-width layout, 280 in the current
 * responsive layout. The trailing quote keeps this matched against the line path
 * itself rather than the area fill that follows it.
 */
const lastYOfEachSparkline = (html: string): number[] =>
  [...html.matchAll(/<path d="M 0,[\d.]+ L \d+,([\d.]+)"/g)].map((m) => Number(m[1]));

/**
 * The card sparkline's viewBox height — keep in step with the `height` prop in `ModelCard`.
 *
 * The expected y-coordinates are computed from this rather than written as literals. They used
 * to be literals derived from `42 - 4 - (500/1000) * 34`, so halving the card's chart height
 * broke three assertions that are not about the height at all — they are about every card
 * sharing one axis. Deriving them keeps the tests pointed at the behaviour.
 */
const SPARK_HEIGHT = 30;

/** The y a reading is drawn at: zero-anchored, padded by `PAD_Y`, plot area = height − 2·PAD_Y. */
const sparkY = (value: number, domainMax: number): number =>
  SPARK_HEIGHT - PAD_Y - (value / domainMax) * (SPARK_HEIGHT - PAD_Y * 2);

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

const probed = (id: string, providerId: ProviderId, providerName: string, rttHistory: number[]) =>
  makeModel(
    { id, providerId, providerName },
    { latencyMs: rttHistory[rttHistory.length - 1], probed: true, rttHistory: makeRttSamples(rttHistory) }
  );

describe('ModelCatalog — shared gateway axis', () => {
  it('places one gateway reading at one height across cards with different peaks', () => {
    // Both gateways' newest reading is 500ms. They peak at very different values, so a per-series
    // axis would draw that same 500ms at a different height on each card.
    const html = render([
      probed('fast-model', 'groq', 'Groq', [300, 500]),
      probed('slow-model', 'qwen', 'Alibaba Qwen', [2500, 500])
    ]);

    const ys = lastYOfEachSparkline(html);
    expect(ys).toHaveLength(2);
    expect(ys[0]).toBe(ys[1]);

    // The axis is the median peak (500) x OUTLIER_MULTIPLE, so 500ms sits mid-box. A per-series
    // axis would instead have pinned the 500ms peak to the top edge, at y=4.
    expect(ys[0]).toBeCloseTo(sparkY(500, 1000), 6);
  });

  it('separates a much slower gateway from a fast one instead of drawing them together', () => {
    // The inversion this fixes, stated exactly: scaled to its own peak, a 500ms gateway drew at
    // y=4 while a 2532ms one drew at y=5.7 — the slower gateway *below* the faster. On one shared
    // axis those two cannot collide.
    const html = render([
      probed('fast-model', 'groq', 'Groq', [300, 500]),
      probed('slow-model', 'qwen', 'Alibaba Qwen', [2400, 2532])
    ]);

    const ys = lastYOfEachSparkline(html);
    expect(ys).toHaveLength(2);
    // The slow gateway is pinned to the top edge; the fast one sits mid-box.
    expect(Math.min(...ys)).toBe(4);
    // Axis: the *lower* of the two peaks is the median (see `sharedDomainMax` — index
    // floor((n-1)/2) picks the lower of a pair), so 500 x 2 = 1000. That is the whole point of
    // the cap: the 2532ms outlier clamps to the top edge instead of flattening every other card.
    expect(Math.max(...ys)).toBeCloseTo(sparkY(500, 1000), 6);
  });

  it('holds one axis across the whole grid, in both directions', () => {
    const html = render([
      probed('a', 'groq', 'Groq', [300, 500]),
      probed('b', 'mistral', 'Mistral AI', [600, 700]),
      probed('c', 'qwen', 'Alibaba Qwen', [2500, 500])
    ]);

    // Card order is decided by the catalogue's own sorting, so compare the heights rather than
    // the positions they arrive in.
    const ys = [...lastYOfEachSparkline(html)].sort((a, b) => a - b);
    expect(ys).toHaveLength(3);

    // Axis: median peak (700) x 2 = 1400, rounded up to 1500.
    // The two 500ms readings share a height; 700ms is drawn above them.
    expect(ys[0]).toBeCloseTo(sparkY(700, 1500), 6);
    expect(ys[1]).toBeCloseTo(sparkY(500, 1500), 6);
    expect(ys[2]).toBeCloseTo(ys[1], 6);
  });
});

/**
 * The first-sweep progress strip is *additive*, and that is the whole point of the test.
 *
 * The catalogue is real static data — names, context windows, rate limits, free tiers — and it
 * is on screen the instant the bundle runs. Only the *measured* fields are legitimately empty
 * before the first sweep, and each of those already renders its own explicit "awaiting probe"
 * state. Swapping the grid for skeletons for 5–13s would trade true information for a wait
 * indicator, which is the opposite of what this app is for.
 *
 * So: the strip may appear, the cards must stay. If someone later "improves" this into a
 * skeleton grid, the second assertion here is what should stop them.
 */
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

    // The cards are not replaced: both names are still on the page, and the unmeasured
    // sparkline still says why it is empty rather than shimmering.
    for (const model of models) {
      expect(html).toContain(model.name);
    }
    expect(html).toContain('awaiting probe');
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
    const html = renderWithProgress(
      [makeModel({ id: 'a', providerId: 'groq', providerName: 'Groq' })],
      null
    );

    expect(html).not.toContain('Measuring provider gateways');
  });
});
