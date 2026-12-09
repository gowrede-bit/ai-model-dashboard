import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  OffsiteBlockedError,
  newestBackup,
  pushBackup,
  pushCampaignState,
  rcloneInvocation,
  selectCampaignFiles,
  stateFileFor
} from './push-offsite-backup.mjs';
import { runOffsiteRestoreDrill } from './check-offsite-restore.mjs';

/**
 * The offsite copy to Google Drive, proved without Google.
 *
 * The copy that leaves the box is the only copy of the accounts database that cannot be
 * rebuilt from a public source, so the things that must never regress are:
 *
 *   - an unauthorized Google Drive remote is a BLOCKED state, not a success;
 *   - the bytes are read back out of the remote and hashed, so an upload that "succeeded"
 *     but arrived truncated is still a failure;
 *   - and the same copy can be restored into a temporary home by the drill.
 *
 * A fake rclone stands in for the real one: it maps `fake:ModelPulse Backups/x.db` to a
 * directory on disk, which is exactly the surface the scripts use.
 */

const REQUIRED_TABLES = [
  'users',
  'otp_codes',
  'signup_tickets',
  'sessions',
  'user_kv',
  'alert_subscriptions',
  'alert_digests'
];

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'modelpulse-gdrive-'));
}

/** A fake rclone: listremotes / copyto / copy / check / cat / lsjson / deletefile. */
function fakeRclone(root, { remotes = ['fake:'] } = {}) {
  const script = join(root, 'rclone-fake.mjs');
  writeFileSync(
    script,
    `#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = ${JSON.stringify(join(root, 'remote'))};
const remotes = ${JSON.stringify(remotes)};
const args = process.argv.slice(2).filter((a) => !a.startsWith('--config') && a !== ${JSON.stringify(join(root, 'rclone.conf'))});
const command = args[0];
const target = (p) => {
  const clean = String(p).replace(/^[a-z]+:/, '');
  return join(root, clean);
};
const excludesOf = (rest) => {
  const out = [];
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === '--exclude') out.push(rest[i + 1]);
  }
  return out;
};
const walk = (dir, rel, excludes, visit) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const name = rel ? rel + '/' + entry.name : entry.name;
    if (entry.isDirectory()) { walk(full, name, excludes, visit); continue; }
    if (excludes.some((pattern) => name === pattern || name.endsWith('/' + pattern))) continue;
    visit(full, name);
  }
};
mkdirSync(root, { recursive: true });
if (command === 'listremotes') {
  for (const name of remotes) process.stdout.write(name + '\\n');
  process.exit(0);
}
if (command === 'copyto') {
  const [src, dst] = args.slice(1);
  // The direction decides which side is the remote: uploading sends a local file to
  // the remote, downloading fetches from the remote into a local path.
  if (src.startsWith('fake:')) {
    copyFileSync(target(src), dst);
  } else {
    mkdirSync(dirname(target(dst)), { recursive: true });
    copyFileSync(src, target(dst));
  }
  process.exit(0);
}
if (command === 'copy') {
  const [src, dst] = args.slice(1);
  const excludes = excludesOf(args.slice(2));
  walk(src, '', excludes, (full, name) => {
    const out = join(target(dst), name);
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(full, out);
  });
  process.exit(0);
}
if (command === 'check') {
  const [src, dst] = args.slice(1);
  const excludes = excludesOf(args.slice(2));
  let matching = 0;
  let differences = 0;
  walk(src, '', excludes, (full, name) => {
    const out = join(target(dst), name);
    if (!existsSync(out)) { differences += 1; return; }
    if (readFileSync(full).equals(readFileSync(out))) matching += 1;
    else differences += 1;
  });
  process.stdout.write(matching + ' matching files\\n');
  if (differences) {
    process.stderr.write(differences + ' differences found\\n');
    process.exit(1);
  }
  process.exit(0);
}
if (command === 'cat') {
  process.stdout.write(readFileSync(target(args[1])));
  process.exit(0);
}
if (command === 'lsjson') {
  const dir = target(args[1]);
  const items = existsSync(dir)
    ? readdirSync(dir).map((Name) => ({ Name, Size: statSync(join(dir, Name)).size }))
    : [];
  process.stdout.write(JSON.stringify(items));
  process.exit(0);
}
if (command === 'deletefile') {
  rmSync(target(args[1]), { force: true });
  process.exit(0);
}
process.stderr.write('fake rclone: unsupported command ' + command + '\\n');
process.exit(2);
`
  );
  chmodSync(script, 0o755);
  return script;
}

