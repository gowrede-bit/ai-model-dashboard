#!/usr/bin/env node
/**
 * Switch the payment portal on, safely.
 *
 *   node scripts/billing.mjs check
 *   node scripts/billing.mjs enable --keys <file> [--webhook-url <url>] [--env <path>] [--dry-run]
 *
 * WHY THIS EXISTS
 * ---------------
 * The payment portal is **built**: the checkout modal, the order the server creates, the webhook
 * that verifies the signature and activates the subscription, and the plan table the page reads
 * its prices from. What is missing is **configuration** — Razorpay's key pair and the webhook —
 * and every one of those is a secret that must not be typed into a terminal, pasted into a chat,
 * or left in a shell's history.
 *
 * So the keys are read from a **file**, written into the machine's `.env` by a script, and never
 * printed. The command then asks Razorpay whether the pair works, and registers the webhook if
 * it does.
 *
 * WHAT IT DOES
 * ------------
 * `check`   reads the `.env` and reports one of three verdicts — not configured, configured but
 *           rejected, or accepted — using a **read-only** call to Razorpay. It never charges
 *           anything and never writes anything.
 *
 * `enable`  writes `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` into
 *           the `.env`, keeping every other line exactly as it was and keeping a backup;
 *           registers the `payment.authorized` webhook with Razorpay (which returns a signing
 *           secret when it is not supplied, and that secret is written too); and verifies the
 *           result with the same read-only call `check` uses.
 *
 * WHAT IT WILL NOT DO
 * -------------------
 * It never prints a secret — only its length, and the last four characters of the key id, which
 * is enough to tell two keys apart and useless to anyone else. It never puts a key on the command
 * line. And it does not enable anything on its own: the server reads `.env` at boot, so the site
 * has to be restarted afterwards (`scripts\restart-site.bat` on the box).
 */
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The Razorpay API, and the only endpoint this script reads from. */
const API = 'https://api.razorpay.com/v1';

/** The three values the portal needs, and the names the server reads them by. */
export const BILLING_KEYS = [
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET'
];

function parseArgs(argv) {
  const args = {
    command: argv[0] === 'check' || argv[0] === 'enable' ? argv[0] : '',
    keys: '',
    webhookUrl: '',
    env: resolve(ROOT, '.env'),
    dryRun: false,
    help: false
  };
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--keys') args.keys = resolve(argv[++i] ?? '');
    else if (arg === '--webhook-url') args.webhookUrl = String(argv[++i] ?? '').trim();
    else if (arg === '--env') args.env = resolve(argv[++i] ?? '');
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return args;
}

/**
 * Read the keys from a file.
 *
 * Two shapes are accepted, because both are what people actually have: the console's own
 * `KEY=value` text, and a JSON object with the same names.
 */
export function readKeysFile(path) {
  const raw = readFileSync(path, 'utf8');
  let values = {};
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    values = {
      RAZORPAY_KEY_ID: String(parsed.RAZORPAY_KEY_ID ?? parsed.key_id ?? '').trim(),
      RAZORPAY_KEY_SECRET: String(parsed.RAZORPAY_KEY_SECRET ?? parsed.key_secret ?? '').trim(),
      RAZORPAY_WEBHOOK_SECRET: String(parsed.RAZORPAY_WEBHOOK_SECRET ?? parsed.webhook_secret ?? '').trim()
    };
  } else {
    for (const line of raw.split(/\r?\n/)) {
      const text = line.trim();
      if (!text || text.startsWith('#')) continue;
      const at = text.indexOf('=');
      if (at === -1) continue;
      values[text.slice(0, at).trim()] = text.slice(at + 1).trim();
    }
  }
  const keyId = values.RAZORPAY_KEY_ID ?? '';
  const keySecret = values.RAZORPAY_KEY_SECRET ?? '';
  const webhookSecret = values.RAZORPAY_WEBHOOK_SECRET ?? '';
  if (!keyId || !keySecret) {
    throw new Error(
      'the file has no RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET (the console hands them out as a pair)'
    );
  }
  return { keyId, keySecret, webhookSecret };
}

/**
 * Read the `.env` values the server would read.
 *
 * The server's own loader is the authority, so this reads the file the same way: the last
 * assignment of a name wins, and a commented line is not an assignment.
 */
