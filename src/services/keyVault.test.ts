import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { adoptVaultKeys, loadVaultKeys, saveVaultKeys, watchMachineKeys } from './keyVault';
import { API_KEYS_STORAGE_KEY, KEY_STORAGE_MODE_KEY } from './apiProber';

/**
 * The machine key vault, from the browser's side.
 *
 * The feature is "enter a key once and every browser on this laptop already has it", so the cases
 * worth pinning are the ones where that could go wrong quietly: an absent service being mistaken
 * for an empty vault, a merge that drops keys the user already had, and a `session` mode that
 * starts reading a file it promised not to touch.
 *
 * `fetch` is stubbed rather than a server being started, so these stay unit tests of the client.
 */

const realFetch = globalThis.fetch;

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

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });
}

/** A browser with no stored preference and an empty key set. */
function freshBrowser(seed: Record<string, string> = {}) {
  const local = memoryStorage(seed);
  const session = memoryStorage();
  vi.stubGlobal('localStorage', local);
  vi.stubGlobal('sessionStorage', session);
  return { local, session };
}

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('loadVaultKeys', () => {
  it('answers null when the service is not there', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    await expect(loadVaultKeys()).resolves.toBeNull();
  });

  it('answers null rather than an empty vault when the route is missing', async () => {
    // An older service build, or anything else answering on this origin. `null` is what stops the
    // boot-time merge from treating "no vault" as "a vault with nothing in it" and wiping keys.
    globalThis.fetch = vi.fn(async () => jsonResponse({ ok: false }, 404)) as unknown as typeof fetch;

    await expect(loadVaultKeys()).resolves.toBeNull();
  });

  it('answers an empty object when the vault is genuinely empty', async () => {
    globalThis.fetch = vi.fn(async () => jsonResponse({ ok: true, keys: {} })) as unknown as typeof fetch;

    // Distinct from `null`, and the distinction is load-bearing.
    await expect(loadVaultKeys()).resolves.toEqual({});
  });

  it('drops anything that is not a usable key', async () => {
    globalThis.fetch = vi.fn(async () =>
      jsonResponse({ ok: true, keys: { groq: '  gsk_ok  ', openai: '', xai: 42, deepseek: null } })
    ) as unknown as typeof fetch;

    await expect(loadVaultKeys()).resolves.toEqual({ groq: 'gsk_ok' });
  });
});

describe('saveVaultKeys', () => {
  it('reports success when the vault accepts the write', async () => {
    const spy = vi.fn(async () => jsonResponse({ ok: true, providers: ['groq'] }));
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(saveVaultKeys({ groq: 'gsk_abc' })).resolves.toBe(true);

    const [url, init] = spy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/keys');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(String(init.body))).toEqual({ keys: { groq: 'gsk_abc' } });
  });

  it('reports failure instead of throwing when the service is gone', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    // The caller uses this to say "saved here, but not on this machine" rather than claiming a
    // save that only reached one browser.
    await expect(saveVaultKeys({ groq: 'gsk_abc' })).resolves.toBe(false);
  });
});

