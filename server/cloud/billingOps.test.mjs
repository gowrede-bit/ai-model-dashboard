import { describe, it, expect, afterEach, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import {
  billingReadiness,
  billingNotReadyReason,
  BillingNotReadyError,
  requireReadiness,
  recordRenewalDunning,
  recordRefund,
  updateRefundStatus,
  reconcileSettlements
} from './billingOps.mjs';

/**
 * Live Razorpay billing operations behind the readiness gate.
 *
 * Uses a real `:memory:` SQLite store so the SQL rules (refund caps,
 * dunning uniqueness, settlement immutability) are exercised for real. The
 * readiness gate is driven by process.env, exactly as the real server reads
 * it at boot.
 */

const PEPPER = 'test-pepper-do-not-use-in-production';

const READY_ENV = {
  RAZORPAY_KEY_ID: 'rzp_test_00000000000000',
  RAZORPAY_KEY_SECRET: 'a-test-secret',
  RAZORPAY_READY: '1'
};

const NOT_READY_ENV = {
  RAZORPAY_KEY_ID: '',
  RAZORPAY_KEY_SECRET: '',
  RAZORPAY_READY: ''
};

let originalEnv;

function setEnv(values) {
  originalEnv = { ...process.env };
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

function clearEnv() {
  if (originalEnv) {
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) delete process.env[key];
    }
    for (const [key, value] of Object.entries(originalEnv)) {
      process.env[key] = value;
    }
  }
}

afterEach(() => {
  clearEnv();
});

async function loadStore() {
  const db = new DatabaseSync(':memory:');
  const mod = await import('./store.mjs');
  return new mod.AuthStore(db, { pepper: PEPPER });
}

function seedPaidUser(store, nowIso, periodEndIso) {
  const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
  store.setUserSubscription({
    userId: user.id,
    planId: 'pro',
    status: 'active',
    periodStart: nowIso,
    periodEnd: periodEndIso,
    cancelAtPeriodEnd: 0,
    billingInterval: 'monthly'
  });
  return user;
}

