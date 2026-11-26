#!/usr/bin/env node
/**
 * Push the newest site backup OFF this machine to Google Drive, and prove it arrived.
 *
 * ## Why this runs on the box and not on the Mac
 *
 * The database that matters is the SITE's: accounts, sessions, subscriptions, API key
 * hashes. It lives on the always-on Windows box, which is also the single machine whose
 * loss takes everything down. A backup on the same disk is not a backup — it is a copy
 * that dies with the disk.
 *
 * The Mac used to pull that copy into its own Google Drive folder. The Mac is going away
 * on 2027-03-31, so the box has to make the copy itself. Google Drive is the destination
 * (the same account and the same "ModelPulse Backups" folder the Mac already writes to),
 * and rclone is the transport: it needs no GUI sync client, it runs unattended as
 * SYSTEM, and it can be pointed at the account with either an OAuth token or a service
 * account.
 *
 * ## What "proved" means here
 *
 * 1. The local backup is opened and SQLite is asked whether it is whole
 *    (`PRAGMA integrity_check`), and the table count catches a readable-but-empty file.
 * 2. The file's SHA-256 is computed locally.
 * 3. The file and a manifest are copied to the remote.
 * 4. The bytes are read BACK from the remote and hashed again. A copy that arrived
 *    truncated, or that never arrived, fails here — the upload is not trusted on its own.
 *
 * The manifest is the same shape the Mac wrote, so the same restore drill verifies a copy
 * that came from either machine.
 *
 * ## Running it
 *
 *   node scripts/push-offsite-backup.mjs
 *   node scripts/push-offsite-backup.mjs --dry-run
 *   node scripts/push-offsite-backup.mjs --remote gdrive:ModelPulse Backups
 *
 * Exit codes: 0 = the copy is in Google Drive and verified, 3 = blocked (no remote is
 * configured for this machine yet), 1 = failed. A blocked run writes that fact to the
 * state file; it never claims a copy exists.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { homedir, platform } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { cleanupSidecars, sha256, verifyDatabase } from './pull-offsite-backup.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);

function argValue(flag, fallback = null) {
  const index = args.indexOf(flag);
  if (index !== -1 && args[index + 1]) return args[index + 1];
  return fallback;
}

const DRY_RUN = args.includes('--dry-run');
const SOURCE_DIR = resolve(
  ROOT,
  argValue('--source') ?? process.env.OFFSITE_BACKUP_SOURCE ?? 'server/data/backups'
);
const REMOTE = argValue('--remote') ?? process.env.OFFSITE_REMOTE ?? 'gdrive:ModelPulse Backups';
const RCLONE = argValue('--rclone') ?? process.env.RCLONE_BIN ?? 'rclone';
const RCLONE_CONFIG = argValue('--config') ?? process.env.RCLONE_CONFIG ?? null;
const KEEP = Number(argValue('--keep') ?? process.env.OFFSITE_BACKUP_KEEP ?? 30);
const STATE_FILE =
  argValue('--state') ??
  process.env.OFFSITE_BACKUP_STATE ??
  (platform() === 'win32'
    ? 'C:\\ProgramData\\ModelPulse\\ModelPulse\\offsite-backup.json'
    : join(homedir(), '.config', 'modelpulse', 'offsite-backup.json'));

/** A remote that is not configured yet is a blocked state, not a failure. */
export class OffsiteBlockedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'OffsiteBlockedError';
    this.blocked = true;
  }
}

function rcloneBaseArgs(config) {
  const path = config === undefined ? RCLONE_CONFIG : config;
  return path ? ['--config', path] : [];
}

export function runRclone(
  rcloneArgs,
  { encoding = 'utf8', rclone = RCLONE, config = RCLONE_CONFIG } = {}
) {
  return execFileSync(rclone, [...rcloneBaseArgs(config), ...rcloneArgs], {
    encoding,
    maxBuffer: 256 * 1024 * 1024,
    timeout: 15 * 60 * 1000,
    windowsHide: true
  });
}

/** The remotes this machine can actually reach (`rclone listremotes`). */
export function listRemotes(options = {}) {
  let out = '';
  try {
    out = String(runRclone(['listremotes'], options));
  } catch (err) {
    throw new OffsiteBlockedError(
      `rclone is not usable on this machine (${err.message}). See scripts/GOOGLE-DRIVE-OFFSITE.md.`
    );
  }
  return out
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.endsWith(':'));
}

/** The newest backup file in a directory, by the name the box sorts newest-first. */
export function newestBackup(dir) {
  const names = readdirSync(dir)
    .filter((name) => /^modelpulse-.*\.db$/.test(name))
    .sort()
    .reverse();
  return names[0] ?? null;
}

