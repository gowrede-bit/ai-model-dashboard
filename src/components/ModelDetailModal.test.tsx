import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ModelDetailModal } from './ModelDetailModal';
import { makeModel, makeRegistryModel, makeFamily, makeFamilyOf, makeRttSamples } from '../test/makeModel';
import type { UserApiKeys } from '../services/apiProber';
import { attachProviderSources } from '../services/providerSources';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import { MODELS_DATA } from '../data/modelsData';
import { PROVIDERS } from '../data/providersData';
import type { AIModel, ModelFamily } from '../types/model';

/**
 * Which key a measurement needs, and whether the card says so.
 *
 * The badge on a card names the model's **publisher**. The key a measurement needs belongs to
 * whoever **serves** it. For the hand-curated catalogue those are the same provider; for anything
 * from OpenRouter's registry they are not, and the difference is not guessable from the badge —
 * a card reading "OpenAI" that needs an OpenRouter key is exactly the case that used to fail
 * silently, sending the OpenAI key to openrouter.ai.
 *
 * These tests pin the disclosure. If it stops rendering, that failure goes quiet again.
 */

const noop = () => {};

/** The key set the app would pass down. `withKey` replaces it for the next render. */
let userKeys: UserApiKeys = {};

/** React splits adjacent text nodes with `<!-- -->`; strip them before asserting on a sentence. */
const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

/** Render the drawer for a family, with the rest of the catalogue it should resolve against. */
function renderWith(family: ModelFamily, catalogue: ModelFamily[] = [family]): string {
  return visibleText(
    renderToString(
      <ModelDetailModal
        family={family}
        families={catalogue}
        onClose={noop}
        onSelectFallback={noop}
        onProbeResult={noop}
        onMeasureModel={async () => ({ kind: 'no-key', reason: 'not used' })}
        isMeasuring={false}
        localServiceAvailable={false}
        userKeys={userKeys}
      />
    )
  );
}

function render(model: AIModel, catalogue?: ModelFamily[]): string {
  return renderWith(makeFamilyOf(model), catalogue);
}

/** Pretend a key is saved for exactly one provider. */
function withKey(providerId: string): void {
  userKeys = { [providerId]: 'test-key' };
}

afterEach(() => {
  vi.unstubAllGlobals();
  userKeys = {};
});

describe('ModelDetailModal — which key a measurement needs', () => {
  beforeEach(() => withKey('openrouter'));

  it('says which gateway serves a listing whose badge names a different publisher', () => {
    const html = render(makeRegistryModel());

    expect(html).toContain('Served by');
    expect(html).toContain('OpenRouter');
    // The point of the sentence: the badge is not who gets called.
    expect(html).toContain('not OpenAI');
    expect(html).toContain('OpenRouter key');
  });

  it('stays quiet when the badge already names the provider that serves the model', () => {
    // A hand-curated entry has one provider for both questions, so there is nothing to explain.
    const html = render(makeModel({ providerId: 'groq', providerName: 'Groq' }));

    expect(html).not.toContain('Served by');
  });

  it('warns when the key it needs is not configured, even though another key is', () => {
    // An OpenRouter key is present, so "you have no keys" would be wrong — and so would silence.
    withKey('openai');
    const html = render(makeRegistryModel());

    expect(html).toContain('Served by');
    expect(html).toContain('none is configured yet');
  });
});

/**
 * The providers comparison table.
 *
 * The catalogue groups a model's providers into one card, which means the choice between those
 * providers — the actual decision — has to be made somewhere. It is made here: every provider,
 * its published price and its measured gateway round trip side by side, with one of them marked
 * as the recommendation and the reason stated.
 *
 * These tests pin that the table renders each provider's own terms, and that the recommendation
 * carries its evidence rather than asserting a verdict.
 */
