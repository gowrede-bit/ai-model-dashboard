#!/usr/bin/env node
/**
 * Jarvis's maintenance engine for the ModelPulse catalogue.
 *
 * Run:  node scripts/jarvis-maintain.mjs [--apply] [--history] [--json]
 *
 *   (default)   propose — work out what should change, record the decision, edit NOTHING
 *   --apply     make the change, re-verify, and record the outcome
 *   --history   print everything this engine has ever done
 *
 * WHY THIS REPLACES THE OLD KEEPER
 * `core/website_keeper.py` was the previous attempt and it is disabled, having never pushed a
 * single change. Its audit found the reason that mattered: its guards defended against fabricated
 * *numbers* but could not catch a plausible *prose* edit, so its first unblocked proposal would
 * have made the README false and passed lint, test and build. It pushed straight to `main`.
 *
 * This engine takes the opposite position on every one of those:
 *
 *   - It only makes changes whose correctness is PROVEN BY AN OBSERVATION, not by a model's
 *     opinion. Each action below is a value the verifier read from a live source and the
 *     catalogue contradicts. There is no prose, no rewriting, no "improving" — which removes the
 *     entire class of failure the old keeper could not defend against.
 *   - It refuses to touch a file that already has uncommitted changes, because editing a file
 *     someone else is mid-way through is how work gets lost.
 *   - It re-runs the project's own gate (lint + test + build) after every change and REVERTS if
 *     anything fails.
 *   - Every decision — including every refusal — is appended to a ledger, so "what have you
 *     done?" has an answer with evidence rather than a claim.
 *
 * WHAT IT WILL NOT DO
 * It never invents a value, never edits a protected provenance file, never removes a model
 * (retiring is a status change, which is reversible), and never pushes. Changes land in the
 * working tree for the owner to review and commit.
 */
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const VERIFY_JSON = join(ROOT, '.workbuddy-ai', 'verification', 'latest.json');
const MAINT_DIR = join(ROOT, '.workbuddy-ai', 'maintenance');
const LEDGER = join(MAINT_DIR, 'actions.jsonl');
const CATALOGUE = 'src/data/modelsData.ts';

/** Files that define the provenance contract. Editing them is how a fabricated number ships. */
const PROTECTED = [
  'src/types/model.ts',
  'src/services/metricSelectors.ts',
  'src/services/inferenceProbe.ts',
  'src/services/apiProber.ts',
  'server/inferenceMeasure.mjs'
];

// ---------------------------------------------------------------------------
// the ledger — "what have you done?"
// ---------------------------------------------------------------------------

/**
 * Append one decision to the ledger.
 *
 * Appended, never rewritten. A maintenance log that can be edited is not evidence of anything,
 * and the refusals matter as much as the changes: "I found a problem and did not act, because
 * your working tree was dirty" is the most useful line in here when something is wrong.
 */
async function record(entry) {
  await mkdir(MAINT_DIR, { recursive: true });
  await appendFile(LEDGER, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n', 'utf8');
}

async function readLedger() {
  try {
    const text = await readFile(LEDGER, 'utf8');
    return text.split('\n').filter(Boolean).map((line) => {
      try { return JSON.parse(line); } catch { return null; }
    }).filter(Boolean);
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// git / shell helpers
// ---------------------------------------------------------------------------

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

/** Paths with uncommitted changes, or [] when the tree is clean. */
function dirtyPaths() {
  try {
    return git(['status', '--porcelain'])
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3).trim());
  } catch {
    return [];
  }
}

function run(cmd, args, timeout = 600_000) {
  try {
    execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', timeout, stdio: 'pipe' });
    return { ok: true, out: '' };
  } catch (err) {
    return { ok: false, out: String(err.stdout || '') + String(err.stderr || '') };
  }
}

/** The project's own definition of "correct". A change that fails any of these is reverted. */
function verifySite() {
  for (const [label, args] of [['lint', ['run', 'lint']], ['test', ['test']], ['build', ['run', 'build']]]) {
    const r = run('npm', args);
    if (!r.ok) return { ok: false, step: label, out: r.out.slice(-1200) };
  }
  return { ok: true, step: null, out: '' };
}

// ---------------------------------------------------------------------------
// the catalogue, as text
// ---------------------------------------------------------------------------

/** Top-level model ids sit at exactly four spaces of indentation. */
const ID_RE = /^ {4}id: '([^']+)',/gm;

/** The source block for one model, or null. */
function blockFor(source, modelId) {
  const hits = [...source.matchAll(ID_RE)];
  for (let i = 0; i < hits.length; i++) {
    if (hits[i][1] !== modelId) continue;
    const start = hits[i].index;
    const end = i + 1 < hits.length ? hits[i + 1].index : source.length;
    return { start, end, text: source.slice(start, end) };
  }
  return null;
}

// ---------------------------------------------------------------------------
// candidate actions — the whitelist
// ---------------------------------------------------------------------------
//
// Every candidate must be provable from an observation in the verifier's report. If an action
// cannot cite the reading that justifies it, it is not in this list, and adding one that cannot
// is how this engine would become the old keeper again.

