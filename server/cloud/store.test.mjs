import { describe, it, expect, beforeEach } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import {
  AuthStore,
  AuthError,
  CODE_TTL_MS,
  MAX_CODE_ATTEMPTS,
  RESEND_COOLDOWN_MS,
  SESSION_SLIDE_MS,
  SESSION_TTL_MS,
  STATE_KEYS,
  toUser
} from './store.mjs';

/**
 * The account store, against real SQLite.
 *
 * `:memory:` rather than a mock: the rules worth testing here (single-use codes, a burned attempt
 * counter, a session that slides) are enforced by the SQL as much as by the JavaScript, and a mock
 * would happily agree with a broken query.
 */

const PEPPER = 'test-pepper-do-not-use-in-production';

function makeStore(clock) {
  const db = new DatabaseSync(':memory:');
  const store = new AuthStore(db, { pepper: PEPPER, now: () => clock.now });
  return { db, store };
}

const clock = { now: Date.parse('2026-10-17T10:00:00.000Z') };
const advance = (ms) => {
  clock.now += ms;
};

beforeEach(() => {
  clock.now = Date.parse('2026-10-17T10:00:00.000Z');
});

describe('one-time codes', () => {
  it('accepts the issued code exactly once', () => {
    const { store } = makeStore(clock);
    const issued = store.issueCode('ada@example.com');

    expect(issued.code).toMatch(/^\d{6}$/);
    expect(() => store.verifyCode('ada@example.com', issued.code)).not.toThrow();

    // Single use: the row is consumed, so the same digits are now unknown rather than valid.
    expect(() => store.verifyCode('ada@example.com', issued.code)).toThrow(AuthError);
    expect(() => store.verifyCode('ada@example.com', issued.code)).toThrow(/no longer valid/i);
  });

  it('normalises the address so case and padding cannot split an account', () => {
    const { store } = makeStore(clock);
    const issued = store.issueCode('  Ada@Example.COM ');

    expect(issued.email).toBe('ada@example.com');
    expect(() => store.verifyCode('ada@example.com', issued.code)).not.toThrow();
  });

  it('rejects a wrong code and counts the attempt', () => {
    const { store } = makeStore(clock);
    const issued = store.issueCode('ada@example.com');
    const wrong = issued.code === '000000' ? '111111' : '000000';

    let caught;
    try {
      store.verifyCode('ada@example.com', wrong);
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(AuthError);
    expect(caught.code).toBe('code_incorrect');
    expect(caught.attemptsLeft).toBe(MAX_CODE_ATTEMPTS - 1);

    // The real code still works: a wrong guess must not consume the challenge.
    expect(() => store.verifyCode('ada@example.com', issued.code)).not.toThrow();
  });

  it('burns the code after the attempt budget', () => {
    const { store } = makeStore(clock);
    const issued = store.issueCode('ada@example.com');
    const wrong = issued.code === '000000' ? '111111' : '000000';

    for (let i = 0; i < MAX_CODE_ATTEMPTS; i += 1) {
      expect(() => store.verifyCode('ada@example.com', wrong)).toThrow();
    }

    // Even the correct digits are now refused: the challenge is dead, not just unlucky.
    expect(() => store.verifyCode('ada@example.com', issued.code)).toThrow(/new code/i);
  });

  it('refuses an expired code', () => {
    const { store } = makeStore(clock);
    const issued = store.issueCode('ada@example.com');
    advance(CODE_TTL_MS + 1);

    expect(() => store.verifyCode('ada@example.com', issued.code)).toThrow(/expired/i);
  });

  it('enforces the resend cooldown, and reports how long is left', () => {
    const { store } = makeStore(clock);
    store.issueCode('ada@example.com');

    let caught;
    try {
      store.issueCode('ada@example.com');
    } catch (err) {
      caught = err;
    }

    expect(caught.code).toBe('cooldown');
    expect(caught.status).toBe(429);
    expect(caught.retryAfterSec).toBeGreaterThan(0);

    advance(RESEND_COOLDOWN_MS + 1);
    expect(() => store.issueCode('ada@example.com')).not.toThrow();
  });

  it('rejects a malformed address before writing anything', () => {
    const { store } = makeStore(clock);
    for (const bad of ['', 'ada', 'ada@', 'ada@example', 'a b@example.com']) {
      expect(() => store.issueCode(bad), bad).toThrow(/email/i);
    }
    expect(store.codesSentSince('ada@example.com', 0)).toBe(0);
  });
});

describe('accounts', () => {
  it('creates a user only with a password that is long enough', () => {
    const { store } = makeStore(clock);
    expect(() => store.createUser({ email: 'ada@example.com', password: 'short' })).toThrow(
      /8 characters/
    );

    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    expect(user.email).toBe('ada@example.com');
    // The store returns the row so callers have the id; `toUser` is what the HTTP layer ships.
    expect(toUser(user).hasPassword).toBe(true);
    expect(toUser(user).password_hash).toBeUndefined();
    expect(store.countUsers()).toBe(1);
  });

  it('refuses a second account for the same address', () => {
    const { store } = makeStore(clock);
    store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    expect(() => store.createUser({ email: 'ADA@example.com', password: 'another one' })).toThrow(
      /already exists/i
    );
  });

  it('verifies a password, and says the same thing for an unknown address', () => {
    const { store } = makeStore(clock);
    store.createUser({ email: 'ada@example.com', password: 'correct horse' });

    expect(() => store.verifyPassword('ada@example.com', 'correct horse')).not.toThrow();

    const wrongPassword = (() => {
      try {
        store.verifyPassword('ada@example.com', 'wrong');
      } catch (err) {
        return err;
      }
      return null;
    })();
    const unknownAddress = (() => {
      try {
        store.verifyPassword('nobody@example.com', 'correct horse');
      } catch (err) {
        return err;
      }
      return null;
    })();

    // Identical code and message: the sign-in form must not be an account-existence oracle.
    expect(wrongPassword.code).toBe('invalid_credentials');
    expect(unknownAddress.code).toBe('invalid_credentials');
    expect(wrongPassword.message).toBe(unknownAddress.message);
  });

  it('does not store the password in the clear', () => {
    const { db, store } = makeStore(clock);
    store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const row = db.prepare('SELECT password_hash FROM users').get();

    expect(row.password_hash).not.toContain('correct horse');
    expect(row.password_hash.startsWith('scrypt$')).toBe(true);
  });

  it('drops other sessions when the password changes', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const first = store.createSession(user.id);
    const second = store.createSession(user.id);

    store.setPassword(user.id, 'a brand new phrase');

    expect(store.resolveSession(first.token)).toBeNull();
    expect(store.resolveSession(second.token)).toBeNull();
    expect(store.countSessions(user.id)).toBe(0);
  });
});

