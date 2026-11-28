import { describe, it, expect } from 'vitest';
import { createHmac, generateKeyPairSync, sign as cryptoSign } from 'node:crypto';

import {
  createGoogleProvider,
  GoogleAuthError,
  STATE_TTL_MS,
  GOOGLE_TOKEN_ENDPOINT
} from './google.mjs';

/**
 * The OAuth side, tested against a keypair we control.
 *
 * The checks worth pinning are the ones that make a forged token useless: signature, audience,
 * issuer, expiry and `email_verified`. A test that only proved the happy path would pass just as
 * happily against an implementation that never verified anything — so each rejection is asserted
 * on its own, with a token that is valid in every respect except the one under test.
 */

const CLIENT_ID = 'test-client.apps.googleusercontent.com';
const PEPPER = 'test-pepper';
const clock = { now: Date.parse('2026-10-18T06:00:00.000Z') };

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = publicKey.export({ format: 'jwk' });

function b64url(value) {
  return Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');
}

/** A token that is valid in every way, with the ability to break exactly one claim. */
function makeToken(overrides = {}, { kid = 'test-kid', signingKey = privateKey } = {}) {
  const header = b64url({ alg: 'RS256', typ: 'JWT', kid });
  const payload = b64url({
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: '1234567890',
    email: 'reader@example.com',
    email_verified: true,
    name: 'Ada Reader',
    exp: Math.floor(clock.now / 1000) + 3600,
    ...overrides
  });
  const signature = cryptoSign('RSA-SHA256', Buffer.from(`${header}.${payload}`), signingKey).toString(
    'base64url'
  );
  return `${header}.${payload}.${signature}`;
}

function makeProvider(overrides = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });

    if (String(url).includes('certs')) {
      return { ok: true, status: 200, json: async () => ({ keys: [{ ...jwk, kid: 'test-kid', alg: 'RS256' }] }) };
    }
    if (String(url) === GOOGLE_TOKEN_ENDPOINT) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ id_token: makeToken(overrides.tokenClaims ?? {}) })
      };
    }
    // The registration probe asks Google whether the callback is accepted.
    if (String(url).startsWith('https://accounts.google.com/o/oauth2/v2/auth')) {
      if (overrides.authorizeResponse?.fail) throw new Error('probe failed');
      const response = overrides.authorizeResponse ?? { status: 302, headers: { get: () => null } };
      return { ok: response.status < 400, status: response.status, headers: response.headers };
    }
    throw new Error(`unexpected fetch ${url}`);
  };

  const provider = createGoogleProvider({
    env: {
      GOOGLE_CLIENT_ID: CLIENT_ID,
      GOOGLE_CLIENT_SECRET: 'test-secret',
      GOOGLE_REDIRECT_URI: 'http://localhost:4173/auth-api/google/callback'
    },
    pepper: PEPPER,
    fetchImpl,
    now: () => clock.now,
    log: () => {}
  });

  return { provider, calls };
}

describe('configuration', () => {
  it('is off unless both halves of the client are present', () => {
    const half = createGoogleProvider({
      env: { GOOGLE_CLIENT_ID: CLIENT_ID },
      pepper: PEPPER,
      log: () => {}
    });
    expect(half.configured).toBe(false);
    expect(() => half.buildAuthorizeUrl('x')).toThrow(/not configured/i);
  });

  it('builds a consent URL with the right client, redirect and scope', () => {
    const { provider } = makeProvider();
    const url = new URL(provider.buildAuthorizeUrl('state-value'));

    expect(url.hostname).toBe('accounts.google.com');
    expect(url.searchParams.get('client_id')).toBe(CLIENT_ID);
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:4173/auth-api/google/callback'
    );
    expect(url.searchParams.get('scope')).toBe('openid email profile');
    expect(url.searchParams.get('state')).toBe('state-value');
    expect(url.searchParams.get('response_type')).toBe('code');
  });
});

describe('finding the client again', () => {
  it('names the project the client belongs to', () => {
    // A client id starts with the project number, and the client id is public.
    // The owner has more than one project in the console; this is what tells
    // them which one owns the client.
    const { provider } = makeProvider();
    expect(provider.projectNumber).toBe('');
  });

  it('reads the project number out of a real-shaped client id', () => {
    const provider = createGoogleProvider({
      env: {
        GOOGLE_CLIENT_ID: '983941660926-5sgj4hv8heipt6rafj7g52l3f0d63gvj.apps.googleusercontent.com',
        GOOGLE_CLIENT_SECRET: 'test-secret'
      },
      pepper: PEPPER,
      log: () => {}
    });
    expect(provider.projectNumber).toBe('983941660926');
  });
});

