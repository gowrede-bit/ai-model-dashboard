#!/usr/bin/env node
/**
 * Restore the newest OFFSITE backup into a throwaway directory and prove it works.
 *
 * ## Why this is separate from the local restore test
 *
 * `scripts/check-backup-restore.mjs` proves that the server's own backup-and-restore path
 * works. The copy that leaves the box is a different artefact: it travels through SCP and
 * a cloud-sync client before it reaches Google Drive. A local round trip cannot prove that
 * the offsite bytes can actually be restored.
 *
 * This drill closes that gap without touching the live database:
 *
 * 1. Find the newest offsite backup and read the manifest written when it arrived.
 * 2. Check the file's bytes and SHA-256 against that manifest.
 * 3. Check SQLite's own integrity verdict and the site's required tables.
 * 4. Run the REAL restore tool against a temporary home.
 * 5. Compare the restored file with the offsite source and record the row counts.
 * 6. Delete the temporary restore and write a small state file for the next audit.
 *
 * The live database is never named as the restore target, so a mistake in this script
 * cannot replace production data.
 *
 * Run:
 *   node scripts/check-offsite-restore.mjs
 *   node scripts/check-offsite-restore.mjs --dest /path/to/offsite/folder
 *   node scripts/check-offsite-restore.mjs --file /path/to/modelpulse-....db
 */
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

import { findDestination, sha256, verifyDatabase } from './pull-offsite-backup.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);

function argValue(flag, fallback = null) {
  const index = args.indexOf(flag);
  if (index !== -1 && args[index + 1]) return args[index + 1];
  return fallback;
}

const REQUIRED_TABLES = [
  'users',
  'otp_codes',
  'signup_tickets',
  'sessions',
  'user_kv',
  'alert_subscriptions',
  'alert_digests'
];

/** The newest offsite database, by the timestamp the backup filename carries. */
export async function newestOffsiteBackup(dest) {
  const names = await readdir(dest);
  return (
    names
      .filter((name) => /^modelpulse-.*\.db$/.test(name))
      .sort()
      .reverse()[0] ?? null
  );
}

/** The row counts that prove the restored file is the site's accounts database. */
export function databaseCounts(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const tables = new Set(
      db
        .prepare("SELECT name FROM sqlite_master WHERE type='table'")
        .all()
        .map((row) => row.name)
    );
    const missing = REQUIRED_TABLES.filter((table) => !tables.has(table));
    if (missing.length > 0) {
      throw new Error(`the database is missing the required tables: ${missing.join(', ')}`);
    }
    const counts = {};
    for (const table of REQUIRED_TABLES) {
      counts[table] = Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n);
    }
    return counts;
  } finally {
    db.close();
  }
}

/** Read and enforce the manifest written beside the offsite copy when it arrived. */
export async function verifyOffsiteManifest(file) {
  const manifestPath = `${file}.json`;
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch (err) {
    throw new Error(`the offsite backup has no readable manifest (${manifestPath}): ${err.message}`);
  }

  if (manifest.file !== basename(file)) {
    throw new Error(`the manifest names ${manifest.file}, not ${basename(file)}`);
  }
  const info = await stat(file);
  if (Number(manifest.bytes) !== info.size) {
    throw new Error(
      `the offsite backup is ${info.size} bytes, but its manifest recorded ${manifest.bytes}`
    );
  }
  const digest = sha256(file);
  if (manifest.sha256 !== digest) {
    throw new Error('the offsite backup does not match the SHA-256 in its manifest');
  }
  if (manifest.integrity !== 'ok') {
    throw new Error(`the offsite manifest recorded an integrity failure: ${manifest.integrity}`);
  }
  return { manifest, digest };
}

