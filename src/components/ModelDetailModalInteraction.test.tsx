// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModelDetailModal } from './ModelDetailModal';
import { makeModel, makeFamily, makeFamilyOf, makeRttSamples } from '../test/makeModel';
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
        userKeys={{}}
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

/**
 * The bar chart's resolution.
 *
 * A fixed one-minute bucket put five measurements taken inside forty seconds into a single bar,
 * and a single bar cannot show a range — which is the only reason the chart exists. These click
 * the series tabs, so they need jsdom.
 */
describe('ModelDetailModal — the bar chart bucket size', () => {
  /** Five real inference samples, ten seconds apart, over forty seconds. */
  const measuredFiveTimes = () => {
    const base = Date.UTC(2026, 9, 11, 9, 0, 0);
    const samples = [0, 1, 2, 3, 4].map((index) => ({
      at: new Date(base + index * 10_000).toISOString(),
      ttftMs: 300 + index * 50,
      totalMs: 900 + index * 50,
      outputTokens: 40,
      tokensEstimated: false,
      tokensPerSec: 30 + index,
      decodeWindowMs: 1200,
      costUsd: null,
      modelId: 'measured-model'
    }));

    return makeModel(
      { id: 'measured-model' },
      { inferenceSamples: samples, ttftMs: 500, tokensPerSec: 34, probed: true }
    );
  };

  const ttftTab = (el: HTMLElement): HTMLButtonElement => {
    const button = [...el.querySelectorAll('button')].find(
      (candidate) => candidate.textContent?.trim() === 'TTFT'
    );
    if (!button) throw new Error('no TTFT tab in the drawer');
    return button;
  };

  /** One max-marker circle is drawn per bucket, so this is the bar count. */
  const barCount = (el: HTMLElement): number =>
    el.querySelectorAll('.mp-perf__chart svg circle').length;

  it('narrows the bucket so every measurement gets its own bar', () => {
    const el = mount(makeFamilyOf(measuredFiveTimes()));

    click(ttftTab(el));

    // Five readings over forty seconds, so the axis is 40s and the bucket is 10s — not a minute.
    expect(el.textContent).toContain('x axis: elapsed time');
    expect(el.textContent).toContain('40s from first reading to last');
    expect(el.textContent).toContain('bars are 10s');

    // One bar per reading. A fixed minute bucket drew exactly one.
    expect(barCount(el)).toBe(5);
  });

  it('states the elapsed span for the decode-speed series too', () => {
    const el = mount(makeFamilyOf(measuredFiveTimes()));

    click(
      [...el.querySelectorAll('button')].find(
        (candidate) => candidate.textContent?.trim() === 'Tokens/s'
      )!
    );

    expect(el.textContent).toContain('x axis: elapsed time');
    expect(barCount(el)).toBe(5);
  });

  it('draws no bars before anything has been measured', () => {
    const el = mount(makeFamilyOf(makeModel()));

    click(ttftTab(el));

    expect(barCount(el)).toBe(0);
    expect(el.textContent).not.toContain('x axis: elapsed time');
  });
});
