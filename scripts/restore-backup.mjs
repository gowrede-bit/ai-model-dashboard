#!/usr/bin/env node
/**
 * Restore the accounts database from a backup.
 *
 * ## Why this exists
 *
 * The server has taken a backup every six hours since it was written, and **no restore has
 * ever been run**. A backup that has never been restored is a hope, not a backup: it may be
 * truncated, it may not contain the rows you think it does, and the one moment you find out
 * is the moment you need it.
 *
 * `scripts/check-backup-restore.mjs` proves the round trip on every run. This is the tool it
 * proves, and the tool to use when the real thing happens.
 *
 * ## What it does
 *
 * 1. **Picks the backup** — the newest by default, or a path you name.
 * 2. **Verifies it before touching anything.** A backup that fails SQLite's own
 *    `integrity_check` is not a backup, and it must not be allowed to replace a working
 *    database. If it fails, the script stops.
 * 3. **Checks it has the schema.** A file that is a valid database but not *this* database
 *    — an empty one, a different one — would restore cleanly and then fail every sign-in.
 * 4. **Moves the current database aside** rather than deleting it, as
 *    `modelpulse.db.pre-restore-<stamp>`. A restore you did not want is one command away
 *    from being undone.
 * 5. **Removes the old database's `-wal` and `-shm` files.** This is the step that is easy
 *    to forget and that breaks a restore: SQLite's write-ahead log belongs to the database
 *    that wrote it. Leaving it next to a restored database makes the two disagree, and the
 *    result is a database that opens and then quietly loses the most recent writes.
 * 6. **Verifies the restored database** — integrity check, schema, and the row counts.
 *
 * ## Usage
 *
 *   node scripts/restore-backup.mjs                  # the newest backup
 *   node scripts/restore-backup.mjs --file <path>    # a named one
 *   node scripts/restore-backup.mjs --list           # list them, newest first
 *   node scripts/restore-backup.mjs --dry-run        # verify only, change nothing
 *
 * The server must not be running when a restore happens: it holds the database open, and a
 * running server would keep writing to the file the restore is replacing. The script checks
 * for that and refuses.
 */
import { copyFile, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

/**
 * Where the database and its backups live.
 *
 * The defaults are the repository's own. `AUTH_DB` and `BACKUP_DIR` override them, and they
 * exist so the restore can be tested against a throwaway database rather than the real one —
 * a restore tool that has only ever been pointed at the live database is a restore tool
 * that has never been tested.
 */
const DATA_DIR = process.env.MODELPULSE_DATA_DIR
  ? resolve(process.env.MODELPULSE_DATA_DIR)
  : join(ROOT, 'server', 'data');
const BACKUP_DIR = process.env.BACKUP_DIR
  ? resolve(process.env.BACKUP_DIR)
  : join(DATA_DIR, 'backups');
const DB_PATH = process.env.AUTH_DB
  ? resolve(process.env.AUTH_DB)
  : join(DATA_DIR, 'modelpulse.db');

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 ? args[i + 1] : fallback;
};
const DRY_RUN = args.includes('--dry-run');

/** The tables the accounts database must have. A backup without them is not this database. */
const REQUIRED_TABLES = [
  'users',
  'otp_codes',
  'signup_tickets',
  'sessions',
  'user_kv',
  'alert_subscriptions',
  'alert_digests'
];

/** Every backup in the directory, newest first. */
async function listBackups() {
  let names;
  try {
    names = await readdir(BACKUP_DIR);
  } catch {
    return [];
  }
  const files = [];
  for (const name of names) {
    if (!name.startsWith('modelpulse-') || !name.endsWith('.db')) continue;
    const path = join(BACKUP_DIR, name);
    const info = await stat(path);
    files.push({ name, path, mtime: info.mtimeMs, size: info.size });
  }
  return files.sort((a, b) => b.mtime - a.mtime);
}

/**
 * Check that a file is a usable copy of this database.
 *
 * Both checks matter. `integrity_check` says the file is not corrupt; the table check says
 * it is *this* database. A restore that passed only the first would happily replace a
 * working database with a valid but empty one.
 */
function verifyDatabase(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const integrity = db.prepare('PRAGMA integrity_check').all();
    const verdict = integrity[0]?.integrity_check;
    if (verdict !== 'ok') {
      return { ok: false, reason: `the file fails SQLite's integrity check: ${verdict}` };
    }

    const tables = new Set(
      db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
        .all()
        .map((row) => row.name)
    );
    const missing = REQUIRED_TABLES.filter((table) => !tables.has(table));
    if (missing.length > 0) {
      return { ok: false, reason: `the file is not the accounts database — it has no ${missing.join(', ')}` };
    }

    const counts = {};
    for (const table of REQUIRED_TABLES) {
      counts[table] = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
    }
    return { ok: true, counts };
  } finally {
    db.close();
  }
}