function makeSiteDb(file, rows = 2) {
  const db = new DatabaseSync(file);
  for (const table of REQUIRED_TABLES) {
    db.exec(`CREATE TABLE IF NOT EXISTS ${table} (id INTEGER PRIMARY KEY)`);
  }
  const insert = db.prepare('INSERT INTO users (id) VALUES (?)');
  for (let i = 0; i < rows; i += 1) insert.run(i + 1);
  db.close();
}

describe('the offsite copy to Google Drive', () => {
  it('never writes the production state file from a check', () => {
    // The state file is the owner's record of the real copy. A check pushes to a stand-in
    // remote, so its result must not land there. Measured on the box on 2026-12-09, the suite
    // had been overwriting it: the production file said `"remote": "fake:ModelPulse Backups"`.
    expect(stateFileFor(undefined)).toContain('modelpulse-offsite-state-');
    expect(stateFileFor(undefined).startsWith(tmpdir())).toBe(true);
    // An explicit path is honoured, so a caller can keep its own record wherever it likes.
    expect(stateFileFor('/tmp/explicit-state.json')).toBe('/tmp/explicit-state.json');
  });

  it('runs a Node script rclone with Node, because Windows cannot execute a shebang', () => {
    // Measured on the box on 2026-12-09: the fake rclone below is a `.mjs` file with a
    // `#!/usr/bin/env node` shebang, and Windows cannot execute that — it answers EFTYPE. Nine
    // of these checks failed there for that reason alone, which is what kept the keeper's
    // hourly baseline red and had it asking the owner about a green site.
    expect(rcloneInvocation('/tmp/rclone-fake.mjs', ['listremotes'])).toEqual({
      command: process.execPath,
      args: ['/tmp/rclone-fake.mjs', 'listremotes']
    });
    // The real program is an executable and is still run as one.
    expect(rcloneInvocation('rclone', ['listremotes'])).toEqual({
      command: 'rclone',
      args: ['listremotes']
    });
    expect(rcloneInvocation('C:\\ProgramData\\ModelPulse\\rclone.exe', ['copyto'])).toEqual({
      command: 'C:\\ProgramData\\ModelPulse\\rclone.exe',
      args: ['copyto']
    });
  });

  it('finds the newest backup by name', () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'modelpulse-2026-11-25T00-00-00-000Z.db'), 'x');
    writeFileSync(join(dir, 'modelpulse-2026-11-26T00-00-00-000Z.db'), 'x');
    expect(newestBackup(dir)).toBe('modelpulse-2026-11-26T00-00-00-000Z.db');
  });

  it('is BLOCKED, not successful, when the Google Drive remote is not authorized', () => {
    const root = tempDir();
    const source = join(root, 'backups');
    mkdirSync(source, { recursive: true });
    makeSiteDb(join(source, 'modelpulse-2026-11-26T00-00-00-000Z.db'));
    const rclone = fakeRclone(root, { remotes: [] });

    expect(() =>
      pushBackup({ sourceDir: source, remote: 'fake:ModelPulse Backups', rclone, config: null })
    ).toThrowError(OffsiteBlockedError);
  });

  it('pushes the backup and verifies the bytes that arrived', () => {
    const root = tempDir();
    const source = join(root, 'backups');
    mkdirSync(source, { recursive: true });
    const dbName = 'modelpulse-2026-11-26T00-00-00-000Z.db';
    makeSiteDb(join(source, dbName));
    const rclone = fakeRclone(root);

    const state = pushBackup({
      sourceDir: source,
      remote: 'fake:ModelPulse Backups',
      rclone,
      config: null
    });

    expect(state.ok).toBe(true);
    expect(state.verifiedRemote).toBe(true);
    expect(state.file).toBe(dbName);
    expect(state.integrity).toBe('ok');
    expect(state.tables).toBeGreaterThan(0);
    expect(state.sha256).toHaveLength(64);

    // The bytes are in the remote, and the manifest beside them says what they are.
    const copied = join(root, 'remote', 'ModelPulse Backups', dbName);
    expect(existsSync(copied)).toBe(true);
    const manifest = JSON.parse(
      readFileSync(join(root, 'remote', 'ModelPulse Backups', `${dbName}.json`), 'utf8')
    );
    expect(manifest.file).toBe(dbName);
    expect(manifest.sha256).toBe(state.sha256);
    expect(manifest.bytes).toBe(state.bytes);
  });

  it('fails when the copy in the remote does not match the local backup', () => {
    const root = tempDir();
    const source = join(root, 'backups');
    mkdirSync(source, { recursive: true });
    const dbName = 'modelpulse-2026-11-26T00-00-00-000Z.db';
    makeSiteDb(join(source, dbName));

    // A rclone that "uploads" something else: the hash comparison must catch it.
    const broken = join(root, 'rclone-broken.mjs');
    writeFileSync(
      broken,
      `#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const args = process.argv.slice(2);
if (args[0] === 'listremotes') { process.stdout.write('fake:\\n'); process.exit(0); }
if (args[0] === 'copyto') {
  const dst = args[2].replace(/^fake:/, '');
  mkdirSync(dirname(${JSON.stringify(join(root, 'remote'))} + '/' + dst), { recursive: true });
  writeFileSync(${JSON.stringify(join(root, 'remote'))} + '/' + dst, 'not the database');
  process.exit(0);
}
if (args[0] === 'cat') {
  process.stdout.write('not the database');
  process.exit(0);
}
process.exit(0);
`
    );
    chmodSync(broken, 0o755);

    expect(() =>
      pushBackup({
        sourceDir: source,
        remote: 'fake:ModelPulse Backups',
        rclone: broken,
        config: null
      })
    ).toThrowError(/does not match the local backup/);
  });

  it('is BLOCKED, not a failed drill, when the Google Drive remote is not authorized', async () => {
    const root = tempDir();
    const rclone = fakeRclone(root, { remotes: [] });

    await expect(
      runOffsiteRestoreDrill({
        remote: 'fake:ModelPulse Backups',
        rclone,
        rcloneConfig: null,
        stateFile: join(root, 'drill.json')
      })
    ).rejects.toMatchObject({ blocked: true });

    const state = JSON.parse(readFileSync(join(root, 'drill.json'), 'utf8'));
    expect(state.ok).toBe(false);
    expect(state.blocked).toBe(true);
    expect(state.liveDatabaseTouched).toBe(false);
  });

  it('restores the copy out of the remote into a temporary home', async () => {
    const root = tempDir();
    const source = join(root, 'backups');
    mkdirSync(source, { recursive: true });
    const dbName = 'modelpulse-2026-11-26T00-00-00-000Z.db';
    makeSiteDb(join(source, dbName), 3);
    const rclone = fakeRclone(root);

    pushBackup({ sourceDir: source, remote: 'fake:ModelPulse Backups', rclone, config: null });

    const state = await runOffsiteRestoreDrill({
      remote: 'fake:ModelPulse Backups',
      rclone,
      rcloneConfig: null,
      stateFile: join(root, 'drill.json')
    });

    expect(state.ok).toBe(true);
    expect(state.file).toBe(dbName);
    expect(state.liveDatabaseTouched).toBe(false);
    expect(state.counts.users).toBe(3);
  });
});

