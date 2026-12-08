import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Table as TableIcon,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  ExternalLink,
  Globe,
  Search,
  Crown,
  ChevronDown
} from 'lucide-react';
import type { AIModel, ModelCategory, ModelFamily, ProbeResult } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { ModelCard } from './ModelCard';
import { MetricValue } from './MetricValue';
import {
  latencyOf,
  throughputOf,
  rateLimitLabel,
  contextWindowLabel,
  contextSortValue,
  priceSummary,
  KNOWN_FREE_TIERS
} from '../services/metricSelectors';
import { servingProviderId, servingProviderName } from '../services/apiProber';
import { recommendedOffer } from '../services/modelIdentity';
import { LIFECYCLE_RANK } from '../services/modelLifecycle';
import {
  CatalogDerivedContext,
  computeCatalogCounts,
  familyHasIssues,
  familyIsOperational,
  useCatalogFilters,
  useCatalogDerived,
  type SortKey
} from '../hooks/useCatalogFilters';

/**
 * How many models the grid opens with.
 *
 * The catalogue is ~456 models and it used to render all of them into one 55,000px scroll, so the
 * grid's opening move was "here is everything, good luck" — a wall with no ranking, no entry
 * point and no shape. Twenty-four is two screens of a three-column grid: enough to see the
 * ranking establish itself, small enough that the leaderboard reads as a leaderboard.
 *
 * Scoping the default view does not remove anything. Search and every rail filter still reach the
 * full catalogue, and the expand control below the grid names the real total, so "how many are
 * there" is answered rather than hidden.
 *
 * Exported because the render test derives its expectation from this number rather than
 * hard-coding one — see `App.test.tsx`.
 */
export const CATALOG_TOP_N = 24;

interface ModelCatalogProps {
  /**
   * Models, each carrying every provider that offers it.
   *
   * Replaces the old `models: AIModel[]`, which was a list of *(model × provider)* listings. That
   * shape put Llama 3.3 70B on the page three times and made the choice between its gateways
   * invisible; see `modelIdentity` for how the grouping is decided.
   */
  families: ModelFamily[];
  searchQuery: string;
  /**
   * `rail`  — render only the persistent side-rail filter panel.
   * `main`  — render only the main stage (toolbar + data grid).
   * Default `main` to keep the public API predictable.
   */
  variant?: 'rail' | 'main';
  /**
   * Progress of the first telemetry sweep, or `null` when none is running.
   *
   * Deliberately *additive*: it renders a progress strip above the grid and never replaces the
   * grid. The catalogue is real static data that is available immediately, and the gateway
   * status already says "Not probed" until a sweep answers, so hiding the cards behind skeletons
   * would take away true information to signal a wait.
   */
  firstSweepProgress?: { done: number; total: number } | null;
  /**
   * Hold the card order steady while a telemetry sweep is in progress.
   *
   * Readings arrive one gateway at a time rather than in a single batch, and the default sort
   * orders by measured RTT. Left alone, that reshuffles the grid continuously for the ~12s a sweep
   * takes. Freezing the order lets the values tick in place and re-sorts once, when the sweep ends.
   *
   * A filter or sort change made *by the reader* still applies immediately; only the churn caused
   * by readings landing is held back.
   */
  sortFrozen?: boolean;
  /**
   * Opens the filter rail as a full-screen sheet.
   *
   * Phone-only affordance: the rail itself is a 248px sidebar and is `display: none`
   * below 960px, so without this the catalogue's filters have no way to be reached
   * there at all. Owned by `App`, which renders the rail markup in both variants.
   */
  onOpenFilters?: () => void;
  /** Receives the **family key** — the drawer opens a model, not a listing. */
  onInspectModel: (familyKey: string) => void;
  onCopyConfig: (model: ModelFamily['referenceOffer']) => void;
  onFallbackClick: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
  /**
   * The models that exist only because this reader holds keys for their gateways.
   *
   * The catalogue is reader-specific — with a key for OpenAI, Google, Groq or Anthropic the
   * browser can read that gateway's own model list, so it sees models a browser without keys
   * cannot. The live page measured **611 models with no keys and 688 with them** on
   * 2026-12-05, so the difference has to be stated on screen rather than left for two browsers
   * to disagree about silently.
   */
  keyedCatalogue?: { models: number; providers: string[] };
  /**
   * The catalogue is still being assembled — the registry merge or the provider discovery has
   * not landed yet.
   *
   * The boot screen waits for this (up to its ceiling), so the usual case never shows a moving
   * total. When a provider's list is slow or blocked the boot ends anyway, and then the rail
   * has to say that the numbers are not final rather than present them as settled.
   */
  cataloguePending?: boolean;
}

/** The recommended provider's combined published cost, or null when it publishes none. */
function recommendedPrice(family: ModelFamily): number | null {
  const offer = recommendedOffer(family);
  return family.ranking.scores.find((score) => score.model.id === offer.id)?.pricePerMillion ?? null;
}

