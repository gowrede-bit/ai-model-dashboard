#!/usr/bin/env node
/**
 * Put a Google OAuth client into the machine's `.env`, safely.
 *
 *   node scripts/set-google-oauth-client.mjs --json path/to/client_secret.json
 *   node scripts/set-google-oauth-client.mjs --json path/to/client_secret.json --redirect https://example.com/auth-api/google/callback
 *   node scripts/set-google-oauth-client.mjs --json path/to/client_secret.json --dry-run
 *
 * WHY THIS EXISTS
 * ---------------
 * A Google client id and secret are a pair of 72- and 35-character strings.
 * Transcribing them from a screenshot loses a character, and Google answers
 * `invalid_client: The OAuth client was not found` - which reads like a
 * Google problem and is a typing problem.  The console can also hand over the
 * pair as a JSON file, and that file is the only thing that should be
 * transcribed: by hand into a file, by a script, without the secret ever
 * appearing in a terminal, a log or a chat.
 *
 * WHAT IT DOES
 * ------------
 * Reads the downloaded JSON (Google's `installed` or `web` shape), writes
 * `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` into
 * the `.env`, keeps every other line exactly as it was, and keeps a backup.
 * It never prints the secret - only its length.
 *
 * The server reads `.env` at boot, so the site has to be restarted afterwards
 * (`scripts\\restart-site.bat` on the box).  A client that is not registered
 * for the address in use is a different problem: the site's sign-in dialog
 * names the exact callback to add.
 */
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const args = { json: '', env: resolve(ROOT, '.env'), redirect: '', dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') args.json = resolve(argv[++i] ?? '');
    else if (arg === '--env') args.env = resolve(argv[++i] ?? '');
    else if (arg === '--redirect') args.redirect = String(argv[++i] ?? '').trim();
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return args;
}

/** Google downloads the client as { installed: {...} } or { web: {...} }. */
export function readClient(jsonPath) {
  const raw = JSON.parse(readFileSync(jsonPath, 'utf8'));
  const body = raw.installed ?? raw.web ?? raw;
  const clientId = String(body.client_id ?? '').trim();
  const clientSecret = String(body.client_secret ?? '').trim();
  if (!clientId || !clientSecret) {
    throw new Error('the file has no client_id / client_secret (is it the downloaded client JSON?)');
  }
  const redirectUris = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
  return { clientId, clientSecret, redirectUris };
}

/** Replace a KEY=value line, or append the key when it is not there yet. */
export function applyEnv(text, values) {
  let out = text;
  for (const [key, value] of Object.entries(values)) {
    const line = `${key}=${value}`;
    // Every occurrence, not just the first: a duplicated key left behind by an
    // earlier edit would otherwise shadow the new value.
    const pattern = new RegExp(`^${key}=.*$`, 'gm');
    out = pattern.test(out) ? out.replace(pattern, line) : `${out.replace(/\s*$/, '')}\n${line}\n`;
  }
  return out;
}

function main(argv) {
  const args = parseArgs(argv);
  if (args.help || !args.json) {
    console.log(
      'usage: node scripts/set-google-oauth-client.mjs --json <client_secret.json> [--env <path>] [--redirect <uri>] [--dry-run]'
    );
    return args.help ? 0 : 2;
  }
  if (!existsSync(args.json)) {
    console.error(`no such file: ${args.json}`);
    return 2;
  }
  let client;
  try {
    client = readClient(args.json);
  } catch (err) {
    console.error(`could not read the client: ${err.message}`);
    return 2;
  }
  const redirect = args.redirect || client.redirectUris[0] || '';
  if (!redirect) {
    console.error('no redirect URI: pass --redirect, because the file did not carry one');
    return 2;
  }

  const current = existsSync(args.env) ? readFileSync(args.env, 'utf8') : '';
  const next = applyEnv(current, {
    GOOGLE_CLIENT_ID: client.clientId,
    GOOGLE_CLIENT_SECRET: client.clientSecret,
    GOOGLE_REDIRECT_URI: redirect
  });

  if (!args.dryRun) {
    if (existsSync(args.env)) {
      copyFileSync(args.env, `${args.env}.bak`);
    }
    writeFileSync(args.env, next, { mode: 0o600 });
  }

  // The secret is never printed - only its length, which is enough to notice
  // a file that was not the client JSON at all.
  console.log(JSON.stringify({
    ok: true,
    env: args.env,
    dryRun: args.dryRun,
    clientId: `${client.clientId.slice(0, 12)}…${client.clientId.slice(-4)}`,
    clientSecretLength: client.clientSecret.length,
    redirectUri: redirect,
    backedUp: !args.dryRun && existsSync(`${args.env}.bak`),
    next: 'restart the site server so it reads the new .env'
  }, null, 2));
  return 0;
}

// The entry point, compared as URLs: `file://${process.argv[1]}` is wrong on
// Windows (three slashes, backslashes), and a script that quietly does
// nothing is worse than one that fails.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
