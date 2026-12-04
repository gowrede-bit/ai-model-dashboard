import { describe, expect, it } from 'vitest';
import { gunzipSync } from 'node:zlib';
import {
  canonicalPathname,
  acceptsGzip,
  compressBody,
  contentTypeFor,
  mergeVary,
  sendJson
} from './httpUtils.mjs';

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
 * The content type of a served file.
 *
 * The extension decides it — and a file whose extension is not in the table used to be served
 * as `application/octet-stream`. That is how the sitemap and the changelog feed went out: a
 * crawler is told to download them rather than read them, and the feed's own type is the one
 * thing that says what it is.
 */
describe('the content type of a served file', () => {
  it('names the type the extension implies', () => {
    expect(contentTypeFor('/index.html')).toBe('text/html; charset=utf-8');
    expect(contentTypeFor('/assets/App-abc.js')).toBe('text/javascript; charset=utf-8');
    expect(contentTypeFor('/assets/App-abc.css')).toBe('text/css; charset=utf-8');
    expect(contentTypeFor('/llms.txt')).toBe('text/plain; charset=utf-8');
    expect(contentTypeFor('/robots.txt')).toBe('text/plain; charset=utf-8');
    expect(contentTypeFor('/favicon.svg')).toBe('image/svg+xml');
    expect(contentTypeFor('/icon.png')).toBe('image/png');
  });

  it('names the sitemap XML and the feed RSS', () => {
    expect(contentTypeFor('/sitemap.xml')).toBe('application/xml; charset=utf-8');
    expect(contentTypeFor('/rss/changelog.xml')).toBe('application/rss+xml; charset=utf-8');
  });

  it('reads a path with Windows separators', () => {
    expect(contentTypeFor('\\rss\\changelog.xml')).toBe('application/rss+xml; charset=utf-8');
  });

  it('falls back to a binary type for something it does not know', () => {
    expect(contentTypeFor('/fonts/LICENSES.md')).toBe('text/markdown; charset=utf-8');
    expect(contentTypeFor('/data/blob.bin')).toBe('application/octet-stream');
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

  it('compresses a feed, which is one of the largest documents the site serves', async () => {
    const feed = '<?xml version="1.0"?><rss><channel><title>x</title></channel></rss>'.repeat(60);
    const compressed = await compressBody(
      Buffer.from(feed),
      'application/rss+xml; charset=utf-8',
      { headers: { 'accept-encoding': 'gzip' } }
    );
    expect(compressed).not.toBeNull();
    expect(gunzipSync(compressed).toString('utf8')).toBe(feed);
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

/**
 * The `vary` header.
 *
 * A response can vary for more than one reason — the CORS routes vary on `Origin`, and a
 * compressed response varies on `Accept-Encoding` — and `writeHead` **replaces** a header set
 * earlier with `setHeader` rather than merging it. So the two reasons have to be joined by
 * hand, or the compression silently drops `Origin` from the `vary` of a CORS route, and a cache
 * in front of the server is then free to hand one origin's answer to another.
 */
describe('the vary header', () => {
  const big = 'const answer = 42;\n'.repeat(400);

  it('names the reason when there is no other one', () => {
    expect(mergeVary(null, 'Accept-Encoding')).toBe('Accept-Encoding');
    expect(mergeVary({}, 'Accept-Encoding')).toBe('Accept-Encoding');
  });

  it('keeps a reason that was already set', () => {
    const res = { getHeader: () => 'Origin' };
    expect(mergeVary(res, 'Accept-Encoding')).toBe('Origin, Accept-Encoding');
  });

  it('does not repeat a reason it already carries', () => {
    const res = { getHeader: () => 'Accept-Encoding' };
    expect(mergeVary(res, 'Accept-Encoding')).toBe('Accept-Encoding');
  });

  it('reads a header set as a list', () => {
    const res = { getHeader: () => ['Origin', 'Accept-Encoding'] };
    expect(mergeVary(res, 'Accept-Encoding')).toBe('Origin, Accept-Encoding');
  });

  it('carries both reasons on a compressed JSON response', async () => {
    const sent = [];
    const res = {
      req: { headers: { 'accept-encoding': 'gzip' } },
      getHeader: () => 'Origin',
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      end(body) { sent.push(body); }
    };
    await sendJson(res, 200, { ok: true, note: big });
    expect(res.headers.vary).toBe('Origin, Accept-Encoding');
  });
});
