/**
 * Shared filter state for the catalogue.
 *
 * The catalogue now spans two surfaces — the persistent left side rail and the
 * data grid on the right. State has to live in one place so that a click in the
 * rail updates the grid (and vice-versa) without coordination.
 */
import { createContext, useContext } from 'react';
import type { ModelFamily } from '../types/model';
import { servingProviderId } from '../services/apiProber';
import { familyLifecycle, isHealthIssue } from '../services/modelLifecycle';
import { KNOWN_FREE_TIERS } from '../services/metricSelectors';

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
  /**
   * Retired rows are history, not candidates, so they are hidden by default. The toggle lives
   * here rather than in one catalogue surface because the rail and the grid must agree on it.
   */
  showRetired: boolean;
  setShowRetired: (v: boolean) => void;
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
  /**
   * The models reachable through **any** known-free tier.
   *
   * The number the "All free" filter produces, counted the same way the filter counts: a model
   * free on one gateway and paid on another is free, and is counted **once**. The rail's chip used
   * to add the tier counts together, which counted a model twice when it was free on two
   * gateways and included the models whose tier is *not published* — so the chip and the click
   * disagreed.
   */
  freeModels: number;
  /** Lifecycle counts. `retired` is always the full set, including rows hidden by default. */
  retired: number;
  deprecated: number;
  unverified: number;
  /** Models with an *observed* operational status and no known health fault. */
  operationalObserved: number;
  observedTotal: number;
  /** Visible models that are neither observed operational nor known to have a fault. */
  unknown: number;
  /** Models in the catalogue, and the provider listings behind them. */
  totalFamilies: number;
  totalListings: number;
}

