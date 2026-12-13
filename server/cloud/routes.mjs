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
 *   GET    /auth-api/google/start    → the consent URL to navigate to
 *   GET    /auth-api/google/callback the round trip back; redirects with the session in the fragment
 *   GET    /auth-api/github/start    same, for GitHub
 *   GET    /auth-api/github/callback
 *   GET    /auth-api/state           every synced document for the caller
 *   PUT    /auth-api/state/:key      replace one document
 *   GET    /auth-api/alerts          list current alert subscriptions
 *   POST   /auth-api/alerts          subscribe to alerts for a model (or all)
 *   DELETE /auth-api/alerts          unsubscribe from alerts
 *
 * Everything except `code`, `verify`, `signup`, `password`, `reset*`, `health` and `session`
 * requires `Authorization: Bearer <token>`.
 */
import { AuthError, toUser } from './store.mjs';
import {
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  razorpayConfigured,
  razorpayKeys
} from './razorpay.mjs';
import { envFileDiffers } from '../env.mjs';
import { sendJson } from '../httpUtils.mjs';
import { STACK_LIMITS } from '../../shared/stack.mjs';

const SERVICE_NAME = 'modelpulse-accounts';
const SERVICE_VERSION = 1;

const MAX_BODY_BYTES = 256 * 1024;

/** Only used for human-readable errors; the wire contract is the provider name in the path. */
const PROVIDER_LABELS = { google: 'Google', github: 'GitHub', microsoft: 'Microsoft' };

/**
 * How many models a free account may follow.
 *
 * Pro lifts this through the `pro_alerts` entitlement. Three is enough to be useful (the models
 * you actually ship on) and small enough that a working developer notices the ceiling.
 */
const FREE_WATCHLIST_LIMIT = 3;

