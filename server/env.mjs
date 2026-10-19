/**
 * Minimal `.env` reader.
 *
 * Deliberately hand-rolled rather than relying on `node --env-file`, so the server behaves the
 * same however it is launched (Vite middleware, `npm run serve`, a bare `node server/index.mjs`)
 * and on any Node that can run this project. Values already present in `process.env` win, so a
 * shell export always overrides the file.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function loadDotEnv(rootDir) {
  let raw;
  try {
    raw = readFileSync(resolve(rootDir, '.env'), 'utf8');
  } catch {
    // No .env file is a normal state, not an error: keys may come from the shell or the UI.
    return;
  }

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    if (key === '') continue;

    const raw = trimmed.slice(separator + 1).trim();
    // A value may be quoted, and a quoted value may be followed by a comment. The quote is what
    // keeps a `#` that is part of the value — some keys contain one.
    let value;
    if (raw.startsWith('"') || raw.startsWith("'")) {
      const end = raw.indexOf(raw[0], 1);
      value = end === -1 ? raw.slice(1) : raw.slice(1, end);
    } else {
      // An unquoted `#` starts a comment. This matters more than it looks: the placeholder in
      // `.env.example` is `GOOGLE_API_KEY=` followed by a comment, and reading that comment as the
      // value made an *empty* setting look like a credential — the search chain reported Google
      // as its instrument, spent a request on a key that could never work, and fell back to
      // DuckDuckGo while `/assistant-api/health` said otherwise.
      const comment = raw.indexOf('#');
      value = comment === -1 ? raw : raw.slice(0, comment).trim();
    }

    if (process.env[key] === undefined) process.env[key] = value;
  }
}
