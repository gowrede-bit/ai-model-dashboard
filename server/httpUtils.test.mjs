import { describe, expect, it } from 'vitest';
import { gunzipSync } from 'node:zlib';
import { canonicalPathname, acceptsGzip, compressBody, sendJson } from './httpUtils.mjs';

describe('canonicalPathname', () => {
  it('removes the trailing slash from indexable pages', () => {
    expect(canonicalPathname('/models/gpt-5/')).toBe('/models/gpt-5');
    expect(canonicalPathname('/compare/gpt-5-vs-claude-sonnet-5-5/')).toBe(
      '/compare/gpt-5-vs-claude-sonnet-5-5'
    );
    expect(canonicalPathname('/privacy/')).toBe('/privacy');
    expect(canonicalPathname('/models/gpt-5///')).toBe('/models/gpt-5');
  });

  it('leaves the root and already-canonical paths alone', () => {
    expect(canonicalPathname('/')).toBeNull();
    expect(canonicalPathname('/models/gpt-5')).toBeNull();
    expect(canonicalPathname('/privacy')).toBeNull();
  });

  it('does not rewrite API or asset prefixes', () => {
    for (const pathname of [
      '/api/',
      '/api/telemetry/',
      '/auth-api/',
      '/assistant-api/',
      '/community-api/',
      '/proxy/',
      '/v1/',
      '/assets/'
    ]) {
      expect(canonicalPathname(pathname), pathname).toBeNull();
    }
  });

  it('ignores non-strings', () => {
    expect(canonicalPathname(undefined)).toBeNull();
    expect(canonicalPathname(null)).toBeNull();
  });
});

/**
 * Compression.
 *
 * The bundle the reader downloads before the app is usable is over two megabytes of text, and
 * it grows with the catalogue — so an uncompressed response turns every new model into a
 * slower first load. These checks pin the two halves of that: the bytes really are compressed,
 * and a reader that cannot read them is never sent them.
 */
describe('compressing the responses', () => {
  const big = 'const answer = 42;\n'.repeat(400);

  it('reads the reader\'s accept-encoding', () => {
    expect(acceptsGzip({ headers: { 'accept-encoding': 'gzip, deflate, br' } })).toBe(true);
    expect(acceptsGzip({ headers: { 'accept-encoding': 'br, gzip;q=1.0' } })).toBe(true);
    expect(acceptsGzip({ headers: { 'accept-encoding': 'br' } })).toBe(false);
    expect(acceptsGzip({ headers: {} })).toBe(false);
    expect(acceptsGzip(undefined)).toBe(false);
  });

  it('compresses a text body when the reader can read it', async () => {
    const compressed = await compressBody(
      Buffer.from(big),
      'text/javascript; charset=utf-8',
      { headers: { 'accept-encoding': 'gzip' } }
    );
    expect(compressed).not.toBeNull();
    expect(gunzipSync(compressed).toString('utf8')).toBe(big);
    // The point of the whole thing: fewer bytes on the wire.
    expect(compressed.length).toBeLessThan(big.length / 4);
  });

  it('leaves the body alone when the reader cannot read gzip', async () => {
    expect(
      await compressBody(Buffer.from(big), 'text/javascript', { headers: { 'accept-encoding': 'br' } })
    ).toBeNull();
  });

  it('leaves a binary body alone', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(
      await compressBody(png, 'image/png', { headers: { 'accept-encoding': 'gzip' } })
    ).toBeNull();
  });

  it('writes a JSON response with the length of the bytes it sends', async () => {
    const sent = [];
    const res = {
      req: { headers: { 'accept-encoding': 'gzip' } },
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      end(body) { sent.push(body); }
    };
    await sendJson(res, 200, { ok: true, note: big });
    expect(sent).toHaveLength(1);
    expect(res.headers['content-encoding']).toBe('gzip');
    expect(res.headers['content-length']).toBe(sent[0].length);
    expect(res.headers.vary).toBe('Accept-Encoding');
    expect(JSON.parse(gunzipSync(sent[0]).toString('utf8')).note).toBe(big);
  });

  it('writes the JSON unchanged for a reader that cannot read gzip', async () => {
    const sent = [];
    const res = {
      req: { headers: { 'accept-encoding': 'identity' } },
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      end(body) { sent.push(body); }
    };
    await sendJson(res, 200, { ok: true });
    expect(res.headers['content-encoding']).toBeUndefined();
    expect(res.headers['content-length']).toBe(sent[0].length);
    expect(JSON.parse(sent[0].toString('utf8'))).toEqual({ ok: true });
  });
});
