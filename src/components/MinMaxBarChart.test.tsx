import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MinMaxBarChart, type MinMaxBucket } from './MinMaxBarChart';

/**
 * Where each bar lands.
 *
 * Every bucket draws exactly one max-marker circle, in bucket order, so its `cx` is the bar's x
 * coordinate. The baseline and the empty-state guide are plain `<line>`s with no circle, so they
 * cannot be mistaken for a bar.
 */
function barXs(html: string): number[] {
  return [...html.matchAll(/<circle cx="([\d.eE+-]+)"/g)].map((match) => Number(match[1]));
}

const bucket = (t: number, min: number, max: number): MinMaxBucket => ({ t, min, max });

/** React splits adjacent text nodes with `<!-- -->`; strip them before asserting on a sentence. */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

describe('MinMaxBarChart', () => {
  it('shows the empty label when there is nothing to plot', () => {
    const html = renderToString(<MinMaxBarChart data={[]} status="operational" />);
    expect(html).toContain('no readings yet');
    expect(barXs(html)).toEqual([]);
  });

  it('places each bar at its own timestamp rather than in an equal slot', () => {
    // The regression guard. These three buckets are an hour apart at the ends and one minute
    // apart at the start. Index spacing put the middle bar at the centre of the plot, which
    // drew a session measured twice in a minute and then an hour later as three even readings.
    const html = renderToString(
      <MinMaxBarChart
        data={[bucket(0, 100, 120), bucket(60_000, 100, 120), bucket(3_600_000, 100, 120)]}
        status="operational"
        width={400}
        height={110}
      />
    );

    const xs = barXs(html);
    expect(xs).toHaveLength(3);

    // Oldest to newest, left to right.
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);

    // The second reading is 1/60th of the way along, not half way.
    expect(xs[1]).toBeLessThan(xs[2] * 0.1);
    expect(xs[1]).not.toBeCloseTo(xs[2] / 2, 0);
  });

  it('draws a lone bucket in the middle of the box', () => {
    const html = renderToString(
      <MinMaxBarChart data={[bucket(0, 100, 120)]} status="operational" width={400} height={110} />
    );
    expect(barXs(html)).toEqual([200]);
  });

  it('falls back to equal slots when every bucket shares one timestamp', () => {
    // No span to lay out against. Stacking both bars on one x would hide one of them.
    const html = renderToString(
      <MinMaxBarChart
        data={[bucket(0, 1, 2), bucket(0, 3, 4)]}
        status="operational"
        width={400}
        height={110}
      />
    );

    const xs = barXs(html);
    expect(xs).toHaveLength(2);
    expect(xs[0]).not.toBe(xs[1]);
  });

  it('states the global min and max in the corners', () => {
    const html = renderToString(
      <MinMaxBarChart
        data={[bucket(0, 40, 120), bucket(60_000, 90, 310)]}
        status="operational"
        unit="ms"
      />
    );

    const text = visibleText(html);
    expect(text).toContain('MAX ');
    expect(text).toContain('310ms');
    expect(text).toContain('MIN ');
    expect(text).toContain('40ms');
  });
});
