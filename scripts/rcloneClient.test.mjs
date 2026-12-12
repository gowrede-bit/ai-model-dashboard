import { describe, it, expect } from 'vitest';

import {
  parseRcloneConfig,
  rcloneClientState
} from '../scripts/lib/rcloneClient.mjs';

/**
 * Which credential the offsite remote uses.
 *
 * The thing worth protecting: the answer must be right about a remote that has **no** client id
 * — that is the shared-client case, the one with a deadline on it — and it must never carry the
 * secret or the token out of the config.
 */

describe('parseRcloneConfig', () => {
  it('reads the sections and keys of an rclone config', () => {
    const sections = parseRcloneConfig(
      ['[gdrive]', 'type = drive', 'scope = drive', 'token = {"a":1}', ''].join('\n')
    );
    expect(sections.get('gdrive')?.get('type')).toBe('drive');
    expect(sections.get('gdrive')?.get('token')).toBe('{"a":1}');
  });

  it('ignores comments and blank lines', () => {
    const sections = parseRcloneConfig(
      ['# a comment', '', '[gdrive]', '; another comment', 'type = drive'].join('\n')
    );
    expect(sections.get('gdrive')?.get('type')).toBe('drive');
    expect(sections.get('gdrive')?.get('a comment')).toBeUndefined();
  });
});

describe('rcloneClientState', () => {
  it('reports the shared client when the remote names no client id', () => {
    const state = rcloneClientState(
      ['[gdrive]', 'type = drive', 'scope = drive', 'token = {"a":1}'].join('\n'),
      'gdrive'
    );
    expect(state.mode).toBe('shared');
    expect(state.hasClientId).toBe(false);
    expect(state.fingerprint).toBeNull();
    expect(state.scope).toBe('drive');
  });

  it('reports the owner’s own client when the config names one', () => {
    const state = rcloneClientState(
      [
        '[gdrive]',
        'type = drive',
        'client_id = 1234567890.apps.googleusercontent.com',
        'client_secret = hunter2',
        'token = {"a":1}'
      ].join('\n'),
      'gdrive'
    );
    expect(state.mode).toBe('own');
    expect(state.hasClientId).toBe(true);
    expect(state.hasClientSecret).toBe(true);
    // Only a fingerprint leaves the config: enough to tell two clients apart, useless to anyone
    // else. The secret and the token are never part of the result.
    expect(state.fingerprint).toBe('.com');
    expect(JSON.stringify(state)).not.toContain('hunter2');
    expect(JSON.stringify(state)).not.toContain('{"a":1}');
  });

  it('recognises a service account as a credential of its own, with no expiry', () => {
    const state = rcloneClientState(
      ['[gdrive]', 'type = drive', 'scope = drive', 'service_account_file = C:\\keys\\sa.json'].join('\n'),
      'gdrive'
    );
    expect(state.mode).toBe('service-account');
    expect(state.serviceAccountFile).toBe('C:\\keys\\sa.json');
    expect(state.hasClientId).toBe(false);
  });

  it('says unknown for a remote that is not in the config', () => {
    const state = rcloneClientState(['[gdrive]', 'type = drive'].join('\n'), 'other');
    expect(state.mode).toBe('unknown');
  });

  it('says unknown for a config that cannot be read', () => {
    expect(rcloneClientState(null, 'gdrive').mode).toBe('unknown');
    expect(rcloneClientState('', 'gdrive').mode).toBe('unknown');
  });
});