describe('ModelDetailModal — the providers comparison table', () => {
  /** Llama 3.3 70B as Groq and NVIDIA NIM both list it: same model, different terms. */
  const llamaOn = (
    id: string,
    providerId: AIModel['providerId'],
    providerName: string,
    input: number,
    output: number,
    rtt?: number
  ): AIModel =>
    makeModel(
      {
        id,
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
        },
        upstreamModelId: id === 'groq-llama-3.3-70b' ? 'llama-3.3-70b-versatile' : 'meta/llama-3.3-70b-instruct'
      },
      rtt === undefined ? {} : { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([rtt]) }
    );

  const twoProviders = () =>
    makeFamily(
      llamaOn('groq-llama-3.3-70b', 'groq', 'GroqCloud', 0.59, 0.79, 120),
      llamaOn('llama-3.3-70b-nim', 'nvidia_nim', 'NVIDIA NIM', 0.7, 0.9, 400)
    );

  const renderFamily = (family: ModelFamily): string => renderWith(family);

  it('lists every provider that offers the model, with its own terms', () => {
    const html = renderFamily(twoProviders());

    expect(html).toContain('Providers offering this model');
    // Both providers, each named from the provider table.
    expect(html).toContain('GroqCloud');
    expect(html).toContain('NVIDIA NIM');
    // Each provider's own published price, not a single figure for the model.
    expect(html).toContain('$0.59 / $0.79');
    expect(html).toContain('$0.7 / $0.9');
    // And each provider's own id, which is what would actually be sent.
    expect(html).toContain('llama-3.3-70b-versatile');
    expect(html).toContain('meta/llama-3.3-70b-instruct');
  });

  it('marks the provider with the best measured RTT and published price', () => {
    const html = renderFamily(twoProviders());

    // Groq is cheaper and faster on these fixtures, so it takes all three.
    expect(html).toContain('Best');
    expect(html).toContain('Cheapest');
    expect(html).toContain('Fastest');
    expect(html).toContain('Recommended provider');
  });

  it('states the evidence the recommendation rests on', () => {
    const html = renderFamily(twoProviders());

    // Not just "recommended" — which dimensions, and how many providers actually supplied them.
    expect(html).toContain('Ranked on measured gateway round trip and published price');
    expect(html).toContain('2 of 2 providers publish a price');
    expect(html).toContain('2 of 2 gateways have been measured');
  });

  it('agrees the verb with a count of one', () => {
    // "1 of 3 gateways have been measured" reads as machine-generated output. One measured gateway
    // among three is a realistic state — only the gateways the sweep has reached are measured.
    const family = makeFamily(
      llamaOn('groq-llama-3.3-70b', 'groq', 'GroqCloud', 0.59, 0.79, 120),
      llamaOn('llama-3.3-70b-nim', 'nvidia_nim', 'NVIDIA NIM', 0.7, 0.9),
      makeModel({
        id: 'or-meta-llama__llama-3.3-70b-instruct',
        shortName: 'Llama 3.3 70B Instruct',
        providerId: 'openrouter',
        gatewayId: 'openrouter',
        providerName: 'Meta Llama (OpenRouter)',
        pricing: { freeTier: false, freeTierDescription: 'paid', inputPerMillion: 0.9, outputPerMillion: 0.9, priceSource: 'publisher' }
      })
    );

    const html = renderFamily(family);

    expect(html).toContain('1 of 3 gateways has been measured');
    expect(html).not.toContain('gateways have been measured');
  });

  it('declines to recommend when nothing can be compared', () => {
    // Two discovered listings: no published price, no completed probe. Picking one would be
    // inventing a verdict, and the absence of a recommendation must be visible.
    const silent = makeFamily(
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

    const html = renderFamily(silent);

    expect(html).toContain('No provider could be ranked');
    expect(html).not.toContain('Recommended provider');
    expect(html).not.toContain('>Best<');
  });

  it('discloses that an inferred grouping is an inference', () => {
    const html = renderFamily(twoProviders());

    // The reader is told the two listings were grouped by matching ids, and can check the ids
    // themselves — which are rendered above.
    expect(html).toContain('inferred rather than stated by any provider');
  });

  it('says the RTT column measures the gateway, not the model', () => {
    const html = renderFamily(twoProviders());

    expect(html).toContain('measured to each provider');
    expect(html).toContain('not to the model');
  });
});

