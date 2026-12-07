import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { handleApiRequest } from './api.mjs';

/**
 * The `/api/telemetry` route has two shapes on purpose.
 *
 * The batched `{ ok, probes }` body is what every existing caller gets and keeps working. Sending
 * `Accept: application/x-ndjson` opts into one line per gateway, flushed as each answers, which is
 * what lets the grid fill in across a sweep instead of updating once at the end.
 *
 * These run against the real handler with a stubbed `fetch`, so they pin the route rather than a
 * copy of it. Plain JavaScript for the same reason the modules are `.mjs`.
 */

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

/** Enough of an `IncomingMessage` for the handler: headers, method, and an async body. */
function fakeReq({ url, method = 'POST', headers = {}, body }) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  return {
    url,
    method,
    headers: { host: 'localhost', ...headers },
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk;
    }
  };
}

/** Captures everything written, including the fact that nothing set a content-length. */
function fakeRes() {
  return {
    statusCode: null,
    headers: null,
    chunks: [],
    ended: false,
    writableEnded: false,
    destroyed: false,
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers;
      return this;
    },
    write(chunk) {
      this.chunks.push(String(chunk));
      return true;
    },
    end(chunk) {
      if (chunk) this.chunks.push(String(chunk));
      this.ended = true;
      this.writableEnded = true;
      return this;
    }
  };
}

const okGateway = () => new Response('{}', { status: 200 });

const targets = { openai: 'https://status.openai.com/api/v2/status.json', groq: 'https://api.groq.com/openai/v1/models' };

describe('POST /api/telemetry', () => {
  it('streams one line per gateway when the client asks for ndjson', async () => {
    globalThis.fetch = vi.fn(async () => okGateway());

    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/telemetry', headers: { accept: 'application/x-ndjson' }, body: { targets } }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('ndjson');
    // No content-length is what makes the response chunked and therefore genuinely incremental.
    expect(res.headers['content-length']).toBeUndefined();
    expect(res.ended).toBe(true);

    const lines = res.chunks
      .join('')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));

    expect(lines[0]).toEqual({ ok: true, streaming: true, total: 2 });
    expect(lines.filter((line) => line.probe).map((line) => line.probe.providerId)).toEqual([
      'openai',
      'groq'
    ]);
    expect(lines.at(-1)).toEqual({ done: true, count: 2 });
  });

  it('answers with a single batched body when no stream is requested', async () => {
    globalThis.fetch = vi.fn(async () => okGateway());

    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/telemetry', body: { targets } }), res);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/json');

    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.ok).toBe(true);
    expect(Object.keys(payload.probes)).toEqual(['openai', 'groq']);
    expect(payload.probes.openai.latencyMs).toBeGreaterThanOrEqual(1);
  });

  it('refuses a request from a page we did not invite', async () => {
    globalThis.fetch = vi.fn(async () => okGateway());

    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/telemetry', headers: { origin: 'https://evil.example' }, body: { targets } }),
      res
    );

    expect(res.statusCode).toBe(403);
  });
});

/**
 * The gateway round-trip history.
 *
 * The one `/api/*` route that answers a public host, because it reads measurements the server has
 * already taken and nothing else. What matters here is that it stays read-only, that it clamps the
 * window it is asked for, and that the routes which *spend* the machine's credit stay closed.
 */
