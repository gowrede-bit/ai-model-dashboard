#!/usr/bin/env node
/**
 * The account export and the account deletion, through the real API.
 *
 * ## Why this is end to end
 *
 * The store's methods are tested on their own, and the routes are tested on their own, and
 * neither of those proves the thing the law and the person both care about: that a signed-in
 * person can get their data back, and can make it go away.
 *
 * So this signs up through the real HTTP surface, exports through it, and deletes through it.
 * A route that forgets the bearer token, or a delete that answers 200 without erasing
 * anything, would pass every unit test and fail here.
 *
 * ## What it checks
 *
 * 1. A new account can be created through the API.
 * 2. The export contains the account and nothing it should not.
 * 3. The delete is **refused** without the confirmation phrase.
 * 4. The delete succeeds with it, and the account is really gone — the same token stops
 *    working.
 *
 * Run:  node scripts/check-account-privacy.mjs [--url http://127.0.0.1:4173]
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 ? args[i + 1] : fallback;
};
const EXTERNAL = arg('url', null);

const failures = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// A throwaway account, on a throwaway database, against a throwaway server.
//
// The server is started here rather than pointed at, because the check needs the sign-in
// code and the code is only echoed when the mailer has no SMTP to send it through. Setting
// `SMTP_HOST` to an empty string keeps the server from reading the real configuration —
// `loadDotEnv` leaves a variable that is already set alone — so the code comes back in the
// response and the check never sends an email.
//
// `AUTH_DB` points at a temporary file, so no real account is created and no real account is
// deleted.
const HOME = await mkdtemp(join(tmpdir(), 'modelpulse-privacy-'));
const DB_PATH = join(HOME, 'accounts.db');
await mkdir(HOME, { recursive: true });
process.on('exit', () => rm(HOME, { recursive: true, force: true }).catch(() => {}));

const PORT = await new Promise((done) => {
  const probe = createServer();
  probe.listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => done(port));
  });
});

const server = spawn('node', ['server/index.mjs'], {
  cwd: ROOT,
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: String(PORT),
    AUTH_DB: DB_PATH,
    // No SMTP, so the sign-in code is echoed back instead of being emailed.
    SMTP_HOST: ''
  },
  stdio: ['ignore', 'pipe', 'pipe']
});
process.on('exit', () => server.kill('SIGKILL'));
await sleep(2500);

const BASE = EXTERNAL ?? `http://127.0.0.1:${PORT}`;

const EMAIL = `privacy-check-${Date.now().toString(36)}@example.invalid`;
const PASSWORD = 'a password long enough to be allowed';

async function post(path, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body ?? {})
  });
  return { status: response.status, json: await response.json().catch(() => ({})) };
}

async function get(path, token) {
  const headers = {};
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${BASE}${path}`, { headers });
  return { status: response.status, json: await response.json().catch(() => ({})) };
}

// ── 1. Sign up, through the real API ───────────────────────────────────────────────────
const requested = await post('/auth-api/code', { email: EMAIL, purpose: 'login' });
if (requested.status !== 200) {
  console.error(`Could not request a sign-in code: ${requested.status} ${JSON.stringify(requested.json)}`);
  process.exit(1);
}

// The code is echoed only on the server's own machine, and this check runs there.
const code = requested.json.devCode;
if (!code) {
  console.error('The server did not echo the sign-in code, so the check cannot sign up.');
  console.error('  It is echoed only for requests from the server\'s own machine.');
  process.exit(1);
}

const verified = await post('/auth-api/verify', { email: EMAIL, code });
const signupToken = verified.json.signupToken ?? verified.json.token;
if (!signupToken) {
  console.error(`Could not verify the code: ${JSON.stringify(verified.json)}`);
  process.exit(1);
}

const signedUp = await post('/auth-api/signup', {
  signupToken,
  password: PASSWORD,
  displayName: 'Privacy Check'
});
const token = signedUp.json.token;
if (!token) {
  console.error(`Could not create the account: ${JSON.stringify(signedUp.json)}`);
  process.exit(1);
}
console.log('✓ the account was created through the API');

// ── 2. The export ──────────────────────────────────────────────────────────────────────
const exported = await get('/auth-api/export', token);
if (exported.status !== 200 || !exported.json.export) {
  failures.push(`the export failed: ${exported.status} ${JSON.stringify(exported.json)}`);
} else {
  const data = exported.json.export;
  if (data.account.email !== EMAIL) {
    failures.push(`the export names the wrong account: ${data.account.email}`);
  } else {
    console.log('  ✓ the export names the account');
  }
  if (!data.exportedAt || !data.format) {
    failures.push('the export does not say when it was made or what format it is');
  } else {
    console.log('  ✓ the export says when it was made');
  }
  const serialised = JSON.stringify(data);
  if (serialised.includes('password_hash')) {
    failures.push('the export includes the password hash');
  } else {
    console.log('  ✓ the export does not include the password hash');
  }
  if (!Array.isArray(data.notIncluded) || data.notIncluded.length === 0) {
    failures.push('the export does not say what it left out');
  } else {
    console.log('  ✓ the export says what it left out');
  }
}

// ── 3. The delete is refused without the confirmation ──────────────────────────────────
const unconfirmed = await post('/auth-api/delete', {}, token);
if (unconfirmed.status === 200) {
  failures.push('the delete was accepted without the confirmation phrase');
} else {
  console.log(`  ✓ the delete is refused without the confirmation (${unconfirmed.status})`);
}

// ── 4. The delete works, and the account is really gone ─────────────────────────────────
const confirmed = await post('/auth-api/delete', { confirm: 'delete my account' }, token);
if (confirmed.status !== 200 || !confirmed.json.deleted) {
  failures.push(`the delete failed: ${confirmed.status} ${JSON.stringify(confirmed.json)}`);
} else {
  console.log('  ✓ the delete succeeded');
}

// The same token must stop working. A delete that answered 200 and left the account alone
// would pass everything above.
const after = await get('/auth-api/session', token);
if (after.json.user) {
  failures.push('the account is still there after the delete — the session still works');
} else {
  console.log('  ✓ the session no longer works — the account is really gone');
}

server.kill('SIGKILL');

if (failures.length > 0) {
  console.error('\naccount privacy failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nAn account can be exported and deleted, through the real API.');
}
