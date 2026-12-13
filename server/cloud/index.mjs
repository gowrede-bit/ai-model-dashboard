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
import { mkdir, readFile, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { AuthStore } from './store.mjs';
import { createSnapshotStore } from './statusSnapshots.mjs';
import { startStatusRecorder } from './statusRecorder.mjs';
import { createMailer } from './mailer.mjs';
import { createGoogleProvider } from './google.mjs';
import { createGitHubProvider } from './github.mjs';
import { createMicrosoftProvider } from './microsoft.mjs';
import { createAuthRoutes } from './routes.mjs';
import { createStackStore } from './stacks.mjs';
import { createChannelStore } from './channels.mjs';
import { createStackRoutes } from './stackRoutes.mjs';
import { createAnalyticsStore, createAnalyticsRoutes } from '../analytics.mjs';
import { createOpenDataRoutes } from '../openData.mjs';
import { createPublicApiRoutes } from '../publicApi.mjs';
import { createBadgeRoutes } from '../badges.mjs';
import { createScorecardRoutes } from '../scorecardPage.mjs';
import { createToolRoutes } from '../toolsPage.mjs';
import { createRunStore } from './runs.mjs';
import { createRunRoutes } from './runRoutes.mjs';
import { createCommunityStore } from '../community.mjs';
import { createCommunityRoutes } from '../communityRoutes.mjs';
import { loadCatalogueDigest } from '../catalogue.mjs';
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

/**
 * Read the status index, if it has been built.
 *
 * It is written by `scripts/build-status-index.mjs` from the catalogue, so the server keeps no
 * provider table of its own. A missing index is not fatal — the history simply is not
 * recorded — but it is logged, because a status page that silently stops updating is worse
 * than one that says it is not updating.
 */
async function readStatusIndex(rootDir) {
  const path = join(rootDir, 'server', 'data', 'status-index.json');
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'));
    if (!Array.isArray(parsed?.providers)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function createCloudServices({ rootDir, env = process.env, noindex = false, log = console.log }) {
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

  // Saved stacks, alert channels and the one Pro trial. They share the account database so an
  // account deletion is still one file to remove, and a channel's encrypted URL sits beside the
  // account that owns it rather than in a second store with its own backup policy.
  const stacks = createStackStore(db);
  const channels = createChannelStore(db, { pepper });
  const analytics = createAnalyticsStore(db);
  analytics.prune();
  const runs = createRunStore(db);
  const community = createCommunityStore(db);
  community.prune();

  // The provider status history. One row per provider per day, written by a background
  // probe of the same gateways the browser measures for the dashboard's live sweep.
  //
  // The browser's measurement is the one the dashboard shows, but it only exists while
  // somebody is looking. A status page needs the opposite — a record of the days nobody was
  // watching — so the server keeps one.
  const snapshots = createSnapshotStore(db);

  // The providers that are tracked are the ones the **status index** lists — the same list
  // the page is drawn from. Probing a wider set would record providers the page never
  // mentions, which is how a status page ends up with a history that does not match the
  // page above it.
  //
  // The index is written by `scripts/build-status-index.mjs` from the catalogue, so it is a
  // projection rather than a second table. A missing index means the history cannot be
  // recorded, and that is said out loud rather than papered over.
  const statusIndex = await readStatusIndex(rootDir);
  const recorder = statusIndex
    ? startStatusRecorder({
        snapshots,
        targets: Object.fromEntries(
          statusIndex.providers.map((provider) => [provider.id, provider.url])
        ),
        log
      })
    : null;
  if (!recorder) {
    log(
      '[modelpulse] the status index is missing (run `npm run build:status-index`) — the provider history will not be recorded.'
    );
  }

  const mailer = await createMailer({ env, rootDir, log });
  // The pepper doubles as the state-signing key: it is already secret, already on disk, and
  // already required for the service to run.
  const google = createGoogleProvider({ env, pepper, log });
  const github = createGitHubProvider({ env, pepper, log });
  const microsoft = createMicrosoftProvider({ env, pepper, log });
  // Stacks answer before accounts: `/auth-api/*` returns 404 for prefixes it does not own, so a
  // router that only knows accounts would swallow `/auth-api/stacks` and `/auth-api/trial`.
  const handleStackRequest = createStackRoutes({
    store,
    stacks,
    channels,
    snapshots,
    rootDir,
    noindex,
    log
  });
  const handleAnalyticsRequest = createAnalyticsRoutes({ store: analytics, log });
  const handleRunRequest = createRunRoutes({ store, runs, noindex });
  const handleCommunityRequest = createCommunityRoutes({ store: community });
  const handleOpenDataRequest = createOpenDataRoutes({ rootDir, snapshots, stacks, statusIndex });
  // The versioned public API and the embeddable badges. Both read-only, both keyless, and both
  // mounted before the `/api/*` loopback guard in `server/index.mjs`.
  const handlePublicApiRequest = createPublicApiRoutes({ rootDir, snapshots, statusIndex });
  const handleBadgeRequest = createBadgeRoutes({ rootDir, snapshots });
  const handleToolRequest = createToolRoutes({ rootDir, noindex });
  const handleScorecardRequest = createScorecardRoutes({
    snapshots,
    statusIndex,
    loadCatalogue: () => loadCatalogueDigest(rootDir),
    noindex
  });

  const handleAuthRequest = createAuthRoutes({
    store,
    mailer,
    google,
    github,
    microsoft,
    env,
    isLoopback: requestIsLoopback,
    // So the billing check can tell "the keys are wrong" from "the keys on disk are newer than
    // the ones this process loaded" — the difference between editing .env and restarting.
    rootDir,
    stacks,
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

  /**
   * Take a backup, unless one was taken recently enough.
   *
   * ## Why the "unless"
   *
   * The backup used to run at boot and then every six hours, which meant a server that
   * restarted often took a backup on every restart. That is not merely untidy: the
   * retention keeps **14** backups, so fourteen restarts inside an hour would push out every
   * backup from the previous three days and leave the site with an hour of history and
   * nothing older.
   *
   * So a backup is taken only if the newest one is older than the interval. The newest
   * backup's own timestamp is the record — there is no second file to keep in step, and
   * nothing to get out of step when the process is killed between the two.
   *
   * A backup can still be forced: `runBackup({ force: true })` skips the check, which is
   * what the restore test does.
   */
  async function runBackup({ force = false } = {}) {
    const files = await readdir(backupDir).catch(() => []);
    const backups = files
      .filter((name) => name.startsWith('modelpulse-') && name.endsWith('.db'))
      .sort();

    if (!force && backups.length > 0) {
      const newest = backups[backups.length - 1];
      const age = Date.now() - (await stat(join(backupDir, newest)).catch(() => ({ mtimeMs: 0 }))).mtimeMs;
      if (age < BACKUP_INTERVAL_MS) {
        return null;
      }
    }

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const target = join(backupDir, `modelpulse-${stamp}.db`);
    try {
      await backup(db, target);

      // The retention. The stale journals go too: SQLite leaves one behind when a backup is
      // interrupted, and it is never cleaned up by anything else. A directory of backup
      // files with old journals in it is a directory nobody trusts.
      const after = await readdir(backupDir).catch(() => []);
      const kept = after
        .filter((name) => name.startsWith('modelpulse-') && name.endsWith('.db'))
        .sort();
      for (const stale of kept.slice(0, Math.max(0, kept.length - BACKUP_KEEP))) {
        await unlink(join(backupDir, stale)).catch(() => {});
      }
      for (const name of after) {
        if (!name.startsWith('modelpulse-')) continue;
        if (!name.endsWith('-journal') && !name.endsWith('-wal') && !name.endsWith('-shm')) continue;
        await unlink(join(backupDir, name)).catch(() => {});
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
    snapshots,
    recorder,
    statusIndex,
    mailer,
    google,
    github,
    microsoft,
    handleAuthRequest,
    handleStackRequest,
    handleAnalyticsRequest,
    handleOpenDataRequest,
    // Community aggregates live under `/api/v1/community`, so they must answer before the
    // general public API router.
    handleCommunityRequest,
    handlePublicApiRequest,
    handleRunRequest,
    handleBadgeRequest,
    handleScorecardRequest,
    handleToolRequest,
    stacks,
    channels,
    runs,
    community,
    analytics,
    handleAssistantRequest: assistant.handleAssistantRequest,
    assistant,
    dbPath,
    dataDir,
    runBackup,
    close() {
      clearInterval(timer);
      recorder?.stop();
      try {
        db.close();
      } catch {
        /* already closed */
      }
    }
  };
}
