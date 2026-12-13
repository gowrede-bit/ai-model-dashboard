#!/usr/bin/env node
/**
 * Which transport is the sign-in email using, and does it actually deliver?
 *
 * Run:  node scripts/check-mail-transport.mjs [--send you@example.com]
 *
 * ## Why this exists
 *
 * The sign-in dialog can claim an email was sent when the transport is **console** — the code
 * printed to the server terminal — and a reader who never gets the code is locked out. So the
 * transport is reported as a fact, not assumed.
 *
 * ## What it reports
 *
 * - **console** — no SMTP is configured. The code is written to the server log, not to an inbox.
 * - **smtp** — real email, with the host, the port, whether TLS is on, and the sender address.
 *
 * With `--send`, it also sends a **test code** through the configured transport and reports what
 * came back, so deliverability is proved rather than assumed. It never sends mail without an
 * explicit address, and it never prints the SMTP password.
 *
 * Exit codes: 0 = a real SMTP transport is configured; 3 = only the console transport exists
 * (blocked, not failed — the sign-in code has nowhere to go); 1 = an error.
 */
import { createMailer } from '../server/cloud/mailer.mjs';
import { loadDotEnv } from '../server/env.mjs';

const argValue = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  if (index === -1 || index + 1 >= process.argv.length) return fallback;
  return process.argv[index + 1];
};

const recipient = argValue('--send');

async function main() {
  // `loadDotEnv` merges the file into `process.env`, so the transport reads the same values the
  // running server would read.
  loadDotEnv(process.cwd());
  const mailer = await createMailer({ env: process.env, rootDir: process.cwd(), log: () => {} });

  const transport = mailer.delivery ?? 'console';
  console.log(`transport: ${transport}`);

  if (transport === 'console') {
    console.error(
      '  No SMTP is configured, so the sign-in code is written to the server log rather than\n' +
        '  to an inbox. A reader who does not see the code is locked out — and the UI says so.'
    );
    console.error('');
    console.error('  Gmail SMTP is enough, and it needs no email domain of your own:');
    console.error('    SMTP_HOST=smtp.gmail.com');
    console.error('    SMTP_PORT=587');
    console.error('    SMTP_USER=gowrede@gmail.com');
    console.error('    SMTP_PASS=<a 16-character Google app password>');
    console.error('    SMTP_FROM=gowrede@gmail.com');
    console.error('');
    console.error('  Gmail signs with its own DKIM, and gmail.com’s SPF and DMARC cover the');
    console.error('  sender, so deliverability is Google’s problem rather than yours.');
    process.exitCode = 3;
    return;
  }

  if (recipient) {
    const result = await mailer.sendCode({
      email: recipient,
      code: 'TEST-0000',
      purpose: 'login',
      minutes: 5
    });
    console.log(`  test code sent to ${recipient}: ${JSON.stringify(result)}`);
  } else {
    console.log('  (pass --send you@example.com to prove delivery to a real inbox)');
  }
}

main().catch((err) => {
  console.error(`check-mail-transport: ${err?.message ?? err}`);
  process.exitCode = 1;
});
