/**
 * Saved playground runs.
 *
 * A run is the prompt, the models, and the measured outcome. The prompt is stored because the
 * owner may want to re-run it, but it is **never** part of a public link: a public run shows the
 * models, the numbers and the date, and says the prompt is withheld. That distinction is the whole
 * privacy design, so it is enforced here rather than in the page that happens to render it.
 */
import { randomBytes } from 'node:crypto';

export class RunError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'RunError';
    this.code = code;
    this.status = status;
  }
}

export function createRunSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS playground_runs (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      title       TEXT NOT NULL,
      prompt      TEXT NOT NULL,
      models      TEXT NOT NULL,
      results     TEXT NOT NULL,
      is_public   INTEGER NOT NULL DEFAULT 0,
      public_slug TEXT UNIQUE,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_runs_user ON playground_runs(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_runs_public ON playground_runs(is_public, created_at DESC);
  `);
}

function slugBase(title) {
  return (
    String(title ?? '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'run'
  );
}

function cleanTitle(value) {
  const title = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  if (title === '') throw new RunError('title_required', 'Give the run a title.');
  if (title.length > 100) throw new RunError('title_too_long', 'A run title may be at most 100 characters.');
  return title;
}

function cleanPrompt(value) {
  const prompt = typeof value === 'string' ? value : '';
  if (prompt.trim() === '') throw new RunError('prompt_required', 'A run needs the prompt that produced it.');
  if (prompt.length > 8000) throw new RunError('prompt_too_long', 'That prompt is too long to store.');
  return prompt;
}

function numberOrNull(value) {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) / 1000 : null;
}

/**
 * Only a completed or failed outcome is stored. A `running` tile is a transient UI state, and
 * storing it would make a frozen page look like a finished run.
 */
function cleanResults(value) {
  if (!Array.isArray(value)) throw new RunError('results_required', 'A run needs its measured results.');
  const out = [];
  for (const raw of value.slice(0, 8)) {
    if (!raw || typeof raw !== 'object') continue;
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    if (id === '') continue;
    const status = raw.status === 'completed' ? 'completed' : raw.status === 'failed' ? 'failed' : null;
    if (!status) continue;
    out.push({
      id,
      status,
      ttftMs: numberOrNull(raw.ttftMs),
      latencyMs: numberOrNull(raw.latencyMs),
      totalTimeMs: numberOrNull(raw.totalTimeMs),
      tokensPerSec: numberOrNull(raw.tokensPerSec),
      tokenCount: numberOrNull(raw.tokenCount),
      cost: numberOrNull(raw.cost),
      errorMessage: typeof raw.errorMessage === 'string' ? raw.errorMessage.slice(0, 400) : null
    });
  }
  if (out.length === 0) throw new RunError('results_required', 'No completed or failed result to save.');
  return out;
}

function toRun(row, { includePrompt = true } = {}) {
  if (!row) return null;
  const run = {
    id: row.id,
    title: row.title,
    models: JSON.parse(row.models),
    results: JSON.parse(row.results),
    isPublic: row.is_public === 1,
    publicSlug: row.public_slug ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
  if (includePrompt) run.prompt = row.prompt;
  return run;
}

export function createRunStore(db, { now = () => Date.now() } = {}) {
  createRunSchema(db);
  const iso = (ms = now()) => new Date(ms).toISOString();

  function uniqueSlug(title, exceptId = null) {
    const base = slugBase(title);
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const slug = `${base}-${randomBytes(3).toString('hex')}`;
      const existing = db.prepare('SELECT id FROM playground_runs WHERE public_slug = ?').get(slug);
      if (!existing || existing.id === exceptId) return slug;
    }
    throw new RunError('slug_unavailable', 'Could not allocate a public address. Try again.', 503);
  }

  function listRuns(userId, { limit = 50 } = {}) {
    return db
      .prepare('SELECT * FROM playground_runs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(userId, Math.max(1, Math.min(200, limit)))
      .map((row) => toRun(row, { includePrompt: false }));
  }

  function getRun(userId, id) {
    return toRun(db.prepare('SELECT * FROM playground_runs WHERE user_id = ? AND id = ?').get(userId, id));
  }

  function createRun(userId, { title, prompt, models, results, isPublic = false } = {}) {
    const id = `run_${randomBytes(12).toString('base64url')}`;
    const at = iso();
    const modelIds = Array.isArray(models)
      ? models.map((value) => (typeof value === 'string' ? value : value?.id)).filter(Boolean).slice(0, 8)
      : [];
    if (modelIds.length === 0) throw new RunError('models_required', 'A run needs at least one model.');
    const clean = cleanResults(results);
    const cleanTitleValue = cleanTitle(title);
    const publicFlag = isPublic === true ? 1 : 0;
    db.prepare(
      `INSERT INTO playground_runs
         (id, user_id, title, prompt, models, results, is_public, public_slug, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      userId,
      cleanTitleValue,
      cleanPrompt(prompt),
      JSON.stringify(modelIds),
      JSON.stringify(clean),
      publicFlag,
      publicFlag ? uniqueSlug(cleanTitleValue) : null,
      at,
      at
    );
    return getRun(userId, id);
  }

  function setPublic(userId, id, isPublic) {
    const existing = db.prepare('SELECT * FROM playground_runs WHERE user_id = ? AND id = ?').get(userId, id);
    if (!existing) throw new RunError('run_not_found', 'That run does not exist.', 404);
    const next = isPublic === true;
    let slug = existing.public_slug;
    if (next && !slug) slug = uniqueSlug(existing.title, id);
    db.prepare('UPDATE playground_runs SET is_public = ?, public_slug = ?, updated_at = ? WHERE id = ?').run(
      next ? 1 : 0,
      slug,
      iso(),
      id
    );
    return getRun(userId, id);
  }

  function deleteRun(userId, id) {
    return db.prepare('DELETE FROM playground_runs WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
  }

  function getPublicRun(slug) {
    if (typeof slug !== 'string' || !/^[a-z0-9-]{3,80}$/.test(slug)) return null;
    const row = db.prepare('SELECT * FROM playground_runs WHERE public_slug = ? AND is_public = 1').get(slug);
    if (!row) return null;
    const run = toRun(row, { includePrompt: false });
    return { ...run, promptWithheld: true };
  }

  return { listRuns, getRun, createRun, setPublic, deleteRun, getPublicRun };
}