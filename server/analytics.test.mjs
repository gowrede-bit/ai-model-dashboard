import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { ANALYTICS_EVENTS, createAnalyticsStore } from './analytics.mjs';

describe('first-party analytics', () => {
  it('records only allowlisted events and strips identifiers that are not a tab id', () => {
    const db = new DatabaseSync(':memory:');
    const store = createAnalyticsStore(db);
    assert.equal(store.record({ name: 'tab_view', sessionId: 'abcdefgh1234', props: { tab: 'stack' } }), true);
    assert.equal(store.record({ name: 'made_up_event', sessionId: 'abcdefgh1234' }), false);
    const rows = db.prepare('SELECT name, session_id, props FROM analytics_events').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'tab_view');
    assert.equal(rows[0].session_id, 'abcdefgh1234');
    assert.deepEqual(JSON.parse(rows[0].props), { tab: 'stack' });
  });

  it('drops invalid session ids and non-primitive properties rather than storing them', () => {
    const db = new DatabaseSync(':memory:');
    const store = createAnalyticsStore(db);
    store.record({
      name: 'page_view',
      sessionId: 'not a session id!',
      props: { surface: 'landing', nested: { a: 1 }, count: 2, ok: true }
    });
    const row = db.prepare('SELECT session_id, props FROM analytics_events').get();
    assert.equal(row.session_id, null);
    assert.deepEqual(JSON.parse(row.props), { surface: 'landing', count: 2, ok: true });
  });

  it('has no event name that implies a person rather than a surface', () => {
    for (const name of ANALYTICS_EVENTS) {
      assert.doesNotMatch(name, /user|email|ip|person/i);
    }
  });
});