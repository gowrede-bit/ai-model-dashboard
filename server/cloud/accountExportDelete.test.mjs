import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import { AuthStore } from './store.mjs';

/**
 * Account export and deletion.
 *
 * Both are the account holder's own, and both are things the site must get right rather
 * than approximately right:
 *
 * - an export that leaks the password hash or a session token is a **security** failure, not
 *   a privacy one;
 * - a delete that leaves a row behind is a promise the site does not keep.
 */
function makeStore() {
  const db = new DatabaseSync(':memory:');
  const store = new AuthStore(db, { pepper: 'test-pepper' });
  return { db, store };
}

/** A signed-in account with a session, readings, an alert subscription and a pending code. */
function seed(store) {
  const user = store.createUser({ email: 'ada@example.com', password: 'correct horse battery' });
  const session = store.createSession(user.id, { userAgent: 'Mozilla/5.0 (test)' });
  store.putState(user.id, 'measurements', { readings: [1, 2, 3] });
  store.subscribeAlert(user.id, { modelId: 'gpt-5', alertType: 'deprecation' });
  store.issueCode('ada@example.com', { purpose: 'login' });
  store.issueSignupTicket('ada@example.com');
  return { user, session };
}

describe('the account export', () => {
  it('returns everything the site holds about the account', () => {
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const exported = store.exportAccount(user.id);

      expect(exported.account.email).toBe('ada@example.com');
      expect(exported.account.id).toBe(user.id);
      expect(exported.sessions).toHaveLength(1);
      expect(exported.sessions[0].userAgent).toBe('Mozilla/5.0 (test)');
      expect(exported.alertSubscriptions).toHaveLength(1);
      expect(exported.alertSubscriptions[0].modelId).toBe('gpt-5');
      expect(exported.syncedReadings.measurements.value).toEqual({ readings: [1, 2, 3] });
    } finally {
      db.close();
    }
  });

  it('does not include the password hash', () => {
    // The hash is a credential. Handing it back would make the export a way to log in.
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const exported = store.exportAccount(user.id);
      const serialised = JSON.stringify(exported);
      expect(serialised).not.toContain('password_hash');
      expect(serialised).not.toContain('$2');
      // The fact that there is one is worth keeping; the hash itself is not.
      expect(exported.account.hasPassword).toBe(true);
    } finally {
      db.close();
    }
  });

  it('does not include the session token', () => {
    // The token hash *is* the session. An export that carried it would let the recipient
    // sign in as the account owner.
    const { db, store } = makeStore();
    try {
      const { user, session } = seed(store);
      const exported = store.exportAccount(user.id);
      expect(JSON.stringify(exported)).not.toContain(session.tokenHash);
    } finally {
      db.close();
    }
  });

  it('says what it left out, and why', () => {
    // A reader who cannot see the password in their export will wonder where it went.
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const exported = store.exportAccount(user.id);
      expect(exported.notIncluded.length).toBeGreaterThanOrEqual(3);
      expect(exported.notIncluded.join(' ')).toMatch(/password/i);
      expect(exported.notIncluded.join(' ')).toMatch(/session/i);
    } finally {
      db.close();
    }
  });

  it('returns nothing for an account that does not exist', () => {
    const { db, store } = makeStore();
    try {
      expect(store.exportAccount('nobody')).toBeNull();
    } finally {
      db.close();
    }
  });
});

describe('the account deletion', () => {
  it('erases the account and everything that belongs to it', () => {
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const result = store.deleteAccount(user.id);

      expect(result.deleted).toBe(true);
      expect(store.findUserById(user.id)).toBeUndefined();
      expect(store.getAllState(user.id)).toEqual({});
      expect(store.getAlertSubscriptions(user.id)).toEqual([]);
      expect(store.countSessions(user.id)).toBe(0);
      // The one-time code and the signup ticket are keyed by email, not by user id.
      expect(store.lastCode('ada@example.com')).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('leaves other accounts alone', () => {
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const other = store.createUser({ email: 'grace@example.com', password: 'another password' });
      store.createSession(other.id, { userAgent: 'Mozilla/5.0 (other)' });

      store.deleteAccount(user.id);

      expect(store.findUserById(other.id)).toBeDefined();
      expect(store.countSessions(other.id)).toBe(1);
    } finally {
      db.close();
    }
  });

  it('says so when there is nothing to delete', () => {
    const { db, store } = makeStore();
    try {
      expect(store.deleteAccount('nobody').deleted).toBe(false);
    } finally {
      db.close();
    }
  });

  it('is all-or-nothing', () => {
    // The rows live in seven tables. A delete that removed the user first and then failed
    // halfway would leave the account's sessions and readings behind with no owner to
    // delete them.
    const { db, store } = makeStore();
    try {
      const { user } = seed(store);
      const before = db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n;
      expect(before).toBe(1);

      // Break the delete part-way through, the way a full disk would. The failure has to
      // land in one of the statements, not in `exec` — the delete runs its work through
      // `prepare().run()`, and `exec` is only used for BEGIN and COMMIT.
      const realPrepare = db.prepare.bind(db);
      let statements = 0;
      db.prepare = (sql) => {
        statements += 1;
        const statement = realPrepare(sql);
        if (statements < 3) return statement;
        // A proxy, so the statement keeps every other method — the check after the delete
        // reads the user back with `.get()`.
        return new Proxy(statement, {
          get(target, property) {
            if (property === 'run') {
              return () => {
                throw new Error('simulated failure part-way through the delete');
              };
            }
            const value = Reflect.get(target, property);
            return typeof value === 'function' ? value.bind(target) : value;
          }
        });
      };

      expect(() => store.deleteAccount(user.id)).toThrow(/simulated failure/);

      // Rolled back: the account is still there, and so is everything that belongs to it.
      expect(store.findUserById(user.id)).toBeDefined();
      expect(store.countSessions(user.id)).toBe(1);
      expect(store.getAlertSubscriptions(user.id)).toHaveLength(1);
    } finally {
      db.close();
    }
  });
});
