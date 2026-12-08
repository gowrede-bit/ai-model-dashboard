/**
 * The assistant's HTTP surface: `/assistant-api/*`.
 *
 *   GET  /assistant-api/health   — is it configured, which search instrument, how many entries
 *   POST /assistant-api/chat     — one question in, an SSE event stream back
 *   GET  /assistant-api/stats    — aggregates only (see analytics.mjs for why)
 *   POST /assistant-api/log      — client-side events (catalogue searches, suggested-model opens)
 *   POST /assistant-api/feedback — a visitor's suggestion for the site
 *   GET  /assistant-api/insights — what everyone asked: questions, searches and suggestions, for
 *                                  the owner only, and the one endpoint here that returns text
 *
 * ## Why its own prefix, again
 *
 * `/api/*` is the *machine* service — it holds the key vault and refuses any non-loopback Host.
 * The assistant spends credit too, but it must work on the published host the accounts run on,
 * so it gets its own prefix and its own guards: a per-IP hourly rate limit, a global daily cap,
 * and a request-size ceiling. Nothing here ever sends a key to the browser.
 *
 * Origin policy mirrors the account service deliberately — same-origin is always fine, extra
 * origins come from the same allow-list, and an uninvited origin is refused. One policy, one
 * place to audit.
 */
import { createRateLimiter } from './rateLimit.mjs';
import {
  assistantInsights,
  assistantStats,
  classifyTopic,
  countAsksToday,
  ensureAssistantTables,
  extractModelIds,
  hashIp,
  recordAsk,
  recordFeedback,
  recordSearch
} from './analytics.mjs';
import { runAssistantTurn } from './engine.mjs';
import { sendJson } from '../httpUtils.mjs';

const SERVICE_NAME = 'modelpulse-assistant';
const MAX_BODY_BYTES = 64 * 1024;

/** Sliding-window counters, in memory. A restart resetting the hour is acceptable; see routes.mjs. */
const CHAT_LIMIT_PER_IP = 20; // per hour
const LOG_LIMIT_PER_IP = 120; // per hour
/** Suggestions are a considered act, not a stream of events, so the cap is deliberately tiny. */
const FEEDBACK_LIMIT_PER_IP = 5; // per hour

/** How far back the prompt's "what visitors care about" counts reach. */
const PULSE_DAYS = 14;


async function readJsonBody(req, limit = MAX_BODY_BYTES) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('Request body too large.');
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString('utf8').trim();
  return text === '' ? {} : JSON.parse(text);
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

/**
 * The sentence a failed turn gets, chosen by what actually failed.
 *
 * Three failures the reader can tell apart, because the thing to *do* differs:
 *
 *  - **413 / "request too large"** — the provider's per-request input ceiling. Waiting cannot fix
 *    it, so the reader is asked for a shorter question instead of being told to retry.
 *  - **429** — a per-minute budget already spent. The provider names the window in `retry-after`
 *    and `providers.mjs` retries inside it, so reaching this branch means the window was longer
 *    than we hold a request open; when it named a number, that number is repeated rather than
 *    guessed at.
 *  - **everything else** — an unexpected error, said plainly.
 *
 * Exported because the wording is a contract, not a detail: it is the only thing the reader sees.
 */
export function explainTurnFailure(err) {
  const status = Number(err?.status ?? 0);
  const detail = String(err?.message ?? '');
  if (status === 413 || /request too large|input tokens per minute|ITPM/i.test(detail)) {
    return 'That question needed more context than this provider accepts in one request. Ask something shorter or more specific.';
  }
  if (status === 429 || /rate limit|429/i.test(detail)) {
    const waitMs = Number(err?.retryAfterMs ?? 0);
    return waitMs > 0
      ? `The assistant’s model is rate-limited right now — the provider says to wait about ${Math.ceil(waitMs / 1000)}s.`
      : 'The assistant’s model is rate-limited right now. Wait a few seconds and ask again.';
  }
  // Groq checks the model's tool call against the declared schema and refuses the whole stream
  // when it does not match. That reaches here as an error now instead of an empty answer.
  if (/tool call validation failed/i.test(detail)) {
    return 'The assistant’s model produced a malformed tool call and the provider refused it. That is usually a one-off — ask again.';
  }
  return 'The assistant hit an unexpected error while answering. Try again.';
}

