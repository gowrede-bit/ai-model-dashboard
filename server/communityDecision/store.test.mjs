import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
  CommunityDecisionError,
  createCommunityDecisionStore
} from './store.mjs';

const NOW = new Date('2026-11-25T12:00:00.000Z');

function setup() {
  const db = new DatabaseSync(':memory:');
  const store = createCommunityDecisionStore({
    db,
    pepper: 'test-pepper-that-is-long-enough',
    now: () => NOW
  });
  const decision = store.createDecision({
    question: 'Which technical guide should AI Model Pulse publish next?',
    options: [
      { id: 'evals', label: 'Evaluation engineering' },
      { id: 'routing', label: 'Reliable model routing' }
    ],
    category: 'editorial',
    opensAt: NOW,
    closesAt: new Date(NOW.getTime() + 7 * 86400000)
  });
  return { db, store, decision };
}

describe('community decision store', () => {
  it('creates one active low-risk decision with public options', () => {
    const { store, decision } = setup();
    expect(decision.active).toBe(true);
    expect(decision.question).toContain('technical guide');
    expect(decision.options).toHaveLength(2);
    expect(store.currentDecision()).toMatchObject({ id: decision.id, totalVotes: 0 });
  });

  it('closes the previous decision when a newer one opens', () => {
    const { store, decision } = setup();
    const next = store.createDecision({
      question: 'Which format should the next guide use?',
      options: [
        { id: 'tutorial', label: 'Tutorial' },
        { id: 'reference', label: 'Reference sheet' }
      ],
      category: 'format'
    });
    expect(store.decisionById(decision.id).active).toBe(false);
    expect(store.currentDecision().id).toBe(next.id);
  });

  it('accepts one vote per voter and refuses a duplicate', () => {
    const { store, decision } = setup();
    const first = store.vote({
      decisionId: decision.id,
      optionId: 'evals',
      identity: 'user:one'
    });
    expect(first.totalVotes).toBe(1);
    expect(first.results.find((item) => item.optionId === 'evals').votes).toBe(1);
    expect(() => store.vote({
      decisionId: decision.id,
      optionId: 'routing',
      identity: 'user:one'
    })).toThrowError(CommunityDecisionError);
  });

  it('allows a different signed-in user to vote once', () => {
    const { store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:one' });
    const result = store.vote({
      decisionId: decision.id,
      optionId: 'routing',
      identity: 'user:two'
    });
    expect(result.totalVotes).toBe(2);
  });

  it('stores only a keyed voter digest, never the raw identity', () => {
    const { db, store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:secret@example' });
    const row = db.prepare('SELECT voter_key FROM growth_votes').get();
    expect(row.voter_key).not.toContain('secret@example');
    expect(row.voter_key).toMatch(/^[0-9a-f]{64}$/);
  });

  it('returns aggregate results without voter identities', () => {
    const { store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'anonymous:secret' });
    const publicView = store.currentDecision();
    expect(JSON.stringify(publicView)).not.toContain('secret');
    expect(publicView.results.every((item) => typeof item.votes === 'number')).toBe(true);
  });

  it('refuses an option outside the decision', () => {
    const { store, decision } = setup();
    expect(() => store.vote({
      decisionId: decision.id,
      optionId: 'invented',
      identity: 'user:one'
    })).toThrowError(/not part of this decision/);
  });

  it('refuses restricted decision categories', () => {
    const { store } = setup();
    expect(() => store.createDecision({
      question: 'Which price should we publish?',
      options: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' }
      ],
      category: 'pricing'
    })).toThrowError(/editorial topic/);
  });

  it('makes vote and event evidence append-only at the database level', () => {
    const { db, store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:one' });
    expect(() => db.prepare('UPDATE growth_votes SET option_id = ?').run('routing')).toThrow();
    expect(() => db.prepare('DELETE FROM growth_votes').run()).toThrow();
    expect(() => db.prepare('UPDATE growth_vote_events SET event_type = ?').run('changed')).toThrow();
    expect(() => db.prepare('DELETE FROM growth_vote_events').run()).toThrow();
  });

  it('records the winner and rationale when a decision closes', () => {
    const { store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:one' });
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:two' });
    const closed = store.closeDecision(decision.id, 'The topic answers the most common question.', NOW);
    expect(closed.active).toBe(false);
    expect(closed.winnerOptionId).toBe('evals');
    expect(closed.rationale).toContain('most common question');
  });

  it('records creation, vote and close events', () => {
    const { db, store, decision } = setup();
    store.vote({ decisionId: decision.id, optionId: 'evals', identity: 'user:one' });
    store.closeDecision(decision.id, 'done', NOW);
    const events = db.prepare(
      'SELECT event_type FROM growth_vote_events ORDER BY occurred_at, id'
    ).all().map((row) => row.event_type);
    expect(events).toEqual(expect.arrayContaining([
      'decision_created',
      'vote_recorded',
      'decision_closed'
    ]));
  });
});
