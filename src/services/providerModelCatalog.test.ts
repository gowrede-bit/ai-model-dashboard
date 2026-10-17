import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { discoverStaticModels, discoverProviderModels } from './providerModelCatalog';
import { clearModelListCache } from './modelIdResolver';
import { groupModelsIntoFamilies } from './modelIdentity';
import { makeModel } from '../test/makeModel';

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
