import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runOffsiteRestoreDrill } from './check-offsite-restore.mjs';
import { sha256 } from './pull-offsite-backup.mjs';

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'modelpulse-offsite-restore-test-'));
}

/** A small but complete copy of the site's accounts schema. */
function makeSiteDatabase(file, users = 2) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE);
    CREATE TABLE otp_codes (id TEXT PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE signup_tickets (token_hash TEXT PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL);
    CREATE TABLE user_kv (owner_id TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL);
    CREATE TABLE alert_subscriptions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL);
    CREATE TABLE alert_digests (id TEXT PRIMARY KEY, sent_at TEXT NOT NULL);
  `);
  const insertUser = db.prepare('INSERT INTO users (id, email) VALUES (?, ?)');
  for (let i = 0; i < users; i += 1) insertUser.run(`user-${i}`, `user${i}@example.test`);
  db.prepare('INSERT INTO sessions (token_hash, user_id) VALUES (?, ?)').run('session-1', 'user-0');
  db.prepare('INSERT INTO alert_subscriptions (id, user_id) VALUES (?, ?)').run('alert-1', 'user-0');
  db.close();
}

function writeManifest(file, name) {
  const manifest = {
    file: name,
    bytes: statSync(file).size,
    sha256: sha256(file),
    integrity: 'ok',
    tables: 7,
    storedAt: '2026-11-20T00:00:00.000Z'
  };
  writeFileSync(`${file}.json`, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
}

describe('the offsite restore drill', () => {
  // Thirty seconds, not vitest's five. This test runs the **production** restore tool: it
  // spawns a child process, copies a SQLite database and compares it byte for byte. On a loaded
  // Windows runner that is legitimately slower than five seconds, and the timeout turned a
  // passing restore into a red build.
  it('restores the stored copy with the production restore tool and records the proof', { timeout: 30_000 }, async () => {
    const dir = tempDir();
    try {
      const name = 'modelpulse-2026-11-20T00-00-00-000Z.db';
      const file = join(dir, name);
      makeSiteDatabase(file, 2);
      writeManifest(file, name);
      const stateFile = join(dir, 'state', 'offsite-restore-drill.json');

      // launchd gives an agent /usr/bin:/bin:/usr/sbin:/sbin, not the shell's PATH. The
      // restore child must therefore use the running Node binary, not `node` by name.
      const originalPath = process.env.PATH;
      process.env.PATH = '/usr/bin:/bin:/usr/sbin:/sbin';
      let state;
      try {
        state = await runOffsiteRestoreDrill({ dest: dir, stateFile });
      } finally {
        process.env.PATH = originalPath;
      }

      expect(state.ok).toBe(true);
      expect(state.file).toBe(name);
      expect(state.counts.users).toBe(2);
      expect(state.counts.sessions).toBe(1);
      expect(state.liveDatabaseTouched).toBe(false);
      expect(JSON.parse(readFileSync(stateFile, 'utf8')).ok).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refuses a copy whose bytes no longer match its manifest', async () => {
    const dir = tempDir();
    try {
      const name = 'modelpulse-2026-11-20T01-00-00-000Z.db';
      const file = join(dir, name);
      makeSiteDatabase(file);
      writeManifest(file, name);
      writeFileSync(file, 'tampered');
      const stateFile = join(dir, 'state', 'offsite-restore-drill.json');

      await expect(runOffsiteRestoreDrill({ dest: dir, stateFile })).rejects.toThrow(
        /SHA-256|bytes/
      );
      expect(JSON.parse(readFileSync(stateFile, 'utf8')).ok).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refuses a database that is not the site accounts database', async () => {
    const dir = tempDir();
    try {
      const name = 'modelpulse-2026-11-20T02-00-00-000Z.db';
      const file = join(dir, name);
      const db = new DatabaseSync(file);
      db.exec('CREATE TABLE something_else (id TEXT)');
      db.close();
      writeManifest(file, name);
      const stateFile = join(dir, 'state', 'offsite-restore-drill.json');

      await expect(runOffsiteRestoreDrill({ dest: dir, stateFile })).rejects.toThrow(
        /missing the required tables|not the accounts database/
      );
      expect(existsSync(stateFile)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
