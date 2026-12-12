#!/usr/bin/env node
/**
 * Which Google credential is the offsite copy using?
 *
 * Run:  node scripts/check-offsite-client-id.mjs [--remote gdrive:ModelPulse Backups]
 *
 * ## Why this exists
 *
 * The box's remote was authorized with **rclone's shared Google Drive client id**, and rclone
 * prints a NOTICE about its retirement on every single command — a notice that has appeared on
 * every offsite run since November and that nobody reads, because it is a line in a log rather
 * than a fact in the site's own evidence.
 *
 * So the question is answered on demand, from the config itself, with the answer written where
 * it can be acted on: a deadline, the fact, and what to run to fix it.
 *
 * ## The exit codes
 *
 * - **0** — the remote uses the owner's own client id. Nothing to do.
 * - **3** — the remote still uses the shared client id. **Blocked**, not failed: the copy works
 *   today, but it is riding on a credential that is being retired. This is the same shape as a
 *   remote that is not configured at all — a known, dated risk — and it is reported, never
 *   hidden.
 * - **1** — the config could not be read, or the remote is not in it. That is a different
 *   problem and it says so.
 *
 * ## What it never prints
 *
 * The client secret and the OAuth token are secrets. The client id is not, but only its last
 * four characters are shown, which is enough to tell two clients apart and useless to anyone
 * else.
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import {
  OWN_CLIENT_OK,
  SHARED_CLIENT_WARNING,
  rcloneClientState
} from './lib/rcloneClient.mjs';

const argValue = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  if (index === -1 || index + 1 >= process.argv.length) return fallback;
  return process.argv[index + 1];
};

const REMOTE = argValue('--remote', process.env.OFFSITE_REMOTE ?? 'gdrive:ModelPulse Backups');
const CONFIG = argValue(
  '--config',
  process.env.RCLONE_CONFIG ?? join(homedir(), '.config', 'rclone', 'rclone.conf')
);
const remoteName = REMOTE.split(':')[0];

async function main() {
  if (!existsSync(CONFIG)) {
    console.error(`the rclone config is not at ${CONFIG} — the remote cannot be read.`);
    console.error('See scripts/GOOGLE-DRIVE-OFFSITE.md for where the box keeps it.');
    process.exitCode = 1;
    return;
  }

  const text = await readFile(CONFIG, 'utf8');
  const state = rcloneClientState(text, remoteName);

  if (state.mode === 'unknown') {
    console.error(
      `the rclone config at ${CONFIG} has no remote named "${remoteName}:" — ` +
        'the offsite copy cannot be made from this machine.'
    );
    process.exitCode = 1;
    return;
  }

  if (state.mode === 'service-account') {
    console.log('offsite credential: SERVICE ACCOUNT (a Google service account, not an OAuth client)');
    console.log(`  config: ${CONFIG}`);
    console.log(`  remote: ${REMOTE}`);
    console.log(`  service_account_file: ${state.serviceAccountFile}`);
    if (state.scope) console.log(`  scope: ${state.scope}`);
    console.log(
      '  No OAuth consent screen, no test users, and no refresh token to expire — the copy ' +
        'does not depend on rclone’s shared application.'
    );
    return;
  }

  if (state.mode === 'shared') {
    console.error(`offsite credential: SHARED (rclone's own Google client id, ending "shared")`);
    console.error(`  config: ${CONFIG}`);
    console.error(`  remote: ${REMOTE}`);
    console.error(`  client_id: not set — client_secret: not set`);
    console.error('');
    console.error(`  ${SHARED_CLIENT_WARNING}`);
    console.error('');
    console.error('  The copy works today. This is a dated risk, not a failure.');
    process.exitCode = 3;
    return;
  }

  console.log('offsite credential: OWN client id');
  console.log(`  config: ${CONFIG}`);
  console.log(`  remote: ${REMOTE}`);
  console.log(`  client_id: set (ending "${state.fingerprint}")`);
  console.log(`  client_secret: ${state.hasClientSecret ? 'set' : 'NOT SET'}`);
  if (state.scope) console.log(`  scope: ${state.scope}`);
  console.log(`  ${OWN_CLIENT_OK}`);
}

main().catch((err) => {
  console.error(`check-offsite-client-id: ${err?.message ?? err}`);
  process.exitCode = 1;
});
