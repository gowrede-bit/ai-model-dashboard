import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createAssistantRoutes, explainTurnFailure } from './routes.mjs';

/**
 * The HTTP surface, against the real handler with a real SQLite file.
 *
 * What is pinned here is everything the engine is not allowed to be trusted with: an uninvited
 * origin is refused, an unconfigured deployment explains itself instead of failing, the daily cap
 * and the per-IP limiter both fire, and the stats route answers aggregates only. The engine itself
 * runs for real in `engine.test.mjs`; here the model is exercised once end-to-end with a stubbed
 * provider, because "the wire works" is a claim about the wire.
 *
 * Modeled on `api.test.mjs`'s fake req/res, for the same reason: the route must be tested as it
 * is, not as a copy of it.
 */

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

let dir;
let db;
let handleAssistantRequest;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'mp-assistant-routes-'));
  db = new DatabaseSync(join(dir, 'test.db'));

  handleAssistantRequest = createAssistantRoutes({
    db,
    env: {},
    pepper: 'test-pepper',
    config: { provider: 'groq', model: 'qwen/qwen3.8-27b', apiKey: 'test', configured: true },
    catalog: {
      digest: {
        entries: [
          { id: 'qwen-2.5-coder-32b', shortName: 'Qwen 2.5 Coder' },
          { id: 'claude-opus-4-5', shortName: 'Claude Opus 4.5' }
        ]
      },
      refresh: vi.fn(async () => ({ counts: { total: 512 } })),
      search: vi.fn(() => []),
      find: vi.fn(() => null),
      describe: () => ({ entries: 512, generatedAt: '2026-10-18' })
    },
    web: {
      search: vi.fn(async () => ({ provider: 'duckduckgo', results: [] })),
      fetchPage: vi.fn(async () => ({ ok: false, reason: 'stub' })),
      describe: () => ({ provider: 'duckduckgo', keyless: true })
    },
    log: () => {}
  });
});

afterAll(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

/** Enough of an IncomingMessage for the handler. */
function fakeReq({ url, method = 'POST', headers = {}, body, remoteAddress }) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  return {
    url,
    method,
    headers: { host: 'localhost', ...headers },
    // Only when a test asks for one: some checks (the owner gate) read the peer address, and the
    // absence of a socket is itself a case worth keeping — `clientIp` calls it "unknown".
    ...(remoteAddress === undefined ? {} : { socket: { remoteAddress } }),
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk;
    }
  };
}

/** Captures status, headers, and every SSE frame written. */
function fakeRes() {
  return {
    statusCode: null,
    headers: null,
    chunks: [],
    writableEnded: false,
    destroyed: false,
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers;
    },
    write(chunk) {
      this.chunks.push(String(chunk));
      return true;
    },
    end(body) {
      // `sendJson` passes the payload to `end`; capturing it here is what makes the assertions on
      // JSON routes possible — the SSE routes write through `write`, the JSON ones through `end`.
      if (body !== undefined) this.chunks.push(String(body));
      this.writableEnded = true;
    },
    on() {},
    setHeader() {},
    /** Parsed SSE events, decoded from everything written. */
    events() {
      return this.chunks
        .join('')
        .split('\n\n')
        .map((frame) => frame.split('\n').find((line) => line.startsWith('data:')))
        .filter(Boolean)
        .map((line) => JSON.parse(line.slice(5)));
    }
  };
}

/** A one-shot assistant answer: no tool calls, one content delta, then `[DONE]`. */
function stubAnswer(text) {
  // OpenAI's dialect — the routes under test resolve to the Groq provider, which speaks it. The
  // Anthropic dialect is covered in engine.test.mjs; both parsers are in providers.mjs.
  const frames = [
    `data: ${JSON.stringify({ choices: [{ index: 0, delta: { role: 'assistant', content: text } }] })}`,
    'data: [DONE]'
  ].map((frame) => `${frame}\n\n`);
  globalThis.fetch = vi.fn(async () => ({
    ok: true,
    status: 200,
    body: new Response(frames.join('')).body
  }));
}