describe('GET /api/telemetry/history', () => {
  const history = {
    gateways: { openrouter: [{ at: '2026-11-28T06:00:00.000Z', ms: 412 }] },
    sampleCount: 1,
    oldestAt: '2026-11-28T06:00:00.000Z',
    newestAt: '2026-11-28T06:00:00.000Z'
  };

  it('answers a public host, because it only reads what was already measured', async () => {
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/telemetry/history', method: 'GET', headers: { host: 'site.example' } }),
      res,
      { readRttHistory: () => history }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.ok).toBe(true);
    expect(payload.gateways.openrouter[0].ms).toBe(412);
  });

  it('clamps the window and the depth it is asked for', async () => {
    const seen = [];
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/telemetry/history?hours=99999&limit=0', method: 'GET' }),
      res,
      {
        readRttHistory: (options) => {
          seen.push(options);
          return history;
        }
      }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.hours).toBe(24 * 30);
    expect(payload.limit).toBe(1);
    expect(seen[0].limit).toBe(1);
  });

  it('publishes the server\'s verdict on each gateway beside the round trips', async () => {
    // The reader's browser cannot always reach a gateway — some block a cross-origin read — and
    // the models on those gateways sat in "Status unknown" while the site had measured them.
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/telemetry/history', method: 'GET', headers: { host: 'site.example' } }),
      res,
      {
        readRttHistory: () => history,
        readGatewayStates: () => ({
          groq: { status: 'operational', latencyMs: 143, httpCode: 200, day: '2026-12-07' }
        })
      }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.states.groq.status).toBe('operational');
    expect(payload.states.groq.day).toBe('2026-12-07');
  });

  it('says so plainly when the server has no history to give', async () => {
    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/telemetry/history', method: 'GET' }), res);
    expect(res.statusCode).toBe(503);
  });

  it('leaves the routes that spend the machine credit closed to the public', async () => {
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/health', method: 'GET', headers: { host: 'site.example' } }),
      res
    );
    expect(res.statusCode).toBe(403);
  });
});

/**
 * The measured generations: time-to-first-token and tokens per second.
 *
 * Public for the same reason as the gateway history — it reads what the server has already
 * measured, holds no key, and spends nothing on the way out. The `outcomes` block is what tells
 * a reader why a chart is empty: the provider's own words, per target.
 */
describe('GET /api/inference/history', () => {
  const history = {
    samples: {
      'groq-gpt-oss-120b': [
        { at: '2026-11-28T06:00:00.000Z', ttftMs: 870, totalMs: 1500, outputTokens: 64 }
      ]
    },
    sampleCount: 1,
    oldestAt: '2026-11-28T06:00:00.000Z',
    newestAt: '2026-11-28T06:00:00.000Z'
  };

  it('answers a public host with the samples and the last outcome per target', async () => {
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/inference/history', method: 'GET', headers: { host: 'site.example' } }),
      res,
      {
        readInferenceHistory: () => history,
        inferenceOutcomes: () => ({
          'gemini-2.5-flash': { status: 'refused', reason: 'HTTP 429: quota exceeded' }
        })
      }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.ok).toBe(true);
    expect(payload.samples['groq-gpt-oss-120b'][0].ttftMs).toBe(870);
    expect(payload.outcomes['gemini-2.5-flash'].status).toBe('refused');
  });

  it('clamps the window and the depth it is asked for', async () => {
    const seen = [];
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/inference/history?hours=0&limit=99999', method: 'GET' }),
      res,
      {
        readInferenceHistory: (options) => {
          seen.push(options);
          return history;
        }
      }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.hours).toBe(1);
    expect(payload.limit).toBe(200);
    expect(seen[0].limit).toBe(200);
  });

  it('says so plainly when the server has no measurements to give', async () => {
    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/inference/history', method: 'GET' }), res);
    expect(res.statusCode).toBe(503);
  });
});

/**
 * The machine key vault's HTTP surface.
 *
 * This is the route that makes a key entered in Chrome show up in Firefox on the same laptop, so
 * the thing to pin is that a save is visible to the next reader and that a removed key is really
 * gone. Every case points the vault at a temporary directory — a test that overwrote the
 * developer's real keys would be worse than no test.
 */
