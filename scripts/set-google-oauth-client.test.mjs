import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { readClient, applyEnv } from './set-google-oauth-client.mjs';

const SCRIPT = resolve(fileURLToPath(new URL('.', import.meta.url)), 'set-google-oauth-client.mjs');

/**
 * The client pair is a 72- and 35-character string, and a lost character makes
 * Google answer `invalid_client` - which reads like a Google problem and is a
 * typing problem. These checks are about writing the pair exactly as the
 * console handed it over, without ever printing the secret.
 */
describe('reading a downloaded Google client', () => {
  it('reads the installed shape the console downloads', () => {
    const dir = mkdtempSync(join(tmpdir(), 'google-client-'));
    const path = join(dir, 'client_secret.json');
    writeFileSync(path, JSON.stringify({
      installed: {
        client_id: 'x'.repeat(72),
        client_secret: 'y'.repeat(35),
        redirect_uris: ['http://localhost:4173/auth-api/google/callback']
      }
    }));
    const client = readClient(path);
    expect(client.clientId).toHaveLength(72);
    expect(client.clientSecret).toHaveLength(35);
    expect(client.redirectUris[0]).toContain('localhost');
  });

  it('reads the web shape too', () => {
    const dir = mkdtempSync(join(tmpdir(), 'google-client-'));
    const path = join(dir, 'client_secret.json');
    writeFileSync(path, JSON.stringify({
      web: { client_id: 'a'.repeat(72), client_secret: 'b'.repeat(35), redirect_uris: [] }
    }));
    expect(readClient(path).clientId).toHaveLength(72);
  });

  it('refuses a file that is not a client', () => {
    const dir = mkdtempSync(join(tmpdir(), 'google-client-'));
    const path = join(dir, 'not-a-client.json');
    writeFileSync(path, JSON.stringify({ hello: 'world' }));
    expect(() => readClient(path)).toThrow(/client_id/);
  });
});

describe('writing the pair into .env', () => {
  it('replaces the three keys and leaves every other line alone', () => {
    const before = [
      'PORT=4173',
      'GOOGLE_CLIENT_ID=old-id',
      'GOOGLE_CLIENT_SECRET=old-secret',
      'GOOGLE_REDIRECT_URI=http://localhost:4173/auth-api/google/callback',
      'SITE_NAME=AI Model Pulse'
    ].join('\n');
    const after = applyEnv(before, {
      GOOGLE_CLIENT_ID: 'new-id',
      GOOGLE_CLIENT_SECRET: 'new-secret',
      GOOGLE_REDIRECT_URI: 'https://box.example/auth-api/google/callback'
    });
    expect(after).toContain('GOOGLE_CLIENT_ID=new-id');
    expect(after).toContain('GOOGLE_CLIENT_SECRET=new-secret');
    expect(after).toContain('GOOGLE_REDIRECT_URI=https://box.example/auth-api/google/callback');
    expect(after).toContain('PORT=4173');
    expect(after).toContain('SITE_NAME=AI Model Pulse');
    expect(after).not.toContain('old-id');
    expect(after).not.toContain('old-secret');
  });

  it('adds the keys when the file does not have them yet', () => {
    const after = applyEnv('PORT=4173\n', {
      GOOGLE_CLIENT_ID: 'new-id',
      GOOGLE_CLIENT_SECRET: 'new-secret',
      GOOGLE_REDIRECT_URI: 'https://box.example/auth-api/google/callback'
    });
    expect(after).toContain('PORT=4173');
    expect(after).toContain('GOOGLE_CLIENT_ID=new-id');
  });

  it('replaces a key only once, so a duplicated line cannot shadow it', () => {
    const after = applyEnv('GOOGLE_CLIENT_ID=first\nGOOGLE_CLIENT_ID=second\n', {
      GOOGLE_CLIENT_ID: 'new-id'
    });
    expect(after).toContain('GOOGLE_CLIENT_ID=new-id');
    expect(after).not.toContain('GOOGLE_CLIENT_ID=first');
    expect(after).not.toContain('GOOGLE_CLIENT_ID=second');
  });
});

describe('the command itself', () => {
  /**
   * A script that quietly does nothing is worse than one that fails. The
   * entry point is compared as a URL because `file://${argv[1]}` is wrong on
   * Windows - and the box is Windows.
   */
  it('writes the client into the env file, keeps a backup, and prints no secret', () => {
    const dir = mkdtempSync(join(tmpdir(), 'google-client-cli-'));
    const json = join(dir, 'client_secret.json');
    const env = join(dir, '.env');
    writeFileSync(json, JSON.stringify({
      installed: {
        client_id: 'z'.repeat(72),
        client_secret: 's'.repeat(35),
        redirect_uris: ['https://box.example/auth-api/google/callback']
      }
    }));
    writeFileSync(env, 'PORT=4173\nGOOGLE_CLIENT_ID=old\n');

    const output = execFileSync('node', [
      SCRIPT, '--json', json, '--env', env
    ], { encoding: 'utf8' });

    const written = readFileSync(env, 'utf8');
    expect(written).toContain(`GOOGLE_CLIENT_ID=${'z'.repeat(72)}`);
    expect(written).toContain(`GOOGLE_CLIENT_SECRET=${'s'.repeat(35)}`);
    expect(written).toContain('PORT=4173');
    expect(existsSync(`${env}.bak`)).toBe(true);
    // The secret is not in the output, in any form.
    expect(output).not.toContain('s'.repeat(35));
    expect(output).toContain('clientSecretLength');
    expect(output).toContain('35');
  });

  it('refuses a file that is not a client, and changes nothing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'google-client-cli-'));
    const json = join(dir, 'not-a-client.json');
    const env = join(dir, '.env');
    writeFileSync(json, JSON.stringify({ hello: 'world' }));
    writeFileSync(env, 'PORT=4173\n');

    expect(() => execFileSync('node', [SCRIPT, '--json', json, '--env', env], {
      encoding: 'utf8',
      stdio: 'pipe'
    })).toThrow();
    expect(readFileSync(env, 'utf8')).toBe('PORT=4173\n');
  });
});
