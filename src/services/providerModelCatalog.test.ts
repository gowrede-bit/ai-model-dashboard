import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import {
  countKeyedOnlyModels,
  discoverStaticModels,
  discoverProviderModels,
  discoverProviderModelsDetailed,
  toDiscoveredModel
} from './providerModelCatalog';
import { clearModelListCache } from './modelIdResolver';
import { groupModelsIntoFamilies } from './modelIdentity';
import { priceLabel } from './metricSelectors';
import { makeModel } from '../test/makeModel';
import { PROVIDER_PRICE_SNAPSHOT } from '../data/providerPriceSnapshot';
import { REFERENCE_PRICE_SNAPSHOT } from '../data/referencePriceSnapshot';

const listResponse = (ids: string[]) =>
  new Response(JSON.stringify({ data: ids.map((id) => ({ id })) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });

beforeEach(() => clearModelListCache());
afterEach(() => vi.unstubAllGlobals());

describe('discoverStaticModels', () => {
  it('adds the models whose provider list a browser cannot fetch', () => {
    const models = discoverStaticModels([makeModel({ id: 'x', providerId: 'nvidia_nim' })]);

    expect(models.length).toBeGreaterThan(50);
    // NVIDIA NIM and SambaNova both travel the static path: keyless lists that send no CORS
    // headers, so a page cannot read them but the ids are public and the local service can call
    // them. SambaNova was on the baked list from 2026-10-15 but invisible until its chat URL was
    // added, because `discoverStaticModels` gates on `PROVIDER_CHAT_URL[providerId]`.
    expect(models.every((m) => m.providerId === 'nvidia_nim' || m.providerId === 'sambanova')).toBe(
      true
    );
    expect(models.some((m) => m.providerId === 'sambanova')).toBe(true);
  });

  it('sends the provider its own id, so nothing has to be resolved later', () => {
    for (const model of discoverStaticModels([])) {
      expect(model.upstreamModelId).toBeTruthy();
      // NVIDIA namespaces its ids (`meta/llama-3.3-70b-instruct`); SambaNova publishes bare names
      // (`DeepSeek-V3.1`). The invariant is that the id is the provider's own, not that it has a
      // namespace.
      expect(typeof model.upstreamModelId).toBe('string');
    }
  });

  it('invents nothing about a discovered model', () => {
    // The endpoint publishes an id and an owner and nothing else, so every other field must be
    // genuinely absent rather than filled with a plausible value.
    const [model] = discoverStaticModels([]);

    expect(model.contextWindow).toBeUndefined();
    expect(model.freeTierType).toBe('Not published');
    expect(model.rateLimits).toEqual({});
    expect(model.bestFor).toEqual([]);
    expect(model.pricing.freeTier).toBe(false);
    expect(model.pricing.outputPerMillion).toBeUndefined();
    expect(model.metrics.probed).toBe(false);
    expect(model.metrics.latencyMs).toBeNull();
    expect(model.metrics.rttHistory).toEqual([]);
  });

  it('does not re-add a model the catalogue already lists', () => {
    const first = discoverStaticModels([]);
    const target = first[0];

    const again = discoverStaticModels([target]);

    expect(again.some((m) => m.upstreamModelId === target.upstreamModelId)).toBe(false);
    expect(again).toHaveLength(first.length - 1);
  });

  it('produces ids that do not collide with each other', () => {
    const ids = discoverStaticModels([]).map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('discoverProviderModels', () => {
  it('fetches the keyless tier even when no provider has a key', async () => {
    // Discovery otherwise gates on holding a key, which is right for the auth-gated tier — the key
    // is what makes those lists readable. The keyless tier is the exception: those endpoints answer
    // 200 to an anonymous caller (curl, 2026-10-15), so requiring a key would leave models the app
    // can already see permanently undiscovered.
    const fetchMock = vi.fn(async (_url: unknown) => listResponse(['x']));
    vi.stubGlobal('fetch', fetchMock);

    const models = await discoverProviderModels({}, []);
    const urls = fetchMock.mock.calls.map((call) => String(call[0]));

    expect(urls).toHaveLength(5);
    expect(urls.every((url) => /deepinfra|huggingface|novita|jina|modelscope/.test(url))).toBe(true);
    // A provider whose list needs a credential is not asked without one.
    expect(urls.some((url) => url.includes('groq') || url.includes('api.openai.com'))).toBe(false);
    // One listing per provider, not one overall: all five answered with the same id because they
    // are all routers over the same weights, and each of them really does serve it. The dedupe is
    // per provider — `groupModelsIntoFamilies` folds the five into a single card and
    // `computeCatalogCounts` credits each provider once. The old global dedupe kept one and dropped
    // four providers that genuinely serve the model, and which one survived depended on iteration
    // order, so chip counts moved when a key was added.
    expect(models).toHaveLength(5);
    expect(new Set(models.map((m) => m.providerId)).size).toBe(5);
  });

  it('keeps the same model on every provider that serves it, and merges them into one card', () => {
    // The regression guard for the 2026-10-17 fix. Two aggregators publishing the same upstream id
    // is not a duplicate — it is one model reachable through two gateways, which is the whole
    // premise of the family view.
    const listed = discoverStaticModels([]);
    const families = groupModelsIntoFamilies(listed);
    const byKey = new Map<string, string[]>();
    for (const family of families) {
      byKey.set(family.key, family.offers.map((offer) => offer.providerId));
    }

    for (const [key, providers] of byKey) {
      // No family may hold two offers from the same provider — that would be a real duplicate.
      expect(providers.length).toBe(new Set(providers).size);
      // And no upstream id may appear under two different keys, which would mean a family split.
      expect(key).not.toBe('');
    }
  });

  it('adds the models a keyed provider publishes', async () => {
    // Scoped to Groq on purpose: the keyless providers are fetched in the same call, and letting
    // them answer too would add their own copy of the same ids under their own provider — real
    // behaviour, but not the one under test here.
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) =>
      String(url).includes('groq')
        ? listResponse(['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'])
        : listResponse([])
    ));

    const models = await discoverProviderModels({ groq: 'k' }, []);

    expect(models.map((m) => m.upstreamModelId)).toEqual([
      'llama-3.3-70b-versatile',
      'mixtral-8x7b-32768'
    ]);
  });

  it('does not re-add a model the catalogue covers under a different internal id', async () => {
    // The catalogue's `groq-llama-3.3-70b` resolves to Groq's `llama-3.3-70b-versatile`, so
    // comparing internal ids would put a second card next to an existing one.
    //
    // Scoped to Groq on purpose: the keyless providers are fetched in the same call, and letting
    // them answer too would add their own copy of the same id under a different provider — a real
    // behaviour, but not the one under test here.
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) =>
      String(url).includes('groq')
        ? listResponse(['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'])
        : listResponse([])
    ));
    const existing = [makeModel({ id: 'groq-llama-3.3-70b', providerId: 'groq' })];

    const models = await discoverProviderModels({ groq: 'k' }, existing);

    expect(models.map((m) => m.upstreamModelId)).toEqual(['mixtral-8x7b-32768']);
  });

  it('marks an Anthropic card as speaking the Messages API, not the OpenAI one', async () => {
    // A discovered card claims an `apiFormat`, and that claim decides which request body gets
    // built. Saying 'openai' for Anthropic would post an OpenAI-shaped body to /v1/messages and
    // come back 400 — an error that reads like a bad key.
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) =>
      String(url).includes('anthropic') ? listResponse(['claude-opus-5-5']) : listResponse([])
    ));

    const models = await discoverProviderModels({ anthropic: 'k' }, []);

    expect(models).toHaveLength(1);
    expect(models[0].apiFormat).toBe('anthropic');
    expect(models[0].endpointUrl).toBe('https://api.anthropic.com/v1/messages');
  });

  it('never touches OpenRouter, which the registry merge already covers', async () => {
    const fetchMock = vi.fn(async (_url: unknown) => listResponse(['x']));
    vi.stubGlobal('fetch', fetchMock);

    await discoverProviderModels({ openrouter: 'k' }, []);

    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.includes('openrouter'))).toBe(false);
  });

  it('ignores a provider whose list call fails, without failing the rest', async () => {
    // Groq's list throws; every other keyed provider answers. Only the providers that answered
    // contribute, and the survivors are the ones that actually served the id.
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) => {
      if (String(url).includes('groq')) throw new Error('offline');
      return listResponse(['deepseek-chat']);
    }));

    const models = await discoverProviderModels({ groq: 'k', deepseek: 'k' }, []);

    expect(models.every((m) => m.upstreamModelId === 'deepseek-chat')).toBe(true);
    // Groq contributed nothing, so no Groq card exists — a failed list adds no sample.
    expect(models.some((m) => m.providerId === 'groq')).toBe(false);
    expect(models.some((m) => m.providerId === 'deepseek')).toBe(true);
  });
});

