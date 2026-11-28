/**
 * "Continue with Google" — the OAuth side of the account service.
 *
 * ## What this is responsible for, and what it is not
 *
 * It builds the consent URL, exchanges the one-time code, and **verifies the ID token Google
 * returns**. It does not trust anything the browser says about who the reader is: the browser only
 * carries an opaque code, and the identity comes from a signed token that Google's published keys
 * prove. That distinction is the whole security story of an OAuth client, so it is done here, once,
 * with the checks written out rather than delegated to a library that would hide them.
 *
 * ## Why the state is signed rather than stored
 *
 * `state` defends the callback against a request that did not originate from a sign-in this server
 * started. A row in a table would work, but it would need cleaning up, and the callback can arrive
 * on a different process after a restart. An HMAC over `{nonce, issuedAt, origin}` needs no storage
 * and cannot be forged without the pepper — so the check is "did we mint this in the last ten
 * minutes, and is it unaltered", which is exactly the question.
 */
import { createStateSigner, StateError } from './oauthState.mjs';
import { createJwtVerifier, JwtError } from './oauthJwt.mjs';

export const GOOGLE_AUTHORIZE_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
export const GOOGLE_JWKS_URI = 'https://www.googleapis.com/oauth2/v3/certs';

/** Re-exported so callers and tests keep importing the lifetime from the provider they use. */
export { STATE_TTL_MS } from './oauthState.mjs';

const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

/**
 * Does Google's answer say the redirect URI is not registered?
 *
 * Google puts the reason in the URL: `authError` is base64 of a phrase like
 * `redirect_uri_mismatch`. It is read, decoded and matched — not guessed.
 */
function _googleSaysMismatch(location) {
  if (String(location).includes('redirect_uri_mismatch')) return true;
  try {
    const parsed = new URL(String(location));
    const encoded = parsed.searchParams.get('authError');
    if (!encoded) return false;
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    return decoded.includes('redirect_uri_mismatch');
  } catch {
    return false;
  }
}

