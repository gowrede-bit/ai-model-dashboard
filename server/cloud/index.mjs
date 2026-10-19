/**
 * Boot the account service: one database file, one mailer, one request handler.
 *
 * Called once from `server/index.mjs`. Keeping the wiring here means the HTTP entry point stays a
 * router and the parts that touch disk are testable on their own.
 *
 * ## Durability, concretely
 *
 * `journal_mode = WAL` plus `synchronous = FULL` means a committed sign-up is on the platter before
 * the response goes out — the alternative (`NORMAL`) can lose the last transactions on a power cut,
 * and "my account disappeared" is not a bug you can apologise your way out of.
 *
 * WAL alone protects against crashes, not against `rm` or a bad edit, so a **backup** is taken at
 * boot and every six hours into `server/data/backups/`, keeping the most recent 14. That is the
 * "their information may be lost" insurance: worst case, one afternoon of sign-ups.
 */
import { DatabaseSync, backup } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { AuthStore } from './store.mjs';
import { createMailer } from './mailer.mjs';
import { createGoogleProvider } from './google.mjs';
import { createGitHubProvider } from './github.mjs';
import { createMicrosoftProvider } from './microsoft.mjs';
import { createAuthRoutes } from './routes.mjs';
import { createAssistantServices } from '../assistant/index.mjs';

const BACKUP_INTERVAL_MS = 6 * 60 * 60 * 1000;
const BACKUP_KEEP = 14;

/**
 * The OTP pepper.
 *
 * Generated once and kept next to the database, because losing it only invalidates codes that are
 * already minutes from expiry — but regenerating it on every boot would make a restart mid-flow
 * look like a wrong code, which is a confusing thing to debug.
 */
async function loadOrCreateSecret(path) {
  try {
    const existing = (await readFile(path, 'utf8')).trim();
    if (existing.length >= 32) return existing;
  } catch {
    // First run.
  }

  const secret = randomBytes(32).toString('hex');
  try {
    await writeFile(path, `${secret}\n`, { mode: 0o600, flag: 'wx' });
    return secret;
  } catch {
    // Another process won the race; its file is the one in force.
    return (await readFile(path, 'utf8')).trim();
  }
}

/** True when the socket peer is this machine — not "the Host header says localhost". */
export function requestIsLoopback(req) {
  const address = req.socket?.remoteAddress ?? '';
  return (
    address === '127.0.0.1' ||
    address === '::1' ||
    address === '::ffff:127.0.0.1' ||
    address === ''
  );
}

export async function createCloudServices({ rootDir, env = process.env, log = console.log }) {
  const dataDir = join(rootDir, 'server', 'data');
  const backupDir = join(dataDir, 'backups');
  await mkdir(backupDir, { recursive: true });

  const dbPath = env.AUTH_DB && env.AUTH_DB.trim() !== '' ? env.AUTH_DB.trim() : join(dataDir, 'modelpulse.db');

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA synchronous = FULL');
  db.exec('PRAGMA busy_timeout = 5000');
  // Overwrite deleted content with zeros on delete, so a removed session row is not still sitting
  // in a free page for anyone with the file.
  db.exec('PRAGMA secure_delete = ON');

  const pepper = await loadOrCreateSecret(join(dataDir, 'auth-secret.key'));
  const store = new AuthStore(db, { pepper });
  store.pruneExpired();

  const mailer = await createMailer({ env, rootDir, log });
  // The pepper doubles as the state-signing key: it is already secret, already on disk, and
  // already required for the service to run.
  const google = createGoogleProvider({ env, pepper, log });
  const github = createGitHubProvider({ env, pepper, log });
  const microsoft = createMicrosoftProvider({ env, pepper, log });
  const handleAuthRequest = createAuthRoutes({
    store,
    mailer,
    google,
    github,
    microsoft,
    env,
    isLoopback: requestIsLoopback,
    log
  });

  // The assistant shares this database — its question log lives beside the accounts in one SQLite
  // file — but it is its own service: own prefix, own rate limits, own key resolution. Created here
  // so there is one lazy creation point for `npm run dev` (the vite plugin) and `npm start` alike.
  //
  // `resolveSession` is the whole of the assistant's identity: it turns the `Authorization: Bearer`
  // token the browser already sends into an account, so the owner-only insights endpoint can tell
  // the site's owner from a visitor without the assistant growing a sign-in of its own.
  const assistant = createAssistantServices({
    db,
    env,
    pepper,
    rootDir,
    resolveSession: (token) => store.resolveSession(token),
    log
  });

  async function runBackup() {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const target = join(backupDir, `modelpulse-${stamp}.db`);
    try {
      await backup(db, target);
      const files = (await readdir(backupDir))
        .filter((name) => name.startsWith('modelpulse-') && name.endsWith('.db'))
        .sort();
      for (const stale of files.slice(0, Math.max(0, files.length - BACKUP_KEEP))) {
        await unlink(join(backupDir, stale)).catch(() => {});
      }
      return target;
    } catch (err) {
      log(`[modelpulse] backup failed: ${err?.message ?? err}`);
      return null;
    }
  }

  const timer = setInterval(() => {
    runBackup().catch(() => {});
  }, BACKUP_INTERVAL_MS);
  // Do not hold the process open for a backup timer.
  timer.unref?.();

  return {
    store,
    mailer,
    google,
    github,
    microsoft,
    handleAuthRequest,
    handleAssistantRequest: assistant.handleAssistantRequest,
    assistant,
    dbPath,
    dataDir,
    runBackup,
    close() {
      clearInterval(timer);
      try {
        db.close();
      } catch {
        /* already closed */
      }
    }
  };
}
