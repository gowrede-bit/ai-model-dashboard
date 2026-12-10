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
 * ## What else leaves the machine
 *
 * The database is not the only thing that dies with the disk. The campaign's own state does
 * too: the **append-only ledger** that records what was published, on which channel, at what
 * cost, and the **published notes** that are live on the site. Both are machine-local, and a
 * lost disk would lose the record of what was published along with the publication itself.
 *
 * So the campaign state rides along with the database copy, under `campaign-state/` and
 * `campaign-notes/` in the same remote folder.
 *
 * Two files are **never** copied, and the reason is not a comment:
 *
 *   - `credentials.json` holds the Telegram bot token, and `contacts.json` holds the owner's
 *     ntfy topic URL. A topic URL pasted into a chat is a way to send the owner a message; a
 *     bot token is the ability to post as the brand. They are capability keys, not records.
 *   - and any file whose **bytes** contain one of those keys is refused as well, wherever it
 *     is found. A copy that could leak a key is not a backup that runs unattended.
 *
 * Everything else in the campaign state — the ledger, the claims registry and its
 * content-addressed snapshots, the prepared content, the contact and rollback drill proofs —
 * is evidence, and evidence is what a backup is for.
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
  readFileSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { homedir, platform, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { cleanupSidecars, sha256, verifyDatabase } from './pull-offsite-backup.mjs';
import { rcloneClientState } from './lib/rcloneClient.mjs';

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

/**
 * The campaign's own state: the ledger that records what was published, and the notes that
 * are live.
 *
 * The notes live under the site's own tree. The growth state lives outside it — it belongs to
 * the publication runtime, not to the site — so it is named explicitly, and the default is
 * the box's own path.
 */
const CAMPAIGN_STATE_DIR = resolve(
  argValue('--campaign-state') ??
    process.env.OFFSITE_CAMPAIGN_STATE_DIR ??
    (platform() === 'win32'
      ? 'C:\\ProgramData\\ModelPulse\\Jarvis\\growth_state'
      : join(homedir(), '.jarvis', 'growth'))
);
const CAMPAIGN_NOTES_DIR = resolve(
  ROOT,
  argValue('--campaign-notes') ??
    process.env.OFFSITE_CAMPAIGN_NOTES_DIR ??
    'server/data/growth-notes'
);

/**
 * The files that never leave the machine, by name.
 *
 * `credentials.json` holds provider credentials; `contacts.json` holds the escalation routes,
 * and a route URL is a capability key — a topic URL pasted into a chat is a way to send the
 * owner a message. Neither is a record, and a backup is for records.
 */
export const CAMPAIGN_CAPABILITY_FILES = new Set(['credentials.json', 'contacts.json']);

/** Transient lock files are not evidence, and they are empty or stale offsite. */
const CAMPAIGN_EXCLUDED_SUFFIXES = ['.lock'];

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

/**
 * Which Google credential the remote is using, read from the config.
 *
 * `own` means the owner's own desktop client; `shared` means rclone's shared application, which
 * is being retired during 2026; `unknown` means the config could not be read or does not hold
 * this remote.
 *
 * The config is read, not guessed: the point is that the state's own line is evidence rather
 * than a line in a NOTICE that scrolls past.
 *
 * @param {string | undefined | null} config
 * @param {string} remoteName
 * @returns {'own' | 'shared' | 'unknown'}
 */
export function credentialMode(config, remoteName) {
  if (!config) return 'unknown';
  try {
    return rcloneClientState(readFileSync(config, 'utf8'), remoteName).mode;
  } catch {
    return 'unknown';
  }
}

/**
 * How to run a given rclone program.
 *
 * The real program is an executable (`rclone`, `rclone.exe`). A **Node script** is also
 * accepted, and is run with Node explicitly.
 *
 * ## Why this matters
 *
 * The checks that prove this machinery use a stand-in for rclone written in Node, and that
 * stand-in cannot be executed on Windows: a `.mjs` file with a `#!/usr/bin/env node` shebang
 * fails there with `EFTYPE`, because Windows has no shebang handler. Measured on the box on
 * 2026-12-09, nine of the seventeen offsite checks failed for exactly that reason — and the
 * keeper, which runs the site's own suite as its hourly baseline on that box, therefore
 * reported `baseline_failed` every hour and asked the owner to fix a site that was green
 * everywhere else.
 *
 * The offsite copy is proved on the machine that makes it. Running a Node script with Node is
 * what makes that true on Windows as well as on a Mac.
 */
export function rcloneInvocation(rclone, rcloneArgs) {
  if (/\.(mjs|cjs|js)$/i.test(String(rclone))) {
    return { command: process.execPath, args: [String(rclone), ...rcloneArgs] };
  }
  return { command: rclone, args: [...rcloneArgs] };
}

export function runRclone(
  rcloneArgs,
  { encoding = 'utf8', rclone = RCLONE, config = RCLONE_CONFIG } = {}
) {
  const { command, args } = rcloneInvocation(rclone, [...rcloneBaseArgs(config), ...rcloneArgs]);
  return execFileSync(command, args, {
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

/**
 * Every file under a directory, as `{ path, relative }` pairs.
 *
 * The walk is explicit rather than `glob`, because the exclusions below have to be applied to
 * the **path** and not only to the file name.
 */
export function walkFiles(root) {
  const found = [];
  const visit = (dir) => {
    let entries = [];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile()) {
        found.push({ path: full, relative: relative(root, full).replace(/\\/g, '/') });
      }
    }
  };
  visit(root);
  return found.sort((a, b) => (a.relative < b.relative ? -1 : 1));
}

/**
 * The capability keys that must not leave the machine.
 *
 * They are read out of the files that hold them, so the rule is enforced against the real
 * values rather than against a list of names that might drift.
 *
 * Only two kinds of value are a capability key:
 *
 *   - a **credential** — a token, a secret, a password, an API key; and
 *   - a **route** — the target of an escalation route, because a topic URL pasted into a
 *     chat is a way to send the owner a message.
 *
 * Everything else in those files is not a key. A channel id, for instance, is an address, and
 * refusing every file that happens to mention it would refuse the ledger itself — which is
 * the one file that matters most.
 */
const CREDENTIAL_NAME = /(token|secret|password|api[-_]?key|credential|passphrase)/i;

/** Collect the capability values out of a parsed JSON object, by property name. */
function collectCapabilityValues(value, name = '', out = new Set()) {
  if (typeof value === 'string') {
    const lower = String(name).toLowerCase();
    const isCredential = CREDENTIAL_NAME.test(lower);
    const isRoute = lower === 'target' || lower === 'topic' || lower === 'webhook';
    if ((isCredential || isRoute) && value.length >= 8) out.add(value);
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectCapabilityValues(item, name, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      collectCapabilityValues(item, key, out);
    }
  }
  return out;
}

export function capabilityKeys(stateDir) {
  const keys = new Set();
  for (const name of CAMPAIGN_CAPABILITY_FILES) {
    const path = join(stateDir, name);
    if (!existsSync(path)) continue;
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(path, 'utf8'));
    } catch {
      continue;
    }
    collectCapabilityValues(parsed, '', keys);
  }
  return keys;
}

