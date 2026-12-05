// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

/**
 * A real click in the rail must change what the grid shows.
 *
 * This is the regression guard for the reported bug: clicking a filter highlighted it in the
 * side rail while the grid kept showing all 154 models. Nothing in the DOM told the two apart
 * from a working app — the rail's own `aria-pressed` updated correctly, so every static
 * assertion about the rail passed. Only a click could expose it.
 *
 * The cause was state ownership: `App` mounts the catalogue as two sibling `<ModelCatalog>`
 * instances, and each one used to own its own `useState` plus its own context provider. A
 * provider is shared only when it sits above *both* consumers. `CatalogFiltersProvider` is now
 * that single owner, and these tests mount the two surfaces exactly as `App` does.
 *
 * These run under jsdom rather than `renderToString` because the thing being tested is a click.
 * `react-dom/server` never runs effects or event handlers, so it structurally cannot catch this
 * class of bug.
 */

// React 19 requires this flag for `act` to flush updates synchronously.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const noop = () => {};

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: ReactNode): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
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

const catalog = () => [
  makeModel({ id: 'coder', name: 'Qwen 2.5 Coder 32B', category: 'coding' }),
  makeModel({ id: 'reasoner', name: 'DeepSeek R1 70B', category: 'reasoning' }),
  makeModel({ id: 'chatter', name: 'Llama 3.3 70B', category: 'chat' })
];

/** Mounts the rail and the main stage as siblings, exactly as `App` does. */
function mountCatalogPair(models: ReturnType<typeof makeModel>[]): HTMLDivElement {
  return mount(
    <CatalogFiltersProvider searchQuery="">
      <aside className="mp-shell__rail">
        <ModelCatalog
          families={groupModelsIntoFamilies(models)}
          searchQuery=""
          variant="rail"
          onInspectModel={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      </aside>
      <main className="mp-shell__main">
        <ModelCatalog
          families={groupModelsIntoFamilies(models)}
          searchQuery=""
          variant="main"
          onInspectModel={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      </main>
    </CatalogFiltersProvider>
  );
}

const railChip = (el: HTMLElement, label: string): HTMLButtonElement => {
  const chip = [...el.querySelectorAll<HTMLButtonElement>('.mp-filter')].find(
    (button) => button.querySelector('.mp-filter__label')?.textContent?.trim() === label
  );
  if (!chip) throw new Error(`No rail chip labelled "${label}"`);
  return chip;
};

const click = (el: Element) => {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

describe('clicking a rail filter changes the grid', () => {
  it('filters the grid by capability', () => {
    const el = mountCatalogPair(catalog());

    expect(el.textContent).toContain('3 of 3 models');
    expect(el.textContent).toContain('DeepSeek R1 70B');

    click(railChip(el, 'Coding'));

    // The bug: this stayed at "3 of 3 models" with all three cards still rendered.
    expect(el.textContent).toContain('1 of 3 models');
    expect(el.textContent).toContain('Qwen 2.5 Coder 32B');
    expect(el.textContent).not.toContain('DeepSeek R1 70B');
    expect(el.textContent).not.toContain('Llama 3.3 70B');

    // The rail and the grid must agree — the rail chip reflects the same state.
    expect(railChip(el, 'Coding').getAttribute('aria-pressed')).toBe('true');
    expect(railChip(el, 'All capabilities').getAttribute('aria-pressed')).toBe('false');
  });

  it('filters the grid by provider, then clears back to everything', () => {
    const models = [
      makeModel({ id: 'a', name: 'Groq Llama', providerId: 'groq', providerName: 'Groq' }),
      makeModel({ id: 'b', name: 'Mistral Small', providerId: 'mistral', providerName: 'Mistral AI' })
    ];
    const el = mountCatalogPair(models);

    click(railChip(el, 'Mistral AI'));
    expect(el.textContent).toContain('1 of 2 models');
    expect(el.textContent).toContain('Mistral Small');
    expect(el.textContent).not.toContain('Groq Llama');

    click(railChip(el, 'All providers'));
    expect(el.textContent).toContain('2 of 2 models');
    expect(el.textContent).toContain('Groq Llama');
  });

  it('combines two filters rather than letting the second replace the first', () => {
    const models = [
      makeModel({ id: 'a', name: 'Groq Coder', providerId: 'groq', providerName: 'Groq', category: 'coding' }),
      makeModel({ id: 'b', name: 'Groq Chat', providerId: 'groq', providerName: 'Groq', category: 'chat' }),
      makeModel({ id: 'c', name: 'Mistral Coder', providerId: 'mistral', providerName: 'Mistral AI', category: 'coding' })
    ];
    const el = mountCatalogPair(models);

    click(railChip(el, 'Coding'));
    expect(el.textContent).toContain('2 of 3 models');

    // The rail labels providers from `PROVIDERS`, not from the model's `providerName` —
    // so `providerId: 'groq'` is labelled "GroqCloud" here.
    click(railChip(el, 'GroqCloud'));
    expect(el.textContent).toContain('1 of 3 models');
    expect(el.textContent).toContain('Groq Coder');
    expect(el.textContent).not.toContain('Mistral Coder');
    expect(el.textContent).not.toContain('Groq Chat');
  });

  it('filters the grid to exactly the count shown for Status unknown', () => {
    // The status rows are read as a partition, so a click must return the number next to the
    // row. Before the fix, the unobserved registry row was counted as operational while the
    // heading said no status had been observed — both the row and the grid were wrong.
    const models = [
      makeModel(
        { id: 'status-op', name: 'Observed Operational', lifecycle: 'active' },
        { probed: true, statusVerified: true }
      ),
      makeModel(
        { id: 'status-down', name: 'Observed Down', lifecycle: 'active', status: 'down' },
        { probed: true, statusVerified: true }
      ),
      makeModel({ id: 'status-unknown', name: 'Unobserved Registry Row', lifecycle: 'active' })
    ];
    const el = mountCatalogPair(models);

    const railCount = (label: string) =>
      Number(
        railChip(el, label).querySelector('.mp-filter__count')?.textContent?.trim() ?? NaN
      );

    expect(railCount('All statuses')).toBe(3);
    expect(railCount('Only operational')).toBe(1);
    expect(railCount('Outages / degraded')).toBe(1);
    const unknownCount = railCount('Status unknown');
    expect(unknownCount).toBe(1);

    click(railChip(el, 'Status unknown'));

    expect(el.textContent).toContain(`${unknownCount} of 3 models`);
    expect(el.textContent).toContain('Unobserved Registry Row');
    expect(el.textContent).not.toContain('Observed Operational');
    expect(el.textContent).not.toContain('Observed Down');
    expect(railChip(el, 'Status unknown').getAttribute('aria-pressed')).toBe('true');
  });

  it('filters the grid from the header search box as well', () => {
    // `searchQuery` is owned by App but flows through the same provider, so the grid must
    // honour it. A single shared owner is what makes both entry points work.
    const models = catalog();
    const el = mount(
      <CatalogFiltersProvider searchQuery="DeepSeek">
        <ModelCatalog
          families={groupModelsIntoFamilies(models)}
          searchQuery="DeepSeek"
          variant="main"
          onInspectModel={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      </CatalogFiltersProvider>
    );

    expect(el.textContent).toContain('1 of 3 models');
    expect(el.textContent).toContain('DeepSeek R1 70B');
    expect(el.textContent).not.toContain('Qwen 2.5 Coder 32B');
  });
});