describe('accounts created by Google', () => {
  it('creates the account on first sign-in with no password', () => {
    const { store } = makeStore(clock);
    const user = store.findOrCreateProviderUser({ email: 'Ada@Example.com', displayName: 'Ada' });

    expect(user.email).toBe('ada@example.com');
    expect(user.display_name).toBe('Ada');
    // No password was ever set, and the account says so — the password form must not accept it.
    expect(user.password_hash).toBeNull();
    expect(toUser(user).hasPassword).toBe(false);
    expect(() => store.verifyPassword('ada@example.com', '')).toThrow(/Wrong email or password/i);
  });

  it('reuses the account on the next sign-in, and never duplicates the address', () => {
    const { store } = makeStore(clock);
    const first = store.findOrCreateProviderUser({ email: 'ada@example.com', displayName: 'Ada' });
    const second = store.findOrCreateProviderUser({ email: 'ADA@example.com', displayName: 'Ada L' });

    expect(second.id).toBe(first.id);
    expect(store.countUsers()).toBe(1);
    // A name from Google does not overwrite the one the account already has.
    expect(second.display_name).toBe('Ada');
  });

  it('lands on the same account as a code sign-up with the same address', () => {
    const { store } = makeStore(clock);
    const byCode = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const byGoogle = store.findOrCreateProviderUser({ email: 'ada@example.com', displayName: 'Ada' });

    // One person, one account — and the password they set still works.
    expect(byGoogle.id).toBe(byCode.id);
    expect(store.countUsers()).toBe(1);
    expect(() => store.verifyPassword('ada@example.com', 'correct horse')).not.toThrow();
  });

  it('fills in a display name only when there is none', () => {
    const { store } = makeStore(clock);
    const created = store.findOrCreateProviderUser({ email: 'ada@example.com' });
    expect(created.display_name).toBeNull();

    const named = store.findOrCreateProviderUser({ email: 'ada@example.com', displayName: 'Ada' });
    expect(named.display_name).toBe('Ada');
  });
});

