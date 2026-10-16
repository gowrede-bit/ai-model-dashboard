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
    expect(JSON.parse(res.chunks.join(''))).toEqual({ ok: true, keys: {}, providers: [] });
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