/**
 * A context window the registry advertises as WIDER than the catalogue's.
 *
 * Sound because of the catalogue's own rule: `contextWindow` is documented as "the widest any
 * provider advertises", a property of the model. A source advertising a wider window therefore
 * proves the catalogue is under-reporting. The reverse is not a finding — a registry advertising
 * less is consistent with that rule — which is why only one direction appears here.
 */
function contextWindowActions(report) {
  const out = [];
  for (const model of report.models ?? []) {
    const finding = (model.findings ?? []).find(
      (f) => f.check === 'contextWindow' && f.verdict === 'DIFFERS'
    );
    if (!finding) continue;
    const claimed = Number(finding.claimed);
    const observed = Number(finding.observed);
    if (!Number.isFinite(claimed) || !Number.isFinite(observed) || observed <= claimed) continue;
    out.push({
      action: 'correct-context-window',
      modelId: model.id,
      file: CATALOGUE,
      from: claimed,
      to: observed,
      evidence: finding.source ?? 'registry',
      reason: `registry advertises a wider window (${observed}) than the catalogue (${claimed})`,
      // The exact text to replace, so the edit is a literal substitution and cannot wander.
      find: `contextWindow: ${claimed},`,
      replace: `contextWindow: ${observed},`
    });
  }
  return out;
}

/**
 * A model the registry says has expired, which the catalogue still presents as current.
 *
 * Marked `deprecated` rather than deleted. Deleting is irreversible and would also remove the
 * entry's specs; a status change is honest, reversible, and visible in the UI — and it is what
 * `HealthStatus` already has a value for.
 */
function expiryActions(report) {
  const out = [];
  for (const model of report.models ?? []) {
    const finding = (model.findings ?? []).find(
      (f) => f.check === 'availability' && f.verdict === 'DIFFERS'
    );
    if (!finding || typeof finding.observed !== 'string') continue;
    const m = finding.observed.match(/expires (\d{4}-\d{2}-\d{2})/);
    if (!m) continue;
    out.push({
      action: 'mark-expired',
      modelId: model.id,
      file: CATALOGUE,
      from: 'listed as current',
      to: `deprecated (registry expiry ${m[1]})`,
      evidence: finding.source ?? 'registry',
      reason: `registry reports this id expires ${m[1]}`,
      find: null,      // resolved against the source block at apply time
      replace: null,
      expiry: m[1]
    });
  }
  return out;
}

function candidates(report) {
  return [...contextWindowActions(report), ...expiryActions(report)];
}

// ---------------------------------------------------------------------------
// applying one action
// ---------------------------------------------------------------------------

async function applyAction(action, report) {
  const path = join(ROOT, action.file);
  const source = await readFile(path, 'utf8');
  const block = blockFor(source, action.modelId);
  if (!block) {
    return { ok: false, outcome: 'refused', detail: `no block for ${action.modelId} in ${action.file}` };
  }

  let next;
  if (action.action === 'correct-context-window') {
    const occurrences = block.text.split(action.find).length - 1;
    // Exactly one, or refuse. A blind replace over a partial match would edit a different model's
    // block or a nested field, and the change would still pass lint and build.
    if (occurrences !== 1) {
      return { ok: false, outcome: 'refused',
        detail: `expected exactly one ${action.find} in the block, found ${occurrences}` };
    }
    next = source.slice(0, block.start) + block.text.replace(action.find, action.replace) + source.slice(block.end);
  } else if (action.action === 'mark-expired') {
    const statusRe = /^ {4}status: '[^']*',$/m;
    if (!statusRe.test(block.text)) {
      return { ok: false, outcome: 'refused', detail: 'no status field in the block to change' };
    }
    if (/^ {4}status: 'deprecated',$/m.test(block.text)) {
      return { ok: false, outcome: 'skipped', detail: 'already marked deprecated' };
    }
    const replaced = block.text.replace(statusRe, `    status: 'deprecated',`);
    next = source.slice(0, block.start) + replaced + source.slice(block.end);
  } else {
    return { ok: false, outcome: 'refused', detail: `unknown action ${action.action}` };
  }

  await writeFile(path, next, 'utf8');
  return { ok: true, outcome: 'applied', detail: null };
}

// ---------------------------------------------------------------------------
// history
// ---------------------------------------------------------------------------

const OUTCOME_LABEL = {
  applied: 'changed',
  blocked: 'blocked',
  refused: 'refused',
  skipped: 'skipped',
  'verify-failed': 'reverted'
};

