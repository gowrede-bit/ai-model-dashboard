import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LiveSparkline } from './LiveSparkline';

/**
 * The x coordinates of the drawn line, in order.
 *
 * The component emits two paths: the gradient area (which closes with `Z`) and the line itself.
 * Only the line's coordinates are wanted, so the closed one is filtered out rather than picked
 * by position — that way the assertion does not depend on which is rendered first.
 */
function lineXs(html: string): number[] {
  const paths = [...html.matchAll(/<path d="([^"]+)"/g)].map((match) => match[1]);
  const line = paths.find((d) => !d.includes('Z'));
  if (!line) return [];
  return [...line.matchAll(/[ML] ([\d.eE+-]+),/g)].map((match) => Number(match[1]));
}

/**
 * When the chart draws a line, a point, or nothing.
 *
 * History worth keeping: the original catalogue shipped a hardcoded `sparklineHistory` of 24
 * values, so every card drew a line. That was replaced with real measured samples, which start
 * empty — and the chart only drew a line at two or more. One sample therefore fell into the
 * *empty* state, so a model measured exactly once showed "awaiting probe" and its TTFT and
 * decode-speed charts looked blank despite a real reading existing. One sample is now drawn as a
 * point.
 */
describe('LiveSparkline', () => {
  it('shows the empty label when nothing has been measured', () => {
    const html = renderToString(<LiveSparkline data={[]} status="operational" />);
    expect(html).toContain('no readings yet');
    expect(html).not.toContain('<path d="M');
    expect(html).not.toContain('<circle');
  });

  it('honours a caller-supplied empty label', () => {
    const html = renderToString(
      <LiveSparkline data={[]} status="operational" emptyLabel="no measurements yet" />
    );
    expect(html).toContain('no measurements yet');
  });

  it('draws a point for a single reading rather than the empty placeholder', () => {
    // The regression guard for the blank-chart report: one sample must be visible.
    const html = renderToString(<LiveSparkline data={[120]} status="operational" />);
    expect(html).not.toContain('no readings yet');
    expect(html).toContain('<circle');
    // A single reading is not a trend, so no line is drawn.
    expect(html).not.toContain('<path d="M');
  });

  it('draws a line once there are at least two samples', () => {
    const html = renderToString(<LiveSparkline data={[120, 140, 130]} status="operational" />);
    expect(html).not.toContain('no readings yet');
    expect(html).toContain('<path d="M');
  });

  it('describes the series, its sample count and its range to assistive technology', () => {
    const html = renderToString(
      <LiveSparkline
        data={[120, 400]}
        status="operational"
        label="Time to first token"
        unit="ms"
      />
    );
    expect(html).toContain('Time to first token: 2 samples, range 120 to 400ms');
  });

  it('uses the singular for a single sample', () => {
    const html = renderToString(
      <LiveSparkline data={[120]} status="operational" label="Decode speed" unit=" t/s" />
    );
    expect(html).toContain('Decode speed: 1 sample, range 120 to 120 t/s');
  });

  it('plots readings against elapsed time when it is given timestamps', () => {
    // The regression guard. Both series hold the same three readings, so index spacing drew them
    // identically — a burst of pings was indistinguishable from a steady sweep.
    const steady = renderToString(
      <LiveSparkline data={[100, 100, 100]} times={[0, 5000, 10_000]} status="operational" />
    );
    const burst = renderToString(
      <LiveSparkline data={[100, 100, 100]} times={[0, 500, 10_000]} status="operational" />
    );

    // 130px wide: evenly spaced lands on the midpoint, a 0.5s reading does not.
    expect(lineXs(steady)).toEqual([0, 65, 130]);
    expect(lineXs(burst)).toEqual([0, 6.5, 130]);
    expect(lineXs(burst)[1]).toBeLessThan(lineXs(steady)[1]);
  });

  it('spaces readings evenly when it has no timestamps to plot', () => {
    const html = renderToString(<LiveSparkline data={[100, 100, 100]} status="operational" />);
    expect(lineXs(html)).toEqual([0, 65, 130]);
  });

  it('ignores a times array that does not line up with the data', () => {
    // A shorter or longer `times` cannot be paired with the readings, and pairing them by
    // position anyway would plot each value against the wrong moment.
    const html = renderToString(
      <LiveSparkline data={[100, 100, 100]} times={[0, 500]} status="operational" />
    );
    expect(lineXs(html)).toEqual([0, 65, 130]);
  });

  it('scales to its container when asked, so it cannot clip', () => {
    const html = renderToString(<LiveSparkline data={[120, 140]} status="operational" responsive />);
    expect(html).toContain('viewBox="0 0 130 32"');
    expect(html).not.toContain('width="130"');
  });

  it('puts the same value at the same height on every chart when given a shared axis', () => {
    // A grid of cards has to be readable across. With a per-series domain each chart is scaled to
    // its own peak, so the same reading lands at a different height on every card.
    // Dimensions match the catalogue card, so these are the coordinates that actually ship:
    // y = 30 - 4 - (500 / 1000) * 22 = 15.
    const single = renderToString(
      <LiveSparkline data={[500]} status="operational" width={125} height={30} domainMax={1000} />
    );
    const pair = renderToString(
      <LiveSparkline data={[120, 500]} status="operational" width={125} height={30} domainMax={1000} />
    );

    expect(single).toContain('cy="15"');
    expect(pair).toContain('cy="15"');

    // Without the shared axis the same reading is placed by the series' own peak instead, which
    // for a 500ms peak pins it to the top of the box.
    const auto = renderToString(
      <LiveSparkline data={[120, 500]} status="operational" width={125} height={30} />
    );
    expect(auto).not.toContain('cy="15"');
  });
});
