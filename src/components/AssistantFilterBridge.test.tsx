// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { AssistantFilterBridge, type AssistantFilterApi } from './AssistantFilterBridge';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';

/**
 * The assistant's hand on the catalogue's filters.
 *
 * `set_filter` is the one action that changes *filtered state* rather than navigation, and the
 * value vocabulary lives entirely on the client — so this is where "the model asked for 100% Free"
 * has to become a real chip, and where an invented value has to become nothing at all.
 *
 * The snapshot the bridge reports upward is the same object the assistant's site context is built
 * from, which makes it the honest thing to assert against: if the filter moved, the next question
 * will see it.
 */

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
let root: Root | null = null;

/** Mounts only the provider and the bridge, and hands back the *latest* API. */
function mountBridge(): { api: () => AssistantFilterApi } {
  const holder: { current: AssistantFilterApi | null } = { current: null };

  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(
      (<CatalogFiltersProvider searchQuery="">
        <AssistantFilterBridge onApi={(api) => (holder.current = api)} />
      </CatalogFiltersProvider>) as ReactNode
    );
  });

  if (!holder.current) throw new Error('the bridge never reported an API');
  // The bridge re-reports after every render — that is how `App` keeps a live API rather than a
  // snapshot of mount-time state — so the test reads it the same way.
  return { api: () => holder.current! };
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

describe('AssistantFilterBridge.setFilter', () => {
  it('sets a fixed-vocabulary filter the rail offers', () => {
    const { api } = mountBridge();

    act(() => api().setFilter('freeTier', '100% Free'));
    expect(api().snapshot.selectedFreeTier).toBe('100% Free');

    act(() => api().setFilter('sort', 'price'));
    expect(api().snapshot.sortBy).toBe('price');
  });

  it('resolves a provider by name or id, case-insensitively', () => {
    const { api } = mountBridge();

    act(() => api().setFilter('provider', 'Groq'));
    expect(api().snapshot.selectedProvider).toBe('groq');

    act(() => api().setFilter('provider', 'ANTHROPIC'));
    expect(api().snapshot.selectedProvider).toBe('anthropic');
  });

  it('does nothing at all when the provider is not one the catalogue serves', () => {
    const { api } = mountBridge();

    act(() => api().setFilter('provider', 'anthropic'));
    const before = api().snapshot.selectedProvider;

    act(() => api().setFilter('provider', 'NotARealProvider'));
    // Unchanged: a wrong provider would show an empty grid and read as "the catalogue has none".
    expect(api().snapshot.selectedProvider).toBe(before);
  });

  it('clears one filter without disturbing the others', () => {
    const { api } = mountBridge();

    act(() => api().setFilter('category', 'coding'));
    act(() => api().setFilter('freeTier', 'all_free'));
    expect(api().snapshot.selectedCategory).toBe('coding');

    act(() => api().setFilter('category', 'all'));
    expect(api().snapshot.selectedCategory).toBe('all');
    expect(api().snapshot.selectedFreeTier).toBe('all_free');
  });
});
