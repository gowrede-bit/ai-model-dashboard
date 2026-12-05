import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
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
/** What each provider was told to use as its callback during the last exchange. */
const exchanges = [];

const fakeGitHub = {
  configured: true,
  redirectUri: 'http://127.0.0.1/auth-api/github/callback',
  redirectUriFor: (origin) => `${origin}/auth-api/github/callback`,
  signState: ({ origin }) => `gh-state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^gh-state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) =>
    `https://github.com/login/oauth/authorize?state=${encodeURIComponent(state)}`,
  exchangeCode: async (code, options = {}) => {
    exchanges.push({ provider: 'github', origin: options.origin });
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
  redirectUriFor: (origin) => `${origin}/auth-api/microsoft/callback`,
  signState: ({ origin }) => `ms-state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^ms-state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) =>
    `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?state=${encodeURIComponent(state)}`,
  exchangeCode: async (_code, options = {}) => {
    exchanges.push({ provider: 'microsoft', origin: options.origin });
    return {
      email: 'ada@outlook.com',
      name: 'Ada Reader',
      emailVerified: true,
      subject: 'ms-1'
    };
  }
};

const fakeGoogle = {
  configured: true,
  redirectUri: 'http://127.0.0.1/auth-api/google/callback',
  redirectUriFor: (origin) => `${origin}/auth-api/google/callback`,
  probeRedirectRegistration: async (origin) => ({
    registered: fakeGoogle.registered === false ? false : true,
    reason: fakeGoogle.registered === false ? 'redirect_uri_mismatch' : 'ok',
    redirectUri: `${origin}/auth-api/google/callback`
  }),
  signState: ({ origin }) => `state::${origin}`,
  verifyState: (state) => {
    const origin = String(state).replace(/^state::/, '');
    if (origin === String(state)) throw new Error('bad state');
    return { o: origin };
  },
  buildAuthorizeUrl: (state) => `https://accounts.google.com/o/oauth2/v2/auth?state=${encodeURIComponent(state)}`,
  exchangeCode: async (code, options = {}) => {
    exchanges.push({ provider: 'google', origin: options.origin });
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

  it('names the callback it will use, so a console can be told what to register', async () => {
    // An unregistered redirect URI is Google's `redirect_uri_mismatch` and
    // nothing else, so the dialog is told the exact address instead.
    const { status, body } = await get('/auth-api/google/start');
    expect(status).toBe(200);
    expect(body.redirectUri).toBe(`${origin()}/auth-api/google/callback`);
    expect(body.origin).toBe(origin());
    // The published address comes from the configured callback when the
    // server was started without SITE_ORIGIN.
    expect(body.canonicalOrigin).toBe('http://127.0.0.1');
    // And whether the provider will accept it at all.
    expect(body.registered).toBe(true);
  });

  it('reports an unregistered callback when the provider says so', async () => {
    // The dialog then refuses to send the reader to a provider that has
    // already said no, and names the address to register instead.
    fakeGoogle.registered = false;
    try {
      const { status, body } = await get('/auth-api/google/start');
      expect(status).toBe(200);
      expect(body.registered).toBe(false);
      expect(body.registeredReason).toBe('redirect_uri_mismatch');
    } finally {
      fakeGoogle.registered = true;
    }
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

  it('exchanges the code with the origin the flow started on', async () => {
    // The token exchange must use the same redirect URI as the consent
    // request, or the provider refuses the code even though it was granted.
    exchanges.length = 0;
    await fetch(
      `${base}/auth-api/google/callback?code=good-code&state=${encodeURIComponent(`state::${origin()}`)}`,
      { redirect: 'manual' }
    );
    expect(exchanges).toEqual([{ provider: 'google', origin: origin() }]);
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

/**
 * Billing, as the pricing page experiences it.
 *
 * The page used to discover an unconfigured deployment the hard way: a visitor pressed Subscribe,
 * the server answered 501, and the sentence they were shown named `RAZORPAY_KEY_ID` and
 * `RAZORPAY_KEY_SECRET`. Both halves of that are pinned here — the page is told in advance
 * (`billing.configured`), and the refusal it can still reach is written for the reader, not the
 * operator.
 */
describe('billing', () => {
  const KEYS = ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'];

  afterEach(() => {
    for (const name of KEYS) vi.stubEnv(name, '');
    vi.unstubAllEnvs();
  });

  it('tells the page checkout cannot work here, before any button is drawn', async () => {
    for (const name of KEYS) vi.stubEnv(name, '');
    const session = await signUp('billing-off@example.com');

    const { status, body } = await get('/auth-api/plans', {
      authorization: `Bearer ${session.token}`
    });

    expect(status).toBe(200);
    expect(body.billing).toEqual({ provider: 'razorpay', configured: false, currency: 'INR' });
    // The plans themselves are still published: the free plan is usable, and its price is a fact.
    expect(body.plans.map((p) => p.id)).toContain('free');
  });

  it('says checkout works the moment both keys are present', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000000000');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'test-secret');
    const session = await signUp('billing-on@example.com');

    const { body } = await get('/auth-api/plans', { authorization: `Bearer ${session.token}` });
    expect(body.billing.configured).toBe(true);
  });

  it('refuses a checkout in the visitor’s words, never the operator’s', async () => {
    for (const name of KEYS) vi.stubEnv(name, '');
    const session = await signUp('billing-refused@example.com');

    const { status, body } = await post(
      '/auth-api/subscription/checkout',
      { planId: 'pro', priceType: 'monthly' },
      { authorization: `Bearer ${session.token}` }
    );

    expect(status).toBe(501);
    expect(body.code).toBe('billing_not_configured');
    // No variable names, no file names, no instruction addressed to whoever deployed this.
    expect(body.message).not.toMatch(/RAZORPAY|process\.env|\.env|KEY_SECRET/);
    // And it says what is still true, so the page is not merely an apology.
    expect(body.message).toContain('free plan');
  });

  /**
   * The diagnostic behind the "Test payment connection" button.
   *
   * Razorpay is stubbed at the network edge only: every other request still goes to the real
   * test server, so the route wiring is exercised for real.
   */
  async function withRazorpayAnswer(answer, run) {
    const realFetch = globalThis.fetch;
    vi.stubGlobal('fetch', async (url, init) => {
      if (String(url).includes('api.razorpay.com')) return answer;
      return realFetch(url, init);
    });
    try {
      return await run();
    } finally {
      vi.unstubAllGlobals();
    }
  }

  it('reports a rejected key pair as rejected, and never echoes the secret', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
    const session = await signUp('billing-check-bad@example.com');

    const { body } = await withRazorpayAnswer(
      {
        ok: false,
        status: 401,
        text: async () => '{"error":{"code":"BAD_REQUEST_ERROR","description":"Authentication failed"}}'
      },
      () => get('/auth-api/billing/check', { authorization: `Bearer ${session.token}` })
    );

    expect(body.accepted).toBe(false);
    expect(body.configured).toBe(true);
    expect(body.status).toBe(401);
    expect(body.detail).toMatch(/rejected/i);
    expect(JSON.stringify(body)).not.toContain('super-secret-value');
  });

  it('reports an accepted key pair as accepted, with the last four characters only', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
    const session = await signUp('billing-check-good@example.com');

    const { body } = await withRazorpayAnswer(
      { ok: true, status: 200, json: async () => ({ entity: 'collection', count: 1 }) },
      () => get('/auth-api/billing/check', { authorization: `Bearer ${session.token}` })
    );

    expect(body.accepted).toBe(true);
    expect(body.status).toBe(200);
    expect(body.detail).toContain('mbMR');
    expect(JSON.stringify(body)).not.toContain('super-secret-value');
  });

  /**
   * The half that decides whether money buys anything.
   *
   * The browser hands back the three fields Razorpay's checkout returns; the server has to check
   * the signature against the key secret, look the order up to learn who it was for, and only then
   * activate Pro. None of that was covered before — the order creation was, and the activation was
   * assumed. A payment that succeeds at Razorpay and leaves the account on Free is the worst
   * failure this page can have, because it takes the customer's money and gives nothing back.
   */
  async function payFor(orderId, paymentId, secret, headers) {
    const signature = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
    return post(
      '/auth-api/billing/webhook',
      {
        razorpay_payment_id: paymentId,
        razorpay_order_id: orderId,
        razorpay_signature: signature
      },
      headers
    );
  }

  it('activates Pro once the payment signature checks out', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
    const session = await signUp('billing-activate@example.com');
    const auth = { authorization: `Bearer ${session.token}` };

    const me = await get('/auth-api/session', auth);
    const userId = me.body.user.id;
    const orderId = 'order_activation_1';
    const paymentId = 'pay_activation_1';

    const paid = await withRazorpayAnswer(
      {
        ok: true,
        status: 200,
        json: async () => ({
          id: orderId,
          notes: { userId, planId: 'pro', priceType: 'monthly' }
        })
      },
      () => payFor(orderId, paymentId, 'super-secret-value', auth)
    );

    expect(paid.status).toBe(200);
    expect(paid.body.ok).toBe(true);

    const sub = await get('/auth-api/subscription', auth);
    expect(sub.body.subscription?.plan_id).toBe('pro');
    expect(sub.body.subscription?.status).toBe('active');
  });

  it('refuses a payment whose signature was made with a different secret', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
    const session = await signUp('billing-forge@example.com');
    const auth = { authorization: `Bearer ${session.token}` };

    const me = await get('/auth-api/session', auth);
    const orderId = 'order_forged_1';
    const paymentId = 'pay_forged_1';

    // The right shape, signed by someone who does not have the key secret.
    const forged = await withRazorpayAnswer(
      {
        ok: true,
        status: 200,
        json: async () => ({
          id: orderId,
          notes: { userId: me.body.user.id, planId: 'pro', priceType: 'monthly' }
        })
      },
      () => payFor(orderId, paymentId, 'not-the-secret', auth)
    );

    expect(forged.status).toBe(400);
    expect(forged.body.code).toBe('invalid_signature');

    const sub = await get('/auth-api/subscription', auth);
    expect(sub.body.subscription?.plan_id ?? 'free').toBe('free');
  });

  /**
   * Razorpay's OWN delivery of the webhook.
   *
   * The browser's callback is one of two callers, and it is the one that was tested. The other
   * is Razorpay's server, and it arrives with **no session, no cookie and no Origin** — which
   * is the whole point: it is what confirms a payment after the reader's browser has gone.
   *
   * The route used to be session-gated, so every real delivery was answered **401**. The
   * customer's money was taken, their account stayed on Free, and nothing said so — because
   * the browser's own callback usually succeeds first, so the failure only showed up when the
   * browser did not come back.
   *
   * These checks pin the shape of a real delivery: Razorpay signs the **raw body** under the
   * webhook secret and sends it in `X-Razorpay-Signature`.
   */
  describe("Razorpay's own delivery", () => {
    const WEBHOOK_SECRET = 'webhook-signing-secret';

    /** A delivery exactly as Razorpay sends one: the event envelope, signed over the raw body. */
    async function deliver(body, { secret = WEBHOOK_SECRET, signature } = {}) {
      const raw = JSON.stringify(body);
      const header =
        signature !== undefined
          ? signature
          : createHmac('sha256', secret).update(raw).digest('hex');
      const response = await fetch(`${base}/auth-api/billing/webhook`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-razorpay-signature': header
        },
        body: raw
      });
      return { status: response.status, body: await response.json() };
    }

    /** The event envelope Razorpay sends for `payment.authorized`. */
    function paymentEvent(orderId, paymentId) {
      return {
        event: 'payment.authorized',
        payload: {
          payment: {
            entity: {
              id: paymentId,
              order_id: orderId,
              amount: 29900,
              currency: 'INR',
              status: 'authorized'
            }
          }
        }
      };
    }

    it('activates Pro, with no session and no Origin', async () => {
      vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
      vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
      vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', WEBHOOK_SECRET);

      const session = await signUp('webhook-delivery@example.com');
      const me = await get('/auth-api/session', { authorization: `Bearer ${session.token}` });
      const orderId = 'order_delivery_1';
      const paymentId = 'pay_delivery_1';

      const delivered = await withRazorpayAnswer(
        {
          ok: true,
          status: 200,
          json: async () => ({
            id: orderId,
            notes: { userId: me.body.user.id, planId: 'pro', priceType: 'monthly' }
          })
        },
        () => deliver(paymentEvent(orderId, paymentId))
      );

      expect(delivered.status).toBe(200);
      expect(delivered.body.ok).toBe(true);

      const sub = await get('/auth-api/subscription', {
        authorization: `Bearer ${session.token}`
      });
      expect(sub.body.subscription?.plan_id).toBe('pro');
      expect(sub.body.subscription?.status).toBe('active');
    });

    it('refuses a delivery signed with the wrong secret', async () => {
      vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
      vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
      vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', WEBHOOK_SECRET);

      const session = await signUp('webhook-forged@example.com');
      const me = await get('/auth-api/session', { authorization: `Bearer ${session.token}` });

      const forged = await withRazorpayAnswer(
        {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_forged_delivery',
            notes: { userId: me.body.user.id, planId: 'pro', priceType: 'monthly' }
          })
        },
        () => deliver(paymentEvent('order_forged_delivery', 'pay_forged_delivery'), { secret: 'not-the-secret' })
      );

      expect(forged.status).toBe(400);
      expect(forged.body.code).toBe('invalid_webhook_signature');

      const sub = await get('/auth-api/subscription', {
        authorization: `Bearer ${session.token}`
      });
      expect(sub.body.subscription?.plan_id ?? 'free').toBe('free');
    });

    it('refuses a delivery whose body was changed after it was signed', async () => {
      vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
      vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
      vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', WEBHOOK_SECRET);

      const session = await signUp('webhook-tampered@example.com');

      // Sign one body, send another: the classic "replay a valid signature" attempt.
      const signed = JSON.stringify(paymentEvent('order_signed_1', 'pay_signed_1'));
      const signature = createHmac('sha256', WEBHOOK_SECRET).update(signed).digest('hex');
      const tampered = JSON.stringify(paymentEvent('order_signed_1', 'pay_OTHER_1'));

      const response = await fetch(`${base}/auth-api/billing/webhook`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-razorpay-signature': signature },
        body: tampered
      });

      expect(response.status).toBe(400);
      expect((await response.json()).code).toBe('invalid_webhook_signature');

      const sub = await get('/auth-api/subscription', {
        authorization: `Bearer ${session.token}`
      });
      expect(sub.body.subscription?.plan_id ?? 'free').toBe('free');
    });

    it('refuses a delivery with no signature at all', async () => {
      vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_00000000mbMR');
      vi.stubEnv('RAZORPAY_KEY_SECRET', 'super-secret-value');
      vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', WEBHOOK_SECRET);

      const response = await fetch(`${base}/auth-api/billing/webhook`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(paymentEvent('order_unsigned_1', 'pay_unsigned_1'))
      });

      expect(response.status).toBe(400);
      expect((await response.json()).code).toBe('missing_signature');
    });
  });
});

