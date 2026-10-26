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

  const { selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy } = filters;

  /**
   * The filter setters read through a ref.
   *
   * `CatalogFiltersProvider` builds a **new context object on every render** — it is not
   * memoised — so `clearAllFilters` and any wrapper around the setters is a fresh function each
   * time. Depending on those in the effect below re-fires it on every render of the provider,
   * and since the parent stores the API in state, that is a loop: React's "Maximum update depth
   * exceeded", ~15 times a page load, and while it thrashes, state updates get dropped — Escape
   * with the assistant open did nothing because the close was one of the dropped updates.
   *
   * So the effect depends on the five filter *values* only, and the functions are read from the
   * ref, which is refreshed after every render. The identity question disappears; only a real
   * filter change can fire the report.
   */
  const liveFilters = useRef(filters);
  useEffect(() => {
    liveFilters.current = filters;
  });

  /**
   * Apply one filter value the assistant named.
   *
   * `provider` is resolved against the provider list the rail itself renders, by id or by name and
   * case-insensitively — so "Groq", "groq" and "Groq" all land, and a provider nobody serves is a
   * no-op rather than a wrong one. The other fields are fixed vocabularies, already checked against
   * the rail's own values by `sanitizeAssistantAction` before this is reached; if one still slips
   * through, the hook simply holds a value no chip matches and the grid shows what it shows.
   */
  const setFilter = (field: string, value: string) => {
    const f = liveFilters.current;
    switch (field) {
      case 'provider': {
        const wanted = value.trim().toLowerCase();
        const provider = PROVIDERS.find(
          (entry) => entry.id.toLowerCase() === wanted || entry.name.toLowerCase() === wanted
        );
        if (provider) f.setSelectedProvider(provider.id);
        break;
      }
      case 'category':
        f.setSelectedCategory(value);
        break;
      case 'freeTier':
        f.setSelectedFreeTier(value);
        break;
      case 'status':
        f.setSelectedStatus(value);
        break;
      case 'sort':
        f.setSortBy(value as SortKey);
        break;
    }
  };

  // Report the live filter state upward. Fires when a filter value actually moves — and only then.
  useEffect(() => {
    const f = liveFilters.current;
    latest.current({
      clearAllFilters: f.clearAllFilters,
      setFilter,
      snapshot: { selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy }
    });
  }, [selectedProvider, selectedFreeTier, selectedCategory, selectedStatus, sortBy]);

  return null;
};