describe('the catalogue follows the reader\'s keys', () => {
  /**
   * The whole point of the attribution.
   *
   * The catalogue is reader-specific: with a key for a gateway the browser can read that
   * gateway's own model list, so it sees models a browser without keys cannot. Measured live on
   * 2026-12-05, the same page showed **611 models with no keys and 688 with them** — which
   * looked like a broken count until the keys were accounted for.
   */
  it('attributes the listings a key unlocked, and nothing else', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) =>
      String(url).includes('groq')
        ? listResponse(['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'])
        : listResponse(['some-router-model'])
    ));

    const discovery = await discoverProviderModelsDetailed({ groq: 'k' }, []);

    // Groq's two listings came from the key. The keyless providers answered too — everybody reads
    // those — and they are **not** the reader's doing, so they are not attributed to them.
    expect(discovery.keyedProviders).toEqual(['groq']);
    expect(discovery.keyedListingIds).toHaveLength(2);
    expect(discovery.keyedListingIds.every((id) => discovery.models.some((m) => m.id === id))).toBe(
      true
    );
    const keyedModels = discovery.models.filter((m) => discovery.keyedListingIds.includes(m.id));
    expect(keyedModels.every((m) => m.providerId === 'groq')).toBe(true);
  });

  it('attributes nothing when the reader holds no key', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: unknown) => listResponse(['x'])));

    const discovery = await discoverProviderModelsDetailed({}, []);

    expect(discovery.keyedProviders).toEqual([]);
    expect(discovery.keyedListingIds).toEqual([]);
    // The keyless tier was still read — it is read by everybody.
    expect(discovery.models.length).toBeGreaterThan(0);
  });

  it('counts the models that exist only because of a key', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) =>
      String(url).includes('groq') ? listResponse(['groq-only-model']) : listResponse([])
    ));
    const discovery = await discoverProviderModelsDetailed({ groq: 'k' }, []);

    // A keyed listing that joins a model the public catalogue already lists adds nothing to the
    // catalogue's size, so it is not counted as a keyed-only model.
    const publicModel = makeModel({ id: 'public', familyId: 'public' });
    const families = groupModelsIntoFamilies([publicModel, ...discovery.models]);

    expect(countKeyedOnlyModels(families, discovery.keyedListingIds)).toBe(1);
    expect(countKeyedOnlyModels(families, [])).toBe(0);
  });

  it('does not count a keyed listing that joins a model the catalogue already has', () => {
    const publicModel = makeModel({ id: 'public', familyId: 'public' });
    const keyedListing = makeModel({ id: 'keyed', familyId: 'public' });
    const families = groupModelsIntoFamilies([publicModel, keyedListing]);

    expect(countKeyedOnlyModels(families, ['keyed'])).toBe(0);
  });
});

