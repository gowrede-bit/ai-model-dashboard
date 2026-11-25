/**
 * Community decision store: one active question, one vote per voter, public
 * aggregates and append-only decision evidence.
 *
 * The votes and events tables are append-only at the database level. SQLite
 * triggers reject UPDATE and DELETE, so an accidental repair cannot quietly
 * erase a ballot or its audit record.
 */
import { createHmac, randomBytes } from 'node:crypto';

const ALLOWED_CATEGORIES = new Set(['editorial', 'format', 'low_risk_product']);
const MAX_OPTIONS = 8;
const MAX_DECISION_MS = 90 * 24 * 60 * 60 * 1000;

export class CommunityDecisionError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'CommunityDecisionError';
    this.code = code;
    this.status = status;
  }
}

function decisionId() {
  return `decision-${randomBytes(10).toString('base64url')}`;
}

function eventId() {
  return `event-${randomBytes(10).toString('base64url')}`;
}

function requireText(value, field, max = 500) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new CommunityDecisionError('invalid_decision', `${field} must be non-empty text.`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new CommunityDecisionError('invalid_decision', `${field} is too long.`);
  }
  return text;
}

function parseInstant(value, field) {
  const date = value instanceof Date ? value : new Date(String(value ?? ''));
  if (!Number.isFinite(date.getTime())) {
    throw new CommunityDecisionError('invalid_decision', `${field} is not a valid timestamp.`);
  }
  return date;
}

function normalizeOptions(raw) {
  if (!Array.isArray(raw) || raw.length < 2 || raw.length > MAX_OPTIONS) {
    throw new CommunityDecisionError(
      'invalid_decision',
      `A decision needs between 2 and ${MAX_OPTIONS} options.`
    );
  }
  const seen = new Set();
  return raw.map((option, index) => {
    const id = requireText(option?.id, `option ${index + 1} id`, 80);
    const label = requireText(option?.label, `option ${index + 1} label`, 240);
    if (seen.has(id)) {
      throw new CommunityDecisionError('invalid_decision', 'Decision option ids must be unique.');
    }
    seen.add(id);
    return { id, label };
  });
}

