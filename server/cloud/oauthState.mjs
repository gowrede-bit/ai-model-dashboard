/**
 * The signed `state` both OAuth providers hand to their consent screen and demand back.
 *
 * One implementation, used by Google and GitHub alike. Two copies of a security primitive is how
 * they drift — one gets a fix, the other keeps the bug — so the HMAC, the TTL and the constant-time
 * comparison live here exactly once.
 *
 * ## Why signed rather than stored
 *
 * `state` answers one question: did *this* server start the sign-in that is now coming back? A row
 * in a table would answer it too, but needs cleaning up and dies with the process; an HMAC over
 * `{nonce, issuedAt, origin}` needs no storage, survives a restart, and cannot be forged without
 * the pepper. The origin travels inside it so the callback knows where to send the browser — and it
 * is re-validated against the allow-list on arrival, because a signed value is not automatically a
 * permitted one.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/** A state older than this is not a sign-in anyone is still waiting on. */
export const STATE_TTL_MS = 10 * 60 * 1000;

export class StateError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'StateError';
    this.code = code;
  }
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * @param {{pepper: string, now?: () => number, ttlMs?: number}} options
 */
export function createStateSigner({ pepper, now = () => Date.now(), ttlMs = STATE_TTL_MS }) {
  if (!pepper) throw new Error('createStateSigner requires a pepper.');

  function sign({ origin }) {
    const payload = Buffer.from(
      JSON.stringify({ n: randomBytes(16).toString('base64url'), t: now(), o: origin })
    ).toString('base64url');
    const mac = createHmac('sha256', pepper).update(payload).digest('base64url');
    return `${payload}.${mac}`;
  }

  function verify(state) {
    const parts = String(state ?? '').split('.');
    if (parts.length !== 2) throw new StateError('bad_state', 'That sign-in link is malformed.');

    const [payload, mac] = parts;
    const expected = createHmac('sha256', pepper).update(payload).digest('base64url');
    if (!safeEqual(mac, expected)) {
      throw new StateError('bad_state', 'That sign-in link did not come from this service.');
    }

    let parsed;
    try {
      parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    } catch {
      throw new StateError('bad_state', 'That sign-in link is malformed.');
    }

    if (typeof parsed?.t !== 'number' || now() - parsed.t > ttlMs) {
      throw new StateError('expired_state', 'That sign-in took too long. Try again.');
    }
    return parsed;
  }

  return { sign, verify };
}