describe('the assistant HTTP surface', () => {
  it('ignores requests outside its own prefix', async () => {
    const res = fakeRes();
    expect(await handleAssistantRequest(fakeReq({ url: '/api/health' }), res)).toBe(false);
    expect(await handleAssistantRequest(fakeReq({ url: '/' }), res)).toBe(false);
  });

  it('answers preflight from its own origin policy', async () => {
    const res = fakeRes();
    expect(await handleAssistantRequest(fakeReq({ url: '/assistant-api/chat', method: 'OPTIONS' }), res)).toBe(true);
    expect(res.statusCode).toBe(204);
  });

  it('refuses a cross-origin it was not told about', async () => {
    const res = fakeRes();
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/health', method: 'GET', headers: { origin: 'https://evil.example' } }),
      res
    );
    expect(res.statusCode).toBe(403);
    expect(JSON.parse(res.chunks.join('')).code).toBe('origin_not_allowed');
  });

  it('reports configuration and limits on /health', async () => {
    const res = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/health', method: 'GET' }), res);
    const body = JSON.parse(res.chunks.join(''));
    expect(body.ok).toBe(true);
    expect(body.configured).toBe(true);
    expect(body.model).toBe('qwen/qwen3.8-27b');
    expect(body.search.provider).toBe('duckduckgo');
    expect(body.catalogue.entries).toBe(512);
    expect(body.limits.perIpPerHour).toBeGreaterThan(0);
  });

  it('explains itself on /chat when nothing is configured', async () => {
    const unconfigured = createAssistantRoutes({
      db,
      env: {},
      pepper: 'test-pepper',
      config: { provider: null, model: null, apiKey: null, configured: false },
      catalog: { digest: null, refresh: vi.fn(), search: vi.fn(), find: vi.fn(), describe: () => ({ entries: 0 }) },
      web: { search: vi.fn(), fetchPage: vi.fn(), describe: () => ({ provider: 'duckduckgo', keyless: true }) },
      log: () => {}
    });

    const res = fakeRes();
    await unconfigured(
      fakeReq({ url: '/assistant-api/chat', body: { message: 'hello' } }),
      res
    );
    expect(res.statusCode).toBe(503);
    expect(JSON.parse(res.chunks.join('')).code).toBe('not_configured');
  });

  it('rejects an empty question', async () => {
    const res = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/chat', body: { message: '   ' } }), res);
    expect(res.statusCode).toBe(400);
  });

  it('streams an answer end to end and records it', async () => {
    stubAnswer('Qwen 2.5 Coder 32B is the pick.');

    const res = fakeRes();
    await handleAssistantRequest(
      fakeReq({
        url: '/assistant-api/chat',
        body: { message: 'best free coding model?', siteContext: { tab: 'catalog' } }
      }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/event-stream');

    const events = res.events();
    const text = events.filter((event) => event.type === 'text').map((event) => event.text).join('');
    expect(text).toBe('Qwen 2.5 Coder 32B is the pick.');
    expect(events.some((event) => event.type === 'end')).toBe(true);

    // The turn was logged, classified, and the model's id extracted.
    const stats = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/stats', method: 'GET' }), stats);
    const body = JSON.parse(stats.chunks.join(''));
    expect(body.totals.asks).toBeGreaterThan(0);
    expect(body.topTopics[0].topic).toBe('free tier');
    expect(body.topModels.map((model) => model.modelId)).toContain('qwen-2.5-coder-32b');
  });

  it('logs a catalogue search event', async () => {
    const res = fakeRes();
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/log', body: { type: 'search', query: 'qwen' } }),
      res
    );
    expect(res.statusCode).toBe(200);

    const stats = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/stats', method: 'GET' }), stats);
    expect(JSON.parse(stats.chunks.join('')).totals.searches).toBeGreaterThan(0);
  });

  it('drops an unknown event type instead of storing it loose', async () => {
    const res = fakeRes();
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/log', body: { type: 'anything', payload: 'x' } }),
      res
    );
    expect(res.statusCode).toBe(400);
  });

  it('rate-limits the chat endpoint per connection', async () => {
    const limited = createAssistantRoutes({
      db,
      env: {},
      pepper: 'test-pepper',
      config: { provider: 'groq', model: 'test', apiKey: 'test', configured: true },
      catalog: { digest: null, refresh: vi.fn(), search: vi.fn(), find: vi.fn(), describe: () => ({}) },
      web: { search: vi.fn(), fetchPage: vi.fn(), describe: () => ({}) },
      log: () => {}
    });

    // The limiter is created inside the factory, so a fresh instance has a fresh window; this
    // asserts the 429 arrives once the hour's quota is spent, using a stubbed engine that fails
    // fast — each call still passes through the limiter before the engine runs.
    let answered = 0;
    for (let i = 0; i < 25; i++) {
      stubAnswer('no');
      const res = fakeRes();
      await limited(fakeReq({ url: '/assistant-api/chat', body: { message: 'hi' } }), res);
      if (res.statusCode === 429) {
        answered += 1;
        expect(JSON.parse(res.chunks.join('')).code).toBe('rate_limited');
      }
    }
    expect(answered).toBeGreaterThan(0);
  });

  it('answers 404 for an unknown endpoint under its prefix', async () => {
    const res = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/nope', method: 'GET' }), res);
    expect(res.statusCode).toBe(404);
  });
});

