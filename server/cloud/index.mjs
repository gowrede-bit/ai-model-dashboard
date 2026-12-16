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
import { createRttHistoryStore } from '../rttHistory.mjs';
import { createInferenceHistoryStore } from '../inferenceHistory.mjs';
import { createInferenceRecorder, INFERENCE_RECORD_INTERVAL_MS } from '../inferenceRecorder.mjs';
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
import {
  buildProviderCallLatency,
  CALL_LATENCY_WINDOW_DAYS,
  providerCallLatencyObject
} from '../providerCallLatency.mjs';
import { createAssistantServices } from '../assistant/index.mjs';
import { createCommunityDecisionRoutes } from '../communityDecision/index.mjs';

/**
 * How old a backup may get before a new one is taken.
 *
 * Six hours is the promise the site makes: the offsite copy runs on the same clock, and the
 * heartbeat calls a backup older than twelve hours a problem.
 */
const BACKUP_INTERVAL_MS = 6 * 60 * 60 * 1000;
/**
 * How often the schedule is *checked*.
 *
 * The check used to be on the same six-hour clock as the backup, which anchored it to the
 * moment the process started. A restart therefore pushed the next backup out: the timer was
 * reset, and the boot backup was skipped because a recent one existed. Measured on the box
 * on 2026-12-08, a day of deploys left the site with **no local backup for 22 hours**, and the
 * heartbeat said so — correctly — for four runs in a row.
 *
 * So the schedule is checked often and the *age* decides: a backup is taken when the newest
 * one is older than the interval, whatever the process has been doing. The worst gap is now
 * the interval plus one check.
 */
const BACKUP_CHECK_MS = 15 * 60 * 1000;
const BACKUP_KEEP = 14;

/**
 * Is a backup due?
 *
 * The rule is the site's promise, not the process's memory: a backup is due once the newest one
 * is older than the interval. Exported so the rule can be pinned by a test without starting the
 * whole service, and so the answer does not depend on when the process last started.
 */
export function backupDue(newestMtimeMs, nowMs = Date.now()) {
  if (!Number.isFinite(newestMtimeMs)) return true;
  return nowMs - newestMtimeMs >= BACKUP_INTERVAL_MS;
}

export { BACKUP_INTERVAL_MS, BACKUP_CHECK_MS };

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

/**
 * Read the free-allowance models the server may measure on a schedule.
 *
 * Written by `scripts/build-inference-targets.mjs` from the catalogue, for the same reason the
 * status index is: the server keeps no catalogue of its own, so it cannot decide on its own
 * which models are free to call.
 */
async function readInferenceTargets(rootDir) {
  const path = join(rootDir, 'server', 'data', 'inference-targets.json');
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'));
    if (!Array.isArray(parsed?.targets)) return [];
    return parsed.targets;
  } catch {
    return [];
  }
}

/**
 * Read the **paid** models the server may measure, on a budget.
 *
 * A provider-level figure needs calls to that provider, and the free allowances do not cover the
 * providers a reader actually asks about. So the paid set exists — and it is bounded twice over:
 * two calls per provider per day, and fifty cents a day across every paid call the site makes.
 * The budget is measured from the recorded samples, so it holds across a restart.
 *
 * The file is written by the same script as the free list. A missing file means no paid set,
 * which is not an error: the site simply keeps to the free allowances.
 */