/**
 * @param {{
 *   db: import('node:sqlite').DatabaseSync,
 *   env: Record<string, string|undefined>,
 *   pepper: string,
 *   config: { provider: string, model: string, configured: boolean },
 *   catalog: { digest: object|null, search: Function, find: Function },
 *   web: { search: Function, fetchPage: Function },
 *   stores?: object|null,
 *   log?: (...args: any[]) => void
 * }} options
 */
export function createAssistantRoutes({
  db,
  env,
  pepper,
  config,
  catalog,
  web,
  stores = null,
  resolveSession = null,
  log = console.log
}) {
  ensureAssistantTables(db);

  const allowedOrigins = parseOrigins(env.AUTH_ALLOWED_ORIGINS);
  const chatLimit = createRateLimiter({ limit: CHAT_LIMIT_PER_IP, windowMs: 60 * 60 * 1000 });
  const logLimit = createRateLimiter({ limit: LOG_LIMIT_PER_IP, windowMs: 60 * 60 * 1000 });
  const feedbackLimit = createRateLimiter({ limit: FEEDBACK_LIMIT_PER_IP, windowMs: 60 * 60 * 1000 });
  const dailyLimit = Math.max(10, Number(env.ASSISTANT_DAILY_LIMIT ?? 500));

  function applyCors(req, res) {
    const origin = req.headers.origin;
    if (typeof origin !== 'string' || origin === '') return { ok: true, origin: null };
    const normalized = origin.replace(/\/$/, '');
    try {
      const requestHost = typeof req.headers.host === 'string' ? req.headers.host : '';
      if (requestHost !== '' && new URL(normalized).host === requestHost) return { ok: true, origin: null };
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

  /** SSE frame. A dead socket is a client that navigated away, not an error. */
  function writeEvent(res, event) {
    if (res.writableEnded || res.destroyed) return;
    try {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    } catch {
      /* the reader is gone */
    }
  }

  /**
   * What visitors have been asking, counts only, for the prompt's pulse section.
   *
   * Read per turn rather than cached: it is four small indexed queries on a local table, and a
   * stale pulse would be a worse answer than none. A failure here is never allowed to fail the
   * turn — a broken analytics table is not a reason someone cannot get an answer.
   */
  function readPulse() {
    try {
      const stats = assistantStats(db, { days: PULSE_DAYS });
      return { days: PULSE_DAYS, topics: stats.topTopics, models: stats.topModels };
    } catch (err) {
      log('[assistant] site pulse unavailable:', err?.message ?? err);
      return null;
    }
  }

  /** The signed-in reader, when this deployment can tell. The assistant has no sign-in of its own. */
  function readerOf(req) {
    if (typeof resolveSession !== 'function') return null;
    const header = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    if (!match) return null;
    try {
      const user = resolveSession(match[1].trim());
      return user ? { id: user.id ?? null, email: String(user.email ?? '').toLowerCase() } : null;
    } catch (err) {
      log('[assistant] session lookup failed:', err?.message ?? err);
      return null;
    }
  }

  /**
   * May this reader see what everyone asked?
   *
   * Two ways in, and neither is a guess: the signed-in account's email is on
   * `ASSISTANT_OWNER_EMAILS`, or the request comes from the machine running the service and no
   * owner list has been configured at all. The second case is what makes `npm run dev` work
   * without setup, and it cannot be reached from a published host — the peer address is the
   * socket's, not the Host header's.
   *
   * With no owner configured and a remote reader, the answer is a refusal that says how to fix it.
   * A permissive default here would put every visitor's questions on a public URL.
   */
  function ownerAccess(req) {
    const owners = String(env.ASSISTANT_OWNER_EMAILS ?? '')
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);

    if (owners.length > 0) {
      const reader = readerOf(req);
      if (reader && owners.includes(reader.email)) return { allowed: true };
      return {
        allowed: false,
        message:
          'These insights are for the site owner. Sign in with the owner account, or set ASSISTANT_OWNER_EMAILS if that address has changed.'
      };
    }

    const peer = req.socket?.remoteAddress ?? '';
    const loopback = peer === '127.0.0.1' || peer === '::1' || peer === '::ffff:127.0.0.1' || peer === '';
    if (loopback) return { allowed: true };

    return {
      allowed: false,
      message:
        'No owner is configured on this deployment, so insights are readable only from the machine this service runs on. Set ASSISTANT_OWNER_EMAILS to the account that should read them.'
    };
  }

  return async function handleAssistantRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    if (!path.startsWith('/assistant-api/')) return false;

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
        message: `This assistant service does not accept requests from ${cors.origin}.`
      });
      return true;
    }

    const ip = clientIp(req);
    const ipHash = hashIp(ip, pepper);

    // ── health ──────────────────────────────────────────────────────────────
    if (path === '/assistant-api/health' && req.method === 'GET') {
      // Refresh first: the entry count is only true if the digest was actually read.
      await catalog.refresh();
      await sendJson(res, 200, {
        ok: true,
        service: SERVICE_NAME,
        configured: config.configured,
        provider: config.provider,
        model: config.configured ? config.model : null,
        // Which instrument a search would use, so the UI can label a low-fidelity answer.
        search: web.describe(),
        catalogue: catalog.describe(),
        limits: { perIpPerHour: CHAT_LIMIT_PER_IP, dailyLimit }
      });
      return true;
    }

    // ── stats: aggregates only ───────────────────────────────────────────────
    if (path === '/assistant-api/stats' && req.method === 'GET') {
      try {
        await sendJson(res, 200, { ok: true, ...assistantStats(db) });
      } catch (err) {
        log('[assistant] stats failed:', err?.message ?? err);
        await sendJson(res, 500, { ok: false, message: 'Could not read assistant statistics.' });
      }
      return true;
    }

    // ── client-side event log ────────────────────────────────────────────────
    if (path === '/assistant-api/log' && req.method === 'POST') {
      if (!logLimit.check(ip)) {
        await sendJson(res, 429, { ok: false, message: 'Too many events from this connection.' });
        return true;
      }
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        await sendJson(res, 400, { ok: false, message: 'Malformed request body.' });
        return true;
      }

      // Two event types, validated by shape. Anything else is dropped rather than stored loose.
      if (body?.type === 'search' && typeof body.query === 'string' && body.query.trim() !== '') {
        recordSearch({ db, query: body.query.trim(), ipHash });
      } else if (
        body?.type === 'suggest_open' &&
        typeof body.modelId === 'string' &&
        body.modelId.trim() !== ''
      ) {
        recordSearch({ db, query: `@open:${body.modelId.trim()}`, ipHash });
      } else {
        await sendJson(res, 400, { ok: false, message: 'Unknown or malformed event.' });
        return true;
      }

      await sendJson(res, 200, { ok: true });
      return true;
    }

    // ── feedback: a visitor's suggestion, for the owner to read ───────────────
    if (path === '/assistant-api/feedback' && req.method === 'POST') {
      if (!feedbackLimit.check(ip)) {
        await sendJson(res, 429, {
          ok: false,
          message: 'That is as many suggestions as one connection may leave in an hour.'
        });
        return true;
      }
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        await sendJson(res, 400, { ok: false, message: 'Malformed request body.' });
        return true;
      }

      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      const contact = typeof body?.contact === 'string' ? body.contact.trim() : '';
      if (text.length < 4) {
        await sendJson(res, 400, { ok: false, message: 'Tell us a little more than that.' });
        return true;
      }

      const reader = readerOf(req);
      recordFeedback({
        db,
        text,
        contact: contact === '' ? null : contact,
        ipHash,
        userId: reader?.id ?? null
      });
      await sendJson(res, 200, { ok: true, message: 'Thank you — it is on the owner\'s list.' });
      return true;
    }

    // ── insights: what everyone asked, for the owner only ─────────────────────
    if (path === '/assistant-api/insights' && req.method === 'GET') {
      const access = ownerAccess(req);
      if (!access.allowed) {
        await sendJson(res, 403, { ok: false, code: 'not_owner', message: access.message });
        return true;
      }
      try {
        await sendJson(res, 200, { ok: true, ...assistantInsights(db, { days: PULSE_DAYS }) });
      } catch (err) {
        log('[assistant] insights failed:', err?.message ?? err);
        await sendJson(res, 500, { ok: false, message: 'Could not read the assistant insights.' });
      }
      return true;
    }

    // ── chat ─────────────────────────────────────────────────────────────────
    if (path === '/assistant-api/chat' && req.method === 'POST') {
      if (!config.configured) {
        await sendJson(res, 503, {
          ok: false,
          code: 'not_configured',
          message:
            'No language model is configured for the assistant. Add a provider key (OpenRouter, OpenAI or Anthropic) — the same keys the measurement service uses — and it will switch on by itself.'
        });
        return true;
      }

      if (!chatLimit.check(ip)) {
        await sendJson(res, 429, {
          ok: false,
          code: 'rate_limited',
          message: `The assistant is limited to ${CHAT_LIMIT_PER_IP} questions per hour per connection. Try again later.`
        });
        return true;
      }

      if (countAsksToday(db) >= dailyLimit) {
        await sendJson(res, 429, {
          ok: false,
          code: 'daily_limit',
          message: 'The assistant has reached its daily question limit. It resets at UTC midnight.'
        });
        return true;
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        await sendJson(res, 400, { ok: false, message: String(err?.message ?? 'Malformed request body.') });
        return true;
      }

      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      if (message === '') {
        await sendJson(res, 400, { ok: false, message: 'No question was supplied.' });
        return true;
      }

      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-store',
        connection: 'keep-alive',
        'x-accel-buffering': 'no'
      });
      writeEvent(res, { type: 'status', text: 'Thinking…' });

      // A client that navigates away mid-answer cancels the LLM call, not just the socket.
      const abort = new AbortController();
      res.on('close', () => abort.abort());

      let outcome = null;
      try {
        // Refresh the digest before the engine can need it: the mtime check makes this a no-op
        // when the file has not changed, and a freshly-run `build:assistant-index` takes effect
        // without a restart. Without this, the first question after boot searched nothing.
        //
        // INSIDE the try, deliberately. It used to sit above it, so a rejection here closed the
        // SSE stream right after "Thinking…" with no error event and no log line — the client saw
        // a dead assistant and the server said nothing.
        await catalog.refresh();

        outcome = await runAssistantTurn({
          config,
          catalog,
          web,
          stores,
          siteContext: body?.siteContext && typeof body.siteContext === 'object' ? body.siteContext : {},
          pulse: readPulse(),
          history: Array.isArray(body?.history) ? body.history : [],
          message,
          onEvent: (event) => writeEvent(res, event),
          signal: abort.signal,
          log
        });
      } catch (err) {
        if (abort.signal.aborted) {
          // The reader left; the row is still worth writing — the question happened.
          try {
            recordAsk({
              db,
              question: message,
              answer: '',
              topic: classifyTopic(message),
              models: [],
              actions: [],
              sources: 0,
              tools: [],
              ipHash
            });
          } catch {
            /* logging must never mask the disconnect */
          }
          res.end();
          return true;
        }
        log('[assistant] turn failed:', err?.message ?? err);
        writeEvent(res, { type: 'error', message: explainTurnFailure(err) });
        res.end();
        return true;
      }

      const askedText = `${message} ${outcome.text}`;
      try {
        recordAsk({
          db,
          question: message,
          answer: outcome.text,
          topic: classifyTopic(askedText),
          models: extractModelIds(askedText, catalog.digest),
          actions: outcome.actions,
          sources: outcome.sources.length,
          tools: outcome.toolNames,
          ipHash
        });
      } catch (err) {
        log('[assistant] ask logging failed:', err?.message ?? err);
      }

      if (outcome.sources.length > 0) writeEvent(res, { type: 'sources', sources: outcome.sources });
      writeEvent(res, { type: 'end', ok: true });
      res.end();
      return true;
    }

    await sendJson(res, 404, { ok: false, message: `Unknown endpoint: ${path}` });
    return true;
  };
}
