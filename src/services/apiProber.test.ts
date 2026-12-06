import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  toUpstreamModelId,
  fetchLiveGlobalModels,
  maskKey,
  servingProviderId,
  getUserApiKeys,
  saveUserApiKeys,
  getKeyStorageMode,
  hasStoredKeyStorageMode,
  setKeyStorageMode,
  API_KEYS_STORAGE_KEY,
  KEY_STORAGE_MODE_KEY
} from './apiProber';
import { makeModel, makeRegistryModel } from '../test/makeModel';
import { rateLimitLabel, priceLabel } from './metricSelectors';

/**
 * The publisher/gateway split.
 *
 * `providerId` says who made the model; `gatewayId` says who answers the call. They are the same
 * for the hand-curated catalogue and different for everything from OpenRouter's registry. Every
 * key lookup, endpoint choice and model-list URL hangs off this distinction, so it is pinned here
 * rather than left to whichever call site happens to be under test.
 */
describe('servingProviderId', () => {
  it('falls back to the publisher when nothing else serves the model', () => {
    expect(servingProviderId(makeModel({ providerId: 'groq' }))).toBe('groq');
  });

  it('prefers the gateway that actually serves the model', () => {
    expect(servingProviderId(makeRegistryModel())).toBe('openrouter');
  });

  it('keeps the publisher as providerId, because the badge names who made the model', () => {
    expect(makeRegistryModel().providerId).toBe('openai');
  });
});

/**
 * Internal ids are namespaced and OpenRouter-sourced ids encode `/` as `__`. The provider's
 * API expects its own id back, so this mapping has to be exact — a wrong id means a 404 or,
 * worse, a silently different model.
 */
describe('toUpstreamModelId', () => {
  const upstreamIdFor = (id: string) => toUpstreamModelId(makeModel({ id }));

  it('strips the groq namespace prefix', () => {
    expect(upstreamIdFor('groq-llama-3.3-70b')).toBe('llama-3.3-70b');
  });

  it('strips the openrouter namespace prefix and our -free suffix', () => {
    expect(upstreamIdFor('openrouter-qwen-coder-free')).toBe('qwen-coder');
  });

  it('expands the or- prefix and decodes __ back to a path separator', () => {
    expect(upstreamIdFor('or-qwen__qwen-2.5-coder-32b')).toBe('qwen/qwen-2.5-coder-32b');
  });

  it('decodes every __ occurrence, not just the first', () => {
    // The previous implementation chained String.replace with a string argument, which only
    // ever replaces the first match — leaving the second __ intact and corrupting the id.
    expect(upstreamIdFor('or-meta-llama__llama-3.3-70b__instruct')).toBe(
      'meta-llama/llama-3.3-70b/instruct'
    );
  });

  it('leaves mid-string or- sequences alone', () => {
    expect(upstreamIdFor('or-llama-or-3')).toBe('llama-or-3');
  });

  it('only strips a namespace at the start of the id', () => {
    expect(upstreamIdFor('x-groq-model')).toBe('x-groq-model');
  });

  it('only strips a trailing -free suffix, not a mid-string one', () => {
    expect(upstreamIdFor('groq-free-model')).toBe('free-model');
  });

  it('passes through ids with no namespace or suffix', () => {
    expect(upstreamIdFor('claude-3-5-sonnet')).toBe('claude-3-5-sonnet');
    expect(upstreamIdFor('gpt-4o')).toBe('gpt-4o');
    expect(upstreamIdFor('gemini-2.0-flash-free')).toBe('gemini-2.0-flash');
  });
});

/**
 * The registry mapping, exercised against a payload shaped like the real API response.
 *
 * Every assertion here is about *not* inventing data. The registry publishes pricing, context
 * length, modality, capabilities and a creation timestamp — and nothing else. Anything it does
 * not publish must come through empty rather than filled with a plausible-looking stand-in.
 */
