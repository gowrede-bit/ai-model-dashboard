#!/usr/bin/env node
/**
 * The backup and restore, proven.
 *
 * ## Why this exists
 *
 * The server has taken a backup every six hours since it was written, and **no restore had
 * ever been run**. A backup that has never been restored is a hope, not a backup.
 *
 * This proves the round trip, on every run, on data that is thrown away afterwards:
 *
 * 1. A database is created with real rows in it — a user, a session, an alert
 *    subscription, a one-time code, a saved state entry.
 * 2. A backup is taken.
 * 3. The live database is **destroyed** — not modified, destroyed — and replaced with
 *    rubbish, so that a restore which quietly did nothing could not pass.
 * 4. The backup is restored.
 * 5. Every row is checked, one by one, against what was there before.
 *
 * Step 3 is the important one. A test that modifies the database and restores over it
 * passes even when the restore does nothing at all, because the original data is still
 * there. Destroying it first is what makes the test mean something.
 *
 * ## What it also checks
 *
 * - That a **corrupt** backup is refused rather than restored. A restore that replaces a
 *   working database with a broken one is worse than no restore.
 * - That a **valid database that is not this database** is refused. An empty file passes
 *   SQLite's integrity check; it would restore cleanly and then fail every sign-in.
 * - That the restore **leaves the previous database aside** rather than deleting it.
 * - That the stale write-ahead log is removed. It belongs to the database that wrote it,
 *   and left next to a restored database the two disagree.
 *
 * Run:  node scripts/check-backup-restore.mjs
 */
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

import { createCloudServices } from '../server/cloud/index.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const failures = [];

// ── A throwaway home ────────────────────────────────────────────────────────────────────
// The real database holds real accounts. Nothing here touches it.
const HOME = await mkdtemp(join(tmpdir(), 'modelpulse-restore-'));
const DATA_DIR = join(HOME, 'server', 'data');
const BACKUP_DIR = join(DATA_DIR, 'backups');
const DB_PATH = join(DATA_DIR, 'modelpulse.db');
await (await import('node:fs/promises')).mkdir(BACKUP_DIR, { recursive: true });

process.on('exit', () => rm(HOME, { recursive: true, force: true }).catch(() => {}));

/**
 * Create the database and fill it with rows of every kind that matters.
 *
 * Every table that holds something a user would miss is written to: an account, a live
 * session, a one-time code, a signup ticket, an alert subscription, a saved state entry.
 * A restore that brings back the users but loses the alert subscriptions has lost
 * something the user asked for, and a row count would not notice.
 */
