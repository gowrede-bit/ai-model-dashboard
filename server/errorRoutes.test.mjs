import { describe, expect, it } from 'vitest';
import { createErrorRoutes, createRateLimiter, originMatchesHost } from './errorRoutes.mjs';

/**
 * The error-report routes.
 *
 * The guards are the point. A report endpoint that accepts anything from anywhere is a way
 * to fill the operator's disk and to have someone else's page content written into their
 * log, so the same-origin rule and the rate limit are tested rather than assumed.
 */

/** A minimal request and response pair, enough for the route handler. */
function makeReq({ url = '/error-api/report', method = 'POST', headers = {}, origin, body } = {}) {
  const all = { ...headers };
  if (origin !== undefined) all.origin = origin;

  // The body is an async iterable, which is what `readJsonBody` consumes.
  const payload = body === undefined ? '' : JSON.stringify(body);
  const stream = (async function* () {
    if (payload) yield Buffer.from(payload, 'utf8');
  })();

  return {
    url,
    method,
    headers: all,
    socket: { remoteAddress: '203.0.113.10' },
    [Symbol.asyncIterator]: () => stream[Symbol.asyncIterator]()
  };
}

function makeRes() {
  const state = { status: 0, body: null, headers: {} };
  return {
    state,
    writeHead(status, headers) {
      state.status = status;
      state.headers = headers ?? {};
    },
    end(body) {
      state.body = body;
    }
  };
}

describe('originMatchesHost', () => {
  it('accepts a same-origin request', () => {
    const req = makeReq({ origin: 'https://modelpulse.ai', headers: { host: 'modelpulse.ai' } });
    expect(originMatchesHost(req)).toBe(true);
  });

  it('rejects a request from another site', () => {
    const req = makeReq({ origin: 'https://evil.example', headers: { host: 'modelpulse.ai' } });
    expect(originMatchesHost(req)).toBe(false);
  });

  it('accepts a request with no origin, which is the owner polling', () => {
    const req = makeReq({ headers: { host: 'modelpulse.ai' } });
    expect(originMatchesHost(req)).toBe(true);
  });

  it('rejects a request with a malformed origin', () => {
    const req = makeReq({ origin: 'not a url', headers: { host: 'modelpulse.ai' } });
    expect(originMatchesHost(req)).toBe(false);
  });
});

describe('createRateLimiter', () => {
  it('allows up to the limit and then refuses', () => {
    const allow = createRateLimiter({ max: 3, windowMs: 60_000 });
    expect(allow('a')).toBe(true);
    expect(allow('a')).toBe(true);
    expect(allow('a')).toBe(true);
    expect(allow('a')).toBe(false);
  });

  it('counts each address separately', () => {
    const allow = createRateLimiter({ max: 1, windowMs: 60_000 });
    expect(allow('a')).toBe(true);
    expect(allow('b')).toBe(true);
    expect(allow('a')).toBe(false);
  });
});

describe('the error routes', () => {
  it('ignores paths outside its prefix', async () => {
    const routes = createErrorRoutes({ store: { record: async () => ({}), recent: () => [], summary: () => ({}) } });
    const res = makeRes();
    expect(await routes.handleErrorRequest(makeReq({ url: '/api/health' }), res)).toBe(false);
  });

  it('refuses a report from another origin', async () => {
    let recorded = 0;
    const routes = createErrorRoutes({
      store: { record: async () => { recorded += 1; return {}; }, recent: () => [], summary: () => ({}) }
    });
    const res = makeRes();
    const handled = await routes.handleErrorRequest(
      makeReq({ origin: 'https://evil.example', headers: { host: 'modelpulse.ai' } }),
      res
    );
    expect(handled).toBe(true);
    expect(res.state.status).toBe(403);
    expect(recorded).toBe(0);
  });

  it('accepts a same-origin report and stores it', async () => {
    const records = [];
    const routes = createErrorRoutes({
      store: {
        record: async (entry) => { records.push(entry); return { id: 'x' }; },
        recent: () => [],
        summary: () => ({})
      }
    });
    const res = makeRes();
    const handled = await routes.handleErrorRequest(
      makeReq({
        origin: 'https://modelpulse.ai',
        headers: { host: 'modelpulse.ai' },
        body: { message: 'it broke' }
      }),
      res
    );
    expect(handled).toBe(true);
    expect(res.state.status).toBe(202);
    expect(records.length).toBe(1);
  });
});
