import { describe, it, expect, beforeEach } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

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

describe('subscription plans', () => {
  it('seeds free and pro plans on first boot', () => {
    const { store } = makeStore(clock);
    const plans = store.getSubscriptionPlans();
    expect(plans.length).toBe(2);

    const free = plans.find((p) => p.id === 'free');
    expect(free).toBeDefined();
    expect(free.price_monthly_inr).toBe(0);
    expect(free.data_api_access).toBe(0);
    expect(free.export_access).toBe(0);
    expect(free.history_days).toBe(30);

    const pro = plans.find((p) => p.id === 'pro');
    expect(pro).toBeDefined();
    expect(pro.price_monthly_inr).toBe(299);
    expect(pro.data_api_access).toBe(1);
    expect(pro.export_access).toBe(1);
    expect(pro.history_days).toBe(365);
  });

  it('reprices a deployment still holding the old Pro price', () => {
    // The seed only runs on an empty table, so an existing deployment kept whatever it was seeded
    // with. The billing page reads this row, which is the point of storing the price — so a
    // reprice has to reach the row, not just the seed.
    const { db, store } = makeStore(clock);
    db.prepare('UPDATE subscription_plans SET price_monthly_inr = 799, price_yearly_inr = 7990 WHERE id = ?').run('pro');

    new AuthStore(db, { pepper: PEPPER, now: () => clock.now });

    const pro = store.getSubscriptionPlans().find((p) => p.id === 'pro');
    expect(pro.price_monthly_inr).toBe(299);
    expect(pro.price_yearly_inr).toBe(2990);
  });

  it('stops selling a priority alert it never implemented', () => {
    // The old description promised "priority email alerts"; there is one digest and it goes to
    // everyone. The entitlement that does exist is the watchlist cap, so the sentence says that.
    const { db, store } = makeStore(clock);
    db.prepare(
      "UPDATE subscription_plans SET description = 'Everything in Free, plus programmatic data access, CSV/JSON exports, one year of status history, and priority email alerts.' WHERE id = 'pro'"
    ).run();

    new AuthStore(db, { pepper: PEPPER, now: () => clock.now });

    const pro = store.getSubscriptionPlans().find((p) => p.id === 'pro');
    expect(pro.description).not.toMatch(/priority/i);
    expect(pro.description).toContain('unlimited watched models');
  });

  it('leaves a price that was set deliberately alone', () => {
    // ₹499 is not the value that was seeded, so it is somebody's decision, not a stale row.
    const { db, store } = makeStore(clock);
    db.prepare('UPDATE subscription_plans SET price_monthly_inr = 499, price_yearly_inr = 4990 WHERE id = ?').run('pro');

    new AuthStore(db, { pepper: PEPPER, now: () => clock.now });

    const pro = store.getSubscriptionPlans().find((p) => p.id === 'pro');
    expect(pro.price_monthly_inr).toBe(499);
  });

  it('does not re-seed plans on a second boot', () => {    const { db, store } = makeStore(clock);
    const first = store.getSubscriptionPlans().length;
    // Simulate a second boot by constructing a new store over the same database.
    const store2 = new AuthStore(db, { pepper: PEPPER, now: () => clock.now });
    const second = store2.getSubscriptionPlans().length;
    expect(second).toBe(first);
  });
});

describe('user subscriptions', () => {
  it('every user starts on the free plan', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const sub = store.getUserSubscription(user.id);
    expect(sub).not.toBeNull();
    expect(sub.plan_id).toBe('free');
    expect(sub.status).toBe('active');
  });

  it('upgrading moves a user to pro with entitlements', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });

    const now = clock.now;
    const periodEnd = new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString();
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(now).toISOString(),
      periodEnd
    });

    const sub = store.getUserSubscription(user.id);
    expect(sub.plan_id).toBe('pro');
    expect(sub.status).toBe('active');

    const plan = store.getUserPlan(user.id);
    expect(plan.data_api_access).toBe(1);
    expect(plan.export_access).toBe(1);
    expect(plan.history_days).toBe(365);
  });

  it('cancel at period end sets the flag', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });

    store.cancelSubscriptionAtPeriodEnd(user.id);
    const sub = store.getUserSubscription(user.id);
    expect(sub.cancel_at_period_end).toBe(1);
  });
});