describe('signup tickets', () => {  it('is single use', () => {
    const { store } = makeStore(clock);
    const ticket = store.issueSignupTicket('ada@example.com');

    expect(store.redeemSignupTicket(ticket.token).email).toBe('ada@example.com');
    store.deleteSignupTicket(ticket.token);

    expect(() => store.redeemSignupTicket(ticket.token)).toThrow(/expired/i);
  });

  it('expires', () => {
    const { store } = makeStore(clock);
    const ticket = store.issueSignupTicket('ada@example.com');
    advance(16 * 60 * 1000);
    expect(() => store.redeemSignupTicket(ticket.token)).toThrow(/expired/i);
  });
});

describe('sessions', () => {
  it('resolves a live token and rejects a dead one', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { token } = store.createSession(user.id);

    expect(store.resolveSession(token).user.id).toBe(user.id);
    expect(store.resolveSession('not-a-token')).toBeNull();

    store.deleteSession(token);
    expect(store.resolveSession(token)).toBeNull();
  });

  it('expires after the session lifetime', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { token } = store.createSession(user.id);

    advance(SESSION_TTL_MS + 1);
    expect(store.resolveSession(token)).toBeNull();
  });

  it('slides the expiry at most once a day', () => {
    const { db, store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { token } = store.createSession(user.id);

    const before = db.prepare('SELECT expires_at FROM sessions').get().expires_at;

    // Two minutes of activity must not rewrite the row.
    advance(2 * 60 * 1000);
    store.resolveSession(token);
    expect(db.prepare('SELECT expires_at FROM sessions').get().expires_at).toBe(before);

    advance(SESSION_SLIDE_MS);
    store.resolveSession(token);
    expect(Date.parse(db.prepare('SELECT expires_at FROM sessions').get().expires_at)).toBeGreaterThan(
      Date.parse(before)
    );
  });

  it('never stores the raw token', () => {
    const { db, store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { token } = store.createSession(user.id);

    const row = db.prepare('SELECT token_hash FROM sessions').get();
    expect(row.token_hash).not.toBe(token);
    expect(row.token_hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('synced state', () => {
  it('round-trips a document', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });

    store.putState(user.id, 'profile', { displayName: 'Ada' });
    expect(store.getState(user.id, 'profile').value).toEqual({ displayName: 'Ada' });

    store.putState(user.id, 'profile', { displayName: 'Ada L' });
    expect(store.getState(user.id, 'profile').value.displayName).toBe('Ada L');
    expect(Object.keys(store.getAllState(user.id))).toEqual(['profile']);
  });

  it('keeps accounts apart', () => {
    const { store } = makeStore(clock);
    const ada = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const bob = store.createUser({ email: 'bob@example.com', password: 'correct horse' });

    store.putState(ada.id, 'measurements', { a: 1 });
    expect(store.getAllState(bob.id)).toEqual({});
    expect(store.getAllState(ada.id).measurements.value).toEqual({ a: 1 });
  });

  it('refuses a key outside the allow-list', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });

    // The point of the allow-list: no route into this table for a provider key.
    expect(() => store.putState(user.id, 'openai_key', 'sk-...')).toThrow(/Unknown state key/);
    expect(STATE_KEYS.has('openai_key')).toBe(false);
  });

  it('refuses a document that is too large', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    expect(() => store.putState(user.id, 'measurements', { blob: 'x'.repeat(600 * 1024) })).toThrow(
      /too much data/i
    );
  });
});
