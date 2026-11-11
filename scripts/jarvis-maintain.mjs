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
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const VERIFY_JSON = join(ROOT, '.workbuddy-ai', 'verification', 'latest.json');
const MAINT_DIR = join(ROOT, '.workbuddy-ai', 'maintenance');
const LEDGER = join(MAINT_DIR, 'actions.jsonl');
const CATALOGUE = 'src/data/modelsData.ts';
const PROVIDERS_FILE = 'src/data/providersData.ts';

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
 * Append one decision to the ledger — unless it repeats the last one of its kind.
 *
 * Appended, never rewritten. A maintenance log that can be edited is not evidence of anything,
 * and the refusals matter as much as the changes: "I found a problem and did not act, because
 * your working tree was dirty" is the most useful line in here when something is wrong.
 *
 * A REPEAT IS NOT APPENDED. Running twice in a minute produced four identical rows for two
 * findings, and a daily job that is still blocked would add two more every day until the page
 * was nothing but noise. The situation has not changed, so a second identical row adds no
 * information — the first row's timestamp is the useful fact ("blocked since 2026-10-07").
 * If the outcome or the reason changes, a new row appears, which is exactly when it should.
 */
async function record(entry) {
  const stamped = { at: new Date().toISOString(), ...entry };
  try {
    const prior = await readLedger();
    const lastOfKind = [...prior].reverse().find(
      (e) => e.action === stamped.action && e.modelId === stamped.modelId
    );
    if (lastOfKind
        && lastOfKind.outcome === stamped.outcome
        && (lastOfKind.detail || '') === (stamped.detail || '')
        && (lastOfKind.reason || '') === (stamped.reason || '')) {
      return false;                                  // unchanged since last time — not news
    }
  } catch {
    // A ledger that cannot be read must not stop the decision from being written.
  }
  await mkdir(MAINT_DIR, { recursive: true });
  await appendFile(LEDGER, JSON.stringify(stamped) + '\n', 'utf8');
  return true;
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

/**
 * The HEAD and the TAIL of a failed command's output.
 *
 * The tail alone is useless for the failures that matter. A `vite build` error prints its
 * message FIRST and a stack trace after, so keeping only the last 1200 characters showed
 * nothing but stack frames and `errors: [Getter/Setter]` — the reason was invisible. A
 * verify failure you cannot read is a failure you cannot fix, and the ledger is the only
 * record of it that survives the revert.
 */
function headTail(text, head = 1000, tail = 400) {
  const t = (text || '').trim();
  if (t.length <= head + tail) return t;
  return `${t.slice(0, head)}\n…[${t.length - head - tail} chars omitted]…\n${t.slice(-tail)}`;
}

/** The project's own definition of "correct". A change that fails any of these is reverted. */
function verifySite() {
  for (const [label, args] of [['lint', ['run', 'lint']], ['test', ['test']], ['build', ['run', 'build']]]) {
    const r = run('npm', args);
    if (!r.ok) return { ok: false, step: label, out: headTail(r.out) };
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

/**
 * A `statusMessage` that asserts something this app cannot measure.
 *
 * PROVABLE BY RULE rather than by an observation, and that distinction is the point. The rule is
 * the project's own: nothing here measures uptime — `fallbackRouter.test.ts` asserts the rationale
 * never implies one — and `rateLimitLabel` renders a missing limit as "Not published" precisely
 * because "unlimited" is a claim the data does not support. A throughput figure sitting beside a
 * blank reading is the same error. So a `statusMessage` matching one of these patterns is wrong on
 * its face; no vendor page has to be read to establish that.
 *
 * Nothing is invented. The replacement is the canonical unobserved-state string that
 * `providerModelCatalog` and `apiProber` already write, so the engine substitutes the project's
 * own words rather than composing new ones — which is what keeps it clear of the failure mode the
 * old website keeper could not defend against.
 */
const UNMEASURABLE_CLAIM = [
  /\buptime\b/i,
  /\bSLA\b/i,
  /\bunlimited\b/i,
  /\btokens?\/sec\b/i,
  /\btok\/s\b/i,
  /~\s*\d+\s*(?:s|ms|sec|seconds)\b/i
];

const NOT_OBSERVED = 'Status not observed yet — awaiting a gateway probe or status feed';

function unmeasuredClaimActions(source) {
  const out = [];
  for (const hit of source.matchAll(ID_RE)) {
    const block = blockFor(source, hit[1]);
    const m = block?.text.match(/^ {4}statusMessage: '([^']*)',$/m);
    if (!m) continue;
    const value = m[1];
    if (value === NOT_OBSERVED) continue;
    if (!UNMEASURABLE_CLAIM.some((re) => re.test(value))) continue;
    out.push({
      action: 'strip-unmeasured-claim',
      modelId: hit[1],
      file: CATALOGUE,
      from: value,
      to: NOT_OBSERVED,
      evidence: 'project rule: nothing here measures uptime or throughput, and a missing limit is never "unlimited"',
      reason: 'statusMessage asserts something this app cannot measure',
      find: `    statusMessage: '${value}',`,
      replace: `    statusMessage: '${NOT_OBSERVED}',`
    });
  }
  return out;
}

function candidates(source, report) {
  return [
    ...unmeasuredClaimActions(source),
    ...contextWindowActions(report),
    ...expiryActions(report)
  ];
}

/**
 * Actions proved by RESEARCH rather than by the automated verifier.
 *
 * This is the layer that reaches the entries the verifier cannot: Groq publishes no keyless
 * registry, so its models had no confident match and were never compared to anything. A vendor
 * documentation page can settle what a registry cannot.
 *
 * Only two fields qualify, and the restriction is deliberate:
 *
 *   - `availability` — the vendor states the model is shut down. Provable, and the fix is a
 *     status change, which is reversible.
 *   - `contextWindow` — the vendor states a number. Provable, and the fix is a number.
 *
 * `freeTierType` is deliberately EXCLUDED even when contradicted. "Enterprise only" has no
 * unambiguous member of the FreeTierType union to map onto, so choosing one would be a judgement
 * call dressed as a fact — exactly what this engine exists to refuse. Those findings are reported
 * for a human and never auto-applied.
 */
async function researchActions(source) {
  let dossier;
  try {
    ({ RESEARCH_DOSSIER: dossier } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'catalogueResearch.ts')).href));
  } catch {
    return [];                       // no dossier yet — not an error
  }
  const out = [];
  for (const f of dossier?.findings ?? []) {
    if (f.verdict !== 'contradicted' || f.subject !== 'model') continue;
    const block = blockFor(source, f.id);
    if (!block) continue;            // the model is gone from the catalogue — nothing to correct
    const evidence = f.sources?.[0]?.url ?? 'research dossier';

    if (f.field === 'contextWindow') {
      const from = Number(f.catalogueValue);
      const to = Number(f.researchedValue);
      if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) continue;
      // The dossier records what the catalogue SAID on the day it was written. Once the
      // correction has landed, `catalogueValue` is history — so re-proposing it would refuse
      // every single day, forever, and bury the real findings in noise. The catalogue already
      // holding the researched value IS the resolved state, so that is what is checked.
      if (block.text.includes(`contextWindow: ${to},`)) continue;
      out.push({
        action: 'correct-context-window', modelId: f.id, file: CATALOGUE,
        from, to, evidence,
        reason: `research: ${to} (catalogue says ${from})`,
        find: `contextWindow: ${from},`, replace: `contextWindow: ${to},`
      });
    }

    if (f.field === 'availability') {
      if (/^ {4}status: 'deprecated',$/m.test(block.text)) continue;
      out.push({
        action: 'mark-unavailable', modelId: f.id, file: CATALOGUE,
        from: f.catalogueValue, to: f.researchedValue, evidence,
        reason: `research: ${f.researchedValue}`,
        statusMessage: f.researchedValue
      });
    }
  }
  return out;
}

