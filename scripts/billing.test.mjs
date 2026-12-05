import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  readKeysFile,
  readEnvValues,
  applyEnv,
  probeKeys,
  registerWebhook,
  webhookUrlFor
} from './billing.mjs';

/**
 * Switching the payment portal on.
 *
 * The keys are credentials: they must never reach a terminal, a log or a shell's history, and a
 * lost character makes Razorpay answer 401 — which reads like a Razorpay problem and is a typing
 * problem. These checks are about writing the pair exactly as the console handed it over, without
 * ever printing it.
 */
describe('reading the keys', () => {
  it('reads the KEY=value shape', () => {
    const dir = mkdtempSync(join(tmpdir(), 'billing-keys-'));
    const path = join(dir, 'keys.env');
    writeFileSync(path, 'RAZORPAY_KEY_ID=rzp_live_abc\nRAZORPAY_KEY_SECRET=secret-value\n');
    const keys = readKeysFile(path);
    expect(keys.keyId).toBe('rzp_live_abc');
    expect(keys.keySecret).toBe('secret-value');
    expect(keys.webhookSecret).toBe('');
  });

  it('reads the JSON shape', () => {
    const dir = mkdtempSync(join(tmpdir(), 'billing-keys-'));
    const path = join(dir, 'keys.json');
    writeFileSync(
      path,
      JSON.stringify({ RAZORPAY_KEY_ID: 'rzp_live_abc', RAZORPAY_KEY_SECRET: 's', RAZORPAY_WEBHOOK_SECRET: 'w' })
    );
    const keys = readKeysFile(path);
    expect(keys.keyId).toBe('rzp_live_abc');
    expect(keys.webhookSecret).toBe('w');
  });

  it('refuses a file that is not a key pair', () => {
    const dir = mkdtempSync(join(tmpdir(), 'billing-keys-'));
    const path = join(dir, 'nope.env');
    writeFileSync(path, 'HELLO=world\n');
    expect(() => readKeysFile(path)).toThrow(/RAZORPAY_KEY_ID/);
  });
});

describe('reading the .env', () => {
  it('reads the last assignment of a name and ignores comments', () => {
    const values = readEnvValues(
      [
        '# RAZORPAY_KEY_ID=commented',
        'RAZORPAY_KEY_ID=first',
        'OTHER=1',
        'RAZORPAY_KEY_ID=second'
      ].join('\n')
    );
    expect(values.RAZORPAY_KEY_ID).toBe('second');
    expect(values.OTHER).toBe('1');
    expect(values.RAZORPAY_KEY_ID).not.toBe('commented');
  });
});

describe('writing the .env', () => {
  it('replaces every occurrence, so a duplicated key cannot shadow the new one', () => {
    const out = applyEnv('RAZORPAY_KEY_ID=old\nOTHER=1\nRAZORPAY_KEY_ID=older\n', {
      RAZORPAY_KEY_ID: 'new'
    });
    expect(out).not.toContain('old');
    expect(out).not.toContain('older');
    expect(out).toContain('RAZORPAY_KEY_ID=new');
    expect(out).toContain('OTHER=1');
  });

  it('appends a key that is not there yet, and keeps every other line', () => {
    const out = applyEnv('SITE_NAME=AI Model Pulse\n', { RAZORPAY_KEY_ID: 'abc' });
    expect(out).toContain('SITE_NAME=AI Model Pulse');
    expect(out).toContain('RAZORPAY_KEY_ID=abc');
  });

  it('leaves a value alone when there is none to write', () => {
    const before = 'RAZORPAY_KEY_ID=abc\n';
    expect(applyEnv(before, { RAZORPAY_WEBHOOK_SECRET: '' })).toBe(before);
  });
});

