import { describe, it, expect } from 'vitest';
import { generateKeyPairSync, sign as cryptoSign } from 'node:crypto';

import { createMicrosoftProvider, MicrosoftAuthError } from './microsoft.mjs';

/**
 * Microsoft's ID token, and the one claim that matters more than any other here.
 *
 * Microsoft does not send `email_verified`. What it can send is **`xms_edov`** — "email domain
 * owner verified" — and when that is explicitly `false`, the tenant issuing the token does not own
 * the domain in the address. Accepting it would let any tenant administrator create a user whose
 * address is `someone@gmail.com` and sign into that person's account here. So the refusals are the
 * interesting half of this file.
 */

const CLIENT_ID = '11111111-2222-3333-4444-555555555555';
const clock = { now: Date.parse('2026-10-18T07:30:00.000Z') };

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = publicKey.export({ format: 'jwk' });

function b64url(value) {
  return Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');
}

function makeToken(overrides = {}, { signingKey = privateKey, kid = 'ms-kid' } = {}) {
  const header = b64url({ alg: 'RS256', typ: 'JWT', kid });
  const payload = b64url({
    iss: 'https://login.microsoftonline.com/9188040d-6c67-4c5b-b112-36a304b66dad/v2.0',
    aud: CLIENT_ID,
    sub: 'ms-sub-1',
    tid: '9188040d-6c67-4c5b-b112-36a304b66dad',
    name: 'Ada Reader',
    email: 'ada@outlook.com',
    exp: Math.floor(clock.now / 1000) + 3600,
    ...overrides
  });
  const signature = cryptoSign('RSA-SHA256', Buffer.from(`${header}.${payload}`), signingKey).toString(
    'base64url'
  );
  return `${header}.${payload}.${signature}`;
}

function makeProvider({ tokenClaims, tenant } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });

    if (String(url).includes('discovery')) {
      return { ok: true, status: 200, json: async () => ({ keys: [{ ...jwk, kid: 'ms-kid' }] }) };
    }
    if (String(url).includes('/token')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ id_token: makeToken(tokenClaims ?? {}) })
      };
    }
    throw new Error(`unexpected fetch ${url}`);
  };

  const provider = createMicrosoftProvider({
    env: {
      MICROSOFT_CLIENT_ID: CLIENT_ID,
      MICROSOFT_CLIENT_SECRET: 'ms-secret',
      ...(tenant ? { MICROSOFT_TENANT: tenant } : {})
    },
    pepper: 'test-pepper',
    fetchImpl,
    now: () => clock.now,
    log: () => {}
  });

  return { provider, calls };
}

describe('configuration', () => {
  it('is off unless both halves are present', () => {
    const half = createMicrosoftProvider({
      env: { MICROSOFT_CLIENT_ID: CLIENT_ID },
      pepper: 'p',
      log: () => {}
    });
    expect(half.configured).toBe(false);
    expect(() => half.buildAuthorizeUrl('x')).toThrow(/not configured/i);
  });

  it('defaults to the common tenant, which accepts work, school and personal accounts', () => {
    const { provider } = makeProvider();
    expect(provider.tenant).toBe('common');
    const url = new URL(provider.buildAuthorizeUrl('s'));
    expect(url.hostname).toBe('login.microsoftonline.com');
    expect(url.pathname).toBe('/common/oauth2/v2.0/authorize');
  });

  it('honours a narrower tenant', () => {
    const { provider } = makeProvider({ tenant: 'consumers' });
    expect(new URL(provider.buildAuthorizeUrl('s')).pathname).toBe('/consumers/oauth2/v2.0/authorize');
  });

  it('asks for openid/email/profile, always shows the account picker, and carries the state', () => {
    const { provider } = makeProvider();
    const url = new URL(provider.buildAuthorizeUrl('state-9'));

    expect(url.searchParams.get('client_id')).toBe(CLIENT_ID);
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('response_mode')).toBe('query');
    expect(url.searchParams.get('scope')).toBe('openid email profile');
    expect(url.searchParams.get('state')).toBe('state-9');
    expect(url.searchParams.get('prompt')).toBe('select_account');
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:4173/auth-api/microsoft/callback'
    );
  });
});

