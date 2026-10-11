import { describe, it, expect } from 'vitest';
import {
  sparklineDomainMax,
  sparklinePoints,
  sparklinePointsByTime,
  sharedDomainMax,
  seriesSpanMs,
  MIN_DOMAIN_MS,
  DOMAIN_STEP_MS,
  PAD_Y
} from './sparklineScale';

/** Vertical extent of a rendered series, in pixels. */
function verticalSpan(points: { y: number }[]): number {
  const ys = points.map((p) => p.y);
  return Math.max(...ys) - Math.min(...ys);
}

describe('sparklineDomainMax', () => {
  it('falls back to the minimum domain when there is nothing to plot', () => {
    expect(sparklineDomainMax([])).toBe(MIN_DOMAIN_MS);
  });

  it('never returns a domain below the minimum, so small values do not fill the chart', () => {
    expect(sparklineDomainMax([120, 140])).toBe(MIN_DOMAIN_MS);
  });

  it('rounds the peak up to the next step', () => {
    // ceil(1400 / 250) * 250 = 1500
    expect(sparklineDomainMax([300, 1400])).toBe(1500);
  });

  it('leaves a peak that already sits on a step unchanged', () => {
    expect(sparklineDomainMax([1500])).toBe(1500);
    expect(sparklineDomainMax([1000])).toBe(1000);
  });

  it('grows to fit a peak above the step size', () => {
    expect(sparklineDomainMax([4000])).toBe(4000);
    expect(sparklineDomainMax([4000])).toBeGreaterThan(DOMAIN_STEP_MS);
  });
});

describe('sparklinePoints', () => {
  it('anchors the domain at zero rather than to the window minimum', () => {
    // A zero reading sits on the bottom edge of the padded band, not floating mid-chart.
    const [only] = sparklinePoints([0], 100, 32, 500);
    expect(only.y).toBe(28);
  });

  it('gives a low-variance series a much smaller vertical span than a high-variance one', () => {
    // This is the regression guard. Window-relative scaling made both of these render at full
    // amplitude, so normal jitter was indistinguishable from a failing gateway.
    const jitter = sparklinePoints([120, 140], 100, 32, sparklineDomainMax([120, 140]));
    const outage = sparklinePoints([300, 1400], 100, 32, sparklineDomainMax([300, 1400]));

    expect(verticalSpan(jitter)).toBeLessThan(2);
    expect(verticalSpan(outage)).toBeGreaterThan(15);
  });

  it('maps the same value to the same y regardless of its neighbours', () => {
    // Stable scaling: a value's position depends on the domain, not on the other samples.
    const a = sparklinePoints([500, 500], 100, 32, 1000);
    const b = sparklinePoints([50, 500], 100, 32, 1000);

    expect(a[0].y).toBeCloseTo(b[1].y, 6);
  });

  it('spreads points across the full plot width, oldest first', () => {
    // This is the *fallback* mapping, for a caller with no timestamps to plot. It is only correct
    // when the readings are evenly spaced; `sparklinePointsByTime` is the one the charts use.
    const points = sparklinePoints([100, 200, 300], 200, 32, 1000);
    expect(points.map((p) => p.x)).toEqual([0, 100, 200]);
  });

  it('clamps a value above the domain to the top edge instead of drawing outside the box', () => {
    const [over] = sparklinePoints([9999], 100, 32, 500);
    expect(over.y).toBe(4);
  });

  it('handles a single sample without dividing by zero', () => {
    const points = sparklinePoints([250], 100, 32, 500);
    expect(points).toHaveLength(1);
    expect(Number.isFinite(points[0].x)).toBe(true);
    expect(Number.isFinite(points[0].y)).toBe(true);
  });
});

