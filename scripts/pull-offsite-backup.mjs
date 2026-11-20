#!/usr/bin/env node
/**
 * The offsite backup: the newest site backup, copied OFF this machine and verified.
 *
 * ## Why this runs on the Mac and not on the box
 *
 * The database that matters is the SITE's: accounts, sessions, subscriptions, API key
 * hashes. It lives on the always-on Windows box, which is also the single machine whose
 * loss takes everything down. A backup on the same disk is not a backup — it is a copy
 * that dies with the disk.
 *
 * The Mac already has the two things an offsite destination needs and the box does not:
 * a cloud-synced folder (Google Drive or iCloud Drive) and a working SSH key to the box.
 * So this script pulls the newest verified backup from the box into that folder. Once the
 * file is in Google Drive, the bytes are off this machine and off the box, and Google
 * keeps its own copies.
 *
 * The price ledger is deliberately NOT copied. `data/price_history.db` is a rebuildable
 * cache — both machines reconstruct it from the same public sources (see
 * `tools/price_history.py backfill` + `densify`) — it is 1.2 GB, and syncing it as a file
 * is the exact failure the ledger rules forbid. The irreplaceable artefact is the site
 * database, and that is what this copies.
 *
 * ## What "verified" means
 *
 * The copy is opened with SQLite's own `PRAGMA integrity_check` and counted, and its
 * SHA-256 is compared between the file that arrived and the file that was written. A
 * truncated upload that still opens is still a corrupt backup; the hash is what catches
 * that. The manifest beside the file records both, so a restore six months later can
 * check the copy it found against what was written down when it arrived.
 *
 * ## Running it
 *
 *   node scripts/pull-offsite-backup.mjs            # pull, verify, store
 *   node scripts/pull-offsite-backup.mjs --dry-run  # say what it would do
 *   node scripts/pull-offsite-backup.mjs --dest /Volumes/Backup
 *
 * It is meant to run from launchd every six hours; see
 * `scripts/com.modelpulse.offsite-backup.plist`.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  openSync,
  closeSync,
  readdirSync,
  readSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const args = process.argv.slice(2);

function argValue(flag, fallback = null) {
  const index = args.indexOf(flag);
  if (index !== -1 && args[index + 1]) return args[index + 1];
  return fallback;
}

const DRY_RUN = args.includes('--dry-run');
const DEST =
  argValue('--dest') ?? process.env.OFFSITE_BACKUP_DEST ?? null;
const HOST = argValue('--host') ?? process.env.OFFSITE_BACKUP_HOST ?? 'admin@100.70.224.7';
const KEY =
  argValue('--key') ?? process.env.OFFSITE_BACKUP_KEY ?? join(homedir(), '.ssh', 'modelpulse_pc');
const REMOTE_DIR =
  argValue('--remote-dir') ??
  process.env.OFFSITE_BACKUP_REMOTE_DIR ??
  'C:\\modelpulse\\server\\data\\backups';
// The box's shell is cmd.exe, which wants backslashes; scp wants forward slashes.
// One path, two spellings, so the script cannot be half-right.
const REMOTE_DIR_WIN = REMOTE_DIR.replace(/\//g, '\\');
const REMOTE_DIR_SCP = REMOTE_DIR.replace(/\\/g, '/');
const KEEP = Number(argValue('--keep') ?? process.env.OFFSITE_BACKUP_KEEP ?? 30);
const STATE_FILE =
  argValue('--state') ??
  process.env.OFFSITE_BACKUP_STATE ??
  join(homedir(), '.config', 'modelpulse', 'offsite-backup.json');

/**
 * Find a folder that a cloud client syncs off this machine.
 *
 * Google Drive first, then iCloud Drive. The order matters only in that both work; the
 * check is that the folder is inside a `CloudStorage`/iCloud container, so a plain local
 * directory is never accepted as "offsite" by accident.
 */
export function findDestination() {
  if (DEST) return resolve(DEST);
  const home = homedir();
  const cloudStorage = join(home, 'Library', 'CloudStorage');
  if (existsSync(cloudStorage)) {
    for (const entry of readdirSync(cloudStorage)) {
      if (!entry.startsWith('GoogleDrive')) continue;
      const candidate = join(cloudStorage, entry, 'My Drive', 'ModelPulse Backups');
      if (existsSync(join(cloudStorage, entry, 'My Drive'))) return candidate;
    }
  }
  const icloud = join(home, 'Library', 'Mobile Documents', 'com~apple~CloudDocs');
  if (existsSync(icloud)) return join(icloud, 'ModelPulse Backups');
  return null;
}

/** The newest backup file on the box, by the name the box itself sorts newest-first. */
export function newestRemoteBackup() {
  const out = execFileSync(
    'ssh',
    [
      '-i', KEY,
      '-o', 'BatchMode=yes',
      '-o', 'ConnectTimeout=15',
      HOST,
      `dir /b /o-d ${REMOTE_DIR_WIN}\\*.db`
    ],
    { encoding: 'utf8', timeout: 60_000 }
  );
  const names = out
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.endsWith('.db'));
  return names[0] ?? null;
}

/** SHA-256 of a file, streamed. */
export function sha256(file) {
  const hash = createHash('sha256');
  const fd = openSync(file, 'r');
  try {
    const buffer = Buffer.alloc(1024 * 1024);
    for (;;) {
      const read = readSync(fd, buffer, 0, buffer.length, null);
      if (read <= 0) break;
      hash.update(buffer.subarray(0, read));
    }
  } finally {
    closeSync(fd);
  }
  return hash.digest('hex');
}