/** Run the production restore tool, but into a temporary home. */
async function runRestore(source, home) {
  const dataDir = join(home, 'server', 'data');
  const backupDir = join(dataDir, 'backups');
  const target = join(dataDir, 'modelpulse.db');
  await mkdir(backupDir, { recursive: true });
  const staged = join(backupDir, basename(source));
  await copyFile(source, staged);

  const child = spawn(
    process.execPath,
    [join(ROOT, 'scripts', 'restore-backup.mjs'), '--file', staged],
    {
      cwd: ROOT,
      env: {
        ...process.env,
        AUTH_DB: target,
        BACKUP_DIR: backupDir,
        MODELPULSE_DATA_DIR: dataDir,
        // Nothing should answer here. The restore tool refuses to run while a server holds
        // the database open, and this keeps the check independent of the local site.
        PORT: '1'
      },
      stdio: ['ignore', 'pipe', 'pipe']
    }
  );

  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  const code = await new Promise((done, fail) => {
    child.on('error', fail);
    child.on('exit', done);
  });
  if (code !== 0) {
    throw new Error(`the production restore tool failed (exit ${code}):\n${output.trim()}`);
  }
  return { target, output };
}

/**
 * Run the whole drill.
 *
 * `source` may be a named offsite file. When it is omitted, the newest database in
 * `dest` is used. The destination is normally the cloud-synced folder; a named source
 * may live elsewhere, but its manifest must still be beside it.
 */
export async function runOffsiteRestoreDrill({
  dest = null,
  source = null,
  stateFile = join(homedir(), '.config', 'modelpulse', 'offsite-restore-drill.json')
} = {}) {
  const started = Date.now();
  let destination = dest;
  let file = source ? resolve(source) : null;
  let home = null;

  try {
    if (!file) {
      destination = destination ? resolve(destination) : findDestination();
      if (!destination) {
        throw new Error(
          'no cloud-synced offsite folder was found; pass --dest or set OFFSITE_BACKUP_DEST'
        );
      }
      const name = await newestOffsiteBackup(destination);
      if (!name) throw new Error(`no offsite backup was found in ${destination}`);
      file = join(destination, name);
    }

    const { manifest, digest } = await verifyOffsiteManifest(file);
    const integrity = verifyDatabase(file);
    if (integrity.integrity !== 'ok' || integrity.tables === 0) {
      throw new Error(`the offsite database did not pass its integrity check: ${integrity.integrity}`);
    }
    const before = databaseCounts(file);

    home = await mkdtemp(join(tmpdir(), 'modelpulse-offsite-restore-'));
    const restored = await runRestore(file, home);
    const afterDigest = sha256(restored.target);
    if (afterDigest !== digest) {
      throw new Error('the restored database does not match the offsite source byte for byte');
    }
    const after = databaseCounts(restored.target);
    for (const table of REQUIRED_TABLES) {
      if (after[table] !== before[table]) {
        throw new Error(
          `the restored ${table} row count is ${after[table]}, expected ${before[table]}`
        );
      }
    }

    const state = {
      at: new Date().toISOString(),
      ok: true,
      file: basename(file),
      source: file,
      destination,
      bytes: Number(manifest.bytes),
      sha256: digest,
      integrity: integrity.integrity,
      tables: integrity.tables,
      counts: after,
      durationMs: Date.now() - started,
      liveDatabaseTouched: false
    };
    await mkdir(dirname(stateFile), { recursive: true });
    await writeFile(stateFile, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    return state;
  } catch (err) {
    const state = {
      at: new Date().toISOString(),
      ok: false,
      file: file ? basename(file) : null,
      source: file,
      destination,
      error: err.message,
      durationMs: Date.now() - started,
      liveDatabaseTouched: false
    };
    await mkdir(dirname(stateFile), { recursive: true });
    await writeFile(stateFile, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    throw err;
  } finally {
    if (home) await rm(home, { recursive: true, force: true });
  }
}

const isMain = process.argv[1]
  ? pathToFileURL(process.argv[1]).href === import.meta.url
  : false;

if (isMain) {
  try {
    const state = await runOffsiteRestoreDrill({
      dest: argValue('--dest'),
      source: argValue('--file')
    });
    console.log(
      `✓ restored ${state.file} into a temporary home (${state.tables} tables, ${state.durationMs} ms)`
    );
    console.log(
      '  rows: ' +
        Object.entries(state.counts)
          .map(([table, count]) => `${table} ${count}`)
          .join(', ')
    );
    console.log('  the live database was not touched');
  } catch (err) {
    console.error(`✗ offsite restore drill failed: ${err.message}`);
    process.exit(1);
  }
}
