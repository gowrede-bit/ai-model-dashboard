import { describe, expect, it } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createErrorStore, scrubSecrets, scrubStack, scrubUrl } from './errorLog.mjs';

/**
 * The error log.
 *
 * The important property is not that errors are recorded — it is that **nothing secret is**.
 * A provider that rejects a key routinely echoes the key back in the error body, and an
 * error log is exactly the place that would end up on a disk, in a backup, or in a log
 * aggregator. So the scrub is tested against the shapes that actually turn up.
 */
describe('scrubSecrets', () => {
  it('masks an OpenAI-style key', () => {
    const masked = scrubSecrets('request failed for sk-proj-abcdefghijklmnopqrstuvwxyz012345');
    expect(masked).not.toContain('abcdefghijklmnopqrstuvwxyz012345');
    expect(masked).toContain('[masked]');
  });

  it('masks a Groq-style key', () => {
    const masked = scrubSecrets('invalid key gsk_abcdefghijklmnop1234567890');
    expect(masked).not.toContain('abcdefghijklmnop1234567890');
  });

  it('masks a bearer token', () => {
    const masked = scrubSecrets('Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abcdefghij');
    expect(masked).not.toContain('eyJhbGciOiJIUzI1NiJ9');
  });

  it('masks a key in a labelled field', () => {
    const masked = scrubSecrets('{"api_key": "sk-abcdefghijklmnop"}');
    expect(masked).not.toContain('sk-abcdefghijklmnop');
  });

  it('masks a long opaque string even when nothing calls it a secret', () => {
    // The broad pattern is deliberate: a masked line is a small loss, a leaked key is not.
    const opaque = 'A'.repeat(48);
    expect(scrubSecrets(`token is ${opaque} here`)).not.toContain(opaque);
  });

  it('leaves an ordinary message alone', () => {
    const message = 'Cannot read properties of undefined (reading "map")';
    expect(scrubSecrets(message)).toBe(message);
  });
});

describe('scrubUrl', () => {
  it('drops the query string', () => {
    // A copied URL can carry anything in its query, and the path is what identifies the page.
    expect(scrubUrl('/app?model=claude-opus-5-5&token=secret')).toBe('/app');
  });

  it('drops the fragment', () => {
    expect(scrubUrl('/app#section')).toBe('/app');
  });

  it('scrubs a path that somehow carries a key', () => {
    expect(scrubUrl('/sk-abcdefghijklmnop/model')).not.toContain('abcdefghijklmnop');
  });
});

describe('scrubStack', () => {
  it('keeps the function name and the line, and drops the path', () => {
    const stack = '    at renderModel (https://example.com/assets/index-abc123.js:120:45)';
    const scrubbed = scrubStack(stack);
    expect(scrubbed).toContain('renderModel');
    expect(scrubbed).toContain('120:45');
    expect(scrubbed).not.toContain('https://example.com');
  });

  it('keeps only a bounded number of frames', () => {
    const stack = Array.from({ length: 40 }, (_, i) => `    at fn${i} (file.js:${i}:1)`).join('\n');
    expect(scrubStack(stack).split('\n').length).toBeLessThanOrEqual(12);
  });
});

describe('the error store', () => {
  it('records an error, scrubbed, and reads it back', async () => {
    const rootDir = await mkdtemp(join(tmpdir(), 'mp-errors-'));
    const store = createErrorStore({ rootDir });

    const record = await store.record({
      kind: 'error',
      message: 'failed with sk-abcdefghijklmnopqrst',
      source: 'https://example.com/app',
      url: '/app?token=abc',
      stack: '    at fn (https://example.com/assets/x.js:1:2)',
      userAgent: 'Mozilla/5.0'
    });

    expect(record.id).toBeTruthy();
    expect(record.message).not.toContain('abcdefghijklmnopqrst');
    expect(record.url).toBe('/app');
    expect(record.stack).not.toContain('https://example.com');

    const all = await store.readAll();
    expect(all.length).toBe(1);
    expect(all[0].message).not.toContain('abcdefghijklmnopqrst');

    // The file on disk must be scrubbed too — that is the copy that ends up in a backup.
    const raw = await readFile(store.logFile, 'utf8');
    expect(raw).not.toContain('abcdefghijklmnopqrst');
  });

  it('counts errors and the ones in the last hour', async () => {
    const rootDir = await mkdtemp(join(tmpdir(), 'mp-errors-'));
    const store = createErrorStore({ rootDir });

    await store.record({ message: 'one' });
    await store.record({ message: 'two' });

    const summary = store.summary();
    expect(summary.total).toBe(2);
    expect(summary.lastHour).toBe(2);
  });

  it('keeps serving when the log cannot be written', async () => {
    // A path that cannot be a directory: the write must fail, and the record must still be
    // returned. A site that cannot write its log still has to serve its pages.
    const store = createErrorStore({ rootDir: '/dev/null/nope' });
    const record = await store.record({ message: 'still recorded' });
    expect(record.id).toBeTruthy();
    expect(record.message).toBe('still recorded');
  });
});