/** Endpoints that must be reachable without a session. */
const PUBLIC_ROUTES = new Set([
  'GET /auth-api/health',
  'POST /auth-api/code',
  'POST /auth-api/verify',
  'POST /auth-api/signup',
  'POST /auth-api/password',
  'POST /auth-api/reset',
  'POST /auth-api/reset/confirm',
  'GET /auth-api/session',
  // Pricing is public. A visitor must be able to read the price before being asked to create
  // an account — and this route returns plan metadata plus whether checkout is configured,
  // never anything about a user.
  'GET /auth-api/plans',
  // The payment webhook. Razorpay's own delivery carries NO session, NO cookie and NO
  // Origin — it is a server-to-server POST — so a session gate rejects every real delivery
  // with a 401, and the customer's money is taken while their account stays on Free.
  //
  // It is public because it authenticates ITSELF: the route verifies Razorpay's
  // `X-Razorpay-Signature` over the raw body under the webhook secret, and an unsigned or
  // wrongly-signed delivery is refused. The browser's own post-payment callback uses the
  // same route and the same proof — the checkout handler's signature over
  // `order_id|payment_id` — so both callers are checked by a cryptographic signature rather
  // than by a session.
  'POST /auth-api/billing/webhook'
  // `/auth-api/<provider>/{start,callback}` is matched separately — see `OAUTH_PATH`.
]);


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
export function createAuthRoutes({ store, mailer, google, github, microsoft, env, isLoopback, rootDir = null, stacks = null, log = console.log }) {
  const allowedOrigins = parseOrigins(env.AUTH_ALLOWED_ORIGINS);
  const codeLimitPerIp = createRateLimiter({ limit: 40, windowMs: 60 * 60 * 1000 });

  /**
   * The OAuth providers, by name.
   *
   * One map rather than a block of `if`s per provider: `/auth-api/<name>/{start,callback}` is the
   * same handshake every time, and the only thing that differs is which module answers. Adding a
   * third provider is one entry here.
   */
  const providers = { google, github, microsoft };

  /** `/auth-api/google/start`, `/auth-api/github/callback`, … */
  const OAUTH_PATH = /^\/auth-api\/(google|github|microsoft)\/(start|callback)$/;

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

  /** The origin of a URL, or an empty string when it is not a URL. */
  function originOf(value) {
    try {
      return new URL(String(value ?? '')).origin;
    } catch {
      return '';
    }
  }

  /**
   * The origin the browser should be sent back to after the Google round trip.
   *
   * Only two answers are acceptable, and both are checked: this service's own origin, or one the
   * operator listed in `AUTH_ALLOWED_ORIGINS`. A redirect target taken straight from the request
   * would be an open redirect — a link that looks like ours and lands anywhere.
   */
  function resolveAppOrigin(req, stateOrigin) {
    const host = typeof req.headers.host === 'string' ? req.headers.host : '';
    const proto = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim() || 'http';
    const selfOrigin = host === '' ? '' : `${proto}://${host}`;

    for (const candidate of [stateOrigin, selfOrigin]) {
      if (!candidate) continue;
      try {
        const parsed = new URL(candidate);
        const origin = `${parsed.protocol}//${parsed.host}`;
        if (origin === selfOrigin || allowedOrigins.includes(origin)) return origin;
      } catch {
        // Not a URL; try the next candidate.
      }
    }
    return selfOrigin;
  }

  function redirectToApp(res, origin, errorCode) {
    res.writeHead(302, {
      location: `${origin}/#auth_error=${encodeURIComponent(errorCode)}`,
      'cache-control': 'no-store'
    });
    res.end();
    return true;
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
      await sendJson(res, 403, {
        ok: false,
        code: 'origin_not_allowed',
        message: `This account service does not accept requests from ${cors.origin}.`
      });
      return true;
    }

    const route = `${req.method} ${path}`;
    const token = bearerToken(req);
    const resolved = token ? store.resolveSession(token) : null;

    // The OAuth handshake happens before there is any session, by definition.
    const isOAuthRoute = req.method === 'GET' && OAUTH_PATH.test(path);

    if (!PUBLIC_ROUTES.has(route) && !isOAuthRoute && !resolved) {
      await sendJson(res, 401, {
        ok: false,
        code: 'unauthenticated',
        message: 'Sign in to continue.'
      });
      return true;
    }

    try {
      // ── health ──────────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/health') {
        await sendJson(res, 200, {
          ok: true,
          service: SERVICE_NAME,
          version: SERVICE_VERSION,
          delivery: mailer.delivery,
          deliveryDetail: mailer.describe(),
          // Which OAuth buttons can work at all. The dialog asks before it draws one, so an
          // unconfigured deployment never offers a button that cannot succeed.
          google: Boolean(google?.configured),
          github: Boolean(github?.configured),
          microsoft: Boolean(microsoft?.configured),
          accounts: store.countUsers()
        });
        return true;
      }

      // ── OAuth sign-in (Google, GitHub, Microsoft) ───────────────────────────
      // The same pattern as `isOAuthRoute` above, deliberately: one regex decides both "is this
      // public" and "which provider", so a provider added to one is added to both.
      const oauthMatch = OAUTH_PATH.exec(path);
      if (oauthMatch) {
        const [, name, action] = oauthMatch;
        const provider = providers[name];

        if (!provider?.configured) {
          await sendJson(res, 503, {
            ok: false,
            code: `${name}_not_configured`,
            message: `${PROVIDER_LABELS[name] ?? name} sign-in is not configured on this server.`
          });
          return true;
        }

        if (action === 'start') {
          const origin = resolveAppOrigin(req, null);
          // The redirect URI the provider is being told to use, and the origin
          // it belongs to. The dialog shows both when this is not the
          // published address, because a redirect URI that is not registered
          // in the provider's console is Google's `redirect_uri_mismatch` and
          // nothing else. Saying it here is cheaper than a dead-end error
          // page at the provider.
          const redirectUri = provider.redirectUriFor(origin);
          // And whether the provider will accept it at all, when the provider
          // can be asked without a sign-in. A provider that cannot answer is
          // reported as "unknown", never as "broken".
          const probe = typeof provider.probeRedirectRegistration === 'function'
            ? await provider.probeRedirectRegistration(origin)
            : { registered: null };
          await sendJson(res, 200, {
            ok: true,
            url: provider.buildAuthorizeUrl(provider.signState({ origin }), { origin }),
            redirectUri,
            origin,
            // The published address, so the dialog can tell whether this is a
            // test address. The configured callback's origin is the same
            // thing, and it is set even when the server was started without
            // SITE_ORIGIN.
            canonicalOrigin: String(env.SITE_ORIGIN ?? '').trim() || originOf(provider.redirectUri),
            registered: probe.registered === true ? true : probe.registered === false ? false : null,
            registeredReason: String(probe.reason ?? ''),
            // Which project the client lives in, so the owner can find the
            // right one in a console that holds several.
            projectNumber: String(provider.projectNumber ?? '')
          });
          return true;
        }

        /**
         * The browser lands here from the provider, so every answer is a redirect — a JSON body
         * would leave the reader staring at `{"ok":false}` on a blank page.
         */
        const params = url.searchParams;

        let stateData = null;
        try {
          stateData = provider.verifyState(params.get('state'));
        } catch {
          return redirectToApp(res, resolveAppOrigin(req, null), 'bad_state');
        }

        const origin = resolveAppOrigin(req, stateData?.o);

        // Both providers report a refusal in the query, not with an error status.
        const refused = params.get('error');
        if (refused) {
          log(`[modelpulse] ${name} sign-in refused:`, refused);
          return redirectToApp(
            res,
            origin,
            refused === 'access_denied' ? 'cancelled' : `${name}_error`
          );
        }

        const code = params.get('code');
        if (!code) return redirectToApp(res, origin, 'missing_code');

        try {
          // The exchange must use the same redirect URI the consent request
          // used, or the provider refuses the code even though the reader
          // consented. The origin comes back in the signed state.
          const identity = await provider.exchangeCode(code, { origin });
          const user = store.findOrCreateProviderUser({
            email: identity.email,
            displayName: identity.name
          });
          const session = issueSession(user, req);
          // In the fragment, not the query: a fragment is never sent to a server, never appears in
          // a Referer, and never lands in a proxy log. The page reads it, stores it, and clears it.
          res.writeHead(302, {
            location: `${origin}/#auth=${encodeURIComponent(session.token)}`,
            'cache-control': 'no-store'
          });
          res.end();
          return true;
        } catch (err) {
          const errorCode = err?.code && typeof err.code === 'string' ? err.code : `${name}_failed`;
          log(`[modelpulse] ${name} callback failed:`, err?.message ?? err);
          return redirectToApp(res, origin, errorCode);
        }
      }

      // ── ask for a code ──────────────────────────────────────────────────────
      if (route === 'POST /auth-api/code') {
        const body = await readJsonBody(req);

        if (!codeLimitPerIp.check(clientIp(req))) {
          await sendJson(res, 429, {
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
        await sendJson(res, 200, {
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
          await sendJson(res, 200, {
            ok: false,
            code: 'password_required',
            message: 'That address is verified. Choose a password to finish creating the account.',
            signupToken: ticket.token,
            email: String(email).trim().toLowerCase()
          });
          return true;
        }

        const session = issueSession(user, req);
        await sendJson(res, 200, { ok: true, ...session });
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
        await sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── password sign-in ────────────────────────────────────────────────────
      if (route === 'POST /auth-api/password') {
        const body = await readJsonBody(req);
        const user = store.verifyPassword(body?.email, body?.password);
        const session = issueSession(user, req);
        await sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── password reset ──────────────────────────────────────────────────────
      if (route === 'POST /auth-api/reset') {
        const body = await readJsonBody(req);
        if (!codeLimitPerIp.check(clientIp(req))) {
          await sendJson(res, 429, {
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
            await sendJson(res, 200, { ok: true, delivery: mailer.delivery, devCode: issued.code });
            return true;
          }
        }
        await sendJson(res, 200, { ok: true, delivery: mailer.delivery });
        return true;
      }

      if (route === 'POST /auth-api/reset/confirm') {
        const body = await readJsonBody(req);
        store.verifyCode(body?.email, body?.code, { purpose: 'reset' });

        const user = store.findUserByEmail(body?.email);
        if (!user) {
          await sendJson(res, 404, {
            ok: false,
            code: 'no_account',
            message: 'No account exists for that address.'
          });
          return true;
        }

        store.setPassword(user.id, body?.password);
        const session = issueSession(user, req);
        await sendJson(res, 200, { ok: true, ...session });
        return true;
      }

      // ── session ─────────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/session') {
        if (!resolved) {
          await sendJson(res, 200, { ok: false, code: 'unauthenticated', message: 'Not signed in.' });
          return true;
        }
        await sendJson(res, 200, { ok: true, user: toUser(resolved.user) });
        return true;
      }

      if (route === 'POST /auth-api/signout') {
        store.deleteSession(token);
        await sendJson(res, 200, { ok: true });
        return true;
      }

      if (route === 'PATCH /auth-api/profile') {
        const body = await readJsonBody(req);
        const updated = store.setDisplayName(resolved.user.id, body?.displayName);
        await sendJson(res, 200, { ok: true, user: toUser(updated) });
        return true;
      }

      // ── account export and deletion ─────────────────────────────────────────
      //
      // Both are the account holder's own, and both act on the account that the session
      // belongs to. Neither takes an account id from the request: a caller who could name
      // an account id could export or erase somebody else's.
      if (route === 'GET /auth-api/export') {
        const exported = store.exportAccount(resolved.user.id);
        if (!exported) {
          await sendJson(res, 404, { ok: false, code: 'no_account', message: 'No such account.' });
          return true;
        }
        await sendJson(res, 200, { ok: true, export: exported });
        return true;
      }

      if (route === 'POST /auth-api/delete') {
        const body = await readJsonBody(req);
        // The confirmation phrase is not a password, and it is not security theatre either.
        // It exists so that a request sent by a browser extension, a stale tab or a
        // mis-typed URL cannot erase an account by accident — the account is not something
        // anybody can undo.
        if (body?.confirm !== 'delete my account') {
          await sendJson(res, 400, {
            ok: false,
            code: 'confirmation_required',
            message: 'Send {"confirm":"delete my account"} to erase this account.'
          });
          return true;
        }
        const result = store.deleteAccount(resolved.user.id);
        // The session is deleted with everything else, so the caller is signed out by the
        // erasure rather than by a separate request that could fail.
        await sendJson(res, 200, { ok: true, deleted: result.deleted, email: result.email ?? null });
        return true;
      }

      // ── synced state ────────────────────────────────────────────────────────
      if (route === 'GET /auth-api/state') {
        await sendJson(res, 200, { ok: true, state: store.getAllState(resolved.user.id) });
        return true;
      }

      if (req.method === 'PUT' && path.startsWith('/auth-api/state/')) {
        const key = decodeURIComponent(path.slice('/auth-api/state/'.length));
        const body = await readJsonBody(req);
        const saved = store.putState(resolved.user.id, key, body?.value);
        await sendJson(res, 200, { ok: true, key, updatedAt: saved.updatedAt });
        return true;
      }

      // ── alert subscriptions ─────────────────────────────────────────────────
      if (route === 'GET /auth-api/alerts') {
        const subs = store.getAlertSubscriptions(resolved.user.id);
        await sendJson(res, 200, { ok: true, subscriptions: subs });
        return true;
      }

      if (route === 'POST /auth-api/alerts') {
        const body = await readJsonBody(req);
        const modelId = body?.modelId ?? null;
        const alertType = body?.alertType ?? 'all';

        // The watchlist cap. `pro_alerts` existed as an entitlement that nothing read, while the
        // plan advertised "priority email alerts" — a promise with no implementation behind it.
        // It now means what the page can actually deliver: how many models you may follow.
        // Re-following a model you already follow is not a new row, so it stays allowed at the cap.
        if (!store.canUseProAlerts(resolved.user.id)) {
          const following = store.getAlertSubscriptions(resolved.user.id);
          const already = following.some(
            (sub) => (sub.model_id ?? null) === modelId && (sub.alert_type ?? 'all') === alertType
          );
          if (!already && following.length >= FREE_WATCHLIST_LIMIT) {
            await sendJson(res, 403, {
              ok: false,
              code: 'alert_limit',
              message: `A free account can follow ${FREE_WATCHLIST_LIMIT} models. Pro removes the limit.`
            });
            return true;
          }
        }

        store.subscribeAlert(resolved.user.id, { modelId, alertType });
        await sendJson(res, 200, { ok: true });
        return true;
      }

      if (route === 'DELETE /auth-api/alerts') {
        const body = await readJsonBody(req);
        store.unsubscribeAlert(resolved.user.id, {
          modelId: body?.modelId ?? null,
          alertType: body?.alertType ?? 'all'
        });
        await sendJson(res, 200, { ok: true });
        return true;
      }

      // ── subscription and billing ────────────────────────────────────────

      /**
       * Can this deployment take money right now?
       *
       * Sent with the plans so the page can say "not available here" *before* a visitor clicks,
       * rather than after a click fails. It is also the honest answer to a question the pricing
       * page would otherwise imply by showing a Subscribe button.
       */
      const billingStatus = () => ({
        provider: 'razorpay',
        configured: razorpayConfigured(),
        currency: 'INR'
      });

      if (route === 'GET /auth-api/subscription') {
        const sub = store.getUserSubscription(resolved.user.id);
        const plans = store.getSubscriptionPlans();
        const planMap = new Map(plans.map((p) => [p.id, p]));
        const trial = stacks?.getTrial(resolved.user.id) ?? null;
        const trialActive = trial?.active === true;
        const paid = sub?.plan_id === 'pro' && sub?.status === 'active';
        await sendJson(res, 200, {
          ok: true,
          subscription: sub,
          currentPlan: sub ? planMap.get(sub.plan_id) ?? null : null,
          allPlans: plans,
          billing: billingStatus(),
          // A trial is not a subscription row. It is an entitlement window, reported beside the
          // plan so the page can say "Pro until 27 Dec" without pretending a payment happened.
          trial,
          trialActive,
          effectivePlanId: paid || trialActive ? 'pro' : 'free',
          stackLimits: paid || trialActive ? STACK_LIMITS.pro : STACK_LIMITS.free
        });
        return true;
      }

      if (route === 'GET /auth-api/plans') {
        await sendJson(res, 200, { ok: true, plans: store.getSubscriptionPlans(), billing: billingStatus() });
        return true;
      }

      if (route === 'POST /auth-api/subscription/checkout') {
        const body = await readJsonBody(req);
        const planId = body?.planId ?? 'pro';
        const priceType = body?.priceType ?? 'monthly';

        if (!razorpayConfigured()) {
          // The visitor gets a plain sentence; the operator gets the variable names in the log.
          // A pricing page that prints its own deployment configuration teaches a customer
          // nothing and tells anyone reading over their shoulder how the server is wired.
          log('[modelpulse] checkout refused: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are not set in this server environment.');
          await sendJson(res, 501, {
            ok: false,
            code: 'billing_not_configured',
            message:
              'Card payments are not switched on for this deployment yet. Everything in the free plan still works, and nothing has been charged.'
          });
          return true;
        }

        try {
          const plan = store.getSubscriptionPlans().find((p) => p.id === planId);
          if (!plan) {
            await sendJson(res, 400, { ok: false, code: 'unknown_plan', message: 'No such plan.' });
            return true;
          }
          const amount = priceType === 'yearly' ? plan.price_yearly_inr : plan.price_monthly_inr;
          if (amount <= 0) {
            await sendJson(res, 400, { ok: false, code: 'free_plan', message: 'The free plan needs no checkout.' });
            return true;
          }

          const amountPaise = amount * 100;
          const receipt = 'order_' + resolved.user.id + '_' + Date.now();

          const order = await createOrder({
            amount: amountPaise,
            currency: 'INR',
            receipt,
            notes: {
              userId: resolved.user.id,
              planId,
              priceType,
              planName: plan.name
            }
          });

          await sendJson(res, 200, {
            ok: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: razorpayKeys().keyId
          });
          return true;
        } catch (err) {
          // 401 from Razorpay is not an outage, it is a credential problem — and the difference
          // decides what the operator does next. Razorpay answers "Authentication failed" for a
          // key ID and secret that are not a pair, which is what a regenerated key looks like
          // when only one half was pasted back. Say that, because "order creation failed" sends
          // someone looking at the network.
          if (err?.status === 401) {
            log(
              '[modelpulse] Razorpay rejected the API key pair (401 Authentication failed). ' +
                'RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env are not a matching pair — ' +
                'regenerate them together at Dashboard → Account & Settings → API Keys, then restart.'
            );
          } else {
            log('[modelpulse] Razorpay order creation failed:', err?.message ?? err);
          }
          await sendJson(res, 500, {
            ok: false,
            code: 'checkout_failed',
            message: 'Payment is temporarily unavailable, and nothing has been charged. Try again later.'
          });
          return true;
        }
      }
      /**
       * Does the configured key pair actually work?
       *
       * A read-only call to Razorpay (`GET /v1/orders?count=1`), because "checkout does not open"
       * has two very different causes and they look identical from the page: the keys are wrong,
       * or something else is. Razorpay answers 401 `Authentication failed` for a key ID and
       * secret that are not a pair — which is what a regenerated key looks like when only one
       * half was pasted back — and this route reports that answer instead of letting the reader
       * press Subscribe until they give up.
       *
       * Nothing secret is returned: the boolean, the HTTP status, and a sentence. The last four
       * characters of the key go to the log, so an operator can tell which key is loaded without
       * the response becoming a place to read credentials from.
       */
      if (route === 'GET /auth-api/billing/check') {
        if (!razorpayConfigured()) {
          await sendJson(res, 200, {
            ok: true,
            configured: false,
            accepted: false,
            status: 0,
            detail: 'No payment credentials are set on this server, so checkout cannot be offered.'
          });
          return true;
        }

        const { keyId, keySecret } = razorpayKeys();
        try {
          const probe = await fetch('https://api.razorpay.com/v1/orders?count=1', {
            headers: {
              authorization: 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64')
            }
          });

          if (probe.status === 401) {
            // A process keeps the values it loaded at boot, so a freshly pasted key pair is
            // invisible until a restart — and "the new keys are wrong too" is the wrong
            // conclusion to hand someone at that moment. Compare against the file on disk and
            // say which of the two situations they are in.
            const fileHasNewerKeys = rootDir
              ? envFileDiffers(rootDir, ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'])
              : false;

            log(
              `[modelpulse] billing check: Razorpay rejected the key pair ending ${keyId.slice(-4)} ` +
                (fileHasNewerKeys
                  ? '(401 Authentication failed). .env on disk holds different keys — the server needs a restart to load them.'
                  : '(401 Authentication failed). Regenerate the key and secret together, then restart.')
            );

            await sendJson(res, 200, {
              ok: true,
              configured: true,
              accepted: false,
              status: 401,
              detail: fileHasNewerKeys
                ? '.env already holds different keys than the ones this process loaded. Restart the server to pick them up, then test again.'
                : 'Razorpay rejected the API keys this server is using. The owner needs to replace them before checkout can work.'
            });
            return true;
          }

          if (!probe.ok) {
            log(`[modelpulse] billing check: Razorpay answered HTTP ${probe.status}`);
            await sendJson(res, 200, {
              ok: true,
              configured: true,
              accepted: false,
              status: probe.status,
              detail: `Razorpay answered HTTP ${probe.status}. That is not a credential problem on its own — try again shortly.`
            });
            return true;
          }

          await sendJson(res, 200, {
            ok: true,
            configured: true,
            accepted: true,
            status: probe.status,
            detail: `Razorpay accepted the keys ending ${keyId.slice(-4)}. Checkout can open.`
          });
          return true;
        } catch (err) {
          log('[modelpulse] billing check failed:', err?.message ?? err);
          await sendJson(res, 200, {
            ok: true,
            configured: true,
            accepted: false,
            status: 0,
            detail: 'Could not reach Razorpay from this server. That is a network problem, not a key problem.'
          });
          return true;
        }
      }

      if (route === 'GET /auth-api/billing/portal') {
        if (!razorpayConfigured()) {
          log('[modelpulse] billing portal refused: Razorpay keys are not set in this server environment.');
          await sendJson(res, 501, {
            ok: false,
            code: 'billing_not_configured',
            message: 'Subscription management is not available on this deployment yet.'
          });
          return true;
        }
        await sendJson(res, 200, {
          ok: true,
          url: 'https://dashboard.razorpay.com/',
          message: 'Manage subscriptions and payments at the Razorpay dashboard.'
        });
        return true;
      }
      if (route === 'POST /auth-api/billing/webhook') {
        if (!razorpayConfigured()) {
          await sendJson(res, 501, {
            ok: false,
            code: 'webhook_not_configured',
            message: 'Razorpay webhooks are not configured.'
          });
          return true;
        }

        const bodyChunks = [];
        for await (const chunk of req) bodyChunks.push(chunk);
        const rawBody = Buffer.concat(bodyChunks);
        const payload = rawBody.toString('utf8');

        try {
          const data = JSON.parse(payload);

          // TWO CALLERS reach this route, and each carries its own proof.
          //
          // 1. The BROWSER, after Razorpay's checkout returns. It sends the checkout
          //    handler's three fields and signs `order_id|payment_id` with the KEY SECRET.
          // 2. RAZORPAY'S OWN SERVER, delivering the `payment.authorized` event. It sends
          //    the event payload and signs the **raw body** with the WEBHOOK SECRET, in the
          //    `X-Razorpay-Signature` header.
          //
          // The second one is the one that matters when a payment succeeds and the reader's
          // browser never comes back — which is exactly the case where the reader has paid
          // and must not be left on the free plan. The first one is what the page calls
          // straight after checkout, so the subscription appears without a round trip.
          //
          // A delivery with NO signature at all is refused. That is the whole safety of
          // making this route public: it is unauthenticated by session and authenticated by
          // cryptography, so an unsigned POST activates nothing.
          const headerSignature = String(req.headers['x-razorpay-signature'] ?? '');
          const browserSignature = String(
            data.razorpay_signature ?? data.payload?.payment?.entity?.razorpay_signature ?? ''
          );
          const isWebhookDelivery = headerSignature !== '';

          if (isWebhookDelivery) {
            if (!verifyWebhookSignature(rawBody, headerSignature)) {
              await sendJson(res, 400, {
                ok: false,
                code: 'invalid_webhook_signature',
                message: 'Webhook signature verification failed.'
              });
              return true;
            }
          } else if (browserSignature === '') {
            await sendJson(res, 400, {
              ok: false,
              code: 'missing_signature',
              message: 'Missing payment verification fields.'
            });
            return true;
          }

          // The two shapes name the ids differently: the browser sends
          // `razorpay_payment_id`/`razorpay_order_id`, and Razorpay's event carries
          // `id`/`order_id` on the payment entity.
          const entity = data.payload?.payment?.entity ?? data;
          const razorpayPaymentId = String(
            data.razorpay_payment_id ?? entity.razorpay_payment_id ?? entity.id ?? ''
          );
          const razorpayOrderId = String(
            data.razorpay_order_id ?? entity.razorpay_order_id ?? entity.order_id ?? ''
          );

          if (!razorpayPaymentId || !razorpayOrderId) {
            await sendJson(res, 400, { ok: false, code: 'missing_signature', message: 'Missing payment verification fields.' });
            return true;
          }

          if (!isWebhookDelivery) {
            const valid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, browserSignature);
            if (!valid) {
              await sendJson(res, 400, { ok: false, code: 'invalid_signature', message: 'Payment signature verification failed.' });
              return true;
            }
          }

          const { keyId, keySecret } = razorpayKeys();
          const orderRes = await fetch('https://api.razorpay.com/v1/orders/' + razorpayOrderId, {
            headers: { 'authorization': 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64') }
          });
          if (!orderRes.ok) {
            await sendJson(res, 500, { ok: false, code: 'order_fetch_failed', message: 'Could not fetch Razorpay order.' });
            return true;
          }
          const order = await orderRes.json();
          const { userId, planId, priceType } = order.notes ?? {};

          if (userId && planId) {
            const plan = store.getSubscriptionPlans().find((p) => p.id === planId);
            if (plan) {
              const nowMs = Date.now();
              const periodEnd =
                priceType === 'yearly'
                  ? nowMs + 365 * 24 * 60 * 60 * 1000
                  : nowMs + 30 * 24 * 60 * 60 * 1000;
              store.setUserSubscription({
                userId,
                planId,
                status: 'active',
                periodStart: new Date(nowMs).toISOString(),
                periodEnd: new Date(periodEnd).toISOString()
              });
            }
          }
          await sendJson(res, 200, { ok: true, received: true });
          return true;
        } catch (err) {
          log('[modelpulse] Razorpay webhook failed:', err?.message ?? err);
          await sendJson(res, 400, { ok: false, code: 'webhook_failed', message: 'Invalid webhook payload.' });
          return true;
        }
      }
      // ── API keys ────────────────────────────────────────────────────────

      if (route === 'GET /auth-api/api-keys') {
        const keys = store.listApiKeys(resolved.user.id);
        await sendJson(res, 200, { ok: true, keys });
        return true;
      }

      if (route === 'POST /auth-api/api-keys') {
        const body = await readJsonBody(req);
        const name = typeof body?.name === 'string' && body.name.trim() !== '' ? body.name.trim() : 'Untitled key';
        const expiresAt = body?.expiresAt ?? null;
        const created = store.createApiKey({ userId: resolved.user.id, name, expiresAt });
        await sendJson(res, 201, { ok: true, key: created });
        return true;
      }

      if (req.method === 'DELETE' && path.startsWith('/auth-api/api-keys/')) {
        const keyId = decodeURIComponent(path.slice('/auth-api/api-keys/'.length));
        const ok = store.revokeApiKey({ userId: resolved.user.id, keyId });
        await sendJson(res, 200, { ok, revoked: ok });
        return true;
      }

      await sendJson(res, 404, { ok: false, code: 'unknown_endpoint', message: `Unknown endpoint: ${path}` });
      return true;
    } catch (err) {
      if (err instanceof AuthError) {
        const payload = { ok: false, code: err.code, message: err.message };
        if (err.retryAfterSec) payload.retryAfterSec = err.retryAfterSec;
        if (err.attemptsLeft !== undefined) payload.attemptsLeft = err.attemptsLeft;
        await sendJson(res, err.status, payload);
        return true;
      }

      // Never echo an unexpected error to the client: it can contain SQL or a filesystem path.
      log('[modelpulse] account request failed:', err?.message ?? err);
      await sendJson(res, 500, {
        ok: false,
        code: 'server_error',
        message: 'The account service hit an unexpected error. Try again.'
      });
      return true;
    }
  };
}