/**
 * Ascending comparison where "unknown" sorts last.
 *
 * The old code wrote `(value ?? Infinity) - (other ?? Infinity)`. When both values were missing,
 * `Infinity - Infinity` is `NaN`; the comparator then reported "equal" and the grid silently kept
 * catalogue order. That is why Claude 3.5 Sonnet and 3.5 Haiku — both retired, both unprobed —
 * opened at #1 and #2 on the default sort. Returning an explicit direction fixes it.
 */
function compareNullableAsc(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

/** Lifecycle first, so a retired row can never outrank a live one when "Show retired" is on. */
function compareLifecycle(a: ModelFamily, b: ModelFamily): number {
  return LIFECYCLE_RANK[a.lifecycle] - LIFECYCLE_RANK[b.lifecycle];
}

/**
 * Top-level wrapper.
 *
 * Reads the filter state from `CatalogFiltersContext`, which is owned by
 * `CatalogFiltersProvider` above both catalogue surfaces. It must NOT own that state itself:
 * `App` mounts this component twice (once per variant) as siblings, so state held here would be
 * duplicated and a click in the rail would never reach the grid.
 */
export const ModelCatalog: React.FC<ModelCatalogProps> = ({
  families,
  searchQuery,
  variant = 'main',
  firstSweepProgress = null,
  sortFrozen = false,
  onOpenFilters,
  onInspectModel,
  onCopyConfig,
  onFallbackClick,
  onProbeResult,
  keyedCatalogue,
  cataloguePending = false
}) => {
  const f = useCatalogFilters();
  const {
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
    showRetired,
    sortBy
  } = f;

  // ─── Derived (recomputed when the catalogue changes) ──────────────────
  const counts = useMemo(
    () => computeCatalogCounts(families, showRetired),
    [families, showRetired]
  );

  /** Every listing, flattened, for the catalogue-wide listing count. */
  const allOffers = useMemo(() => families.flatMap((family) => family.offers), [families]);

  const derivedCtx = { counts, keyedCatalogue, cataloguePending };

  /**
   * The order the grid is holding, and the filter/sort inputs it was sorted under.
   *
   * Only consulted while `sortFrozen` is set. See the render-time adjustment below for why this is
   * state rather than a ref.
   */
  const [held, setHeld] = useState<{ signature: string; ids: string[] }>({ signature: '', ids: [] });

  /**
   * A change the reader made must take effect at once, sweep or no sweep — otherwise clicking
   * "sort by latency" would appear to do nothing until the sweep ended.
   */
  const signature = [
    searchQuery,
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
    showRetired,
    sortBy
  ].join('|');

  const filteredFamilies = useMemo(() => {
    const filtered = families.filter((family) => {
      // Retired rows are history. They remain reachable through "Show retired" and through a
      // direct model page, but they do not sit in the default catalogue pretending to be choices.
      if (!showRetired && family.lifecycle === 'retired') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName =
          family.name.toLowerCase().includes(q) ||
          family.shortName.toLowerCase().includes(q);
        // Searching a provider finds the models it offers — which is the useful behaviour now
        // that providers live inside the card rather than beside it.
        const matchesProvider = family.offers.some(
          (offer) =>
            offer.providerName.toLowerCase().includes(q) ||
            servingProviderName(offer).toLowerCase().includes(q)
        );
        const matchesTags = family.offers.some((offer) =>
          offer.tags.some((tag) => tag.toLowerCase().includes(q))
        );
        const matchesDesc = family.description.toLowerCase().includes(q);
        if (!matchesName && !matchesProvider && !matchesTags && !matchesDesc) {
          return false;
        }
      }

      // Provider filter: the model is reachable through this provider.
      if (
        selectedProvider !== 'all' &&
        !family.offers.some((offer) => servingProviderId(offer) === selectedProvider)
      ) {
        return false;
      }

      // Free-tier filter: any provider offers this tier.
      if (selectedFreeTier !== 'all') {
        const tiers = family.offers.map((offer) => offer.freeTierType);
        if (selectedFreeTier === 'all_free') {
          if (!tiers.some((tier) => KNOWN_FREE_TIERS.includes(tier))) return false;
        } else if (!tiers.includes(selectedFreeTier as (typeof tiers)[number])) {
          return false;
        }
      }

      if (selectedCategory !== 'all' && family.category !== selectedCategory) return false;

      if (selectedStatus === 'operational' && !familyIsOperational(family)) return false;
      if (selectedStatus === 'issues' && !familyHasIssues(family)) return false;
      // The complement of the two above: no observed operational evidence and no known fault.
      // `familyIsOperational` already excludes faults, so the pair is exhaustive.
      if (
        selectedStatus === 'unknown' &&
        (familyIsOperational(family) || familyHasIssues(family))
      ) {
        return false;
      }

      return true;
    });

    const sorted = filtered.sort((a, b) => {
      const offerA = recommendedOffer(a);
      const offerB = recommendedOffer(b);

      // Lifecycle is the first sort key for every mode. A reader who turns on "Show retired" wants
      // to see the history at the bottom, not interleaved with live choices because a dead model's
      // last list price happened to be low.
      const lifecycleDelta = compareLifecycle(a, b);

      if (sortBy === 'speed') {
        return lifecycleDelta || (throughputOf(offerB).value ?? -1) - (throughputOf(offerA).value ?? -1);
      }
      if (sortBy === 'latency') {
        return lifecycleDelta || compareNullableAsc(latencyOf(offerA).value, latencyOf(offerB).value);
      }
      if (sortBy === 'context') return lifecycleDelta || contextSortValue(b) - contextSortValue(a);
      if (sortBy === 'price') {
        // Unpublished prices sort last, never first: a provider that states no price is not the
        // cheapest one.
        return lifecycleDelta || compareNullableAsc(recommendedPrice(a), recommendedPrice(b));
      }
      // Default: down models surfaced first, then measured RTT ascending, unprobed last.
      if (lifecycleDelta !== 0) return lifecycleDelta;
      if (a.status === 'down' && b.status !== 'down') return -1;
      if (b.status === 'down' && a.status !== 'down') return 1;
      return compareNullableAsc(latencyOf(offerA).value, latencyOf(offerB).value);
    });

    // Frozen, and the reader has not asked for anything new: keep the order they were already
    // looking at, so cards tick in place instead of swapping under the cursor as readings land.
    if (!sortFrozen || held.signature !== signature) return sorted;

    const remaining = new Map(sorted.map((family) => [family.key, family]));
    const kept: ModelFamily[] = [];
    for (const key of held.ids) {
      const family = remaining.get(key);
      if (family) {
        kept.push(family);
        remaining.delete(key);
      }
    }
    // Anything that arrived since the freeze — a model merged in from the live registry — goes to
    // the end rather than being dropped.
    return [...kept, ...remaining.values()];
  }, [
    families,
    searchQuery,
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
    showRetired,
    sortBy,
    sortFrozen,
    held,
    signature
  ]);

  // Adjusting state during render is React's sanctioned way to derive from props without an
  // effect, and it re-renders before the browser paints — so the reader never sees a frame of
  // stale order. A ref would work too, but reading or writing one during render is exactly what
  // the refs lint forbids, and it would not re-render when the held order needed to change.
  if (!sortFrozen || held.signature !== signature) {
    const ids = filteredFamilies.map((family) => family.key);
    const changed = ids.length !== held.ids.length || ids.some((id, i) => id !== held.ids[i]);
    if (changed || held.signature !== signature) {
      setHeld({ signature, ids });
    }
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // Only the derived values are provided here. The filter state is provided once, above both
  // surfaces, by `CatalogFiltersProvider` — providing it here is what caused the bug.
  if (variant === 'rail') {
    return (
      <CatalogDerivedContext.Provider value={derivedCtx}>
        <FiltersRail />
      </CatalogDerivedContext.Provider>
    );
  }

  return (
    <CatalogDerivedContext.Provider value={derivedCtx}>
      <MainStage
        filteredFamilies={filteredFamilies}
        totalFamilies={families.length}
        totalListings={allOffers.length}
        firstSweepProgress={firstSweepProgress}
        onOpenFilters={onOpenFilters}
        onInspectModel={onInspectModel}
        onCopyConfig={onCopyConfig}
        onFallbackClick={onFallbackClick}
        onProbeResult={onProbeResult}
      />
    </CatalogDerivedContext.Provider>
  );
};

// ─── Filters rail (consumes context) ────────────────────────────────────
/**
 * The capability chips, in the order the rail lists them.
 *
 * **Every category the catalogue holds gets a chip.** The rail used to list three of them —
 * Coding, Reasoning and Fast Chat — while the catalogue also held vision, embedding and search
 * models, so the numbers under "All capabilities" added up to less than the total and the
 * missing models could not be reached from the rail at all. A capability is exclusive: one model
 * is in one category, so the chips sum to the total by construction, and they now say so.
 */
const CAPABILITY_CHIPS: { category: ModelCategory; label: string }[] = [
  { category: 'coding', label: 'Coding' },
  { category: 'reasoning', label: 'Reasoning' },
  { category: 'chat', label: 'Fast Chat' },
  { category: 'vision', label: 'Vision' },
  { category: 'embedding', label: 'Embeddings' },
  { category: 'audio', label: 'Audio' },
  { category: 'search', label: 'Search' }
];

const FiltersRail: React.FC = () => {
  const f = useCatalogFilters();
  const d = useCatalogDerived();
  /** Only shown when the reader's own keys added models to the catalogue. */
  const keyed = d.keyedCatalogue && d.keyedCatalogue.models > 0 ? d.keyedCatalogue : null;

  return (
    <div className="mp-rail">
      {d.cataloguePending && (
        <p className="mp-rail__note mp-rail__note--pending">
          catalogue still loading — these totals are not final yet
        </p>
      )}
      {/* Provider — now answers "which provider can serve me this model". */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Provider</span>
          <span className="mp-rail__heading-meta">{PROVIDERS.length}</span>
        </div>
        <p className="mp-rail__note">
          a model on two gateways is counted on both — these numbers do not sum
        </p>
        {keyed && (
          <p
            className="mp-rail__note"
            title={
              `Your saved keys let this browser read ${keyed.providers.join(', ')}'s own model ` +
              'lists, so they add models the public catalogue does not have. A browser without ' +
              'keys shows the public catalogue only, and its counts are lower by exactly this many.'
            }
          >
            {keyed.models} {keyed.models === 1 ? 'model' : 'models'} listed by the gateways your
            keys unlock
          </p>
        )}
        <div className="mp-filters">
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedProvider === 'all'}
            onClick={() => f.setSelectedProvider('all')}
            title={
              keyed
                ? `${d.counts.byCategory.all ?? 0} models — ${Math.max(0, (d.counts.byCategory.all ?? 0) - keyed.models)} in the public catalogue, ${keyed.models} from the gateways your keys unlock`
                : undefined
            }
          >
            <span className="mp-filter__label">All providers</span>
            <span className="mp-filter__count">{d.counts.byCategory.all ?? 0}</span>
          </button>
          {PROVIDERS.map((p) => {
            const count = d.counts.byProvider[p.id] ?? 0;
            if (count === 0) return null;
            return (
              <button
                key={p.id}
                type="button"
                className="mp-filter"
                aria-pressed={f.selectedProvider === p.id}
                onClick={() => f.setSelectedProvider(p.id)}
                title={`Models you can reach through ${p.name}`}
              >
                <span className="mp-filter__label">{p.name}</span>
                <span className="mp-filter__count">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Free tier */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Free tier</span>
        </div>
        <p className="mp-rail__note">
          the free tiers are a subset — a model can be free on one gateway and paid on another
        </p>
        <div className="mp-filters">
          <FilterChip
            label="All tiers"
            active={f.selectedFreeTier === 'all'}
            onClick={() => f.setSelectedFreeTier('all')}
            count={d.counts.byFreeTier.all ?? 0}
          />
          <FilterChip
            label="100% Free"
            active={f.selectedFreeTier === '100% Free'}
            onClick={() => f.setSelectedFreeTier('100% Free')}
            count={d.counts.byFreeTier['100% Free'] ?? 0}
          />
          <FilterChip
            label="Daily Quota"
            active={f.selectedFreeTier === 'Free Daily Quota'}
            onClick={() => f.setSelectedFreeTier('Free Daily Quota')}
            count={d.counts.byFreeTier['Free Daily Quota'] ?? 0}
          />
          <FilterChip
            label="Trial Credits"
            active={f.selectedFreeTier === 'Free Trial Credits'}
            onClick={() => f.setSelectedFreeTier('Free Trial Credits')}
            count={d.counts.byFreeTier['Free Trial Credits'] ?? 0}
          />
          <FilterChip
            label="All free (excl. paid)"
            active={f.selectedFreeTier === 'all_free'}
            onClick={() => f.setSelectedFreeTier('all_free')}
            // The models reachable through **any** known-free tier, counted once — the same set
            // the click produces. The old chip added the tier counts together, which counted a
            // model free on two gateways twice and included the models whose tier is *not
            // published*, so the number and the click disagreed.
            count={d.counts.freeModels ?? 0}
          />
        </div>
      </section>

      {/* Capability */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Capability</span>
        </div>
        <div className="mp-filters">
          <FilterChip
            label="All capabilities"
            active={f.selectedCategory === 'all'}
            onClick={() => f.setSelectedCategory('all')}
            count={d.counts.byCategory.all ?? 0}
          />
          {CAPABILITY_CHIPS.map((chip) => {
            const count = d.counts.byCategory[chip.category] ?? 0;
            // A chip with nothing behind it is noise, and a row of zeros reads like a broken
            // count. The categories that are present are shown; the ones that are not are not.
            if (count === 0) return null;
            return (
              <FilterChip
                key={chip.category}
                label={chip.label}
                active={f.selectedCategory === chip.category}
                onClick={() => f.setSelectedCategory(chip.category)}
                count={count}
              />
            );
          })}
        </div>
      </section>

      {/* Status */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Status</span>
          <span
            className="mp-rail__heading-meta"
            title={
              d.counts.observedTotal > 0
                ? `${d.counts.operationalObserved} of ${d.counts.observedTotal} models with an observed status currently report operational`
                : 'No status observed yet'
            }
          >
            {d.counts.observedTotal > 0
              ? `${Math.round((d.counts.operationalObserved / d.counts.observedTotal) * 100)}% Operational (observed)`
              : 'Operational (observed)'}
          </span>
        </div>
        <div className="mp-filters">
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedStatus === 'all'}
            onClick={() => f.setSelectedStatus('all')}
          >
            <span className="mp-status-dot mp-status-dot--live" aria-hidden="true" />
            <span className="mp-filter__label">All statuses</span>
            <span className="mp-filter__count">{d.counts.byCategory.all ?? 0}</span>
          </button>
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedStatus === 'operational'}
            onClick={() => f.setSelectedStatus(f.selectedStatus === 'operational' ? 'all' : 'operational')}
            title="Models with an observed operational status and no known faults"
          >
            <span className="mp-status-dot mp-status-dot--live" aria-hidden="true" />
            <span className="mp-filter__label">Only operational</span>
            <span className="mp-filter__count">{d.counts.operational}</span>
          </button>
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedStatus === 'issues'}
            onClick={() => f.setSelectedStatus(f.selectedStatus === 'issues' ? 'all' : 'issues')}
            title="Models with at least one provider degraded or down"
          >
            <span className="mp-status-dot mp-status-dot--down" aria-hidden="true" />
            <span className="mp-filter__label">Outages / degraded</span>
            <span className="mp-filter__count">{d.counts.issues}</span>
          </button>
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedStatus === 'unknown'}
            onClick={() => f.setSelectedStatus(f.selectedStatus === 'unknown' ? 'all' : 'unknown')}
            title="Models with no observed operational status and no known fault"
          >
            <span className="mp-status-dot mp-status-dot--unknown" aria-hidden="true" />
            <span className="mp-filter__label">Status unknown</span>
            <span className="mp-filter__count">{d.counts.unknown}</span>
          </button>
        </div>
      </section>

      {/* Lifecycle */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Lifecycle</span>
          <span className="mp-rail__heading-meta">
            {d.counts.deprecated} deprecated · {d.counts.unverified} unverified
          </span>
        </div>
        <div className="mp-filters">
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.showRetired}
            onClick={() => f.setShowRetired(!f.showRetired)}
            title="Include models the publisher no longer serves"
          >
            <span className="mp-filter__label">Show retired</span>
            <span className="mp-filter__count">{d.counts.retired}</span>
          </button>
        </div>
      </section>

      {/* Sort */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Sort by</span>
        </div>
        <select
          className="mp-rail-select"
          value={f.sortBy}
          onChange={(e) => f.setSortBy(e.target.value as SortKey)}
          aria-label="Sort models"
        >
          <option value="recommended">Recommended &amp; health</option>
          <option value="price">Cheapest recommended provider</option>
          <option value="speed">Throughput (measured)</option>
          <option value="latency">Lowest latency (RTT ms)</option>
          <option value="context">Largest context window</option>
        </select>
      </section>

      {f.hasActiveFilters && (
        <section className="mp-rail__section">
          <button type="button" className="mp-btn mp-btn--ghost" style={{ width: '100%' }} onClick={f.clearAllFilters}>
            <X size={13} /> Clear all filters
          </button>
        </section>
      )}
    </div>
  );
};

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  count: number;
}
const FilterChip: React.FC<FilterChipProps> = ({ label, active, onClick, count }) => (
  <button
    type="button"
    className="mp-filter"
    aria-pressed={active}
    onClick={onClick}
  >
    <span className="mp-filter__label">{label}</span>
    <span className="mp-filter__count">{count}</span>
  </button>
);

// ─── Main stage ─────────────────────────────────────────────────────────
interface MainStageProps {
  filteredFamilies: ModelFamily[];
  totalFamilies: number;
  totalListings: number;
  firstSweepProgress: { done: number; total: number } | null;
  onOpenFilters?: () => void;
  onInspectModel: (familyKey: string) => void;
  onCopyConfig: (model: ModelFamily['referenceOffer']) => void;
  onFallbackClick: (modelId: string) => void;
  onProbeResult: (modelId: string, result: ProbeResult) => void;
}

const MainStage: React.FC<MainStageProps> = ({
  filteredFamilies,
  totalFamilies,
  totalListings,
  firstSweepProgress,
  onOpenFilters,
  onInspectModel,
  onCopyConfig,
  onFallbackClick,
  onProbeResult
}) => {
  const f = useCatalogFilters();
  const activeProvider = f.selectedProvider !== 'all' ? PROVIDERS.find((p) => p.id === f.selectedProvider) : null;

  /**
   * The measured listing that speaks for the filtered provider's gateway.
   *
   * A provider filter is the one view where a real provider header exists, so the gateway RTT is
   * shown once here rather than repeated on every model card under it. Prefer a listing with a
   * completed round trip; fall back to any listing so an unprobed provider can say so explicitly.
   */
  const providerGateway = useMemo<AIModel | null>(() => {
    if (!activeProvider) return null;
    const offers = filteredFamilies
      .flatMap((family) => family.offers)
      .filter((offer) => servingProviderId(offer) === activeProvider.id);
    return (
      offers.find((offer) => offer.metrics.probed && offer.metrics.latencyMs !== null) ??
      offers[0] ??
      null
    );
  }, [activeProvider, filteredFamilies]);

  /**
   * Whether the reader has asked for the whole catalogue.
   *
   * Local to this surface rather than in the filter context on purpose: it is a view preference
   * for one grid, not a filter. A reader who filters to one provider should not find the scope
   * still expanded from the last tab — and a filter change that leaves fewer than the top N
   * results should show all of them without asking, which is what the length check below does.
   */
  const [showAll, setShowAll] = useState(false);
  const scoped = !showAll && filteredFamilies.length > CATALOG_TOP_N;
  const visibleFamilies = scoped ? filteredFamilies.slice(0, CATALOG_TOP_N) : filteredFamilies;

  return (
    <div>
      {/* Toolbar */}
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title">Model Grid</h2>
          {/* Both counts, because they now differ: the grid shows models, and the provider
              listings behind them are what the gateway probes actually measure. */}
          <span className="mp-toolbar__meta">
            {/* Two shapes, not one shape with a prefix bolted on: when scoped the reader is
                looking at the top N *of* the matches, and "24 of 445 of 445" is not a sentence.
                The listing count is always the catalogue's total, because that is what the
                gateway probes actually measure and it does not change when the view is scoped. */}
            {scoped
              ? `Top ${CATALOG_TOP_N} of ${filteredFamilies.length} models`
              : `${filteredFamilies.length} of ${totalFamilies} models`}
            {' · '}
            {totalListings} provider listings
          </span>
        </div>
        <div className="mp-toolbar__actions">
          {/* Phone-only: the rail is hidden below 960px, so this is the one way to reach the
              filters there. The class hides it everywhere else — see the responsive block. */}
          {onOpenFilters && (
            <button
              type="button"
              className="mp-btn mp-btn--sm mp-toolbar__filters"
              onClick={onOpenFilters}
              aria-label="Open catalogue filters"
            >
              <SlidersHorizontal size={13} />
              <span>Filters</span>
            </button>
          )}

          <label className="mp-toolbar__meta" htmlFor="sort-select">
            <ArrowUpDown size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            Sort
          </label>
          <select
            id="sort-select"
            className="mp-rail-select mp-rail-select--auto"
            value={f.sortBy}
            onChange={(e) => f.setSortBy(e.target.value as SortKey)}
            aria-label="Sort models"
          >
            <option value="recommended">Recommended &amp; health</option>
            <option value="price">Cheapest recommended provider</option>
            <option value="speed">Throughput (measured)</option>
            <option value="latency">Lowest latency (RTT ms)</option>
            <option value="context">Largest context window</option>
          </select>

          <div className="mp-segments" role="group" aria-label="View mode">
            <button
              type="button"
              className="mp-segments__item"
              aria-pressed={f.viewMode === 'grid'}
              onClick={() => f.setViewMode('grid')}
              title="Card view"
            >
              <LayoutGrid size={13} />
              <span>Grid</span>
            </button>
            <button
              type="button"
              className="mp-segments__item"
              aria-pressed={f.viewMode === 'table'}
              onClick={() => f.setViewMode('table')}
              title="Data grid"
            >
              <TableIcon size={13} />
              <span>Data grid</span>
            </button>
          </div>

          {f.hasActiveFilters && (
            <button type="button" className="mp-btn mp-btn--ghost mp-btn--sm" onClick={f.clearAllFilters}>
              <X size={12} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Provider hub banner */}
      {activeProvider && (
        <ProviderHubBanner provider={activeProvider} gateway={providerGateway} />
      )}

      {/* First-sweep progress.
          Additive, never a replacement: the cards below are real static data and stay on
          screen. Only the measured fields are legitimately empty right now, and each of those
          already says so explicitly. */}
      {firstSweepProgress && (
        <FirstSweepStrip done={firstSweepProgress.done} total={firstSweepProgress.total} />
      )}

      {/* Grid */}
      {filteredFamilies.length === 0 ? (
        <EmptyState onReset={f.clearAllFilters} />
      ) : f.viewMode === 'grid' ? (
        /* `mp-catalog-canvas` exists to be a *container query* container. The grid inside it
           chooses its column count from the width it is actually given, not from the width of
           the window — so opening the drawer, or losing the 248px filter rail below 960px,
           reflows the cards correctly without a second rule restating each case. The wrapper
           carries no styling of its own beyond establishing that container. */
        <div className="mp-catalog-canvas">
          <div className="mp-catalog-grid">
            {visibleFamilies.map((family, index) => {
              return (
                <ModelCard
                  key={family.key}
                  family={family}
                  /* Rank is only meaningful while the grid is scoped to the top N — it is the
                     position in the current sort, and the point of scoping is that the positions
                     1..24 are the ones worth reading. Expanded, it would number 456 rows and mean
                     nothing, so it is withheld rather than rendered meaninglessly. */
                  rank={scoped ? index + 1 : null}
                  onInspect={onInspectModel}
                  onCopyConfig={onCopyConfig}
                  onFallbackClick={onFallbackClick}
                  onProbeResult={onProbeResult}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <DataGrid families={visibleFamilies} onInspectModel={onInspectModel} />
      )}

      {/*
        The expand control. Always rendered while the grid is scoped, and it names the real
        total — "showing 24, there are 445" — so scoping the default view never reads as though
        the catalogue were smaller than it is.
      */}
      {scoped && (
        <div className="mp-grid-more">
          <button type="button" className="mp-btn mp-btn--sm" onClick={() => setShowAll(true)}>
            <ChevronDown size={12} />
            <span>
              Show all {filteredFamilies.length} models
            </span>
          </button>
          <span className="mp-grid-more__meta">
            ranked by {SORT_LABEL[f.sortBy] ?? 'the current sort'} · search and filters still
            reach every model
          </span>
        </div>
      )}
    </div>
  );
};

/** Human names for the sort keys, so the expand row can say what the ranking is by. */
const SORT_LABEL: Partial<Record<SortKey, string>> = {
  recommended: 'recommended & health',
  price: 'cheapest recommended provider',
  speed: 'measured throughput',
  latency: 'measured gateway RTT',
  context: 'largest context window'
};

// ─── Empty state ────────────────────────────────────────────────────────
const EmptyState: React.FC<{ onReset: () => void }> = ({ onReset }) => (
  <div className="mp-state">
    <span className="mp-state__icon"><Search size={20} /></span>
    <h3 className="mp-state__title">No matching models</h3>
    <p className="mp-state__body">
      Try clearing search keywords or resetting the filters in the side rail.
    </p>
    <button type="button" className="mp-btn mp-btn--primary mp-state__action" onClick={onReset}>
      Reset filters
    </button>
  </div>
);

// ─── First-sweep progress ───────────────────────────────────────────────
/**
 * Progress strip for the first telemetry sweep.
 *
 * A sequential sweep of ~24 gateways takes 5–13s with nothing on screen to explain the pause,
 * so an empty gateway strip and unprobed provider status read as broken rather than unmeasured.
 * This says which wait it is.
 *
 * The count is gateways that have actually answered, not ones queued, and the strip disappears
 * the moment the sweep ends — a failed probe still counts as an answered gateway, because the
 * app did find out something true about it.
 */
const FirstSweepStrip: React.FC<{ done: number; total: number }> = ({ done, total }) => {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="mp-sweep" role="status" aria-live="polite">
      <span
        className="mp-status-dot mp-status-dot--pulse mp-status-dot--live"
        aria-hidden="true"
      />
      <span className="mp-sweep__label">
        {/* No count until a gateway has actually answered. On the local-service path the whole
            sweep is one round trip, so a frozen "0 of 18" would read as a stuck progress bar. */}
        {done === 0
          ? 'Measuring provider gateways…'
          : `Measuring provider gateways — ${done} of ${total} probed`}
      </span>
      <span className="mp-sweep__track" aria-hidden="true">
        <span className="mp-sweep__fill" style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
};

// ─── Provider hub banner ────────────────────────────────────────────────
const ProviderHubBanner: React.FC<{
  provider: typeof PROVIDERS[number];
  gateway: AIModel | null;
}> = ({ provider, gateway }) => {
  const gatewayMeasured =
    gateway?.metrics.probed === true && gateway.metrics.latencyMs !== null;
  const gatewayStatus = gatewayMeasured && gateway ? gateway.status : null;
  const gatewayStatusClass =
    gatewayStatus === 'operational'
      ? 'operational'
      : gatewayStatus === 'degraded'
        ? 'degraded'
        : gatewayStatus === 'rate_limited'
          ? 'rate-limited'
          : gatewayStatus === 'down'
            ? 'down'
            : '';
  const gatewayDotClass =
    gatewayStatus === 'operational'
      ? 'live'
      : gatewayStatus === 'rate_limited'
        ? 'rate'
        : gatewayStatus === 'down' || gatewayStatus === 'degraded'
          ? gatewayStatus
          : 'unknown';

  return (
  <div className="mp-card" style={{ borderLeft: `3px solid ${provider.color}`, marginBottom: 'var(--space-4)' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <span style={{ fontSize: 28 }}>{provider.logo}</span>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>
              {provider.name}
            </h3>
            <span className={`mp-pill mp-pill--${gatewayStatusClass}`}>
              <span className={`mp-status-dot mp-status-dot--${gatewayDotClass}`} aria-hidden="true" />
              {gatewayMeasured && gateway ? gateway.status.replace('_', ' ') : 'Gateway not probed'}
            </span>
            {/* One provider header, one gateway reading. This is the only place the filtered
                provider's RTT appears; the cards below no longer repeat it. */}
            <span className="mp-pill" title="Round trip to this provider's gateway, measured from this machine">
              Gateway RTT{' '}
              <MetricValue metric={gateway ? latencyOf(gateway) : { value: null, source: 'unavailable' }} unit="ms" />
            </span>
          </div>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', marginTop: 2 }}>
            {provider.description}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        {provider.statusPageUrl && (
          <a href={provider.statusPageUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
            <Globe size={12} /> Status <ExternalLink size={10} />
          </a>
        )}
        {provider.officialPricingUrl && (
          <a href={provider.officialPricingUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
            Pricing <ExternalLink size={10} />
          </a>
        )}
        {provider.dashboardUrl && (
          <a href={provider.dashboardUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--primary mp-btn--sm">
            Console <ExternalLink size={10} />
          </a>
        )}
        {provider.apiKeyHelpUrl && (
          <a href={provider.apiKeyHelpUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
            Get API key <ExternalLink size={10} />
          </a>
        )}
      </div>
    </div>
    <div
      style={{
        background: 'var(--bg-canvas-alt)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--space-2) var(--space-3)',
        fontSize: 'var(--fs-xs)',
        color: 'var(--text-secondary)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--space-3)',
        flexWrap: 'wrap'
      }}
    >
      <span><strong>Free tier:</strong> {provider.freeTierSummary}</span>
      <span
        style={{
          color:
            provider.creditCardRequired === undefined
              ? 'var(--text-secondary)'
              : provider.creditCardRequired
                ? 'var(--status-down)'
                : 'var(--status-operational)',
          fontWeight: 600
        }}
      >
        {provider.creditCardRequired === undefined
          ? 'Card requirement not established'
          : provider.creditCardRequired
            ? '💳 Card required'
            : '✨ No card needed'}
      </span>
    </div>
  </div>
  );
};

// ─── Data grid (table view) ────────────────────────────────────────────
interface DataGridProps {
  families: ModelFamily[];
  onInspectModel: (familyKey: string) => void;
}

/**
 * One row per **model**, not per listing.
 *
 * The columns lead with the recommended provider, because that is the answer to "where should I
 * send this request" — the per-provider detail is one click away in the drawer.
 */
const DataGrid: React.FC<DataGridProps> = ({ families, onInspectModel }) => {
  const cols = '1.9fr 1.5fr 1.5fr 1.1fr 0.8fr 1.1fr';
  return (
    <div className="mp-grid" style={{ ['--mp-grid-cols' as string]: cols }}>
      <div className="mp-grid__header" style={{ gridTemplateColumns: cols }}>
        <div>Model</div>
        <div title="The recommended provider's gateway status. Round-trip time is provider-level and shown once in the gateway strip above.">
          Provider status
        </div>
        <div>Recommended provider</div>
        {/* Deliberately not "Best price". The ranking balances price against measured round trip,
            so the recommended provider is not always the cheapest one — the column shows *its*
            price, which is what pairs with the column to its left. */}
        <div className="mp-grid__cell--num" title="Combined published input + output cost of the recommended provider">Price / 1M</div>
        <div className="mp-grid__cell--num">Context</div>
        <div>Limits</div>
      </div>

      {families.map((family) => {
        const offer = recommendedOffer(family);
        const statusKind =
          family.status === 'deprecated' ? 'deprecated'
          : family.status === 'down' ? 'down'
          : family.status === 'rate_limited' ? 'rate-limited'
          : family.status === 'degraded' ? 'degraded'
          : offer.metrics.probed ? 'operational'
          : 'neutral';

        return (
          <button
            key={family.key}
            type="button"
            className="mp-grid__row"
            onClick={() => onInspectModel(family.key)}
            aria-label={`View ${family.name} and compare its ${family.offers.length} providers`}
            style={{ gridTemplateColumns: cols }}
          >
            <div className="mp-grid__cell mp-grid__cell--truncate">
              {/* One line, not two. The two-line cell (name over `shortName · N providers`) set
                  the row height for the whole table at ~53px; folding the provider count into a
                  chip beside the name takes the row to ~34px and roughly doubles how much of the
                  catalogue fits on screen. `shortName` moves to the tooltip — it is the same
                  model under a shorter label, so nothing is lost that the name does not say. */}
              <span className="mp-grid__model-name" title={family.shortName}>{family.name}</span>
              <span
                className="mp-grid__shared"
                title={
                  family.offers.length === 1
                    ? `Only ${servingProviderName(offer)} lists this model`
                    : `${family.offers.length} providers offer this model: ${family.offers.map((o) => servingProviderName(o)).join(', ')}`
                }
              >
                {family.offers.length} {family.offers.length === 1 ? 'provider' : 'providers'}
              </span>
            </div>

            <div className="mp-grid__cell">
              <span
                className={`mp-status-dot mp-status-dot--${statusKind === 'neutral' ? 'unknown' : statusKind}`}
                aria-hidden="true"
              />
              <span className={`mp-pill mp-pill--${statusKind === 'neutral' ? '' : statusKind}`}>
                {offer.metrics.probed
                  ? family.status.replace('_', ' ')
                  : 'Not probed'}
              </span>
            </div>

            <div className="mp-grid__cell">
              <span
                className="mp-pill"
                style={{
                  borderColor: `${offer.providerBadgeColor}55`,
                  color: offer.providerBadgeColor
                }}
                title={family.ranking.undecided ? 'No provider could be compared — this is the best-documented listing, not a recommendation' : undefined}
              >
                {!family.ranking.undecided && <Crown size={10} />}
                {servingProviderName(offer)}
              </span>
            </div>

            <div className="mp-grid__cell mp-grid__cell--num">
              <span className="mp-grid__num">
                {priceSummary(recommendedPrice(family)) ?? 'Not published'}
              </span>
            </div>

            <div className="mp-grid__cell mp-grid__cell--num">
              <span className="mp-grid__num">{contextWindowLabel(family)}</span>
            </div>

            <div className="mp-grid__cell mp-grid__cell--truncate">
              {/* Truncated, not wrapped and not a pill. "40 RPM · 5,000 RPD · 120,000 TPM" is
                  wider than the column, and a `white-space: nowrap` pill cannot wrap, so it ran
                  past the table's right edge. The full string is the tooltip. */}
              <span
                className={`mp-grid__limits ${rateLimitLabel(offer) === 'Not published' ? 'mp-grid__limits--none' : ''}`}
                title={rateLimitLabel(offer)}
              >
                {rateLimitLabel(offer)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
