/**
 * The machine-level key vault.
 *
 * Until now a key existed only inside one browser's `localStorage`. That is per-origin and
 * per-browser, so entering a key in Chrome left Firefox, and any second browser profile on the
 * same laptop, starting from nothing — the same credential typed again and again.
 *
 * This file is the machine's copy. It is a plain JSON file at the repo root, written by the local
 * measurement service and read by any browser that can reach it, which is the only thing on a
 * single machine that every browser already shares.
 *
 * ## What this costs, stated plainly
 *
 * The keys are **plaintext on disk**, readable by any process running as this user. That is
 * strictly more exposure than `localStorage`, which at least required code running in that
 * browser. It is the price of "any browser here already has them", and it is why the file is
 * gitignored, mode `0600`, and never committed.
 *
 * It is not encryption and it is not a secret store. On a shared machine, leave the browser in
 * "Session only" mode — see `ApiKeyManagerModal` — which does not write here at all.
 */
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Dot-prefixed and gitignored, so it never lands in a commit or a `dist/` build. */
export const VAULT_FILENAME = '.modelpulse-keys.json';

const REPO_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

/**
 * Where the vault lives when nothing says otherwise.
 *
 * `MODELPULSE_VAULT_DIR` moves it, which is what lets the tests write to a temporary directory
 * instead of the repo root — a test that overwrites the developer's real keys would be worse than
 * no test. Read per call rather than once at import, so a caller can set it after this module has
 * loaded.
 */
function defaultRoot() {
  const override = process.env.MODELPULSE_VAULT_DIR;
  return typeof override === 'string' && override.trim() !== '' ? override : REPO_ROOT;
}

/** The shape a `ProviderId` has: lowercase, digits, underscores. */
const PROVIDER_ID = /^[a-z0-9][a-z0-9_]{0,39}$/;

/**
 * Generous for any real credential, small enough that a bug cannot turn the vault into a dumping
 * ground. Longest first-party keys today are well under 500 characters.
 */
const MAX_KEY_LENGTH = 4096;

export function vaultPath(rootDir = defaultRoot()) {
  return resolve(rootDir, VAULT_FILENAME);
}

/**
 * Keep only entries that look like a provider key.
 *
 * The vault is written from a request body, so it is untrusted input even though it comes from
 * this app. Dropping junk here means a malformed payload cannot leave the file unreadable, and a
 * later read cannot hand a non-string back to the prober.
 */
export function sanitizeKeys(input) {
  const clean = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return clean;

  for (const [providerId, value] of Object.entries(input)) {
    if (!PROVIDER_ID.test(providerId)) continue;
    if (typeof value !== 'string') continue;

    const trimmed = value.trim();
    if (trimmed === '' || trimmed.length > MAX_KEY_LENGTH) continue;

    clean[providerId] = trimmed;
  }
  return clean;
}

/** Every stored key, or `{}` when there is no vault yet — a normal state, not an error. */
export function readVault(rootDir = defaultRoot()) {
  try {
    return sanitizeKeys(JSON.parse(readFileSync(vaultPath(rootDir), 'utf8')));
  } catch {
    return {};
  }
}

/**
 * Has the vault ever been written?
 *
 * `readVault` answers `{}` both for "no vault yet" and for "a vault somebody deliberately
 * emptied", and the two need different treatment on the client:
 *
 *  - **Never written** → seed it from whatever the browser already holds. This is the upgrade path
 *    for keys entered before the vault existed, and it runs exactly once.
 *  - **Written, now empty** → the vault is the truth, and the emptiness is the user's decision.
 *    Seeding it here would resurrect every key they just deleted.
 *
 * A single `existsSync` is what separates them. It is reported to the client rather than acted on
 * here, because only the client knows what its own copy contains.
 */
export function vaultExists(rootDir = defaultRoot()) {
  return existsSync(vaultPath(rootDir));
}

/**
 * Replace the vault with `keys` and return what was actually written.
 *
 * Replace, not merge: the UI saves the whole key set at once, so a key the user deleted has to
 * disappear here too. A merge would resurrect it on the next boot.
 *
 * Written to a sibling file and renamed into place. A crash or a full disk part-way through a
 * direct write would leave a truncated JSON file, and a truncated vault reads as "no keys" —
 * silently discarding every credential the user had entered. `rename` on the same filesystem is
 * atomic, so the file is either the old vault or the new one, never half of either.
 */
export function writeVault(keys, rootDir = defaultRoot()) {
  const clean = sanitizeKeys(keys);
  const file = vaultPath(rootDir);

  mkdirSync(dirname(file), { recursive: true });

  const temporary = `${file}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(clean, null, 2)}\n`, { mode: 0o600 });
  renameSync(temporary, file);

  // `mode` above only applies when the file is created, so a vault that already existed with
  // looser permissions keeps them. Tighten explicitly.
  try {
    chmodSync(file, 0o600);
  } catch {
    // Windows, or a filesystem that does not implement POSIX modes. Not worth failing a save.
  }

  return clean;
}

/** One provider's key, or `null`. */
export function vaultKeyFor(providerId, rootDir = defaultRoot()) {
  const value = readVault(rootDir)[providerId];
  return typeof value === 'string' && value !== '' ? value : null;
}

/** Provider ids present in the vault. Names only — never the key itself. */
export function providersWithVaultKeys(rootDir = defaultRoot()) {
  return Object.keys(readVault(rootDir));
}

/**
 * A short, stable fingerprint of the vault's contents.
 *
 * This exists so an already-open browser can notice that another browser saved a key, without
 * pulling the whole secret set across on every check. The client polls this (a few dozen bytes),
 * compares, and only calls `GET /api/keys` when it actually moved.
 *
 * Derived from the contents rather than stored as a counter, so there is no second thing to keep
 * in sync and no file-format change: `PUT /api/keys` already replaces the whole file, so the
 * contents *are* the version. Keys are sorted before hashing, because object order is not
 * meaningful and a reordered rewrite is not a change worth waking anyone for.
 */
export function vaultRevision(rootDir = defaultRoot()) {
  const keys = readVault(rootDir);
  const canonical = Object.keys(keys)
    .sort()
    .map((providerId) => `${providerId}\u0000${keys[providerId]}`)
    .join('\u0001');

  return createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}
