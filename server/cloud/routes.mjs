/**
 * The account HTTP surface.
 *
 * Mounted under `/auth-api/*` rather than `/api/*` on purpose. `/api/*` is the *machine* service:
 * it holds the key vault and spends API credit, and `hostIsLocal` refuses it on any hostname but
 * loopback. Accounts have the opposite requirement — they must work from whatever domain the site
 * is published on — so they get their own prefix, their own origin policy, and no shared guard to
 * quietly loosen.
 *
 *   POST   /auth-api/code            ask for a one-time code
 *   POST   /auth-api/verify          exchange a code for a session (or a signup ticket)
 *   POST   /auth-api/signup          finish a verified signup with a password
 *   POST   /auth-api/password        password sign-in
 *   POST   /auth-api/reset           ask for a password-reset code
 *   POST   /auth-api/reset/confirm   set a new password with that code
 *   GET    /auth-api/session         who is this token
 *   POST   /auth-api/signout         drop the session
 *   PATCH  /auth-api/profile         set a display name
 *   GET    /auth-api/state           every synced document for the caller
 *   PUT    /auth-api/state/:key      replace one document
 *
 * Everything except `code`, `verify`, `signup`, `password`, `reset*`, `health` and `session`
 * requires `Authorization: Bearer <token>`.
 */
import { AuthError, toUser } from './store.mjs';

const SERVICE_NAME = 'modelpulse-accounts';
const SERVICE_VERSION = 1;

const MAX_BODY_BYTES = 256 * 1024;

/** Endpoints that must be reachable without a session. */
const PUBLIC_ROUTES = new Set([
  'GET /auth-api/health',
  'POST /auth-api/code',
  'POST /auth-api/verify',
  'POST /auth-api/signup',
  'POST /auth-api/password',
  'POST /auth-api/reset',
  'POST /auth-api/reset/confirm',
  'GET /auth-api/session'
]);

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    // The response can carry a session token; keep it out of any intermediary.
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
    ...extraHeaders
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new AuthError('body_too_large', 'Request body too large.', 413);
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8');
  if (text.trim() === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new AuthError('bad_json', 'Malformed request body.', 400);
  }
}

function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : '';
}