/**
 * Contradicted findings the engine will not act on.
 *
 * `freeTierType` is the clearest case: "Enterprise only" has no unambiguous member of the
 * `FreeTierType` union, so choosing one would be a judgement call dressed as a fact — exactly what
 * this engine exists to refuse. A provider-level `freeTierSummary` is the same problem one level
 * up, and its replacement is prose. Both are reported on every run, never applied.
 */
const RESEARCH_ACTIONABLE = new Set(['contextWindow', 'availability']);

/** The catalogue's current text for the field a finding is about, or null when it cannot be read. */
function currentFieldText(finding, modelsSource, providersSource) {
  const source = finding.subject === 'provider' ? providersSource : modelsSource;
  const block = blockFor(source, finding.id);
  if (!block) return null;
  const text = block.text;
  if (finding.field === 'freeTierType') return text.match(/^ {4}freeTierType: '([^']*)',$/m)?.[1] ?? null;
  if (finding.field === 'freeTierSummary') return text.match(/^ {4}freeTierSummary: '([^']*)',$/m)?.[1] ?? null;
  if (finding.field === 'contextWindow') return text.match(/^ {4}contextWindow: (\d+),$/m)?.[1] ?? null;
  if (finding.field === 'availability') return text.match(/^ {4}status: '([^']*)',$/m)?.[1] ?? null;
  return null;
}