/**
 * The files of one campaign tree that may be copied.
 *
 * A file is refused — loudly — when its bytes contain a capability key. That check is what
 * makes the rule more than a filename convention: a stray copy of the token in a ledger file
 * stops the copy instead of leaving the machine.
 */
export function selectCampaignFiles(root, keys = capabilityKeys(root)) {
  const selected = [];
  const refused = [];
  for (const file of walkFiles(root)) {
    const name = file.relative.split('/').pop();
    if (CAMPAIGN_CAPABILITY_FILES.has(name)) {
      refused.push({ ...file, reason: 'it holds a capability key' });
      continue;
    }
    if (CAMPAIGN_EXCLUDED_SUFFIXES.some((suffix) => name.endsWith(suffix))) {
      refused.push({ ...file, reason: 'it is a transient lock file' });
      continue;
    }
    const bytes = readFileSync(file.path);
    const text = bytes.toString('utf8');
    // The URL-encoded spelling of a key is the same key: a token in a path is a token.
    const leaked = [...keys].find(
      (key) => text.includes(key) || text.includes(encodeURIComponent(key))
    );
    if (leaked) {
      refused.push({ ...file, reason: 'it contains a capability key' });
      continue;
    }
    selected.push({ ...file, bytes: bytes.length, sha256: sha256Bytes(bytes) });
  }
  return { selected, refused };
}

