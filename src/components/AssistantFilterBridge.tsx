/**
 * The bridge between `CatalogFiltersProvider`'s state and the assistant.
 *
 * `App` renders `CatalogFiltersProvider` — a context provider cannot consume its own context, so
 * `App` literally cannot see the active filters, and the assistant needs them: "what am I looking
 * at" includes "provider: Groq, free tier only". The provider is the single owner of that state
 * (see its comment — two sibling catalogue instances caused this), so the honest way through is a
 * child inside the provider that reports its state upward and hands back a way to clear it.
 *
 * This renders no DOM. It exists because duplicating filter state in `App` would reintroduce the
 * exact bug the provider was built to fix, in a place nobody would think to look.
 */
import { useEffect, useRef } from 'react';
import { PROVIDERS } from '../data/providersData';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import type { SortKey } from '../hooks/useCatalogFilters';
import type { SiteContextFilters } from '../services/siteContext';

export interface AssistantFilterApi {
  /** Clear every active filter. */
  clearAllFilters: () => void;
  /** Apply one filter the assistant named. An unknown value does nothing at all. */
  setFilter: (field: string, value: string) => void;
  /** The current filter values, as the assistant's site context wants them. */
  snapshot: SiteContextFilters;
}

/**
 * @param onApi Called with the live filter API on mount and after every change. The ref pattern
 *   keeps the callback identity out of the effect's dependencies, so a parent that passes a fresh
 *   closure on each render does not cause a loop.
 */
export const AssistantFilterBridge: React.FC<{ onApi: (api: AssistantFilterApi) => void }> = ({
  onApi
}) => {
  const filters = useCatalogFilters();

  // The latest callback, kept in a ref that is assigned *in an effect* — assigning a ref during
  // render is exactly what the React hooks lint warns about, and it warns for a reason: a render
  // that is thrown away must not leave a half-updated callback behind.
  const latest = useRef(onApi);
  useEffect(() => {
    latest.current = onApi;
  }, [onApi]);

  // Report the live filter state upward after every render. The values are primitives, so the
  // snapshot is only new when a filter actually moved — a parent that re-renders for an unrelated
  // reason does not fire this again.
  const { selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy } = filters;

  /**
   * Apply one filter value the assistant named.
   *
   * `provider` is resolved against the provider list the rail itself renders, by id or by name and
   * case-insensitively — so "Groq", "groq" and "Groq" all land, and a provider nobody serves is a
   * no-op rather than a wrong one. The other fields are fixed vocabularies, already checked against
   * the rail's own values by `sanitizeAssistantAction` before this is reached; if one still slips
   * through, the hook simply holds a value no chip matches and the grid shows what it shows.
   */
  function setFilter(field: string, value: string) {
    switch (field) {
      case 'provider': {
        const wanted = value.trim().toLowerCase();
        const provider = PROVIDERS.find(
          (entry) => entry.id.toLowerCase() === wanted || entry.name.toLowerCase() === wanted
        );
        if (provider) filters.setSelectedProvider(provider.id);
        break;
      }
      case 'category':
        filters.setSelectedCategory(value);
        break;
      case 'freeTier':
        filters.setSelectedFreeTier(value);
        break;
      case 'status':
        filters.setSelectedStatus(value);
        break;
      case 'sort':
        filters.setSortBy(value as SortKey);
        break;
    }
  }

  useEffect(() => {
    latest.current({
      clearAllFilters: filters.clearAllFilters,
      setFilter,
      snapshot: { selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy }
    });
  });

  return null;
};
