/**
 * The error log: what broke, where, and when.
 *
 * ## Why this is self-hosted
 *
 * The site's whole claim is that nothing about the reader leaves their machine, and the
 * privacy page says so in plain words. Handing JavaScript errors to a third-party service would
 * break that promise on the pages where it matters most — the ones that are already showing a
 * failure — and it would ship the reader's browser details, the URL they were on and often the
 * text of the error to a company the reader never chose.
 *
 * So errors go to a file on the machine that runs the site. The owner reads them; the reader's
 * browser is never contacted by anything but the site itself.
 *
 * ## What is deliberately NOT recorded
 *
 * - **The URL's query string.** A reader who deep-links `?model=…` or `?compare=…` puts model
 *   ids there, which is harmless, but a copied URL can also carry a session token in a
 *   fragment-shaped mistake. The path is kept; the query is dropped.
 * - **The message, in full.** An error message can contain anything the program put in it,
 *   including a key that a provider echoed back. The message is truncated and the obvious
 *   secret shapes are masked.
 * - **The stack's file paths.** A local path can name the machine and the operator's
 *   directory layout. Only the frames' function names and line numbers are kept.
 *
 * ## The rotation
 *
 * A long-running site accumulates errors. The log is capped and rotated, so a bad deploy
 * cannot fill the disk and take the site down with it. A site that cannot write its error log
 * must still serve pages, so a failed write is counted and never thrown.
 */
import { appendFile, mkdir, readFile, rename, stat } from 'node:fs/promises';
import { join } from 'node:path';

/** How many error records the current file holds before it is rotated. */
export const MAX_ERROR_RECORDS = 2000;

/** The most recent records kept for the status endpoint. */
export const MAX_ERROR_RECORDS_IN_MEMORY = 200;

/** How long a record is kept before the log file is pruned on a rotation. */
const ROTATED_FILE_COUNT = 3;

/**
 * The secret shapes worth masking.
 *
 * A provider that rejects a key often echoes it back in the error body. That is the single
 * most likely way for an API key to end up in an error log, so it is masked first.
 */
const SECRET_PATTERNS = [
  // `sk-…`, `gsk_…`, `r8_…` and friends: an OpenAI-style or Groq-style key.
  /\b(sk|gsk|r8|xai|key|token)[-_][A-Za-z0-9_-]{12,}\b/g,
  // A bearer token in a header the app may have included in a message.
  /\bBearer\s+[A-Za-z0-9._~+/-]{12,}=*/g,
  // `api_key=…`, `token: …`, `"key":"…"`.
  /\b(api[_-]?key|access[_-]?token|secret|password)\b(\s*[:=]\s*)("?)[^\s"',}]{8,}\3/gi,
  // A long opaque string that looks like a credential, whatever it is called.
  /\b[A-Za-z0-9_-]{40,}\b/g
];

/**
 * Mask anything that looks like a credential.
 *
 * The last pattern is deliberately broad: it will occasionally mask a long hash or a base64
 * blob that is not a secret. That is the right way to be wrong here — a masked log line is
 * a small loss, and a leaked key is not.
 */
export function scrubSecrets(text) {
  if (typeof text !== 'string') return '';
  let out = text;
  for (const pattern of SECRET_PATTERNS) {
    out = out.replace(pattern, (match) => {
      // Keep the first few characters so the shape of the value is still diagnosable.
      const keep = match.slice(0, 4);
      return `${keep}…[masked]`;
    });
  }
  return out;
}

/** The query string is dropped; the path is kept. */
export function scrubUrl(url) {
  if (typeof url !== 'string' || url === '') return '';
  const cut = url.split('?')[0].split('#')[0];
  return scrubSecrets(cut).slice(0, 300);
}

/**
 * The stack, without the paths.
 *
 * `at fn (https://host/assets/x.js:1:2)` becomes `fn (x.js:1:2)`. The function name is what
 * identifies the frame; the full path is the operator's directory layout, which is not the
 * reader's business and not this site's either.
 */
export function scrubStack(stack) {
  if (typeof stack !== 'string' || stack === '') return '';
  return scrubSecrets(stack)
    .split('\n')
    .slice(0, 12)
    .map((line) => {
      const match = line.match(/^\s*at\s+(.*?)\s*\((.*?):(\d+):(\d+)\)\s*$/);
      if (match) {
        const file = match[2].split('/').pop() ?? match[2];
        return `    at ${match[1]} (${file}:${match[3]}:${match[4]})`;
      }
      return line.replace(/\([^)]*:\d+:\d+\)/g, '(source)');
    })
    .join('\n');
}

