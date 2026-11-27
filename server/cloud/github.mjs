/**
 * "Continue with GitHub".
 *
 * ## How this differs from Google, and why it matters
 *
 * Google hands back a **signed ID token** you can verify offline. GitHub does not — it hands back
 * an opaque access token, and the only way to learn who it belongs to is to *ask GitHub* with it.
 * That is not weaker, it is just a different shape: the token was minted server-side in exchange
 * for our client secret, so it is proof of identity precisely because GitHub itself answers the
 * question.
 *
 * ## The email needs its own request
 *
 * `/user` returns an `email` field, but it is **null** whenever the account keeps its address
 * private (the default for many people), and it is not guaranteed verified. So identity comes from
 * `/user/emails`, filtered to `primary && verified` — the same rule Google's `email_verified`
 * enforces. Accepting an unverified address would let someone sign in as an address they do not
 * own, and take over the account that address already has.
 */
import { createStateSigner, StateError } from './oauthState.mjs';

export const GITHUB_AUTHORIZE_ENDPOINT = 'https://github.com/login/oauth/authorize';
export const GITHUB_TOKEN_ENDPOINT = 'https://github.com/login/oauth/access_token';
export const GITHUB_API_BASE = 'https://api.github.com';

/** Minimal scope: read the profile, and read the address list so a verified one can be chosen. */
const SCOPE = 'read:user user:email';

export class GitHubAuthError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'GitHubAuthError';
    this.code = code;
    this.status = status;
  }
}

/**
 * @param {{
 *   env: Record<string,string|undefined>,
 *   pepper: string,
 *   fetchImpl?: typeof fetch,
 *   now?: () => number,
 *   log?: (...args: any[]) => void
 * }} options
 */
export function createGitHubProvider({
  env,
  pepper,
  fetchImpl = fetch,
  now = () => Date.now(),
  log = console.log
}) {
  const clientId = String(env.GITHUB_CLIENT_ID ?? '').trim();
  const clientSecret = String(env.GITHUB_CLIENT_SECRET ?? '').trim();
  const configuredRedirectUri =
    String(env.GITHUB_REDIRECT_URI ?? '').trim() ||
    'http://localhost:4173/auth-api/github/callback';

  /**
   * The redirect URI the provider is told to come back to.
   *
   * GitHub, like Google, only accepts a redirect URI that is EXACTLY
   * registered in the OAuth app, and one registered address cannot serve two
   * hosts: the published domain and a test address are different origins. So
   * the URI follows the origin the request arrived on. The route only hands
   * over an origin it has already checked — the request's own origin or an
   * allow-listed one — so this is a fixed address, never an open redirect.
   */
  function redirectUriFor(origin) {
    const text = String(origin ?? '').trim();
    if (!text) return configuredRedirectUri;
    try {
      const parsed = new URL(text);
      const originOnly = `${parsed.protocol}//${parsed.host}`;
      let configuredOrigin = '';
      try {
        configuredOrigin = new URL(configuredRedirectUri).origin;
      } catch {
        configuredOrigin = '';
      }
      if (configuredOrigin && originOnly === configuredOrigin) return configuredRedirectUri;
      return `${originOnly}/auth-api/github/callback`;
    } catch {
      return configuredRedirectUri;
    }
  }

  const configured = clientId !== '' && clientSecret !== '';
  const stateSigner = createStateSigner({ pepper, now });

  function signState({ origin }) {
    return stateSigner.sign({ origin });
  }

  function verifyState(state) {
    try {
      return stateSigner.verify(state);
    } catch (err) {
      throw new GitHubAuthError(
        err instanceof StateError ? err.code : 'bad_state',
        err instanceof Error ? err.message : 'That sign-in link is malformed.'
      );
    }
  }

  function buildAuthorizeUrl(state, options = {}) {
    if (!configured) throw new GitHubAuthError('not_configured', 'GitHub sign-in is not configured.', 503);

    const url = new URL(GITHUB_AUTHORIZE_ENDPOINT);
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUriFor(options.origin));
    url.searchParams.set('scope', SCOPE);
    url.searchParams.set('state', state);
    // Someone without a GitHub account can create one mid-flow; no reason to block that.
    url.searchParams.set('allow_signup', 'true');
    return url.toString();
  }

  /** GitHub answers form-encoded unless asked for JSON, and a form body is a parsing trap. */
  async function readJson(response) {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      // A form-encoded body is still parseable, and is what GitHub sends if Accept was dropped.
      return Object.fromEntries(new URLSearchParams(text));
    }
  }

  async function exchangeCode(code, options = {}) {
    if (!configured) throw new GitHubAuthError('not_configured', 'GitHub sign-in is not configured.', 503);

    const tokenResponse = await fetchImpl(GITHUB_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: String(code ?? ''),
        // The same URI the authorization request used, or GitHub refuses the
        // exchange even though the consent screen was fine.
        redirect_uri: redirectUriFor(options && options.origin)
      })
    });

    const tokenBody = await readJson(tokenResponse);
    const accessToken = typeof tokenBody?.access_token === 'string' ? tokenBody.access_token : '';

    if (!tokenResponse.ok || accessToken === '') {
      // `error_description` here is a configuration fact ("bad_verification_code"), not a secret.
      const detail =
        typeof tokenBody?.error_description === 'string'
          ? tokenBody.error_description
          : typeof tokenBody?.error === 'string'
            ? tokenBody.error
            : `HTTP ${tokenResponse.status}`;
      log('[modelpulse] github code exchange failed:', detail);
      throw new GitHubAuthError('exchange_failed', `GitHub refused the sign-in: ${detail}`, 502);
    }

    const headers = {
      authorization: `Bearer ${accessToken}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28'
    };

    const userResponse = await fetchImpl(`${GITHUB_API_BASE}/user`, { headers });
    if (!userResponse.ok) {
      throw new GitHubAuthError('profile_unavailable', 'GitHub would not return your profile.', 502);
    }
    const profile = await readJson(userResponse);

    const emailsResponse = await fetchImpl(`${GITHUB_API_BASE}/user/emails`, { headers });
    if (!emailsResponse.ok) {
      throw new GitHubAuthError(
        'email_unavailable',
        'GitHub would not share your email addresses. Check that the app asks for the user:email scope.',
        403
      );
    }
    const emails = await readJson(emailsResponse);

    const list = Array.isArray(emails) ? emails : [];
    const chosen =
      list.find((entry) => entry?.primary === true && entry?.verified === true) ??
      list.find((entry) => entry?.verified === true);

    if (!chosen || typeof chosen.email !== 'string' || chosen.email.trim() === '') {
      throw new GitHubAuthError(
        'email_unverified',
        'Your GitHub account has no verified email address. Verify one on GitHub, then try again.',
        403
      );
    }

    return {
      email: chosen.email.trim().toLowerCase(),
      emailVerified: true,
      name: typeof profile?.name === 'string' && profile.name.trim() !== '' ? profile.name : profile?.login ?? null,
      subject: String(profile?.id ?? '')
    };
  }

  return {
    configured,
    redirectUri: configuredRedirectUri,
    redirectUriFor,
    clientId,
    signState,
    verifyState,
    buildAuthorizeUrl,
    exchangeCode
  };
}
