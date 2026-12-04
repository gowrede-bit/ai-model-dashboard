/**
 * Community decision HTTP surface: `/community-api/*`.
 *
 * A reader can see the current low-risk decision, its public totals, and cast
 * one vote. A signed-in account has one vote per decision. An anonymous reader
 * receives a random signed cookie; the server stores only an HMAC of that
 * token, never a fingerprint or the raw cookie.
 *
 * The owner-only administration routes create and close decisions. They cannot
 * create legal, privacy, security, pricing, regulatory or factual-truth
 * questions.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createRateLimiter } from '../assistant/rateLimit.mjs';
import {
  CommunityDecisionError,
  createCommunityDecisionStore
} from './store.mjs';

const SERVICE_NAME = 'modelpulse-community-decision';
const MAX_BODY_BYTES = 16 * 1024;
const VOTES_PER_IP_PER_HOUR = 30;
const VOTES_PER_VOTER_PER_HOUR = 5;
const COOKIE_NAME = 'mp_grow_vote';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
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
    if (size > MAX_BODY_BYTES) {
      throw new CommunityDecisionError('body_too_large', 'Request body too large.', 413);
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (text === '') return {};
  const contentType = String(req.headers['content-type'] ?? '').toLowerCase();
  if (!contentType.includes('application/json')) {
    throw new CommunityDecisionError('json_required', 'Use application/json.', 415);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new CommunityDecisionError('bad_json', 'Malformed request body.', 400);
  }
}

function parseCookies(header) {
  const out = new Map();
  for (const part of String(header ?? '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key) continue;
    try {
      out.set(key, decodeURIComponent(value));
    } catch {
      out.set(key, value);
    }
  }
  return out;
}

function parseOrigins(value) {
  return String(value ?? '')
    .split(',')
    .map((entry) => entry.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim() !== '') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

function hashIp(ip, pepper) {
  return createHmac('sha256', pepper).update(`ip:${ip}`).digest('hex');
}

function signAnonymousToken(pepper, existingToken = null) {
  const token = existingToken ?? randomBytes(24).toString('base64url');
  const signature = createHmac('sha256', pepper).update(token).digest('base64url');
  return `${token}.${signature}`;
}

function verifyAnonymousToken(value, pepper) {
  const text = String(value ?? '');
  const index = text.lastIndexOf('.');
  if (index <= 0) return null;
  const token = text.slice(0, index);
  const supplied = text.slice(index + 1);
  const expected = createHmac('sha256', pepper).update(token).digest('base64url');
  const left = Buffer.from(supplied);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  return token;
}

function cookieHeader(value, secure) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'Max-Age=' + COOKIE_MAX_AGE,
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : '';
}

export function createCommunityDecisionRoutes({
  db,
  pepper,
  env = process.env,
  resolveSession = null,
  isLoopback = () => false,
  log = console.log
}) {
  const store = createCommunityDecisionStore({ db, pepper });
  const allowedOrigins = parseOrigins(env.AUTH_ALLOWED_ORIGINS);
  const ipLimit = createRateLimiter({ limit: VOTES_PER_IP_PER_HOUR, windowMs: 60 * 60 * 1000 });
  const voterLimit = createRateLimiter({ limit: VOTES_PER_VOTER_PER_HOUR, windowMs: 60 * 60 * 1000 });

  function applyCors(req, res) {
    const origin = req.headers.origin;
    if (typeof origin !== 'string' || origin === '') return { ok: true, origin: null };
    const normalized = origin.replace(/\/$/, '');
    try {
      const requestHost = typeof req.headers.host === 'string' ? req.headers.host : '';
      if (requestHost !== '' && new URL(normalized).host === requestHost) {
        return { ok: true, origin: null };
      }
    } catch {
      return { ok: false, origin: normalized };
    }
    if (!allowedOrigins.includes(normalized)) return { ok: false, origin: normalized };
    res.setHeader('access-control-allow-origin', normalized);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
    res.setHeader('access-control-allow-headers', 'authorization, content-type');
    res.setHeader('access-control-max-age', '600');
    return { ok: true, origin: normalized };
  }

  function readerOf(req) {
    const token = bearerToken(req);
    if (!token || typeof resolveSession !== 'function') return null;
    try {
      const user = resolveSession(token);
      if (!user) {
        throw new CommunityDecisionError('invalid_session', 'Sign in again before voting.', 401);
      }
      return { id: String(user.id ?? ''), email: String(user.email ?? '').toLowerCase() };
    } catch (err) {
      if (err instanceof CommunityDecisionError) throw err;
      log('[community-decision] session lookup failed:', err?.message ?? err);
      throw new CommunityDecisionError('invalid_session', 'Sign in again before voting.', 401);
    }
  }

  function ownerAccess(req, reader) {
    const owners = String(
      env.COMMUNITY_DECISION_OWNER_EMAILS ?? env.ASSISTANT_OWNER_EMAILS ?? ''
    )
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);
    if (owners.length > 0) {
      return Boolean(reader?.email && owners.includes(reader.email));
    }
    const peer = req.socket?.remoteAddress ?? '';
    return isLoopback(req) || peer === '127.0.0.1' || peer === '::1' || peer === '::ffff:127.0.0.1' || peer === '';
  }

  function anonymousIdentity(req) {
    const cookies = parseCookies(req.headers.cookie);
    const token = verifyAnonymousToken(cookies.get(COOKIE_NAME), pepper);
    return token ? { token, identity: `anonymous:${token}` } : null;
  }

  return async function handleCommunityDecisionRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    if (!path.startsWith('/community-api/')) return false;

    const cors = applyCors(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(cors.ok ? 204 : 403, { 'cache-control': 'no-store' });
      res.end();
      return true;
    }
    if (!cors.ok) {
      await sendJson(res, 403, {
        ok: false,
        code: 'origin_not_allowed',
        message: `This decision service does not accept requests from ${cors.origin}.`
      });
      return true;
    }

    try {
      if (req.method === 'GET' && path === '/community-api/health') {
        await sendJson(res, 200, {
          ok: true,
          service: SERVICE_NAME,
          limits: {
            votesPerIpPerHour: VOTES_PER_IP_PER_HOUR,
            votesPerVoterPerHour: VOTES_PER_VOTER_PER_HOUR
          }
        });
        return true;
      }

      if (req.method === 'GET' && path === '/community-api/decision') {
        const decision = store.currentDecision();
        const reader = readerOf(req);
        const anonymous = anonymousIdentity(req);
        const identity = reader?.id ? `user:${reader.id}` : anonymous?.identity ?? null;
        await sendJson(res, 200, {
          ok: true,
          decision,
          hasVoted: decision && identity ? store.hasVoted(decision.id, identity) : false
        });
        return true;
      }

      if (req.method === 'POST' && path === '/community-api/vote') {
        const ipKey = hashIp(clientIp(req), pepper);
        if (!ipLimit.check(ipKey)) {
          await sendJson(res, 429, {
            ok: false,
            code: 'rate_limited',
            message: 'Too many voting attempts. Try again later.'
          });
          return true;
        }
        const reader = readerOf(req);
        const existingAnonymous = anonymousIdentity(req);
        const token = reader?.id ? null : (existingAnonymous?.token ?? randomBytes(24).toString('base64url'));
        const identity = reader?.id ? `user:${reader.id}` : `anonymous:${token}`;
        if (!voterLimit.check(hashIp(identity, pepper))) {
          await sendJson(res, 429, {
            ok: false,
            code: 'rate_limited',
            message: 'Too many votes from this voter. Try again later.'
          });
          return true;
        }
        const body = await readJsonBody(req);
        const decision = store.currentDecision();
        if (!decision) {
          await sendJson(res, 409, {
            ok: false,
            code: 'decision_closed',
            message: 'There is no open decision right now.'
          });
          return true;
        }
        const result = store.vote({
          decisionId: decision.id,
          optionId: body.optionId ?? body.option_id,
          identity,
          source: reader?.id ? 'account' : 'anonymous_cookie'
        });
        const headers = {};
        if (!reader?.id && !existingAnonymous) {
          const secure = String(req.headers['x-forwarded-proto'] ?? '').toLowerCase() === 'https';
          headers['set-cookie'] = cookieHeader(signAnonymousToken(pepper, token), secure);
        }
        await sendJson(res, 200, { ok: true, decision: result, hasVoted: true }, headers);
        return true;
      }

      if (path.startsWith('/community-api/admin/')) {
        const reader = readerOf(req);
        if (!ownerAccess(req, reader)) {
          await sendJson(res, 403, {
            ok: false,
            code: 'owner_required',
            message: 'Only the site owner may administer decisions.'
          });
          return true;
        }
        if (req.method === 'GET' && path === '/community-api/admin/decisions') {
          await sendJson(res, 200, { ok: true, decisions: store.listDecisions() });
          return true;
        }
        if (req.method === 'POST' && path === '/community-api/admin/decision') {
          const body = await readJsonBody(req);
          const decision = store.createDecision(body);
          await sendJson(res, 201, { ok: true, decision });
          return true;
        }
        const closeMatch = /^\/community-api\/admin\/decision\/([^/]+)\/close$/.exec(path);
        if (req.method === 'POST' && closeMatch) {
          const body = await readJsonBody(req);
          const decision = store.closeDecision(closeMatch[1], body.rationale ?? null);
          await sendJson(res, 200, { ok: true, decision });
          return true;
        }
      }

      await sendJson(res, 404, { ok: false, code: 'not_found', message: 'Decision route not found.' });
      return true;
    } catch (err) {
      if (err instanceof CommunityDecisionError) {
        await sendJson(res, err.status, { ok: false, code: err.code, message: err.message });
        return true;
      }
      log('[community-decision] request failed:', err?.message ?? err);
      await sendJson(res, 500, { ok: false, code: 'internal_error', message: 'The decision service failed.' });
      return true;
    }
  };
}
