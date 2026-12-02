import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { createCommunityDecisionRoutes } from './routes.mjs';
import { createCommunityDecisionStore } from './store.mjs';

const PEPPER = 'test-pepper-that-is-long-enough';

function fakeReq({ url, method = 'GET', headers = {}, body, remoteAddress = '203.0.113.10' }) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  return {
    url,
    method,
    headers: { host: 'localhost', ...headers },
    socket: { remoteAddress },
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk;
    }
  };
}

function fakeRes() {
  return {
    statusCode: null,
    headers: null,
    responseHeaders: {},
    chunks: [],
    writableEnded: false,
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers;
    },
    setHeader(name, value) {
      this.responseHeaders[name.toLowerCase()] = value;
    },
    end(body) {
      if (body !== undefined) this.chunks.push(String(body));
      this.writableEnded = true;
    },
    json() {
      return JSON.parse(this.chunks.join(''));
    }
  };
}

function setup({ env = {}, resolveSession = null } = {}) {
  const db = new DatabaseSync(':memory:');
  const store = createCommunityDecisionStore({ db, pepper: PEPPER });
  const decision = store.createDecision({
    question: 'Which technical guide should AI Model Pulse publish next?',
    options: [
      { id: 'evals', label: 'Evaluation engineering' },
      { id: 'routing', label: 'Reliable model routing' }
    ],
    category: 'editorial',
    closesAt: new Date(Date.now() + 7 * 86400000)
  });
  const handle = createCommunityDecisionRoutes({
    db,
    pepper: PEPPER,
    env,
    resolveSession,
    isLoopback: () => false,
    log: () => {}
  });
  return { db, store, decision, handle };
}

describe('community decision routes', () => {
  it('ignores requests outside its prefix', async () => {
    const { handle } = setup();
    const res = fakeRes();
    expect(await handle(fakeReq({ url: '/api/health' }), res)).toBe(false);
  });

  it('returns the current decision and public totals', async () => {
    const { handle, decision } = setup();
    const res = fakeRes();
    expect(await handle(fakeReq({ url: '/community-api/decision' }), res)).toBe(true);
    expect(res.statusCode).toBe(200);
    expect(res.json().decision.id).toBe(decision.id);
    expect(res.json().hasVoted).toBe(false);
  });

  it('records an anonymous vote and returns a signed HttpOnly cookie', async () => {
    const { handle } = setup();
    const res = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { optionId: 'evals' }
    }), res);
    expect(res.statusCode).toBe(200);
    expect(res.json().decision.totalVotes).toBe(1);
    expect(res.headers['set-cookie']).toContain('mp_grow_vote=');
    expect(res.headers['set-cookie']).toContain('HttpOnly');
    expect(res.headers['set-cookie']).toContain('SameSite=Lax');
  });

  it('refuses a second vote from the same anonymous cookie', async () => {
    const { handle } = setup();
    const first = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { optionId: 'evals' }
    }), first);
    const cookie = first.headers['set-cookie'].split(';')[0];
    const second = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: { optionId: 'routing' }
    }), second);
    expect(second.statusCode).toBe(409);
    expect(second.json().code).toBe('already_voted');
  });

  it('allows a different anonymous cookie to vote', async () => {
    const { handle } = setup();
    const first = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { optionId: 'evals' }
    }), first);
    const second = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { optionId: 'routing' }
    }), second);
    expect(second.statusCode).toBe(200);
    expect(second.json().decision.totalVotes).toBe(2);
  });

  it('uses one vote per signed-in account', async () => {
    const resolveSession = (token) => token === 'owner-token'
      ? { id: 'user-1', email: 'owner@example.com' }
      : null;
    const { handle } = setup({ resolveSession });
    const first = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { authorization: 'Bearer owner-token', 'content-type': 'application/json' },
      body: { optionId: 'evals' }
    }), first);
    expect(first.statusCode).toBe(200);
    expect(first.headers['set-cookie']).toBeUndefined();
    const second = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { authorization: 'Bearer owner-token', 'content-type': 'application/json' },
      body: { optionId: 'routing' }
    }), second);
    expect(second.statusCode).toBe(409);
  });

  it('refuses a cross-origin vote', async () => {
    const { handle } = setup();
    const res = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
      body: { optionId: 'evals' }
    }), res);
    expect(res.statusCode).toBe(403);
    expect(res.json().code).toBe('origin_not_allowed');
  });

  it('requires JSON for a vote', async () => {
    const { handle } = setup();
    const res = fakeRes();
    await handle(fakeReq({
      url: '/community-api/vote',
      method: 'POST',
      body: { optionId: 'evals' }
    }), res);
    expect(res.statusCode).toBe(415);
  });

  it('keeps decision administration owner-only', async () => {
    const resolveSession = (token) => token === 'owner-token'
      ? { id: 'owner-1', email: 'owner@example.com' }
      : null;
    const { handle } = setup({
      env: { COMMUNITY_DECISION_OWNER_EMAILS: 'owner@example.com' },
      resolveSession
    });
    const refused = fakeRes();
    await handle(fakeReq({
      url: '/community-api/admin/decision',
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: {
        question: 'Which format?',
        options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]
      }
    }), refused);
    expect(refused.statusCode).toBe(403);

    const accepted = fakeRes();
    await handle(fakeReq({
      url: '/community-api/admin/decision',
      method: 'POST',
      headers: {
        authorization: 'Bearer owner-token',
        'content-type': 'application/json'
      },
      body: {
        question: 'Which format?',
        options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
        category: 'format'
      }
    }), accepted);
    expect(accepted.statusCode).toBe(201);
    expect(accepted.json().decision.category).toBe('format');
  });
});