async function readPaidInferenceTargets(rootDir) {
  const path = join(rootDir, 'server', 'data', 'inference-targets-paid.json');
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'));
    if (!Array.isArray(parsed?.targets)) return [];
    return parsed.targets.filter((target) => target?.paid === true);
  } catch {
    return [];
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

  // The gateway round-trip series the dashboard's chart loads on boot.
  //
  // The status history above is one row per provider per day, which is the right shape for a
  // bar per day and the wrong one for a chart: a reader opening the page saw the single point
  // their own browser had just measured. This table keeps every round trip the server has
  // measured, append-only, and the page loads it before its live sweep starts.
  //
  // It is seeded from the daily snapshots on first boot, so the days the machine already spent
  // measuring are on the chart rather than starting at zero.
  const rtt = createRttHistoryStore(db);
  rtt.seedFromSnapshots();
  rtt.prune();

  // The inference samples: real generations, measured by the server on a schedule.
  //
  // A gateway probe cannot see time-to-first-token or tokens per second — those are properties
  // of a generation, and the only way to observe one is to make one. So the server calls models
  // that are free to call and keeps what comes back, so the charts have history rather than one
  // point from the reader's own click.
  //
  // It is **off unless it is asked for**: `INFERENCE_RECORD=1` turns it on. A measurement costs a
  // call, and a schedule repeats forever, so the switch is explicit.
  //
  // Two sets of targets, with two different budgets. The **free** set is models a provider
  // publishes as free to call, and those calls cost nothing. The **paid** set is what a
  // provider-level figure needs — the free allowances do not cover the providers a reader asks
  // about — and a paid call is money, so it is bounded twice over: two calls a day per provider
  // and fifty cents a day across every paid call the site makes.
  const inference = createInferenceHistoryStore(db);
  const inferenceTargets = await readInferenceTargets(rootDir);
  const paidInferenceTargets = await readPaidInferenceTargets(rootDir);
  const inferenceRecorder = createInferenceRecorder({
    store: inference,
    targets: inferenceTargets,
    paidTargets: paidInferenceTargets,
    log,
    intervalMs: Number(env.INFERENCE_RECORD_INTERVAL_MS) || INFERENCE_RECORD_INTERVAL_MS
  });
  let inferenceSchedule = null;
  if (env.INFERENCE_RECORD === '1') {
    inferenceSchedule = inferenceRecorder.start();
    log(
      `[modelpulse] the inference recorder is on: ${inferenceTargets.length} curated free model(s), ` +
        `${paidInferenceTargets.length} paid model(s) within the daily budget, ` +
        `every ${Math.round((Number(env.INFERENCE_RECORD_INTERVAL_MS) || INFERENCE_RECORD_INTERVAL_MS) / 60000)} min`
    );
  }

  /**
   * The provider-level real-call figures.
   *
   * The gateway round trip says how long the provider's door took to answer. A real call says
   * what a developer feels: the time to first token, the decode speed, the whole generation.
   * The site's own samples are real calls, so the provider-level figure is built from them —
   * with the models it covers attached, because a time to first token belongs to a model.
   *
   * `delayed` is the keyless surfaces' rule: the previous build, so today's calls stay behind
   * the key. The window ends at the start of today in that case.
   *
   * @param {{ delayed?: boolean }} [options]
   */
  async function readProviderCallLatency({ delayed = false } = {}) {
    const digest = await loadCatalogueDigest(rootDir);
    const nameById = new Map(
      (digest?.entries ?? []).map((entry) => [entry.id, entry.shortName ?? entry.name ?? null])
    );
    const windowDays = CALL_LATENCY_WINDOW_DAYS;
    // The end of the window: the start of today for the delayed view, the present otherwise.
    const until = delayed ? Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`) : Date.now();
    const sinceMs = until - windowDays * 24 * 60 * 60 * 1000;
    const history = inference.read({ sinceMs, limit: 200 });

    /**
     * The front door the calls knocked at.
     *
     * The gateway history holds every **first** request the site made to each provider — the
     * one that opened the connection. The real call opened a connection too, so the two are the
     * same kind of measurement and the difference between them is the part a developer waits
     * for that answering the door does not cover.
     */
    const requestTimes = {};
    const gatewaySeries = rtt.read({ sinceMs, limit: 500 })?.gateways ?? {};
    for (const [providerId, samples] of Object.entries(gatewaySeries)) {
      const times = samples.map((sample) => sample?.ms).filter((value) => typeof value === 'number');
      if (times.length) requestTimes[providerId] = times;
    }

    const figures = buildProviderCallLatency(history.samples, {
      nameOf: (modelId) => nameById.get(modelId) ?? null,
      windowDays,
      now: until,
      until,
      requestTimes
    });

    const providers = [...figures.values()].sort((a, b) => {
      const at = a.medianTtftMs;
      const bt = b.medianTtftMs;
      // The slowest first — the provider that makes a caller wait is the one worth seeing. A
      // provider with no aggregate yet goes after the ones that have one, by name.
      if (typeof at === 'number' && typeof bt === 'number' && at !== bt) return bt - at;
      if (typeof at === 'number' && typeof bt !== 'number') return -1;
      if (typeof at !== 'number' && typeof bt === 'number') return 1;
      return String(a.providerId).localeCompare(String(b.providerId));
    });

    return {
      basis: 'real_calls',
      windowDays,
      delayed,
      generatedAt: new Date().toISOString(),
      providers,
      byProvider: providerCallLatencyObject(figures)
    };
  }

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
        rtt,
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
  const handleOpenDataRequest = createOpenDataRoutes({
    rootDir,
    snapshots,
    stacks,
    statusIndex,
    // The open-data feed is one build behind, like every other keyless surface.
    readCallLatency: () => readProviderCallLatency({ delayed: true })
  });
  // The versioned public API and the embeddable badges. Both read-only, both keyless, and both
  // mounted before the `/api/*` loopback guard in `server/index.mjs`.
  const handlePublicApiRequest = createPublicApiRoutes({
    rootDir,
    snapshots,
    statusIndex,
    readCallLatency: () => readProviderCallLatency({ delayed: true })
  });
  const handleBadgeRequest = createBadgeRoutes({ rootDir, snapshots });
  const handleToolRequest = createToolRoutes({ rootDir, noindex });
  const handleScorecardRequest = createScorecardRoutes({
    snapshots,
    statusIndex,
    loadCatalogue: () => loadCatalogueDigest(rootDir),
    readCallLatency: () => readProviderCallLatency(),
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
    // The evidence graph the assistant may read. Injected here because these tables live in
    // the same database as the accounts: one connection, one file to back up, and the graph
    // cannot hold a second, stale copy of the machine's history.
    history: {
      readRttHistory: (options) => rtt.read(options),
      readStatusHistory: (options) => snapshots.history(options),
      readInferenceHistory: (options) => inference.read(options)
    },
    log
  });

  // The community decision widget shares the same durable account database.
  // Votes are append-only, one per signed account or anonymous signed cookie,
  // and the public endpoint returns aggregates only.
  const handleCommunityDecisionRequest = createCommunityDecisionRoutes({
    db,
    pepper,
    env,
    resolveSession: (token) => store.resolveSession(token),
    isLoopback: requestIsLoopback,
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
      const mtimeMs = (await stat(join(backupDir, newest)).catch(() => ({ mtimeMs: 0 }))).mtimeMs;
      if (!backupDue(mtimeMs)) {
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
  }, BACKUP_CHECK_MS);
  // Do not hold the process open for a backup timer.
  timer.unref?.();

  return {
    store,
    snapshots,
    recorder,
    statusIndex,
    rtt,
    /**
     * The gateway round-trip series, for the dashboard's chart.
     *
     * Read-only and free of anything sensitive: a gateway id, an instant and a measured
     * millisecond count. The same facts are already published on `/status`.
     */
    readRttHistory: (options) => rtt.read(options),
    /**
     * The provider uptime history, for the status endpoint.
     *
     * The same table the status page draws, so the two can never disagree: one is a drawing of
     * the other, and a reader with a terminal can check the drawing against the table.
     */
    readStatusHistory: (options) => snapshots.history(options),
    /**
     * The latest recorded state of every gateway the server has probed.
     *
     * The server probes ~47 gateways every six hours from the machine itself, where no CORS
     * header can hide a response. A reader's browser cannot always do that — some gateways block
     * a cross-origin read — so without this the models on those gateways sat in **Status unknown**
     * while the site had measured them. Read-only: a gateway id, a verdict, a measured millisecond
     * count, an HTTP code and the day it was recorded.
     */
    readGatewayStates: () => {
      const out = {};
      for (const [providerId, row] of snapshots.latest()) {
        out[providerId] = {
          status: row.status,
          latencyMs: row.latency_ms ?? null,
          httpCode: row.http_code ?? null,
          day: row.day,
          recordedAt: row.recorded_at ?? null
        };
      }
      return out;
    },
    inference,
    inferenceRecorder,
    /**
     * The measured generations, for the TTFT and Tokens/s charts.
     *
     * Read-only: a model id, an instant and the figures the provider's stream produced. The
     * same facts are in the reader's own measurements when they press "Measure this model".
     */
    readInferenceHistory: (options) => inference.read(options),
    /**
     * The provider-level real-call figures.
     *
     * What a developer feels, per provider, from the site's own real calls — the time to first
     * token, the decode speed, the models it covers and what the calls cost. `delayed` gives
     * the keyless surfaces the previous build.
     */
    readProviderCallLatency,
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
    handleCommunityDecisionRequest,
    assistant,
    dbPath,
    dataDir,
    runBackup,
    close() {
      clearInterval(timer);
      recorder?.stop();
      inferenceSchedule?.stop();
      try {
        db.close();
      } catch {
        /* already closed */
      }
    }
  };
}