/**
 * Has a finding already been dealt with?
 *
 * A finding records `catalogueValue` as it stood on the day it was written. Once the catalogue has
 * been corrected — by the engine or by hand — that value is history, and a report that keeps
 * naming it as an outstanding problem is crying wolf. That is how a maintenance log stops being
 * read, and it is the failure mode this whole engine was built to avoid.
 *
 * Unreadable is treated as unresolved: "I could not check" must never be reported as "fine".
 */
function isResolved(finding, modelsSource, providersSource) {
  const current = currentFieldText(finding, modelsSource, providersSource);
  if (current === null || typeof finding.catalogueValue !== 'string') return false;
  return current.trim() !== finding.catalogueValue.trim();
}

async function needsReviewFindings(modelsSource, providersSource) {
  let dossier;
  try {
    ({ RESEARCH_DOSSIER: dossier } = await import(pathToFileURL(join(ROOT, 'src', 'data', 'catalogueResearch.ts')).href));
  } catch {
    return [];
  }
  return (dossier?.findings ?? []).filter(
    (f) => f.verdict === 'contradicted'
      && !RESEARCH_ACTIONABLE.has(f.field)
      && !isResolved(f, modelsSource, providersSource)
  );
}

function printReview(review) {
  console.log('');
  console.log(`  ${review.length} finding(s) need a human — the engine will not apply these:`);
  for (const f of review) {
    console.log(`    ${f.subject}:${f.id} · ${f.field}`);
    if (f.note) console.log(`      ${String(f.note).slice(0, 160)}`);
  }
}

// ---------------------------------------------------------------------------
// applying one action
// ---------------------------------------------------------------------------

async function applyAction(action) {
  const path = join(ROOT, action.file);
  const source = await readFile(path, 'utf8');
  const block = blockFor(source, action.modelId);
  if (!block) {
    return { ok: false, outcome: 'refused', detail: `no block for ${action.modelId} in ${action.file}` };
  }

  let next;
  if (action.action === 'correct-context-window' || action.action === 'strip-unmeasured-claim') {
    const occurrences = block.text.split(action.find).length - 1;
    // Exactly one, or refuse. A blind replace over a partial match would edit a different model's
    // block or a nested field, and the change would still pass lint and build.
    if (occurrences !== 1) {
      return { ok: false, outcome: 'refused',
        detail: `expected exactly one ${action.find} in the block, found ${occurrences}` };
    }
    next = source.slice(0, block.start) + block.text.replace(action.find, action.replace) + source.slice(block.end);
  } else if (action.action === 'mark-expired' || action.action === 'mark-unavailable') {
    const statusRe = /^ {4}status: '[^']*',$/m;
    if (!statusRe.test(block.text)) {
      return { ok: false, outcome: 'refused', detail: 'no status field in the block to change' };
    }
    if (/^ {4}status: 'deprecated',$/m.test(block.text)) {
      return { ok: false, outcome: 'skipped', detail: 'already marked deprecated' };
    }
    let replaced = block.text;
    // Carry the reason onto the card. A status change with no explanation is a mystery for the
    // next reader; the citation is what makes it checkable.
    if (action.statusMessage) {
      const text = String(action.statusMessage).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      const line = `    statusMessage: 'Retired — ${text}',`;
      const msgRe = /^ {4}statusMessage: '[^']*',$/m;
      replaced = msgRe.test(replaced)
        ? replaced.replace(msgRe, line)
        : replaced.replace(statusRe, `    status: 'deprecated',\n${line}`);
      // The status line was just rewritten as part of the insert above, so only replace it when
      // the message branch did not already do so.
      if (msgRe.test(block.text)) replaced = replaced.replace(statusRe, `    status: 'deprecated',`);
    } else {
      replaced = replaced.replace(statusRe, `    status: 'deprecated',`);
    }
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
  'needs-review': 'review',
  'verify-failed': 'reverted'
};

