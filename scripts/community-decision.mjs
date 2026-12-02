#!/usr/bin/env node
/**
 * Owner-local community decision administration.
 *
 * This script talks to the same SQLite file as the site. It is intended for
 * the machine that owns that database, where the account pepper already
 * lives. It never prints a voter key or a raw vote identity.
 *
 *   node scripts/community-decision.mjs list
 *   node scripts/community-decision.mjs create \
 *     --question "Which technical guide should AI Model Pulse publish next?" \
 *     --option "Evaluation engineering" --option "Reliable model routing" \
 *     --category editorial --days 7
 *   node scripts/community-decision.mjs close <decision-id> \
 *     --rationale "The topic answers the most common question."
 */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCommunityDecisionStore } from '../server/communityDecision/store.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DB_PATH = process.env.AUTH_DB?.trim() || join(ROOT, 'server', 'data', 'modelpulse.db');
const PEPPER_PATH = process.env.AUTH_SECRET_PATH?.trim() || join(ROOT, 'server', 'data', 'auth-secret.key');

function parseArgs(argv) {
  const [command = 'list', ...rest] = argv;
  const options = {};
  const positional = [];
  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const key = token.slice(2);
    const next = rest[index + 1];
    if (next === undefined || next.startsWith('--')) {
      options[key] = true;
      continue;
    }
    if (options[key] === undefined) options[key] = next;
    else if (Array.isArray(options[key])) options[key].push(next);
    else options[key] = [options[key], next];
    index += 1;
  }
  return { command, options, positional };
}

function optionValues(value) {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function required(options, name) {
  const value = options[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`--${name} is required`);
  }
  return value.trim();
}

function main() {
  const { command, options, positional } = parseArgs(process.argv.slice(2));
  if (!['list', 'create', 'close'].includes(command)) {
    throw new Error('Use list, create or close.');
  }
  const pepper = readFileSync(PEPPER_PATH, 'utf8').trim();
  if (pepper.length < 32) throw new Error('The account pepper is missing or invalid.');
  const db = new DatabaseSync(DB_PATH);
  try {
    const store = createCommunityDecisionStore({ db, pepper });
    if (command === 'list') {
      output({ ok: true, decisions: store.listDecisions() });
      return;
    }
    if (command === 'create') {
      const labels = optionValues(options.option);
      if (labels.length < 2) throw new Error('At least two --option values are required.');
      const question = required(options, 'question');
      const days = Math.max(1, Math.min(90, Number(options.days ?? 7)));
      const now = new Date();
      const decision = store.createDecision({
        question,
        options: labels.map((label, index) => ({
          id: `option-${index + 1}`,
          label
        })),
        category: options.category ?? 'editorial',
        opensAt: now,
        closesAt: new Date(now.getTime() + days * 86400000)
      });
      output({ ok: true, decision });
      return;
    }
    const id = positional[0];
    if (!id) throw new Error('A decision id is required.');
    const decision = store.closeDecision(
      id,
      typeof options.rationale === 'string' ? options.rationale : 'The voting window closed.'
    );
    output({ ok: true, decision });
  } finally {
    db.close();
  }
}

function output(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

try {
  main();
} catch (error) {
  output({ ok: false, error: error?.message ?? String(error) });
  process.exitCode = 1;
}
