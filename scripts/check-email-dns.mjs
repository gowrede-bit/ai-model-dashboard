#!/usr/bin/env node
/**
 * Check the sending domain's MX, SPF, DMARC and DKIM records.
 *
 * Run before inviting beta users, and again on launch day:
 *
 *   node scripts/check-email-dns.mjs --domain aimodeldashboard.com
 *
 * DNS-over-HTTPS (Cloudflare, then Google) so the check needs no local resolver and works from
 * CI. A login code that lands in spam is a launch-day outage that looks like a product bug.
 */
import {
  COMMON_DKIM_SELECTORS,
  allPassed,
  checkDkim,
  checkDmarc,
  checkMx,
  checkSpf,
  txtValues
} from './lib/emailChecks.mjs';

const args = process.argv.slice(2);
const value = (flag) => {
  const index = args.indexOf(flag);
  return index !== -1 ? args[index + 1] : undefined;
};

const domain =
  value('--domain') ??
  process.env.SITE_EMAIL_DOMAIN ??
  (process.env.SITE_ORIGIN ? new URL(process.env.SITE_ORIGIN).hostname : undefined);

if (!domain) {
  console.error('Usage: node scripts/check-email-dns.mjs --domain your-domain [--selector your-dkim-selector]');
  process.exit(2);
}

// Google Workspace and Microsoft 365 often issue a selector that is not a friendly word
// (`20230601`, `selector1`); `--selector` lets the operator check the exact one they were given.
const configuredSelector = value('--selector') ?? process.env.SITE_DKIM_SELECTOR;
const selectors = configuredSelector
  ? [configuredSelector, ...COMMON_DKIM_SELECTORS.filter((s) => s !== configuredSelector)]
  : COMMON_DKIM_SELECTORS;

const TIMEOUT = AbortSignal.timeout(10_000);

async function query(name, type) {
  const urls = [
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`
  ];
  let lastError = null;
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/dns-json' },
        signal: TIMEOUT
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data?.Status !== undefined && data.Status !== 0 && data.Status !== 3) {
        throw new Error(`DNS status ${data.Status}`);
      }
      return data?.Answer ?? [];
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`DNS query failed for ${name} ${type}: ${lastError?.message ?? 'unknown'}`);
}

const checks = [];

const mx = await query(domain, 'MX');
checks.push(...checkMx(mx));

const txt = txtValues(await query(domain, 'TXT'));
checks.push(...checkSpf(txt));

const dmarc = txtValues(await query(`_dmarc.${domain}`, 'TXT'));
checks.push(...checkDmarc(dmarc));

const dkimFound = [];
for (const selector of selectors) {
  const records = txtValues(await query(`${selector}._domainkey.${domain}`, 'TXT'));
  const selectorChecks = checkDkim(records, selector);
  if (selectorChecks.every((entry) => entry.ok)) dkimFound.push(selector);
  // A missing selector is not a failure by itself; `dkim-any` below is the hard check.
  checks.push(...selectorChecks.map((entry) => (entry.ok ? entry : { ...entry, advisory: true })));
}
checks.push({
  id: 'dkim-any',
  ok: dkimFound.length > 0,
  detail: dkimFound.length > 0 ? `found: ${dkimFound.join(', ')}` : `no key under common selectors (${selectors.join(', ')})`
});

console.log(`\nModelPulse email check — ${domain}\n`);
for (const entry of checks) {
  const mark = entry.ok ? '✓' : entry.advisory ? '!' : '✗';
  console.log(`${mark} ${entry.id.padEnd(22)} ${entry.detail}`);
}

console.log('\nWhat to add when a check fails:');
console.log('  SPF    TXT  @                 "v=spf1 include:<provider> -all"   (exactly one)');
console.log('  DMARC  TXT  _dmarc            "v=DMARC1; p=quarantine; rua=mailto:dmarc@<domain>"');
console.log('  DKIM   TXT  <selector>._domainkey   the value your mail provider gives you');
console.log('  MX     the provider’s inbound mail hosts');
console.log('Then send a test sign-in code to Gmail, Outlook and Yahoo and confirm it lands in the inbox.\n');

process.exit(allPassed(checks) ? 0 : 1);