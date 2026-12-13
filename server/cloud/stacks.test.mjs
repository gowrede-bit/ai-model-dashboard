import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'vitest';

import { AuthStore } from './store.mjs';
import { createStackStore, StackError } from './stacks.mjs';
import {
  assertSafeChannelUrl,
  createChannelStore,
  decryptSecret,
  encryptSecret,
  isPrivateAddress,
  deliverToChannel
} from './channels.mjs';

function boot() {
  const db = new DatabaseSync(':memory:');
  const auth = new AuthStore(db, { pepper: 'test-pepper' });
  const user = auth.createUser({ email: `reader-${Math.random().toString(36).slice(2)}@example.com`, password: 'correct horse battery' });
  return { db, auth, user };
}

const MODELS = [{ id: 'gpt-4o', inputTokens: 1_000_000, outputTokens: 0 }];

describe('stack store', () => {
  let db;
  let stacks;
  let user;
  let auth;
  beforeEach(() => {
    ({ db, user, auth } = boot());
    stacks = createStackStore(db);
  });

  it('creates, lists and updates a stack', () => {
    const created = stacks.createStack(user.id, { name: 'Production', models: MODELS });
    assert.equal(created.name, 'Production');
    assert.equal(created.isPublic, false);
    assert.equal(stacks.listStacks(user.id).length, 1);

    const updated = stacks.updateStack(user.id, created.id, {
      name: 'Prod',
      models: [{ id: 'gpt-4o' }, { id: 'claude-sonnet-4-5' }]
    });
    assert.equal(updated.name, 'Prod');
    assert.equal(updated.models.length, 2);
  });

  it('enforces the plan stack and model limits at the store boundary', () => {
    stacks.createStack(user.id, { name: 'One', models: MODELS });
    assert.throws(
      () => stacks.createStack(user.id, { name: 'Two', models: MODELS }),
      (err) => err instanceof StackError && err.code === 'stack_limit'
    );
    assert.throws(
      () =>
        stacks.createStack(user.id, {
          name: 'Big',
          models: ['a', 'b', 'c', 'd', 'e', 'f'],
          limits: { stacks: 5, models: 5 }
        }),
      (err) => err instanceof StackError && err.code === 'stack_model_limit'
    );
  });

  it('publishes a slug, serves it publicly, and hides it again', () => {
    const created = stacks.createStack(user.id, { name: 'My Production Stack', models: MODELS, isPublic: true });
    assert.match(created.publicSlug, /^my-production-stack-[a-f0-9]{6}$/);
    const publicStack = stacks.getPublicStack(created.publicSlug);
    assert.equal(publicStack.name, 'My Production Stack');

    stacks.updateStack(user.id, created.id, { isPublic: false });
    assert.equal(stacks.getPublicStack(created.publicSlug), null);
  });

  it('erases stacks, channels and the trial with the account', async () => {
    const localStacks = createStackStore(db);
    const channels = createChannelStore(db, { pepper: 'test-pepper' });
    localStacks.createStack(user.id, { name: 'Production', models: MODELS });
    localStacks.startTrial(user.id);
    await channels.createChannel(user.id, {
      kind: 'webhook',
      label: 'Ops',
      url: 'https://93.184.216.34/hook'
    });
    auth.deleteAccount(user.id);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM stacks').get().n, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM alert_channels').get().n, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM pro_trials').get().n, 0);
  });

  it('gives one trial per account and reports when it ends', () => {
    const first = stacks.startTrial(user.id, { days: 14 });
    const second = stacks.startTrial(user.id, { days: 14 });
    assert.equal(first.endsAt, second.endsAt);
    assert.equal(stacks.getTrial(user.id).active, true);
  });

  it('lifts every Pro gate during the trial, not only stacks', () => {
    assert.equal(auth.canAccessDataApi(user.id), false);
    stacks.startTrial(user.id, { days: 14 });
    const plan = auth.getUserPlan(user.id);
    assert.equal(plan.trialActive, true);
    assert.equal(auth.canAccessDataApi(user.id), true);
    assert.equal(auth.canExportData(user.id), true);
    assert.equal(auth.canUseProAlerts(user.id), true);
    assert.equal(auth.getHistoryDays(user.id), 365);
  });
});

describe('alert channels', () => {
  it('encrypts and decrypts a webhook without storing the plaintext', () => {
    const url = 'https://hooks.slack.com/services/T000/B000/secret';
    const payload = encryptSecret(url, 'a-long-test-pepper');
    assert.ok(!payload.includes('hooks.slack.com'));
    assert.equal(decryptSecret(payload, 'a-long-test-pepper'), url);
  });

  it('refuses HTTP, credentials and private hosts', async () => {
    const resolve = async () => [{ address: '93.184.216.34' }];
    await assert.rejects(() => assertSafeChannelUrl('http://example.com/hook', { resolve }), /HTTPS/);
    await assert.rejects(
      () => assertSafeChannelUrl('https://user:pass@example.com/hook', { resolve }),
      /username/
    );
    await assert.rejects(
      () => assertSafeChannelUrl('https://localhost/hook', { resolve }),
      /not reachable/
    );
    await assert.rejects(
      () => assertSafeChannelUrl('https://internal.example/hook', { resolve: async () => [{ address: '10.0.0.4' }] }),
      /private address/
    );
    const safe = await assertSafeChannelUrl('https://example.com/hook', { resolve });
    assert.equal(safe.url, 'https://example.com/hook');
  });

  it('refuses to deliver to a private address even if it was stored earlier', async () => {
    let called = false;
    const result = await deliverToChannel({
      kind: 'webhook',
      url: 'https://127.0.0.1/hook',
      message: { text: 'should not leave the process' },
      fetchImpl: async () => {
        called = true;
        return { ok: true, status: 200 };
      }
    });
    assert.equal(result.ok, false);
    assert.equal(called, false);
  });

  it('recognises private address literals', () => {
    assert.equal(isPrivateAddress('127.0.0.1'), true);
    assert.equal(isPrivateAddress('169.254.169.254'), true);
    assert.equal(isPrivateAddress('192.168.1.2'), true);
    assert.equal(isPrivateAddress('::1'), true);
    assert.equal(isPrivateAddress('93.184.216.34'), false);
  });

  it('stores a channel encrypted and returns a hint rather than the secret', async () => {
    const db = new DatabaseSync(':memory:');
    const auth = new AuthStore(db, { pepper: 'test-pepper' });
    const user = auth.createUser({ email: 'channels@example.com', password: 'correct horse battery' });
    const store = createChannelStore(db, { pepper: 'test-pepper' });
    // DNS is not part of the test: a literal public address is accepted without a lookup.
    const channel = await store.createChannel(user.id, {
      kind: 'webhook',
      label: 'Ops',
      url: 'https://93.184.216.34/hook'
    });
    assert.equal(channel.hint, 'https://93.184.216.34/…');
    const rows = db.prepare('SELECT secret_enc FROM alert_channels').all();
    assert.ok(!rows[0].secret_enc.includes('93.184.216.34'));
    assert.equal(store.channelsForUser(user.id)[0].url, 'https://93.184.216.34/hook');
  });
});