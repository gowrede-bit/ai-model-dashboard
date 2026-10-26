import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FastestModels } from './FastestModels';
import { makeModel } from '../test/makeModel';

/**
 * The ranking is the provenance contract's sharpest surface: a published throughput figure
 * quoted as a measurement would be indistinguishable from a real one in a list. These tests
 * pin the two rules — measured models are ranked fastest-first, and unmeasured models are
 * simply absent — plus the empty state's honesty about where readings come from.
 */

const noop = () => {};

function render(
  models: ReturnType<typeof makeModel>[],
  extra: Partial<React.ComponentProps<typeof FastestModels>> = {}
): string {
  const html = renderToString(
    <FastestModels models={models} onInspectModel={noop} {...extra} />
  );
  return html.replace(/<!-- -->/g, '');
}

/** A model with a measured stream: tokensPerSec set, like a real inference sample. */
function measured(id: string, name: string, tokensPerSec: number, ttftMs: number | null = null) {
  return makeModel(
    { id, name },
    {
      tokensPerSec,
      ttftMs,
      latencyMs: 120,
      probed: true,
      rttHistory: [],
      inferenceSamples: [
        {
          at: '2026-10-20T10:00:00.000Z',
          ttftMs: ttftMs ?? 200,
          totalMs: 1000,
          outputTokens: 40,
          tokensEstimated: false,
          tokensPerSec,
          decodeWindowMs: 800,
          costUsd: null,
          modelId: id
        }
      ]
    }
  );
}

describe('FastestModels', () => {
  it('explains what is missing and how to fill it, with no invented numbers', () => {
    const html = render([makeModel()]);
    expect(html).toContain('Nothing measured yet');
    // No row, no percentage, no figure anywhere — an empty ranking is the honest first visit.
    expect(html).not.toContain('mp-fast__grid');
    expect(html).not.toMatch(/\d+(\.\d+)?\s?t\/s/);
  });

  it('ranks measured models fastest first', () => {
    const models = [
      measured('slow', 'Slow Model', 40),
      measured('fast', 'Fast Model', 320),
      measured('mid', 'Mid Model', 120)
    ];
    const html = render(models);
    const fast = html.indexOf('Fast Model');
    const mid = html.indexOf('Mid Model');
    const slow = html.indexOf('Slow Model');
    expect(fast).toBeGreaterThan(-1);
    expect(mid).toBeGreaterThan(fast);
    expect(slow).toBeGreaterThan(mid);
    expect(html).toContain('320.0 t/s');
  });

  it('omits an unmeasured model entirely rather than ranking it at zero', () => {
    const models = [measured('fast', 'Fast Model', 300), makeModel({ id: 'unmeasured', name: 'Unmeasured' })];
    const html = render(models);
    expect(html).toContain('Fast Model');
    expect(html).not.toContain('Unmeasured');
    // And nothing anywhere claims 0 t/s for the missing one. (A preceding digit is part of the
    // measured reading — 300.0 t/s — so the pattern demands a non-digit before the zero.)
    expect(html).not.toMatch(/(?:^|[^0-9.])0\.0 t\/s/);
  });

  /**
   * The action has to be *in* the tab. Shipping it only in the header is what made the tab look
   * broken on first visit: the ranking was empty, the explanation said "press a button in the
   * header", and nothing on the page was pressable.
   */
  describe('the measure action', () => {
    it('offers the batch action inside the empty state, with the real count', () => {
      const html = render([makeModel()], { onMeasureAll: noop, measurableCount: 20 });
      expect(html).toContain('mp-fast__empty-action');
      expect(html).toContain('Measure 20 free models');
      expect(html).toContain('20 free models are ready to measure right now');
    });

    it('says a key is the blocker when nothing is measurable', () => {
      const html = render([makeModel()], { onMeasureAll: noop, measurableCount: 0 });
      // Still pressable — the reason is the payload, not a disabled control.
      expect(html).toContain('Measure free models');
      expect(html).toContain('Add a provider key under');
      expect(html).not.toContain('ready to measure right now');
    });

    it('reports the run in flight instead of inviting a second one', () => {
      const html = render([makeModel()], {
        onMeasureAll: noop,
        measurableCount: 20,
        isMeasuringAll: true
      });
      expect(html).toContain('Measuring…');
      expect(html).toContain('disabled');
    });

    it('renders no action at all when the caller supplies no handler', () => {
      // The component is used in tests and static renders without one; it must not invent a
      // button that does nothing.
      const html = render([makeModel()]);
      expect(html).not.toContain('mp-fast__empty-action');
      expect(html).not.toContain('Measure 20 free models');
    });

    it('offers a top-up action beside the table once a ranking exists', () => {
      const html = render([measured('fast', 'Fast Model', 300)], {
        onMeasureAll: noop,
        measurableCount: 7
      });
      expect(html).toContain('mp-fast__grid');
      expect(html).toContain('Measure 7 free models');
      // ...but not the empty-state wrapper, which only exists when the table does not.
      expect(html).not.toContain('mp-fast__empty-action');
    });
  });

  it('drops a zero or negative throughput as no reading', () => {
    // A zero is not a slow model — it is no measurement. Same rule as the selector.
    const zero = makeModel({ id: 'zero', name: 'Zero Model' }, { tokensPerSec: 0 });
    const html = render([zero]);
    expect(html).toContain('Nothing measured yet');
    expect(html).not.toContain('Zero Model');
  });

  it('shows the sample count behind each row', () => {
    const html = render([measured('fast', 'Fast Model', 300)]);
    // The count rides in the row so a single reading cannot read like a stable figure.
    expect(html).toMatch(/title="Real streams recorded on this machine[^"]*"/);
  });

  it('shows measured supporting readings and an em dash for the rest', () => {
    const html = render([measured('fast', 'Fast Model', 300, 180)]);
    expect(html).toContain('180ms');
    // RTT was set in the fixture; price is not published by the fixture, so it says so rather
    // than rendering a number.
    expect(html).toContain('Not published');
  });

  it('states that a quality-weighted ranking awaits recorded scores', () => {
    const html = render([measured('fast', 'Fast Model', 300)]);
    expect(html).toContain('cost per point of benchmark score');
    expect(html).toContain('none are recorded yet');
  });
});
