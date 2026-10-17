import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import {
  normaliseModelId,
  resolveUpstreamModelId,
  fetchProviderModelIds,
  clearModelListCache,
  PROVIDER_MODELS_URLS
} from './modelIdResolver';
import { makeModel } from '../test/makeModel';
import type { AIModel } from '../types/model';

const listResponse = (ids: string[]) =>
  new Response(JSON.stringify({ data: ids.map((id) => ({ id })) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });

beforeEach(() => clearModelListCache());
afterEach(() => vi.unstubAllGlobals());

describe('normaliseModelId', () => {
  it('strips every separator so equivalent ids compare equal', () => {
    expect(normaliseModelId('llama-3.3-70b')).toBe('llama3370b');
    expect(normaliseModelId('llama_3.3_70b')).toBe('llama3370b');
    expect(normaliseModelId('Llama-3.3-70B')).toBe('llama3370b');
  });

  it('drops the `models/` prefix Google uses', () => {
    expect(normaliseModelId('models/gemini-2.0-flash')).toBe(normaliseModelId('gemini-2.0-flash'));
  });
});

describe('fetchProviderModelIds', () => {
  it('returns the ids the provider publishes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['a', 'b'])));

    expect(await fetchProviderModelIds('groq', 'k')).toEqual(['a', 'b']);
  });

  it('returns null for a provider with no known model list', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    // Cohere's shape is not OpenAI-compatible, so it is deliberately absent.
    expect(await fetchProviderModelIds('cohere', 'k')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns null rather than throwing when the call fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('offline');
    }));

    expect(await fetchProviderModelIds('groq', 'k')).toBeNull();
  });

  it('fetches each provider at most once per session', async () => {
    const fetchMock = vi.fn(async () => listResponse(['a']));
    vi.stubGlobal('fetch', fetchMock);

    await fetchProviderModelIds('groq', 'k');
    await fetchProviderModelIds('groq', 'k');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("Google's model list", () => {
  // Regression guards for the 2026-10-15 fix. Google published no discoverable model list before
  // it, so its chip showed exactly one model however valid the user's key was:
  //   - the configured URL was the OpenAI-compatible `/v1beta/openai/models`, which does not
  //     exist (404 for GET and POST alike, matching a deliberately fake sibling path);
  //   - the native route reads `Authorization: Bearer` as OAuth and answers 401, so the key the
  //     app was sending could never work there either;
  //   - and its list is `{ models: [{ name }] }`, not the `{ data: [{ id }] }` the parser expected.

  it('reads the native endpoint, not the OpenAI-compatible surface that does not exist', () => {
    expect(PROVIDER_MODELS_URLS.google).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models'
    );
    expect(PROVIDER_MODELS_URLS.google).not.toContain('/openai/');
  });

  it('sends the key as x-goog-api-key, because Google reads Bearer as OAuth', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify({ models: [] }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchProviderModelIds('google', 'the-key');

    const headers = (fetchMock.mock.calls[0][1]?.headers ?? {}) as Record<string, string>;
    expect(headers['x-goog-api-key']).toBe('the-key');
    expect(headers.Authorization).toBeUndefined();
  });

  it('sends no auth header at all when no key is held', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify({ models: [] }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchProviderModelIds('google', '');

    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({});
  });

  it('parses { models: [{ name }] } and strips the models/ prefix', async () => {
    vi.stubGlobal('fetch', vi.fn(async () =>
      new Response(
        JSON.stringify({
          models: [
            { name: 'models/gemini-3.8-flash' },
            { name: 'models/gemini-4-argon' },
            { name: 'models/gemma-4-31b-it' }
          ]
        }),
        { status: 200 }
      )
    ));

    expect(await fetchProviderModelIds('google', 'k')).toEqual([
      'gemini-3.8-flash',
      'gemini-4-argon',
      'gemma-4-31b-it'
    ]);
  });

  it('still parses the OpenAI-compatible { data: [{ id }] } shape', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['a', 'b'])));

    expect(await fetchProviderModelIds('groq', 'k')).toEqual(['a', 'b']);
  });
});

