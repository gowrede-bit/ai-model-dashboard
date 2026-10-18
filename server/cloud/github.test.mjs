import { describe, it, expect } from 'vitest';

import {
  createGitHubProvider,
  GitHubAuthError,
  GITHUB_TOKEN_ENDPOINT,
  GITHUB_API_BASE
} from './github.mjs';

/**
 * GitHub's side of the OAuth handshake, against a stubbed GitHub.
 *
 * The interesting difference from Google: there is no signed token to verify, so identity is
 * whatever GitHub's API says when asked with the access token. The check that carries the security
 * is therefore the **email choice** — `/user`'s own `email` field is null for anyone keeping their
 * address private, and it is not guaranteed verified, so the address must come from
 * `/user/emails` filtered to `primary && verified`.
 */

const CLIENT_ID = 'test-github-client';
const CLIENT_SECRET = 'test-github-secret';
const clock = { now: Date.parse('2026-10-18T07:00:00.000Z') };

function makeProvider({ emails, profile, tokenStatus = 200, tokenBody, emailStatus = 200 } = {}) {
  const calls = [];

  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });

    if (url === GITHUB_TOKEN_ENDPOINT) {
      const body =
        tokenBody ??
        (tokenStatus === 200
          ? { access_token: 'gho_test_token', token_type: 'bearer', scope: 'read:user,user:email' }
          : { error: 'bad_verification_code', error_description: 'The code passed is incorrect.' });
      return { ok: tokenStatus === 200, status: tokenStatus, text: async () => JSON.stringify(body) };
    }

    if (url === `${GITHUB_API_BASE}/user`) {
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify(
            profile ?? { id: 4242, login: 'octocat', name: 'The Octocat', email: null }
          )
      };
    }

    if (url === `${GITHUB_API_BASE}/user/emails`) {
      return {
        ok: emailStatus === 200,
        status: emailStatus,
        text: async () => JSON.stringify(emails ?? [])
      };
    }

    throw new Error(`unexpected fetch ${url}`);
  };

  return {
    calls,
    provider: createGitHubProvider({
      env: {
        GITHUB_CLIENT_ID: CLIENT_ID,
        GITHUB_CLIENT_SECRET: CLIENT_SECRET,
        GITHUB_REDIRECT_URI: 'http://localhost:4173/auth-api/github/callback'
      },
      pepper: 'test-pepper',
      fetchImpl,
      now: () => clock.now,
      log: () => {}
    })
  };
}

describe('configuration', () => {
  it('is off unless both halves are present', () => {
    const half = createGitHubProvider({
      env: { GITHUB_CLIENT_ID: CLIENT_ID },
      pepper: 'p',
      log: () => {}
    });
    expect(half.configured).toBe(false);
    expect(() => half.buildAuthorizeUrl('x')).toThrow(/not configured/i);
  });

  it('asks for the minimum scope and carries the state', () => {
    const { provider } = makeProvider();
    const url = new URL(provider.buildAuthorizeUrl('state-1'));

    expect(url.hostname).toBe('github.com');
    expect(url.pathname).toBe('/login/oauth/authorize');
    expect(url.searchParams.get('client_id')).toBe(CLIENT_ID);
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:4173/auth-api/github/callback'
    );
    expect(url.searchParams.get('scope')).toBe('read:user user:email');
    expect(url.searchParams.get('state')).toBe('state-1');
  });
});

describe('code exchange', () => {
  it('trades the code for a token, then asks GitHub who it belongs to', async () => {
    const { provider, calls } = makeProvider({
      emails: [
        { email: 'old@example.com', primary: false, verified: true },
        { email: 'Octocat@Example.com', primary: true, verified: true }
      ]
    });

    const identity = await provider.exchangeCode('the-code');

    const tokenCall = calls.find((call) => call.url === GITHUB_TOKEN_ENDPOINT);
    const body = new URLSearchParams(String(tokenCall.init.body));
    expect(body.get('code')).toBe('the-code');
    expect(body.get('client_secret')).toBe(CLIENT_SECRET);

    // The address is the primary one, lowercased so it cannot split an account.
    expect(identity.email).toBe('octocat@example.com');
    expect(identity.name).toBe('The Octocat');
    expect(identity.subject).toBe('4242');

    // The API calls carry the token as a bearer, never in a query string.
    const userCall = calls.find((call) => call.url === `${GITHUB_API_BASE}/user`);
    expect(userCall.init.headers.authorization).toBe('Bearer gho_test_token');
  });

  it('ignores an unverified primary and uses a verified one', async () => {
    const { provider } = makeProvider({
      emails: [
        { email: 'primary@example.com', primary: true, verified: false },
        { email: 'real@example.com', primary: false, verified: true }
      ]
    });

    const identity = await provider.exchangeCode('c');
    expect(identity.email).toBe('real@example.com');
  });

  it('refuses an account with no verified address', async () => {
    const { provider } = makeProvider({
      emails: [{ email: 'unverified@example.com', primary: true, verified: false }]
    });

    await expect(provider.exchangeCode('c')).rejects.toThrow(/no verified email/i);
  });

  it('falls back to the login when the profile has no name', async () => {
    const { provider } = makeProvider({
      profile: { id: 7, login: 'ghost', name: null },
      emails: [{ email: 'ghost@example.com', primary: true, verified: true }]
    });

    expect((await provider.exchangeCode('c')).name).toBe('ghost');
  });

  it('surfaces GitHub’s own explanation when the code is refused', async () => {
    const { provider } = makeProvider({ tokenStatus: 400 });

    await expect(provider.exchangeCode('stale')).rejects.toThrow(/The code passed is incorrect/i);
  });

  it('explains a missing user:email scope rather than pretending the account has no address', async () => {
    const { provider } = makeProvider({ emailStatus: 403 });

    await expect(provider.exchangeCode('c')).rejects.toThrow(/user:email scope/i);
  });

  it('parses a form-encoded token response, which is what GitHub sends without Accept: json', async () => {
    const { provider } = makeProvider({
      tokenBody: undefined,
      emails: [{ email: 'form@example.com', primary: true, verified: true }]
    });

    // Simulate the form body by overriding just this response.
    const formProvider = createGitHubProvider({
      env: { GITHUB_CLIENT_ID: CLIENT_ID, GITHUB_CLIENT_SECRET: CLIENT_SECRET },
      pepper: 'p',
      now: () => clock.now,
      log: () => {},
      fetchImpl: async (url) => {
        if (url === GITHUB_TOKEN_ENDPOINT) {
          return {
            ok: true,
            status: 200,
            text: async () => 'access_token=gho_form&token_type=bearer&scope=read%3Auser'
          };
        }
        if (url === `${GITHUB_API_BASE}/user`) {
          return { ok: true, status: 200, text: async () => JSON.stringify({ id: 1, login: 'f', name: 'F' }) };
        }
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify([{ email: 'form@example.com', primary: true, verified: true }])
        };
      }
    });

    expect((await formProvider.exchangeCode('c')).email).toBe('form@example.com');
    expect(provider).toBeTruthy();
  });
});

describe('state', () => {
  it('round-trips the origin and rejects a forged one', () => {
    const { provider } = makeProvider();
    const state = provider.signState({ origin: 'http://localhost:4173' });
    expect(provider.verifyState(state).o).toBe('http://localhost:4173');

    expect(() => provider.verifyState('forged.value')).toThrow(GitHubAuthError);
    expect(() => provider.verifyState('forged.value')).toThrow(/did not come from this service/i);
  });
});
