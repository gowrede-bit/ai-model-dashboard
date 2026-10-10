import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCard } from './ModelCard';
import { makeModel, makeProbedModel, makeFamily, makeFamilyOf, makeRttSamples } from '../test/makeModel';
import type { AIModel, ModelFamily } from '../types/model';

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
        family={makeFamilyOf(model)}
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
  it('states how many listings share the series when more than one does', () => {
    const html = render(makeProbedModel(), 76);
    // The count is a compact chip; the sentence lives in its tooltip, because the same fact
    // repeated on every card was costing a full row each.
    expect(html).toContain('>×76<');
    // And the explanation is still attached, so the number is not just a bare glyph.
    expect(html).toContain('share it, so their charts are identical by construction');
  });

  it('says nothing when the provider has only one listing in the catalogue', () => {
    // "×1" is noise, and would imply a sharing that does not exist.
    const html = render(makeProbedModel(), 1);
    expect(html).not.toContain('mp-model-card__status-shared');
  });

  it('does not claim a shared series before anything has been probed', () => {
    // The card shows "Gateway latency: —" until a probe lands; a sharing note there would describe
    // a series that does not exist yet.
    const html = render(makeModel(), 76);
    expect(html).not.toContain('mp-model-card__status-shared');
  });

  it('labels the reading as the gateway, never as the model', () => {
    const html = render(makeProbedModel(), 8);
    expect(html).toContain('Gateway RTT');
    expect(html).toContain("gateway round-trip time");
  });
});

/**
 * The card is about a **model**, so it has to say how many providers offer it and which one to
 * use. Without the count the reader cannot tell there is a choice at all; without the
 * recommendation the choice is left to them, which is the work the card exists to do.
 */
describe('ModelCard — providers and the recommendation', () => {
  const llamaOn = (
    id: string,
    providerId: AIModel['providerId'],
    providerName: string,
    input: number,
    output: number,
    rtt?: number,
    familyId?: string
  ): AIModel =>
    makeModel(
      {
        id,
        familyId,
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
      rtt === undefined ? {} : { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
    );

  const renderFamily = (family: ModelFamily): string =>
    visibleText(
      renderToString(
        <ModelCard
          family={family}
          sharedSeriesCount={1}
          onInspect={noop}
          onCopyConfig={noop}
          onFallbackClick={noop}
          onProbeResult={noop}
        />
      )
    );

  it('states how many providers offer the model', () => {
    const family = makeFamily(
      llamaOn('groq-llama-3.3-70b', 'groq', 'GroqCloud', 0.59, 0.79, 120),
      llamaOn('llama-3.3-70b-nim', 'nvidia_nim', 'NVIDIA NIM', 0.7, 0.9, 400),
      // `together-` is not a hosting prefix the derivation strips, so the real catalogue entry
      // declares its identity. Mirrored here, because otherwise this listing would be a model of
      // its own — which is exactly what `makeFamily` refuses to paper over.
      llamaOn('together-llama-3.3-70b', 'together', 'Together AI', 0.88, 0.88, 300, 'llama-3.3-70b')
    );

    expect(renderFamily(family)).toContain('3 providers');
  });

  it('names the recommended provider and what it costs', () => {
    const family = makeFamily(
      llamaOn('groq-llama-3.3-70b', 'groq', 'GroqCloud', 0.59, 0.79, 120),
      llamaOn('llama-3.3-70b-nim', 'nvidia_nim', 'NVIDIA NIM', 0.7, 0.9, 400)
    );
    const html = renderFamily(family);

    expect(html).toContain('Recommended provider');
    // Cheaper and faster on these fixtures, so Groq takes it.
    expect(html).toContain('GroqCloud');
    // The combined figure the ranking actually orders by.
    expect(html).toContain('$1.38 / 1M combined');
    // And the evidence, so the pick is not just an assertion.
    expect(html).toContain('publish a price');
  });

  it('calls a lone provider the sole one rather than recommending it', () => {
    // "Recommended" is a claim about a choice. With one provider there is no choice, and a badge
    // that every single-provider card can win states nothing.
    const html = renderFamily(makeFamilyOf(makeProbedModel()));

    expect(html).toContain('Sole provider');
    expect(html).not.toContain('Recommended provider');
    expect(html).toContain('nothing to compare');
  });

  it('says so rather than picking a provider when nothing can be compared', () => {
    const family = makeFamily(
      makeModel({
        id: 'or-meta-llama__llama-3.3-70b-instruct',
        shortName: 'Llama 3.3 70B Instruct',
        providerId: 'openrouter',
        gatewayId: 'openrouter',
        providerName: 'Meta Llama (OpenRouter)',
        pricing: { freeTier: false, freeTierDescription: 'Not published by the provider', priceSource: 'publisher' }
      }),
      makeModel({
        id: 'llama-3.3-70b-nim',
        shortName: 'Llama 3.3 70B NIM',
        providerId: 'nvidia_nim',
        providerName: 'NVIDIA NIM',
        pricing: { freeTier: false, freeTierDescription: 'Not published by the provider', priceSource: 'publisher' }
      })
    );
    const html = renderFamily(family);

    expect(html).toContain('No comparison possible');
    expect(html).not.toContain('Recommended provider');
  });

  it('uses the singular when only one provider offers the model', () => {
    // "1 providers" would read as a template that was never checked.
    expect(renderFamily(makeFamilyOf(makeProbedModel()))).toContain('1 provider');
  });

  it('draws a retired model as retired, probed or not', () => {
    // `deprecated` has always been a member of `HealthStatus`, but every status pill and dot in
    // the app was written as a ternary chain with no branch for it, so it fell through to the
    // `operational` / `live` arm: a retired model showed a green "live" pill as soon as it was
    // probed. Both states are asserted because only the probed one used to be wrong.
    for (const probed of [false, true]) {
      const model = makeModel(
        { status: 'deprecated' },
        probed ? { latencyMs: 120, probed: true, rttHistory: makeRttSamples([120]) } : {}
      );
      const html = renderFamily(makeFamilyOf(model));

      expect(html, `probed=${probed} pill`).toContain('mp-pill--deprecated');
      expect(html, `probed=${probed} dot`).toContain('mp-status-dot--deprecated');
      expect(html, `probed=${probed} must not read operational`).not.toContain('mp-pill--operational');
      expect(html, `probed=${probed} must not read live`).not.toContain('mp-status-dot--live');
    }
  });
});