describe("Anthropic's model list", () => {
  // Before this, Anthropic was absent from `PROVIDER_MODELS_URLS` entirely, so its chip could
  // only ever show the two Claude 3.5 entries a curator had typed — both of which Anthropic has
  // since retired — however valid the user's key was. Its endpoint is not OpenAI-compatible and
  // does not read `Authorization` at all.

  it('reads /v1/models on the Messages API host', () => {
    expect(PROVIDER_MODELS_URLS.anthropic).toBe('https://api.anthropic.com/v1/models');
  });

  it('sends x-api-key plus the mandatory version and browser-access headers', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify({ data: [] }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchProviderModelIds('anthropic', 'the-key');

    const headers = (fetchMock.mock.calls[0][1]?.headers ?? {}) as Record<string, string>;
    expect(headers['x-api-key']).toBe('the-key');
    expect(headers.Authorization).toBeUndefined();
    // Omitting `anthropic-version` is a 400, not a default — verified by curl, 2026-10-17.
    expect(headers['anthropic-version']).toBe('2023-06-01');
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');
  });

  it('parses the { data: [{ id }] } shape it returns', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['claude-opus-5-5', 'claude-haiku-5-5'])));

    expect(await fetchProviderModelIds('anthropic', 'k')).toEqual([
      'claude-opus-5-5',
      'claude-haiku-5-5'
    ]);
  });
});

describe('resolveUpstreamModelId', () => {
  const model = (over: Partial<AIModel> = {}) =>
    makeModel({ id: 'groq-llama-3.3-70b', providerId: 'groq', ...over });

  it('prefers an explicit id and never calls the provider', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const resolution = await resolveUpstreamModelId(
      model({ upstreamModelId: 'llama-3.3-70b-versatile' }),
      'k'
    );

    expect(resolution).toEqual({ kind: 'explicit', id: 'llama-3.3-70b-versatile' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('matches an exact id from the provider list', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['llama-3.3-70b', 'other'])));

    expect(await resolveUpstreamModelId(model(), 'k')).toEqual({
      kind: 'resolved',
      id: 'llama-3.3-70b'
    });
  });

  it('matches a unique superset id, which is the common case', async () => {
    // The catalogue says `llama-3.3-70b`; Groq actually publishes `llama-3.3-70b-versatile`.
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['llama-3.3-70b-versatile'])));

    expect(await resolveUpstreamModelId(model(), 'k')).toEqual({
      kind: 'resolved',
      id: 'llama-3.3-70b-versatile'
    });
  });

  it('refuses to guess when several ids match, and hands back the candidates', async () => {
    // Picking one of these at random would attribute another model's numbers to this one.
    vi.stubGlobal('fetch', vi.fn(async () =>
      listResponse(['llama-3.3-70b-versatile', 'llama-3.3-70b-specdec'])
    ));

    const resolution = await resolveUpstreamModelId(model(), 'k');

    expect(resolution.kind).toBe('unresolved');
    if (resolution.kind !== 'unresolved') return;
    expect(resolution.id).toBe('llama-3.3-70b');
    expect(resolution.candidates).toEqual([
      'llama-3.3-70b-versatile',
      'llama-3.3-70b-specdec'
    ]);
  });

  it('offers the provider list when nothing matches at all', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => listResponse(['mixtral-8x7b-32768'])));

    const resolution = await resolveUpstreamModelId(model(), 'k');

    expect(resolution.kind).toBe('unresolved');
    if (resolution.kind !== 'unresolved') return;
    expect(resolution.candidates).toEqual(['mixtral-8x7b-32768']);
  });

  it('falls back to the derived id when the list is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 401 })));

    // No list means no basis to override, so the provider gets to judge the derived id.
    expect(await resolveUpstreamModelId(model(), 'k')).toEqual({
      kind: 'derived',
      id: 'llama-3.3-70b'
    });
  });

  it('falls back to the derived id for a provider with no list', async () => {
    vi.stubGlobal('fetch', vi.fn());

    expect(await resolveUpstreamModelId(model({ providerId: 'cohere' }), 'k')).toEqual({
      kind: 'derived',
      id: 'llama-3.3-70b'
    });
  });
});