function seedSettledPayment(store, userId, paymentId, amountPaise, createdAt) {
  store.db.prepare(
    `INSERT INTO billing_payments
       (payment_id, order_id, user_id, plan_id, billing_interval, amount, currency, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(paymentId, 'order_' + paymentId, userId, 'pro', 'monthly', amountPaise, 'INR', createdAt);
}

describe('billingReadiness gate', () => {
  it('is false when no Razorpay keys are set', () => {
    setEnv(NOT_READY_ENV);
    expect(billingReadiness()).toBe(false);
  });

  it('is false when keys are set but the readiness flag is missing', () => {
    setEnv({ ...READY_ENV, RAZORPAY_READY: '' });
    expect(billingReadiness()).toBe(false);
  });

  it('is false when the readiness flag is not "1"', () => {
    setEnv({ ...READY_ENV, RAZORPAY_READY: '0' });
    expect(billingReadiness()).toBe(false);
  });

  it('is true when keys are set and RAZORPAY_READY=1', () => {
    setEnv(READY_ENV);
    expect(billingReadiness()).toBe(true);
  });

  it('is true with whitespace around the flag value', () => {
    setEnv({ ...READY_ENV, RAZORPAY_READY: ' 1 ' });
    expect(billingReadiness()).toBe(true);
  });
});

describe('billingNotReadyReason', () => {
  it('reports missing keys', () => {
    setEnv(NOT_READY_ENV);
    expect(billingNotReadyReason()).toContain('Razorpay keys are not configured');
  });

  it('reports missing readiness flag', () => {
    setEnv({ ...READY_ENV, RAZORPAY_READY: '' });
    expect(billingNotReadyReason()).toContain('RAZORPAY_READY=1');
  });

  it('returns empty string when ready', () => {
    setEnv(READY_ENV);
    expect(billingNotReadyReason()).toBe('');
  });
});

describe('requireReadiness', () => {
  it('throws BillingNotReadyError when not ready', () => {
    setEnv(NOT_READY_ENV);
    expect(() => requireReadiness()).toThrow(BillingNotReadyError);
    expect(() => requireReadiness()).toThrow(/billing_not_ready/);
  });

  it('does not throw when ready', () => {
    setEnv(READY_ENV);
    expect(() => requireReadiness()).not.toThrow();
  });
});

describe('recordRenewalDunning', () => {
  it('throws when the readiness gate is red', async () => {
    setEnv(NOT_READY_ENV);
    const store = await loadStore();
    // Period ends 3 days from now, so within warn window
    seedPaidUser(store, '2026-12-20T10:00:00.000Z', '2026-12-29T10:00:00.000Z');
    expect(() => recordRenewalDunning(store, {
      env: process.env, now: '2026-12-26T10:00:00.000Z', warnDays: 7
    })).toThrow(BillingNotReadyError);
  });

  it('records a renewal notice when within the warn window', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    // Period ends 3 days from now -> renewal_7d (within 7 days)
    const user = seedPaidUser(store, '2026-12-20T10:00:00.000Z', '2026-12-29T10:00:00.000Z');

    const recorded = recordRenewalDunning(store, {
      env: process.env, now: '2026-12-26T10:00:00.000Z', warnDays: 7
    });
    expect(recorded.length).toBe(1);
    expect(recorded[0].userId).toBe(user.id);
    expect(recorded[0].stage).toBe('renewal_3d');

    // A second call records nothing at the same stage (UNIQUE constraint).
    const again = recordRenewalDunning(store, {
      env: process.env, now: '2026-12-26T10:00:00.000Z', warnDays: 7
    });
    expect(again.length).toBe(0);
  });

  it('records overdue when the period has already ended', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    // Period ended 4 days ago
    seedPaidUser(store, '2026-12-01T10:00:00.000Z', '2026-12-06T10:00:00.000Z');

    const recorded = recordRenewalDunning(store, {
      env: process.env, now: '2026-12-10T10:00:00.000Z', warnDays: 7
    });
    expect(recorded.length).toBe(1);
    expect(recorded[0].stage).toBe('overdue');
  });

  it('records nothing for free subscriptions', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    store.createUser({ email: 'free@example.com', password: 'correct horse' });

    const recorded = recordRenewalDunning(store, {
      env: process.env, now: '2026-12-10T10:00:00.000Z', warnDays: 7
    });
    expect(recorded.length).toBe(0);
  });
});

describe('recordRefund', () => {
  it('throws when the readiness gate is red', async () => {
    setEnv(NOT_READY_ENV);
    const store = await loadStore();
    expect(() => recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: 'u1', amount: 1000
    })).toThrow(BillingNotReadyError);
  });

  it('rejects an unknown payment', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    expect(() => recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'nope', userId: 'u1', amount: 1000
    })).toThrow(/unknown_payment/);
  });

  it('rejects a refund larger than the payment', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    expect(() => recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id, amount: 30000
    })).toThrow(/refund_exceeds_payment/);
  });

  it('rejects a refund against a payment owned by another user', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const alice = store.createUser({ email: 'alice@example.com', password: 'correct horse' });
    const bob = store.createUser({ email: 'bob@example.com', password: 'correct horse' });
    seedSettledPayment(store, alice.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    expect(() => recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: bob.id, amount: 5000
    })).toThrow(/payment_not_owned/);
  });

  it('records a refund within the payable amount', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    const result = recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id,
      amount: 10000, reason: 'customer request', actor: 'ops'
    });
    expect(result.duplicate).toBe(false);
    expect(result.refund.refund_id).toBe('r1');
    expect(result.refund.amount).toBe(10000);
    expect(result.refund.status).toBe('created');
  });

  it('is idempotent: the same refund id returns duplicate=true', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    const first = recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id, amount: 5000
    });
    expect(first.duplicate).toBe(false);

    const second = recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id, amount: 5000
    });
    expect(second.duplicate).toBe(true);
  });

  it('enforces the cumulative refund cap', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    await recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id, amount: 10000
    });
    // payable = 29900 - 10000 = 19900. Next refund of 15000 is fine.
    await recordRefund(store, {
      env: process.env, refundId: 'r2', paymentId: 'p1', userId: user.id, amount: 15000
    });
    // payable = 29900 - 25000 = 4900. Next refund of 5000 exceeds.
    expect(() => recordRefund(store, {
      env: process.env, refundId: 'r3', paymentId: 'p1', userId: user.id, amount: 5000
    })).toThrow(/refund_exceeds_payment/);
  });
});

describe('updateRefundStatus', () => {
  it('throws when the readiness gate is red', async () => {
    setEnv(NOT_READY_ENV);
    expect(() => updateRefundStatus({}, {
      env: process.env, refundId: 'r1', status: 'processed'
    })).toThrow(BillingNotReadyError);
  });

  it('updates an existing refund status', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    await recordRefund(store, {
      env: process.env, refundId: 'r1', paymentId: 'p1', userId: user.id, amount: 5000
    });
    const result = updateRefundStatus(store, { env: process.env, refundId: 'r1', status: 'processed' });
    expect(result.updated).toBe(true);
    expect(result.refund.status).toBe('processed');
  });
});

describe('reconcileSettlements', () => {
  it('throws when the readiness gate is red', async () => {
    setEnv(NOT_READY_ENV);
    const store = await loadStore();
    expect(() => reconcileSettlements(store, { env: process.env, lines: [] }))
      .toThrow(BillingNotReadyError);
  });

  it('imports and matches payment lines against recorded payments', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    const result = reconcileSettlements(store, {
      env: process.env,
      lines: [{
        settlement_key: 's1', payment_id: 'p1', type: 'payment', amount: 29900,
        settled_at: '2026-12-02T10:00:00.000Z'
      }],
      now: '2026-12-02T10:00:00.000Z'
    });
    expect(result.imported).toBe(1);
    expect(result.matched).toContain('p1');
    expect(result.unmatched).toEqual([]);
    expect(result.mismatches).toEqual([]);
  });

  it('flags an amount mismatch between settlement and payment', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    const result = reconcileSettlements(store, {
      env: process.env,
      lines: [{
        settlement_key: 's1', payment_id: 'p1', type: 'payment', amount: 35000,
        settled_at: '2026-12-02T10:00:00.000Z'
      }],
      now: '2026-12-02T10:00:00.000Z'
    });
    expect(result.mismatches.length).toBe(1);
    expect(result.mismatches[0].payment_id).toBe('p1');
    expect(result.mismatches[0].expected).toBe(29900);
    expect(result.mismatches[0].settled).toBe(35000);
  });

  it('flags an unknown payment', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();

    const result = reconcileSettlements(store, {
      env: process.env,
      lines: [{
        settlement_key: 's1', payment_id: 'nonexistent', type: 'payment', amount: 1000
      }],
      now: '2026-12-02T10:00:00.000Z'
    });
    expect(result.unmatched.length).toBe(1);
    expect(result.unmatched[0].reason).toBe('unknown_payment');
  });

  it('is idempotent: importing the same file twice imports nothing the second time', async () => {
    setEnv(READY_ENV);
    const store = await loadStore();
    const user = store.createUser({ email: 'paid@example.com', password: 'correct horse' });
    seedSettledPayment(store, user.id, 'p1', 29900, '2026-12-01T10:00:00.000Z');

    const lines = [{
      settlement_key: 's1', payment_id: 'p1', type: 'payment', amount: 29900,
      settled_at: '2026-12-02T10:00:00.000Z'
    }];
    const first = reconcileSettlements(store, { env: process.env, lines });
    const second = reconcileSettlements(store, { env: process.env, lines });
    expect(first.imported).toBe(1);
    expect(second.imported).toBe(0);
  });
});
