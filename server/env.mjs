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

    let value = trimmed.slice(separator + 1).trim();
    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));
    if (quoted && value.length >= 2) value = value.slice(1, -1);

    if (process.env[key] === undefined) process.env[key] = value;
  }
}