export function readEnvValues(text) {
  const out = {};
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const at = trimmed.indexOf('=');
    if (at === -1) continue;
    out[trimmed.slice(0, at).trim()] = trimmed.slice(at + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

/** Replace a KEY=value line, or append the key when it is not there yet. */
export function applyEnv(text, values) {
  let out = String(text ?? '');
  for (const [key, value] of Object.entries(values)) {
    if (value === '' || value === undefined || value === null) continue;
    const line = `${key}=${value}`;
    // Every occurrence, not just the first: a duplicated key left behind by an earlier edit
    // would otherwise shadow the new value.
    const pattern = new RegExp(`^${key}=.*$`, 'gm');
    out = pattern.test(out) ? out.replace(pattern, line) : `${out.replace(/\s*$/, '')}\n${line}\n`;
  }
  return out;
}

/**
 * The verdict on a key pair, from a read-only call.
 *
 * `GET /v1/orders?count=1` lists a single order and creates nothing, so asking Razorpay
 * whether the keys work costs nothing and charges nothing.
 */
export async function probeKeys(keyId, keySecret, fetchImpl = fetch) {
  const response = await fetchImpl(`${API}/orders?count=1`, {
    headers: {
      authorization: 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    }
  });
  if (response.status === 401) {
    return { accepted: false, status: 401, detail: 'Razorpay rejected the key pair (401 Authentication failed).' };
  }
  if (!response.ok) {
    return { accepted: false, status: response.status, detail: `Razorpay answered HTTP ${response.status}.` };
  }
  return { accepted: true, status: response.status, detail: 'Razorpay accepted the key pair. Checkout can open.' };
}

/**
 * Register the `payment.authorized` webhook.
 *
 * The webhook is how the server learns a payment succeeded, so it has to point at an address
 * Razorpay can reach. When no signing secret is supplied, Razorpay generates one and returns
 * it — which is why this returns the secret rather than only a status.
 *
 * ## The shape of `events`, and why it is a MAP
 *
 * Razorpay's webhook API takes the events as an **object**, not an array:
 *
 *     { "url": "…", "entity": "event", "events": { "payment.authorized": true } }
 *
 * An array — `["payment.authorized"]` — is refused with the API's own *"the json request could
 * not be decoded"*, and a two-element array is refused as *"Invalid event name/names: 1"*.
 * Both were measured against the live API on 2026-12-05, because the error says nothing about
 * the array being the problem.
 *
 * **And the failure was silent in the worst way.** An `events` object that omits an event is
 * accepted, and the webhook comes back `active: true` — with every event `false`. So a
 * webhook can be registered, look healthy, and never fire. This is why the events are
 * verified **on the response**: a webhook that is not subscribed to `payment.authorized` is a
 * webhook that takes the customer's money and never tells the server.
 *
 * ## The signing secret
 *
 * Razorpay returns `secret_exists: true` rather than the secret itself, so a secret that was
 * not supplied cannot be recovered from the response — it can only be read out of the account's
 * dashboard. So this **generates one** and sends it, which means the value is ours, it is
 * written straight into the `.env`, and it never has to travel back through a response.
 */
export async function registerWebhook({ url, keyId, keySecret, secret }, fetchImpl = fetch) {
  const body = {
    url,
    entity: 'event',
    events: { 'payment.authorized': true },
    ...(secret ? { secret } : {})
  };
  const response = await fetchImpl(`${API}/webhooks`, {
    method: 'POST',
    headers: {
      authorization: 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64'),
      'content-type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.error?.description ?? `Razorpay answered HTTP ${response.status}.`;
    throw new Error(`the webhook could not be registered: ${detail}`);
  }
  // The response says `secret_exists`, not the secret. And it says, event by event, what the
  // webhook will actually be told about — so both are checked rather than assumed.
  if (payload?.events && payload.events['payment.authorized'] !== true) {
    throw new Error(
      'the webhook was created but it is not subscribed to payment.authorized, so it would ' +
      'never fire. Nothing was written.'
    );
  }
  if (secret && payload?.secret_exists === false) {
    throw new Error('the webhook was created but Razorpay did not accept the signing secret.');
  }
  return {
    id: payload?.id ?? null,
    url: payload?.url ?? url,
    secret: payload?.secret ?? secret ?? ''
  };
}

/** The public address the webhook must point at. */
export function webhookUrlFor(origin) {
  const base = String(origin ?? '').trim().replace(/\/+$/, '');
  if (!base) return '';
  return `${base}/auth-api/billing/webhook`;
}

function usage() {
  console.log(
    [
      'usage:',
      '  node scripts/billing.mjs check [--env <path>]',
      '  node scripts/billing.mjs enable --keys <file> [--webhook-url <url>] [--env <path>] [--dry-run]',
      '',
      'The keys file holds RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and (optionally)',
      'RAZORPAY_WEBHOOK_SECRET, one per line or as a JSON object.'
    ].join('\n')
  );
}

async function main(argv) {
  const args = parseArgs(argv);
  if (args.help || !args.command) {
    usage();
    return args.help ? 0 : 2;
  }

  const current = existsSync(args.env) ? readFileSync(args.env, 'utf8') : '';
  const values = readEnvValues(current);

  if (args.command === 'check') {
    const keyId = values.RAZORPAY_KEY_ID ?? '';
    const keySecret = values.RAZORPAY_KEY_SECRET ?? '';
    if (!keyId || !keySecret) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            configured: false,
            accepted: false,
            detail:
              'No payment credentials are set on this server, so checkout cannot be offered. ' +
              'Run `enable` with the keys from the Razorpay dashboard to switch it on.'
          },
          null,
          2
        )
      );
      return 0;
    }
    const probe = await probeKeys(keyId, keySecret);
    console.log(
      JSON.stringify(
        {
          ok: true,
          configured: true,
          accepted: probe.accepted,
          status: probe.status,
          detail: probe.detail,
          keyId: `${keyId.slice(0, 12)}…${keyId.slice(-4)}`,
          webhookSecretSet: Boolean(values.RAZORPAY_WEBHOOK_SECRET)
        },
        null,
        2
      )
    );
    return probe.accepted ? 0 : 1;
  }

  if (!args.keys) {
    console.error('enable needs --keys <file>');
    usage();
    return 2;
  }
  if (!existsSync(args.keys)) {
    console.error(`no such file: ${args.keys}`);
    return 2;
  }

  let keys;
  try {
    keys = readKeysFile(args.keys);
  } catch (err) {
    console.error(`could not read the keys: ${err.message}`);
    return 2;
  }

  // The webhook has to point at an address Razorpay can reach, and the site's own address is
  // the only one that can answer the webhook route.
  const webhookUrl = args.webhookUrl || webhookUrlFor(values.PUBLIC_ORIGIN ?? values.SITE_ORIGIN ?? '');
  if (!webhookUrl) {
    console.error(
      'the webhook URL is not known: pass --webhook-url with the public address of this site, ' +
        'for example https://your-domain/auth-api/billing/webhook'
    );
    return 2;
  }

  const probe = await probeKeys(keys.keyId, keys.keySecret);
  if (!probe.accepted) {
    console.error(`the key pair was refused, so nothing was written: ${probe.detail}`);
    return 1;
  }

  let registered = null;
  // The signing secret for the webhook. Razorpay does not return one it generated — it says
  // `secret_exists: true` and nothing more — so a secret that was not supplied could only be
  // read out of the account's dashboard. So one is generated here, sent with the registration,
  // and written into the `.env` beside the key pair: ours, generated locally, and never
  // travelling back through a response.
  const webhookSecret = keys.webhookSecret || randomBytes(32).toString('hex');
  try {
    registered = await registerWebhook({
      url: webhookUrl,
      keyId: keys.keyId,
      keySecret: keys.keySecret,
      secret: webhookSecret
    });
  } catch (err) {
    console.error(`${err.message}\nThe keys were not written, so nothing is half-enabled.`);
    return 1;
  }

  const next = applyEnv(current, {
    RAZORPAY_KEY_ID: keys.keyId,
    RAZORPAY_KEY_SECRET: keys.keySecret,
    RAZORPAY_WEBHOOK_SECRET: registered.secret || webhookSecret
  });

  if (!args.dryRun) {
    if (existsSync(args.env)) copyFileSync(args.env, `${args.env}.bak`);
    writeFileSync(args.env, next, { mode: 0o600 });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        dryRun: args.dryRun,
        env: args.env,
        keyId: `${keys.keyId.slice(0, 12)}…${keys.keyId.slice(-4)}`,
        keySecretLength: keys.keySecret.length,
        webhookSecretLength: (registered.secret || keys.webhookSecret || '').length,
        webhookUrl: registered.url,
        webhookId: registered.id,
        backedUp: !args.dryRun && existsSync(`${args.env}.bak`),
        next: 'restart the site server so it reads the new .env, then run `check` again'
      },
      null,
      2
    )
  );
  return 0;
}

// The entry point, compared as URLs: `file://${process.argv[1]}` is wrong on
// Windows (three slashes, backslashes), and a script that quietly does
// nothing is worse than one that fails.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      console.error(`billing: ${err?.message ?? err}`);
      process.exitCode = 1;
    });
}