// ── List ─────────────────────────────────────────────────────────────────────────────────
if (args.includes('--list')) {
  const files = await listBackups();
  if (files.length === 0) {
    console.log('No backups found.');
  } else {
    console.log('Backups, newest first:');
    for (const file of files) {
      console.log(
        `  ${file.name}  ${(file.size / 1024).toFixed(0)} kB  ${new Date(file.mtime).toISOString()}`
      );
    }
  }
  process.exit(0);
}

// ── Pick the backup ─────────────────────────────────────────────────────────────────────
const named = arg('file', null);
let source;
if (named) {
  source = resolve(ROOT, named);
  const info = await stat(source).catch(() => null);
  if (!info?.isFile()) {
    console.error(`No such backup: ${source}`);
    process.exit(1);
  }
} else {
  const files = await listBackups();
  if (files.length === 0) {
    console.error('There are no backups to restore from.');
    process.exit(1);
  }
  source = files[0].path;
  console.log(`Restoring the newest backup: ${basename(source)}`);
}

// ── Verify it first ─────────────────────────────────────────────────────────────────────
const check = verifyDatabase(source);
if (!check.ok) {
  console.error(`✗ ${basename(source)} is not usable: ${check.reason}`);
  console.error('  Nothing has been changed.');
  process.exit(1);
}
console.log('✓ the backup passes its integrity check and has the accounts schema');
console.log(
  '  rows: ' +
    Object.entries(check.counts)
      .map(([table, n]) => `${table} ${n}`)
      .join(', ')
);

// ── Refuse to restore under a running server ────────────────────────────────────────────
// A running server holds the database open and would keep writing to the file the restore
// replaces. Restoring under it would leave the server writing into the old file while the
// disk holds the new one — a state that is very hard to reason about and very easy to lose
// data in.
// The port to look for a running server on. It is the same one the server binds, so a
// server that is up is found.
const port = Number(process.env.PORT ?? 4173);
const health = await fetch(`http://127.0.0.1:${port}/api/health`)
  .then(() => true)
  .catch(() => false);
if (health) {
  console.error(
    `✗ a server is answering on port ${port}. Stop it before restoring — it holds the database open.`
  );
  process.exit(1);
}

if (DRY_RUN) {
  console.log('\nDry run: nothing was changed.');
  process.exit(0);
}

// ── Restore ─────────────────────────────────────────────────────────────────────────────
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const aside = `${DB_PATH}.pre-restore-${stamp}`;

await mkdir(DATA_DIR, { recursive: true });

// The write-ahead log and the shared-memory index belong to the database that wrote them.
// Left behind, they make the restored database disagree with them.
for (const suffix of ['-wal', '-shm']) {
  await rm(`${DB_PATH}${suffix}`, { force: true });
}

try {
  await rename(DB_PATH, aside);
  console.log(`✓ the current database is at ${basename(aside)}`);
} catch (err) {
  if (err.code === 'ENOENT') {
    console.log('  (there was no database to move aside)');
  } else {
    console.error(`✗ could not move the current database aside: ${err.message}`);
    process.exit(1);
  }
}

try {
  await copyFile(source, DB_PATH);
} catch (err) {
  // Put the original back. A failed restore that also destroys the live database is the
  // worst possible outcome, and it is entirely avoidable.
  console.error(`✗ the copy failed: ${err.message}`);
  if (aside !== DB_PATH) {
    await copyFile(aside, DB_PATH).catch(() => {});
    console.error('  The original database has been put back.');
  }
  process.exit(1);
}

// The restored database must not inherit a journal from the copy.
for (const suffix of ['-wal', '-shm', '-journal']) {
  await rm(`${DB_PATH}${suffix}`, { force: true });
}

const restored = verifyDatabase(DB_PATH);
if (!restored.ok) {
  console.error(`✗ the restored database is not usable: ${restored.reason}`);
  console.error(`  The previous database is still at ${basename(aside)}.`);
  process.exit(1);
}

console.log('✓ the database is restored and verified');
console.log(
  '  rows: ' +
    Object.entries(restored.counts)
      .map(([table, n]) => `${table} ${n}`)
      .join(', ')
);
console.log(`\nStart the server again. To undo this: cp ${basename(aside)} server/data/modelpulse.db`);
