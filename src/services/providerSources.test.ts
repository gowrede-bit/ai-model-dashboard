import { describe, it, expect } from 'vitest';
import { attachProviderSources, provenanceOf } from './providerSources';
import { makeModel, makeRegistryModel } from '../test/makeModel';
import { MODELS_DATA } from '../data/modelsData';
import { PROVIDERS } from '../data/providersData';
import type { Provider } from '../types/model';

/** A provider whose pages are distinctive, so a test can tell whose URL landed on a model. */
function makeProvider(overrides: Partial<Provider> = {}): Provider {
  return {
    id: 'groq',
    name: 'GroqCloud',
    logo: '⚡',
    website: 'https://groq.com',
    dashboardUrl: 'https://console.groq.com',
    apiKeyHelpUrl: 'https://console.groq.com/keys',
    officialPricingUrl: 'https://groq.com/pricing',
    rateLimitsUrl: 'https://console.groq.com/docs/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'A provider used in tests.',
    overallStatus: 'operational',
    freeTierSummary: 'Free plan.',
    creditCardRequired: false,
    color: '#F97316',
    badgeBg: 'rgba(249, 115, 22, 0.14)',
    ...overrides
  };
}

/**
 * A price and a rate limit are not facts about a model entry — they are facts about a page. These
 * tests are about the boundary of that claim: whose page gets attached, when it must not be, and
 * what happens when nobody recorded one.
 */
describe('attachProviderSources', () => {
  it('attaches the provider pricing page to a model it serves', () => {
    const [attached] = attachProviderSources([makeModel()], [makeProvider()]);
    expect(attached.pricing.source?.url).toBe('https://groq.com/pricing');
  });

  it('attaches the provider rate-limit page', () => {
    const [attached] = attachProviderSources([makeModel()], [makeProvider()]);
    expect(attached.rateLimits.source?.url).toBe('https://console.groq.com/docs/rate-limits');
  });

  it('dates the source, because a link with no date looks current for ever', () => {
    const [attached] = attachProviderSources([makeModel()], [makeProvider()]);
    expect(attached.pricing.source?.readAt).toBe('2026-10-10');
    expect(attached.rateLimits.source?.readAt).toBe('2026-10-10');
  });

  it('calls a provider page vendor authority, not registry authority', () => {
    // The distinction the research dossier enforces: a provider is authoritative for its own
    // service and for nothing else.
    const [attached] = attachProviderSources([makeModel()], [makeProvider()]);
    expect(attached.pricing.source?.authority).toBe('vendor');
  });

  it('attaches nothing when the provider has a URL but no read date', () => {
    // Without a date we cannot say when it was read, so we do not claim to have read it. The
    // honest outcome is a gap, not a source with an invented date.
    const undated = makeProvider({ sourcesReadAt: undefined });
    const [attached] = attachProviderSources([makeModel()], [undated]);
    expect(attached.pricing.source).toBeUndefined();
    expect(attached.rateLimits.source).toBeUndefined();
  });

  it('attaches no rate-limit source when the provider publishes none', () => {
    // Google publishes a rate-limits page that states no figure; Mistral's and NVIDIA's URLs
    // 404'd. A model served by such a provider gets a price source and no limits source, which is
    // what makes "Not published" a sourced statement rather than an admission.
    const silent = makeProvider({ rateLimitsUrl: undefined });
    const [attached] = attachProviderSources([makeModel()], [silent]);
    expect(attached.pricing.source).toBeDefined();
    expect(attached.rateLimits.source).toBeUndefined();
  });

  it('never overwrites a source an entry already recorded', () => {
    const own = makeModel({
      pricing: {
        freeTier: false,
        freeTierDescription: 'Stated by the curator',
        priceSource: 'publisher',
        source: { url: 'https://own.example/pricing', authority: 'vendor', readAt: '2020-01-01' }
      }
    });
    const [attached] = attachProviderSources([own], [makeProvider()]);
    expect(attached.pricing.source?.url).toBe('https://own.example/pricing');
  });

  it('uses the provider that serves the model, not the one that trained it', () => {
    // The gateway case, and the same distinction that once sent an OpenAI key to openrouter.ai.
    const listing = makeRegistryModel();
    expect(listing.providerId).toBe('openai');
    expect(listing.gatewayId).toBe('openrouter');

    const openrouter = makeProvider({
      id: 'openrouter',
      name: 'OpenRouter',
      officialPricingUrl: 'https://openrouter.ai/models',
      rateLimitsUrl: 'https://openrouter.ai/docs/api-reference/limits'
    });
    const openai = makeProvider({
      id: 'openai',
      name: 'OpenAI',
      officialPricingUrl: 'https://platform.openai.com/docs/pricing',
      rateLimitsUrl: 'https://platform.openai.com/docs/guides/rate-limits'
    });

    const [attached] = attachProviderSources([listing], [openai, openrouter]);
    expect(attached.pricing.source?.url).toBe('https://openrouter.ai/models');
  });

  it('leaves a model whose provider is not in the table exactly as it was', () => {
    const orphan = makeModel({ providerId: 'moonshot' });
    const [result] = attachProviderSources([orphan], [makeProvider()]);
    expect(result).toBe(orphan);
  });

  it('returns the original object when nothing was added, so a render does not churn state', () => {
    const providers = [makeProvider()];
    const [once] = attachProviderSources([makeModel()], providers);
    const [twice] = attachProviderSources([once], providers);
    expect(twice).toBe(once);
  });

  it('does not mutate the model it was given', () => {
    const model = makeModel();
    attachProviderSources([model], [makeProvider()]);
    expect(model.pricing.source).toBeUndefined();
    expect(model.rateLimits.source).toBeUndefined();
  });

  it('is a no-op when no providers were supplied', () => {
    const models = [makeModel()];
    expect(attachProviderSources(models, [])).toBe(models);
  });
});