/**
 * The campaign's own state: the ledger that records what was published, and the notes that
 * are live.
 *
 * These checks are about one thing above all: **the capability keys never leave the machine.**
 * The Telegram bot token and the owner's ntfy topic URL are abilities, not records, and a
 * backup that runs unattended must not carry them — not by name, and not in the bytes of some
 * other file.
 */
describe('the campaign state that leaves the machine', () => {
  function campaignTree(root) {
    const state = join(root, 'growth-state');
    const notes = join(root, 'growth-notes');
    mkdirSync(join(state, 'claims', 'entries'), { recursive: true });
    mkdirSync(notes, { recursive: true });
    writeFileSync(join(state, 'campaign-ledger.jsonl'), '{"event":"published"}\n');
    writeFileSync(join(state, 'campaign-ledger.jsonl.lock'), '');
    writeFileSync(join(state, 'claims', 'entries', 'claim-1.json'), '{"wording":"x"}');
    writeFileSync(join(state, 'credentials.json'), JSON.stringify({
      telegram: {
        token: '9166256521:AAEvxPh2gtEEvRx32ZKbcquNGTbzj3pnc_w',
        chat_id: '-1005710459908'
      }
    }));
    writeFileSync(join(state, 'contacts.json'), JSON.stringify({
      owner: { target: 'https://ntfy.sh/owner-topic-secret', transport: 'ntfy' }
    }));
    writeFileSync(join(notes, 'content-002.json'), '{"id":"content-002"}');
    return { state, notes };
  }

  it('copies the ledger and the notes, and verifies the bytes that arrived', () => {
    const root = tempDir();
    const { state, notes } = campaignTree(root);
    const rclone = fakeRclone(root);

    const result = pushCampaignState({
      stateDir: state,
      notesDir: notes,
      remote: 'fake:ModelPulse Backups',
      rclone,
      config: null
    });

    expect(result.ok).toBe(true);
    expect(result.verifiedRemote).toBe(true);
    expect(result.files).toBe(3);

    const remote = join(root, 'remote', 'ModelPulse Backups');
    expect(existsSync(join(remote, 'campaign-state', 'campaign-ledger.jsonl'))).toBe(true);
    expect(existsSync(join(remote, 'campaign-state', 'claims', 'entries', 'claim-1.json'))).toBe(true);
    expect(existsSync(join(remote, 'campaign-notes', 'content-002.json'))).toBe(true);
    expect(
      readFileSync(join(remote, 'campaign-state', 'campaign-ledger.jsonl'), 'utf8')
    ).toContain('published');
  });

  it('never copies the credentials or the contact routes', () => {
    const root = tempDir();
    const { state, notes } = campaignTree(root);
    const rclone = fakeRclone(root);

    const result = pushCampaignState({
      stateDir: state,
      notesDir: notes,
      remote: 'fake:ModelPulse Backups',
      rclone,
      config: null
    });

    const remote = join(root, 'remote', 'ModelPulse Backups');
    expect(existsSync(join(remote, 'campaign-state', 'credentials.json'))).toBe(false);
    expect(existsSync(join(remote, 'campaign-state', 'contacts.json'))).toBe(false);

    // And the refusal is recorded, so the state file says what was left behind and why.
    const refused = result.refused.map((item) => item.relative).sort();
    expect(refused).toContain('credentials.json');
    expect(refused).toContain('contacts.json');
  });

  it('refuses a file whose bytes contain a capability key, wherever it is', () => {
    const root = tempDir();
    const { state } = campaignTree(root);
    // A stray copy of the token somewhere it does not belong.
    writeFileSync(
      join(state, 'claims', 'entries', 'claim-2.json'),
      JSON.stringify({ note: '9166256521:AAEvxPh2gtEEvRx32ZKbcquNGTbzj3pnc_w' })
    );

    const picked = selectCampaignFiles(state);
    const leaked = picked.refused.find((item) => item.relative.endsWith('claim-2.json'));
    expect(leaked).toBeTruthy();
    expect(leaked.reason).toContain('capability key');
    expect(
      picked.selected.some((item) => item.relative.endsWith('claim-2.json'))
    ).toBe(false);
  });

  it('refuses a file that carries the key in its URL-encoded spelling', () => {
    const root = tempDir();
    const { state } = campaignTree(root);
    // The way a token actually reaches a log: inside a request URL.
    const token = '9166256521:AAEvxPh2gtEEvRx32ZKbcquNGTbzj3pnc_w';
    writeFileSync(
      join(state, 'claims', 'entries', 'claim-3.json'),
      JSON.stringify({
        url: 'https://api.telegram.org/bot' + token.replace(':', '%3A') + '/sendMessage'
      })
    );

    const picked = selectCampaignFiles(state);
    expect(
      picked.refused.some((item) => item.relative.endsWith('claim-3.json'))
    ).toBe(true);
  });

  it('does not treat an address as a capability key', () => {
    const root = tempDir();
    const { state } = campaignTree(root);
    // The channel id is an address, not an ability. Refusing it would refuse the ledger.
    writeFileSync(
      join(state, 'claims', 'entries', 'claim-4.json'),
      '{"chat":{"id":-1005710459908,"title":"AI Model Pulse"}}'
    );

    const picked = selectCampaignFiles(state);
    expect(
      picked.selected.some((item) => item.relative.endsWith('claim-4.json'))
    ).toBe(true);
  });

  it('leaves a lock file behind rather than copying an empty one', () => {
    const root = tempDir();
    const { state } = campaignTree(root);
    const picked = selectCampaignFiles(state);
    expect(picked.selected.some((item) => item.relative.endsWith('.lock'))).toBe(false);
  });

  it('fails when a campaign file does not arrive intact', () => {
    const root = tempDir();
    const { state, notes } = campaignTree(root);

    const broken = join(root, 'rclone-broken-campaign.mjs');
    writeFileSync(
      broken,
      `#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const root = ${JSON.stringify(join(root, 'remote'))};
const args = process.argv.slice(2);
if (args[0] === 'copy') {
  const dst = args[2].replace(/^fake:/, '');
  mkdirSync(dirname(root + '/' + dst), { recursive: true });
  writeFileSync(root + '/' + dst, 'truncated');
  process.exit(0);
}
if (args[0] === 'check') { process.exit(0); }
if (args[0] === 'cat') { process.stdout.write('truncated'); process.exit(0); }
process.exit(0);
`
    );
    chmodSync(broken, 0o755);

    expect(() =>
      pushCampaignState({
        stateDir: state,
        notesDir: notes,
        remote: 'fake:ModelPulse Backups',
        rclone: broken,
        config: null
      })
    ).toThrowError(/does not match the local file/);
  });

  it('fails when the remote tree does not match the local one', () => {
    const root = tempDir();
    const { state, notes } = campaignTree(root);

    // A rclone that uploads the tree and then claims the check passed.
    const lying = join(root, 'rclone-lying.mjs');
    writeFileSync(
      lying,
      `#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
const root = ${JSON.stringify(join(root, 'remote'))};
const args = process.argv.slice(2);
const target = (p) => join(root, String(p).replace(/^[a-z]+:/, ''));
if (args[0] === 'copy') {
  const walk = (dir, rel) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const name = rel ? rel + '/' + entry.name : entry.name;
      if (entry.isDirectory()) { walk(full, name); continue; }
      const out = join(target(args[2]), name);
      mkdirSync(dirname(out), { recursive: true });
      copyFileSync(full, out);
    }
  };
  walk(args[1], '');
  process.exit(0);
}
if (args[0] === 'check') { process.exit(0); }
if (args[0] === 'cat') { process.stdout.write('not the file'); process.exit(0); }
process.exit(0);
`
    );
    chmodSync(lying, 0o755);

    expect(() =>
      pushCampaignState({
        stateDir: state,
        notesDir: notes,
        remote: 'fake:ModelPulse Backups',
        rclone: lying,
        config: null
      })
    ).toThrowError(/does not match the local file/);
  });

  it('fails when the remote tree is not what the local tree says it is', () => {
    const root = tempDir();
    const { state, notes } = campaignTree(root);

    // A rclone whose check reports a difference — which is what a truncated or missing
    // campaign copy looks like from here.
    const different = join(root, 'rclone-different.mjs');
    writeFileSync(
      different,
      `#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const root = ${JSON.stringify(join(root, 'remote'))};
const args = process.argv.slice(2);
if (args[0] === 'copy') {
  const dst = args[2].replace(/^fake:/, '');
  mkdirSync(dirname(root + '/' + dst), { recursive: true });
  process.exit(0);
}
if (args[0] === 'check') {
  process.stderr.write('1 files missing\\n');
  process.exit(1);
}
process.exit(0);
`
    );
    chmodSync(different, 0o755);

    expect(() =>
      pushCampaignState({
        stateDir: state,
        notesDir: notes,
        remote: 'fake:ModelPulse Backups',
        rclone: different,
        config: null
      })
    ).toThrowError(/does not match the local tree/);
  });

  it('skips the campaign copy on a machine that has no campaign state', () => {
    const root = tempDir();
    const rclone = fakeRclone(root);
    const result = pushCampaignState({
      stateDir: join(root, 'does-not-exist'),
      notesDir: join(root, 'neither'),
      remote: 'fake:ModelPulse Backups',
      rclone,
      config: null
    });
    expect(result.ok).toBe(true);
    expect(result.files).toBe(0);
    expect(result.skipped).toContain('no campaign state directory');
  });

  it('carries the campaign state along with the database copy', () => {
    const root = tempDir();
    const source = join(root, 'backups');
    mkdirSync(source, { recursive: true });
    makeSiteDb(join(source, 'modelpulse-2026-11-26T00-00-00-000Z.db'));
    const { state, notes } = campaignTree(root);
    const rclone = fakeRclone(root);

    const result = pushBackup({
      sourceDir: source,
      remote: 'fake:ModelPulse Backups',
      rclone,
      config: null,
      campaign: { stateDir: state, notesDir: notes }
    });

    expect(result.ok).toBe(true);
    expect(result.campaign.ok).toBe(true);
    expect(result.campaign.verifiedRemote).toBe(true);
    expect(result.campaign.files).toBe(3);
  });
});
