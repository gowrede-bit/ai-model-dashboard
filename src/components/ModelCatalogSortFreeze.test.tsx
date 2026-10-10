// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel, makeRttSamples } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import type { AIModel, ProviderId } from '../types/model';

/**
 * Readings now arrive one gateway at a time, so the default RTT sort would re-order the grid
 * continuously for the ~12s a sweep takes — cards visibly swapping places under the reader's
 * cursor. `sortFrozen` holds the order steady while a sweep runs, and releases it once at the end.
 *
 * The other half matters just as much: a change the *reader* makes must never be held back, or
 * clicking "sort by context" would appear to do nothing until the sweep finished.
 *
 * jsdom rather than `renderToString`: this is about what happens across re-renders, and the
 * server renderer has no second render to observe.
 */

// React 19 requires this flag for `act` to flush updates synchronously.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const noop = () => {};
const NAMES = ['Fast One', 'Slow One'];

let container: HTMLDivElement | null = null;
let root: Root | null = null;

/**
 * Render into the *same* root so React updates one component instance rather than mounting a new
 * one — the held order lives in that instance's state, so a fresh mount would defeat the test.
 */
function render(models: AIModel[], sortFrozen: boolean): void {
  act(() => {
    root!.render(
      <CatalogFiltersProvider searchQuery="">
        <ModelCatalog
          families={groupModelsIntoFamilies(models)}
          searchQuery=""
          variant="main"
          sortFrozen={sortFrozen}
          onInspectModel={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      </CatalogFiltersProvider>
    );
  });
}

function mount(models: AIModel[], sortFrozen: boolean): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  render(models, sortFrozen);
  return container;
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

/** Card names in the order the grid renders them. */
const cardOrder = (el: HTMLElement): string[] =>
  [...el.querySelectorAll<HTMLElement>('.mp-model-card')].map(
    (card) => NAMES.find((name) => card.textContent?.includes(name)) ?? '?'
  );

/** A probed model whose measured RTT is the only thing that differs. */
const probed = (
  providerId: ProviderId,
  name: string,
  rtt: number,
  contextWindow = 128000
): AIModel =>
  makeModel(
    { id: providerId, name, providerId, providerName: providerId, contextWindow },
    { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
  );

describe('grid order while a sweep is in progress', () => {
  it('holds the order steady as readings land, then re-sorts once the sweep ends', () => {
    // Default sort is measured RTT ascending, so Fast One leads.
    const el = mount([probed('groq', 'Fast One', 100), probed('mistral', 'Slow One', 500)], true);
    expect(cardOrder(el)).toEqual(['Fast One', 'Slow One']);

    // A later gateway answers and Fast One is now the slower of the two. Sorted, these would swap.
    render([probed('groq', 'Fast One', 900), probed('mistral', 'Slow One', 500)], true);

    // Frozen: the value changed but the card stayed put.
    expect(cardOrder(el)).toEqual(['Fast One', 'Slow One']);

    // Sweep over — the grid is free to re-sort, and does.
    render([probed('groq', 'Fast One', 900), probed('mistral', 'Slow One', 500)], false);
    expect(cardOrder(el)).toEqual(['Slow One', 'Fast One']);
  });

  it('still applies a sort the reader asks for while frozen', () => {
    const el = mount(
      [probed('groq', 'Fast One', 100, 8_000), probed('mistral', 'Slow One', 500, 200_000)],
      true
    );
    expect(cardOrder(el)).toEqual(['Fast One', 'Slow One']);

    // Largest context window first would put Slow One ahead. This is a reader action, not a
    // reading landing, so it must not wait for the sweep to finish.
    const select = el.querySelector<HTMLSelectElement>('#sort-select');
    expect(select).not.toBeNull();
    act(() => {
      select!.value = 'context';
      select!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(cardOrder(el)).toEqual(['Slow One', 'Fast One']);
  });

  it('keeps a model that appears mid-sweep rather than dropping it', () => {
    const el = mount([probed('groq', 'Fast One', 100)], true);
    expect(cardOrder(el)).toEqual(['Fast One']);

    render([probed('groq', 'Fast One', 100), probed('mistral', 'Slow One', 500)], true);

    // New arrivals go to the end of the frozen order; nothing is lost.
    expect(cardOrder(el)).toEqual(['Fast One', 'Slow One']);
  });
});
