// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModelDetailModal } from './ModelDetailModal';
import { makeModel, makeFamily, makeRttSamples } from '../test/makeModel';
import type { AIModel, ModelFamily } from '../types/model';

/**
 * The recommendation must survive the reader moving off it.
 *
 * The drawer opens on the recommended provider, but its whole purpose is comparison, so the reader
 * will click through the other providers. The risk is that doing so quietly replaces the
 * suggestion — the reader ends up looking at a slower, dearer gateway with nothing on screen
 * saying a better one exists.
 *
 * These tests click, so they need jsdom: `renderToString` never runs event handlers and therefore
 * cannot catch this class of bug.
 */

// React 19 requires this flag for `act` to flush updates synchronously.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const noop = () => {};

let container: HTMLDivElement | null = null;
let root: Root | null = null;

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

function mount(family: ModelFamily): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(
      <ModelDetailModal
        family={family}
        families={[family]}
        onClose={noop}
        onSelectFallback={noop}
        onProbeResult={noop}
        onMeasureModel={async () => ({ kind: 'no-key', reason: 'not used' })}
        isMeasuring={false}
        localServiceAvailable={false}
      />
    );
  });
  return container;
}

const click = (el: Element) => {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

/** Llama 3.3 70B on two gateways with different prices and round trips. */
const llamaOn = (
  id: string,
  providerId: AIModel['providerId'],
  providerName: string,
  input: number,
  output: number,
  rtt: number
): AIModel =>
  makeModel(
    {
      id,
      name: `${providerName}: Llama 3.3 70B`,
      shortName: `Llama 3.3 70B (${providerName})`,
      providerId,
      providerName,
      pricing: {
        freeTier: false,
        freeTierDescription: 'paid',
        inputPerMillion: input,
        outputPerMillion: output,
        priceSource: 'publisher'
      }
    },
    { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
  );

const twoProviders = () =>
  makeFamily(
    // Cheaper and faster, so this one is recommended.
    llamaOn('groq-llama-3.3-70b', 'groq', 'GroqCloud', 0.59, 0.79, 120),
    llamaOn('llama-3.3-70b-nim', 'nvidia_nim', 'NVIDIA NIM', 0.7, 0.9, 400)
  );

/** The "Use" button on the row for a given provider. */
const useButtonFor = (el: HTMLElement, providerName: string): HTMLButtonElement => {
  const row = [...el.querySelectorAll<HTMLTableRowElement>('.mp-offers__row')].find((candidate) =>
    candidate.textContent?.includes(providerName)
  );
  if (!row) throw new Error(`no offers row for ${providerName}`);
  const button = row.querySelector('button');
  if (!button) throw new Error(`no action button in the ${providerName} row`);
  return button;
};

describe('ModelDetailModal — switching providers', () => {
  it('opens on the recommended provider', () => {
    const el = mount(twoProviders());

    // The active row is the recommended one, so its button reads "Viewing" and the other "Use".
    expect(useButtonFor(el, 'GroqCloud').textContent).toContain('Viewing');
    expect(useButtonFor(el, 'NVIDIA NIM').textContent).toContain('Use');
    // Nothing to warn about while the reader is where we suggested.
    expect(el.textContent).not.toContain('You are viewing');
  });

  it('moves the detail sections to the provider the reader picks', () => {
    const el = mount(twoProviders());

    click(useButtonFor(el, 'NVIDIA NIM'));

    expect(useButtonFor(el, 'NVIDIA NIM').textContent).toContain('Viewing');
    expect(useButtonFor(el, 'GroqCloud').textContent).toContain('Use');
  });

  it('keeps the recommendation on screen, and offers a way back to it', () => {
    const el = mount(twoProviders());

    click(useButtonFor(el, 'NVIDIA NIM'));

    // The suggestion does not disappear just because a different row was clicked.
    expect(el.textContent).toContain('You are viewing');
    expect(el.textContent).toContain('The recommended provider is');
    expect(el.textContent).toContain('Switch to GroqCloud');
    // And the recommended row is still marked as such in the table itself.
    expect(el.textContent).toContain('Best');
  });

  it('returns to the recommendation when the reader accepts the suggestion', () => {
    const el = mount(twoProviders());
    click(useButtonFor(el, 'NVIDIA NIM'));

    const switchBack = [...el.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Switch to GroqCloud')
    );
    expect(switchBack).toBeDefined();
    click(switchBack!);

    expect(useButtonFor(el, 'GroqCloud').textContent).toContain('Viewing');
    expect(el.textContent).not.toContain('You are viewing');
  });
});