async function printHistory(asJson) {
  const entries = await readLedger();
  if (asJson) { console.log(JSON.stringify(entries, null, 2)); return; }
  if (entries.length === 0) {
    console.log('Nothing recorded yet — the engine has not run.');
    return;
  }
  const counts = entries.reduce((a, e) => ({ ...a, [e.outcome]: (a[e.outcome] ?? 0) + 1 }), {});
  console.log(`Jarvis maintenance ledger — ${entries.length} decision(s)`);
  console.log(`  ${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join('   ')}`);
  console.log('');
  for (const e of entries.slice().reverse()) {
    const label = OUTCOME_LABEL[e.outcome] ?? e.outcome;
    const what = e.modelId ? `${e.action} · ${e.modelId}` : (e.action ?? 'run');
    console.log(`  ${e.at.slice(0, 16).replace('T', ' ')}  ${label.padEnd(9)} ${what}`);
    if (e.reason) console.log(`      why: ${e.reason}`);
    if (e.detail) console.log(`      note: ${String(e.detail).slice(0, 200)}`);
    if (e.evidence) console.log(`      evidence: ${e.evidence}`);
  }
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

async function main() {
  const args = new Set(process.argv.slice(2));

  if (args.has('--history')) { await printHistory(args.has('--json')); return; }

  const apply = args.has('--apply');
  const ranAt = new Date().toISOString();

  let report;
  try {
    report = JSON.parse(await readFile(VERIFY_JSON, 'utf8'));
  } catch {
    await record({ action: 'run', outcome: 'blocked',
      detail: 'no verification report — run scripts/verify-catalogue.mjs first',
      reason: 'the engine acts only on observed findings, so it needs a fresh report' });
    console.log('BLOCKED: no verification report. Run the verifier first.');
    return;
  }

  const stale = (Date.now() - Date.parse(report.ranAt)) / 36e5;
  if (!Number.isFinite(stale) || stale > 48) {
    await record({ action: 'run', outcome: 'blocked',
      detail: `verification report is ${stale.toFixed(1)}h old`,
      reason: 'acting on a stale reading is how a fixed problem gets "fixed" again' });
    console.log(`BLOCKED: the verification report is ${stale.toFixed(1)}h old. Re-run the verifier.`);
    return;
  }

  const todo = candidates(report);
  if (todo.length === 0) {
    await record({ action: 'run', outcome: 'skipped',
      detail: 'no action was provable from this run',
      reason: `${report.totals?.DIFFERS ?? 0} DIFFERS finding(s), none in the action whitelist` });
    console.log('Nothing to do — no finding is both real and safely actionable.');
    return;
  }

  const dirty = dirtyPaths();
  console.log(`Jarvis maintenance — ${apply ? 'APPLY' : 'propose'}`);
  console.log(`  ${todo.length} actionable finding(s):`);
  for (const a of todo) console.log(`    ${a.action}  ${a.modelId}  ${a.from} -> ${a.to}`);

  for (const action of todo) {
    if (PROTECTED.some((p) => action.file === p || action.file.endsWith('/' + p))) {
      await record({ ...action, outcome: 'refused', detail: 'target is a protected provenance file' });
      console.log(`  refused  ${action.modelId}: protected file`);
      continue;
    }

    // The guard that matters most. Editing a file someone else is mid-way through is how
    // uncommitted work disappears, so the engine stops rather than interleaving.
    if (dirty.includes(action.file)) {
      await record({ ...action, outcome: 'blocked',
        detail: `${action.file} has uncommitted changes — refusing to edit a file that is mid-edit`,
        reason: `${action.reason} (not applied: commit or stash ${action.file} first)` });
      console.log(`  blocked  ${action.modelId}: ${action.file} is dirty — commit it first`);
      continue;
    }

    if (!apply) {
      await record({ ...action, outcome: 'skipped', detail: 'propose-only run; nothing was edited' });
      console.log(`  propose  ${action.modelId}: would set ${action.from} -> ${action.to}`);
      continue;
    }

    const before = await readFile(join(ROOT, action.file), 'utf8');
    const result = await applyAction(action, report);
    if (!result.ok) {
      await record({ ...action, outcome: result.outcome, detail: result.detail });
      console.log(`  ${result.outcome}  ${action.modelId}: ${result.detail}`);
      continue;
    }

    const verdict = verifySite();
    if (!verdict.ok) {
      // Revert, because a change that fails the project's own gate is not a change worth keeping.
      await writeFile(join(ROOT, action.file), before, 'utf8');
      await record({ ...action, outcome: 'verify-failed',
        detail: `${verdict.step} failed; the edit was reverted`, output: verdict.out.slice(-600) });
      console.log(`  REVERTED ${action.modelId}: ${verdict.step} failed`);
      continue;
    }

    await record({ ...action, outcome: 'applied',
      detail: `lint + test + build pass; left uncommitted for review`,
      verifiedAt: new Date().toISOString() });
    console.log(`  changed  ${action.modelId}: ${action.from} -> ${action.to} (verified)`);
  }

  if (!apply) {
    console.log('');
    console.log('Propose-only. Re-run with --apply to make these changes.');
  }
  console.log(`ledger: ${LEDGER}`);
}

main().catch(async (err) => {
  try { await record({ action: 'run', outcome: 'refused', detail: `crashed: ${err?.message || err}` }); } catch { /* ledger unwritable */ }
  console.error(`jarvis-maintain FAILED: ${err?.stack || err}`);
  process.exitCode = 1;
});
