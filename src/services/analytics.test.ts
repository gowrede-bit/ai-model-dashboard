// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from './analytics';

const SESSION_KEY = 'modelpulse_session_id';

/** Remove `sendBeacon` so the fetch path is the one under test. */
function withoutBeacon() {
  Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: undefined });
}

function mockFetch() {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function bodyOf(fetchMock: ReturnType<typeof mockFetch>, call = 0) {
  return JSON.parse(fetchMock.mock.calls[call][1].body as string);
}

describe('analytics track', () => {
  beforeEach(() => {
    sessionStorage.clear();
    withoutBeacon();
    delete (navigator as unknown as { doNotTrack?: string }).doNotTrack;
    delete (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the event with a tab-scoped session id', () => {
    const fetchMock = mockFetch();

    track('model_measure', { provider: 'groq', model: 'llama' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/events-api/event');
    expect(init.method).toBe('POST');
    expect(init.keepalive).toBe(true);

    const body = bodyOf(fetchMock);
    expect(body.name).toBe('model_measure');
    expect(body.props).toEqual({ provider: 'groq', model: 'llama' });
    expect(body.sessionId).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(sessionStorage.getItem(SESSION_KEY)).toBe(body.sessionId);
  });

  it('reuses the same session id for the life of the tab', () => {
    const fetchMock = mockFetch();

    track('page_view', { surface: 'landing' });
    track('tab_view', { tab: 'catalog' });

    expect(bodyOf(fetchMock, 0).sessionId).toBe(bodyOf(fetchMock, 1).sessionId);
  });

  it('uses sendBeacon when it is available', () => {
    const fetchMock = mockFetch();
    const beacon = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: beacon });

    track('page_view', { surface: 'landing' });

    expect(beacon).toHaveBeenCalledTimes(1);
    expect(beacon.mock.calls[0][0]).toBe('/events-api/event');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('drops the event when Do Not Track is on', () => {
    const fetchMock = mockFetch();
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });

    track('page_view', { surface: 'landing' });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('drops the event under Global Privacy Control', () => {
    const fetchMock = mockFetch();
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });

    track('page_view', { surface: 'landing' });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not throw when delivery fails', () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);

    expect(() => track('page_view', { surface: 'landing' })).not.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});