#!/usr/bin/env node
/**
 * The offsite copy, to a private GitHub repository.
 *
 * ## Why this exists
 *
 * The offsite copy used to go to Google Drive through rclone. That stopped being a viable
 * unattended destination for this project, for reasons that have nothing to do with rclone:
 *
 * - rclone's **shared** Google client id is being retired during 2026;
 * - a desktop OAuth client of our own is a **restricted** scope in Testing, which loses its
 *   refresh token after **7 days**, and moving it to production needs Google's verification;
 * - a **service account cannot upload to a personal My Drive at all** — `storageQuotaExceeded`.
 *
 * A private GitHub repository needs none of those: the project already has GitHub credentials
 * that push commits every day, a release asset is not git history, and the credentials do not
 * expire. So the offsite copy now goes there.
 *
 * ## What a run proves
 *
 * 1. The local backup is whole: SQLite's `integrity_check` plus a table count, because a
 *    readable-but-empty file is not a backup.
 * 2. Its SHA-256 is computed locally.
 * 3. The file and a manifest are uploaded as **release assets**, not as commits.
 * 4. The bytes are **read back** from the release asset and hashed again. An upload that says
 *    "done" is not evidence.
 *
 * A failure to read back, or a hash mismatch, fails the run. The state file records the
 * outcome, the destination and which credential made the copy.
 *
 * ## Usage
 *
 *   node scripts/push-offsite-github.mjs [--repo owner/name] [--keep 30] [--dry-run]
 *
 * The GitHub token comes from `GH_TOKEN` or from `--token-file`. It is never printed.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

import { cleanupSidecars, sha256, verifyDatabase } from './pull-offsite-backup.mjs';

const argValue = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  if (index === -1 || index + 1 >= process.argv.length) return fallback;
  return process.argv[index + 1];
};

const REPO = argValue('--repo', process.env.OFFSITE_REPO ?? 'gowrede-bit/modelpulse-backups');
const SOURCE_DIR = argValue('--source-dir', join('server', 'data', 'backups'));
const KEEP = Number(argValue('--keep', process.env.OFFSITE_KEEP ?? 30));
const DRY_RUN = process.argv.includes('--dry-run');
/** Where the run's own evidence goes, so the heartbeat can read the copy's age from disk. */
const STATE_FILE = argValue('--state', null);

/**
 * Write the run's state. Same shape as the rclone push wrote, because the heartbeat reads it:
 * the copy's age, whether the bytes were verified on the remote, and which credential made it.
 */
function writeState(state) {
  if (!STATE_FILE) return;
  mkdirSync(dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n', 'utf8');
}
const TOKEN_FILE = argValue(
  '--token-file',
  process.env.GH_TOKEN_FILE ?? join(homedir(), '.config', 'modelpulse', 'github-token.txt')
);

/** The newest backup file in a directory, by the name the backup task itself writes. */
function newestBackup(directory) {
  const names = readdirSync(directory)
    .filter((name) => name.endsWith('.db'))
    .sort();
  return names.length > 0 ? names[names.length - 1] : null;
}

/** The GitHub token, from the environment or from a file with mode 600. Never printed. */
function githubToken() {
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  if (existsSync(TOKEN_FILE)) return readFileSync(TOKEN_FILE, 'utf8').trim();
  throw new Error(
    'no GitHub token. Set GH_TOKEN, or write the token to ' +
      `${TOKEN_FILE} with mode 600 — a token is a credential, not a thing to print.`
  );
}

/** One GitHub API call, returning the status and the parsed body. */
async function api(path, { method = 'GET', token, body = null, binary = null } = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      ...(binary ? { 'content-type': 'application/octet-stream' } : { 'content-type': 'application/json' }),
      'user-agent': 'modelpulse-offsite/1.0'
    },
    body: binary ?? (body ? JSON.stringify(body) : undefined)
  });
  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = { raw: text.slice(0, 400) };
  }
  return { status: response.status, body: parsed };
}

/** Create (or find) today's release. */
async function ensureRelease(repo, tag, name, token) {
  const existing = await api(`/repos/${repo}/releases/tags/${encodeURIComponent(tag)}`, { token });
  if (existing.status === 200) return existing.body;
  if (existing.status !== 404) {
    throw new Error(`could not read the release ${tag}: HTTP ${existing.status} ${JSON.stringify(existing.body)?.slice(0, 300)}`);
  }
  const created = await api(`/repos/${repo}/releases`, {
    method: 'POST',
    token,
    body: { tag_name: tag, name, body: name, draft: false, prerelease: false }
  });
  if (created.status !== 201) {
    throw new Error(`could not create the release ${tag}: HTTP ${created.status} ${JSON.stringify(created.body)?.slice(0, 300)}`);
  }
  return created.body;
}

