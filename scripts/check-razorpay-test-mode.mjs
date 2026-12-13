#!/usr/bin/env node
/**
 * Is the deployment still on Razorpay TEST keys, and does a test order still succeed?
 *
 * Run:  node scripts/check-razorpay-test-mode.mjs
 *
 * ## Why this exists
 *
 * The standing rule for the first 90 days is **$0 spend, no paid tier, Razorpay test-only**.
 * Two things can silently break that without anyone noticing:
 *
 * - someone puts `rzp_live_` keys in `.env` — the rule is then broken the moment a visitor pays;
 * - Razorpay invalidates `rzp_test_` keys (e.g. after the dashboard's test-mode toggle is
 *   switched off and the account goes live) — checkout then fails on every click, and a
 *   pricing page that errors after "Subscribe" looks broken while everything else is green.
 *
 * So this probe creates one **₹1 test order** (100 paise, the smallest the Orders API accepts,
 * and a test order can never move real money) and reports both facts. It never prints the key
 * secret — only the key's mode prefix, which is not a credential.
 *
 * Exit codes: 0 = test keys present and a test order succeeded (the rule holds, checkout works)
 *             2 = LIVE keys are configured — the test-only rule is broken, fix before launch
 *             3 = test keys present but the order failed — checkout is silently broken
 *             1 = could not run (no keys, network error)
 */
import { loadDotEnv } from '../server/env.mjs';

const ROOT = process.cwd();
loadDotEnv(ROOT);

const keyId = String(process.env.RAZORPAY_KEY_ID ?? '').trim();
const keySecret = String(process.env.RAZORPAY_KEY_SECRET ?? '').trim();

if (!keyId || !keySecret) {
  console.error('razorpay probe: RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set — exit 1');
  process.exit(1);
}

const mode = keyId.startsWith('rzp_live_') ? 'live' : keyId.startsWith('rzp_test_') ? 'test' : 'unknown';
console.log(`key mode: ${mode} (${keyId.slice(0, 8)}…)`);

if (mode === 'live') {
  console.error('  LIVE keys are configured. The first-90-days rule is test-only — switch back to rzp_test_ or record an explicit owner decision to go live.');
  process.exit(2);
}
if (mode !== 'test') {
  console.error(`  Unrecognised key prefix — not a Razorpay key id.`);
  process.exit(1);
}

const auth = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`, 'utf8').toString('base64');
try {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 100, currency: 'INR', receipt: 'test-mode-probe' })
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok && body.id) {
    console.log(`  test order OK: ${body.id} (₹1, test mode — no real money can move)`);
    process.exit(0);
  }
  console.error(`  test order FAILED: HTTP ${res.status} ${JSON.stringify(body.error ?? body).slice(0, 200)}`);
  console.error('  The test keys no longer authenticate — checkout is broken for every visitor. Restore test mode or install live keys with an explicit owner decision.');
  process.exit(3);
} catch (err) {
  console.error(`  probe could not reach Razorpay: ${err?.message ?? err}`);
  process.exit(1);
}
