import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { discoverStaticModels, discoverProviderModels } from './providerModelCatalog';
import { clearModelListCache } from './modelIdResolver';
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
    expect(models.every((m) => m.providerId === 'nvidia_nim')).toBe(true);
  });

  it('sends the provider its own id, so nothing has to be resolved later', () => {
    for (const model of discoverStaticModels([])) {
      expect(model.upstreamModelId).toBeTruthy();
      expect(model.upstreamModelId).toContain('/');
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
    // Every response carried the same id, so the cross-provider dedupe keeps exactly one.
    expect(models).toHaveLength(1);
  });

  it('adds the models a keyed provider publishes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () =>
      listResponse(['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'])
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

  it('never touches OpenRouter, which the registry merge already covers', async () => {
    const fetchMock = vi.fn(async (_url: unknown) => listResponse(['x']));
    vi.stubGlobal('fetch', fetchMock);

    await discoverProviderModels({ openrouter: 'k' }, []);

    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.includes('openrouter'))).toBe(false);
  });

  it('ignores a provider whose list call fails, without failing the rest', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: unknown) => {
      if (String(url).includes('groq')) throw new Error('offline');
      return listResponse(['deepseek-chat']);
    }));

    const models = await discoverProviderModels({ groq: 'k', deepseek: 'k' }, []);

    expect(models.map((m) => m.upstreamModelId)).toEqual(['deepseek-chat']);
  });
});
