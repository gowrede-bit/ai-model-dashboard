/**
 * Shared filter state for the catalogue.
 *
 * The catalogue now spans two surfaces — the persistent left side rail and the
 * data grid on the right. State has to live in one place so that a click in the
 * rail updates the grid (and vice-versa) without coordination.
 */
import { createContext, useContext } from 'react';
import type { AIModel } from '../types/model';

export type SortKey = 'recommended' | 'speed' | 'context' | 'latency';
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
export function computeGatewaySeriesSize(models: AIModel[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const model of models) {
    counts[model.providerId] = (counts[model.providerId] ?? 0) + 1;
  }
  return counts;
}

export function computeCatalogCounts(models: AIModel[]): CatalogCounts {
  const byProvider: Record<string, number> = {};
  const byFreeTier: Record<string, number> = { all: models.length };
  const byCategory: Record<string, number> = { all: models.length };
  let operational = 0;
  let issues = 0;
  let operationalObserved = 0;
  let observedTotal = 0;
  for (const m of models) {
    byProvider[m.providerId] = (byProvider[m.providerId] ?? 0) + 1;
    byFreeTier[m.freeTierType] = (byFreeTier[m.freeTierType] ?? 0) + 1;
    byCategory[m.category] = (byCategory[m.category] ?? 0) + 1;
    if (m.status === 'operational') operational += 1;
    else issues += 1;
    if (m.metrics.probed || m.metrics.statusFromFeed) {
      observedTotal += 1;
      if (m.status === 'operational') operationalObserved += 1;
    }
  }
  return { byProvider, byFreeTier, byCategory, operational, issues, operationalObserved, observedTotal };
}