export class GoogleAuthError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'GoogleAuthError';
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
export function createGoogleProvider({
  env,
  pepper,
  fetchImpl = fetch,
  now = () => Date.now(),
  log = console.log
}) {
  const clientId = String(env.GOOGLE_CLIENT_ID ?? '').trim();
  const clientSecret = String(env.GOOGLE_CLIENT_SECRET ?? '').trim();
  const configuredRedirectUri =
    String(env.GOOGLE_REDIRECT_URI ?? '').trim() ||
    'http://localhost:4173/auth-api/google/callback';

  /**
   * The redirect URI the provider is told to come back to.
   *
   * Google only accepts a redirect URI that is EXACTLY registered in the
   * console, and one registered address cannot serve two hosts: the
   * published domain and a test address are different origins, and a
   * callback that points at the other one sends the reader's browser
   * somewhere that is not this site (today: an unregistered domain, which is
   * Google's `redirect_uri_mismatch` and then a dead link).
   *
   * So the URI follows the origin the request actually arrived on. The route
   * only hands over an origin it has already checked — the request's own
   * origin or one the operator allow-listed — so what is built here is a
   * fixed address, never an open redirect. When the request's origin is the
   * configured one, the configured URI is used unchanged.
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
      return `${originOnly}/auth-api/google/callback`;
    } catch {
      return configuredRedirectUri;
    }
  }

  /** Without both halves there is no client, and the UI must not offer a button that cannot work. */
  const configured = clientId !== '' && clientSecret !== '';

  /** The last registration probe per redirect URI, and how long it stays true. */
  const probeCache = new Map();
  const PROBE_TTL_MS = 10 * 60 * 1000;

  /**
   * The project the client belongs to, as the number in its client id.
   *
   * A Google client id starts with the project number, and the client id is
   * public (it is in every consent URL). Naming the project is what helps the
   * owner find the right client: a console can have many projects, and the
   * one they are looking at may not be this one.
   */
  const projectNumber = /^(\d+)-/.exec(clientId)?.[1] ?? '';

  // Signature, audience, issuer and expiry are the shared verifier's job — see `oauthJwt.mjs`.
  const jwtVerifier = createJwtVerifier({ jwksUri: GOOGLE_JWKS_URI, fetchImpl, now, log });

  // Shared with GitHub — see `oauthState.mjs` for why this is not written twice.
  const stateSigner = createStateSigner({ pepper, now });

  function signState({ origin }) {
    return stateSigner.sign({ origin });
  }

  /** Re-thrown as this provider's own error, so one catch in the route can branch on `.code`. */
  function verifyState(state) {
    try {
      return stateSigner.verify(state);
    } catch (err) {
      throw new GoogleAuthError(
        err instanceof StateError ? err.code : 'bad_state',
        err instanceof Error ? err.message : 'That sign-in link is malformed.'
      );
    }
  }

  function buildAuthorizeUrl(state, options = {}) {
    if (!configured) throw new GoogleAuthError('not_configured', 'Google sign-in is not configured.', 503);

    const url = new URL(GOOGLE_AUTHORIZE_ENDPOINT);
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUriFor(options.origin));
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    // No refresh token is wanted: this app never calls Google again after sign-in.
    url.searchParams.set('access_type', 'online');
    url.searchParams.set('prompt', 'select_account');
    return url.toString();
  }

  /**
   * Verify an ID token and return the identity.
   *
   * The shared verifier proves the token is genuine and addressed to us. The two checks left here
   * are Google's own: `email_verified` must be true — an unverified address would let someone claim
   * another person's mailbox and take over an account created by the code flow — and the address
   * must exist at all.
   */
  async function verifyIdToken(idToken) {
    let claims;
    try {
      claims = await jwtVerifier.verify(idToken, { audience: clientId, issuers: VALID_ISSUERS });
    } catch (err) {
      const code = err instanceof JwtError ? err.code : 'bad_token';
      // Provider-specific wording, because "did not come from the expected provider" is true and
      // unhelpful when the answer is simply "that is not a Google token".
      const message =
        code === 'bad_issuer'
          ? 'That token did not come from Google.'
          : code === 'bad_signature'
            ? 'That Google token could not be verified.'
            : code === 'expired_token'
              ? 'That Google token has expired.'
              : err instanceof Error
                ? err.message
                : 'Google returned a token that could not be read.';
      throw new GoogleAuthError(code, message, err instanceof JwtError ? err.status : 400);
    }

    if (claims.email_verified !== true) {
      throw new GoogleAuthError(
        'email_unverified',
        'That Google account has no verified email address.',
        403
      );
    }
    if (typeof claims.email !== 'string' || claims.email.trim() === '') {
      throw new GoogleAuthError('no_email', 'That Google account did not share an email address.', 403);
    }

    return {
      email: claims.email.trim().toLowerCase(),
      emailVerified: true,
      name: typeof claims.name === 'string' ? claims.name : null,
      subject: String(claims.sub ?? '')
    };
  }

  /**
   * Is this redirect URI registered in the console?
   *
   * Google answers an authorize request for an unregistered URI with an
   * error redirect instead of the sign-in page, and that difference is the
   * only way to know from here — without the console — whether the button
   * will work. It saves the reader a dead-end error page at Google and tells
   * the owner exactly which address to register.
   *
   * The answer is cached for ten minutes: this is one request per click at
   * most, not a request per render.
   */
  async function probeRedirectRegistration(origin) {
    if (!configured) return { registered: null, reason: 'not_configured' };
    const redirectUri = redirectUriFor(origin);
    const cached = probeCache.get(redirectUri);
    const now = Date.now();
    if (cached && now - cached.at < PROBE_TTL_MS) return cached.value;

    let value = { registered: null, reason: 'unknown', redirectUri };
    try {
      const url = new URL(GOOGLE_AUTHORIZE_ENDPOINT);
      url.searchParams.set('client_id', clientId);
      url.searchParams.set('redirect_uri', redirectUri);
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('scope', 'openid email profile');
      url.searchParams.set('state', 'probe');
      // No cookies and no redirect following: the first hop is the answer.
      const response = await fetchImpl(url.toString(), { method: 'GET', redirect: 'manual' });
      const location = String(response?.headers?.get?.('location') ?? '');
      if (location) {
        value = _googleSaysMismatch(location)
          ? { registered: false, reason: 'redirect_uri_mismatch', redirectUri }
          : { registered: true, reason: 'ok', redirectUri };
      }
    } catch {
      // A probe that cannot answer is not an answer. The button behaves as it
      // always did, rather than being disabled on a guess.
      value = { registered: null, reason: 'probe_failed', redirectUri };
    }
    probeCache.set(redirectUri, { at: now, value });
    return value;
  }

  /** Code → tokens → verified identity. The code is single-use and dies in a minute. */
  async function exchangeCode(code, options = {}) {
    if (!configured) throw new GoogleAuthError('not_configured', 'Google sign-in is not configured.', 503);

    const response = await fetchImpl(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code ?? ''),
        client_id: clientId,
        client_secret: clientSecret,
        // The same URI the authorization request used, or Google refuses the
        // exchange even though the consent screen was fine.
        redirect_uri: redirectUriFor(options && options.origin),
        grant_type: 'authorization_code'
      })
    });

    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.id_token) {
      // Google's own `error_description` is safe to show: it names a configuration problem
      // ("redirect_uri_mismatch"), not a secret.
      const detail =
        typeof body?.error_description === 'string'
          ? body.error_description
          : typeof body?.error === 'string'
            ? body.error
            : `HTTP ${response.status}`;
      log('[modelpulse] google code exchange failed:', detail);
      throw new GoogleAuthError('exchange_failed', `Google refused the sign-in: ${detail}`, 502);
    }

    return verifyIdToken(body.id_token);
  }

  return {
    configured,
    redirectUri: configuredRedirectUri,
    redirectUriFor,
    clientId,
    projectNumber,
    signState,
    verifyState,
    buildAuthorizeUrl,
    probeRedirectRegistration,
    exchangeCode,
    verifyIdToken
  };
}
