import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  providersWithVaultKeys,
  readVault,
  sanitizeKeys,
  vaultExists,
  vaultKeyFor,
  vaultPath,
  vaultRevision,
  writeVault
} from './keyVault.mjs';

/**
 * The machine key vault.
 *
 * This file is the reason a key entered in one browser appears in the next one, so the invariants
 * worth pinning are the ones whose failure is silent: a vault that reads back as empty, a write
 * that leaves the file half-formed, a key that survives a delete, and a payload that turns the
 * file into a junk drawer.
 *
 * Every case runs against a real temporary directory rather than a stubbed filesystem, because the
 * behaviour under test *is* the file handling.
 */

const dirs = [];

function tempRoot() {
  const dir = mkdtempSync(join(tmpdir(), 'modelpulse-vault-'));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  while (dirs.length > 0) rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('sanitizeKeys', () => {
  it('keeps provider ids and trims the values', () => {
    expect(sanitizeKeys({ groq: '  gsk_abc  ', openai: 'sk-x' })).toEqual({
      groq: 'gsk_abc',
      openai: 'sk-x'
    });
  });

  it('drops anything that is not a provider id', () => {
    expect(
      sanitizeKeys({
        groq: 'gsk_ok',
        'Not An Id': 'value',
        '../../etc/passwd': 'value',
        'UPPER': 'value',
        '': 'value'
      })
    ).toEqual({ groq: 'gsk_ok' });
  });

  it('drops empty and non-string values rather than storing a hole', () => {
    expect(sanitizeKeys({ groq: '   ', openai: null, xai: 42, deepseek: 'sk-ok' })).toEqual({
      deepseek: 'sk-ok'
    });
  });

  it('survives a payload that is not an object at all', () => {
    expect(sanitizeKeys(null)).toEqual({});
    expect(sanitizeKeys('groq=gsk_x')).toEqual({});
    expect(sanitizeKeys(['groq'])).toEqual({});
  });
});

describe('the vault file', () => {
  it('reads back as empty when there is no vault yet', () => {
    // The normal first-run state. It must not throw, or every measurement would fail before the
    // user has entered a single key.
    expect(readVault(tempRoot())).toEqual({});
    expect(vaultKeyFor('groq', tempRoot())).toBeNull();
    expect(providersWithVaultKeys(tempRoot())).toEqual([]);
  });

  it('round-trips keys and reports their provider ids', () => {
    const root = tempRoot();

    writeVault({ groq: 'gsk_abc', openai: 'sk-xyz' }, root);

    expect(readVault(root)).toEqual({ groq: 'gsk_abc', openai: 'sk-xyz' });
    expect(vaultKeyFor('groq', root)).toBe('gsk_abc');
    expect(providersWithVaultKeys(root).sort()).toEqual(['groq', 'openai']);
  });

  it('replaces rather than merges, so a deleted key stays deleted', () => {
    const root = tempRoot();

    writeVault({ groq: 'gsk_abc', openai: 'sk-xyz' }, root);
    writeVault({ groq: 'gsk_abc' }, root);

    // A merge here would resurrect `openai` on the next boot, which is exactly how a key the user
    // removed comes back.
    expect(vaultKeyFor('openai', root)).toBeNull();
    expect(providersWithVaultKeys(root)).toEqual(['groq']);
  });

  // Windows has no POSIX mode bits: `statSync().mode` there reports 0o666 for everything, so the
  // assertion below cannot hold and does not mean what it says. The writer still passes 0o600;
  // what protects a key file on Windows is the ACL on the user's profile, which Node does not set
  // and this test cannot inspect. Skipping is the honest option — the alternative is a test that
  // is red on the deploy machine for a property the platform does not have.
  it.skipIf(process.platform === 'win32')('writes the file readable only by this user', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);

    // 0o600 is the only thing standing between a plaintext key file and every other account on a
    // shared machine.
    expect(statSync(vaultPath(root)).mode & 0o777).toBe(0o600);
  });

  it('leaves no temporary file behind', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);

    // The write goes to a sibling and renames into place; a leftover `.tmp` would be a second
    // plaintext copy of the key sitting in the repo root.
    const temporary = `${vaultPath(root)}.${process.pid}.tmp`;
    expect(() => readFileSync(temporary)).toThrow();
  });

  it('treats a corrupt file as empty instead of throwing', () => {
    const root = tempRoot();
    writeFileSync(vaultPath(root), '{ this is not json');

    // Better to lose the vault than to make the whole measurement route fail: the user can retype
    // a key, but a crashed request is a dead app.
    expect(readVault(root)).toEqual({});
  });

  it('ignores junk already in the file', () => {
    const root = tempRoot();
    writeFileSync(vaultPath(root), JSON.stringify({ groq: 'gsk_ok', 'bad id': 'x', openai: '' }));

    expect(readVault(root)).toEqual({ groq: 'gsk_ok' });
  });
});