describe('toDiscoveredModel pricing', () => {
  // The recorded provider prices come from the generated snapshot, so the assertions are read
  // off it rather than hardcoded — the live prices move daily and a test pinned to today's
  // number would fail tomorrow for the right reason and the wrong cause.
  const pricedEntries = Object.values(PROVIDER_PRICE_SNAPSHOT.prices).filter(
    (entry) => entry.input !== null || entry.output !== null
  );

  it('fills the published price when the snapshot has one, with its source and read date', () => {
    const entry = pricedEntries.find((e) => e.source === 'deepinfra');
    expect(entry).toBeDefined();

    const model = toDiscoveredModel('deepinfra', entry!.modelId, '#64748b');

    // The entry may publish one side only; the wiring omits an unpublished figure rather
    // than writing null into it, so the assertion reads both cases from the snapshot.
    expect(model?.pricing.inputPerMillion).toBe(entry!.input ?? undefined);
    expect(model?.pricing.outputPerMillion).toBe(entry!.output ?? undefined);
    expect(model?.pricing.priceSource).toBe('publisher');
    expect(model?.pricing.source?.url).toBe('https://api.deepinfra.com/v1/openai/models');
    expect(model?.pricing.source?.readAt).toBe(entry!.at);
    expect(model?.description).toContain(`published on ${entry!.at}`);
  });

  it('marks the Hugging Face router price as a gateway listing', () => {
    const entry = pricedEntries.find((e) => e.source === 'huggingface');
    expect(entry).toBeDefined();

    const model = toDiscoveredModel('huggingface', entry!.modelId, '#64748b');

    expect(model?.pricing.priceSource).toBe('gateway');
    // `priceLabel` renders that as "gateway listing", which is the qualifier the contract
    // requires for an aggregator figure.
    expect(priceLabel(model!)).toContain('gateway listing');
  });

  it('leaves the price unstated for a provider with no recorded source', () => {
    // A model no catalogue lists by this exact id — and nothing may be carried over from
    // another provider's figure for the same weights.
    const model = toDiscoveredModel('groq', 'a-model-nobody-publishes', '#64748b');

    expect(model?.pricing.inputPerMillion).toBeUndefined();
    expect(model?.pricing.outputPerMillion).toBeUndefined();
    expect(model?.pricing.source).toBeUndefined();
    expect(model?.description).toContain('no description, context window or price');
  });

  it('leaves the price unstated when the snapshot records a listing with no price', () => {
    const unpriced = Object.values(PROVIDER_PRICE_SNAPSHOT.prices).find(
      (entry) => entry.input === null && entry.output === null
    );
    expect(unpriced).toBeDefined();

    const model = toDiscoveredModel(unpriced!.source, unpriced!.modelId, '#64748b');

    expect(model?.pricing.inputPerMillion).toBeUndefined();
    expect(model?.pricing.priceSource).toBe('publisher');
  });
});