/**
 * ISO-8601 UTC (what is stored) -> the reader's local time, with the zone named.
 *
 * Printing the stored string directly shows a UTC clock reading as though it were local, which
 * at UTC+05:30 is a five-and-a-half hour lie: a run at 19:28 appeared as 13:58 and read as
 * "something ran while the machine was shut".
 */
function localStamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso ?? '').slice(0, 16);
  const pad = (n) => String(n).padStart(2, '0');
  // `resolvedOptions().timeZone` returns the IANA name ("Asia/Calcutta"), which is precise but
  // reads like a database key. The short name is what a person recognises ("IST").
  const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
    .formatToParts(d).find((p) => p.type === 'timeZoneName')?.value
    || Intl.DateTimeFormat().resolvedOptions().timeZone || 'local';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} `
       + `${pad(d.getHours())}:${pad(d.getMinutes())} ${zone}`;
}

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
    console.log(`  ${localStamp(e.at)}  ${label.padEnd(9)} ${what}`);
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

  const catalogueSource = await readFile(join(ROOT, CATALOGUE), 'utf8');
  const providersSource = await readFile(join(ROOT, PROVIDERS_FILE), 'utf8');
  const fromCatalogue = candidates(catalogueSource, report);
  const fromResearch = await researchActions(catalogueSource);
  // Deduplicate on (action, model): the source scan, the verifier and the dossier can each
  // describe the same problem, and applying it twice would be two edits for one fact.
  const seen = new Set();
  const todo = [];
  for (const a of [...fromCatalogue, ...fromResearch]) {
    const key = `${a.action}|${a.modelId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    todo.push(a);
  }

  // Reported on every run, including a run with nothing to apply. A daily job that stays silent
  // about the findings it cannot fix reads as "nothing wrong", which is the one answer that is
  // definitely false.
  const review = await needsReviewFindings(catalogueSource, providersSource);
  if (review.length > 0) {
    const what = review.map((f) => `${f.subject}:${f.id} · ${f.field}`).join(', ');
    await record({ action: 'needs-review', outcome: 'needs-review',
      detail: `${review.length} contradicted finding(s) the engine will not apply: ${what}`,
      reason: 'no unambiguous value to substitute — these need a human edit' });
  }

  if (todo.length === 0) {
    await record({ action: 'run', outcome: 'skipped',
      detail: 'no action was provable from this run',
      reason: `${report.totals?.DIFFERS ?? 0} DIFFERS finding(s), none in the action whitelist` });
    console.log('Nothing to do — no finding is both real and safely actionable.');
    if (review.length > 0) printReview(review);
    return;
  }

  const dirty = dirtyPaths();
  console.log(`Jarvis maintenance — ${apply ? 'APPLY' : 'propose'}`);
  console.log(`  ${todo.length} actionable finding(s)`
    + ` (${fromCatalogue.length} from the catalogue and verifier, ${fromResearch.length} from research):`);
  for (const a of todo) console.log(`    ${a.action}  ${a.modelId}  ${a.from} -> ${a.to}`);
  if (review.length > 0) printReview(review);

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
    const result = await applyAction(action);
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
        detail: `${verdict.step} failed; the edit was reverted`, output: verdict.out });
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