function seed() {
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT,
      display_name TEXT, created_at TEXT NOT NULL, last_login_at TEXT);
    CREATE TABLE otp_codes (
      id TEXT PRIMARY KEY, email TEXT NOT NULL, code_hash TEXT NOT NULL, purpose TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, expires_at TEXT NOT NULL,
      consumed_at TEXT);
    CREATE TABLE signup_tickets (
      token_hash TEXT PRIMARY KEY, email TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
    CREATE TABLE sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL, last_seen_at TEXT NOT NULL, user_agent TEXT);
    CREATE TABLE user_kv (
      owner_id TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, updated_at TEXT NOT NULL,
      PRIMARY KEY (owner_id, key));
    CREATE TABLE alert_subscriptions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, model_id TEXT, alert_type TEXT NOT NULL DEFAULT 'all',
      created_at TEXT NOT NULL, UNIQUE(user_id, model_id, alert_type));
    CREATE TABLE alert_digests (
      id TEXT PRIMARY KEY, sent_at TEXT NOT NULL, recipient_count INTEGER NOT NULL,
      entry_count INTEGER NOT NULL);
  `);

  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO users (id, email, password_hash, display_name, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('user-1', 'ada@example.com', 'hash-1', 'Ada', now, now);
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('session-token-1', 'user-1', now, '2099-01-01T00:00:00.000Z', now, 'Mozilla/5.0 (test)');
  db.prepare(
    'INSERT INTO otp_codes (id, email, code_hash, purpose, attempts, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run('otp-1', 'ada@example.com', 'code-hash-1', 'login', 0, now, '2099-01-01T00:00:00.000Z');
  db.prepare(
    'INSERT INTO signup_tickets (token_hash, email, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run('ticket-1', 'grace@example.com', now, '2099-01-01T00:00:00.000Z');
  db.prepare(
    'INSERT INTO alert_subscriptions (id, user_id, model_id, alert_type, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run('alert-1', 'user-1', 'gpt-5', 'deprecation', now);
  db.prepare(
    'INSERT INTO user_kv (owner_id, key, value, updated_at) VALUES (?, ?, ?, ?)'
  ).run('user-1', 'notes', 'the value that matters', now);
  db.prepare(
    'INSERT INTO alert_digests (id, sent_at, recipient_count, entry_count) VALUES (?, ?, ?, ?)'
  ).run('digest-1', now, 3, 2);

  db.close();
}

/**
 * The column list of every table, as it stands in a database file.
 *
 * The restore opens the database through the store, which applies its additive migrations —
 * `alert_digests` gains `status_day` and `outage_count` when it is opened by a newer build than
 * the one that wrote it (see `server/cloud/store.mjs`). That is the intended behaviour: a backup
 * taken before a migration must still restore, and the columns arrive with their defaults.
 *
 * So the comparison below projects the restored rows onto the columns that existed *before*, and
 * compares those. A row that loses or changes a value still fails; a column the store added on
 * open does not, because its absence in the backup is not data loss.
 */
function readColumns(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const out = {};
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map((r) => r.name);
    for (const table of tables) {
      out[table] = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
    }
    return out;
  } finally {
    db.close();
  }
}

/** Read every table back, so the "after" can be compared with the "before". */
function readEverything(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const out = {};
    for (const table of [
      'users',
      'sessions',
      'otp_codes',
      'signup_tickets',
      'alert_subscriptions',
      'user_kv',
      'alert_digests'
    ]) {
      out[table] = db.prepare(`SELECT * FROM ${table}`).all();
    }
    return out;
  } finally {
    db.close();
  }
}

/** Run the restore tool against the throwaway home. */
function runRestore(args) {
  return new Promise((done) => {
    const child = spawn('node', [join(ROOT, 'scripts', 'restore-backup.mjs'), ...args], {
      cwd: ROOT,
      env: {
        ...process.env,
        // The tool works out its paths from the repository root, so the throwaway home is
        // reached by pointing it at one. The tool reads `AUTH_DB` for the live path and
        // `BACKUP_DIR` for the backups.
        AUTH_DB: DB_PATH,
        BACKUP_DIR,
        MODELPULSE_DATA_DIR: DATA_DIR,
        // A port nothing is listening on, so the tool's "is a server running?" check does
        // not trip over the development server that is probably up.
        PORT: '4999'
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    child.stdout.on('data', (chunk) => (out += chunk));
    child.stderr.on('data', (chunk) => (out += chunk));
    child.on('exit', (code) => done({ code, out }));
  });
}

// ── 1. Seed and back up ────────────────────────────────────────────────────────────────
seed();
const before = readEverything(DB_PATH);
const beforeColumns = readColumns(DB_PATH);
const rowCount = Object.values(before).reduce((n, rows) => n + rows.length, 0);
console.log(`✓ seeded ${rowCount} rows across ${Object.keys(before).length} tables`);

// The backup is taken by **the server's own backup function**, not by calling SQLite
// directly. The function is what runs in production — it names the file, applies the
// retention and cleans up the journals — and a test that calls `backup()` itself would
// pass while the production path did something else.
const cloud = await createCloudServices({
  rootDir: HOME,
  env: { AUTH_DB: DB_PATH },
  log: () => {}
});
const backupPath = await cloud.runBackup({ force: true });
cloud.close();

if (!backupPath) {
  failures.push('the server\'s own backup function returned nothing');
}

const backupSize = (await (await import('node:fs/promises')).stat(backupPath)).size;
if (backupSize < 1024) {
  failures.push(`the backup is ${backupSize} bytes — too small to be a database`);
} else {
  console.log(`✓ the backup was written (${(backupSize / 1024).toFixed(0)} kB)`);
}

// ── 2. Destroy the live database ───────────────────────────────────────────────────────
// Not "modify" — destroy. A restore that quietly does nothing would still pass a test that
// only modified the rows, because the originals would still be there.
await rm(DB_PATH, { force: true });
await writeFile(DB_PATH, 'this is not a database at all');
await writeFile(`${DB_PATH}-wal`, 'a stale write-ahead log from the old database');

// Is the file really unusable? SQLite opens a file that is not a database without
// complaining — the header is read lazily, and the error only arrives on the first
// statement. So the check has to *ask* the database something.
let destroyed = false;
try {
  const broken = new DatabaseSync(DB_PATH);
  try {
    broken.prepare('SELECT COUNT(*) AS n FROM sqlite_master').get();
  } finally {
    broken.close();
  }
} catch {
  destroyed = true;
}
if (!destroyed) {
  failures.push('the live database was not actually destroyed — the test would pass for the wrong reason');
} else {
  console.log('✓ the live database was destroyed');
}

// ── 3. Restore ──────────────────────────────────────────────────────────────────────────
const restored = await runRestore(['--file', backupPath]);
if (restored.code !== 0) {
  failures.push(`the restore failed:\n${restored.out}`);
} else {
  console.log('✓ the restore reported success');
}

// ── 4. Every row is back ───────────────────────────────────────────────────────────────
if (!failures.some((f) => f.includes('the restore failed'))) {
  let after;
  try {
    after = readEverything(DB_PATH);
  } catch (err) {
    failures.push(`the restored database cannot be read: ${err.message}`);
    after = null;
  }

  if (after) {
    let mismatched = 0;
    for (const [table, rows] of Object.entries(before)) {
      const now = after[table] ?? [];
      if (now.length !== rows.length) {
        failures.push(
          `${table}: ${rows.length} row(s) before the backup, ${now.length} after the restore`
        );
        mismatched += 1;
        continue;
      }
      const beforeText = JSON.stringify(rows);
      // Project onto the pre-restore columns so a documented additive migration does not read
      // as a lost value. Order is taken from the original schema, so the strings stay comparable.
      const columns = beforeColumns[table] ?? Object.keys(rows[0] ?? {});
      const afterText = JSON.stringify(
        now.map((row) => Object.fromEntries(columns.map((c) => [c, row[c]])))
      );
      if (beforeText !== afterText) {
        failures.push(`${table}: the rows are not the same — ${beforeText} became ${afterText}`);
        mismatched += 1;
      }
    }
    if (mismatched === 0) {
      console.log(`✓ all ${rowCount} rows came back, byte for byte`);
    }
  }
}

// ── 5. The previous database was kept, not deleted ─────────────────────────────────────
const leftovers = await readdir(DATA_DIR);
const aside = leftovers.find((name) => name.includes('pre-restore'));
if (!aside) {
  failures.push('the restore did not move the previous database aside — it overwrote it');
} else {
  console.log(`✓ the previous database was kept as ${aside}`);
}

// ── 6. The stale write-ahead log is gone ───────────────────────────────────────────────
// A WAL belongs to the database that wrote it. Left next to a restored database, the two
// disagree and the result is a database that opens and then loses recent writes.
//
// The check is on the **content**, not on the file's existence. SQLite creates a fresh,
// empty `-wal` when it opens a restored database in WAL mode, and that is correct. What
// must not survive is the *old* log — so the old log is written with a marker, and the
// marker is what the check looks for.
const walPath = `${DB_PATH}-wal`;
let staleContent = false;
try {
  const wal = await readFile(walPath, 'utf8');
  staleContent = wal.includes('a stale write-ahead log from the old database');
} catch {
  // No file at all is the best case.
}
if (staleContent) {
  failures.push('the old write-ahead log was left next to the restored database');
} else {
  console.log('✓ the old write-ahead log did not survive the restore');
}

// ── 7. A corrupt backup is refused ─────────────────────────────────────────────────────
const corruptPath = join(BACKUP_DIR, 'modelpulse-corrupt.db');
await writeFile(corruptPath, 'this is not a database at all');
const refused = await runRestore(['--file', corruptPath]);
if (refused.code === 0) {
  failures.push('the restore accepted a corrupt backup — it would replace a working database with rubbish');
} else {
  console.log('✓ a corrupt backup is refused');
}

// ── 8. A valid database that is not this one is refused ───────────────────────────────
// An empty file passes SQLite's integrity check. It would restore cleanly and then fail
// every sign-in, which is a worse failure than refusing.
const emptyPath = join(BACKUP_DIR, 'modelpulse-empty.db');
const empty = new DatabaseSync(emptyPath);
empty.exec('CREATE TABLE something_else (id TEXT)');
empty.close();
const refused2 = await runRestore(['--file', emptyPath]);
if (refused2.code === 0) {
  failures.push('the restore accepted a database that is not the accounts database');
} else {
  console.log('✓ a database that is not the accounts database is refused');
}

// ── 9. The live database survived those two refusals ────────────────────────────────────
// A refusal must not have touched anything.
const stillThere = readEverything(DB_PATH);
if (stillThere.users.length !== before.users.length) {
  failures.push('a refused restore changed the live database');
} else {
  console.log('✓ a refused restore leaves the live database alone');
}

// ── 10. A dry run changes nothing ──────────────────────────────────────────────────────
const dry = await runRestore(['--file', backupPath, '--dry-run']);
if (dry.code !== 0) {
  failures.push(`the dry run failed:\n${dry.out}`);
} else {
  const afterDry = await readdir(DATA_DIR);
  const newAsides = afterDry.filter((name) => name.includes('pre-restore')).length;
  if (newAsides !== leftovers.filter((name) => name.includes('pre-restore')).length) {
    failures.push('the dry run moved the database aside — a dry run must change nothing');
  } else {
    console.log('✓ a dry run changes nothing');
  }
}

if (failures.length > 0) {
  console.error('\nbackup and restore failures:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nA backup can be taken and a restore brings everything back.');
}
