import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LiveSparkline } from './LiveSparkline';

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