describe('the registration probe', () => {
  /**
   * Google answers an authorize request for an unregistered redirect URI with
   * an error redirect instead of the sign-in page. That difference is the
   * only way to know from here whether the button will work — and it saves
   * the reader a dead-end error page at Google.
   */
  it('reports an unregistered callback when Google says so', async () => {
    const mismatch = Buffer.from('redirect_uri_mismatch', 'utf8').toString('base64');
    const { provider } = makeProvider({
      authorizeResponse: {
        status: 302,
        headers: { get: (name) => (name.toLowerCase() === 'location' ? `https://accounts.google.com/signin/oauth/error?authError=${mismatch}` : null) }
      }
    });
    const result = await provider.probeRedirectRegistration('https://box.tail8fb3df.ts.net');
    expect(result.registered).toBe(false);
    expect(result.reason).toBe('redirect_uri_mismatch');
    expect(result.redirectUri).toBe('https://box.tail8fb3df.ts.net/auth-api/google/callback');
  });

  it('reports a registered callback when Google goes on to the sign-in page', async () => {
    const { provider } = makeProvider({
      authorizeResponse: {
        status: 302,
        headers: { get: (name) => (name.toLowerCase() === 'location' ? 'https://accounts.google.com/signin/oauth/authorization' : null) }
      }
    });
    const result = await provider.probeRedirectRegistration('https://box.tail8fb3df.ts.net');
    expect(result.registered).toBe(true);
  });

  it('says "unknown" rather than "broken" when the probe cannot answer', async () => {
    const { provider } = makeProvider({ authorizeResponse: { fail: true } });
    const result = await provider.probeRedirectRegistration('https://box.tail8fb3df.ts.net');
    expect(result.registered).toBeNull();
    expect(result.reason).toBe('probe_failed');
  });

  it('asks Google once per callback, not once per click', async () => {
    const { provider, calls } = makeProvider({
      authorizeResponse: {
        status: 302,
        headers: { get: (name) => (name.toLowerCase() === 'location' ? 'https://accounts.google.com/signin/oauth/authorization' : null) }
      }
    });
    await provider.probeRedirectRegistration('https://box.tail8fb3df.ts.net');
    await provider.probeRedirectRegistration('https://box.tail8fb3df.ts.net');
    const probes = calls.filter((call) => String(call.url).includes('accounts.google.com/o/oauth2/v2/auth'));
    expect(probes).toHaveLength(1);
  });
});

describe('the redirect URI follows the address the reader is on', () => {
  it('keeps the configured URI when the request came from that origin', () => {
    const { provider } = makeProvider();
    expect(provider.redirectUriFor('http://localhost:4173')).toBe(
      'http://localhost:4173/auth-api/google/callback'
    );
  });

  it('builds the callback of the origin the request came from', () => {
    // Google accepts a redirect URI only when it is EXACTLY registered. One
    // registered address cannot serve the published domain and a test address
    // at the same time, so the URI follows the reader.
    const { provider } = makeProvider();
    expect(provider.redirectUriFor('https://box.tail8fb3df.ts.net')).toBe(
      'https://box.tail8fb3df.ts.net/auth-api/google/callback'
    );
  });

  it('puts that URI in the consent URL', () => {
    const { provider } = makeProvider();
    const url = new URL(
      provider.buildAuthorizeUrl('state-value', { origin: 'https://box.tail8fb3df.ts.net' })
    );
    expect(url.searchParams.get('redirect_uri')).toBe(
      'https://box.tail8fb3df.ts.net/auth-api/google/callback'
    );
  });

  it('exchanges the code with the same URI it asked for consent with', async () => {
    // A different URI at the token endpoint is Google's `redirect_uri_mismatch`
    // again, even though the consent screen was fine.
    const { provider, calls } = makeProvider();
    await provider.exchangeCode('auth-code', { origin: 'https://box.tail8fb3df.ts.net' });
    const tokenCall = calls.find((call) => String(call.url).includes('token'));
    const body = new URLSearchParams(String(tokenCall.init.body));
    expect(body.get('redirect_uri')).toBe(
      'https://box.tail8fb3df.ts.net/auth-api/google/callback'
    );
  });

  it('falls back to the configured URI when there is no origin', () => {
    const { provider } = makeProvider();
    expect(provider.redirectUriFor('')).toBe('http://localhost:4173/auth-api/google/callback');
    expect(provider.redirectUriFor(undefined)).toBe(
      'http://localhost:4173/auth-api/google/callback'
    );
  });

  it('ignores an origin it cannot parse rather than building a broken URI', () => {
    const { provider } = makeProvider();
    expect(provider.redirectUriFor('not a url')).toBe(
      'http://localhost:4173/auth-api/google/callback'
    );
  });
});

