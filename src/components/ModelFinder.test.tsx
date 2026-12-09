// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModelCatalog } from './ModelCatalog';
import { CatalogFiltersProvider } from '../hooks/CatalogFiltersProvider';
import { makeModel } from '../test/makeModel';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

/**
 * The model finder.
 *
 * The thing worth testing is not the dialog's looks. It is the number: the finder prints how many
 * models its answers would show, and that number has to equal the number the grid shows when the
 * reader applies them. The site's standing rule is that a number in a filter surface must equal
 * what you get when you click it, and this is the newest filter surface.
 *
 * So the test opens the finder, picks an answer, reads the number, applies it, and then reads the
 * grid's own count. They must be the same number — not "close", the same.
 */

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

function click(element: Element | null): void {
  if (!element) throw new Error('the element to click was not found');
  act(() => {
    (element as HTMLElement).click();
  });
}

describe('the model finder', () => {
  it('opens from the grid toolbar and counts every model by default', () => {
    const dom = mountCatalogPair(catalog());

    const findButton = Array.from(dom.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Find'
    );
    expect(findButton).toBeTruthy();

    click(findButton!);

    // The dialog is rendered into `document.body` — see the note in `ModelFinder` about the
    // transformed ancestor — so it is not inside the mounted container.
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    // Three models, none narrowed: the finder says three.
    expect(dialog!.textContent).toContain('3 models match these answers.');
  });

  it('prints the same number the grid shows after the answers are applied', () => {
    const dom = mountCatalogPair(catalog());

    click(
      Array.from(dom.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Find')!
    );

    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    const coding = Array.from(dialog.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Coding'
    );
    click(coding!);

    // The finder says one model matches, before anything is applied.
    expect(dialog.textContent).toContain('1 model matches these answers.');

    click(
      Array.from(dialog.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Show 1 model'
      )!
    );

    // And the grid now shows exactly that one model.
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    const main = dom.querySelector('main') as HTMLElement;
    expect(main.textContent).toContain('1 of 3 models');
  });

  it('says so when nothing matches, instead of applying an empty view', () => {
    const dom = mountCatalogPair(catalog());

    click(
      Array.from(dom.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Find')!
    );

    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    click(
      Array.from(dialog.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Observed working right now')
      )!
    );

    // No model in the fixture has been probed, so nothing is *observed* working. The finder says
    // zero and refuses to apply it.
    expect(dialog.textContent).toContain('0 models match these answers.');
    const apply = Array.from(dialog.querySelectorAll('button')).find((b) =>
      b.textContent?.trim().startsWith('Show 0')
    ) as HTMLButtonElement;
    expect(apply.disabled).toBe(true);
  });
});