describe('adoptVaultKeys', () => {
  it('adopts the machine keys into a browser that has none', async () => {
    const { local } = freshBrowser();
    globalThis.fetch = vi.fn(async () =>
      jsonResponse({ ok: true, keys: { groq: 'gsk_from_vault' } })
    ) as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toEqual({ groq: 'gsk_from_vault' });

    // This is the feature: a browser that has never seen a key now has it, without the user
    // typing anything.
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({ groq: 'gsk_from_vault' });
    expect(local._data[KEY_STORAGE_MODE_KEY]).toBe('machine');
  });

  it('seeds a never-written vault from keys this browser already had', async () => {
    freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ openai: 'sk_from_browser' }) });

    const spy = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'PUT'
        ? jsonResponse({ ok: true })
        : jsonResponse({ ok: true, exists: false, keys: {} })
    );
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toEqual({ openai: 'sk_from_browser' });

    // The upgrade path: someone who entered keys before the vault existed has them in
    // localStorage and nowhere else, and dropping them would look like the feature losing them.
    const put = spy.mock.calls.find(([, init]) => (init as RequestInit | undefined)?.method === 'PUT');
    expect(put).toBeDefined();
    expect(JSON.parse(String((put![1] as RequestInit).body))).toEqual({
      keys: { openai: 'sk_from_browser' }
    });
  });

  it('lets the vault win when both hold a key for the same provider', async () => {
    freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_stale' }) });
    globalThis.fetch = vi.fn(async () =>
      jsonResponse({ ok: true, exists: true, keys: { groq: 'gsk_fresh' } })
    ) as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toEqual({ groq: 'gsk_fresh' });
  });

  it('does not write the vault when it already matches', async () => {
    freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_same' }) });

    const spy = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'PUT'
        ? jsonResponse({ ok: true })
        : jsonResponse({ ok: true, exists: false, keys: { groq: 'gsk_same' } })
    );
    globalThis.fetch = spy as unknown as typeof fetch;

    await adoptVaultKeys();

    // A pointless write on every page load would churn the file and, worse, make the vault look
    // like it changed when it did not.
    expect(spy.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.method === 'PUT')).toBe(false);
  });

  it('leaves the browser untouched when the service is absent', async () => {
    const { local } = freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_kept' }) });
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toBeNull();

    // The static-build case: the app must behave exactly as it did before the vault existed.
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({ groq: 'gsk_kept' });
  });

  it('never reads the vault in session-only mode', async () => {
    const { local } = freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'session' });
    const spy = vi.fn(async () => jsonResponse({ ok: true, keys: { groq: 'gsk_from_vault' } }));
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toBeNull();

    // "Nothing is written to disk" is the promise that mode makes. Adopting a file of keys into
    // it would break the promise in the other direction, so no request is made at all.
    expect(spy).not.toHaveBeenCalled();
    expect(local._data[API_KEYS_STORAGE_KEY]).toBeUndefined();
  });

  it('does not override a browser-only choice', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'local' });
    const spy = vi.fn(async () => jsonResponse({ ok: true, keys: { groq: 'gsk_from_vault' } }));
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toBeNull();

    expect(spy).not.toHaveBeenCalled();
  });

  /**
   * Deleting a key has to stick.
   *
   * The boot merge pushes keys only this browser held *up* into the vault, which is what makes the
   * upgrade path work — and it is also how a deleted key comes back. Browser A removes a key, the
   * vault loses it, and browser B, still holding its old copy, pushes it straight back. The user
   * deletes a key and watches it reappear, which makes the delete look broken.
   *
   * The rule that fixes it: **a vault that exists is the truth.** Seeding from the browser happens
   * exactly once, when the vault has never been written at all.
   */
  it('adopts a deletion made in another browser instead of resurrecting it', async () => {
    freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_deleted_elsewhere' }) });

    const spy = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'PUT'
        ? jsonResponse({ ok: true })
        : jsonResponse({ ok: true, exists: true, keys: { openai: 'sk_still_here' } })
    );
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toEqual({ openai: 'sk_still_here' });

    // Writing our stale copy back would make the delete impossible to complete — it would undo
    // itself on every load of any browser that still held the key.
    expect(spy.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.method === 'PUT')).toBe(
      false
    );
  });

  it('seeds a vault that has never been written from the keys this browser already holds', async () => {
    freshBrowser({ [API_KEYS_STORAGE_KEY]: JSON.stringify({ groq: 'gsk_first_run' }) });

    const spy = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'PUT'
        ? jsonResponse({ ok: true })
        : jsonResponse({ ok: true, exists: false, keys: {} })
    );
    globalThis.fetch = spy as unknown as typeof fetch;

    await expect(adoptVaultKeys()).resolves.toEqual({ groq: 'gsk_first_run' });

    // The upgrade path: keys entered before the vault existed must not be lost on first run.
    const put = spy.mock.calls.find(([, init]) => (init as RequestInit | undefined)?.method === 'PUT');
    expect(JSON.parse(String((put![1] as RequestInit).body))).toEqual({
      keys: { groq: 'gsk_first_run' }
    });
  });
});