describe('state', () => {
  it('round-trips the origin it was minted for', () => {
    const { provider } = makeProvider();
    const state = provider.signState({ origin: 'http://localhost:4173' });
    expect(provider.verifyState(state).o).toBe('http://localhost:4173');
  });

  it('rejects a tampered state', () => {
    const { provider } = makeProvider();
    const state = provider.signState({ origin: 'http://localhost:4173' });
    const [payload, mac] = state.split('.');
    const forged = `${Buffer.from(
      JSON.stringify({ n: 'x', t: clock.now, o: 'https://evil.example' })
    ).toString('base64url')}.${mac}`;

    expect(() => provider.verifyState(forged)).toThrow(/did not come from this service/i);
    expect(payload).not.toBe('');
  });

  it('rejects a state signed with a different key', () => {
    const { provider } = makeProvider();
    const payload = Buffer.from(JSON.stringify({ n: 'x', t: clock.now, o: 'http://localhost:4173' })).toString(
      'base64url'
    );
    const mac = createHmac('sha256', 'another-pepper').update(payload).digest('base64url');

    expect(() => provider.verifyState(`${payload}.${mac}`)).toThrow(GoogleAuthError);
  });

  it('rejects a stale state', () => {
    const { provider } = makeProvider();
    const state = provider.signState({ origin: 'http://localhost:4173' });
    clock.now += STATE_TTL_MS + 1;
    try {
      expect(() => provider.verifyState(state)).toThrow(/too long/i);
    } finally {
      clock.now -= STATE_TTL_MS + 1;
    }
  });
});

describe('ID token verification', () => {
  it('accepts a valid token and returns the identity', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(makeToken());

    expect(identity.email).toBe('reader@example.com');
    expect(identity.name).toBe('Ada Reader');
    expect(identity.emailVerified).toBe(true);
  });

  it('normalises the address, so casing cannot create a second account', async () => {
    const { provider } = makeProvider();
    const identity = await provider.verifyIdToken(makeToken({ email: 'Ada@Example.COM' }));
    expect(identity.email).toBe('ada@example.com');
  });

  it('rejects a token signed by someone else', async () => {
    const { provider } = makeProvider();
    const { privateKey: attacker } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const forged = makeToken({}, { signingKey: attacker });

    await expect(provider.verifyIdToken(forged)).rejects.toThrow(/could not be verified/i);
  });

  it('rejects a token minted for another application', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ aud: 'someone-else' }))).rejects.toThrow(
      /different application/i
    );
  });

  it('rejects a token from another issuer', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ iss: 'https://evil.example' }))).rejects.toThrow(
      /did not come from Google/i
    );
  });

  it('rejects an expired token', async () => {
    const { provider } = makeProvider();
    const expired = makeToken({ exp: Math.floor(clock.now / 1000) - 60 });
    await expect(provider.verifyIdToken(expired)).rejects.toThrow(/expired/i);
  });

  it('rejects an unverified address — otherwise anyone could claim a mailbox', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ email_verified: false }))).rejects.toThrow(
      /verified email/i
    );
  });

  it('rejects a token with no email at all', async () => {
    const { provider } = makeProvider();
    await expect(provider.verifyIdToken(makeToken({ email: undefined }))).rejects.toThrow(/email/i);
  });

  it('rejects an unexpected algorithm rather than trusting the header', async () => {
    const { provider } = makeProvider();
    const header = b64url({ alg: 'none', typ: 'JWT' });
    const payload = b64url({ iss: 'https://accounts.google.com', aud: CLIENT_ID, exp: 9e9 });
    await expect(provider.verifyIdToken(`${header}.${payload}.`)).rejects.toThrow(/algorithm/i);
  });
});

describe('code exchange', () => {
  it('posts the code with the client credentials and returns the identity', async () => {
    const { provider, calls } = makeProvider();
    const identity = await provider.exchangeCode('one-time-code');

    const tokenCall = calls.find((call) => call.url === GOOGLE_TOKEN_ENDPOINT);
    expect(tokenCall).toBeTruthy();
    const body = new URLSearchParams(String(tokenCall.init.body));
    expect(body.get('code')).toBe('one-time-code');
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('client_secret')).toBe('test-secret');
    expect(identity.email).toBe('reader@example.com');
  });

  it('surfaces Google’s own explanation when the exchange is refused', async () => {
    const provider = createGoogleProvider({
      env: { GOOGLE_CLIENT_ID: CLIENT_ID, GOOGLE_CLIENT_SECRET: 'secret' },
      pepper: PEPPER,
      now: () => clock.now,
      log: () => {},
      fetchImpl: async () => ({
        ok: false,
        status: 400,
        json: async () => ({ error: 'invalid_grant', error_description: 'redirect_uri_mismatch' })
      })
    });

    await expect(provider.exchangeCode('code')).rejects.toThrow(/redirect_uri_mismatch/);
  });
});