describe('ID token verification', () => {
  it('accepts a valid token and returns the identity', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(makeToken());

    expect(identity.email).toBe('ada@outlook.com');
    expect(identity.name).toBe('Ada Reader');
    expect(identity.subject).toBe('ms-sub-1');
  });

  it('falls back to preferred_username, which is where work accounts put the address', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(
      makeToken({ email: undefined, preferred_username: 'Ada@Contoso.COM' })
    );
    expect(identity.email).toBe('ada@contoso.com');
  });

  it('accepts any tenant in the issuer, because the tenant is the account’s own', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(
      makeToken({ iss: 'https://login.microsoftonline.com/some-tenant-id/v2.0' })
    );
    expect(identity.email).toBe('ada@outlook.com');
  });

  it('refuses a token whose email domain Microsoft has NOT verified', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ xms_edov: false }))).rejects.toThrow(
      /not verified the domain/i
    );
  });

  it('accepts when the domain IS verified', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(makeToken({ xms_edov: true }));
    expect(identity.email).toBe('ada@outlook.com');
  });

  it('rejects a token for another application', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ aud: 'another-app' }))).rejects.toThrow(
      /different application/i
    );
  });

  it('rejects a token from another issuer', async () => {
    const { provider } = makeProvider();
    await expect(
      provider.verifyIdToken(makeToken({ iss: 'https://evil.example/v2.0' }))
    ).rejects.toThrow(/did not come from Microsoft/i);
  });

  it('rejects an expired token', async () => {
    const { provider } = makeProvider();
    await expect(
      provider.verifyIdToken(makeToken({ exp: Math.floor(clock.now / 1000) - 60 }))
    ).rejects.toThrow(/expired/i);
  });

  it('rejects a token signed by someone else', async () => {
    const { provider } = makeProvider();
    const { privateKey: attacker } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    await expect(
      provider.verifyIdToken(makeToken({}, { signingKey: attacker }))
    ).rejects.toThrow(/could not be verified/i);
  });

  it('rejects an account that shared no usable address', async () => {
    const { provider } = makeProvider();
    await expect(
      provider.verifyIdToken(makeToken({ email: undefined, preferred_username: 'not-an-email' }))
    ).rejects.toThrow(/usable email/i);
  });
});

describe('code exchange', () => {
  it('posts the code with the client credentials and returns the identity', async () => {
    const { provider, calls } = makeProvider();
    const identity = await provider.exchangeCode('the-code');

    const tokenCall = calls.find((call) => String(call.url).includes('/token'));
    const body = new URLSearchParams(String(tokenCall.init.body));
    expect(body.get('code')).toBe('the-code');
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('client_secret')).toBe('ms-secret');
    expect(identity.email).toBe('ada@outlook.com');
  });

  it('surfaces Microsoft’s own explanation when the exchange is refused', async () => {
    const provider = createMicrosoftProvider({
      env: { MICROSOFT_CLIENT_ID: CLIENT_ID, MICROSOFT_CLIENT_SECRET: 'secret' },
      pepper: 'p',
      now: () => clock.now,
      log: () => {},
      fetchImpl: async () => ({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'invalid_grant',
          error_description: 'AADSTS50011: The redirect URI does not match'
        })
      })
    });

    await expect(provider.exchangeCode('code')).rejects.toThrow(/AADSTS50011/);
  });
});

describe('state', () => {
  it('round-trips the origin and refuses a forged value', () => {
    const { provider } = makeProvider();
    const state = provider.signState({ origin: 'http://localhost:4173' });
    expect(provider.verifyState(state).o).toBe('http://localhost:4173');
    expect(() => provider.verifyState('forged.value')).toThrow(MicrosoftAuthError);
  });
});
