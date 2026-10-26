import React, { useState, type ReactNode } from 'react';
import {
  CatalogFiltersContext,
  type CatalogFilters,
  type SortKey,
  type ViewMode
} from './useCatalogFilters';

interface CatalogFiltersProviderProps {
  /**
   * Owned by `App` because the header search box writes to it. Passed through so the provider
   * can derive `hasActiveFilters` from the same value the grid filters on.
   */
  searchQuery: string;
  /**
   * Filter values to open with. Defaults to "everything, recommended order".
   *
   * Exists so a surface can be rendered in a known state — a future deep link that opens the
   * catalogue with one provider already selected, and tests that need to assert both surfaces
   * agree on a non-default filter.
   */
  initialFilters?: Partial<
    Pick<
      CatalogFilters,
      | 'selectedProvider'
      | 'selectedFreeTier'
      | 'selectedCategory'
      | 'selectedStatus'
      | 'showRetired'
      | 'sortBy'
      | 'viewMode'
    >
  >;
  children: ReactNode;
}

/**
 * The single owner of catalogue filter state.
 *
 * This exists because `App` renders the catalogue as **two sibling `<ModelCatalog>` instances** —
 * `variant="rail"` in the `<aside>` and `variant="main"` in the `<main>`. When `ModelCatalog` owned
 * the state itself, each instance got its own `useState` and therefore its own context provider,
 * so a click in the rail updated the rail's private copy and the data grid never saw it. The rail
 * highlighted "Coding" while the grid went on showing all 154 models.
 *
 * A context provider is only shared if it sits *above* both consumers. Hence this component, which
 * `App` wraps around the rail and the main stage together.
 *
 * `useCatalogFilters` deliberately throws when no provider is present, so this cannot silently
 * regress into per-instance state again — a test that forgets to wrap fails loudly instead.
 */
export const CatalogFiltersProvider: React.FC<CatalogFiltersProviderProps> = ({
  searchQuery,
  initialFilters,
  children
}) => {
  const [selectedProvider, setSelectedProvider] = useState<string>(initialFilters?.selectedProvider ?? 'all');
  const [selectedFreeTier, setSelectedFreeTier] = useState<string>(initialFilters?.selectedFreeTier ?? 'all');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialFilters?.selectedCategory ?? 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilters?.selectedStatus ?? 'all');
  const [showRetired, setShowRetired] = useState<boolean>(initialFilters?.showRetired ?? false);
  const [sortBy, setSortBy] = useState<SortKey>(initialFilters?.sortBy ?? 'recommended');
  const [viewMode, setViewMode] = useState<ViewMode>(initialFilters?.viewMode ?? 'grid');

  const hasActiveFilters =
    selectedProvider !== 'all' ||
    selectedFreeTier !== 'all' ||
    selectedCategory !== 'all' ||
    selectedStatus !== 'all' ||
    showRetired ||
    searchQuery.trim() !== '';

  const clearAllFilters = () => {
    setSelectedProvider('all');
    setSelectedFreeTier('all');
    setSelectedCategory('all');
    setSelectedStatus('all');
    setShowRetired(false);
  };

  const value: CatalogFilters = {
    selectedProvider,
    setSelectedProvider,
    selectedFreeTier,
    setSelectedFreeTier,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    showRetired,
    setShowRetired,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    hasActiveFilters,
    clearAllFilters
  };

  return (
    <CatalogFiltersContext.Provider value={value}>{children}</CatalogFiltersContext.Provider>
  );
};