describe('sparklinePointsByTime', () => {
  const at = (at: number, value: number) => ({ at, value });

  it('places the oldest reading at 0 and the newest at the plot width', () => {
    const points = sparklinePointsByTime([at(1000, 100), at(5000, 200), at(9000, 300)], 200, 32, 1000);
    expect(points.map((p) => p.x)).toEqual([0, 100, 200]);
  });

  it('puts an unevenly spaced reading where its timestamp falls, not in an equal slot', () => {
    // The regression guard. Three readings at 0s, 0.5s and 10s are three readings at 0s, 5s and
    // 10s under index spacing — so a burst of pings drew exactly like a steady sweep, and the
    // gap that followed it was invisible.
    const points = sparklinePointsByTime([at(0, 100), at(500, 200), at(10_000, 300)], 200, 32, 1000);
    expect(points.map((p) => p.x)).toEqual([0, 10, 200]);
    // Index spacing would have put the middle reading at the midpoint of the plot.
    expect(points[1].x).not.toBe(100);
  });

  it('falls back to even spacing when every reading shares one timestamp', () => {
    // There is no elapsed time to plot against, and collapsing all three onto x=0 would hide two
    // readings that really were taken.
    const points = sparklinePointsByTime([at(7000, 100), at(7000, 200), at(7000, 300)], 200, 32, 1000);
    expect(points.map((p) => p.x)).toEqual([0, 100, 200]);
  });

  it('orders the readings oldest-first whatever order they arrive in', () => {
    const points = sparklinePointsByTime([at(9000, 300), at(1000, 100), at(5000, 200)], 200, 32, 1000);
    expect(points.map((p) => p.x)).toEqual([0, 100, 200]);
  });

  it('drops a reading whose timestamp cannot be placed instead of emitting NaN', () => {
    const points = sparklinePointsByTime([at(Number.NaN, 100), at(0, 200), at(1000, 300)], 200, 32, 1000);
    expect(points).toHaveLength(2);
    expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  });

  it('maps values to y exactly as the index-spaced plotter does', () => {
    // Only the horizontal axis changed. A reading must still sit at the same height, or a shared
    // card axis stops being comparable across the grid.
    const byTime = sparklinePointsByTime([at(0, 250), at(1000, 250)], 100, 32, 500);
    const byIndex = sparklinePoints([250, 250], 100, 32, 500);
    expect(byTime.map((p) => p.y)).toEqual(byIndex.map((p) => p.y));
    // y = 32 - PAD_Y - (250 / 500) * (32 - 2 * PAD_Y) = 16.
    expect(byTime[0].y).toBe(16);
  });

  it('handles a single reading without dividing by zero', () => {
    const points = sparklinePointsByTime([at(1000, 250)], 200, 32, 500);
    expect(points).toHaveLength(1);
    expect(Number.isFinite(points[0].x)).toBe(true);
  });

  it('returns nothing for an empty series', () => {
    expect(sparklinePointsByTime([], 200, 32, 500)).toEqual([]);
  });
});

describe('seriesSpanMs', () => {
  it('reports no span when there is no elapsed time to state', () => {
    // One reading spans nothing, and neither do several sharing a timestamp. Both are null
    // rather than 0, so the UI omits the line instead of printing "over 0ms".
    expect(seriesSpanMs([])).toBeNull();
    expect(seriesSpanMs([1000])).toBeNull();
    expect(seriesSpanMs([1000, 1000])).toBeNull();
  });

  it('is the interval between the earliest and latest reading', () => {
    expect(seriesSpanMs([5000, 1000, 9000])).toBe(8000);
  });

  it('ignores timestamps that are not finite', () => {
    expect(seriesSpanMs([1000, Number.NaN, 5000])).toBe(4000);
    expect(seriesSpanMs([Number.NaN])).toBeNull();
  });
});

describe('sharedDomainMax', () => {
  it('falls back to the floor when nothing has been probed', () => {
    expect(sharedDomainMax([])).toBe(MIN_DOMAIN_MS);
    expect(sharedDomainMax([[], []])).toBe(MIN_DOMAIN_MS);
  });

  it('keeps magnitude ordered across charts, unlike a per-series domain', () => {
    // The regression guard for the reported "every model shows the same graph".
    //
    // Each card used to scale to its own peak, so a gateway peaking at 500ms drew at y=7.3 and
    // one peaking at 2532ms drew at y=8.8 — *below* it. The README promises that "a line near the
    // top is a slow gateway", and only a shared axis delivers that.
    const shared = sharedDomainMax([[400, 500], [2100, 2532]]);
    const fast = sparklinePoints([425], 125, 30, shared)[0];
    const slow = sparklinePoints([2152], 125, 30, shared)[0];

    // Smaller y is higher on the chart.
    expect(slow.y).toBeLessThan(fast.y);
  });

  it('does not let one slow outlier flatten the rest of the catalogue', () => {
    // Six ordinary gateways and one 20x outlier. Anchoring the axis at the maximum would squash
    // every ordinary card into a couple of pixels; the cap pins the outlier to the top edge and
    // leaves the rest of the catalogue readable.
    const ordinary = [300, 350, 400, 450, 500, 550].map((peak) => [peak * 0.85, peak]);
    const shared = sharedDomainMax([...ordinary, [2100, 2532]]);

    const yAt = (value: number) => sparklinePoints([value], 125, 30, shared)[0].y;

    expect(yAt(255) - yAt(468)).toBeGreaterThan(3);
    expect(yAt(2532)).toBe(PAD_Y);
  });

  it('rounds the axis up to the step and never below the floor', () => {
    expect(sharedDomainMax([[80, 120]])).toBe(MIN_DOMAIN_MS);
    expect(sharedDomainMax([[2000, 2000]]) % DOMAIN_STEP_MS).toBe(0);
    expect(sharedDomainMax([[2000, 2000]])).toBeGreaterThan(MIN_DOMAIN_MS);
  });
});