/**
 * The citations, through the real pipeline.
 *
 * These run the actual data — `attachProviderSources` over `MODELS_DATA`, grouped by the real
 * identity pass — rather than a fixture, because the thing worth proving is that a reader opening
 * the drawer on a real catalogue entry can reach the page its price came from. A fixture would
 * only prove the component can render a link.
 */
describe('ModelDetailModal — sources on the figures', () => {
  const sourced = () => attachProviderSources(MODELS_DATA, PROVIDERS);

  it('links the price on a curated entry to its provider pricing page', () => {
    const family = groupModelsIntoFamilies(sourced()).find((f) =>
      f.offers.some((offer) => offer.id === 'gpt-4o')
    )!;
    const html = renderWith(family, [family]);

    expect(html).toContain('https://platform.openai.com/docs/pricing');
    expect(html).toContain('read 2026-10-10');
  });

  it('links the rate limits to the provider page that publishes them', () => {
    const family = groupModelsIntoFamilies(sourced()).find((f) =>
      f.offers.some((offer) => offer.id === 'claude-3-5-sonnet')
    )!;
    const html = renderWith(family, [family]);

    // Anthropic moved its docs to docs.claude.com; the old docs.anthropic.com path still 301s
    // there, but the provider record now carries the canonical host (curl, 2026-10-17: both 200).
    expect(html).toContain('https://docs.claude.com/en/api/rate-limits');
  });

  it('leaves an unsourced figure with no link rather than a placeholder', () => {
    // Ollama has no provider-imposed rate limit, so it has no rate-limit page — and the drawer
    // must show nothing there. A dash or a dead link would read as a defect instead of a gap.
    const family = groupModelsIntoFamilies(sourced()).find((f) =>
      f.offers.some((offer) => offer.id === 'ollama-qwen-coder-7b')
    )!;
    const html = renderWith(family, [family]);

    expect(html).toContain('Not published');
    expect(html).toContain('Bound only by your local CPU/GPU');
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('mp-source-link" href=""');
  });

  it('does not render a sentinel rate limit as though it were published', () => {
    // This entry carried `rpm/rpd/tpm: 999999` to mean "unlimited". It reached the drawer as
    // "999999 RPM · 999,999 RPD · 999,999 TPM" — a fabricated measurement, rendered with the same
    // weight as a real one. The regression this pins is a number, not a word, which is why the
    // copy-level guard in `validateSeedData.test.ts` could not see it.
    const family = groupModelsIntoFamilies(sourced()).find((f) =>
      f.offers.some((offer) => offer.id === 'ollama-qwen-coder-7b')
    )!;
    const html = renderWith(family, [family]);

    expect(html).not.toContain('999999');
  });

  it('gives every curated model served by a documented provider a source link', () => {
    // A sweep rather than a spot check: the pass runs over ~470 entries and a silent miss on one
    // of them is exactly the kind of gap that never gets noticed.
    const families = groupModelsIntoFamilies(sourced());
    const curated = families.flatMap((f) => f.offers).filter((offer) => offer.gatewayId === undefined);
    const undocumented = new Set(['mistral', 'zhipu', 'minimax', 'nvidia_nim', 'ollama']);

    for (const offer of curated) {
      if (undocumented.has(offer.providerId)) continue;
      expect(offer.pricing.source?.url, offer.id).toMatch(/^https:\/\//);
    }
  });
});

/**
 * The gateway series described by its distribution.
 *
 * The client holds up to 40 samples per provider and used to show only the newest, which made a
 * gateway bouncing between 40ms and 800ms look identical to a steady one. These pin the summary,
 * and pin the floor below which there is deliberately no summary to show.
 */
describe('ModelDetailModal — the gateway distribution', () => {
  const probed = (values: number[]) =>
    makeModel({}, {
      rttHistory: makeRttSamples(values),
      probed: true,
      latencyMs: values[values.length - 1]
    });

  it('summarises the series instead of showing only the newest reading', () => {
    const html = renderWith(makeFamilyOf(probed([100, 200, 300, 400])));

    expect(html).toContain('median 250ms');
    expect(html).toContain('p95 400ms');
    expect(html).toContain('n=4');
  });

  it('says how few readings there are rather than leaving a blank', () => {
    // A blank where a figure was expected reads as a defect. "1 reading" explains the absence.
    const html = renderWith(makeFamilyOf(probed([210])));

    expect(html).toContain('1 reading');
    expect(html).toContain('too few to summarise');
    expect(html).not.toContain('p95');
  });

  it('shows no summary at all before anything has been probed', () => {
    const html = renderWith(makeFamilyOf(makeModel()));
    expect(html).not.toContain('too few to summarise');
    expect(html).not.toContain('p95');
  });
});

/**
 * The chart's horizontal axis.
 *
 * The plot is proportional to elapsed time, but a 420px-wide chart carries no tick labels — the
 * shape shows that the readings were unevenly spaced without saying over how long. The readout
 * under the chart states it, read from the same timestamps the plotter used.
 */
describe('ModelDetailModal — the chart time axis', () => {
  const probed = (values: number[]) =>
    makeModel({}, {
      rttHistory: makeRttSamples(values),
      probed: true,
      latencyMs: values[values.length - 1]
    });

  it('states the span the x axis covers', () => {
    // Three readings 13.25s apart span 26.5s, which `formatSpan` renders as "27s".
    const html = renderWith(makeFamilyOf(probed([100, 200, 300])));

    expect(html).toContain('x axis: elapsed time');
    expect(html).toContain('27s from first reading to last');
  });

  it('omits the axis readout when there is no elapsed time to state', () => {
    // One reading spans nothing. "over 0ms" would be a number the axis does not have.
    const html = renderWith(makeFamilyOf(probed([210])));

    expect(html).not.toContain('x axis: elapsed time');
  });
});

/**
 * A measurement that exists, on a listing that is not the one on screen.
 *
 * The drawer opens on the recommended listing, and the recommendation is made on price and
 * gateway round trip — not on whether a generation has been measured. So the readings were often
 * one click away, with nothing on screen saying so: an empty chart, no reason, and a reader
 * concluding that nothing had ever been measured.
 *
 * The numbers are never copied across — a Groq round trip is not an OpenRouter one — so the
 * drawer points at the listing that carries them.
 */
describe('ModelDetailModal — a measurement on another listing', () => {
  const measured = (ttftMs: number, tokensPerSec: number | null) => ({
    at: '2026-11-28T16:32:17.000Z',
    ttftMs,
    totalMs: ttftMs + 200,
    outputTokens: 200,
    tokensEstimated: false,
    tokensPerSec,
    costUsd: 0,
    modelId: 'groq-test',
    source: 'server' as const
  });

  const groqListing = makeModel(
    {
      id: 'groq-test',
      familyId: 'test-model',
      shortName: 'Test',
      providerId: 'groq',
      providerName: 'Groq'
    },
    { inferenceSamples: [measured(531, 42)], ttftMs: 531, tokensPerSec: 42 }
  );

  const openRouterListing = makeRegistryModel({
    id: 'or-openai__gpt-4o-mini',
    familyId: 'test-model',
    shortName: 'GPT-4o mini',
    providerName: 'OpenAI'
  });

  it('points at the listing that carries the readings', () => {
    const family = makeFamily(groqListing, openRouterListing);
    const html = renderWith(family);

    expect(html).toContain('were measured on');
    expect(html).toContain('531ms');
    expect(html).toContain('Switch to that listing');
  });

  it('says how many readings there are, and the speed when there is one', () => {
    const family = makeFamily(groqListing, openRouterListing);
    const html = renderWith(family);

    expect(html).toContain('1 reading');
    expect(html).toContain('42 tokens/s');
  });

  it('shows the measurement on the listing that owns it, in the providers table', () => {
    const family = makeFamily(groqListing, openRouterListing);
    const html = renderWith(family);

    expect(html).toContain('measured: 531ms to first token');
  });

  it('stays quiet when the listing on screen is the one with the readings', () => {
    const html = renderWith(makeFamilyOf(groqListing));

    expect(html).not.toContain('Switch to that listing');
  });
});

/**
 * The empty chart.
 *
 * "no measurements yet" reads two ways — this listing was not measured, or nothing anywhere was
 * measured — and on a listing the server's zero-cost schedule never calls, both are true. A
 * reader who cannot tell them apart leaves with the wrong idea, so the empty state has to say
 * which listings *were* measured and where their readings are published.
 */
describe('ModelDetailModal — an empty chart', () => {
  /** A metered listing with no readings: the server's schedule does not call it. */
  const meteredListing = makeModel(
    {
      id: 'microsoft-phi',
      familyId: 'test-model',
      shortName: 'Phi',
      providerId: 'microsoft',
      providerName: 'Microsoft Azure AI',
      pricing: {
        freeTier: false,
        freeTierDescription: 'Metered',
        priceSource: 'publisher'
      }
    },
    { inferenceSamples: [], ttftMs: null, tokensPerSec: null }
  );

  /** A listing on a free allowance that the schedule calls but has no reading for yet. */
  const freeListing = makeModel(
    {
      id: 'free-listing',
      familyId: 'test-model',
      shortName: 'Free',
      providerId: 'groq',
      providerName: 'Groq'
    },
    { inferenceSamples: [], ttftMs: null, tokensPerSec: null }
  );

  const serverMeasured = [
    {
      id: 'groq-gpt-oss-120b',
      readings: 30,
      latestAt: '2026-12-02T14:17:25.338Z',
      latestTtftMs: 666,
      latestTokensPerSec: 629
    },
    {
      id: 'gemini-2.5-flash',
      readings: 30,
      latestAt: '2026-12-02T13:09:29.792Z',
      latestTtftMs: 4424,
      latestTokensPerSec: 379
    }
  ];

  function renderEmpty(
    measured: typeof serverMeasured = serverMeasured,
    listing: AIModel = meteredListing
  ): string {
    return visibleText(
      renderToString(
        <ModelDetailModal
          family={makeFamilyOf(listing)}
          families={[makeFamilyOf(listing)]}
          onClose={noop}
          onSelectFallback={noop}
          onProbeResult={noop}
          onMeasureModel={async () => ({ kind: 'no-key', reason: 'not used' })}
          isMeasuring={false}
          localServiceAvailable={false}
          userKeys={userKeys}
          serverMeasured={measured}
          initialSeries="ttft"
        />
      )
    );
  }

  it('says why this listing has no readings', () => {
    const html = renderEmpty();

    expect(html).toContain('metered');
    expect(html).toContain('does not spend money on measurements');
  });

  it('says the other thing when the listing is on a free allowance', () => {
    const html = renderEmpty(serverMeasured, freeListing);

    expect(html).toContain('free allowance');
    expect(html).toContain('it has no reading yet');
  });

  it('names the listings the server did measure, with their own figures', () => {
    const html = renderEmpty();

    expect(html).toContain('The site has measured 2 listings');
    expect(html).toContain('groq-gpt-oss-120b');
    expect(html).toContain('666ms');
    expect(html).toContain('629 tokens/s');
  });

  it('points at the page that publishes every reading', () => {
    const html = renderEmpty();

    expect(html).toContain('/status#instrumentation');
  });

  it('does not claim another listing\u2019s readings for this one', () => {
    const html = renderEmpty();

    // The figures are named as the other listing's, never as this listing's headline.
    expect(html).not.toContain('latest 666ms');
  });

  it('says nothing about other listings when the server measured nothing', () => {
    const html = renderEmpty([]);

    expect(html).not.toContain('The site has measured');
    expect(html).not.toContain('/status#instrumentation');
  });
});
