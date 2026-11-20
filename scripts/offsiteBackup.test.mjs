import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { prune, sha256, verifyDatabase } from './pull-offsite-backup.mjs';

/**
 * The offsite backup's checks.
 *
 * The copy that leaves this machine is the only copy of the accounts, sessions and
 * subscriptions that cannot be rebuilt from a public source. So the two things that must
 * never regress are: a copy that is NOT a database is refused, and the oldest backups are
 * pruned rather than accumulating forever.
 */

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'modelpulse-offsite-'));
}

function makeDb(file, rows = 1) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT)');
  const insert = db.prepare('INSERT INTO users (email) VALUES (?)');
  for (let i = 0; i < rows; i += 1) insert.run(`user${i}@example.test`);
  db.close();
}

describe('the offsite backup', () => {
  it('hashes a file the same way twice', () => {
    const dir = tempDir();
    const file = join(dir, 'a.db');
    writeFileSync(file, 'modelpulse');
    expect(sha256(file)).toBe(sha256(file));
    expect(sha256(file)).toHaveLength(64);
  });

  it('accepts a real database and counts its tables', () => {
    const dir = tempDir();
    const file = join(dir, 'good.db');
    makeDb(file, 3);
    const check = verifyDatabase(file);
    expect(check.integrity).toBe('ok');
    expect(check.tables).toBeGreaterThan(0);
  });

  it('refuses a file that is not a database', () => {
    const dir = tempDir();
    const file = join(dir, 'rubbish.db');
    writeFileSync(file, 'this is not a database');
    expect(() => verifyDatabase(file)).toThrow();
  });

  it('keeps the newest backups and removes the older ones with their manifests', () => {
    const dir = tempDir();
    const names = [
      'modelpulse-2026-11-18T00-00-00-000Z.db',
      'modelpulse-2026-11-19T00-00-00-000Z.db',
      'modelpulse-2026-11-20T00-00-00-000Z.db'
    ];
    for (const name of names) {
      writeFileSync(join(dir, name), 'x');
      writeFileSync(join(dir, `${name}.json`), '{}');
    }
    writeFileSync(join(dir, 'notes.txt'), 'keep me');
    const removed = prune(dir, 2);
    expect(removed).toEqual(['modelpulse-2026-11-18T00-00-00-000Z.db']);
    expect(existsSync(join(dir, names[0]))).toBe(false);
    expect(existsSync(join(dir, `${names[0]}.json`))).toBe(false);
    expect(existsSync(join(dir, names[2]))).toBe(true);
    expect(readFileSync(join(dir, 'notes.txt'), 'utf8')).toBe('keep me');
  });
});