/**
 * Keeping an already-open page in step with the vault.
 *
 * This is the difference between "every browser has the keys" and "every browser has the keys
 * after you reload it". Two channels cover two different gaps — `storage` events for other tabs of
 * the same browser, and polling for other browsers, which share no event channel at all — so both
 * are pinned here, along with the three states in which the poll must stay silent.
 */

/** Minimal event target, so the listeners can be counted and fired from the test. */
function fakeEventTarget() {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  return {
    addEventListener(type: string, fn: (event: unknown) => void) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: (event: unknown) => void) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, event: unknown = {}) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    listenerCount(type: string) {
      return listeners.get(type)?.size ?? 0;
    }
  };
}

describe('watchMachineKeys', () => {
  const VAULT_POLL_MS = 5000;

  let vault: Record<string, string>;
  let revision: string;
  let win: ReturnType<typeof fakeEventTarget>;
  let doc: ReturnType<typeof fakeEventTarget> & { visibilityState: string };
  let fetchCalls: string[];

  /** A stub service whose revision moves whenever a PUT changes the vault, as the real one does. */
  function stubService() {
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      fetchCalls.push(`${init?.method ?? 'GET'} ${url}`);

      if (url === '/api/keys/revision') return jsonResponse({ ok: true, revision });
      if (url === '/api/keys' && init?.method === 'PUT') {
        vault = JSON.parse(String(init.body)).keys as Record<string, string>;
        revision = `rev:${JSON.stringify(vault)}`;
        return jsonResponse({ ok: true });
      }
      if (url === '/api/keys') return jsonResponse({ ok: true, keys: vault, exists: true });
      return jsonResponse({ ok: false }, 404);
    }) as unknown as typeof fetch;
  }

  /** Let the subscriber's initial check settle. */
  const settle = () => vi.advanceTimersByTimeAsync(0);

  /** Advance past one poll interval and let the async check finish. */
  const pollOnce = () => vi.advanceTimersByTimeAsync(VAULT_POLL_MS + 1);

  beforeEach(() => {
    vi.useFakeTimers();
    vault = {};
    revision = 'rev:{}';
    fetchCalls = [];

    win = fakeEventTarget();
    doc = { ...fakeEventTarget(), visibilityState: 'visible' };
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', doc);
  });

  it('adopts once on subscribe, then stays quiet while the vault holds still', async () => {
    const { local } = freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    vault = { groq: 'gsk_already_there' };
    revision = 'rev:existing';
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();

    // Adopting on the first reading is deliberate: a page opened while the service was down takes
    // its first reading *after* another browser may already have saved, and recording a baseline
    // instead would leave it ignoring the change it just detected.
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ groq: 'gsk_already_there' });

    await pollOnce();
    await pollOnce();

    // And an unchanged vault writes nothing further.
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({
      groq: 'gsk_already_there'
    });

    stop();
  });

  it('picks up a key another browser saved, with no reload', async () => {
    const { local } = freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();

    // Another browser saves. Nothing about this page changes — no event, no navigation.
    vault = { groq: 'gsk_saved_elsewhere' };
    revision = 'rev:moved';
    await pollOnce();

    expect(onChange).toHaveBeenCalledWith({ groq: 'gsk_saved_elsewhere' });
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({
      groq: 'gsk_saved_elsewhere'
    });

    stop();
  });

  it('drops a key another browser deleted, instead of keeping its own copy', async () => {
    const { local } = freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    vault = { groq: 'gsk_a', openai: 'sk_b' };
    revision = 'rev:two';
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({
      groq: 'gsk_a',
      openai: 'sk_b'
    });

    // Another browser removes one of them.
    vault = { openai: 'sk_b' };
    revision = 'rev:one';
    await pollOnce();

    // The delete has to land here too. Holding on to `groq` and pushing it back would undo the
    // delete in the vault, which is the difference between a live update and a live argument.
    expect(onChange).toHaveBeenLastCalledWith({ openai: 'sk_b' });
    expect(JSON.parse(String(local._data[API_KEYS_STORAGE_KEY]))).toEqual({ openai: 'sk_b' });

    stop();
  });

  it('stays quiet while the vault holds still', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();
    // The subscribe-time adopt is expected; what matters is that the polls after it are silent.
    const afterSubscribe = onChange.mock.calls.length;

    await pollOnce();
    await pollOnce();
    await pollOnce();

    // It polls, but a poll that finds no change must not re-render or rewrite anything.
    expect(onChange.mock.calls.length).toBe(afterSubscribe);
    expect(fetchCalls.filter((call) => call.includes('/api/keys/revision'))).toHaveLength(4);

    stop();
  });

  it('never polls the vault in session-only mode', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'session' });
    vault = { groq: 'gsk_from_vault' };
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();
    await pollOnce();

    // "Nothing is written to disk" is that mode's promise. Reading a file of keys into it would
    // break the promise in the other direction, so no request is made at all.
    expect(fetchCalls).toEqual([]);
    expect(onChange).not.toHaveBeenCalled();

    stop();
  });

  it('does not poll while the page is hidden', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    doc.visibilityState = 'hidden';
    stubService();

    const stop = watchMachineKeys(vi.fn());
    await settle();
    await pollOnce();

    // A background tab polling forever is traffic nobody asked for.
    expect(fetchCalls).toEqual([]);

    stop();
  });

  it('checks immediately when the page becomes visible again', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    doc.visibilityState = 'hidden';
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();

    vault = { groq: 'gsk_saved_while_away' };
    revision = 'rev:moved';
    doc.visibilityState = 'visible';
    doc.dispatch('visibilitychange');
    await settle();

    // Switching back to the tab is exactly when a stale key set would be noticed, so waiting for
    // the next poll would be the wrong trade.
    expect(onChange).toHaveBeenCalledWith({ groq: 'gsk_saved_while_away' });

    stop();
  });

  it('updates immediately on a storage event from another tab', async () => {
    const { local } = freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();

    // Another tab of this same browser wrote. The browser delivers this itself — no poll needed.
    local.setItem(API_KEYS_STORAGE_KEY, JSON.stringify({ openai: 'sk_from_other_tab' }));
    win.dispatch('storage', { key: API_KEYS_STORAGE_KEY });
    await settle();

    expect(onChange).toHaveBeenCalledWith({ openai: 'sk_from_other_tab' });
    // And it did not need to ask the service anything.
    expect(fetchCalls.filter((call) => call.includes('/api/keys/revision'))).toHaveLength(1);

    stop();
  });

  it('ignores storage events for unrelated keys', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    stubService();

    const onChange = vi.fn();
    const stop = watchMachineKeys(onChange);
    await settle();
    const afterSubscribe = onChange.mock.calls.length;

    // Measurements are written to `localStorage` too. Refreshing the key state for those would
    // re-render the header every time a sweep lands.
    win.dispatch('storage', { key: 'modelpulse_inference_samples' });
    win.dispatch('storage', { key: 'something_else_entirely' });

    expect(onChange.mock.calls.length).toBe(afterSubscribe);

    stop();
  });

  it('stops polling and drops its listeners when told to', async () => {
    freshBrowser({ [KEY_STORAGE_MODE_KEY]: 'machine' });
    stubService();

    const stop = watchMachineKeys(vi.fn());
    await settle();
    const before = fetchCalls.length;

    stop();
    await pollOnce();

    expect(fetchCalls).toHaveLength(before);
    // Leaving either listener attached would leak on every effect re-subscribe.
    expect(win.listenerCount('storage')).toBe(0);
    expect(doc.listenerCount('visibilitychange')).toBe(0);
  });
});
