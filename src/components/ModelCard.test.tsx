import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelCard } from './ModelCard';
import { makeModel, makeProbedModel, makeFamily, makeFamilyOf, makeRttSamples } from '../test/makeModel';
import type { AIModel, ModelFamily } from '../types/model';

/**
 * Gateway status belongs to the provider header; the round trip belongs to the provider too.
 *
 * The card used to repeat the same latency number and chart on every listing because a gateway
 * probe targets the provider endpoint. These tests pin the split: the provider header may say
 * whether the gateway answered, but the measured round trip is not a per-model readout.
 */

const noop = () => {};

/**
 * React separates adjacent text nodes with `<!-- -->`, so a rendered sentence containing an
 * interpolated number arrives split — `shared ×<!-- -->76` — and a plain `toContain('shared ×76')`
 * can never match. Strip the separators before asserting on the text.
 */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

function render(model: ReturnType<typeof makeProbedModel>): string {
  return visibleText(
    renderToString(
      <ModelCard
        family={makeFamilyOf(model)}
        onInspect={noop}
        onCopyConfig={noop}
        onFallbackClick={noop}
        onProbeResult={noop}
      />
    )
  );
}

describe('ModelCard — provider gateway ownership', () => {
  it('shows provider status without repeating the gateway round trip', () => {
    const html = render(makeProbedModel());
    // One provider means "Sole provider"; the header still owns the gateway status.
    expect(html).toContain('Sole provider');
    expect(html).toContain('provider gateway');
    expect(html).not.toContain('Gateway RTT');
    expect(html).not.toContain('Provider gateway round trip');
    expect(html).not.toContain('mp-model-card__status-spark');
  });

  it('says a gateway has not been probed rather than implying a reading', () => {
    const html = render(makeModel());
    expect(html).toContain('Not probed');
    expect(html).not.toContain('Gateway latency');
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

  it('stops offering actions on a retired model', () => {
    const html = renderFamily(
      makeFamilyOf(
        makeModel({
          id: 'retired-model',
          lifecycle: 'retired',
          status: 'deprecated',
          statusMessage: 'Retired by the publisher.',
          successorLabel: 'Replacement Model'
        })
      )
    );

    expect(html).toContain('Retired — do not build on this');
    expect(html).toContain('Replacement Model');
    // The recommendation strip is a call to action; a retired row has no current provider to
    // recommend, so it is omitted rather than rendered disabled and misleading.
    expect(html).not.toContain('Recommended provider');
    expect(html).not.toContain('Sole provider');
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

/**
 * The card has to be reachable by a keyboard.
 *
 * The card body is clickable for a mouse — the whole tile opens the drawer, because that is
 * the fastest thing to aim at on a grid. But a `<div onClick>` is not a control: it cannot
 * be focused, it is not announced, and a keyboard user could not open the drawer at all.
 *
 * The data grid beside it already used real `<button>` rows. This card did not, and nothing
 * in the markup said so — only a browser could tell.
 */
describe('ModelCard — keyboard access', () => {
  it('offers the model name as a real button, not just a clickable card', () => {
    const html = render(makeProbedModel());

    // The name must be inside a `<button>`, so it is focusable and announced.
    expect(html).toMatch(/<button[^>]*class="mp-model-card__title"/);
    expect(html).toContain('aria-label="View ');
  });

  it('does not leave the card body as the only way in', () => {
    const html = render(makeProbedModel());

    // The body is still clickable — that is a convenience for a mouse, not the only path.
    expect(html).toContain('mp-model-card');
    // But the title carries the action for anyone who is not using a mouse.
    expect(html).toContain('mp-model-card__title');
  });
});
