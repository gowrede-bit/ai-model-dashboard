#!/usr/bin/env node
/**
 * End-to-end account check.
 *
 *   node scripts/verify-auth-e2e.mjs
 *
 * Boots the real account service against a temporary database and drives the real HTTP routes:
 * one-time code → signup → session → profile → watchlist → trial → stack publish → public page →
 * password reset → password sign-in → account export → account deletion.
 *
 * OAuth is not exercised: it needs provider credentials the repository does not have. The script
 * says so rather than pretending the flow was covered.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const directory = await mkdtemp(join(tmpdir(), 'modelpulse-auth-e2e-'));
process.env.AUTH_DB = join(directory, 'e2e.db');

const { createCloudServices } = await import(pathToFileURL(join(ROOT, 'server', 'cloud', 'index.mjs')).href);
const cloud = await createCloudServices({ rootDir: ROOT, env: process.env, log: () => {} });

const server = createServer((req, res) => {
  void (async () => {
    if (await cloud.handleStackRequest(req, res)) return;
    if (await cloud.handleRunRequest(req, res)) return;
    if (await cloud.handleCommunityRequest(req, res)) return;
    if (await cloud.handlePublicApiRequest(req, res)) return;
    if (await cloud.handleAuthRequest(req, res)) return;
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, code: 'not_found' }));
  })().catch((err) => {
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end(String(err?.message ?? err));
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const checks = [];
function ok(name, condition, detail = '') {
  checks.push({ name, pass: Boolean(condition) });
  console.log(`${condition ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
}

async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(token ? { authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  return { status: response.status, payload };
}

const email = `e2e-${Date.now()}@example.com`;
const password = 'correct horse battery staple';
let token = null;

try {
  const issued = cloud.store.issueCode(email);
  ok('a one-time code is issued', Boolean(issued.code));

  const verify = await call('/auth-api/verify', { method: 'POST', body: { email, code: issued.code } });
  ok('verify returns a signup ticket for a new address', verify.payload?.code === 'password_required' && Boolean(verify.payload?.signupToken));

  const signup = await call('/auth-api/signup', {
    method: 'POST',
    body: { signupToken: verify.payload?.signupToken, password, displayName: 'E2E' }
  });
  token = signup.payload?.token ?? null;
  ok('signup returns a session', Boolean(token), `status ${signup.status}`);

  const session = await call('/auth-api/session', { token });
  ok('the session resolves to the new account', session.payload?.user?.email === email);

  const profile = await call('/auth-api/profile', { method: 'PATCH', token, body: { displayName: 'E2E checks' } });
  ok('profile can be updated', profile.payload?.user?.displayName === 'E2E checks');

  const subscribe = await call('/auth-api/alerts', { method: 'POST', token, body: { modelId: 'gpt-4o', alertType: 'all' } });
  ok('a watchlist entry can be added', subscribe.status === 200);

  const trial = await call('/auth-api/trial', { method: 'POST', token, body: {} });
  ok('the Pro trial starts once', trial.payload?.trial?.active === true);

  const stack = await call('/auth-api/stacks', {
    method: 'POST',
    token,
    body: { name: 'E2E stack', models: ['gpt-4o'], isPublic: true }
  });
  const slug = stack.payload?.stack?.publicSlug ?? null;
  ok('a stack can be created and published', Boolean(slug), `status ${stack.status}`);

  if (slug) {
    const page = await fetch(`${base}/s/${slug}`);
    const html = await page.text();
    ok('the public stack page renders', page.status === 200 && html.includes('E2E stack'));
  }

  const api = await call('/api/v1/models?limit=1');
  ok('the public API answers without a key', api.status === 200 && Array.isArray(api.payload?.models));

  const run = await call('/auth-api/runs', {
    method: 'POST',
    token,
    body: {
      title: 'E2E run',
      prompt: 'prompt that must not appear publicly',
      models: ['gpt-4o'],
      results: [{ id: 'gpt-4o', status: 'completed', ttftMs: 120, tokensPerSec: 45, totalTimeMs: 900 }],
      isPublic: true
    }
  });
  const runSlug = run.payload?.run?.publicSlug ?? null;
  ok('a playground run can be saved and published', Boolean(runSlug), `status ${run.status}`);
  if (runSlug) {
    const page = await fetch(`${base}/r/${runSlug}`);
    const html = await page.text();
    ok(
      'the public run page shows the numbers and withholds the prompt',
      page.status === 200 && html.includes('E2E run') && !html.includes('prompt that must not appear publicly')
    );
  }

  const noConsent = await call('/measurements-api/sample', {
    method: 'POST',
    body: { modelId: 'gpt-4o', ttftMs: 100 }
  });
  ok('a community sample without consent is refused', noConsent.status === 400);
  const consented = await call('/measurements-api/sample', {
    method: 'POST',
    body: { modelId: 'gpt-4o', providerId: 'openai', ttftMs: 100, tokensPerSec: 40, consent: true }
  });
  ok('a consented community sample is accepted', consented.status === 202);
  const community = await call('/api/v1/community/gpt-4o');
  ok(
    'community aggregates below the threshold publish no statistic',
    community.status === 200 && community.payload?.aggregate?.sufficient === false
  );

  // The HTTP reset request is cooldown-gated (a code was issued minutes ago for signup), so the
  // reset code is minted through the same store method and the HTTP confirm/password path is
  // what gets exercised. A 60-second sleep would make the check too slow to run on every change.
  const realNow = cloud.store.now;
  cloud.store.now = () => realNow() + 120_000;
  const resetIssued = cloud.store.issueCode(email, { purpose: 'reset' });
  cloud.store.now = realNow;
  const resetCode = resetIssued.code;
  ok('a reset code is issued', Boolean(resetCode));

  const confirm = await call('/auth-api/reset/confirm', {
    method: 'POST',
    body: { email, code: resetCode, password: `${password}-2` }
  });
  ok('the password can be reset', confirm.status === 200);
  const signin = await call('/auth-api/password', {
    method: 'POST',
    body: { email, password: `${password}-2` }
  });
  ok('the new password signs in', Boolean(signin.payload?.token));
  // The reset revoked every session, which is the behaviour a password change promises.
  const stale = await call('/auth-api/session', { token });
  ok('the old session was invalidated by the reset', stale.payload?.ok === false && stale.payload?.code === 'unauthenticated');
  token = signin.payload?.token ?? token;

  const exported = await call('/auth-api/export', { token });
  ok('the account can be exported', exported.status === 200 && Array.isArray(exported.payload?.export?.stacks));

  const deleted = await call('/auth-api/delete', { method: 'POST', token, body: { confirm: 'delete my account' } });
  ok('the account can be deleted', deleted.status === 200);
  const afterDelete = await call('/auth-api/session', { token });
  ok(
    'the deleted account has no working session',
    afterDelete.payload?.ok === false && afterDelete.payload?.code === 'unauthenticated'
  );

  console.log('\nOAuth (Google/GitHub/Microsoft) was skipped: it needs provider credentials this checkout does not have.');
} finally {
  await new Promise((resolve) => server.close(resolve));
  cloud.close();
  await rm(directory, { recursive: true, force: true });
}

const failed = checks.filter((check) => !check.pass);
console.log(`\n${checks.length - failed.length}/${checks.length} account checks passed.`);
process.exitCode = failed.length === 0 ? 0 : 1;