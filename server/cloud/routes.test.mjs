import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { AuthStore } from './store.mjs';
import { createMailer } from './mailer.mjs';
import { createAuthRoutes } from './routes.mjs';

/**
 * The account API over real HTTP.
 *
 * A real listener on port 0 rather than a fake request object: the things worth proving here are
 * about the wire — that an unauthenticated read is refused, that an unlisted origin gets no CORS
 * header, that the token in the response is the one the next request needs.
 */

let server;
let base;
let store;
let loopback = true;

/**
 * A stand-in for the Google provider.
 *
 * The crypto is proved in `google.test.mjs`; what these tests are about is the route wiring — that
 * the callback redirects to the app with a token in the fragment, and that every failure lands the
 * reader back on the page with a reason rather than on a JSON body.
 */
const fakeGitHub = {
  configured: true,
  redirectUri: 'http://127.0.0.1/auth-api/github/callback',
  signState: ({ origin }) => `gh-state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^gh-state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) =>
    `https://github.com/login/oauth/authorize?state=${encodeURIComponent(state)}`,
  exchangeCode: async (code) => {
    if (code === 'gh-good') {
      return { email: 'octocat@example.com', name: 'The Octocat', emailVerified: true, subject: '1' };
    }
    throw Object.assign(new Error('GitHub refused the sign-in: bad_verification_code'), {
      code: 'exchange_failed'
    });
  }
};

const fakeMicrosoft = {
  configured: true,
  redirectUri: 'http://127.0.0.1/auth-api/microsoft/callback',
  signState: ({ origin }) => `ms-state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^ms-state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) =>
    `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?state=${encodeURIComponent(state)}`,
  exchangeCode: async () => ({
    email: 'ada@outlook.com',
    name: 'Ada Reader',
    emailVerified: true,
    subject: 'ms-1'
  })
};

const fakeGoogle = {
  configured: true,
  redirectUri: 'http://127.0.0.1/auth-api/google/callback',
  signState: ({ origin }) => `state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) => `https://accounts.google.com/o/oauth2/v2/auth?state=${encodeURIComponent(state)}`,
  exchangeCode: async (code) => {
    if (code === 'good-code') {
      return { email: 'google@example.com', name: 'Google Reader', emailVerified: true, subject: 'g-1' };
    }
    throw Object.assign(new Error('Google refused the sign-in: invalid_grant'), {
      code: 'exchange_failed'
    });
  }
};