export function ensureCommunityDecisionSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS growth_decisions (
      id                TEXT PRIMARY KEY,
      question          TEXT NOT NULL,
      options_json      TEXT NOT NULL,
      category          TEXT NOT NULL,
      opens_at          TEXT NOT NULL,
      closes_at         TEXT NOT NULL,
      active            INTEGER NOT NULL DEFAULT 1,
      created_at        TEXT NOT NULL,
      closed_at         TEXT,
      winner_option_id  TEXT,
      rationale         TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_growth_one_active_decision
      ON growth_decisions (active) WHERE active = 1;

    CREATE TABLE IF NOT EXISTS growth_votes (
      decision_id  TEXT NOT NULL,
      voter_key    TEXT NOT NULL,
      option_id    TEXT NOT NULL,
      source       TEXT NOT NULL,
      created_at   TEXT NOT NULL,
      PRIMARY KEY (decision_id, voter_key),
      FOREIGN KEY (decision_id) REFERENCES growth_decisions(id)
    );
    CREATE INDEX IF NOT EXISTS idx_growth_votes_decision
      ON growth_votes (decision_id, option_id);

    CREATE TABLE IF NOT EXISTS growth_vote_events (
      id           TEXT PRIMARY KEY,
      decision_id  TEXT NOT NULL,
      event_type   TEXT NOT NULL,
      voter_key    TEXT,
      option_id    TEXT,
      occurred_at  TEXT NOT NULL,
      detail_json  TEXT NOT NULL DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS idx_growth_events_decision
      ON growth_vote_events (decision_id, occurred_at);

    CREATE TRIGGER IF NOT EXISTS growth_votes_no_update
      BEFORE UPDATE ON growth_votes
      BEGIN
        SELECT RAISE(ABORT, 'growth votes are append-only');
      END;
    CREATE TRIGGER IF NOT EXISTS growth_votes_no_delete
      BEFORE DELETE ON growth_votes
      BEGIN
        SELECT RAISE(ABORT, 'growth votes are append-only');
      END;
    CREATE TRIGGER IF NOT EXISTS growth_events_no_update
      BEFORE UPDATE ON growth_vote_events
      BEGIN
        SELECT RAISE(ABORT, 'growth vote events are append-only');
      END;
    CREATE TRIGGER IF NOT EXISTS growth_events_no_delete
      BEFORE DELETE ON growth_vote_events
      BEGIN
        SELECT RAISE(ABORT, 'growth vote events are append-only');
      END;
  `);
}

function hashVoter(pepper, identity) {
  return createHmac('sha256', pepper).update(identity).digest('hex');
}

export function createCommunityDecisionStore({ db, pepper, now = () => new Date() }) {
  ensureCommunityDecisionSchema(db);

  function appendEvent(decisionIdValue, eventType, fields = {}) {
    db.prepare(
      `INSERT INTO growth_vote_events
         (id, decision_id, event_type, voter_key, option_id, occurred_at, detail_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      eventId(),
      decisionIdValue,
      eventType,
      fields.voterKey ?? null,
      fields.optionId ?? null,
      (fields.at ?? now()).toISOString(),
      JSON.stringify(fields.detail ?? {})
    );
  }

  function rowToDecision(row, includeInternal = false) {
    if (!row) return null;
    const options = JSON.parse(row.options_json);
    const counts = db.prepare(
      `SELECT option_id, COUNT(*) AS count
         FROM growth_votes WHERE decision_id = ? GROUP BY option_id`
    ).all(row.id);
    const countByOption = new Map(counts.map((item) => [item.option_id, Number(item.count)]));
    const results = options.map((option) => ({
      optionId: option.id,
      label: option.label,
      votes: countByOption.get(option.id) ?? 0
    }));
    const totalVotes = results.reduce((sum, item) => sum + item.votes, 0);
    return {
      id: row.id,
      question: row.question,
      options,
      category: row.category,
      opensAt: row.opens_at,
      closesAt: row.closes_at,
      createdAt: row.created_at,
      closedAt: row.closed_at ?? null,
      winnerOptionId: row.winner_option_id ?? null,
      rationale: row.rationale ?? null,
      totalVotes,
      results,
      ...(includeInternal ? { active: Boolean(row.active) } : {})
    };
  }

  function createDecision(input = {}) {
    const question = requireText(input.question, 'question', 500);
    const options = normalizeOptions(input.options);
    const category = String(input.category ?? 'editorial').trim().toLowerCase();
    if (!ALLOWED_CATEGORIES.has(category)) {
      throw new CommunityDecisionError(
        'restricted_decision',
        'Decisions may choose an editorial topic, a format, or a low-risk product priority only.'
      );
    }
    const at = parseInstant(input.at ?? now(), 'at');
    const opensAt = parseInstant(input.opensAt ?? at, 'opensAt');
    const closesAt = parseInstant(input.closesAt ?? new Date(at.getTime() + 7 * 86400000), 'closesAt');
    if (closesAt <= opensAt) {
      throw new CommunityDecisionError('invalid_decision', 'closesAt must be after opensAt.');
    }
    if (closesAt.getTime() - opensAt.getTime() > MAX_DECISION_MS) {
      throw new CommunityDecisionError('invalid_decision', 'A decision may stay open for at most 90 days.');
    }
    const id = decisionId();

    db.exec('BEGIN IMMEDIATE');
    try {
      const current = db.prepare(
        'SELECT id FROM growth_decisions WHERE active = 1'
      ).get();
      if (current) {
        db.prepare(
          `UPDATE growth_decisions
              SET active = 0, closed_at = ?, rationale = ?
            WHERE id = ? AND active = 1`
        ).run(at.toISOString(), 'Superseded by a newer decision.', current.id);
        appendEvent(current.id, 'decision_closed', {
          at,
          detail: { reason: 'superseded' }
        });
      }
      db.prepare(
        `INSERT INTO growth_decisions
           (id, question, options_json, category, opens_at, closes_at, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
      ).run(
        id,
        question,
        JSON.stringify(options),
        category,
        opensAt.toISOString(),
        closesAt.toISOString(),
        at.toISOString()
      );
      appendEvent(id, 'decision_created', {
        at,
        detail: { category, options: options.map((option) => option.id) }
      });
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    return rowToDecision(db.prepare('SELECT * FROM growth_decisions WHERE id = ?').get(id), true);
  }

  function currentDecision(at = now()) {
    const row = db.prepare(
      `SELECT * FROM growth_decisions
        WHERE active = 1 AND opens_at <= ? AND closes_at > ?
        ORDER BY created_at DESC LIMIT 1`
    ).get(at.toISOString(), at.toISOString());
    return rowToDecision(row);
  }

  function decisionById(id) {
    return rowToDecision(
      db.prepare('SELECT * FROM growth_decisions WHERE id = ?').get(String(id ?? '')),
      true
    );
  }

  function listDecisions() {
    return db.prepare(
      'SELECT * FROM growth_decisions ORDER BY created_at DESC LIMIT 100'
    ).all().map((row) => rowToDecision(row, true));
  }

  function hasVoted(decisionIdValue, identity) {
    if (!identity) return false;
    const voterKey = hashVoter(pepper, identity);
    return Boolean(db.prepare(
      'SELECT 1 FROM growth_votes WHERE decision_id = ? AND voter_key = ?'
    ).get(decisionIdValue, voterKey));
  }

  function vote({ decisionId: requestedId, optionId, identity, source = 'anonymous', at = now() }) {
    if (!identity) {
      throw new CommunityDecisionError('identity_required', 'A voter identity is required.', 401);
    }
    const atDate = parseInstant(at, 'at');
    db.exec('BEGIN IMMEDIATE');
    try {
      // Read the open decision after taking the write lock. Another process
      // cannot close it between this check and the ballot insert.
      const row = db.prepare(
        `SELECT * FROM growth_decisions
          WHERE id = ? AND active = 1 AND opens_at <= ? AND closes_at > ?`
      ).get(String(requestedId ?? ''), atDate.toISOString(), atDate.toISOString());
      if (!row) {
        throw new CommunityDecisionError('decision_closed', 'This decision is not open for voting.', 409);
      }
      const options = JSON.parse(row.options_json);
      const option = options.find((item) => item.id === String(optionId ?? ''));
      if (!option) {
        throw new CommunityDecisionError('invalid_option', 'That option is not part of this decision.');
      }
      const voterKey = hashVoter(pepper, String(identity));
      db.prepare(
        `INSERT INTO growth_votes
           (decision_id, voter_key, option_id, source, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(row.id, voterKey, option.id, String(source), atDate.toISOString());
      appendEvent(row.id, 'vote_recorded', {
        voterKey,
        optionId: option.id,
        at: atDate,
        detail: { source: String(source) }
      });
      db.exec('COMMIT');
      return rowToDecision(db.prepare('SELECT * FROM growth_decisions WHERE id = ?').get(row.id));
    } catch (err) {
      db.exec('ROLLBACK');
      if (String(err?.message ?? '').includes('UNIQUE constraint failed')) {
        throw new CommunityDecisionError('already_voted', 'This decision already has your vote.', 409);
      }
      throw err;
    }
  }

  function closeDecision(id, rationale, at = now()) {
    const atDate = parseInstant(at, 'at');
    const reason = rationale ? requireText(rationale, 'rationale', 2000) : 'The voting window closed.';
    db.exec('BEGIN IMMEDIATE');
    try {
      // Read and tally after taking the write lock, so a concurrent final vote
      // cannot be omitted from the winner.
      const row = db.prepare('SELECT * FROM growth_decisions WHERE id = ?').get(String(id ?? ''));
      if (!row) {
        throw new CommunityDecisionError('decision_not_found', 'Decision not found.', 404);
      }
      const decision = rowToDecision(row);
      const winner = decision.results.reduce(
        (best, item) => (item.votes > (best?.votes ?? -1) ? item : best),
        null
      );
      db.prepare(
        `UPDATE growth_decisions
            SET active = 0, closed_at = ?, winner_option_id = ?, rationale = ?
          WHERE id = ? AND active = 1`
      ).run(atDate.toISOString(), winner?.optionId ?? null, reason, row.id);
      appendEvent(row.id, 'decision_closed', {
        at: atDate,
        detail: { reason, winnerOptionId: winner?.optionId ?? null }
      });
      db.exec('COMMIT');
      return rowToDecision(db.prepare('SELECT * FROM growth_decisions WHERE id = ?').get(row.id), true);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  return {
    createDecision,
    currentDecision,
    decisionById,
    listDecisions,
    hasVoted,
    vote,
    closeDecision,
    hashVoter
  };
}