describe('/api/keys', () => {
  const savedDir = process.env.MODELPULSE_VAULT_DIR;
  const dirs = [];

  beforeEach(() => {
    const dir = mkdtempSync(join(tmpdir(), 'modelpulse-api-vault-'));
    dirs.push(dir);
    process.env.MODELPULSE_VAULT_DIR = dir;
  });

  afterEach(() => {
    if (savedDir === undefined) delete process.env.MODELPULSE_VAULT_DIR;
    else process.env.MODELPULSE_VAULT_DIR = savedDir;

    while (dirs.length > 0) rmSync(dirs.pop(), { recursive: true, force: true });
  });

  it('starts empty rather than failing when nothing has been saved', async () => {
    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/keys', method: 'GET' }), res);

    expect(res.statusCode).toBe(200);
    // `exists: false` is what tells the client to seed this vault from its own copy. Reporting it
    // as an existing empty vault would make a first run silently discard the user's keys.
    expect(JSON.parse(res.chunks.join(''))).toEqual({
      ok: true,
      keys: {},
      providers: [],
      exists: false
    });
  });

  it('hands the saved keys back to the next browser', async () => {
    const put = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      put
    );
    expect(JSON.parse(put.chunks.join(''))).toEqual({ ok: true, providers: ['groq'] });

    // The read is the whole point: this is what a second browser does on load.
    const get = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/keys', method: 'GET' }), get);
    expect(JSON.parse(get.chunks.join('')).keys).toEqual({ groq: 'gsk_abc' });
  });

  it('replaces the set, so a key the UI dropped does not come back', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc', openai: 'sk-x' } } }),
      fakeRes()
    );
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    const get = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/keys', method: 'GET' }), get);
    expect(JSON.parse(get.chunks.join('')).providers).toEqual(['groq']);
  });

  it('still reports the vault as existing after every key is removed', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );
    await handleApiRequest(fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: {} } }), fakeRes());

    const get = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/keys', method: 'GET' }), get);

    // "Empty" and "never written" must stay distinguishable, or the next browser to load seeds
    // the vault from its own copy and the keys the user just deleted come straight back.
    const body = JSON.parse(get.chunks.join(''));
    expect(body.keys).toEqual({});
    expect(body.exists).toBe(true);
  });

  it('rejects a keys payload that is not an object', async () => {
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: ['groq'] } }),
      res
    );

    expect(res.statusCode).toBe(400);
  });

  it('refuses to hand the vault to a page we did not invite', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'GET', headers: { origin: 'https://evil.example' } }),
      res
    );

    expect(res.statusCode).toBe(403);
    // Not merely a 403 header — the body must not carry the key.
    expect(res.chunks.join('')).not.toContain('gsk_abc');
  });

  it('reports vault keys on /api/health, separately from .env', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/health', method: 'GET' }), res);

    const body = JSON.parse(res.chunks.join(''));
    expect(body.vaultKeyProviders).toEqual(['groq']);
    // Names only. The credential itself never rides on the health check.
    expect(res.chunks.join('')).not.toContain('gsk_abc');
  });
});

/**
 * The revision route.
 *
 * This is what an already-open browser polls to discover that another browser saved a key. Two
 * properties matter: the fingerprint has to *move* when the vault changes, or a live update never
 * fires, and it must not carry the key, because it is the request that runs on a timer forever.
 */
describe('GET /api/keys/revision', () => {
  const savedDir = process.env.MODELPULSE_VAULT_DIR;
  const dirs = [];

  beforeEach(() => {
    const dir = mkdtempSync(join(tmpdir(), 'modelpulse-api-rev-'));
    dirs.push(dir);
    process.env.MODELPULSE_VAULT_DIR = dir;
  });

  afterEach(() => {
    if (savedDir === undefined) delete process.env.MODELPULSE_VAULT_DIR;
    else process.env.MODELPULSE_VAULT_DIR = savedDir;

    while (dirs.length > 0) rmSync(dirs.pop(), { recursive: true, force: true });
  });

  async function revision() {
    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/keys/revision', method: 'GET' }), res);
    expect(res.statusCode).toBe(200);
    return JSON.parse(res.chunks.join(''));
  }

  it('answers a fingerprint, not the keys', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    const body = await revision();

    expect(typeof body.revision).toBe('string');
    expect(body.keys).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('gsk_abc');
  });

  it('moves when a key is saved, which is what triggers the live update', async () => {
    const before = (await revision()).revision;

    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    expect((await revision()).revision).not.toBe(before);
  });

  it('holds still when nothing changed', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_abc' } } }),
      fakeRes()
    );

    // A fingerprint that drifted between two identical reads would make every open page re-adopt
    // on a timer, forever, for no reason.
    expect((await revision()).revision).toBe((await revision()).revision);
  });
});

/**
 * The local-only host guard.
 *
 * `originIsLocal` answers "did a local page send this", which is not the same as "is this a local
 * request" — **a same-origin GET carries no `Origin` header at all**. Measured on the production
 * server: a request carrying `Host: my-modelpulse.example.com` and no `Origin` was handed the whole
 * vault. Publishing the app with `server/` would therefore have served one visitor's keys to the
 * next.
 *
 * `Host` cannot be left out and a browser cannot forge it, so requiring loopback there is the guard
 * that survives deployment. These cases pin it on **every** route, because a service that is only
 * safe in the routes someone remembered to guard is not safe.
 */
