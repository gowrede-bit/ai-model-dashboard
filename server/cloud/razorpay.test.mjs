import { describe, it, expect, afterEach, vi } from 'vitest';
import { createHmac } from 'node:crypto';

import { razorpayConfigured, razorpayKeys, createOrder, verifyPaymentSignature } from './razorpay.mjs';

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
});