describe('api keys', () => {
  it('creates a key and returns the plaintext exactly once', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });

    const created = store.createApiKey({ userId: user.id, name: 'My script' });
    expect(created.key).toMatch(/^mp_[A-Za-z0-9_-]+$/);
    expect(created.keyPrefix).toBe(created.key.slice(0, 8));
    expect(created.name).toBe('My script');
    expect(created.createdAt).toBeDefined();

    // The hash is stored, not the plaintext.
    const row = store.db.prepare('SELECT key_hash FROM api_keys WHERE id = ?').get(created.id);
    expect(row.key_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.key_hash).not.toBe(created.key);
  });

  it('lists keys without secrets', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.createApiKey({ userId: user.id, name: 'Key one' });
    store.createApiKey({ userId: user.id, name: 'Key two' });

    const keys = store.listApiKeys(user.id);
    expect(keys).toHaveLength(2);
    for (const key of keys) {
      expect(key.key_hash).toBeUndefined();
      expect(key.keyPrefix).toBeDefined();
      expect(key.revoked_at).toBeNull();
    }
  });

  it('revoking a key removes it from the list', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const created = store.createApiKey({ userId: user.id, name: 'To revoke' });

    const ok = store.revokeApiKey({ userId: user.id, keyId: created.id });
    expect(ok).toBe(true);

    const keys = store.listApiKeys(user.id);
    expect(keys.find((k) => k.id === created.id)).toBeUndefined();
  });

  it('revoking another user’s key fails', () => {
    const { store } = makeStore(clock);
    const ada = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const bob = store.createUser({ email: 'bob@example.com', password: 'correct horse' });
    const created = store.createApiKey({ userId: ada.id, name: 'Ada key' });

    const ok = store.revokeApiKey({ userId: bob.id, keyId: created.id });
    expect(ok).toBe(false);

    const keys = store.listApiKeys(ada.id);
    expect(keys.find((k) => k.id === created.id)).toBeDefined();
  });
});

describe('api key resolution', () => {
  it('resolves a valid key to its user', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Test' });

    const keyHash = createHash('sha256').update(key).digest('hex');
    const resolved = store.resolveApiKey(keyHash);
    expect(resolved).not.toBeNull();
    expect(resolved.userId).toBe(user.id);
    expect(resolved.user.email).toBe('ada@example.com');
  });

  it('rejects a revoked key', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    const { key } = store.createApiKey({ userId: user.id, name: 'Revoked' });
    store.revokeApiKey({ userId: user.id, keyId: store.db.prepare('SELECT id FROM api_keys').get().id });

    const keyHash = createHash('sha256').update(key).digest('key_hash');
    const resolved = store.resolveApiKey(keyHash);
    expect(resolved).toBeNull();
  });

  it('rejects an unknown key', () => {
    const { store } = makeStore(clock);
    expect(store.resolveApiKey('not-a-real-hash')).toBeNull();
  });
});

describe('feature gating', () => {
  it('free users cannot access the data API', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    expect(store.canAccessDataApi(user.id)).toBe(false);
    expect(store.canExportData(user.id)).toBe(false);
    expect(store.getHistoryDays(user.id)).toBe(30);
    expect(store.canUseProAlerts(user.id)).toBe(false);
  });

  it('pro users get data API, export, and 365-day history', () => {
    const { store } = makeStore(clock);
    const user = store.createUser({ email: 'ada@example.com', password: 'correct horse' });
    store.setUserSubscription({
      userId: user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date(clock.now).toISOString(),
      periodEnd: new Date(clock.now + 30 * 24 * 60 * 60 * 1000).toISOString()
    });

    expect(store.canAccessDataApi(user.id)).toBe(true);
    expect(store.canExportData(user.id)).toBe(true);
    expect(store.getHistoryDays(user.id)).toBe(365);
    expect(store.canUseProAlerts(user.id)).toBe(true);
  });
});