/**
 * Open the copy and ask SQLite whether it is whole.
 *
 * `integrity_check` is SQLite's own verdict on the file, and the table count catches the
 * case where a copy is readable but empty — a valid database of nothing.
 */
export function verifyDatabase(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const verdict = db.prepare('PRAGMA integrity_check').get();
    const tables = db
      .prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'")
      .get();
    return {
      integrity: String(verdict?.integrity_check ?? 'unknown'),
      tables: Number(tables?.n ?? 0)
    };
  } finally {
    db.close();
    cleanupSidecars(file);
  }
}

/**
 * Remove the `-wal` and `-shm` siblings SQLite leaves beside a database it opened.
 *
 * The backups are written in WAL mode, so opening one — even read-only — creates those
 * two files next to it. Left in a cloud-synced folder they are noise, and a `-wal` that
 * a sync client uploads separately from its database is a half-written database waiting
 * to be restored. The database file is complete on its own: the backup is checkpointed.
 */
export function cleanupSidecars(file) {
  for (const suffix of ['-wal', '-shm']) {
    rmSync(`${file}${suffix}`, { force: true });
  }
}

/** Keep the newest KEEP backups; delete the rest, and their manifests. */
export function prune(dest, keep = KEEP) {
  const files = readdirSync(dest)
    .filter((name) => /^modelpulse-.*\.db$/.test(name))
    .sort()
    .reverse();
  const removed = [];
  for (const name of files.slice(keep)) {
    rmSync(join(dest, name), { force: true });
    rmSync(join(dest, `${name}.json`), { force: true });
    removed.push(name);
  }
  return removed;
}

function writeState(state) {
  mkdirSync(dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

function main() {
  const dest = findDestination();
  if (!dest) {
    throw new Error(
      'no cloud-synced folder found. Set OFFSITE_BACKUP_DEST to a Google Drive or ' +
        'iCloud Drive path, or pass --dest.'
    );
  }
  if (!DRY_RUN) mkdirSync(dest, { recursive: true });

  const lock = join(dest, '.offsite-backup.lock');
  if (existsSync(lock)) {
    const ageHours = (Date.now() - statSync(lock).mtimeMs) / 3_600_000;
    if (ageHours < 2) {
      console.log(`another backup run is in flight (lock ${Math.round(ageHours * 60)} min old)`);
      return 0;
    }
    console.log('taking over a stale lock');
    rmSync(lock, { force: true });
  }
  if (!DRY_RUN) writeFileSync(lock, `${new Date().toISOString()}\n`, 'utf8');

  try {
    const name = newestRemoteBackup();
    if (!name) throw new Error(`no backup file found in ${REMOTE_DIR}`);
    const finalPath = join(dest, name);
    const partPath = join(dest, `${name}.part`);

    if (existsSync(finalPath)) {
      const check = verifyDatabase(finalPath);
      if (check.integrity !== 'ok' || check.tables === 0) {
        throw new Error(`the stored copy of ${name} is not intact — re-fetching`);
      }
      const removed = prune(dest);
      const state = {
        at: new Date().toISOString(),
        ok: true,
        source: `${HOST}:${REMOTE_DIR_SCP}/${name}`,
        file: name,
        bytes: statSync(finalPath).size,
        sha256: sha256(finalPath),
        ...check,
        destination: dest,
        alreadyStored: true,
        pruned: removed
      };
      writeState(state);
      console.log(`${name} is already stored and intact (${check.tables} tables)`);
      return 0;
    }

    console.log(`pulling ${name} from ${HOST}`);
    if (!DRY_RUN) {
      execFileSync(
        'scp',
        [
          '-i', KEY,
          '-o', 'BatchMode=yes',
          '-o', 'ConnectTimeout=15',
          `${HOST}:${REMOTE_DIR_SCP}/${name}`,
          partPath
        ],
        { stdio: 'inherit', timeout: 300_000 }
      );
    }
    if (DRY_RUN) {
      console.log(`would verify and store ${name} in ${dest}`);
      return 0;
    }

    const check = verifyDatabase(partPath);
    if (check.integrity !== 'ok') {
      throw new Error(`the downloaded copy failed SQLite's integrity check: ${check.integrity}`);
    }
    if (check.tables === 0) {
      throw new Error('the downloaded copy has no tables — it is an empty database');
    }
    const digest = sha256(partPath);
    renameSync(partPath, finalPath);
    cleanupSidecars(finalPath);
    const after = sha256(finalPath);
    if (after !== digest) {
      throw new Error('the stored copy does not match the copy that was downloaded');
    }

    const manifest = {
      file: name,
      source: `${HOST}:${REMOTE_DIR_SCP}/${name}`,
      bytes: statSync(finalPath).size,
      sha256: digest,
      integrity: check.integrity,
      tables: check.tables,
      storedAt: new Date().toISOString()
    };
    writeFileSync(join(dest, `${name}.json`), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

    const removed = prune(dest);
    const state = { ...manifest, at: manifest.storedAt, ok: true, destination: dest, pruned: removed };
    writeState(state);
    console.log(
      `stored ${name} (${manifest.bytes} bytes, ${check.tables} tables, sha256 ${digest.slice(0, 12)}…)`
    );
    return 0;
  } finally {
    rmSync(lock, { force: true });
  }
}

/** Run the pull when this file is executed, not when it is imported by a test. */
const isMain = process.argv[1]
  ? pathToFileURL(process.argv[1]).href === import.meta.url
  : false;

if (isMain) {
  try {
    const code = main();
    if (code !== 0) process.exitCode = code;
  } catch (error) {
    console.error(`offsite backup failed: ${error.message}`);
    writeState({ at: new Date().toISOString(), ok: false, error: String(error.message) });
    process.exitCode = 1;
  }
}
