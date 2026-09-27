import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCard } from './ModelCard';
import { makeModel, makeProbedModel } from '../test/makeModel';

/**
 * The gateway series is per **provider**, not per model.
 *
 * The probe targets the provider's own endpoint, so every model on a provider shares one latency
 * series and one sparkline. In a catalogue where dozens of cards are OpenRouter models, that meant
 * dozens of identical charts — which was reported, reasonably, as "all models give the same graph,
 * so it is fake". The reading is real; the failure was that nothing said it was shared.
 *
 * These tests pin the disclosure in place. If the count ever stops being rendered, the catalogue
 * goes back to looking fabricated.
 */

const noop = () => {};

/**
 * React separates adjacent text nodes with `<!-- -->`, so a rendered sentence containing an
 * interpolated number arrives split — `shared ×<!-- -->76` — and a plain `toContain('shared ×76')`
 * can never match. Strip the separators before asserting on the text.
 */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

function render(model: ReturnType<typeof makeProbedModel>, sharedSeriesCount: number): string {
  return visibleText(
    renderToString(
      <ModelCard
        model={model}
        sharedSeriesCount={sharedSeriesCount}
        onInspect={noop}
        onCopyConfig={noop}
        onFallbackClick={noop}
        onProbeResult={noop}
      />
    )
  );
}

describe('ModelCard — gateway series disclosure', () => {
  it('states how many models share the series when more than one does', () => {
    const html = render(makeProbedModel(), 76);
    expect(html).toContain('shared ×76');
    // And explains why, so the number is not just a bare glyph.
    expect(html).toContain('share it, so their charts are identical by construction');
  });

  it('says nothing when the provider has only one model in the catalogue', () => {
    // "shared ×1" is noise, and would imply a sharing that does not exist.
    const html = render(makeProbedModel(), 1);
    expect(html).not.toContain('shared ×');
  });

  it('does not claim a shared series before anything has been probed', () => {
    // The card shows "Gateway latency: —" until a probe lands; a sharing note there would describe
    // a series that does not exist yet.
    const html = render(makeModel(), 76);
    expect(html).not.toContain('shared ×');
  });

  it('labels the reading as the gateway, never as the model', () => {
    const html = render(makeProbedModel(), 8);
    expect(html).toContain('Gateway RTT');
    expect(html).toContain("gateway round-trip time");
  });
});
