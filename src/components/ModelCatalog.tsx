import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Table as TableIcon,
  ArrowUpDown,
  X,
  ExternalLink,
  Globe,
  Search
} from 'lucide-react';
import type { AIModel, ProbeResult } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { ModelCard } from './ModelCard';
import { MetricValue } from './MetricValue';
import { latencyOf, throughputOf, rateLimitLabel, contextWindowLabel, contextSortValue, KNOWN_FREE_TIERS } from '../services/metricSelectors';
import { sharedDomainMax } from '../services/sparklineScale';
import {
  CatalogDerivedContext,
  computeGatewaySeriesSize,
  computeCatalogCounts,
  useCatalogFilters,
  useCatalogDerived,
  type SortKey
} from '../hooks/useCatalogFilters';

interface ModelCatalogProps {
  models: AIModel[];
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
   * grid. The catalogue is real static data that is available immediately, and the measured
   * fields already have an explicit empty state ("awaiting probe"), so hiding the cards behind
   * skeletons would take away true information to signal a wait.
   */
  firstSweepProgress?: { done: number; total: number } | null;
  /**
   * Hold the card order steady while a telemetry sweep is in progress.
   *
   * Readings now arrive one gateway at a time rather than in a single batch, and the default sort
   * orders by measured RTT. Left alone, that reshuffles the grid continuously for the ~12s a sweep
   * takes — cards would visibly swap places while the reader is looking at them. Freezing the
   * order lets the values tick in place and re-sorts once, when the sweep ends.
   *
   * A filter or sort change made *by the reader* still applies immediately; only the churn caused
   * by readings landing is held back.
   */
  sortFrozen?: boolean;
  onInspectModel: (modelId: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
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
  models,
  searchQuery,
  variant = 'main',
  firstSweepProgress = null,
  sortFrozen = false,
  onInspectModel,
  onCopyConfig,
  onFallbackClick,
  onProbeResult
}) => {
  const f = useCatalogFilters();
  const {
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
    sortBy
  } = f;

  // ─── Derived (recomputed when models change) ──────────────────────────
  const counts = useMemo(() => computeCatalogCounts(models), [models]);
  const gatewaySeriesSize = useMemo(() => computeGatewaySeriesSize(models), [models]);

  /**
   * The one y-axis every card's gateway chart is drawn against.
   *
   * Deliberately computed over the whole catalogue rather than the filtered view, so the axis does
   * not shift under the reader when a filter changes. Series are deduplicated by provider first:
   * every model on a provider shares one probe series, so counting each model would weight a
   * provider by how many entries it happens to have in the catalogue.
   */
  const cardDomainMax = useMemo(() => {
    const perProvider = new Map<string, number[]>();
    for (const model of models) {
      const history = model.metrics.rttHistory;
      if (history.length > 0) perProvider.set(model.providerId, history);
    }
    return sharedDomainMax([...perProvider.values()]);
  }, [models]);

  const derivedCtx = { counts, gatewaySeriesSize, cardDomainMax };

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
    sortBy
  ].join('|');

  const filteredModels = useMemo(() => {
    const filtered = models.filter((model) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName =
          model.name.toLowerCase().includes(q) ||
          model.shortName.toLowerCase().includes(q);
        const matchesProvider = model.providerName.toLowerCase().includes(q);
        const matchesTags = model.tags.some((t) => t.toLowerCase().includes(q));
        const matchesDesc = model.description.toLowerCase().includes(q);
        if (!matchesName && !matchesProvider && !matchesTags && !matchesDesc) {
          return false;
        }
      }
      if (selectedProvider !== 'all' && model.providerId !== selectedProvider) return false;
      if (selectedFreeTier !== 'all') {
        if (selectedFreeTier === '100% Free' && model.freeTierType !== '100% Free') return false;
        if (selectedFreeTier === 'Free Daily Quota' && model.freeTierType !== 'Free Daily Quota') return false;
        if (selectedFreeTier === 'Free Trial Credits' && model.freeTierType !== 'Free Trial Credits') return false;
        if (selectedFreeTier === 'all_free' && !KNOWN_FREE_TIERS.includes(model.freeTierType)) return false;
      }
      if (selectedCategory !== 'all' && model.category !== selectedCategory) return false;
      if (selectedStatus === 'operational' && model.status !== 'operational') return false;
      if (selectedStatus === 'issues' && model.status === 'operational') return false;
      return true;
    });

    const sorted = filtered.sort((a, b) => {
      if (sortBy === 'speed') {
        return (throughputOf(b).value ?? -1) - (throughputOf(a).value ?? -1);
      }
      if (sortBy === 'latency') {
        return (latencyOf(a).value ?? Infinity) - (latencyOf(b).value ?? Infinity);
      }
      if (sortBy === 'context') return contextSortValue(b) - contextSortValue(a);
      // Default: down models surfaced first, then measured RTT ascending, unprobed last.
      if (a.status === 'down' && b.status !== 'down') return -1;
      if (b.status === 'down' && a.status !== 'down') return 1;
      return (latencyOf(a).value ?? Infinity) - (latencyOf(b).value ?? Infinity);
    });

    // Frozen, and the reader has not asked for anything new: keep the order they were already
    // looking at, so cards tick in place instead of swapping under the cursor as readings land.
    if (!sortFrozen || held.signature !== signature) return sorted;

    const remaining = new Map(sorted.map((model) => [model.id, model]));
    const kept: AIModel[] = [];
    for (const id of held.ids) {
      const model = remaining.get(id);
      if (model) {
        kept.push(model);
        remaining.delete(id);
      }
    }
    // Anything that arrived since the freeze — a model merged in from the live registry — goes to
    // the end rather than being dropped.
    return [...kept, ...remaining.values()];
  }, [
    models,
    searchQuery,
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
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
    const ids = filteredModels.map((model) => model.id);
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
        filteredModels={filteredModels}
        totalModels={models.length}
        gatewaySeriesSize={gatewaySeriesSize}
        cardDomainMax={cardDomainMax}
        firstSweepProgress={firstSweepProgress}
        onInspectModel={onInspectModel}
        onCopyConfig={onCopyConfig}
        onFallbackClick={onFallbackClick}
        onProbeResult={onProbeResult}
      />
    </CatalogDerivedContext.Provider>
  );
};