describe('fetchLiveGlobalModels registry mapping', () => {
  const payload = {
    data: [
      {
        id: 'deepseek/deepseek-r1-0528',
        name: 'DeepSeek: R1 0528',
        description: 'May 28th update to the original DeepSeek R1.',
        created: 1748455170,
        context_length: 163840,
        pricing: { prompt: '0.0000005', completion: '0.00000215' },
        architecture: { modality: 'text->text', input_modalities: ['text'], tokenizer: 'DeepSeek' },
        supported_parameters: ['tools', 'structured_outputs', 'reasoning', 'temperature'],
        reasoning: { mandatory: true },
        knowledge_cutoff: '2025-03-31',
        hugging_face_id: 'deepseek-ai/DeepSeek-R1-0528',
        top_provider: { max_completion_tokens: 32768, is_moderated: false }
      },
      {
        id: 'vendor/vision-thing',
        name: 'Vendor: Vision Thing',
        context_length: 8192,
        pricing: { prompt: '0', completion: '0' },
        architecture: { modality: 'text+image->text', input_modalities: ['text', 'image'] },
        supported_parameters: ['tools'],
        top_provider: { is_moderated: true }
      },
      {
        // Real shape, copied from the live registry: routers publish `-1` to mean "no single
        // price". This fixture exists so the mapping cannot regress into rendering a figure.
        id: 'openrouter/auto-beta',
        name: 'Auto Router (Beta)',
        context_length: 2000000,
        pricing: { prompt: '-1', completion: '-1' },
        architecture: { modality: 'text->text', input_modalities: ['text'] },
        supported_parameters: ['tools'],
        top_provider: { is_moderated: false }
      }
    ]
  };

  const fetchStub = (async () =>
    new Response(JSON.stringify(payload), { status: 200 })) as unknown as typeof fetch;

  /** Look a mapped model up by id fragment, so assertions do not depend on ranking order. */
  const find = async (fragment: string) => {
    const models = await fetchLiveGlobalModels(fetchStub);
    const model = models.find((m) => m.id.includes(fragment));
    if (!model) throw new Error(`no mapped model matching "${fragment}"`);
    return model;
  };

  it('reads real pricing from the registry rather than a hand-written table', async () => {
    const paid = await find('deepseek-r1');
    expect(paid.pricing.inputPerMillion).toBeCloseTo(0.5, 6);
    expect(paid.pricing.outputPerMillion).toBeCloseTo(2.15, 6);
    expect(paid.pricing.freeTier).toBe(false);
  });

  it('reads the real context window', async () => {
    expect((await find('deepseek-r1')).contextWindow).toBe(163840);
  });

  it('derives the release date from the registry creation timestamp', async () => {
    expect((await find('deepseek-r1')).releaseDate).toBe(
      new Date(1748455170 * 1000).toISOString().slice(0, 10)
    );
  });

  it('derives capabilities from the real supported_parameters list', async () => {
    const bestFor = (await find('deepseek-r1')).bestFor;
    expect(bestFor).toContain('Tool calling');
    expect(bestFor).toContain('Structured output');
    expect(bestFor).toContain('Reasoning');
  });

  it('classifies vision from the real input modalities, not from the id', async () => {
    // The id here contains no "vision" substring, so a passing result proves the modality path.
    expect((await find('vision-thing')).category).toBe('vision');
  });

  it('does not fabricate a rate limit the registry never published', async () => {
    const model = await find('deepseek-r1');
    expect(model.rateLimits).toEqual({});
    expect(rateLimitLabel(model)).toBe('Not published');
  });

  it('treats a negative price sentinel as unpublished, not as a figure', async () => {
    // Routers publish `-1` for "no single price". `Number(x) * 1e6` used to turn that into a real
    // number, and because MAX_LIVE_MODELS admits every listing it reached the card as
    // "$-1000000 in / $-1000000 out per 1M". A negative price is not a price.
    const router = await find('auto-beta');
    expect(router.pricing.inputPerMillion).toBeUndefined();
    expect(router.pricing.outputPerMillion).toBeUndefined();
    expect(priceLabel(router)).toBe('Not published');
    // And unknown must not collapse into "free" either.
    expect(router.pricing.freeTier).toBe(false);
  });

  it('does not write the modality string into parameterSize', async () => {
    const model = await find('deepseek-r1');
    expect(model.parameterSize).toBeUndefined();
    expect(model.modality).toBe('text->text');
  });

  it('carries the remaining real registry facts', async () => {
    const model = await find('deepseek-r1');
    expect(model.maxOutputTokens).toBe(32768);
    expect(model.knowledgeCutoff).toBe('2025-03-31');
    expect(model.huggingFaceId).toBe('deepseek-ai/DeepSeek-R1-0528');
    expect(model.isModerated).toBe(false);
  });

  it('marks a genuinely free listing free, and a paid one as requiring credit', async () => {
    expect((await find('vision-thing')).freeTierType).toBe('100% Free');
    expect((await find('vision-thing')).requiresCreditCard).toBe(false);
    expect((await find('deepseek-r1')).requiresCreditCard).toBe(true);
  });

  it('ships every registry model unprobed, with no observed status', async () => {
    for (const model of await fetchLiveGlobalModels(fetchStub)) {
      expect(model.metrics.probed, model.id).toBe(false);
      expect(model.metrics.latencyMs, model.id).toBeNull();
      expect(model.metrics.tokensPerSec, model.id).toBeNull();
      expect(model.metrics.rttHistory, model.id).toEqual([]);
      expect(model.metrics.statusVerified, model.id).toBe(false);
    }
  });

  it('marks every registry listing as served by OpenRouter, whatever publisher it is filed under', async () => {
    // The registry namespaces ids by publisher, and we keep that publisher because it is a real
    // fact worth showing on the card. It is not, however, who answers the call: the listing is
    // only reachable at OpenRouter's endpoint, with an OpenRouter key, under OpenRouter's id.
    // Pairing the publisher's key with this endpoint is what made every measurement of a registry
    // listing fail — and disclosed the key to a host it did not belong to.
    const models = await fetchLiveGlobalModels(fetchStub);
    expect(models.length).toBeGreaterThan(0);

    for (const model of models) {
      expect(model.gatewayId, model.id).toBe('openrouter');
      expect(model.endpointUrl, model.id).toBe('https://openrouter.ai/api/v1/chat/completions');
    }

    // The publisher mapping still runs, so the badge keeps naming who made the model.
    expect(models.find((m) => m.id.includes('deepseek-r1'))?.providerId).toBe('deepseek');
  });

  it('returns an empty list rather than throwing when the registry is unreachable', async () => {
    const failing = (async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch;
    await expect(fetchLiveGlobalModels(failing)).resolves.toEqual([]);
  });

  it('revalidates the registry rather than trusting a stale cached copy', async () => {
    // OpenRouter sends `stale-while-revalidate=3600`, so a browser may reuse its copy for an
    // hour. That made the catalogue's size depend on the browser's cache state — two readers,
    // two totals — and let a withdrawn listing sit in the catalogue. `cache: 'no-cache'` asks
    // for a fresh copy and still accepts a 304.
    let seen: RequestInit | undefined;
    const stub = (async (_url: unknown, init?: RequestInit) => {
      seen = init;
      return new Response(JSON.stringify({ data: [{ id: 'a' }] }), { status: 200 });
    }) as unknown as typeof fetch;

    await fetchLiveGlobalModels(stub);

    expect(seen?.cache).toBe('no-cache');
  });
});

describe('maskKey', () => {
  it('returns nothing for an empty key', () => {
    expect(maskKey('')).toBe('');
    expect(maskKey('   ')).toBe('');
  });

  it('hides a short key entirely rather than exposing most of it', () => {
    // A 10-character secret must not leak 6 of its characters through the preview.
    const masked = maskKey('shortkey12');
    expect(masked).toBe('••••••••••');
    expect(masked).not.toContain('short');
  });

  it('shows only the head and tail of a realistic key', () => {
    const masked = maskKey('gsk_abcdefghijklmnopqrstuvwxyz0123456789');
    expect(masked).toBe('gsk_ab…6789');
    // The middle of the secret must never appear.
    expect(masked).not.toContain('mnopqr');
  });

  it('is stable for a given key', () => {
    expect(maskKey('sk-proj-abcdefghijklmnop')).toBe(maskKey('sk-proj-abcdefghijklmnop'));
  });
});

/**
 * Key storage.
 *
 * Three modes. `machine` shares one key set across every browser on the laptop through the vault;
 * `local` keeps it in this browser; `session` keeps it in this tab and writes no file. The
 * invariant that matters is the migration: a key saved to one store must not linger in the other,
 * or the "session only" promise (gone when the tab closes) is quietly false.
 *
 * The second invariant is the mode preference itself. `session` must survive the key rename — it
 * is a request not to touch the disk — while the old `local` default must not, because it was
 * never a request at all.
 */
describe('API key storage', () => {
  function memoryStorage(seed: Record<string, string> = {}) {
    const data: Record<string, string> = { ...seed };
    return {
      getItem: (k: string) => (k in data ? data[k] : null),
      setItem: (k: string, v: string) => {
        data[k] = v;
      },
      removeItem: (k: string) => {
        delete data[k];
      },
      clear: () => {
        for (const k of Object.keys(data)) delete data[k];
      },
      _data: data
    };
  }

  afterEach(() => vi.unstubAllGlobals());

  it('defaults to persistent storage when no preference has been stored', () => {
    const local = memoryStorage();
    const session = memoryStorage();
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', session);

    saveUserApiKeys({ groq: 'gsk_test' });

    expect(getKeyStorageMode()).toBe('local');
    expect(local._data[API_KEYS_STORAGE_KEY]).toContain('gsk_test');
    expect(session._data[API_KEYS_STORAGE_KEY]).toBeUndefined();
  });

  it('writes to session storage and clears the persistent copy when asked', () => {
    const local = memoryStorage({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'old' }) });
    const session = memoryStorage();
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', session);

    saveUserApiKeys({ groq: 'gsk_session' }, 'session');

    expect(session._data[API_KEYS_STORAGE_KEY]).toContain('gsk_session');
    // Without this the key would survive a tab close — the exact thing session mode promises.
    expect(local._data[API_KEYS_STORAGE_KEY]).toBeUndefined();
    expect(getKeyStorageMode()).toBe('session');
    expect(getUserApiKeys()).toEqual({ groq: 'gsk_session' });
  });

  it('moves keys back to localStorage when switching to persistent', () => {
    const local = memoryStorage({ [KEY_STORAGE_MODE_KEY]: 'session' });
    const session = memoryStorage({
      [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_session' })
    });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', session);

    saveUserApiKeys({ groq: 'gsk_persist' }, 'local');

    expect(local._data[API_KEYS_STORAGE_KEY]).toContain('gsk_persist');
    expect(session._data[API_KEYS_STORAGE_KEY]).toBeUndefined();
  });

  it('keeps a machine-wide choice in localStorage and clears the session copy', () => {
    const local = memoryStorage();
    const session = memoryStorage({
      [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_session' })
    });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', session);

    saveUserApiKeys({ groq: 'gsk_machine' }, 'machine');

    // Machine mode keeps a browser copy on purpose — the vault is the source of truth, but the
    // app still has to work on the render before the service answers.
    expect(local._data[API_KEYS_STORAGE_KEY]).toContain('gsk_machine');
    expect(session._data[API_KEYS_STORAGE_KEY]).toBeUndefined();
    expect(getKeyStorageMode()).toBe('machine');
    expect(hasStoredKeyStorageMode()).toBe(true);
  });

  it('honours a legacy "session only" choice through the key rename', () => {
    // The mode key was renamed when the vault arrived. `session` was always an explicit "do not
    // write this to disk", so it must survive; losing it would silently start writing keys to
    // disk for someone who had asked the app not to.
    const local = memoryStorage({ modelpulse_key_storage_mode: 'session' });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', memoryStorage());

    expect(getKeyStorageMode()).toBe('session');
    expect(hasStoredKeyStorageMode()).toBe(true);
  });

  it('treats a legacy "local" as no choice at all', () => {
    // Before the vault existed, `local` was the default rather than a decision. Reporting it as a
    // choice would pin every existing user to browser-only storage and hide the machine option
    // from them permanently.
    const local = memoryStorage({ modelpulse_key_storage_mode: 'local' });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', memoryStorage());

    expect(hasStoredKeyStorageMode()).toBe(false);
  });

  it('records a mode without touching the keys', () => {
    const local = memoryStorage({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_keep' }) });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', memoryStorage());

    setKeyStorageMode('machine');

    expect(local._data[KEY_STORAGE_MODE_KEY]).toBe('machine');
    expect(getUserApiKeys()).toEqual({ groq: 'gsk_keep' });
  });
});