/**
 * Copy the campaign's own state to the remote, and prove it arrived.
 *
 * The campaign state is evidence — the ledger that says what was published, and the notes
 * that are live — and it lives on the one disk whose loss takes everything down. So it is
 * copied off, and it is proved in two layers:
 *
 * 1. **Every file**, by content hash: `rclone check` compares the local tree with the remote
 *    tree and compares each file's content hash, so a copy that arrived truncated, or never
 *    arrived, is a failure.
 * 2. **The two artefacts the campaign is about** — the ledger and the published notes — by
 *    reading the bytes **back** out of the remote and hashing them with SHA-256, exactly as
 *    the database copy is proved.
 *
 * The copy itself is one `rclone copy` per tree rather than one call per file. That is not
 * only faster — it is also *incremental*, so a run that finds nothing new does not re-upload
 * anything. The per-file version took 28 minutes against Google Drive's per-file overhead;
 * this takes about two.
 *
 * The files that were refused — the capability keys, the transient lock files, and anything
 * whose bytes carry a key — are excluded from the copy and from the check, so the remote
 * holds exactly the files that were selected.
 */
export function pushCampaignState({
  stateDir = CAMPAIGN_STATE_DIR,
  notesDir = CAMPAIGN_NOTES_DIR,
  remote = REMOTE,
  rclone = RCLONE,
  config = RCLONE_CONFIG,
  now = new Date()
} = {}) {
  const started = Date.now();
  const rcloneOptions = { rclone, config };

  if (!existsSync(stateDir)) {
    return {
      ok: true,
      skipped: 'there is no campaign state directory on this machine',
      files: 0,
      bytes: 0,
      verifiedRemote: false,
      at: now.toISOString()
    };
  }

  const keys = capabilityKeys(stateDir);
  const trees = [
    // The ledger and the notes are the campaign's own proof, so they are read back.
    { name: 'campaign-state', root: stateDir, readBack: ['campaign-ledger.jsonl'] },
    { name: 'campaign-notes', root: notesDir, readBack: null }
  ];

  const selected = [];
  const refused = [];
  const perTree = [];
  for (const tree of trees) {
    if (!existsSync(tree.root)) continue;
    const picked = selectCampaignFiles(tree.root, keys);
    refused.push(...picked.refused.map((item) => ({ tree: tree.name, ...item })));
    selected.push(...picked.selected.map((item) => ({ tree: tree.name, ...item })));
    perTree.push({ tree, picked });
  }

  const summary = {
    files: selected.length,
    bytes: selected.reduce((sum, file) => sum + file.bytes, 0),
    refused: refused.map((item) => ({
      tree: item.tree,
      relative: item.relative,
      reason: item.reason
    }))
  };

  if (DRY_RUN) {
    return {
      ok: true,
      dryRun: true,
      ...summary,
      verifiedRemote: false,
      at: now.toISOString(),
      durationMs: Date.now() - started
    };
  }

  for (const { tree, picked } of perTree) {
    const target = `${remote}/${tree.name}`;
    const excludes = [...new Set(picked.refused.map((item) => item.relative))];
    const excludeArgs = excludes.flatMap((pattern) => ['--exclude', pattern]);

    // One call for the tree. rclone skips the files that are already there and unchanged.
    runRclone(['copy', tree.root, target, ...excludeArgs], rcloneOptions);

    // Every file, proved by content hash against the remote.
    try {
      runRclone(['check', tree.root, target, ...excludeArgs], rcloneOptions);
    } catch (err) {
      throw new Error(
        `the campaign copy of ${tree.name} does not match the local tree ` +
          `(rclone check failed: ${String(err.stderr || err.message || '').trim()})`
      );
    }

    // The artefacts the campaign is about, proved byte for byte.
    const readBack = tree.readBack === null
      ? picked.selected
      : picked.selected.filter((file) => tree.readBack.includes(file.relative));
    for (const file of readBack) {
      const remoteBytes = runRclone(['cat', `${target}/${file.relative}`], {
        encoding: 'buffer',
        ...rcloneOptions
      });
      const digest = sha256Bytes(remoteBytes);
      if (digest !== file.sha256) {
        throw new Error(
          `the campaign copy of ${tree.name}/${file.relative} does not match the local file ` +
            `(local sha256 ${file.sha256}, remote sha256 ${digest})`
        );
      }
      if (remoteBytes.length !== file.bytes) {
        throw new Error(
          `the campaign copy of ${tree.name}/${file.relative} is ${remoteBytes.length} bytes, ` +
            `the local file is ${file.bytes}`
        );
      }
    }
  }

  return {
    ok: true,
    ...summary,
    verifiedRemote: true,
    remote,
    at: now.toISOString(),
    durationMs: Date.now() - started
  };
}

