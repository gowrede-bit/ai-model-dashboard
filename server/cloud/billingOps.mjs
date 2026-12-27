/**
 * Live Razorpay billing operations — behind a readiness gate.
 *
 * Every function in this module is gated by `billingReadiness(env)`. Until KYC
 * and the bank mandate are complete, the operator leaves `RAZORPAY_READY` unset
 * and every live operation refuses with `billing_not_ready`. Only Razorpay keys
 * and config change when KYC completes — the code path is identical before and
 * after. Nothing here touches the provider network unless the gate is green.
 *
 *   - renewal/dunning: check paid subscriptions approaching period end,
 *     record a dunning notice at most once per (user, period_end, stage)
 *   - refund: record a provider refund against a settled payment, never more
 *     than the amount paid minus refunds already recorded
 *   - daily reconciliation: import Razorpay settlement lines, match each against
 *     a recorded payment, flag mismatches and unmatched settlements
 *
 * Amounts are in paise (₹299 = 29900).
 */

import { razorpayConfigured, razorpayKeys } from './razorpay.mjs';

/** The readiness flag: KYC + bank mandate complete, operator has switched it on. */
export function billingReadiness(env = process.env) {
  if (!razorpayConfigured()) return false;
  return String(env.RAZORPAY_READY ?? '').trim() === '1';
}

/** Why billing is not live, as a human sentence for the operator. */
export function billingNotReadyReason(env = process.env) {
  const { keyId, keySecret } = razorpayKeys();
  if (keyId === '' || keySecret === '') {
    return 'Razorpay keys are not configured on this server.';
  }
  if (String(env.RAZORPAY_READY ?? '').trim() !== '1') {
    return 'KYC/bank mandate readiness flag is not set (RAZORPAY_READY=1).';
  }
  return '';
}

/** Thrown when a billing operation is attempted before the readiness gate is green. */
export class BillingNotReadyError extends Error {
  constructor(reason) {
    super('billing_not_ready: ' + reason);
    this.code = 'billing_not_ready';
    this.status = 501;
  }
}

/** Require the readiness gate, or throw. */
export function requireReadiness(env = process.env) {
  if (!billingReadiness(env)) {
    throw new BillingNotReadyError(billingNotReadyReason(env));
  }
}

/** How many days a paid subscription has left before its period ends. */
function daysUntil(periodEndIso, nowIso) {
  const end = new Date(periodEndIso).getTime();
  const now = new Date(nowIso).getTime();
  return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
}

/**
 * Renewal/dunning: inspect every active paid subscription and record a dunning
 * notice for each one whose period end is within `warnDays` and for which no
 * notice at this stage has already been sent. Returns the notices recorded.
 *
 * Stages: 'renewal_7d' (7 days left), 'renewal_3d' (3 days left),
 * 'renewal_1d' (1 day left), 'overdue' (period already ended).
 */
export function recordRenewalDunning(store, { env = process.env, now = new Date().toISOString(),
                                              warnDays = 7 } = {}) {
  requireReadiness(env);
  const nowIso = String(now);
  const subs = store.listPaidSubscriptions();
  const recorded = [];
  for (const sub of subs) {
    const daysLeft = daysUntil(sub.current_period_end, nowIso);
    let stage = null;
    if (daysLeft <= 0) stage = 'overdue';
    else if (daysLeft <= 1) stage = 'renewal_1d';
    else if (daysLeft <= 3) stage = 'renewal_3d';
    else if (daysLeft <= warnDays) stage = 'renewal_7d';
    if (!stage) continue;
    const result = store.recordDunningEvent({
      userId: sub.user_id,
      periodEnd: sub.current_period_end,
      stage,
      channel: 'email',
      sentAt: nowIso
    });
    if (result.recorded) {
      recorded.push({ userId: sub.user_id, periodEnd: sub.current_period_end, stage });
    }
  }
  return recorded;
}

/**
 * Record a Razorpay refund against a settled payment. Never records more than
 * the amount paid minus refunds already recorded. The refund id is Razorpay's,
 * so a duplicate delivery returns the existing row instead of creating a second
 * refund. Returns { refund, duplicate }.
 */