describe('the local-only host guard', () => {
  const savedDir = process.env.MODELPULSE_VAULT_DIR;
  const dirs = [];

  const ROUTES = [
    ['GET', '/api/health'],
    ['GET', '/api/keys'],
    ['GET', '/api/keys/revision'],
    ['PUT', '/api/keys'],
    ['POST', '/api/telemetry'],
    ['POST', '/api/measure']
  ];

  beforeEach(() => {
    const dir = mkdtempSync(join(tmpdir(), 'modelpulse-api-host-'));
    dirs.push(dir);
    process.env.MODELPULSE_VAULT_DIR = dir;
  });

  afterEach(() => {
    if (savedDir === undefined) delete process.env.MODELPULSE_VAULT_DIR;
    else process.env.MODELPULSE_VAULT_DIR = savedDir;

    while (dirs.length > 0) rmSync(dirs.pop(), { recursive: true, force: true });
  });

  it('refuses every route when the request is addressed to a public host', async () => {
    for (const [method, url] of ROUTES) {
      const res = fakeRes();
      await handleApiRequest(
        fakeReq({ url, method, headers: { host: 'my-modelpulse.example.com' }, body: {} }),
        res
      );

      // Reported per route, so a failure names the route that leaked rather than just "403s differ".
      expect({ method, url, status: res.statusCode }).toEqual({ method, url, status: 403 });
    }
  });

  it('does not leak a key in the refusal', async () => {
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'PUT', body: { keys: { groq: 'gsk_must_not_leak' } } }),
      fakeRes()
    );

    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/keys', method: 'GET', headers: { host: 'my-modelpulse.example.com' } }),
      res
    );

    expect(res.statusCode).toBe(403);
    expect(res.chunks.join('')).not.toContain('gsk_must_not_leak');
  });

  it('accepts the loopback names the app is actually served on', async () => {
    for (const host of ['localhost:5180', '127.0.0.1:5180', '[::1]:5180', 'localhost']) {
      const res = fakeRes();
      await handleApiRequest(fakeReq({ url: '/api/health', method: 'GET', headers: { host } }), res);

      expect({ host, status: res.statusCode }).toEqual({ host, status: 200 });
    }
  });

  it('refuses a request with no Host header at all', async () => {
    // HTTP/1.0, or a hand-rolled client. Absent is not the same as local, so it is refused.
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/health', method: 'GET', headers: { host: undefined } }),
      res
    );

    expect(res.statusCode).toBe(403);
  });

  it('still refuses a foreign Origin, even on a local host', async () => {
    // The two guards are independent: one asks where the request was addressed, the other who sent
    // it. Neither replaces the other.
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({
        url: '/api/keys',
        method: 'GET',
        headers: { host: 'localhost:5180', origin: 'https://evil.example' }
      }),
      res
    );

    expect(res.statusCode).toBe(403);
  });
});

/**
 * The provider uptime history, as JSON.
 *
 * The status page's bars are a drawing of this table. A reader with a terminal should be able
 * to check one against the other, so the route is public — and it must never claim a day that
 * was not measured.
 */
describe('GET /api/status', () => {
  it('answers a public host with the same history the page draws', async () => {
    const history = new Map([
      ['openai', [{ day: '2026-11-28', status: 'operational', latencyMs: 200, worstStatus: 'operational' }]]
    ]);

    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/status?days=30', method: 'GET', headers: { host: 'site.example' } }),
      res,
      { readStatusHistory: () => history }
    );

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.ok).toBe(true);
    expect(payload.days).toBe(30);
    expect(payload.providers.openai[0].day).toBe('2026-11-28');
    expect(payload.providers.openai[0].latencyMs).toBe(200);
    expect(payload.feed).toBe('/status/rss.xml');
  });

  it('clamps the window it is asked for', async () => {
    const res = fakeRes();
    await handleApiRequest(
      fakeReq({ url: '/api/status?days=0', method: 'GET' }),
      res,
      { readStatusHistory: () => new Map() }
    );

    const payload = JSON.parse(res.chunks.join(''));
    expect(payload.days).toBe(1);
  });

  it('says so plainly when the server has no history to give', async () => {
    const res = fakeRes();
    await handleApiRequest(fakeReq({ url: '/api/status', method: 'GET' }), res);
    expect(res.statusCode).toBe(503);
  });
});