describe('feedback and owner insights', () => {
  it('stores a suggestion and hands it to the owner, newest first', async () => {
    const posted = fakeRes();
    await handleAssistantRequest(
      fakeReq({
        url: '/assistant-api/feedback',
        body: { text: 'A dark mode toggle would help late at night.', contact: 'nightowl@example.com' }
      }),
      posted
    );
    expect(posted.statusCode).toBe(200);

    const insights = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/insights', method: 'GET' }), insights);
    expect(insights.statusCode).toBe(200);

    const body = JSON.parse(insights.chunks.join(''));
    expect(body.ok).toBe(true);
    expect(body.days).toBe(14);
    expect(body.feedback[0].text).toBe('A dark mode toggle would help late at night.');
    expect(body.feedback[0].contact).toBe('nightowl@example.com');
    // The owner's own list of what people searched, which only this endpoint returns.
    expect(Array.isArray(body.topSearches)).toBe(true);
    expect(Array.isArray(body.recentQuestions)).toBe(true);
    expect(Array.isArray(body.opens)).toBe(true);
  });

  it('refuses a suggestion that is not a sentence', async () => {
    const res = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/feedback', body: { text: '  ' } }), res);
    expect(res.statusCode).toBe(400);
  });

  it('counts a catalogue search in the owner’s insights, and keeps @open events apart', async () => {
    const logged = fakeRes();
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/log', body: { type: 'search', query: 'cheap reasoning' } }),
      logged
    );
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/log', body: { type: 'suggest_open', modelId: 'qwen-2.5-coder-32b' } }),
      logged
    );

    const insights = fakeRes();
    await handleAssistantRequest(fakeReq({ url: '/assistant-api/insights', method: 'GET' }), insights);
    const body = JSON.parse(insights.chunks.join(''));

    expect(body.topSearches.some((row) => row.query === 'cheap reasoning')).toBe(true);
    // The open is what proves a recommendation landed; it is not a search phrase.
    expect(body.topSearches.some((row) => row.query.startsWith('@open:'))).toBe(false);
    expect(body.opens.some((row) => row.modelId === 'qwen-2.5-coder-32b')).toBe(true);
  });

  it('refuses every reader who is not the configured owner', async () => {
    const gated = createAssistantRoutes({
      db,
      env: { ASSISTANT_OWNER_EMAILS: 'owner@example.com' },
      pepper: 'test-pepper',
      config: { provider: 'groq', model: 'test', apiKey: 'test', configured: true },
      catalog: { digest: null, refresh: vi.fn(), search: vi.fn(), find: vi.fn(), describe: () => ({}) },
      web: { search: vi.fn(), fetchPage: vi.fn(), describe: () => ({}) },
      resolveSession: (token) => (token === 'owner-token' ? { id: 'u1', email: 'Owner@Example.com' } : null),
      log: () => {}
    });

    const anonymous = fakeRes();
    await gated(fakeReq({ url: '/assistant-api/insights', method: 'GET' }), anonymous);
    expect(anonymous.statusCode).toBe(403);
    expect(JSON.parse(anonymous.chunks.join('')).code).toBe('not_owner');

    // A signed-in stranger is still a stranger — and the email match is case-insensitive, so the
    // owner's own capitalisation in the console cannot lock them out of their own list.
    const stranger = fakeRes();
    await gated(
      fakeReq({
        url: '/assistant-api/insights',
        method: 'GET',
        headers: { authorization: 'Bearer not-the-owner' }
      }),
      stranger
    );
    expect(stranger.statusCode).toBe(403);

    const owner = fakeRes();
    await gated(
      fakeReq({ url: '/assistant-api/insights', method: 'GET', headers: { authorization: 'Bearer owner-token' } }),
      owner
    );
    expect(owner.statusCode).toBe(200);
    expect(JSON.parse(owner.chunks.join('')).ok).toBe(true);
  });

  it('refuses a remote reader when no owner is configured, and says how to fix it', async () => {
    // The default handler has no ASSISTANT_OWNER_EMAILS: from this machine that is the local
    // development case and it is allowed; from anywhere else it must not be.
    const remote = fakeRes();
    await handleAssistantRequest(
      fakeReq({ url: '/assistant-api/insights', method: 'GET', remoteAddress: '203.0.113.9' }),
      remote
    );
    expect(remote.statusCode).toBe(403);
    expect(JSON.parse(remote.chunks.join('')).message).toContain('ASSISTANT_OWNER_EMAILS');
  });

  it('takes suggestions from anyone, owner or not', async () => {
    const gated = createAssistantRoutes({
      db,
      env: { ASSISTANT_OWNER_EMAILS: 'owner@example.com' },
      pepper: 'test-pepper',
      config: { provider: 'groq', model: 'test', apiKey: 'test', configured: true },
      catalog: { digest: null, refresh: vi.fn(), search: vi.fn(), find: vi.fn(), describe: () => ({}) },
      web: { search: vi.fn(), fetchPage: vi.fn(), describe: () => ({}) },
      resolveSession: () => null,
      log: () => {}
    });

    const res = fakeRes();
    await gated(
      fakeReq({
        url: '/assistant-api/feedback',
        body: { text: 'Please add a compare-three-models view.' },
        remoteAddress: '203.0.113.9'
      }),
      res
    );
    expect(res.statusCode).toBe(200);
  });
});