// ─── Filters rail (consumes context) ────────────────────────────────────
const FiltersRail: React.FC = () => {
  const f = useCatalogFilters();
  const d = useCatalogDerived();

  return (
    <div className="mp-rail">
      {/* Provider */}
      <section className="mp-rail__section">
        <div className="mp-rail__heading">
          <span>Provider</span>
          <span className="mp-rail__heading-meta">{PROVIDERS.length}</span>
        </div>
        <div className="mp-filters">
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedProvider === 'all'}
            onClick={() => f.setSelectedProvider('all')}
          >
            <span className="mp-filter__label">All providers</span>
            <span className="mp-filter__count">{Object.values(d.counts.byProvider).reduce((a, b) => a + b, 0)}</span>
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
            count={Object.entries(d.counts.byFreeTier)
              .filter(([k]) => k !== 'Freemium / Paid')
              .reduce((sum, [, v]) => sum + v, 0)}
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
          <FilterChip
            label="Coding"
            active={f.selectedCategory === 'coding'}
            onClick={() => f.setSelectedCategory('coding')}
            count={d.counts.byCategory.coding ?? 0}
          />
          <FilterChip
            label="Reasoning"
            active={f.selectedCategory === 'reasoning'}
            onClick={() => f.setSelectedCategory('reasoning')}
            count={d.counts.byCategory.reasoning ?? 0}
          />
          <FilterChip
            label="Fast Chat"
            active={f.selectedCategory === 'chat'}
            onClick={() => f.setSelectedCategory('chat')}
            count={d.counts.byCategory.chat ?? 0}
          />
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
            <span className="mp-filter__count">{d.counts.operational + d.counts.issues}</span>
          </button>
          <button
            type="button"
            className="mp-filter"
            aria-pressed={f.selectedStatus === 'operational'}
            onClick={() => f.setSelectedStatus(f.selectedStatus === 'operational' ? 'all' : 'operational')}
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
          >
            <span className="mp-status-dot mp-status-dot--down" aria-hidden="true" />
            <span className="mp-filter__label">Outages / degraded</span>
            <span className="mp-filter__count">{d.counts.issues}</span>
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
  filteredModels: AIModel[];
  totalModels: number;
  gatewaySeriesSize: Record<string, number>;
  cardDomainMax: number;
  firstSweepProgress: { done: number; total: number } | null;
  onInspectModel: (modelId: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
  onProbeResult: (modelId: string, result: ProbeResult) => void;
}

const MainStage: React.FC<MainStageProps> = ({
  filteredModels,
  totalModels,
  gatewaySeriesSize,
  cardDomainMax,
  firstSweepProgress,
  onInspectModel,
  onCopyConfig,
  onFallbackClick,
  onProbeResult
}) => {
  const f = useCatalogFilters();
  const activeProvider = f.selectedProvider !== 'all' ? PROVIDERS.find((p) => p.id === f.selectedProvider) : null;

  return (
    <div>
      {/* Toolbar */}
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title">Live Model Grid</h2>
          <span className="mp-toolbar__meta">
            {filteredModels.length} of {totalModels} models
          </span>
        </div>
        <div className="mp-toolbar__actions">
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
      {activeProvider && <ProviderHubBanner provider={activeProvider} />}

      {/* First-sweep progress.
          Additive, never a replacement: the cards below are real static data and stay on
          screen. Only the measured fields are legitimately empty right now, and each of those
          already says so explicitly. */}
      {firstSweepProgress && (
        <FirstSweepStrip done={firstSweepProgress.done} total={firstSweepProgress.total} />
      )}

      {/* Grid */}
      {filteredModels.length === 0 ? (
        <EmptyState onReset={f.clearAllFilters} />
      ) : f.viewMode === 'grid' ? (
        <div className="mp-catalog-grid">
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              sharedSeriesCount={gatewaySeriesSize[model.providerId] ?? 1}
              domainMax={cardDomainMax}
              onInspect={onInspectModel}
              onCopyConfig={onCopyConfig}
              onFallbackClick={onFallbackClick}
              onProbeResult={onProbeResult}
            />
          ))}
        </div>
      ) : (
        <DataGrid
          models={filteredModels}
          gatewaySeriesSize={gatewaySeriesSize}
          onInspectModel={onInspectModel}
        />
      )}
    </div>
  );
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
 * A sequential sweep of ~18 gateways takes 5–13s with nothing on screen to explain the pause,
 * so the empty sparklines read as broken rather than unmeasured. This says which wait it is.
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
const ProviderHubBanner: React.FC<{ provider: typeof PROVIDERS[number] }> = ({ provider }) => (
  <div className="mp-card" style={{ borderLeft: `3px solid ${provider.color}`, marginBottom: 'var(--space-4)' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <span style={{ fontSize: 28 }}>{provider.logo}</span>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>
              {provider.name}
            </h3>
            <span className={`mp-pill mp-pill--${provider.overallStatus === 'operational' ? 'operational' : 'down'}`}>
              <span className={`mp-status-dot mp-status-dot--${provider.overallStatus === 'operational' ? 'live' : 'down'}`} aria-hidden="true" />
              {provider.overallStatus}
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
        <a href={provider.dashboardUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--primary mp-btn--sm">
          Console <ExternalLink size={10} />
        </a>
        <a href={provider.apiKeyHelpUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
          Get API key <ExternalLink size={10} />
        </a>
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
      <span style={{ color: provider.creditCardRequired ? 'var(--status-down)' : 'var(--status-operational)', fontWeight: 600 }}>
        {provider.creditCardRequired ? '💳 Card required' : '✨ No card needed'}
      </span>
    </div>
  </div>
);

// ─── Data grid (table view) ────────────────────────────────────────────
interface DataGridProps {
  models: AIModel[];
  gatewaySeriesSize: Record<string, number>;
  onInspectModel: (modelId: string) => void;
}

const DataGrid: React.FC<DataGridProps> = ({ models, gatewaySeriesSize, onInspectModel }) => {
  const cols = '2fr 1.2fr 1fr 1.6fr 1fr 0.8fr 1.2fr';
  return (
    <div className="mp-grid" style={{ ['--mp-grid-cols' as string]: cols }}>
      <div className="mp-grid__header" style={{ gridTemplateColumns: cols }}>
        <div>Model</div>
        <div>Status</div>
        <div>Provider</div>
        <div>Gateway RTT</div>
        <div>Throughput</div>
        <div>Context</div>
        <div>Limits</div>
      </div>

      {models.map((model) => {
        const sharedSeriesCount = gatewaySeriesSize[model.providerId] ?? 1;
        const statusKind =
          model.status === 'down' ? 'down'
          : model.status === 'rate_limited' ? 'rate-limited'
          : model.status === 'degraded' ? 'degraded'
          : model.metrics.probed ? 'operational'
          : 'neutral';

        return (
          <button
            key={model.id}
            type="button"
            className="mp-grid__row"
            onClick={() => onInspectModel(model.id)}
            aria-label={`View ${model.name}`}
            style={{ gridTemplateColumns: cols }}
          >
            <div className="mp-grid__cell">
              <div style={{ minWidth: 0 }}>
                <div className="mp-grid__model-name">{model.name}</div>
                <div className="mp-grid__model-provider">{model.shortName}</div>
              </div>
            </div>

            <div className="mp-grid__cell">
              <span
                className={`mp-status-dot mp-status-dot--${statusKind === 'neutral' ? 'unknown' : statusKind}`}
                aria-hidden="true"
              />
              <span className={`mp-pill mp-pill--${statusKind === 'neutral' ? '' : statusKind}`}>
                {model.metrics.probed
                  ? model.status.replace('_', ' ')
                  : 'Not probed'}
              </span>
            </div>

            <div className="mp-grid__cell">
              <span
                className="mp-pill"
                style={{
                  borderColor: `${model.providerBadgeColor}55`,
                  color: model.providerBadgeColor
                }}
              >
                {model.providerName}
              </span>
            </div>

            <div className="mp-grid__cell">
              <MetricValue metric={latencyOf(model)} unit="ms" />
              {sharedSeriesCount > 1 && (
                <span
                  className="mp-pill mp-pill--sm"
                  style={{ background: 'transparent' }}
                  title={`Shared by all ${sharedSeriesCount} ${model.providerName} models — the probe targets the provider gateway, not this model`}
                >
                  shared ×{sharedSeriesCount}
                </span>
              )}
            </div>

            <div className="mp-grid__cell">
              <MetricValue metric={throughputOf(model)} unit=" t/s" />
            </div>

            <div className="mp-grid__cell">
              <span className="mp-grid__num">{contextWindowLabel(model)}</span>
            </div>

            <div className="mp-grid__cell">
              <span className="mp-pill mp-pill--sm" title={rateLimitLabel(model)}>
                {rateLimitLabel(model)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};