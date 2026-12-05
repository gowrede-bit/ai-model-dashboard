import { describe, it, expect, afterEach, vi } from 'vitest';
import { createHmac } from 'node:crypto';

import {
  razorpayConfigured,
  razorpayKeys,
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature
} from './razorpay.mjs';

/**
 * The Razorpay client, pinned on the one thing that broke it.
 *
 * `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` were module-level constants, and both entry points
 * import this file *before* they read `.env` — ESM hoists static imports above the body that runs
 * them, so `loadDotEnv()` in `server/index.mjs` and `loadEnv()` in `vite.config.ts` both happen
 * too late. A deployment with a correct `.env` therefore told every visitor "Razorpay is not
 * configured on this server", which is what the pricing page showed on 2026-10-24.
 *
 * These tests import the module first and set the variables afterwards, on purpose: that is the
 * order the real server runs in, and a test that sets them before importing would pass against
 * the broken code.
 */
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Razorpay credentials', () => {
  it('reads them where they are used, not where this module was imported', () => {
    // The import at the top of this file has already run by now. Setting the variables after it
    // is exactly what `loadDotEnv()` does relative to the import graph.
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000000000');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-test-secret');

    expect(razorpayConfigured()).toBe(true);
    expect(razorpayKeys()).toEqual({
      keyId: 'rzp_test_00000000000000',
      keySecret: 'a-test-secret'
    });
  });

  it('is not configured with only half a pair, and says so rather than guessing', () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000000000');
    vi.stubEnv('RAZORPAY_KEY_SECRET', '');

    expect(razorpayConfigured()).toBe(false);
  });

  it('ignores whitespace, because a key pasted with a trailing space is the same key', () => {
    vi.stubEnv('RAZORPAY_KEY_ID', '  rzp_test_00000000000000  ');
    vi.stubEnv('RAZORPAY_KEY_SECRET', '\ta-test-secret\n');

    expect(razorpayKeys()).toEqual({
      keyId: 'rzp_test_00000000000000',
      keySecret: 'a-test-secret'
    });
  });
});

describe('creating an order', () => {
  it('refuses before spending a request when there is no key', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', '');
    vi.stubEnv('RAZORPAY_KEY_SECRET', '');
    const calls = [];
    vi.stubGlobal('fetch', async (url) => {
      calls.push(String(url));
      return { ok: true, json: async () => ({}) };
    });

    await expect(
      createOrder({ amount: 29900, currency: 'INR', receipt: 'r1', notes: {} })
    ).rejects.toMatchObject({ code: 'razorpay_not_configured', status: 501 });

    // No network call: an unconfigured deployment is not a provider outage to be retried.
    expect(calls).toEqual([]);
  });

  it('sends the amount in paise with basic auth over the key pair', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000000000');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-test-secret');
    const requests = [];
    vi.stubGlobal('fetch', async (url, init) => {
      requests.push({ url: String(url), init });
      return { ok: true, json: async () => ({ id: 'order_1', amount: 29900, currency: 'INR' }) };
    });

    const order = await createOrder({
      amount: 29900,
      currency: 'INR',
      receipt: 'r1',
      notes: { planId: 'pro' }
    });

    expect(order.id).toBe('order_1');
    expect(requests[0].url).toBe('https://api.razorpay.com/v1/orders');
    expect(requests[0].init.headers.authorization).toBe(
      `Basic ${Buffer.from('rzp_test_00000000000000:a-test-secret').toString('base64')}`
    );
    expect(JSON.parse(requests[0].init.body).amount).toBe(29900);
  });
});

describe('verifying a payment signature', () => {
  const orderId = 'order_1';
  const paymentId = 'pay_1';

  function signatureFor(secret) {
    return createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  }

  it('accepts the signature Razorpay signs with the key secret', () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-test-secret');
    expect(verifyPaymentSignature(orderId, paymentId, signatureFor('a-test-secret'))).toBe(true);
  });

  it('rejects a signature made with a different secret', () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-test-secret');
    expect(verifyPaymentSignature(orderId, paymentId, signatureFor('some-other-secret'))).toBe(false);
  });

  it('rejects everything when no secret is configured, rather than comparing against nothing', () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', '');
    // An HMAC keyed with '' still produces a signature; answering true here would let anyone
    // forge a payment on a deployment whose secret was never set.
    expect(verifyPaymentSignature(orderId, paymentId, signatureFor(''))).toBe(false);
  });

  it('rejects a signature of the wrong length rather than throwing', () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-test-secret');
    // A constant-time comparison of two different lengths has no answer, and the naive
    // implementation threw — which turned a forged signature into a 400 with the wrong code
    // and hid the real reason.
    expect(verifyPaymentSignature(orderId, paymentId, 'short')).toBe(false);
    expect(verifyPaymentSignature(orderId, paymentId, '')).toBe(false);
    expect(verifyPaymentSignature(orderId, paymentId, undefined)).toBe(false);
  });
});

/**
 * Verifying Razorpay's signature on a webhook delivery.
 *
 * A webhook is unauthenticated by anything except this signature: no session, no cookie, no
 * Origin. It signs the **raw body** under a secret that is NOT the key secret — the key secret
 * signs the checkout handler's `order_id|payment_id` pair, and the webhook secret signs the
 * body — so the two are separate secrets with separate checks.
 */
describe('verifying a webhook signature', () => {
  const body = Buffer.from('{"event":"payment.authorized"}', 'utf8');

  function signatureFor(secret, payload = body) {
    return createHmac('sha256', secret).update(payload).digest('hex');
  }

  it('accepts the signature Razorpay signs with the webhook secret', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    expect(verifyWebhookSignature(body, signatureFor('a-webhook-secret'))).toBe(true);
  });

  it('rejects a signature made with a different secret', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    expect(verifyWebhookSignature(body, signatureFor('some-other-secret'))).toBe(false);
  });

  it('rejects the KEY secret — it is a different secret', () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'a-key-secret');
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    // Using one secret for both would mean a leaked key secret could forge a delivery.
    expect(verifyWebhookSignature(body, signatureFor('a-key-secret'))).toBe(false);
  });

  it('rejects a body that was changed after it was signed', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    const signature = signatureFor('a-webhook-secret');
    const tampered = Buffer.from('{"event":"payment.authorized","tampered":true}', 'utf8');
    expect(verifyWebhookSignature(tampered, signature)).toBe(false);
  });

  it('rejects everything when no webhook secret is configured', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', '');
    // An HMAC keyed with '' still produces a signature; answering true here would let anyone
    // forge a delivery on a deployment whose webhook secret was never set.
    expect(verifyWebhookSignature(body, signatureFor(''))).toBe(false);
  });

  it('rejects an empty or malformed signature rather than throwing', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    expect(verifyWebhookSignature(body, '')).toBe(false);
    expect(verifyWebhookSignature(body, undefined)).toBe(false);
    expect(verifyWebhookSignature(body, 'short')).toBe(false);
  });

  it('accepts a body given as a string as well as a buffer', () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'a-webhook-secret');
    // The route reads the body as bytes, because the signature is over the exact bytes.
    // A string body is the same bytes for the same text, and both must work.
    expect(verifyWebhookSignature(body.toString('utf8'), signatureFor('a-webhook-secret'))).toBe(true);
  });
});
