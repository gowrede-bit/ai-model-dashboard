/**
 * Shared filter state for the catalogue.
 *
 * The catalogue now spans two surfaces — the persistent left side rail and the
 * data grid on the right. State has to live in one place so that a click in the
 * rail updates the grid (and vice-versa) without coordination.
 */
import { createContext, useContext } from 'react';
import type { AIModel, ModelFamily } from '../types/model';
import { servingProviderId } from '../services/apiProber';

/**
 * `price` sorts by the recommended provider's combined published cost. It is the newest key, and
 * it exists because the catalogue is now organised by model: once a model's providers sit inside
 * one card, "which model is cheapest to run" becomes a question the grid can answer directly.
 */
export type SortKey = 'recommended' | 'speed' | 'context' | 'latency' | 'price';
export type ViewMode = 'grid' | 'table';

export interface CatalogFilters {
  selectedProvider: string;
  setSelectedProvider: (v: string) => void;
  selectedFreeTier: string;
  setSelectedFreeTier: (v: string) => void;
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  selectedStatus: string;
  setSelectedStatus: (v: string) => void;
  sortBy: SortKey;
  setSortBy: (v: SortKey) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  hasActiveFilters: boolean;
  clearAllFilters: () => void;
}

export interface CatalogCounts {
  byProvider: Record<string, number>;
  byFreeTier: Record<string, number>;
  byCategory: Record<string, number>;
  operational: number;
  issues: number;
  /** Models with an *observed* status (probed or feed-reported). */
  operationalObserved: number;
  observedTotal: number;
  /** Models in the catalogue, and the provider listings behind them. */
  totalFamilies: number;
  totalListings: number;
}

export interface CatalogDerived {
  counts: CatalogCounts;
  gatewaySeriesSize: Record<string, number>;
  cardDomainMax: number;
}

export const CatalogFiltersContext = createContext<CatalogFilters | null>(null);
export const CatalogDerivedContext = createContext<CatalogDerived | null>(null);

export function useCatalogFilters(): CatalogFilters {
  const ctx = useContext(CatalogFiltersContext);
  if (!ctx) throw new Error('useCatalogFilters must be used within CatalogFiltersContext');
  return ctx;
}

export function useCatalogDerived(): CatalogDerived {
  const ctx = useContext(CatalogDerivedContext);
  if (!ctx) throw new Error('useCatalogDerived must be used within CatalogDerivedContext');
  return ctx;
}

/** Pure helpers kept here so tests and components share one implementation. */

/**
 * How many catalogue listings share each **probed gateway series**.
 *
 * Keyed on `providerId`, not `servingProviderId`, because that is the key the telemetry sweep
 * writes under: `applyProviderProbes` looks up `probeMap[model.providerId]`. Counting by anything
 * else would produce a number that disagrees with the charts it is meant to explain.
 *
 * Counts listings rather than models because that is what shares a series — every listing whose
 * `providerId` matches gets the same readings.
 */
export function computeGatewaySeriesSize(models: AIModel[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const model of models) {
    counts[model.providerId] = (counts[model.providerId] ?? 0) + 1;
  }
  return counts;
}

/**
 * Whether a model should be surfaced as having problems.
 *
 * True when **any** provider offering it is not operational. Using the recommended provider alone
 * would hide a model whose best option is healthy but whose alternatives are down — and the
 * alternatives are exactly what the family view just made visible, so filtering them out of the
 * "outages" list would be a step backwards.
 */
export function familyHasIssues(family: ModelFamily): boolean {
  return family.offers.some((offer) => offer.status !== 'operational');
}

/** Whether a model has an *observed* status: a completed probe or a status-feed report. */
export function familyStatusObserved(family: ModelFamily): boolean {
  return family.offers.some((offer) => offer.metrics.probed || offer.metrics.statusFromFeed);
}

/**
 * Counts for the filter rail, over **models** rather than listings.
 *
 * Every count is now a count of cards, because that is what the reader sees in the grid. The
 * provider counts are the exception in meaning if not in form: they answer "how many models can I
 * reach through this provider", which is the question the provider filter asks.
 */
export function computeCatalogCounts(families: ModelFamily[]): CatalogCounts {
  const byProvider: Record<string, number> = {};
  const byFreeTier: Record<string, number> = { all: families.length };
  const byCategory: Record<string, number> = { all: families.length };
  let operational = 0;
  let issues = 0;
  let operationalObserved = 0;
  let observedTotal = 0;
  let totalListings = 0;

  for (const family of families) {
    totalListings += family.offers.length;

    // A model counts once per provider that offers it, so the provider filter's totals add up to
    // more than the model count — which is correct, and why the rail labels them separately.
    for (const providerId of new Set(family.offers.map(servingProviderId))) {
      byProvider[providerId] = (byProvider[providerId] ?? 0) + 1;
    }

    // Free-tier membership is "any provider offers this tier" — a model reachable for free through
    // one gateway belongs in the free list even if another gateway charges for it.
    for (const tier of new Set(family.offers.map((offer) => offer.freeTierType))) {
      byFreeTier[tier] = (byFreeTier[tier] ?? 0) + 1;
    }

    byCategory[family.category] = (byCategory[family.category] ?? 0) + 1;

    if (familyHasIssues(family)) issues += 1;
    else operational += 1;

    if (familyStatusObserved(family)) {
      observedTotal += 1;
      // The recommended provider's status is the family's headline, so it is what "operational"
      // means here — consistent with the badge the card shows.
      if (family.status === 'operational') operationalObserved += 1;
    }
  }

  return {
    byProvider,
    byFreeTier,
    byCategory,
    operational,
    issues,
    operationalObserved,
    observedTotal,
    totalFamilies: families.length,
    totalListings
  };
}