describe('asking Razorpay whether the keys work', () => {
  it('reads the key pair as a basic authorization header', async () => {
    let seen = null;
    const fetchImpl = async (url, options) => {
      seen = { url, options };
      return { ok: true, status: 200, json: async () => ({}) };
    };
    const probe = await probeKeys('rzp_live_abc', 'secret', fetchImpl);
    expect(probe.accepted).toBe(true);
    expect(seen.url).toContain('/v1/orders?count=1');
    // A read-only list, so the check costs nothing and charges nothing.
    expect(seen.options.method ?? 'GET').toBe('GET');
    const decoded = Buffer.from(
      seen.options.headers.authorization.replace('Basic ', ''),
      'base64'
    ).toString('utf8');
    expect(decoded).toBe('rzp_live_abc:secret');
  });

  it('says a rejected pair is a credential problem, not an outage', async () => {
    const fetchImpl = async () => ({ ok: false, status: 401, json: async () => ({}) });
    const probe = await probeKeys('a', 'b', fetchImpl);
    expect(probe.accepted).toBe(false);
    expect(probe.status).toBe(401);
    expect(probe.detail).toContain('401');
  });
});

describe('registering the webhook', () => {
  it('asks for the payment.authorized event and returns the signing secret', async () => {
    let body = null;
    const fetchImpl = async (url, options) => {
      body = JSON.parse(options.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'wh_1',
          url: body.url,
          secret: 'generated-secret',
          events: { 'payment.authorized': true }
        })
      };
    };
    const webhook = await registerWebhook(
      { url: 'https://site.example/auth-api/billing/webhook', keyId: 'a', keySecret: 'b' },
      fetchImpl
    );
    // A MAP, not an array. Razorpay's webhook API refuses an array with "the json request
    // could not be decoded", and a two-element array as "Invalid event name/names: 1" —
    // measured against the live API on 2026-12-05, because the error says nothing about the
    // array being the problem.
    expect(body.events).toEqual({ 'payment.authorized': true });
    expect(body.entity).toBe('event');
    expect(webhook.secret).toBe('generated-secret');
    expect(webhook.id).toBe('wh_1');
  });

  it('sends the signing secret it was given, so the value is ours', async () => {
    let body = null;
    const fetchImpl = async (url, options) => {
      body = JSON.parse(options.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'wh_2',
          url: body.url,
          secret_exists: true,
          events: { 'payment.authorized': true }
        })
      };
    };
    const webhook = await registerWebhook(
      {
        url: 'https://site.example/auth-api/billing/webhook',
        keyId: 'a',
        keySecret: 'b',
        secret: 'our-own-secret'
      },
      fetchImpl
    );
    // Razorpay answers `secret_exists: true` rather than the secret itself, so a secret that
    // was not supplied could only be read out of the dashboard. Ours is sent instead.
    expect(body.secret).toBe('our-own-secret');
    expect(webhook.secret).toBe('our-own-secret');
  });

  it('refuses a webhook that came back subscribed to nothing', async () => {
    // The failure this catches is silent: a webhook with no events subscribed is accepted,
    // comes back `active: true`, and never fires — so the customer's money is taken and the
    // server is never told.
    const fetchImpl = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'wh_3',
        url: 'https://site.example/x',
        events: { 'payment.authorized': false }
      })
    });
    await expect(
      registerWebhook({ url: 'https://site.example/x', keyId: 'a', keySecret: 'b' }, fetchImpl)
    ).rejects.toThrow(/never fire/);
  });

  it('refuses a webhook whose signing secret Razorpay did not accept', async () => {
    const fetchImpl = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'wh_4',
        url: 'https://site.example/x',
        secret_exists: false,
        events: { 'payment.authorized': true }
      })
    });
    await expect(
      registerWebhook(
        { url: 'https://site.example/x', keyId: 'a', keySecret: 'b', secret: 's' },
        fetchImpl
      )
    ).rejects.toThrow(/did not accept the signing secret/);
  });

  it('refuses to pretend a webhook was registered when Razorpay says no', async () => {
    const fetchImpl = async () => ({
      ok: false,
      status: 400,
      json: async () => ({ error: { description: 'url already exists' } })
    });
    await expect(
      registerWebhook({ url: 'https://site.example/x', keyId: 'a', keySecret: 'b' }, fetchImpl)
    ).rejects.toThrow(/url already exists/);
  });
});

describe('the webhook address', () => {
  it('is the site\'s own address with the webhook route on it', () => {
    expect(webhookUrlFor('https://site.example')).toBe(
      'https://site.example/auth-api/billing/webhook'
    );
    expect(webhookUrlFor('https://site.example/')).toBe(
      'https://site.example/auth-api/billing/webhook'
    );
    expect(webhookUrlFor('')).toBe('');
  });
});