/** Comma-separated allow-list. Empty means "same origin only", which needs no CORS at all. */
function parseOrigins(value) {
  return String(value ?? '')
    .split(',')
    .map((entry) => entry.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

/**
 * Sliding-window counter, in memory.
 *
 * In memory because the thing it defends against is a burst, and a restart clearing the window is
 * acceptable; persisting every attempt would write to disk on the path an attacker controls. The
 * per-address limit lives in the database instead, because that one must survive a restart — it is
 * what stops someone walking an address book over hours.
 */
function createRateLimiter({ limit, windowMs, now = () => Date.now() }) {
  const hits = new Map();

  return {
    check(key) {
      const at = now();
      const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(at);
      hits.set(key, recent);
      return true;
    },
    reset() {
      hits.clear();
    }
  };
}

function clientIp(req) {
  // `x-forwarded-for` is only trustworthy behind a proxy we configured; taking the first hop is
  // still better than lumping every visitor behind a tunnel into one bucket.
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim() !== '') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

/**
 * @param {{
 *   store: import('./store.mjs').AuthStore,
 *   mailer: Awaited<ReturnType<typeof import('./mailer.mjs').createMailer>>,
 *   env: Record<string,string|undefined>,
 *   isLoopback: (req: import('node:http').IncomingMessage) => boolean,
 *   log?: (...args: any[]) => void
 * }} options
 */
export function createAuthRoutes({ store, mailer, env, isLoopback, log = console.log }) {
  const allowedOrigins = parseOrigins(env.AUTH_ALLOWED_ORIGINS);
  const codeLimitPerIp = createRateLimiter({ limit: 40, windowMs: 60 * 60 * 1000 });

  /**
   * `auto` (default) hands the code back to a **loopback** caller only, so the machine running the
   * server can complete a sign-in without any mail configuration. Off-machine requests never see
   * it, whatever the setting, unless `AUTH_DEV_ECHO=1` was set deliberately on a private network.
   */
  const devEchoMode = String(env.AUTH_DEV_ECHO ?? 'auto').trim().toLowerCase();

  function shouldEchoCode(req) {
    if (devEchoMode === '0' || devEchoMode === 'false') return false;
    if (devEchoMode === '1' || devEchoMode === 'true') return true;
    return mailer.delivery === 'console' && isLoopback(req);
  }

  /**
   * Echo headers only for an origin we were told about, and always allow the app's own origin.
   *
   * The same-origin check is not an optimisation — it is required. A browser sends `Origin` on
   * every `POST`, including a same-origin one, so a guard that only consulted the allow-list
   * refused the app talking to the service on its own port with "does not accept requests from
   * http://127.0.0.1:4180". Comparing the origin's host against the `Host` the request was
   * addressed to is what makes same-origin work with an empty allow-list, and it is safe under a
   * proxy because the proxy forwards the external `Host`.
   */
  function applyCors(req, res) {
    const origin = req.headers.origin;
    if (typeof origin !== 'string' || origin === '') return { ok: true, origin: null };

    const normalized = origin.replace(/\/$/, '');

    try {
      const requestHost = typeof req.headers.host === 'string' ? req.headers.host : '';
      if (requestHost !== '' && new URL(normalized).host === requestHost) {
        // Same origin: the browser needs no permission, and sending `Access-Control-Allow-Origin`
        // for it would be noise.
        return { ok: true, origin: null };
      }
    } catch {
      return { ok: false, origin: normalized };
    }

    if (!allowedOrigins.includes(normalized)) return { ok: false, origin: normalized };

    res.setHeader('access-control-allow-origin', normalized);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('access-control-allow-headers', 'authorization, content-type');
    res.setHeader('access-control-max-age', '600');
    return { ok: true, origin: normalized };
  }

  function issueSession(user, req) {
    const { token, expiresAt } = store.createSession(user.id, {
      userAgent: req.headers['user-agent']
    });
    store.touchLogin(user.id);
    return { token, expiresAt, user: toUser(store.findUserById(user.id)) };
  }

  return async function handleAuthRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    if (!path.startsWith('/auth-api/')) return false;

    const cors = applyCors(req, res);

    // Preflight: answer before touching anything else.
    if (req.method === 'OPTIONS') {
      if (!cors.ok) {
        res.writeHead(403, { 'cache-control': 'no-store' });
        res.end();
        return true;
      }
      res.writeHead(204, { 'cache-control': 'no-store' });
      res.end();
      return true;
    }

    if (!cors.ok) {
      sendJson(res, 403, {
        ok: false,
        code: 'origin_not_allowed',
        message: `This account service does not accept requests from ${cors.origin}.`
      });
      return true;
    }

    const route = `${req.method} ${path}`;
    const token = bearerToken(req);
    const resolved = token ? store.resolveSession(token) : null;

    if (!PUBLIC_ROUTES.has(route) && !resolved) {
      sendJson(res, 401, {
        ok: false,
        code: 'unauthenticated',
        message: 'Sign in to continue.'
      });
      return true;
    }

    try {
      // ── health ──────────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/health') {
        sendJson(res, 200, {
          ok: true,
          service: SERVICE_NAME,
          version: SERVICE_VERSION,
          delivery: mailer.delivery,
          deliveryDetail: mailer.describe(),
          accounts: store.countUsers()
        });
        return true;
      }

      // ── ask for a code ──────────────────────────────────────────────────────
      if (route === 'POST /auth-api/code') {
        const body = await readJsonBody(req);

        if (!codeLimitPerIp.check(clientIp(req))) {
          sendJson(res, 429, {
            ok: false,
            code: 'rate_limited',
            message: 'Too many codes requested from this connection. Try again later.'
          });
          return true;
        }

        const purpose = body?.purpose === 'reset' ? 'reset' : 'login';
        const issued = store.issueCode(body?.email, { purpose });
        await mailer.sendCode({
          email: issued.email,
          code: issued.code,
          purpose,
          minutes: 10
        });

        const echo = shouldEchoCode(req);
        sendJson(res, 200, {
          ok: true,
          delivery: mailer.delivery,
          expiresInSec: 600,
          resendAfterSec: 60,
          // Only ever present on the server's own machine (or when explicitly enabled). The UI
          // labels it; nothing else may treat it as a real delivery.
          ...(echo ? { devCode: issued.code } : {})
        });
        return true;
      }

      // ── verify a code ───────────────────────────────────────────────────────
      if (route === 'POST /auth-api/verify') {
        const body = await readJsonBody(req);
        const email = body?.email;
        const purpose = body?.purpose === 'reset' ? 'reset' : 'login';

        store.verifyCode(email, body?.code, { purpose });

        const user = store.findUserByEmail(email);

        if (!user) {
          // Verified, but nobody here yet. A ticket rather than a session, because the account
          // cannot exist without a password — see `assertPassword`.
          const ticket = store.issueSignupTicket(email);
          sendJson(res, 200, {
            ok: false,
            code: 'password_required',
            message: 'That address is verified. Choose a password to finish creating the account.',
            signupToken: ticket.token,
            email: String(email).trim().toLowerCase()
          });
          return true;
        }

        const session = issueSession(user, req);
        sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── finish signup ───────────────────────────────────────────────────────
      if (route === 'POST /auth-api/signup') {
        const body = await readJsonBody(req);
        const ticket = store.redeemSignupTicket(body?.signupToken);

        // Redeem before creating: a replayed ticket must not reach `createUser` twice.
        store.deleteSignupTicket(body?.signupToken);

        const created = store.createUser({
          email: ticket.email,
          password: body?.password,
          displayName: body?.displayName
        });
        const session = issueSession(created, req);
        sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── password sign-in ────────────────────────────────────────────────────
      if (route === 'POST /auth-api/password') {
        const body = await readJsonBody(req);
        const user = store.verifyPassword(body?.email, body?.password);
        const session = issueSession(user, req);
        sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── password reset ──────────────────────────────────────────────────────
      if (route === 'POST /auth-api/reset') {
        const body = await readJsonBody(req);
        if (!codeLimitPerIp.check(clientIp(req))) {
          sendJson(res, 429, {
            ok: false,
            code: 'rate_limited',
            message: 'Too many requests from this connection. Try again later.'
          });
          return true;
        }

        // Always the same answer, whether or not the address exists: the reset flow must not be
        // usable to enumerate accounts. A code is only mailed when there is an account to reset.
        const user = store.findUserByEmail(body?.email);
        if (user) {
          const issued = store.issueCode(body.email, { purpose: 'reset' });
          await mailer.sendCode({ email: issued.email, code: issued.code, purpose: 'reset', minutes: 10 });
          if (shouldEchoCode(req)) {
            sendJson(res, 200, { ok: true, delivery: mailer.delivery, devCode: issued.code });
            return true;
          }
        }
        sendJson(res, 200, { ok: true, delivery: mailer.delivery });
        return true;
      }

      if (route === 'POST /auth-api/reset/confirm') {
        const body = await readJsonBody(req);
        store.verifyCode(body?.email, body?.code, { purpose: 'reset' });

        const user = store.findUserByEmail(body?.email);
        if (!user) {
          sendJson(res, 404, {
            ok: false,
            code: 'no_account',
            message: 'No account exists for that address.'
          });
          return true;
        }

        store.setPassword(user.id, body?.password);
        const session = issueSession(user, req);
        sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── session ─────────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/session') {
        if (!resolved) {
          sendJson(res, 200, { ok: false, code: 'unauthenticated', message: 'Not signed in.' });
          return true;
        }
        sendJson(res, 200, { ok: true, user: toUser(resolved.user) });
        return true;
      }

      if (route === 'POST /auth-api/signout') {
        store.deleteSession(token);
        sendJson(res, 200, { ok: true });
        return true;
      }

      if (route === 'PATCH /auth-api/profile') {
        const body = await readJsonBody(req);
        const updated = store.setDisplayName(resolved.user.id, body?.displayName);
        sendJson(res, 200, { ok: true, user: toUser(updated) });
        return true;
      }

      // ── synced state ────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/state') {
        sendJson(res, 200, { ok: true, state: store.getAllState(resolved.user.id) });
        return true;
      }

      if (req.method === 'PUT' && path.startsWith('/auth-api/state/')) {
        const key = decodeURIComponent(path.slice('/auth-api/state/'.length));
        const body = await readJsonBody(req);
        const saved = store.putState(resolved.user.id, key, body?.value);
        sendJson(res, 200, { ok: true, key, updatedAt: saved.updatedAt });
        return true;
      }

      sendJson(res, 404, { ok: false, code: 'unknown_endpoint', message: `Unknown endpoint: ${path}` });
      return true;
    } catch (err) {
      if (err instanceof AuthError) {
        const payload = { ok: false, code: err.code, message: err.message };
        if (err.retryAfterSec) payload.retryAfterSec = err.retryAfterSec;
        if (err.attemptsLeft !== undefined) payload.attemptsLeft = err.attemptsLeft;
        sendJson(res, err.status, payload);
        return true;
      }

      // Never echo an unexpected error to the client: it can contain SQL or a filesystem path.
      log('[modelpulse] account request failed:', err?.message ?? err);
      sendJson(res, 500, {
        ok: false,
        code: 'server_error',
        message: 'The account service hit an unexpected error. Try again.'
      });
      return true;
    }
  };
}
