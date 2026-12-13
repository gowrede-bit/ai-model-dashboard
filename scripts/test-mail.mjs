#!/usr/bin/env node
/**
 * Send one test email through the configured mailer.
 *
 *   node scripts/test-mail.mjs --to you@example.com
 *
 * This is the check the 90-day plan calls "email authentication and a deliverability test": it
 * proves the service can hand a message to the configured SMTP server. It does not prove the
 * message landed in the inbox — only the provider's log and the recipient can say that — so it
 * prints what it did and where to look next.
 */
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const toIndex = args.indexOf('--to');
const to =
  (toIndex !== -1 ? args[toIndex + 1] : null) ??
  process.env.SMTP_TEST_TO ??
  process.env.SMTP_FROM ??
  process.env.SMTP_USER ??
  null;

const { loadDotEnv } = await import(pathToFileURL(`${ROOT}/server/env.mjs`).href);
loadDotEnv(ROOT);

const { createMailer } = await import(pathToFileURL(`${ROOT}/server/cloud/mailer.mjs`).href);
const mailer = await createMailer({ env: process.env, rootDir: ROOT, log: (message) => console.log(message) });

if (!to) {
  console.error('[mail] no recipient. Pass --to you@example.com, or set SMTP_TEST_TO.');
  process.exitCode = 1;
} else if (mailer.delivery !== 'smtp') {
  console.error(
    `[mail] delivery is "${mailer.delivery}", not "smtp". Set SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS (or SMTP_URL) in .env, then run this again.`
  );
  process.exitCode = 1;
} else {
  const code = '424242';
  try {
    const result = await mailer.sendCode({ email: to, code, purpose: 'login', minutes: 10 });
    console.log(`[mail] handed a test message to ${process.env.SMTP_HOST}:${process.env.SMTP_PORT ?? 587} for ${to}`);
    console.log(`[mail] delivery: ${result.delivery ?? mailer.delivery}`);
    console.log('[mail] Next: check the provider log, then the inbox and the spam folder.');
    console.log('[mail] SPF/DKIM/DMARC: verify the provider records with a header check (for example mail-tester.com) and confirm a DMARC pass.');
  } catch (err) {
    console.error(`[mail] send failed: ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  }
}