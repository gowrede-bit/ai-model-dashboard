/**
 * Delivering a one-time code.
 *
 * Two transports, chosen from the environment, and the choice is reported to the client so the
 * UI can be honest about it:
 *
 *  - **smtp** — real email. Configured with `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` /
 *    `SMTP_PASS` (or a single `SMTP_URL`). Nothing else is needed; this is the path a published
 *    site runs on.
 *  - **console** — no mail server configured. The code is printed to the server terminal and
 *    appended to `server/data/outbox.log`, and the HTTP layer reports `delivery: "console"` so
 *    the sign-in dialog can say so instead of claiming an email was sent.
 *
 * The console transport exists because there is no way to send mail from a fresh machine without
 * at least one credential, and refusing to start would make the whole feature untestable until
 * then. It is never silent: every path that uses it surfaces the fact.
 */
import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const PURPOSE_COPY = {
  login: {
    subject: 'Your AI Model Pulse sign-in code',
    lead: 'Use this code to sign in.'
  },
  signup: {
    subject: 'Your AI Model Pulse sign-up code',
    lead: 'Use this code to finish creating your account.'
  },
  reset: {
    subject: 'Your AI Model Pulse password reset code',
    lead: 'Use this code to set a new password.'
  }
};

/** Plain text first: it is what a mail client shows when it distrusts the HTML. */
function textBody({ code, minutes, lead, siteName }) {
  return [
    `${lead}`,
    '',
    `    ${code}`,
    '',
    `The code expires in ${minutes} minutes and can be used once.`,
    '',
    `If you did not ask for this, you can ignore this message — nobody can sign in with it`,
    `unless they also have your inbox.`,
    '',
    `— ${siteName}`
  ].join('\n');
}

/**
 * A dark card that survives Outlook.
 *
 * Table-based and inline-styled on purpose: mail clients strip <style> blocks and ignore most
 * modern CSS, so anything fancier renders as an unstyled wall in half the inboxes.
 */
function htmlBody({ code, minutes, lead, siteName }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#0B0F19;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0B0F19;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#11151F;border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
        <tr><td style="padding:28px 28px 8px;font:600 13px/1.4 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7BA8FF;">
          ${siteName}
        </td></tr>
        <tr><td style="padding:0 28px 4px;font:600 20px/1.35 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#E8EBF2;">
          ${lead}
        </td></tr>
        <tr><td style="padding:16px 28px 4px;">
          <div style="font:600 34px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.32em;color:#E8EBF2;background:#161B26;border:1px solid rgba(59,130,246,0.32);border-radius:10px;padding:18px 0;text-align:center;">
            ${code}
          </div>
        </td></tr>
        <tr><td style="padding:14px 28px 0;font:400 13px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#9BA3B4;">
          The code expires in ${minutes} minutes and can be used once.
        </td></tr>
        <tr><td style="padding:12px 28px 28px;font:400 12px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#6B7385;">
          If you did not ask for this, ignore this message — the code is useless without your inbox.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function readSmtpConfig(env) {
  if (env.SMTP_URL && String(env.SMTP_URL).trim() !== '') {
    return { url: String(env.SMTP_URL).trim() };
  }
  const host = String(env.SMTP_HOST ?? '').trim();
  if (host === '') return null;

  const port = Number(env.SMTP_PORT ?? 587);
  return {
    host,
    port,
    // 465 is implicit TLS; everything else upgrades with STARTTLS.
    secure: env.SMTP_SECURE ? env.SMTP_SECURE === '1' || env.SMTP_SECURE === 'true' : port === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: String(env.SMTP_USER), pass: String(env.SMTP_PASS) }
        : undefined,
    from: String(env.SMTP_FROM ?? env.SMTP_USER ?? '').trim()
  };
}

/**
 * @param {{env: Record<string,string|undefined>, rootDir: string, log?: (...a:any[])=>void}} options
 */
export async function createMailer({ env, rootDir, log = console.log }) {
  const siteName = String(env.SITE_NAME ?? 'AI Model Pulse').trim() || 'AI Model Pulse';
  const config = readSmtpConfig(env);

  if (!config) {
    const outbox = join(rootDir, 'server', 'data', 'outbox.log');
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });

    return {
      delivery: 'console',
      reason: 'No SMTP_HOST configured.',
      describe() {
        return 'console (codes print in this terminal)';
      },
      async sendCode({ email, code, purpose = 'login', minutes = 10 }) {
        const copy = PURPOSE_COPY[purpose] ?? PURPOSE_COPY.login;
        const line = `[${new Date().toISOString()}] ${purpose} code for ${email}: ${code}`;
        log(`\n  ┌─ one-time code (no SMTP configured) ─────────────────────`);
        log(`  │  to      ${email}`);
        log(`  │  purpose ${purpose}`);
        log(`  │  code    ${code}`);
        log(`  │  expires ${minutes} min`);
        log(`  └──────────────────────────────────────────────────────────\n`);
        try {
          await appendFile(outbox, `${line}\n`, 'utf8');
        } catch {
          // The terminal already has it; a full disk should not fail the sign-in.
        }
        return { delivered: true, transport: 'console', subject: copy.subject };
      },
      /**
       * The console transport.
       *
       * `html` is deliberately not used: with no SMTP configured, the outbox file is read by
       * a developer looking for a sign-in code, and the plain-text body carries it in a form
       * that is easy to find. The styled HTML body is what the real SMTP transport sends.
       */
      async sendMail({ to, subject, text, html: _html }) {
        const line = `[${new Date().toISOString()}] mail to ${to}: ${subject}`;
        log(`\n  ┌─ mail (no SMTP configured) ──────────────────────────────`);
        log(`  │  to      ${to}`);
        log(`  │  subject ${subject}`);
        log(`  └──────────────────────────────────────────────────────────\n`);
        try {
          await appendFile(outbox, `${line}\n\n${text}\n---\n`, 'utf8');
        } catch {}
        return { delivered: true, transport: 'console', subject };
      }
    };
  }

  let nodemailer;
  try {
    nodemailer = (await import('nodemailer')).default;
  } catch {
    // Configured for SMTP but the module is missing: failing loudly beats silently emailing
    // nobody and telling the visitor to check an inbox that will never fill.
    throw new Error(
      'SMTP is configured but the `nodemailer` package is not installed. Run `npm install nodemailer`, or remove the SMTP_* settings to run in console mode.'
    );
  }

  const transport = nodemailer.createTransport(config.url ?? config);
  const from = config.from || config.auth?.user || `no-reply@localhost`;

  return {
    delivery: 'smtp',
    reason: null,
    describe() {
      return `smtp (${config.url ? 'SMTP_URL' : `${config.host}:${config.port}`})`;
    },
    async sendCode({ email, code, purpose = 'login', minutes = 10 }) {
      const copy = PURPOSE_COPY[purpose] ?? PURPOSE_COPY.login;
      await transport.sendMail({
        from: `${siteName} <${from}>`,
        to: email,
        subject: copy.subject,
        text: textBody({ code, minutes, lead: copy.lead, siteName }),
        html: htmlBody({ code, minutes, lead: copy.lead, siteName })
      });
      return { delivered: true, transport: 'smtp', subject: copy.subject };
    },
    async sendMail({ to, subject, text, html }) {
      await transport.sendMail({ from: `${siteName} <${from}>`, to, subject, text, html });
      return { delivered: true, transport: 'smtp', subject };
    }
  };
}