export interface CatalogDerived {
  counts: CatalogCounts;
  /**
   * The models that exist only because this reader holds keys for their gateways.
   *
   * The catalogue is reader-specific — a browser holding a key can read that gateway's own
   * model list — so the totals differ between browsers by exactly these models. The rail says
   * so rather than letting two browsers disagree silently.
   */
  keyedCatalogue?: { models: number; providers: string[] };
  /** True while the registry merge or the provider discovery has not landed yet. */
  cataloguePending?: boolean;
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
 * Whether a model should be surfaced as having problems.
 *
 * Only a health fault counts. `deprecated` is a publisher lifecycle fact, not an outage; treating
 * it as one is what put retired models under "Outages / degraded" and made the page's operational
 * percentage fall for a reason the reader could not see.
 *
 * True when **any** provider offering it has a health fault. Using the recommended provider alone
 * would hide a model whose best option is healthy but whose alternatives are down — and the
 * alternatives are exactly what the family view just made visible, so filtering them out of the
 * "outages" list would be a step backwards.
 */
export function familyHasIssues(family: ModelFamily): boolean {
  return family.offers.some((offer) => isHealthIssue(offer.status));
}

/** Whether a model has an *observed* status: a completed probe or a status-feed report. */
export function familyStatusObserved(family: ModelFamily): boolean {
  return family.offers.some((offer) => offer.metrics.probed || offer.metrics.statusFromFeed);
}

/**
 * Whether a model is **observed operational**: a real probe or feed reported the headline
 * provider operational, no offer has a health fault, and the publisher has not retired it.
 *
 * A registry-merged row arrives with an assumed `status: 'operational'` and
 * `metrics.probed: false` (see `toDiscoveredModel`). That assumption is not evidence, so it must
 * not be counted as operational — otherwise the rail claimed 653 operational models while the
 * status header said only 21 had ever been observed. Those rows are `unknown` below.
 *
 * ## Why an `unverified` row can still be operational
 *
 * The lifecycle answers "is this a current choice", and only the **publisher** can retire a
 * model. `unverified` says the row's *facts* have not been checked against the publisher's own
 * model list — which is true of every row the catalogue reads from a gateway rather than from
 * the publisher. It is not a statement about the status, and it must not veto one.
 *
 * It used to: the rail counted a model as operational only when its lifecycle was `active` or
 * `preview`, so a row whose card read **"Operational · reported by the official status feed"**
 * sat in **Status unknown** — the rail disagreeing with the card in the same screenshot. The
 * publisher's verdict (retired, deprecated) still wins; nothing else does.
 */
export function familyIsOperational(family: ModelFamily): boolean {
  const lifecycle = familyLifecycle(family);
  if (lifecycle === 'retired' || lifecycle === 'deprecated') return false;
  if (!familyStatusObserved(family)) return false;
  if (familyHasIssues(family)) return false;
  return family.status === 'operational';
}

/**
 * Counts for the filter rail, over **models** rather than listings.
 *
 * Every count is now a count of cards, because that is what the reader sees in the grid. The
 * provider counts are the exception in meaning if not in form: they answer "how many models can I
 * reach through this provider", which is the question the provider filter asks.
 */
export function computeCatalogCounts(families: ModelFamily[], includeRetired = false): CatalogCounts {
  const byProvider: Record<string, number> = {};
  const byFreeTier: Record<string, number> = { all: 0 };
  const byCategory: Record<string, number> = { all: 0 };
  let operational = 0;
  let issues = 0;
  let unknown = 0;
  let freeModels = 0;
  let retired = 0;
  let deprecated = 0;
  let unverified = 0;
  let operationalObserved = 0;
  let observedTotal = 0;
  let totalListings = 0;

  for (const family of families) {
    totalListings += family.offers.length;
    const lifecycle = familyLifecycle(family);

    if (lifecycle === 'retired') retired += 1;
    if (lifecycle === 'deprecated') deprecated += 1;
    if (lifecycle === 'unverified') unverified += 1;

    // Facet counts describe the rows the reader can currently see. Counting a hidden retired row
    // under a provider would send them to an empty grid and make the count look wrong.
    if (lifecycle === 'retired' && !includeRetired) continue;

    byFreeTier.all = (byFreeTier.all ?? 0) + 1;
    byCategory.all = (byCategory.all ?? 0) + 1;

    // A model counts once per provider that offers it, so the provider filter's totals add up to
    // more than the model count — which is correct, and why the rail labels them separately.
    for (const providerId of new Set(family.offers.map(servingProviderId))) {
      byProvider[providerId] = (byProvider[providerId] ?? 0) + 1;
    }

    // Free-tier membership is "any provider offers this tier" — a model reachable for free through
    // one gateway belongs in the free list even if another gateway charges for it.
    const tiers = new Set(family.offers.map((offer) => offer.freeTierType));
    for (const tier of tiers) {
      byFreeTier[tier] = (byFreeTier[tier] ?? 0) + 1;
    }
    // The free set itself: a model free on *any* gateway is free, and it is counted once. The
    // same rule the "all free" filter applies, so the chip and the click agree.
    if ([...tiers].some((tier) => KNOWN_FREE_TIERS.includes(tier))) freeModels += 1;

    byCategory[family.category] = (byCategory[family.category] ?? 0) + 1;

    // The three status rows must partition the visible catalogue, or their numbers read as
    // broken. `operational` is observed evidence, not the assumed status a registry row
    // arrives with; `unknown` is everything neither observed operational nor faulty. That
    // includes lifecycle-unverified rows and active rows nobody has probed yet.
    const isOperational = familyIsOperational(family);
    if (isOperational) {
      operational += 1;
    } else if (familyHasIssues(family)) {
      issues += 1;
    } else {
      unknown += 1;
    }

    if (familyStatusObserved(family)) {
      observedTotal += 1;
      // The recommended provider's status is the family's headline, so it is what "operational"
      // means here — consistent with the badge the card shows. The same predicate as the row
      // keeps the header's numerator and the row's count from disagreeing.
      if (isOperational) operationalObserved += 1;
    }
  }

  return {
    byProvider,
    byFreeTier,
    freeModels,
    byCategory,
    operational,
    issues,
    unknown,
    retired,
    deprecated,
    unverified,
    operationalObserved,
    observedTotal,
    totalFamilies: families.length,
    totalListings
  };
}