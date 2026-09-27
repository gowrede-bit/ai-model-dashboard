import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { MODELS_DATA } from './data/modelsData';

/** React escapes these five characters in text and attribute output. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Render smoke test.
 *
 * Renders the real component tree against the real seed data using `react-dom/server`, which
 * needs no DOM. Effects do not run here, so this does not exercise probing, but it does prove
 * the whole tree renders without throwing, that the catalogue reaches the page, and that the
 * retracted claims stay retracted.
 */
describe('App render', () => {
  const html = renderToString(<App />);

  it('renders the shell and all four tab labels', () => {
    expect(html).toContain('ModelPulse AI');
    expect(html).toContain('Model Catalog');
    expect(html).toContain('Fallback Router');
    expect(html).toContain('Multi-Model Playground');
    expect(html).toContain('Free Quota');
  });

  it('renders every seeded model', () => {
    // A model that silently fails to reach the page is invisible in a type check. Names are
    // compared in escaped form because React entity-encodes characters such as `&`.
    for (const model of MODELS_DATA) {
      expect(html, model.id).toContain(escapeHtml(model.name));
    }
  });

  it('does not render the retracted telemetry claims', () => {
    // Regression guard for the honesty fixes: the cadence was never 60 FPS, and nothing in the
    // app measures uptime.
    expect(html).not.toContain('60 FPS');
    expect(html).not.toContain('Uptime Health');
    expect(html).not.toContain('Live API Data Verified');
  });

  it('labels the hand-written example incident as not live', () => {
    // Effects do not run under server rendering, so the seed incident is what is on screen.
    expect(html).toContain('EXAMPLE INCIDENT');
    expect(html).not.toContain('ACTIVE PROVIDER INCIDENT');
  });

  it('renders a sparkline placeholder on every unprobed model card', () => {
    // The catalogue ships with empty rttHistory, so each card must draw the explicit empty state
    // rather than a fabricated line or nothing at all.
    const placeholders = html.match(/awaiting probe/g) ?? [];
    expect(placeholders.length).toBe(MODELS_DATA.length);
    expect(html).toContain('Provider gateway round trip: no samples yet');
  });

  it('labels gateway RTT rather than claiming a per-model measurement', () => {
    expect(html).toContain('Gateway latency');
  });

  it('renders an em dash, not a number, for metrics that were never measured', () => {
    // Every seed model ships unprobed, so no throughput figure can legitimately appear.
    expect(html).toContain('—');
    expect(html).not.toMatch(/\d+\s*t\/s/);
  });

  it('reports the operational share as unknown before any status is observed', () => {
    expect(html).toContain('Operational (observed)');
  });
});
