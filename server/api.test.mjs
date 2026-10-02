import { afterEach, describe, expect, it, vi } from 'vitest';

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