/** Upload one asset to a release, then read it back and hash it. */
async function uploadAndVerify(release, fileName, bytes, token) {
  // Idempotent by construction: a re-push of the same day replaces the asset rather than
  // failing with 422 already_exists. An asset that already exists with this name is deleted
  // first — a stale copy must not be left standing beside a newer one.
  const existing = await api(`/repos/${REPO}/releases/${release.id}/assets?per_page=100`, { token });
  for (const asset of existing.body ?? []) {
    if (asset.name !== fileName) continue;
    const deleted = await api(`/repos/${REPO}/releases/assets/${asset.id}`, {
      method: 'DELETE',
      token
    });
    if (deleted.status !== 204) {
      throw new Error(`could not replace the existing asset ${fileName}: HTTP ${deleted.status}`);
    }
  }

  const uploadUrl = release.upload_url.replace('{?name,label}', '');
  const upload = await fetch(`${uploadUrl}?name=${encodeURIComponent(fileName)}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/octet-stream',
      'user-agent': 'modelpulse-offsite/1.0'
    },
    body: bytes
  });
  const asset = await upload.json();
  if (upload.status !== 201) {
    throw new Error(`the asset upload failed: HTTP ${upload.status} ${JSON.stringify(asset)?.slice(0, 300)}`);
  }

  // Read it back through the **asset API endpoint**, with the binary accept header. A
  // `browser_download_url` for a private repo answers 404 unless the request is made that way,
  // and an upload that says "done" is not evidence the bytes arrived.
  const download = await fetch(
    `https://api.github.com/repos/${REPO}/releases/assets/${asset.id}`,
    {
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/octet-stream',
        'user-agent': 'modelpulse-offsite/1.0'
      }
    }
  );
  if (download.status !== 200) {
    throw new Error(`could not read the asset back: HTTP ${download.status}`);
  }
  const returned = Buffer.from(await download.arrayBuffer());
  const digest = createHash('sha256').update(returned).digest('hex');
  return { bytes: returned.length, sha256: digest };
}

/** Prune releases older than `keep` days. Returns the tags removed. */
async function pruneOldReleases(repo, keep, token, now) {
  const cutoff = now.getTime() - keep * 24 * 60 * 60 * 1000;
  const removed = [];
  const releases = await api(`/repos/${repo}/releases?per_page=100`, { token });
  if (releases.status !== 200) {
    throw new Error(`could not list releases: HTTP ${releases.status}`);
  }
  for (const release of releases.body ?? []) {
    if (!release.tag_name.startsWith('offsite-')) continue;
    const date = Date.parse(release.created_at ?? release.published_at ?? '');
    if (Number.isNaN(date) || date >= cutoff) continue;
    const deleted = await api(`/repos/${repo}/releases/${release.id}`, { method: 'DELETE', token });
    if (deleted.status !== 204) {
      throw new Error(`could not delete release ${release.tag_name}: HTTP ${deleted.status}`);
    }
    removed.push(release.tag_name);
  }
  return removed;
}

async function main() {
  const token = githubToken();
  const started = Date.now();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  if (!existsSync(SOURCE_DIR)) throw new Error(`the backup directory does not exist: ${SOURCE_DIR}`);
  const name = newestBackup(SOURCE_DIR);
  if (!name) throw new Error(`no backup file found in ${SOURCE_DIR}`);
  const file = join(SOURCE_DIR, name);

  const check = verifyDatabase(file);
  if (check.integrity !== 'ok') {
    throw new Error(`the local backup failed SQLite's integrity check: ${check.integrity}`);
  }
  if (check.tables === 0) throw new Error('the local backup has no tables — it is an empty database');
  const bytes = readFileSync(file);
  const digest = sha256(file);
  cleanupSidecars(file);

  const manifest = {
    file: name,
    source: `box:${file}`,
    bytes: bytes.length,
    sha256: digest,
    integrity: check.integrity,
    tables: check.tables,
    storedAt: now.toISOString()
  };

  if (DRY_RUN) {
    console.log(JSON.stringify({ ...manifest, dryRun: true, repo: REPO, verifiedRemote: false }, null, 2));
    return;
  }

  const tag = `offsite-${today}`;
  const release = await ensureRelease(REPO, tag, `Offsite backup ${today}`, token);

  const uploaded = await uploadAndVerify(release, name, bytes, token);
  if (uploaded.bytes !== bytes.length) {
    throw new Error(`the copy in ${REPO} is ${uploaded.bytes} bytes, the local backup is ${bytes.length}`);
  }
  if (uploaded.sha256 !== digest) {
    throw new Error(`the copy in ${REPO} hashes to ${uploaded.sha256}, the local backup hashes to ${digest}`);
  }

  // The manifest travels beside the database, the way it did on Drive.
  const manifestBytes = Buffer.from(JSON.stringify(manifest, null, 2), 'utf8');
  await uploadAndVerify(release, `${name}.json`, manifestBytes, token);

  const removed = await pruneOldReleases(REPO, KEEP, token, now);

  const state = {
    ...manifest,
    at: now.toISOString(),
    ok: true,
    remote: `github:${REPO}`,
    destination: `github:${REPO}`,
    release: tag,
    verifiedRemote: true,
    clientId: 'github-token',
    pruned: removed,
    durationMs: Date.now() - started,
    liveDatabaseTouched: false
  };
  writeState(state);
  console.log(JSON.stringify(state, null, 2));
}

main().catch((err) => {
  // A failed run writes the failure too. A log line is not a fact; the state file is.
  try {
    writeState({ at: new Date().toISOString(), ok: false, error: String(err?.message ?? err) });
  } catch {
    /* the failure itself must not be hidden by a failure to record it */
  }
  console.error(`push-offsite-github: ${err?.message ?? err}`);
  process.exitCode = 1;
});