/**
 * The error store.
 *
 * In-memory records are what the status endpoint answers with, and the file is what
 * survives a restart. Both are best-effort: a site that cannot write its log still has to
 * serve its pages.
 */
export function createErrorStore({ rootDir, log = () => {} }) {
  const dataDir = join(rootDir, 'server', 'data');
  const logFile = join(dataDir, 'errors.log');
  const memory = [];

  async function ensureDir() {
    await mkdir(dataDir, { recursive: true });
  }

  /**
   * Record one error.
   *
   * Returns the stored record, so a caller can include its id in a response.
   */
  async function record(entry) {
    const record = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(),
      kind: entry.kind ?? 'error',
      message: scrubSecrets(String(entry.message ?? '')).slice(0, 500),
      source: entry.source ?? 'unknown',
      url: scrubUrl(entry.url ?? ''),
      stack: scrubStack(entry.stack ?? ''),
      // The browser and the page, which are the two things that make an error actionable.
      userAgent: scrubSecrets(String(entry.userAgent ?? '')).slice(0, 200),
      // A release identifier, so an error can be tied to a build.
      release: entry.release ?? null
    };

    memory.unshift(record);
    if (memory.length > MAX_ERROR_RECORDS_IN_MEMORY) memory.length = MAX_ERROR_RECORDS_IN_MEMORY;

    try {
      await ensureDir();
      await appendFile(logFile, `${JSON.stringify(record)}\n`, 'utf8');
      await rotateIfNeeded();
    } catch (err) {
      // A failed write is worth knowing about, and worth nothing more: the site has to keep
      // serving pages, and the in-memory copy still has the error.
      log(`[modelpulse] could not write the error log: ${err?.message ?? err}`);
    }

    return record;
  }

  /** Rotate the log when it grows past the cap, so a bad deploy cannot fill the disk. */
  async function rotateIfNeeded() {
    try {
      const info = await stat(logFile);
      // A cheap proxy for size: the file is one JSON object per line, and a line is bounded by
      // the truncation above. Counting the bytes is enough to decide.
      if (info.size < 512 * 1024) return;

      for (let i = ROTATED_FILE_COUNT - 1; i >= 1; i -= 1) {
        const from = `${logFile}.${i}`;
        const to = `${logFile}.${i + 1}`;
        try {
          await rename(from, to);
        } catch {
          /* nothing to rotate */
        }
      }
      await rename(logFile, `${logFile}.1`);
    } catch {
      /* the file does not exist yet */
    }
  }

  /** The most recent records, newest first. */
  function recent(limit = 50) {
    return memory.slice(0, limit);
  }

  /** A count for the status page: how many errors, and how many in the last hour. */
  function summary() {
    const hourAgo = Date.now() - 60 * 60 * 1000;
    const lastHour = memory.filter((record) => Date.parse(record.at) > hourAgo).length;
    return { total: memory.length, lastHour, keptInMemory: memory.length };
  }

  /** Read the persisted log back, for the owner. */
  async function readAll() {
    try {
      const raw = await readFile(logFile, 'utf8');
      return raw
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          try {
            return JSON.parse(line);
          } catch {
            return null;
          }
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  return { record, recent, summary, readAll, logFile };
}
