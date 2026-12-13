/**
 * Saved stacks, and the trial that lets a new account use the paid ones.
 *
 * A stack is a small document: a name, a visibility flag, and the models someone says they ship
 * on. It is stored as JSON in one column because the server never queries inside it — the report
 * is computed from the catalogue, and the stack is only ever read whole.
 *
 * ## Limits
 *
 * The limit is enforced at the boundary, in `createStack` and `updateStack`, so the API, the UI
 * and any future client inherit the same rule. A limit checked only in the browser is a limit
 * that the next client forgets.
 *
 * ## Public slugs
 *
 * A stack gets a slug when it is first published. Unpublishing hides the page but keeps the slug,
 * so republishing does not break a link somebody already pasted into a README.
 */
import { randomBytes } from 'node:crypto';

import { STACK_LIMITS, normalizeStack, normalizeStackModel } from '../../shared/stack.mjs';

const MAX_MODELS = 50;
const NAME_MAX = 80;

export class StackError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'StackError';
    this.code = code;
    this.status = status;
  }
}

export function createStackSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stacks (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      name        TEXT NOT NULL,
      is_public   INTEGER NOT NULL DEFAULT 0,
      public_slug TEXT UNIQUE,
      models      TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_stacks_user ON stacks(user_id);
    CREATE INDEX IF NOT EXISTS idx_stacks_public ON stacks(is_public, updated_at DESC);

    CREATE TABLE IF NOT EXISTS pro_trials (
      user_id    TEXT PRIMARY KEY,
      started_at TEXT NOT NULL,
      ends_at    TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
}

function slugBase(name) {
  return (
    String(name ?? '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'stack'
  );
}

function cleanName(name) {
  const value = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (value === '') throw new StackError('name_required', 'A stack needs a name.');
  if (value.length > NAME_MAX) {
    throw new StackError('name_too_long', `A stack name may be at most ${NAME_MAX} characters.`);
  }
  return value;
}

/**
 * Parse and validate a model list.
 *
 * Duplicates are folded rather than rejected: a person pasting a config that names the same model
 * twice means one model, and failing the request would be pedantry. The limit applies to the
 * deduplicated list.
 */
function cleanModels(models, limit) {
  if (!Array.isArray(models)) throw new StackError('models_required', 'A stack needs a model list.');
  const seen = new Set();
  const out = [];
  for (const raw of models) {
    const member = normalizeStackModel(raw);
    if (!member) continue;
    if (seen.has(member.id)) continue;
    seen.add(member.id);
    out.push(member);
  }
  if (out.length > limit) {
    throw new StackError(
      'stack_model_limit',
      `This plan allows ${limit} model${limit === 1 ? '' : 's'} per stack; the request names ${out.length}.`
    );
  }
  if (out.length > MAX_MODELS) {
    throw new StackError('stack_model_limit', `A stack may hold at most ${MAX_MODELS} models.`);
  }
  return out;
}

function parseModels(value) {
  try {
    const parsed = JSON.parse(value);
    return normalizeStack({ models: parsed }).models;
  } catch {
    return [];
  }
}

function toStack(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    isPublic: row.is_public === 1,
    publicSlug: row.public_slug ?? null,
    models: parseModels(row.models),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toPublicStack(row) {
  const stack = toStack(row);
  if (!stack) return null;
  return {
    id: stack.id,
    name: stack.name,
    isPublic: true,
    slug: stack.publicSlug,
    models: stack.models,
    updatedAt: stack.updatedAt
  };
}

export function createStackStore(db, { now = () => Date.now() } = {}) {
  createStackSchema(db);

  const iso = (ms = now()) => new Date(ms).toISOString();

  function listStacks(userId) {
    return db
      .prepare('SELECT * FROM stacks WHERE user_id = ? ORDER BY updated_at DESC, created_at DESC')
      .all(userId)
      .map(toStack);
  }

  function getStack(userId, id) {
    return toStack(db.prepare('SELECT * FROM stacks WHERE user_id = ? AND id = ?').get(userId, id));
  }

  function countStacks(userId) {
    return db.prepare('SELECT COUNT(*) AS n FROM stacks WHERE user_id = ?').get(userId).n;
  }

  function uniqueSlug(name, exceptId = null) {
    const base = slugBase(name);
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const slug = `${base}-${randomBytes(3).toString('hex')}`;
      const existing = db.prepare('SELECT id FROM stacks WHERE public_slug = ?').get(slug);
      if (!existing || existing.id === exceptId) return slug;
    }
    // A collision eight times in a row is not a birthday problem; it is a broken random source.
    throw new StackError('slug_unavailable', 'Could not allocate a public address. Try again.', 503);
  }

  function createStack(userId, { name, models, isPublic = false, limits = STACK_LIMITS.free } = {}) {
    if (countStacks(userId) >= limits.stacks) {
      throw new StackError(
        'stack_limit',
        `This plan allows ${limits.stacks} stack${limits.stacks === 1 ? '' : 's'}.`
      );
    }
    const id = `stk_${randomBytes(12).toString('base64url')}`;
    const at = iso();
    const clean = cleanModels(models, limits.models);
    const publicFlag = isPublic === true ? 1 : 0;
    const slug = publicFlag ? uniqueSlug(name) : null;
    db.prepare(
      `INSERT INTO stacks (id, user_id, name, is_public, public_slug, models, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, userId, cleanName(name), publicFlag, slug, JSON.stringify(clean), at, at);
    return getStack(userId, id);
  }

  function updateStack(userId, id, { name, models, isPublic, limits = STACK_LIMITS.free } = {}) {
    const existing = db.prepare('SELECT * FROM stacks WHERE user_id = ? AND id = ?').get(userId, id);
    if (!existing) throw new StackError('stack_not_found', 'That stack does not exist.', 404);

    const nextName = name === undefined ? existing.name : cleanName(name);
    // A trial that expires must not make an existing stack unsavable. The limit applies to
    // *adding* models; a stack that is already over the free ceiling can still be renamed, saved
    // and trimmed, but it cannot grow.
    const existingModels = parseModels(existing.models);
    const nextModels =
      models === undefined
        ? existingModels
        : cleanModels(models, Math.max(limits.models, existingModels.length));
    const nextPublic = isPublic === undefined ? existing.is_public === 1 : isPublic === true;
    let slug = existing.public_slug;
    if (nextPublic && !slug) slug = uniqueSlug(nextName, id);

    db.prepare(
      `UPDATE stacks SET name = ?, is_public = ?, public_slug = ?, models = ?, updated_at = ?
       WHERE user_id = ? AND id = ?`
    ).run(nextName, nextPublic ? 1 : 0, slug, JSON.stringify(nextModels), iso(), userId, id);
    return getStack(userId, id);
  }

  function deleteStack(userId, id) {
    return db.prepare('DELETE FROM stacks WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
  }

  function getPublicStack(slug) {
    if (typeof slug !== 'string' || !/^[a-z0-9-]{3,80}$/.test(slug)) return null;
    return toPublicStack(
      db.prepare('SELECT * FROM stacks WHERE public_slug = ? AND is_public = 1').get(slug)
    );
  }

  function listPublicStacks({ limit = 50 } = {}) {
    const cap = Math.max(1, Math.min(200, Number(limit) || 50));
    return db
      .prepare(
        'SELECT * FROM stacks WHERE is_public = 1 ORDER BY updated_at DESC LIMIT ?'
      )
      .all(cap)
      .map(toPublicStack);
  }

  // ── trial ────────────────────────────────────────────────────────────────

  function getTrial(userId) {
    const row = db.prepare('SELECT * FROM pro_trials WHERE user_id = ?').get(userId);
    if (!row) return null;
    return {
      startedAt: row.started_at,
      endsAt: row.ends_at,
      active: Date.parse(row.ends_at) > now()
    };
  }

  /**
   * Start the one trial this account will ever get.
   *
   * Returns the existing trial rather than extending it. "One per user" is the promise the plan
   * makes, and it has to be enforced here because the button is not the only caller.
   */
  function startTrial(userId, { days = 14 } = {}) {
    const existing = getTrial(userId);
    if (existing) return existing;
    const startedAt = iso();
    const endsAt = new Date(now() + Math.max(1, Math.min(60, days)) * 24 * 60 * 60 * 1000).toISOString();
    db.prepare('INSERT INTO pro_trials (user_id, started_at, ends_at) VALUES (?, ?, ?)').run(
      userId,
      startedAt,
      endsAt
    );
    return { startedAt, endsAt, active: true };
  }

  return {
    listStacks,
    getStack,
    countStacks,
    createStack,
    updateStack,
    deleteStack,
    getPublicStack,
    listPublicStacks,
    getTrial,
    startTrial
  };
}