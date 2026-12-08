import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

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

/**
 * Labels of the rail chips currently rendered as pressed.
 *
 * Scoped to the whole `<button>` rather than matching `aria-pressed="true"><span …` directly: that
 * form silently depended on `aria-pressed` being the *last* attribute before the children, so
 * adding any attribute after it — a `title`, as the provider chips now carry — made every chip
 * invisible to this helper and the assertions below pass for the wrong reason.
 */
const pressedFilterLabels = (html: string): string[] =>
  [...html.matchAll(/<button[^>]*aria-pressed="true"[^>]*>([\s\S]*?)<\/button>/g)]
    .map((match) => match[1].match(/class="mp-filter__label">([^<]*)</)?.[1])
    .filter((label): label is string => label !== undefined);

interface RenderPairOptions {
  selectedCategory?: string;
  selectedProvider?: string;
  searchQuery?: string;
  keyedCatalogue?: { models: number; providers: string[] };
  cataloguePending?: boolean;
}

/** Renders the rail and the main stage as siblings, exactly as `App` mounts them. */
function renderCatalogPair(
  models: ReturnType<typeof makeModel>[],
  {
    selectedCategory,
    selectedProvider,
    searchQuery = '',
    keyedCatalogue,
    cataloguePending
  }: RenderPairOptions = {}
): string {
  return visibleText(
    renderToString(
      <CatalogFiltersProvider
        searchQuery={searchQuery}
        initialFilters={{ selectedCategory, selectedProvider }}
      >
        <aside className="mp-shell__rail">
          <ModelCatalog
            families={groupModelsIntoFamilies(models)}
            searchQuery={searchQuery}
            variant="rail"
            keyedCatalogue={keyedCatalogue}
            cataloguePending={cataloguePending}
            onInspectModel={noop}
            onCopyConfig={noop}
            onFallbackClick={noop}
            onProbeResult={noop}
          />
        </aside>
        <main className="mp-shell__main">
          <ModelCatalog
            families={groupModelsIntoFamilies(models)}
            searchQuery={searchQuery}
            variant="main"
            keyedCatalogue={keyedCatalogue}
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
          families={groupModelsIntoFamilies(catalog())}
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

/** The count rendered on a named rail chip, or null when the chip is absent. */
function chipCount(html: string, label: string): number | null {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(
    new RegExp(`class="mp-filter__label">${escaped}</span><span class="mp-filter__count">(\\d+)<`)
  );
  return match ? Number(match[1]) : null;
}

/**
 * The rail's counts have to be consistent with each other, because they are read as a set: if a
 * subset is larger than the total, every number beside it becomes suspect. The "All free" chip
 * summed the `all` bucket into itself and reported 578 free models out of a 455-model catalogue.
 */
/**
 * The catalogue is reader-specific, and the rail has to say so.
 *
 * With a key for a gateway the browser can read that gateway's own model list, so it sees
 * models a browser without keys cannot: the live page measured **611 models with no keys and
 * 688 with them** on 2026-12-05. Two browsers, two totals, one correct answer each — and
 * without a line on screen that reads as a broken count.
 */
describe('the rail explains a catalogue that the reader\'s keys changed', () => {
  it('names the models that only the reader\'s keys can see', () => {
    const html = renderCatalogPair(catalog(), {
      keyedCatalogue: { models: 1, providers: ['OpenAI'] }
    });

    expect(html).toContain('1 model listed by the gateways your keys unlock');
    // The chip says where the total comes from, so hovering it answers the question too.
    expect(html).toContain(
      '3 models — 2 in the public catalogue, 1 from the gateways your keys unlock'
    );
  });

  it('says nothing when no key changed the catalogue', () => {
    const html = renderCatalogPair(catalog());

    expect(html).not.toContain('listed by the gateways your keys unlock');
  });
});

/**
 * A catalogue that is still being assembled cannot present its totals as settled.
 *
 * The live site was measured on 2026-12-06: the committed catalogue is 104 models, the OpenRouter
 * registry merge lands at ~0.5s (369) and the provider discovery at ~3s (605). The boot screen now
 * waits for that, but if a provider's list is slow or blocked the boot ends anyway — and then the
 * rail has to say the numbers are provisional.
 */
describe('the rail marks a catalogue that is still loading', () => {
  it('says the totals are not final while the catalogue is still syncing', () => {
    const html = renderCatalogPair(catalog(), { cataloguePending: true });

    expect(html).toContain('catalogue still loading — these totals are not final yet');
  });

  it('says nothing once the catalogue has synced', () => {
    const html = renderCatalogPair(catalog());

    expect(html).not.toContain('these totals are not final yet');
  });
});

/**
 * The rail's numbers must add up, and each chip must count what its click shows.
 *
 * The owner reported this three times in three different sections, so the rule is now written
 * down and tested: **every number in the rail is the number of models the reader would see if
 * they clicked it**, and the sections whose categories are exclusive (capability, status) add up
 * to their total.
 */
describe('the rail adds up', () => {
  const everyCapability = () => [
    makeModel({ id: 'c', name: 'Chat model', category: 'chat' }),
    makeModel({ id: 'v', name: 'Vision model', category: 'vision' }),
    makeModel({ id: 'r', name: 'Reasoning model', category: 'reasoning' }),
    makeModel({ id: 'k', name: 'Coding model', category: 'coding' }),
    makeModel({ id: 'e', name: 'Embedding model', category: 'embedding' }),
    makeModel({ id: 's', name: 'Search model', category: 'search' })
  ];

  it('shows a chip for every capability in the catalogue, and they sum to the total', () => {
    const html = renderCatalogPair(everyCapability());

    expect(chipCount(html, 'Fast Chat')).toBe(1);
    expect(chipCount(html, 'Vision')).toBe(1);
    expect(chipCount(html, 'Reasoning')).toBe(1);
    expect(chipCount(html, 'Coding')).toBe(1);
    expect(chipCount(html, 'Embeddings')).toBe(1);
    expect(chipCount(html, 'Search')).toBe(1);

    const total = chipCount(html, 'All capabilities') ?? 0;
    const chips = ['Fast Chat', 'Vision', 'Reasoning', 'Coding', 'Embeddings', 'Search'].map(
      (label) => chipCount(html, label) ?? 0
    );
    expect(chips.reduce((sum, n) => sum + n, 0)).toBe(total);
  });

  it('shows no chip for a capability the catalogue does not hold', () => {
    // A row of zeros reads like a broken count, and the provider section has always hidden its
    // empty rails. The categories that are present are shown; the ones that are not are not.
    const html = renderCatalogPair([makeModel({ id: 'c', name: 'Chat model', category: 'chat' })]);

    expect(chipCount(html, 'Fast Chat')).toBe(1);
    expect(chipCount(html, 'Audio')).toBeNull();
    expect(chipCount(html, 'Vision')).toBeNull();
  });

  it('counts the free set the way the free filter counts it', () => {
    // The chip used to add the tier counts together, so it showed more than the click produced.
    const models = [
      makeModel({ id: 'a', name: 'Free model', freeTierType: '100% Free' }),
      makeModel({ id: 'b', name: 'Paid model', freeTierType: 'Freemium / Paid' }),
      makeModel({ id: 'c', name: 'Unknown tier', freeTierType: 'Not published' })
    ];
    const html = renderCatalogPair(models);

    expect(chipCount(html, 'All free (excl. paid)')).toBe(1);
    expect(chipCount(html, 'All tiers')).toBe(3);
  });

  it('says where the numbers do not sum, and why', () => {
    // A model can be served by two gateways, so the provider chips overlap by design. Saying so
    // is the difference between a reader trusting the section and a reader thinking it is broken.
    const html = renderCatalogPair(catalog());

    expect(html).toContain('a model on two gateways is counted on both');
    expect(html).toContain('the free tiers are a subset');
  });
});

describe('status counts are internally consistent', () => {
  /**
   * One model in each status bucket, plus a retired row that is hidden by default.
   *
   * The unobserved row is the important one: `makeModel` gives it the same assumed
   * `status: 'operational'` that `toDiscoveredModel` assigns to registry entries, but no probe
   * or feed reading. It must land in `Status unknown`, not `Only operational`.
   */
  const statusCatalog = () => [
    makeModel(
      { id: 'status-operational', name: 'Observed Operational', lifecycle: 'active' },
      { probed: true, statusVerified: true }
    ),
    makeModel(
      { id: 'status-faulty', name: 'Observed Faulty', lifecycle: 'active', status: 'down' },
      { probed: true, statusVerified: true }
    ),
    makeModel({ id: 'status-unobserved', name: 'Unobserved Registry Row', lifecycle: 'active' }),
    makeModel({
      id: 'status-retired',
      name: 'Retired Row',
      lifecycle: 'retired',
      status: 'deprecated'
    })
  ];

  it('partitions the visible catalogue across the three status rows', () => {
    const html = renderCatalogPair(statusCatalog());

    const all = chipCount(html, 'All statuses');
    const operational = chipCount(html, 'Only operational');
    const issues = chipCount(html, 'Outages / degraded');
    const unknown = chipCount(html, 'Status unknown');

    expect(all).toBe(3);
    expect(operational).toBe(1);
    expect(issues).toBe(1);
    expect(unknown).toBe(1);
    expect(operational! + issues! + unknown!).toBe(all);
  });

  it('reports observed evidence in the heading, using the same operational predicate', () => {
    const html = renderCatalogPair(statusCatalog());

    // Two rows have an observed status (one operational, one down); the unobserved registry
    // row is not evidence either way and must not pad the denominator.
    expect(html).toContain('50% Operational (observed)');
    expect(html).toContain(
      '1 of 2 models with an observed status currently report operational'
    );
  });
});

describe('rail counts are internally consistent', () => {
  it('never reports more free models than there are models', () => {
    const models = [
      makeModel({ id: 'a', freeTierType: '100% Free' }),
      makeModel({ id: 'b', freeTierType: '100% Free' }),
      makeModel({ id: 'c', freeTierType: 'Free Daily Quota' }),
      makeModel({ id: 'd', freeTierType: 'Freemium / Paid' }),
      makeModel({ id: 'e', freeTierType: 'Freemium / Paid' })
    ];
    const html = renderCatalogPair(models);

    const allTiers = chipCount(html, 'All tiers');
    const allFree = chipCount(html, 'All free (excl. paid)');

    expect(allTiers).toBe(5);
    // Three free (two 100%-free plus one daily quota) and two paid.
    expect(allFree).toBe(3);
    expect(allFree).toBeLessThanOrEqual(allTiers!);
  });
});