describe('provenanceOf', () => {
  it('returns the recorded source for a field', () => {
    const model = makeModel({
      provenance: {
        contextWindow: { url: 'https://example.test/spec', authority: 'vendor', readAt: '2026-10-10' }
      }
    });
    expect(provenanceOf(model, 'contextWindow')?.url).toBe('https://example.test/spec');
  });

  it('returns nothing rather than a placeholder when no source was recorded', () => {
    // An absent source is a gap, and a gap the UI can see. Returning anything else here would let
    // an unsourced figure render as though it had been checked.
    expect(provenanceOf(makeModel(), 'contextWindow')).toBeUndefined();
  });
});

/**
 * Guards on the provider table itself.
 *
 * The URLs in `providersData.ts` are hand-written, and a hand-written URL is exactly the kind of
 * claim this project stops trusting. These assertions cannot check that a page says what we think
 * it says — only that the entry is well-formed enough to be worth opening.
 */
describe('the provider source table', () => {
  it('dates every provider, so no link looks current for ever', () => {
    for (const provider of PROVIDERS) {
      expect(provider.sourcesReadAt, provider.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('gives every provider a pricing page, or pins the ones where none was found', () => {
    // The 2026-10-15 provider survey could not substantiate a pricing page for every provider it
    // added: a `/models` probe returns a status code, not a link, and several vendors' pricing
    // pages were never read. The absence is pinned here rather than papered over with a guessed
    // URL — the same treatment the rate-limit test below gives its own gaps.
    const noPricingPage = PROVIDERS.filter((provider) => !provider.officialPricingUrl)
      .map((provider) => provider.id)
      .sort();
    expect(noPricingPage).toEqual([
      'featherless',
      'jina',
      'lmstudio',
      'modelscope',
      'nebius',
      'novita',
      'parasail',
      'sambanova'
    ]);

    for (const provider of PROVIDERS) {
      if (provider.officialPricingUrl) {
        expect(provider.officialPricingUrl, provider.id).toMatch(/^https:\/\//);
      }
    }
  });

  it('records the providers that publish no rate-limit page, rather than inventing one', () => {
    // Pinned deliberately. Each of these was searched on 2026-10-10 and no page was found:
    // Mistral's and NVIDIA's rate-limit URLs both 404, Zhipu's docs are JS-rendered, MiniMax's
    // page returns no document body, and Ollama has no provider-imposed limit by definition.
    // Extended 2026-10-15 with the 25 providers the survey added and could not substantiate a
    // rate-limit page for — none of them was probed for one, and several (DeepInfra among them)
    // publish no such page at all. If one of them publishes a page later, this test is where the
    // change gets noticed.
    const noRateLimitsPage = PROVIDERS.filter((provider) => !provider.rateLimitsUrl)
      .map((provider) => provider.id)
      .sort();
    expect(noRateLimitsPage).toEqual([
      'assemblyai',
      'baichuan',
      'baidu_qianfan',
      'blackforestlabs',
      'cerebras',
      'deepgram',
      'deepinfra',
      'featherless',
      'huggingface',
      'hyperbolic',
      'ibm',
      'jina',
      'lmstudio',
      'minimax',
      'mistral',
      'modelscope',
      'nebius',
      'novita',
      'nvidia_nim',
      'ollama',
      'oracle_oci',
      'parasail',
      'sambanova',
      'siliconflow',
      'stepfun',
      'tencent_hunyuan',
      'volcengine_ark',
      'voyage',
      'z_ai',
      'zhipu'
    ]);
  });

  it('uses https for every rate-limit page', () => {
    for (const provider of PROVIDERS) {
      if (provider.rateLimitsUrl) expect(provider.rateLimitsUrl, provider.id).toMatch(/^https:\/\//);
    }
  });

  it('gives every priced committed row an HTTPS source and a read date', () => {
    // SITE-02 publishes the committed catalogue as a static fallback. A numeric price without a
    // dated HTTPS source is not publishable there, so the provider pass must leave the committed
    // catalogue in that shape after it fills missing provider-owned sources.
    const attached = attachProviderSources(MODELS_DATA, PROVIDERS);
    const priced = attached.filter(
      (model) =>
        typeof model.pricing.inputPerMillion === 'number' ||
        typeof model.pricing.outputPerMillion === 'number'
    );

    expect(priced.length).toBeGreaterThan(0);
    for (const model of priced) {
      expect(model.pricing.source?.url, model.id).toMatch(/^https:\/\//);
      expect(model.pricing.source?.readAt, model.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('does not turn a provider source date into a row verification date', () => {
    // These are different readings. The provider page says when a price page was read; the row
    // date says when that catalogue entry was checked. One must not stand in for the other.
    const [attached] = attachProviderSources(
      [makeModel({ lastVerified: undefined })],
      [makeProvider({ sourcesReadAt: '2026-10-10' })]
    );
    expect(attached.pricing.source?.readAt).toBe('2026-10-10');
    expect(attached.lastVerified).toBeUndefined();
  });
});