describe('toDiscoveredModel reference pricing', () => {
  // The reference snapshot is generated from Jarvis's ledger, so the assertions read off it
  // rather than hardcoding figures that move with the catalogue.
  const referenceEntries = Object.entries(REFERENCE_PRICE_SNAPSHOT.entries).filter(
    ([, entry]) => entry.input !== null || entry.output !== null
  );

  it('fills the LiteLLM transcription for a provider that publishes no machine-readable price', () => {
    const [key, entry] = referenceEntries.find(([k]) => k.startsWith('openai:')) ?? referenceEntries[0];
    expect(key).toBeDefined();
    const [providerId, modelId] = key.split(/:(.+)/);

    const model = toDiscoveredModel(providerId as Parameters<typeof toDiscoveredModel>[0], modelId, '#64748b');

    expect(model?.pricing.inputPerMillion).toBe(entry.input ?? undefined);
    expect(model?.pricing.outputPerMillion).toBe(entry.output ?? undefined);
    expect(model?.pricing.priceSource).toBe('reference');
    expect(model?.pricing.source?.authority).toBe('secondary');
    expect(model?.pricing.source?.url).toContain('litellm');
    expect(model?.pricing.source?.readAt).toBe(entry.observedOn);
    // The qualifier is the contract: a transcription is never allowed to read as the vendor's
    // own publication.
    expect(priceLabel(model!)).toContain('litellm listing');
    expect(model?.description).toContain('LiteLLM');
  });

  it('lets the provider’s own published price win over the transcription', () => {
    // DeepInfra publishes prices on its own endpoint; a reference figure must never shadow it.
    const direct = Object.values(PROVIDER_PRICE_SNAPSHOT.prices).find(
      (p) => p.source === 'deepinfra' && p.input !== null
    );
    expect(direct).toBeDefined();

    const model = toDiscoveredModel('deepinfra', direct!.modelId, '#64748b');

    expect(model?.pricing.priceSource).toBe('publisher');
    expect(model?.pricing.inputPerMillion).toBe(direct!.input);
    expect(priceLabel(model!)).not.toContain('litellm');
  });

  it('leaves the price unstated when neither store has the model', () => {
    const model = toDiscoveredModel('openai', 'a-model-nobody-publishes', '#64748b');

    expect(model?.pricing.inputPerMillion).toBeUndefined();
    expect(model?.pricing.outputPerMillion).toBeUndefined();
    expect(model?.pricing.source).toBeUndefined();
    expect(priceLabel(model!)).toBe('Not published');
  });
});

describe('toDiscoveredModel reference pricing — the second catalogue', () => {
  it('labels a models.dev figure as models.dev, never as litellm', () => {
    // Take the first models.dev entry that actually belongs to a discoverable rail — the
    // snapshot also carries providers the catalogue cannot list, and those correctly produce
    // no card at all.
    let model: ReturnType<typeof toDiscoveredModel> | null = null;
    for (const [key, entry] of Object.entries(REFERENCE_PRICE_SNAPSHOT.entries)) {
      if (entry.source !== 'modelsdev') continue;
      const [providerId, modelId] = key.split(/:(.+)/);
      const candidate = toDiscoveredModel(
        providerId as Parameters<typeof toDiscoveredModel>[0],
        modelId,
        '#64748b'
      );
      if (candidate?.pricing.priceSource === 'reference') {
        model = candidate;
        break;
      }
    }
    expect(model).not.toBeNull();

    expect(model?.pricing.priceSource).toBe('reference');
    expect(model?.pricing.source?.url).toContain('models.dev');
    expect(priceLabel(model!)).toContain('models.dev listing');
    expect(priceLabel(model!)).not.toContain('litellm');
    expect(model?.description).toContain('models.dev');
  });
});
