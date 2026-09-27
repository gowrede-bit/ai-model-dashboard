import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import {
  normaliseModelId,
  resolveUpstreamModelId,
  fetchProviderModelIds,
  clearModelListCache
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
