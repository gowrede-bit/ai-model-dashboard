/**
 * Razorpay billing operations CLI — behind the readiness gate.
 *
 *   node scripts/billing-ops.mjs check [--env <path>]
 *   node scripts/billing-ops.mjs renewal-dunning [--env <path>] [--now <iso>] [--warn-days <n>]
 *   node scripts/billing-ops.mjs refund --refund-id <id> --payment-id <id> --user-id <id>
 *                                     [--amount <paise>] [--reason <text>] [--env <path>]
 *   node scripts/billing-ops.mjs refund-status --refund-id <id> --status <status> [--env <path>]
 *   node scripts/billing-ops.mjs reconcile --file <path> [--env <path>] [--now <iso>]
 *
 * The readiness gate (`RAZORPAY_READY=1` + configured Razorpay keys) must be green
 * before any live operation. Until KYC and the bank mandate complete, `check`
 * reports `ready: false` and every other command refuses.
 *
 * Amounts are in paise (₹299 = 29900).
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

import { loadDotEnv } from '../server/env.mjs';
import { razorpayConfigured } from '../server/cloud/razorpay.mjs';
import { DatabaseSync } from 'node:sqlite';

import {
  billingReadiness,
  billingNotReadyReason,
  requireReadiness,
  recordRenewalDunning,
  recordRefund,
  updateRefundStatus,
  reconcileSettlements
} from '../server/cloud/billingOps.mjs';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');

function parseArgs(argv) {
  const args = { _: [], env: resolve(ROOT, '.env') };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--env' && i + 1 < argv.length) args.env = argv[++i];
    else if (a === '--now' && i + 1 < argv.length) args.now = argv[++i];
    else if (a === '--warn-days' && i + 1 < argv.length) args.warnDays = Number(argv[++i]);
    else if (a === '--refund-id' && i + 1 < argv.length) args.refundId = argv[++i];
    else if (a === '--payment-id' && i + 1 < argv.length) args.paymentId = argv[++i];
    else if (a === '--user-id' && i + 1 < argv.length) args.userId = argv[++i];
    else if (a === '--amount' && i + 1 < argv.length) args.amount = Number(argv[++i]);
    else if (a === '--reason' && i + 1 < argv.length) args.reason = argv[++i];
    else if (a === '--status' && i + 1 < argv.length) args.status = argv[++i];
    else if (a === '--actor' && i + 1 < argv.length) args.actor = argv[++i];
    else if (a === '--file' && i + 1 < argv.length) args.file = argv[++i];
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq >= 0) args[a.slice(2, eq)] = a.slice(eq + 1);
      else args[a.slice(2)] = true;
    } else {
      args._.push(a);
    }
  }
  return args;
}

function readEnv(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
}

async function openStore(envPath) {
  const text = readEnv(envPath);
  const values = {};
  for (const line of String(text).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;
    const at = trimmed.indexOf('=');
    if (at >= 0) values[trimmed.slice(0, at)] = trimmed.slice(at + 1);
  }
  // Process env wins over file.
  for (const [key, value] of Object.entries(values)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  const dataDir = resolve(ROOT, 'server', 'data');
  const dbPath = process.env.AUTH_DB && process.env.AUTH_DB.trim() !== ''
    ? process.env.AUTH_DB.trim()
    : resolve(dataDir, 'modelpulse.db');
  const db = new DatabaseSync(dbPath);

  const { AuthStore } = await import('../server/cloud/store.mjs');
  const store = new AuthStore(db, { pepper: process.env.AUTH_PEPPER || 'cli-pepper' });
  return { store, env: process.env };
}

function usage() {
  console.log(
    [
      'usage:',
      '  node scripts/billing-ops.mjs check [--env <path>]',
      '  node scripts/billing-ops.mjs renewal-dunning [--env <path>] [--now <iso>] [--warn-days <n>]',
      '  node scripts/billing-ops.mjs refund --refund-id <id> --payment-id <id> --user-id <id>',
      '                                     [--amount <paise>] [--reason <text>]',
      '                                     [--status <status>] [--actor <name>] [--env <path>]',
      '  node scripts/billing-ops.mjs refund-status --refund-id <id> --status <status> [--env <path>]',
      '  node scripts/billing-ops.mjs reconcile --file <path> [--env <path>] [--now <iso>]',
      '',
      'The readiness gate (RAZORPAY_READY=1 + configured Razorpay keys) must be green',
      'before any live operation. Amounts are in paise.',
    ].join('\n')
  );
}

async function main(argv) {
  const args = parseArgs(argv);
  if (args.help || !args._.length) {
    usage();
    return args.help ? 0 : 2;
  }

  const { store, env } = await openStore(args.env);

  const ready = billingReadiness(env);
  if (!ready) {
    const reason = billingNotReadyReason(env);
    if (args._[0] !== 'check') {
      console.error(JSON.stringify({ ok: false, code: 'billing_not_ready', reason }, null, 2));
      return 1;
    }
  }

  const command = args._[0];

  if (command === 'check') {
    console.log(JSON.stringify({
      ok: true,
      configured: razorpayConfigured(),
      ready,
      reason: ready ? '' : billingNotReadyReason(env),
      keyId: razorpayConfigured()
        ? String(process.env.RAZORPAY_KEY_ID ?? '').slice(0, 12) + '…'
        : ''
    }, null, 2));
    return ready ? 0 : 1;
  }

  // All remaining commands require readiness.
  requireReadiness(env);

  if (command === 'renewal-dunning') {
    const now = args.now || new Date().toISOString();
    const warnDays = args.warnDays || 7;
    const recorded = recordRenewalDunning(store, { env, now, warnDays });
    console.log(JSON.stringify({
      ok: true,
      recorded,
      count: recorded.length,
      now
    }, null, 2));
    return 0;
  }

  if (command === 'refund') {
    if (!args.refundId || !args.paymentId || !args.userId) {
      console.error('refund needs --refund-id, --payment-id and --user-id');
      return 2;
    }
    const result = recordRefund(store, {
      refundId: args.refundId,
      paymentId: args.paymentId,
      userId: args.userId,
      amount: args.amount || 0,
      reason: args.reason || '',
      status: args.status || 'created',
      actor: args.actor || '',
      env
    });
    console.log(JSON.stringify({
      ok: true,
      refund: result.refund,
      duplicate: result.duplicate === true
    }, null, 2));
    return 0;
  }

  if (command === 'refund-status') {
    if (!args.refundId || !args.status) {
      console.error('refund-status needs --refund-id and --status');
      return 2;
    }
    const result = updateRefundStatus(store, { refundId: args.refundId, status: args.status, env });
    console.log(JSON.stringify({
      ok: true,
      updated: result.updated,
      refund: result.refund
    }, null, 2));
    return result.updated ? 0 : 1;
  }

  if (command === 'reconcile') {
    if (!args.file) {
      console.error('reconcile needs --file <path>');
      return 2;
    }
    let raw;
    try {
      raw = readFileSync(args.file, 'utf8');
    } catch (err) {
      console.error(`could not read settlement file: ${err.message}`);
      return 2;
    }
    let lines;
    try {
      lines = JSON.parse(raw);
      if (!Array.isArray(lines)) lines = [lines];
    } catch (err) {
      console.error(`settlement file is not valid JSON: ${err.message}`);
      return 2;
    }
    const now = args.now || new Date().toISOString();
    const result = reconcileSettlements(store, { lines, env, now });
    console.log(JSON.stringify({
      ok: true,
      imported: result.imported,
      matched: result.matched,
      unmatched: result.unmatched,
      mismatches: result.mismatches,
      other: result.other,
      now
    }, null, 2));
    return result.unmatched.length || result.mismatches.length ? 1 : 0;
  }

  console.error('unknown command: ' + command);
  usage();
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2))
    .then((code) => { process.exitCode = code; })
    .catch((err) => {
      console.error('billing-ops: ' + (err?.message ?? err));
      process.exitCode = 1;
    });
}