/**
 * Where the state file goes.
 *
 * The default is this machine's production record — the file the owner reads to see whether
 * the offsite copy happened. **Under the test runner it is a temporary file instead.**
 *
 * That distinction is not tidiness. The checks push a copy to a *stand-in* remote, and the
 * result of a stand-in remote must never be written over the record of the real one.
 * Measured on the box on 2026-12-09, the suite had been doing exactly that: the production
 * state file said `"remote": "fake:ModelPulse Backups"`, because the state path was fixed at
 * import time and the checks called the same function the production run calls. The owner's
 * record of a real backup had been replaced by a test's record of a fake one.
 */
export function stateFileFor(stateFile) {
  if (stateFile) return stateFile;
  if (process.env.VITEST) return join(tmpdir(), `modelpulse-offsite-state-${process.pid}.json`);
  return STATE_FILE;
}

function writeState(state, stateFile = undefined) {
  const path = stateFileFor(stateFile);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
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
  now = new Date(),
  stateFile = undefined,
  campaign = { stateDir: CAMPAIGN_STATE_DIR, notesDir: CAMPAIGN_NOTES_DIR }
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
    if (campaign) {
      try {
        state.campaign = pushCampaignState({ ...campaign, remote, rclone, config, now });
      } catch (err) {
        state.ok = false;
        state.error = `the campaign state was not copied: ${err.message}`;
        state.campaign = { ok: false, error: err.message };
      }
    }
    writeState(state, stateFile);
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
    /**
     * Which Google credential made this copy.
     *
     * `own` means the owner's own desktop client; `shared` means rclone's shared application,
     * which is being retired during 2026. It is recorded here so the fact is in the site's own
     * evidence rather than in a NOTICE line in a log nobody reads — and so the restore drill can
     * say which credential the copy it fetched was made with.
     */
    clientId: credentialMode(config, remoteName),
    pruned: removed,
    durationMs: Date.now() - started,
    liveDatabaseTouched: false
  };

  // The campaign's own state goes with it. A failure here is a failure of the whole run:
  // the database copy may have landed, but a backup that claims "ok" while part of it did
  // not is the thing this script exists to prevent. The state file keeps both halves.
  if (campaign) {
    try {
      state.campaign = pushCampaignState({ ...campaign, remote, rclone, config, now });
    } catch (err) {
      state.ok = false;
      state.error = `the campaign state was not copied: ${err.message}`;
      state.campaign = { ok: false, error: err.message };
    }
  }

  writeState(state, stateFile);
  return state;
}

const isMain = process.argv[1]
  ? pathToFileURL(process.argv[1]).href === import.meta.url
  : false;

if (isMain) {
  try {
    const state = pushBackup();
    if (!state.ok) {
      console.error(`✗ offsite backup failed: ${state.error}`);
      process.exit(1);
    }
    console.log(
      `✓ ${state.file} is in ${state.remote} and verified ` +
        `(${state.tables} tables, sha256 ${state.sha256.slice(0, 12)}…)`
    );
    console.log('  the live database was not touched');
    if (state.campaign && state.campaign.files) {
      console.log(
        `✓ ${state.campaign.files} campaign file(s) are in ${state.remote} and verified ` +
          `(${state.campaign.bytes} bytes)`
      );
    }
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
