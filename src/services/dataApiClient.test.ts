import { describe, it, expect, vi, afterEach } from 'vitest';

import {
  createApiKey,
  DataApiError,
  listApiKeys,
  revokeApiKey
} from './dataApiClient';

/**
 * The key endpoints behind the Pro panel.
 *
 * The wire format is snake_case and the app speaks camelCase, so every endpoint has a mapping that
 * can be wrong in a way that still renders — a key listed with no prefix, a date that reads
 * "never" because the column name was misspelled. These pin the mapping rather than the shape of
 * the mock, and pin the one error path the panel actually shows.
 *
 * `localStorage` does not exist in this environment; every reader in the client already guards for
 * that, which is what makes this testable without a DOM.
 */
afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(body: unknown, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: async () => body
  };
}

describe('listApiKeys', () => {
  it('maps the stored columns onto the fields the panel renders', async () => {
    vi.stubGlobal('fetch', async () =>
      jsonResponse({
        ok: true,
        keys: [
          {
            id: 'key_1',
            name: 'prod',
            // The list endpoint aliases this column to camelCase while leaving the timestamps
            // snake_case. The mock carries the real spelling, because the mock carrying mine is
            // how the row ended up printing "undefined…" in the browser.
            keyPrefix: 'mp_abcd',
            last_used_at: '2026-10-25T00:00:00.000Z',
            created_at: '2026-10-20T00:00:00.000Z',
            revoked_at: null
          }
        ]
      })
    );

    const keys = await listApiKeys();

    expect(keys).toEqual([
      {
        id: 'key_1',
        name: 'prod',
        keyPrefix: 'mp_abcd',
        lastUsedAt: '2026-10-25T00:00:00.000Z',
        createdAt: '2026-10-20T00:00:00.000Z',
        // Absent from the JSON, not null: a key with no expiry. It must arrive as null, not as the
        // string "undefined".
        expiresAt: null,
        revokedAt: null
      }
    ]);
  });

  it('answers an empty list rather than throwing when there are no keys', async () => {
    vi.stubGlobal('fetch', async () => jsonResponse({ ok: true, keys: [] }));
    expect(await listApiKeys()).toEqual([]);
  });
});

describe('createApiKey', () => {
  it('unwraps the row the server nests under `key`, not the envelope', async () => {
    // The wire shape, envelope and all. Returning the envelope made `result.key` an object, which
    // the panel rendered as a React child — "Objects are not valid as a React child" blanked the
    // entire app, which is why this test uses the real response rather than a convenient one.
    const calls: Array<{ url: string; body: unknown }> = [];
    vi.stubGlobal('fetch', async (url: unknown, init?: { body?: string }) => {
      calls.push({ url: String(url), body: JSON.parse(init?.body ?? '{}') });
      return jsonResponse({
        ok: true,
        key: {
          id: 'key_2',
          key: 'mp_never-returned-again',
          keyPrefix: 'mp_abcd',
          name: 'staging',
          createdAt: '2026-10-25T00:00:00.000Z',
          expiresAt: null
        }
      });
    });

    const created = await createApiKey({ name: 'staging' });

    expect(created.key).toBe('mp_never-returned-again');
    expect(created.name).toBe('staging');
    expect(calls[0].url).toContain('/auth-api/api-keys');
    expect(calls[0].body).toEqual({ name: 'staging', expiresAt: null });
  });

  it('says so plainly when the envelope arrives without a key', async () => {
    vi.stubGlobal('fetch', async () => jsonResponse({ ok: true }));
    await expect(createApiKey({ name: 'staging' })).rejects.toMatchObject({ code: 'create_failed' });
  });

  it('surfaces the server refusal as a coded error the panel can show', async () => {
    vi.stubGlobal('fetch', async () =>
      jsonResponse(
        { ok: false, code: 'entitlement_required', message: 'The data API is a Pro feature.' },
        { ok: false, status: 403 }
      )
    );

    await expect(createApiKey({ name: 'nope' })).rejects.toMatchObject({
      name: 'DataApiError',
      code: 'entitlement_required',
      status: 403
    });
  });
});

describe('revokeApiKey', () => {
  it('deletes the key by its id', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: unknown, init?: { method?: string }) => {
      calls.push(`${init?.method} ${url}`);
      return jsonResponse({ ok: true, revoked: true });
    });

    await revokeApiKey('key/with slash');

    expect(calls[0]).toBe('DELETE /auth-api/api-keys/key%2Fwith%20slash');
  });
});

describe('DataApiError', () => {
  it('carries the code and status so the caller does not parse the message', () => {
    const err = new DataApiError('rate_limited', 'Too many requests.', 429);
    expect(err.code).toBe('rate_limited');
    expect(err.status).toBe(429);
    expect(err.message).toBe('Too many requests.');
  });
});