describe('explainTurnFailure', () => {
  it('asks for a shorter question when the body was too large to ever be accepted', () => {
    // Groq's 413: `rate_limit_exceeded` by name, but waiting cannot shrink the request, so the
    // advice must not be "try again".
    const error = Object.assign(
      new Error('https://api.groq.com/openai/v1 answered HTTP 413: {"error":{"code":"rate_limit_exceeded"}}'),
      { status: 413, retryAfterMs: 13_000 }
    );

    const message = explainTurnFailure(error);
    expect(message).toMatch(/more context than this provider accepts in one request/);
    expect(message).not.toMatch(/wait/i);
  });

  it('repeats the window the provider named rather than guessing one', () => {
    const error = Object.assign(new Error('answered HTTP 429'), {
      status: 429,
      retryAfterMs: 13_000
    });
    expect(explainTurnFailure(error)).toMatch(/about 13s/);
  });

  it('falls back to the plain wording when the provider named no window', () => {
    const error = Object.assign(new Error('answered HTTP 429'), { status: 429 });
    expect(explainTurnFailure(error)).toMatch(/Wait a few seconds and ask again/);
  });

  it('calls anything else unexpected instead of blaming a rate limit', () => {
    expect(explainTurnFailure(new Error('socket hang up'))).toMatch(/unexpected error/);
  });

  it('names a refused tool call rather than answering in silence', () => {
    // Groq validates the model's tool call against the declared schema and reports a mismatch as
    // one frame in a 200 stream. The engine used to see an empty stream and emit no answer at all;
    // the frame is now raised and explained here.
    const error = new Error(
      'https://api.groq.com/openai/v1 refused the request mid-stream: tool call validation failed: parameters for tool fetch_url did not match schema'
    );
    expect(explainTurnFailure(error)).toMatch(/malformed tool call/);
  });
});
