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

import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Compare two hex digests in constant time.
 *
 * `timingSafeEqual` takes buffers, and it refuses two of different lengths — so both are
 * checked for length first and compared as bytes. A `===` on a signature is a comparison that
 * leaks how many leading bytes matched, and a signature is a secret.
 */
function equalHex(a, b) {
  const left = String(a ?? '');
  const right = String(b ?? '');
  if (left.length === 0 || left.length !== right.length) return false;
  return timingSafeEqual(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8'));
}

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
  return equalHex(expected, signature);
}

/**
 * The webhook's signing secret, if one is set.
 *
 * Razorpay signs its **webhook deliveries** with this secret, and it is a *different* secret
 * from the key secret: the key secret signs a checkout handler's `order_id|payment_id` pair,
 * and the webhook secret signs the whole request body. `scripts/billing.mjs` asks Razorpay
 * for one when it registers the webhook and writes it into the `.env` beside the key pair.
 */
export function razorpayWebhookSecret() {
  return String(process.env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();
}

/**
 * Verify Razorpay's signature on a webhook delivery.
 *
 * Razorpay sends `X-Razorpay-Signature: <hex>` — an HMAC-SHA256 of the **raw request body**
 * under the webhook secret. It is the only thing that proves a delivery really came from
 * Razorpay, because a webhook is unauthenticated by anything else: it carries no session, no
 * cookie and no Origin.
 *
 * The comparison is in constant time. A signature is a secret, and a comparison that leaks
 * how many leading bytes matched is a comparison that can be walked one byte at a time.
 *
 * @param {Buffer|string} rawBody  The request body, **exactly as received**.
 * @param {string} signature       The value of the `X-Razorpay-Signature` header.
 * @returns {boolean}  true when the signature is valid.
 */
export function verifyWebhookSignature(rawBody, signature) {
  const secret = razorpayWebhookSecret();
  if (secret === '') return false;
  const provided = String(signature ?? '');
  if (provided === '') return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  return equalHex(expected, provided);
}
