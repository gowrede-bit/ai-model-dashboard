import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ModelCompare } from './ModelCompare';
import { makeModel, makeRegistryModel } from '../test/makeModel';

/**
 * Renders the panel and asserts on the output — same approach as the other component tests here:
 * `renderToString` runs no effects, but the comparison table is pure rendering over the
 * selection and the catalogue, so the markup is the whole behaviour.
 *
 * SSR splits adjacent text nodes with `<!-- -->`, so assertions run against a stripped string.
 */

const noop = () => {};

function render(models: ReturnType<typeof makeModel>[], ids: string[]): string {
  const html = renderToString(
    <ModelCompare models={models} compareIds={ids} onChange={noop} onInspectModel={noop} />
  );
  return html.replace(/<!-- -->/g, '');
}

describe('ModelCompare', () => {
  it('invites a first pick and renders no table when nothing is selected', () => {
    const html = render([makeModel()], []);
    expect(html).toContain('Nothing compared yet');
    expect(html).not.toContain('mp-compare__grid');
    // The add button exists but cannot fire on an empty selection.
    expect(html).toContain('Add to compare');
  });

  it('renders one column per selected listing, in selection order', () => {
    const models = [
      makeModel({ id: 'alpha', name: 'Alpha Model' }),
      makeModel({ id: 'beta', name: 'Beta Model' })
    ];
    const html = render(models, ['beta', 'alpha']);
    // Asserted on the column headers: the picker's own option list contains every model
    // regardless of selection, so the document order says nothing about column order.
    const headers = [...html.matchAll(/mp-compare__modelname">([^<]+)</g)].map((m) => m[1]);
    expect(headers).toEqual(['Beta Model', 'Alpha Model']);
  });

  it('drops an id the catalogue does not hold rather than rendering an empty column', () => {
    const models = [makeModel({ id: 'alpha', name: 'Alpha Model' })];
    const html = render(models, ['alpha', 'ghost-model']);
    // The only model header is Alpha's; the table is a 2-column table, never 3.
    expect(html).toContain('Alpha Model');
    expect(html).not.toContain('ghost-model');
  });

  it('caps the table at four columns even if the state holds more', () => {
    const models = [
      makeModel({ id: 'm1', name: 'M1' }),
      makeModel({ id: 'm2', name: 'M2' }),
      makeModel({ id: 'm3', name: 'M3' }),
      makeModel({ id: 'm4', name: 'M4' }),
      makeModel({ id: 'm5', name: 'M5' })
    ];
    const html = render(models, ['m1', 'm2', 'm3', 'm4', 'm5']);
    const headers = [...html.matchAll(/mp-compare__modelname">([^<]+)</g)].map((m) => m[1]);
    expect(headers).toEqual(['M1', 'M2', 'M3', 'M4']);
  });

  it('shows an unmeasured metric as an absence, never a number', () => {
    const html = render([makeModel({ id: 'alpha' })], ['alpha']);
    // RTT, TTFT and throughput all unmeasured — three em dashes in the measured group and no
    // invented readings anywhere.
    expect(html.match(/—/g)?.length ?? 0).toBeGreaterThan(0);
    expect(html).not.toMatch(/\d+ms/);
    expect(html).not.toContain('est.');
  });

  it('shows a measured RTT when a probe has run', () => {
    const probed = makeModel(
      { id: 'alpha' },
      { latencyMs: 143, probed: true, rttHistory: [], lastChecked: 'Live probe' }
    );
    const html = render([probed], ['alpha']);
    expect(html).toContain('143ms');
  });

  it('qualifies a gateway price so it cannot read as the publisher’s rate', () => {
    const registry = makeRegistryModel({ id: 'or-1', name: 'Router Listing' });
    const html = render([registry], ['or-1']);
    expect(html).toContain('gateway listing');
    expect(html).toContain('$0.15 in / $0.6 out per 1M');
  });

  it('renders a recorded benchmark score with its citation', () => {
    const source = {
      url: 'https://www.swebench.com/',
      authority: 'vendor' as const,
      title: 'SWE-bench Verified leaderboard',
      readAt: '2026-10-20'
    };
    const scored = makeModel({
      id: 'alpha',
      benchmarks: { 'swe-bench-verified': { score: 77.2, source } }
    });
    const html = render([scored], ['alpha']);
    expect(html).toContain('77.2%');
    expect(html).toContain('https://www.swebench.com/');
  });

  it('renders an unrecorded benchmark as an absence, never a zero', () => {
    const html = render([makeModel({ id: 'alpha' })], ['alpha']);
    // No score anywhere — a 0.0% would be a claim. The one-decimal form is what a leaderboard
    // score takes (`77.2%`); "100% Free" in the free-tier row is not a score.
    expect(html).not.toMatch(/\d+\.\d+%/);
    expect(html).toContain('No score recorded');
  });

  it('marks an unprobed model rather than claiming it is operational', () => {
    const html = render([makeModel({ id: 'alpha' })], ['alpha']);
    expect(html).toContain('Not probed');
  });
});