/**
 * The revision fingerprint.
 *
 * This is what lets an already-open browser find out that another browser saved a key without
 * pulling the whole secret set over on every check. Its contract is narrow and worth pinning:
 * **stable while the contents are stable, different the moment they are not.** A revision that
 * drifted on its own would make every open page re-adopt on a timer forever; one that missed a
 * change would leave the browser showing keys that no longer exist.
 */
describe('vaultRevision', () => {
  it('is stable for unchanged contents', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);

    expect(vaultRevision(root)).toBe(vaultRevision(root));
  });

  it('does not move when the file is rewritten with the same keys in a different order', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc', openai: 'sk-xyz' }, root);
    const before = vaultRevision(root);

    writeVault({ openai: 'sk-xyz', groq: 'gsk_abc' }, root);

    // Object key order is not a change. Treating it as one would wake every open page for nothing.
    expect(vaultRevision(root)).toBe(before);
  });

  it('moves when a key is added, changed or removed', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);
    const one = vaultRevision(root);

    writeVault({ groq: 'gsk_abc', openai: 'sk-xyz' }, root);
    const two = vaultRevision(root);
    expect(two).not.toBe(one);

    writeVault({ groq: 'gsk_CHANGED', openai: 'sk-xyz' }, root);
    const three = vaultRevision(root);
    expect(three).not.toBe(two);

    writeVault({ groq: 'gsk_CHANGED' }, root);
    expect(vaultRevision(root)).not.toBe(three);
  });

  it('is stable for an absent vault', () => {
    // The state before anyone has saved anything. Two reads must agree, or every open page would
    // see a "change" on every poll.
    const root = tempRoot();
    expect(vaultRevision(root)).toBe(vaultRevision(root));
  });

  it('does not leak the key it is derived from', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_super_secret' }, root);

    // It is sent to every open page on a timer, so it must not be reversible by inspection.
    expect(vaultRevision(root)).not.toContain('gsk');
    expect(vaultRevision(root)).not.toContain('secret');
  });
});

/**
 * "Never written" vs. "deliberately emptied".
 *
 * `readVault` answers `{}` for both, and the client has to treat them in opposite ways: seed the
 * first from the browser (the upgrade path), adopt the second as the truth (or a deleted key comes
 * back). This flag is the only thing that separates them.
 */
describe('vaultExists', () => {
  it('is false before anything has been written', () => {
    expect(vaultExists(tempRoot())).toBe(false);
  });

  it('is true once the vault has been written', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);

    expect(vaultExists(root)).toBe(true);
  });

  it('stays true after every key is deleted', () => {
    const root = tempRoot();
    writeVault({ groq: 'gsk_abc' }, root);
    writeVault({}, root);

    // The important case. An empty vault that exists is a decision; reporting it as "never
    // written" would let the next browser seed it from its own stale copy and undo the delete.
    expect(readVault(root)).toEqual({});
    expect(vaultExists(root)).toBe(true);
  });
});

/**
 * Which credential a measurement actually spends.
 *
 * The order is the whole reason the vault can be added without changing anyone's existing setup:
 * a key the caller sent still wins, so nothing about the browser path moves. What the vault buys
 * is the second slot — a request that arrives with no key is now measurable because *some* browser
 * on this machine already supplied one.
 */
describe('credential precedence', () => {
  const savedEnv = process.env.OPENAI_API_KEY;
  const savedDir = process.env.MODELPULSE_VAULT_DIR;

  afterEach(() => {
    if (savedEnv === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = savedEnv;

    if (savedDir === undefined) delete process.env.MODELPULSE_VAULT_DIR;
    else process.env.MODELPULSE_VAULT_DIR = savedDir;
  });

  it('prefers the caller, then the vault, then .env', async () => {
    const root = tempRoot();
    process.env.MODELPULSE_VAULT_DIR = root;
    process.env.OPENAI_API_KEY = 'sk-from-env';

    writeVault({ groq: 'gsk_from_vault', openai: 'sk-from-vault' }, root);

    const { resolveKey } = await import('./providerKeys.mjs');

    expect(resolveKey('groq', 'gsk_from_request')).toEqual({
      key: 'gsk_from_request',
      source: 'request'
    });
    expect(resolveKey('groq', '   ')).toEqual({ key: 'gsk_from_vault', source: 'vault' });
    // The vault is the store the app itself writes and the user just edited, so it outranks a
    // hand-written `.env` line that may be months old.
    expect(resolveKey('openai', '')).toEqual({ key: 'sk-from-vault', source: 'vault' });
  });

  it('falls back to .env for a provider the vault has never seen', async () => {
    const root = tempRoot();
    process.env.MODELPULSE_VAULT_DIR = root;
    process.env.OPENAI_API_KEY = 'sk-from-env';

    const { resolveKey } = await import('./providerKeys.mjs');

    expect(resolveKey('openai', '')).toEqual({ key: 'sk-from-env', source: 'env' });
    // No credential anywhere is still an honest answer, not a default.
    expect(resolveKey('xai', '')).toEqual({ key: null, source: null });
  });
});