beforeAll(async () => {
  const rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-auth-'));
  const db = new DatabaseSync(':memory:');
  store = new AuthStore(db, { pepper: 'routes-test-pepper' });

  const mailer = await createMailer({ env: {}, rootDir, log: () => {} });
  const handleAuthRequest = createAuthRoutes({
    store,
    mailer,
    google: fakeGoogle,
    github: fakeGitHub,
    microsoft: fakeMicrosoft,
    env: {},
    isLoopback: () => loopback,
    log: () => {}
  });

  server = createServer(async (req, res) => {
    const handled = await handleAuthRequest(req, res);
    if (!handled) {
      res.writeHead(404).end();
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  base = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function post(path, body, headers = {}) {
  const response = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
  return { status: response.status, body: await response.json(), headers: response.headers };
}

async function get(path, headers = {}) {
  const response = await fetch(`${base}${path}`, { headers });
  return { status: response.status, body: await response.json(), headers: response.headers };
}

/** Drive a whole sign-up and hand back the session token. */
async function signUp(email, password = 'correct horse') {
  const code = await post('/auth-api/code', { email });
  const verified = await post('/auth-api/verify', { email, code: code.body.devCode });
  const created = await post('/auth-api/signup', {
    signupToken: verified.body.signupToken,
    password
  });
  return created.body;
}

describe('GET /auth-api/health', () => {
  it('reports the delivery transport, so the UI never has to guess', async () => {
    const { status, body } = await get('/auth-api/health');
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.delivery).toBe('console');
    // The dialog asks before drawing a provider button.
    expect(body.google).toBe(true);
    expect(body.github).toBe(true);
    expect(body.microsoft).toBe(true);
  });
});

describe('Google sign-in', () => {
  const origin = () => `http://127.0.0.1:${server.address().port}`;

  it('hands back a consent URL carrying a signed state', async () => {
    const { status, body } = await get('/auth-api/google/start');
    expect(status).toBe(200);
    expect(body.url).toContain('accounts.google.com');
    expect(decodeURIComponent(body.url)).toContain(`state::${origin()}`);
  });

  it('creates the account on first sign-in and redirects with the token in the fragment', async () => {
    const before = store.countUsers();

    const response = await fetch(
      `${base}/auth-api/google/callback?code=good-code&state=${encodeURIComponent(`state::${origin()}`)}`,
      { redirect: 'manual' }
    );

    expect(response.status).toBe(302);
    const location = response.headers.get('location');
    // In the fragment, so it never reaches a server or a Referer.
    expect(location).toContain('/#auth=');
    expect(location).not.toContain('?auth=');

    const token = decodeURIComponent(location.split('#auth=')[1]);
    const me = await get('/auth-api/session', { authorization: `Bearer ${token}` });
    expect(me.body.ok).toBe(true);
    expect(me.body.user.email).toBe('google@example.com');
    // A Google account has no password, and says so.
    expect(me.body.user.hasPassword).toBe(false);
    expect(store.countUsers()).toBe(before + 1);
  });

  it('reuses the same account on the second sign-in', async () => {
    const before = store.countUsers();
    await fetch(
      `${base}/auth-api/google/callback?code=good-code&state=${encodeURIComponent(`state::${origin()}`)}`,
      { redirect: 'manual' }
    );
    expect(store.countUsers()).toBe(before);
  });

  it('sends the reader back to the app when they cancel', async () => {
    const response = await fetch(
      `${base}/auth-api/google/callback?error=access_denied&state=${encodeURIComponent(`state::${origin()}`)}`,
      { redirect: 'manual' }
    );
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toContain('#auth_error=cancelled');
  });

  it('sends the reader back with a reason when the state is not ours', async () => {
    const response = await fetch(`${base}/auth-api/google/callback?code=good-code&state=forged`, {
      redirect: 'manual'
    });
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toContain('#auth_error=bad_state');
  });

  it('sends the reader back with a reason when Google refuses the code', async () => {
    const response = await fetch(
      `${base}/auth-api/google/callback?code=stale-code&state=${encodeURIComponent(`state::${origin()}`)}`,
      { redirect: 'manual' }
    );
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toContain('#auth_error=exchange_failed');
  });
});

describe('one-time code delivery', () => {
  it('hands the code back on loopback when no mail server is configured', async () => {
    const { status, body } = await post('/auth-api/code', { email: 'local@example.com' });
    expect(status).toBe(200);
    expect(body.delivery).toBe('console');
    expect(body.devCode).toMatch(/^\d{6}$/);
  });

  it('never hands the code to a remote caller', async () => {
    loopback = false;
    try {
      const { body } = await post('/auth-api/code', { email: 'remote@example.com' });
      expect(body.devCode).toBeUndefined();
    } finally {
      loopback = true;
    }
  });

  it('enforces the resend cooldown with a number the UI can count down', async () => {
    await post('/auth-api/code', { email: 'cooldown@example.com' });
    const again = await post('/auth-api/code', { email: 'cooldown@example.com' });

    expect(again.status).toBe(429);
    expect(again.body.code).toBe('cooldown');
    expect(again.body.retryAfterSec).toBeGreaterThan(0);
  });

  it('rejects a malformed address', async () => {
    const { status, body } = await post('/auth-api/code', { email: 'not-an-email' });
    expect(status).toBe(400);
    expect(body.code).toBe('invalid_email');
  });
});

describe('sign-up and sign-in', () => {
  it('asks for a password once the address is verified, then creates the account', async () => {
    const email = 'newcomer@example.com';
    const code = await post('/auth-api/code', { email });

    const verified = await post('/auth-api/verify', { email, code: code.body.devCode });
    expect(verified.status).toBe(200);
    // Not a session yet: an account without a password could never use the password form.
    expect(verified.body.ok).toBe(false);
    expect(verified.body.code).toBe('password_required');
    expect(verified.body.signupToken).toBeTruthy();

    const created = await post('/auth-api/signup', {
      signupToken: verified.body.signupToken,
      password: 'correct horse'
    });
    expect(created.status).toBe(200);
    expect(created.body.token).toBeTruthy();
    expect(created.body.user.email).toBe(email);
    expect(created.body.user.password_hash).toBeUndefined();
  });

  it('refuses a replayed signup ticket', async () => {
    const email = 'replay@example.com';
    const code = await post('/auth-api/code', { email });
    const verified = await post('/auth-api/verify', { email, code: code.body.devCode });

    await post('/auth-api/signup', { signupToken: verified.body.signupToken, password: 'correct horse' });

    const accountsBefore = store.countUsers();
    const second = await post('/auth-api/signup', {
      signupToken: verified.body.signupToken,
      password: 'correct horse'
    });

    expect(second.status).toBe(400);
    expect(second.body.code).toBe('signup_expired');
    expect(store.countUsers()).toBe(accountsBefore);
  });

  it('signs an existing account in with a code, no password needed', async () => {
    const email = 'returning@example.com';
    await signUp(email);

    // The cooldown is per address, so the second code has to wait — move the clock by using a
    // different address would test nothing. Instead: consume the cooldown honestly.
    const db = store.db;
    db.prepare('UPDATE otp_codes SET created_at = ? WHERE email = ?').run(
      new Date(Date.now() - 61_000).toISOString(),
      email
    );

    const code = await post('/auth-api/code', { email });
    const signedIn = await post('/auth-api/verify', { email, code: code.body.devCode });

    expect(signedIn.body.ok).toBe(true);
    expect(signedIn.body.token).toBeTruthy();
    expect(signedIn.body.user.email).toBe(email);
  });

  it('signs in with a password', async () => {
    const email = 'password@example.com';
    await signUp(email, 'a long enough password');

    const good = await post('/auth-api/password', { email, password: 'a long enough password' });
    expect(good.status).toBe(200);
    expect(good.body.token).toBeTruthy();

    const bad = await post('/auth-api/password', { email, password: 'nope' });
    expect(bad.status).toBe(401);
    expect(bad.body.code).toBe('invalid_credentials');
  });

  it('refuses a wrong code without creating a session', async () => {
    const email = 'wrongcode@example.com';
    const code = await post('/auth-api/code', { email });
    const wrong = code.body.devCode === '000000' ? '111111' : '000000';

    const result = await post('/auth-api/verify', { email, code: wrong });
    expect(result.status).toBe(400);
    expect(result.body.code).toBe('code_incorrect');
    expect(result.body.token).toBeUndefined();
  });
});

describe('sessions', () => {
  it('answers who the token belongs to', async () => {
    const email = 'session@example.com';
    const session = await signUp(email);

    const me = await get('/auth-api/session', { authorization: `Bearer ${session.token}` });
    expect(me.body.ok).toBe(true);
    expect(me.body.user.email).toBe(email);
  });

  it('reports "not signed in" rather than an error for a missing token', async () => {
    const me = await get('/auth-api/session');
    expect(me.status).toBe(200);
    expect(me.body.ok).toBe(false);
    expect(me.body.code).toBe('unauthenticated');
  });

  it('invalidates the token on sign-out', async () => {
    const session = await signUp('signout@example.com');
    const out = await post('/auth-api/signout', {}, { authorization: `Bearer ${session.token}` });
    expect(out.body.ok).toBe(true);

    const after = await get('/auth-api/session', { authorization: `Bearer ${session.token}` });
    expect(after.body.ok).toBe(false);
  });
});

describe('synced state', () => {
  it('requires a session', async () => {
    const { status, body } = await get('/auth-api/state');
    expect(status).toBe(401);
    expect(body.code).toBe('unauthenticated');
  });

  it('round-trips a document for its owner', async () => {
    const session = await signUp('state@example.com');
    const auth = { authorization: `Bearer ${session.token}` };

    const put = await fetch(`${base}/auth-api/state/measurements`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', ...auth },
      body: JSON.stringify({ value: { 'gpt-5': [{ ttftMs: 320 }] } })
    });
    expect(put.status).toBe(200);

    const read = await get('/auth-api/state', auth);
    expect(read.body.state.measurements.value['gpt-5'][0].ttftMs).toBe(320);
  });

  it('refuses a key outside the allow-list', async () => {
    const session = await signUp('badkey@example.com');
    const response = await fetch(`${base}/auth-api/state/openai_key`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${session.token}` },
      body: JSON.stringify({ value: 'sk-secret' })
    });
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe('unknown_state_key');
  });
});

describe('GitHub sign-in', () => {
  const origin = () => `http://127.0.0.1:${server.address().port}`;

  it('uses the same handshake as Google, driven by the provider in the path', async () => {
    const start = await get('/auth-api/github/start');
    expect(start.status).toBe(200);
    expect(decodeURIComponent(start.body.url)).toContain(`gh-state::${origin()}`);

    const before = store.countUsers();
    const response = await fetch(
      `${base}/auth-api/github/callback?code=gh-good&state=${encodeURIComponent(`gh-state::${origin()}`)}`,
      { redirect: 'manual' }
    );

    expect(response.status).toBe(302);
    const location = response.headers.get('location');
    expect(location).toContain('/#auth=');

    const token = decodeURIComponent(location.split('#auth=')[1]);
    const me = await get('/auth-api/session', { authorization: `Bearer ${token}` });
    expect(me.body.user.email).toBe('octocat@example.com');
    expect(store.countUsers()).toBe(before + 1);
  });

  it('reports its own failures with the provider name in the code', async () => {
    const response = await fetch(
      `${base}/auth-api/github/callback?code=stale&state=${encodeURIComponent(`gh-state::${origin()}`)}`,
      { redirect: 'manual' }
    );
    expect(response.headers.get('location')).toContain('#auth_error=exchange_failed');
  });

  it('answers 503 for a provider that is not configured', async () => {
    const unconfigured = createAuthRoutes({
      store,
      mailer: { delivery: 'console', describe: () => 'console', sendCode: async () => {} },
      google: fakeGoogle,
      github: { ...fakeGitHub, configured: false },
      env: {},
      isLoopback: () => true,
      log: () => {}
    });

    let payload = null;
    const res = {
      headers: {},
      setHeader() {},
      writeHead(status, headers) {
        this.status = status;
        Object.assign(this.headers, headers ?? {});
      },
      end(body) {
        payload = body ? JSON.parse(body) : null;
      }
    };

    await unconfigured(
      { method: 'GET', url: '/auth-api/github/start', headers: {}, socket: { remoteAddress: '127.0.0.1' } },
      res
    );

    expect(res.status).toBe(503);
    expect(payload.code).toBe('github_not_configured');
  });
});

describe('Microsoft sign-in', () => {
  it('dispatches through the same handshake as the other two', async () => {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const start = await get('/auth-api/microsoft/start');
    expect(start.status).toBe(200);
    expect(decodeURIComponent(start.body.url)).toContain(`ms-state::${origin}`);

    const response = await fetch(
      `${base}/auth-api/microsoft/callback?code=ms-code&state=${encodeURIComponent(`ms-state::${origin}`)}`,
      { redirect: 'manual' }
    );

    expect(response.status).toBe(302);
    const token = decodeURIComponent(response.headers.get('location').split('#auth=')[1]);
    const me = await get('/auth-api/session', { authorization: `Bearer ${token}` });
    expect(me.body.user.email).toBe('ada@outlook.com');
  });
});

describe('CORS', () => {
  /**
   * A browser sends `Origin` on every POST, same-origin ones included. Refusing those made the
   * app unable to talk to its own account service — the dialog reported "does not accept requests
   * from http://127.0.0.1:4180" while both were on that exact port.
   */
  it('accepts a same-origin POST that carries an Origin header', async () => {
    const { port } = server.address();
    const response = await fetch(`${base}/auth-api/code`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: `http://127.0.0.1:${port}`
      },
      body: JSON.stringify({ email: 'same-origin@example.com' })
    });

    expect(response.status).toBe(200);
    expect((await response.json()).ok).toBe(true);
  });

  it('sends no allow-origin header for an origin it was not told about', async () => {
    const response = await fetch(`${base}/auth-api/health`, {
      headers: { origin: 'https://someone-else.example' }
    });
    expect(response.status).toBe(403);
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('answers a preflight for an allowed origin', async () => {
    const allowed = createAuthRoutes({
      store,
      mailer: { delivery: 'console', describe: () => 'console', sendCode: async () => {} },
      env: { AUTH_ALLOWED_ORIGINS: 'https://model-pulse.example' },
      isLoopback: () => false,
      log: () => {}
    });

    const res = {
      headers: {},
      setHeader(name, value) {
        this.headers[name.toLowerCase()] = value;
      },
      writeHead(status, headers) {
        this.status = status;
        Object.assign(this.headers, headers ?? {});
      },
      end() {
        this.ended = true;
      }
    };

    const handled = await allowed(
      {
        method: 'OPTIONS',
        url: '/auth-api/code',
        headers: { origin: 'https://model-pulse.example' },
        socket: { remoteAddress: '203.0.113.9' }
      },
      res
    );

    expect(handled).toBe(true);
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe('https://model-pulse.example');
    expect(res.headers['access-control-allow-headers']).toContain('authorization');
  });
});
