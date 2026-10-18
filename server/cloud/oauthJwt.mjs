/**
 * Verifying an OpenID Connect ID token — the one signature check, shared.
 *
 * Google and Microsoft both hand back a signed JWT, and the checks are identical: the signature
 * against the provider's published keys, the audience against our client id, the issuer against a
 * list of acceptable values, and the expiry. Writing that three times is how a fix lands in one
 * copy and the others keep the hole, so it lives here once.
 *
 * GitHub is the odd one out and does not use this — it has no signed token at all; identity comes
 * from asking its API. See `github.mjs`.
 */
import { createPublicKey, verify as verifySignature } from 'node:crypto';

export class JwtError extends Error {
  constructor(code, message, status = 401) {
    super(message);
    this.name = 'JwtError';
    this.code = code;
    this.status = status;
  }
}

/** Provider keys rotate; an hour-old copy is fine and saves a round trip per sign-in. */
const DEFAULT_TTL_MS = 60 * 60 * 1000;

function decodePart(part) {
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

/**
 * @param {{
 *   jwksUri: string,
 *   fetchImpl?: typeof fetch,
 *   now?: () => number,
 *   ttlMs?: number,
 *   log?: (...args: any[]) => void
 * }} options
 */
export function createJwtVerifier({
  jwksUri,
  fetchImpl = fetch,
  now = () => Date.now(),
  ttlMs = DEFAULT_TTL_MS,
  log = console.log
}) {
  let cache = { keys: null, fetchedAt: 0 };

  async function getKeys() {
    if (cache.keys && now() - cache.fetchedAt < ttlMs) return cache.keys;

    const response = await fetchImpl(jwksUri);
    if (!response.ok) {
      throw new JwtError('keys_unavailable', 'The provider’s key endpoint refused the request.', 502);
    }
    const body = await response.json();
    const keys = Array.isArray(body?.keys) ? body.keys : [];
    cache = { keys, fetchedAt: now() };
    return keys;
  }

  /**
   * @param {string} idToken
   * @param {{audience: string, issuers: Iterable<string> | ((iss: string) => boolean)}} options
   * @returns {Promise<Record<string, any>>} the verified claims
   */
  async function verify(idToken, { audience, issuers }) {
    const parts = String(idToken ?? '').split('.');
    if (parts.length !== 3) throw new JwtError('bad_token', 'The provider returned a malformed token.');

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = decodePart(headerB64);
    const claims = decodePart(payloadB64);
    if (!header || !claims) throw new JwtError('bad_token', 'The provider returned a malformed token.');

    // `alg: none` and HMAC-with-the-public-key are the two classic forgeries; only RS256 is accepted.
    if (header.alg !== 'RS256') {
      throw new JwtError('bad_token', 'The provider returned a token signed with an unexpected algorithm.');
    }

    const keys = await getKeys();
    const jwk = keys.find((candidate) => candidate.kid === header.kid) ?? keys[0];
    if (!jwk) throw new JwtError('keys_unavailable', 'No key is available to check the token.', 502);

    let signatureOk = false;
    try {
      const key = createPublicKey({ key: { kty: 'RSA', n: jwk.n, e: jwk.e }, format: 'jwk' });
      signatureOk = verifySignature(
        'RSA-SHA256',
        Buffer.from(`${headerB64}.${payloadB64}`),
        key,
        Buffer.from(signatureB64, 'base64url')
      );
    } catch (err) {
      log('[modelpulse] token verify failed:', err?.message ?? err);
      signatureOk = false;
    }

    if (!signatureOk) {
      throw new JwtError('bad_signature', 'That token could not be verified.', 401);
    }

    // Microsoft's issuer embeds the tenant id, so its check is a pattern rather than a fixed list.
    // Accepting a predicate keeps that decision with the provider that needs it.
    const issuerOk =
      typeof issuers === 'function' ? issuers(claims.iss) : new Set(issuers).has(claims.iss);

    if (!issuerOk) {
      throw new JwtError('bad_issuer', 'That token did not come from the expected provider.', 401);
    }
    if (claims.aud !== audience) {
      throw new JwtError('bad_audience', 'That token was issued for a different application.', 401);
    }
    if (typeof claims.exp !== 'number' || claims.exp * 1000 <= now()) {
      throw new JwtError('expired_token', 'That token has expired.', 401);
    }

    return claims;
  }

  return { verify, getKeys };
}