/**
 * The watchlist cap.
 *
 * `pro_alerts` was an entitlement nothing read, while the plan advertised "priority email
 * alerts" — a promise with no implementation behind it. It now means what the page can actually
 * deliver: how many models an account may follow. Free gets three, Pro gets as many as it likes.
 */
describe('watchlist limits', () => {
  async function follow(session, modelId) {
    return post('/auth-api/alerts', { modelId }, { authorization: `Bearer ${session.token}` });
  }

  it('stops a free account at three models, and says why', async () => {
    const session = await signUp('watchlist-free@example.com');

    for (const modelId of ['model-a', 'model-b', 'model-c']) {
      expect((await follow(session, modelId)).status).toBe(200);
    }

    const fourth = await follow(session, 'model-d');
    expect(fourth.status).toBe(403);
    expect(fourth.body.code).toBe('alert_limit');
    expect(fourth.body.message).toContain('3 models');
  });

  it('lets a free account re-follow something it already follows', async () => {
    // The row is unique on (user, model, type), so pressing follow twice is not a fourth model —
    // refusing it would be a cap on clicks rather than on models.
    const session = await signUp('watchlist-repeat@example.com');
    for (const modelId of ['model-a', 'model-b', 'model-c']) await follow(session, modelId);

    expect((await follow(session, 'model-a')).status).toBe(200);
  });

  it('lifts the cap for Pro', async () => {
    const session = await signUp('watchlist-pro@example.com');
    const auth = { authorization: `Bearer ${session.token}` };
    const me = await get('/auth-api/session', auth);

    store.setUserSubscription({
      userId: me.body.user.id,
      planId: 'pro',
      status: 'active',
      periodStart: new Date().toISOString(),
      periodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    });

    for (const modelId of ['m1', 'm2', 'm3', 'm4', 'm5']) {
      expect((await follow(session, modelId)).status).toBe(200);
    }
  });
});
