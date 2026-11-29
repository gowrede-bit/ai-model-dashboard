/**
 * Minimal `.env` reader.
 *
 * Deliberately hand-rolled rather than relying on `node --env-file`, so the server behaves the
 * same however it is launched (Vite middleware, `npm run serve`, a bare `node server/index.mjs`)
 * and on any Node that can run this project. Values already present in `process.env` win, so a
 * shell export always overrides the file.
 *
 * `readDotEnvFile` exists for the one question this cannot answer by loading: *has the file
 * changed since this process read it?* A running server keeps the values it loaded at boot, so
 * editing `.env` and pressing a button that says "test the connection" tests the old values —
 * which reads as "my new keys are wrong too". Comparing the file against the process is how the
 * UI can say "restart to pick these up" instead.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Parse `.env` text into plain key/value pairs. No side effects, no `process.env`.
 *
 * @param {string} raw
 * @returns {Record<string, string>}
 */
export function parseDotEnv(raw) {
  const values = {};

  for (const line of String(raw).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    // A byte-order mark is stripped from the key, because a `.env` written by Windows
    // PowerShell carries one and the key it marks would otherwise be invisible: the marked key
    // is not the same key, and the credential would simply never be found.
    const key = trimmed.slice(0, separator).replace(/^\uFEFF/, '').trim();
    if (key === '') continue;

    const rest = trimmed.slice(separator + 1).trim();
    // A value may be quoted, and a quoted value may be followed by a comment. The quote is what
    // keeps a `#` that is part of the value — some keys contain one.
    let value;
    if (rest.startsWith('"') || rest.startsWith("'")) {
      const end = rest.indexOf(rest[0], 1);
      value = end === -1 ? rest.slice(1) : rest.slice(1, end);
    } else {
      // An unquoted `#` starts a comment. This matters more than it looks: the placeholder in
      // `.env.example` is `GOOGLE_API_KEY=` followed by a comment, and reading that comment as the
      // value made an *empty* setting look like a credential — the search chain reported Google
      // as its instrument, spent a request on a key that could never work, and fell back to
      // DuckDuckGo while `/assistant-api/health` said otherwise.
      const comment = rest.indexOf('#');
      value = comment === -1 ? rest : rest.slice(0, comment).trim();
    }

    values[key] = value;
  }

  return values;
}

/** The file's values as they are on disk right now, or `{}` when there is no `.env`. */
export function readDotEnvFile(rootDir) {
  try {
    return parseDotEnv(readFileSync(resolve(rootDir, '.env'), 'utf8'));
  } catch {
    // No .env file is a normal state, not an error: keys may come from the shell or the UI.
    return {};
  }
}

export function loadDotEnv(rootDir) {
  for (const [key, value] of Object.entries(readDotEnvFile(rootDir))) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

/**
 * Do the values in `.env` disagree with the ones this process is already using?
 *
 * A running server keeps what it loaded at boot, so editing `.env` changes nothing until a
 * restart. When a credential check then fails, "your new key is wrong" and "your new key was
 * never read" look identical — this is what lets the caller tell them apart.
 *
 * A key the file does not mention is not a disagreement: an environment variable set by the shell
 * or the service manager is a legitimate source, and reporting it as stale would be noise.
 *
 * @param {string} rootDir
 * @param {string[]} keys
 * @returns {boolean}
 */
export function envFileDiffers(rootDir, keys) {
  const file = readDotEnvFile(rootDir);
  for (const key of keys) {
    const onDisk = String(file[key] ?? '').trim();
    if (onDisk === '') continue;
    if (onDisk !== String(process.env[key] ?? '').trim()) return true;
  }
  return false;
}