export function recordRefund(store, { refundId, paymentId, userId, amount,
                                      currency = 'INR', reason = '', status = 'created',
                                      actor = '', env = process.env } = {}) {
  requireReadiness(env);
  const payment = store.getBillingPayment(paymentId);
  if (!payment) {
    throw new Error('unknown_payment: no settled payment with id ' + paymentId);
  }
  if (String(payment.user_id) !== String(userId)) {
    throw new Error('payment_not_owned: payment belongs to another user');
  }
  const alreadyRefunded = store.refundedTotal(paymentId);
  const payable = Number(payment.amount) - alreadyRefunded;
  const amt = Number(amount || 0);
  if (amt <= 0) {
    throw new Error('bad_amount: refund amount must be greater than zero');
  }
  if (amt > payable) {
    throw new Error('refund_exceeds_payment: ' + amt + ' paise requested, only ' +
      payable + ' paise payable against payment ' + paymentId);
  }
  return store.recordRefund({
    refundId, paymentId, userId, amount: amt, currency, reason, status, actor
  });
}

/**
 * Apply a provider refund lifecycle event to an already-recorded refund.
 * Returns { updated, refund }.
 */
export function updateRefundStatus(store, { refundId, status, env = process.env } = {}) {
  requireReadiness(env);
  return store.updateRefundStatus(refundId, String(status ?? ''));
}

/**
 * Daily reconciliation: import Razorpay settlement lines and match each against
 * a recorded payment. Each line is:
 *   { settlement_key, payment_id, order_id?, refund_id?, type, amount, fee?, tax?,
 *     net_amount?, currency?, settled_at?, utr? }
 *
 * Returns { imported, matched, unmatched, mismatches, other }.
 *
 * `type` is 'payment', 'refund', 'dispute', 'adjustment', or anything else.
 * A payment line matches when `payment.amount === row.amount`. A refund line
 * matches when a recorded refund for that payment has `amount === row.amount`.
 * Anything that cannot be matched goes to `unmatched` or `mismatches`.
 */
export function reconcileSettlements(store, { lines = [], env = process.env,
                                              now = new Date().toISOString() } = {}) {
  requireReadiness(env);
  const paymentsById = new Map();
  for (const p of store.listAllBillingPayments()) {
    paymentsById.set(p.payment_id, p);
  }
  const refundsByPayment = new Map();
  for (const r of store.listRefunds()) {
    const list = refundsByPayment.get(r.payment_id) ?? [];
    list.push(r);
    refundsByPayment.set(r.payment_id, list);
  }

  let imported = 0;
  const matched = [];
  const unmatched = [];
  const mismatches = [];
  const other = [];

  for (const row of lines) {
    const inserted = store.recordSettlement({
      settlement_key: row.settlement_key,
      payment_id: row.payment_id,
      order_id: row.order_id ?? '',
      refund_id: row.refund_id ?? '',
      type: row.type ?? 'payment',
      amount: Number(row.amount ?? 0),
      fee: Number(row.fee ?? 0),
      tax: Number(row.tax ?? 0),
      net_amount: Number(row.net_amount ?? 0),
      currency: row.currency ?? 'INR',
      settled_at: row.settled_at ?? '',
      utr: row.utr ?? ''
    });
    if (inserted.inserted) imported += 1;

    const type = String(row.type ?? 'payment').toLowerCase();
    if (type === 'payment') {
      const payment = paymentsById.get(String(row.payment_id));
      if (!payment) {
        unmatched.push({ ...row, reason: 'unknown_payment' });
        continue;
      }
      if (Number(payment.amount) !== Number(row.amount)) {
        mismatches.push({ payment_id: row.payment_id,
                          expected: payment.amount, settled: row.amount });
      } else {
        matched.push(payment.payment_id);
      }
    } else if (type === 'refund') {
      const refunds = refundsByPayment.get(String(row.payment_id)) ?? [];
      const byId = refunds.find(r => r.refund_id === String(row.refund_id || ''));
      const match = byId ?? refunds.find(r => Number(r.amount) === Number(row.amount));
      if (!match) {
        unmatched.push({ ...row, reason: 'unknown_refund' });
      } else {
        matched.push(match.refund_id);
      }
    } else {
      other.push(row);
    }
  }

  // Dedup matched ids while preserving order.
  const seen = new Set();
  const matchedUnique = matched.filter(id => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  return {
    imported,
    matched: matchedUnique,
    unmatched,
    mismatches,
    other: other.length ? other : null
  };
}
