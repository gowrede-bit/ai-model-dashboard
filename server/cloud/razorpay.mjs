/**
 * Razorpay integration for Indian payments.
 *
 *   createOrder(amount, currency, receipt, notes)  — create a Razorpay order
 *   verifyPayment(orderId, paymentId, signature)   — verify a payment signature
 *
 * Razorpay Orders API: https://razorpay.com/docs/api/orders/
 *
 * Environment variables:
 *   RAZORPAY_KEY_ID     — your Razorpay key ID (rzp_test_... / rzp_live_...)
 *   RAZORPAY_KEY_SECRET — your key secret
 *
 * Amounts are in the smallest currency unit (paise for INR): ₹299 = 29900.
 *
 * ## Why the credentials are read per call
 *
 * They were module-level constants until 2026-10-24, and that is exactly why a deployment whose
 * `.env` held a working key pair still told every visitor "Razorpay is not configured on this
 * server". ESM hoists static imports above the body that runs them, so both entry points import
 * this module *before* they read `.env`: `server/index.mjs` calls `loadDotEnv()` inside `main()`,
 * and `vite.config.ts` calls Vite's `loadEnv()` inside `defineConfig`. A constant captured at
 * import is therefore captured while the file is still unread — empty, always, however correct
 * the file is. Measured: set the two variables after importing this module and
 * `razorpayConfigured()` still answered false.
 *
 * Reading them where they are used costs two `process.env` lookups and removes the ordering
 * requirement entirely, so "the key is in `.env`" and "checkout works" are the same fact again.
 */

import { createHmac } from 'node:crypto';

/** The credentials as they stand right now — not as they stood when this file was imported. */
export function razorpayKeys() {
  return {
    keyId: String(process.env.RAZORPAY_KEY_ID ?? '').trim(),
    keySecret: String(process.env.RAZORPAY_KEY_SECRET ?? '').trim()
  };
}

/** Both halves present, or checkout cannot be offered at all. */
export function razorpayConfigured() {
  const { keyId, keySecret } = razorpayKeys();
  return keyId !== '' && keySecret !== '';
}

/** Basic auth header for Razorpay API. */
function authHeader(keyId, keySecret) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

/**
 * Create a Razorpay order.
 *
 * @param {number} amount      Amount in paise (₹299 = 29900).
 * @param {string} currency    'INR'.
 * @param {string} receipt     Your internal receipt id.
 * @param {object} notes       Arbitrary notes attached to the order.
 * @returns {Promise<{id: string, amount: number, currency: string, status: string}>}
 */
export async function createOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const { keyId, keySecret } = razorpayKeys();
  if (keyId === '' || keySecret === '') {
    const err = new Error('Razorpay is not configured on this server.');
    err.code = 'razorpay_not_configured';
    err.status = 501;
    throw err;
  }

  const body = JSON.stringify({
    amount,
    currency,
    receipt,
    notes
  });

  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'authorization': authHeader(keyId, keySecret),
      'content-type': 'application/json'
    },
    body
  });

  if (!res.ok) {
    const text = await res.text();
    const err = new Error(`Razorpay order creation failed: ${text}`);
    err.code = 'razorpay_order_failed';
    err.status = res.status;
    throw err;
  }

  return res.json();
}

/**
 * Verify a Razorpay payment signature.
 *
 * Razorpay signs with HMAC-SHA256 over `order_id|payment_id` using the key secret.
 *
 * @param {string} orderId      Razorpay order id.
 * @param {string} paymentId    Razorpay payment id.
 * @param {string} signature    Razorpay signature from the checkout handler.
 * @returns {Promise<boolean>}  true when the signature is valid.
 */
export function verifyPaymentSignature(orderId, paymentId, signature) {
  const { keySecret } = razorpayKeys();
  if (keySecret === '') return false;
  const expected = createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}