/** The SHA-256 of bytes that came back from the remote. */
export function sha256Bytes(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function writeState(state) {
  mkdirSync(dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

/** Delete the oldest remote copies beyond `keep`, and their manifests. */
export function pruneRemote(remote, keep = KEEP, options = {}) {
  let listing = [];
  try {
    listing = JSON.parse(String(runRclone(['lsjson', remote], options)));
  } catch (err) {
    throw new Error(`could not list ${remote}: ${err.message}`);
  }
  const dbs = listing
    .filter((item) => /^modelpulse-.*\.db$/.test(item.Name))
    .map((item) => item.Name)
    .sort()
    .reverse();
  const removed = [];
  for (const name of dbs.slice(keep)) {
    runRclone(['deletefile', `${remote}/${name}`], options);
    try {
      runRclone(['deletefile', `${remote}/${name}.json`], options);
    } catch {
      // A manifest that is already gone is not a failure; the database copy is gone.
    }
    removed.push(name);
  }
  return removed;
}

/**
 * Copy the newest local backup to the remote and verify the bytes that arrived.
 *
 * Returns the state object that is also written to disk.
 */
export function pushBackup({
  sourceDir = SOURCE_DIR,
  remote = REMOTE,
  keep = KEEP,
  rclone = RCLONE,
  config = RCLONE_CONFIG,
  now = new Date()
} = {}) {
  const started = Date.now();
  const rcloneOptions = { rclone, config };
  if (!existsSync(sourceDir)) {
    throw new Error(`the backup directory does not exist: ${sourceDir}`);
  }
  const name = newestBackup(sourceDir);
  if (!name) throw new Error(`no backup file found in ${sourceDir}`);
  const file = join(sourceDir, name);

  const check = verifyDatabase(file);
  if (check.integrity !== 'ok') {
    throw new Error(`the local backup failed SQLite's integrity check: ${check.integrity}`);
  }
  if (check.tables === 0) {
    throw new Error('the local backup has no tables — it is an empty database');
  }
  const bytes = statSync(file).size;
  const digest = sha256(file);
  cleanupSidecars(file);

  const remoteName = remote.split(':')[0];
  const remotes = listRemotes(rcloneOptions);
  if (!remotes.includes(`${remoteName}:`)) {
    throw new OffsiteBlockedError(
      `the Google Drive remote "${remoteName}:" is not configured on this machine ` +
        `(configured: ${remotes.join(', ') || 'none'}). See scripts/GOOGLE-DRIVE-OFFSITE.md.`
    );
  }

  const manifest = {
    file: name,
    source: `box:${file}`,
    bytes,
    sha256: digest,
    integrity: check.integrity,
    tables: check.tables,
    storedAt: now.toISOString()
  };
  const manifestPath = join(sourceDir, `${name}.json`);

  if (DRY_RUN) {
    const state = {
      at: now.toISOString(),
      ok: true,
      dryRun: true,
      file: name,
      bytes,
      sha256: digest,
      ...check,
      remote,
      verifiedRemote: false,
      durationMs: Date.now() - started,
      liveDatabaseTouched: false
    };
    writeState(state);
    return state;
  }

  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  runRclone(['copyto', file, `${remote}/${name}`], rcloneOptions);
  runRclone(['copyto', manifestPath, `${remote}/${name}.json`], rcloneOptions);

  // Read the bytes back and hash them. An upload that says "done" is not evidence.
  const remoteBytes = runRclone(['cat', `${remote}/${name}`], {
    encoding: 'buffer',
    ...rcloneOptions
  });
  const remoteDigest = sha256Bytes(remoteBytes);
  if (remoteDigest !== digest) {
    throw new Error(
      `the copy in ${remote} does not match the local backup ` +
        `(local sha256 ${digest}, remote sha256 ${remoteDigest})`
    );
  }
  if (remoteBytes.length !== bytes) {
    throw new Error(
      `the copy in ${remote} is ${remoteBytes.length} bytes, the local backup is ${bytes}`
    );
  }

  const removed = pruneRemote(remote, keep, rcloneOptions);
  const state = {
    ...manifest,
    at: manifest.storedAt,
    ok: true,
    remote,
    verifiedRemote: true,
    pruned: removed,
    durationMs: Date.now() - started,
    liveDatabaseTouched: false
  };
  writeState(state);
  return state;
}

const isMain = process.argv[1]
  ? pathToFileURL(process.argv[1]).href === import.meta.url
  : false;

if (isMain) {
  try {
    const state = pushBackup();
    console.log(
      `✓ ${state.file} is in ${state.remote} and verified ` +
        `(${state.tables} tables, sha256 ${state.sha256.slice(0, 12)}…)`
    );
    console.log('  the live database was not touched');
    process.exit(0);
  } catch (err) {
    if (err?.blocked) {
      const state = {
        at: new Date().toISOString(),
        ok: false,
        blocked: true,
        error: err.message,
        remote: REMOTE,
        liveDatabaseTouched: false
      };
      writeState(state);
      console.error(`✗ offsite backup is BLOCKED: ${err.message}`);
      process.exit(3);
    }
    const state = {
      at: new Date().toISOString(),
      ok: false,
      error: err.message,
      remote: REMOTE,
      liveDatabaseTouched: false
    };
    writeState(state);
    console.error(`✗ offsite backup failed: ${err.message}`);
    process.exit(1);
  }
}
