/**
 * "Continue with Microsoft".
 *
 * The Microsoft identity platform (v2) is close to Google: an OAuth code comes back, is exchanged
 * for tokens, and the identity arrives in a **signed ID token** verified by `oauthJwt.mjs`. What
 * differs is worth knowing before reading the code.
 *
 * ## 1. The issuer is not a constant
 *
 * Google always says `accounts.google.com`. Microsoft says
 * `https://login.microsoftonline.com/<tenant-id>/v2.0`, where the tenant is whoever the account
 * belongs to — a company, a school, or the "consumers" tenant for a personal outlook.com address.
 * So the issuer check is a pattern over that shape, not a fixed string.
 *
 * ## 2. There is no `email_verified` claim
 *
 * Google states whether the address is verified; Microsoft does not. Instead it can send
 * **`xms_edov`** ("email domain owner verified"), which is the documented signal that the domain in
 * the address actually belongs to the tenant claiming it. That distinction is not academic: without
 * it, an administrator of any tenant could mint a user whose address is `someone@gmail.com` and walk
 * into that person's account here. So `xms_edov === false` is a refusal, and the address is taken
 * from `email`, falling back to `preferred_username` (the usual shape for work accounts).
 *
 * ## 3. The tenant is configurable
 *
 * `MICROSOFT_TENANT` defaults to `common`, which accepts work, school and personal accounts. Set it
 * to `consumers`, `organizations`, or a tenant id to narrow who can sign in at all.
 */
import { createStateSigner, StateError } from './oauthState.mjs';
import { createJwtVerifier, JwtError } from './oauthJwt.mjs';

const AUTHORITY = 'https://login.microsoftonline.com';

/** The shape every v2 issuer takes, with the tenant id in the middle. */
const ISSUER_PATTERN = /^https:\/\/login\.microsoftonline\.com\/[0-9a-zA-Z-]{1,64}\/v2\.0$/;

const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export class MicrosoftAuthError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'MicrosoftAuthError';
    this.code = code;
    this.status = status;
  }
}

export function createMicrosoftProvider({
  env,
  pepper,
  fetchImpl = fetch,
  now = () => Date.now(),
  log = console.log
}) {
  const clientId = String(env.MICROSOFT_CLIENT_ID ?? '').trim();
  const clientSecret = String(env.MICROSOFT_CLIENT_SECRET ?? '').trim();
  const tenant = String(env.MICROSOFT_TENANT ?? 'common').trim() || 'common';
  const configuredRedirectUri =
    String(env.MICROSOFT_REDIRECT_URI ?? '').trim() ||
    'http://localhost:4173/auth-api/microsoft/callback';

  /**
   * The redirect URI the provider is told to come back to.
   *
   * Microsoft, like Google, only accepts a redirect URI that is EXACTLY
   * registered in the app, and one registered address cannot serve two hosts:
   * the published domain and a test address are different origins. So the URI
   * follows the origin the request arrived on. The route only hands over an
   * origin it has already checked — the request's own origin or an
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
      return `${originOnly}/auth-api/microsoft/callback`;
    } catch {
      return configuredRedirectUri;
    }
  }

  const configured = clientId !== '' && clientSecret !== '';
  const stateSigner = createStateSigner({ pepper, now });

  const authorizeEndpoint = `${AUTHORITY}/${tenant}/oauth2/v2.0/authorize`;
  const tokenEndpoint = `${AUTHORITY}/${tenant}/oauth2/v2.0/token`;
  const jwksUri = `${AUTHORITY}/${tenant}/discovery/v2.0/keys`;

  const jwtVerifier = createJwtVerifier({ jwksUri, fetchImpl, now, log });

  function signState({ origin }) {
    return stateSigner.sign({ origin });
  }

  function verifyState(state) {
    try {
      return stateSigner.verify(state);
    } catch (err) {
      throw new MicrosoftAuthError(
        err instanceof StateError ? err.code : 'bad_state',
        err instanceof Error ? err.message : 'That sign-in link is malformed.'
      );
    }
  }

  function buildAuthorizeUrl(state, options = {}) {
    if (!configured) {
      throw new MicrosoftAuthError('not_configured', 'Microsoft sign-in is not configured.', 503);
    }

    const url = new URL(authorizeEndpoint);
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', redirectUriFor(options.origin));
    url.searchParams.set('response_mode', 'query');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    // Always show the account picker rather than silently reusing the last session.
    url.searchParams.set('prompt', 'select_account');
    return url.toString();
  }

  async function verifyIdToken(idToken) {
    let claims;
    try {
      claims = await jwtVerifier.verify(idToken, {
        audience: clientId,
        issuers: (iss) => ISSUER_PATTERN.test(String(iss))
      });
    } catch (err) {
      const code = err instanceof JwtError ? err.code : 'bad_token';
      const message =
        code === 'bad_issuer'
          ? 'That token did not come from Microsoft.'
          : code === 'bad_signature'
            ? 'That Microsoft token could not be verified.'
            : code === 'expired_token'
              ? 'That Microsoft token has expired.'
              : err instanceof Error
                ? err.message
                : 'Microsoft returned a token that could not be read.';
      throw new MicrosoftAuthError(code, message, err instanceof JwtError ? err.status : 400);
    }

    /**
     * Microsoft's own warning that the address's domain is not owned by the tenant that issued it.
     * Absent is the normal case for personal accounts; explicitly false is a red flag.
     */
    if (claims.xms_edov === false) {
      throw new MicrosoftAuthError(
        'email_unverified',
        'Microsoft has not verified the domain of that email address, so it cannot be trusted as an identity here.',
        403
      );
    }

    const rawEmail =
      typeof claims.email === 'string' && claims.email.trim() !== ''
        ? claims.email
        : typeof claims.preferred_username === 'string'
          ? claims.preferred_username
          : '';

    const email = rawEmail.trim().toLowerCase();
    if (!LOOKS_LIKE_EMAIL.test(email)) {
      throw new MicrosoftAuthError(
        'no_email',
        'That Microsoft account did not share a usable email address.',
        403
      );
    }

    return {
      email,
      // Microsoft does not assert verification per address; `xms_edov` is the nearest signal and
      // has been checked above.
      emailVerified: true,
      name: typeof claims.name === 'string' && claims.name.trim() !== '' ? claims.name : null,
      subject: String(claims.sub ?? '')
    };
  }

  async function exchangeCode(code, options = {}) {
    if (!configured) {
      throw new MicrosoftAuthError('not_configured', 'Microsoft sign-in is not configured.', 503);
    }

    const response = await fetchImpl(tokenEndpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: String(code ?? ''),
        // The same URI the authorization request used, or Microsoft refuses
        // the exchange even though the consent screen was fine.
        redirect_uri: redirectUriFor(options && options.origin),
        grant_type: 'authorization_code',
        scope: 'openid email profile'
      })
    });

    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.id_token) {
      // Microsoft's `error_description` names the configuration problem, not a secret.
      const detail =
        typeof body?.error_description === 'string'
          ? body.error_description
          : typeof body?.error === 'string'
            ? body.error
            : `HTTP ${response.status}`;
      log('[modelpulse] microsoft code exchange failed:', detail);
      throw new MicrosoftAuthError('exchange_failed', `Microsoft refused the sign-in: ${detail}`, 502);
    }

    return verifyIdToken(body.id_token);
  }

  return {
    configured,
    redirectUri: configuredRedirectUri,
    redirectUriFor,
    clientId,
    tenant,
    signState,
    verifyState,
    buildAuthorizeUrl,
    exchangeCode,
    verifyIdToken
  };
}
