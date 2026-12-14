#!/usr/bin/env node
/**
 * Send one test email through the configured mailer.
 *
 *   node scripts/test-mail.mjs --to you@example.com
 *
 * With no `--to`, the recipient comes from `SMTP_TEST_TO`, then `SMTP_FROM`, then `SMTP_USER` —
 * and the `.env` file is read *first*, so a box whose only address is its own can run the check
 * on its own.
 *
 * This is the check the 90-day plan calls "email authentication and a deliverability test": it
 * proves the service can hand a message to the configured SMTP server. It does not prove the
 * message landed in the inbox — only the provider's log and the recipient can say that — so it
 * prints what it did and where to look next.
 */
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * Who the test message goes to.
 *
 * `--to` wins, then `SMTP_TEST_TO`, then the address the site sends from. The fallback is
 * deliberate: on a box whose only address is its own, the check still proves the SMTP handoff
 * instead of refusing to run.
 *
 * @param {{args?: string[], env?: Record<string, string|undefined>}} options
 * @returns {{to: string|null, source: string}}
 */
export function resolveRecipient({ args = [], env = {} } = {}) {
  const toIndex = args.indexOf('--to');
  const explicit = toIndex !== -1 ? String(args[toIndex + 1] ?? '').trim() : '';
  if (explicit && !explicit.startsWith('--')) return { to: explicit, source: '--to' };

  for (const key of ['SMTP_TEST_TO', 'SMTP_FROM', 'SMTP_USER']) {
    const value = String(env[key] ?? '').trim();
    if (value) return { to: value, source: key };
  }
  return { to: null, source: 'none' };
}

async function main() {
  const { loadDotEnv } = await import(pathToFileURL(`${ROOT}/server/env.mjs`).href);
  loadDotEnv(ROOT);

  const { to, source } = resolveRecipient({ args: process.argv.slice(2), env: process.env });

  const { createMailer } = await import(pathToFileURL(`${ROOT}/server/cloud/mailer.mjs`).href);
  const mailer = await createMailer({
    env: process.env,
    rootDir: ROOT,
    log: (message) => console.log(message)
  });

  if (!to) {
    console.error('[mail] no recipient. Pass --to you@example.com, or set SMTP_TEST_TO.');
    process.exitCode = 1;
    return;
  }

  if (mailer.delivery !== 'smtp') {
    console.error(
      `[mail] delivery is "${mailer.delivery}", not "smtp". Set SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS (or SMTP_URL) in .env, then run this again.`
    );
    process.exitCode = 1;
    return;
  }

  const code = '424242';
  try {
    const result = await mailer.sendCode({ email: to, code, purpose: 'login', minutes: 10 });
    console.log(`[mail] recipient: ${to} (from ${source})`);
    if (source !== '--to' && source !== 'SMTP_TEST_TO') {
      console.log("[mail] no SMTP_TEST_TO set — this went to the site's own address.");
    }
    console.log(
      `[mail] handed a test message to ${process.env.SMTP_HOST}:${process.env.SMTP_PORT ?? 587} for ${to}`
    );
    console.log(`[mail] delivery: ${result.delivery ?? mailer.delivery}`);
    console.log('[mail] Next: check the provider log, then the inbox and the spam folder.');
    console.log(
      '[mail] SPF/DKIM/DMARC: verify the provider records with a header check (for example mail-tester.com) and confirm a DMARC pass.'
    );
  } catch (err) {
    console.error(`[mail] send failed: ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  }
}

const invokedDirectly = Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;
if (invokedDirectly) await main();
