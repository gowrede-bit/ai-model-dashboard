import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import { createSnapshotStore, SNAPSHOT_STATES, worseState } from './statusSnapshots.mjs';

/**
 * The provider status history.
 *
 * The store is small and the rules are few, so the tests are mostly about the two things
 * that would quietly make the page lie: a day being recorded twice, and a state being
 * softened into something more comfortable than what was measured.
 */
function freshStore() {
  const db = new DatabaseSync(':memory:');
  return { db, snapshots: createSnapshotStore(db) };
}

describe('the two latencies of a day', () => {
  it('keeps the first request and the repeat beside each other', () => {
    // The first request pays for DNS, TCP and TLS; the repeat goes over the connection it opened.
    // Publishing only the first made every provider look far slower than it is to a reader whose
    // own application keeps its connections open.
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({
        providerId: 'openai',
        status: 'operational',
        latencyMs: 480,
        warmLatencyMs: 198
      });

      const day = snapshots.history().get('openai')[0];
      expect(day.latencyMs).toBe(480);
      expect(day.warmLatencyMs).toBe(198);
      expect(day.worstWarmLatencyMs).toBe(198);
    } finally {
      db.close();
    }
  });

  it('keeps the repeat of the worst moment, not only the latest one', () => {
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({
        providerId: 'openai',
        status: 'down',
        latencyMs: 2500,
        warmLatencyMs: 900,
        detail: '502'
      });
      snapshots.record({
        providerId: 'openai',
        status: 'operational',
        latencyMs: 500,
        warmLatencyMs: 200
      });

      const day = snapshots.history().get('openai')[0];
      expect(day.worstStatus).toBe('down');
      expect(day.worstLatencyMs).toBe(2500);
      expect(day.worstWarmLatencyMs).toBe(900);
    } finally {
      db.close();
    }
  });

  it('records a day with no repeat as having no repeat', () => {
    // The days recorded before the collector took the repeat stay as they are. A missing repeat
    // is not a zero, and it is not guessed at.
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 480 });

      const day = snapshots.history().get('openai')[0];
      expect(day.warmLatencyMs).toBeNull();
    } finally {
      db.close();
    }
  });
});

describe('the worst state of a day', () => {
  it('ranks a state, with "no answer" below "operational"', () => {
    // "No answer" is the absence of a reading, not a state a provider is in. One timed-out
    // probe out of eight must not make the day look worse than a healthy one.
    expect(worseState('operational', 'unknown')).toBe('operational');
    expect(worseState('unknown', 'operational')).toBe('operational');
    expect(worseState('operational', 'degraded')).toBe('degraded');
    expect(worseState('degraded', 'down')).toBe('down');
    expect(worseState('down', 'degraded')).toBe('down');
  });

  it('keeps a morning outage after the provider recovers', () => {
    // The bug this column exists for. A provider that was down at 09:00 and healthy at
    // 18:00 used to record an operational day, and the outage vanished from the bar, the
    // feed and every alert built on them.
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'down', latencyMs: 90, detail: '502' });
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 210, detail: '200' });

      const day = snapshots.history().get('openai')[0];
      // The latest reading is still the latest reading.
      expect(day.status).toBe('operational');
      // And the day's worst state is still on the record.
      expect(day.worstStatus).toBe('down');
      expect(day.worstDetail).toBe('502');
      expect(day.worstLatencyMs).toBe(90);
    } finally {
      db.close();
    }
  });

  it('does not let a later "no answer" downgrade a healthy day', () => {
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 210 });
      snapshots.record({ providerId: 'openai', status: 'unknown', latencyMs: null, detail: 'timeout' });

      const day = snapshots.history().get('openai')[0];
      expect(day.status).toBe('unknown');
      expect(day.worstStatus).toBe('operational');
    } finally {
      db.close();
    }
  });
});

describe('the snapshot store', () => {
  it('records a provider and reads it back', () => {
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({
        providerId: 'openai',
        status: 'operational',
        latencyMs: 240,
        httpCode: 200
      });
      const latest = snapshots.latest();
      expect(latest.get('openai').status).toBe('operational');
      expect(latest.get('openai').latency_ms).toBe(240);
    } finally {
      db.close();
    }
  });

  it('replaces the day rather than adding to it', () => {
    // A day measured eight times is still one bar. Without this the history would grow
    // eight rows for a day, and the bar for that day would be eight times wider than the
    // ones around it.
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'degraded', latencyMs: 900 });
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 210 });
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 230 });

      const days = snapshots.history().get('openai');
      expect(days).toHaveLength(1);
      expect(days[0].status).toBe('operational');
      expect(days[0].latencyMs).toBe(230);
    } finally {
      db.close();
    }
  });

  it('keeps the days in order', () => {
    const { db, snapshots } = freshStore();
    try {
      // Written out of order on purpose: the row order must not depend on the order the
      // rows arrived in.
      snapshots.record({ providerId: 'openai', status: 'operational' });
      const days = snapshots.history().get('openai');
      expect(days.map((day) => day.day)).toEqual([snapshots.today()]);
    } finally {
      db.close();
    }
  });

  it('returns exactly the requested number of UTC dates', () => {
    // The query includes its start date, so a 90-day window must start 89 days ago. Starting
    // 90 days ago returned 91 bars: one more than the page's caption and the API promise.
    const db = new DatabaseSync(':memory:');
    const nowMs = Date.parse('2026-12-13T12:00:00Z');
    const snapshots = createSnapshotStore(db, { now: () => nowMs });
    try {
      const insert = db.prepare(
        `INSERT INTO provider_snapshots (provider_id, day, status, recorded_at)
         VALUES (?, ?, 'operational', ?)`
      );
      for (let offset = 0; offset < 92; offset += 1) {
        const day = new Date(nowMs - offset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        insert.run('openai', day, new Date(nowMs).toISOString());
      }

      const days = snapshots.history({ days: 90 }).get('openai');
      expect(days).toHaveLength(90);
      expect(days[0].day).toBe('2026-09-15');
      expect(days[days.length - 1].day).toBe('2026-12-13');
    } finally {
      db.close();
    }
  });

  it('does not soften a state it was given', () => {
    // A state outside the vocabulary becomes `unknown`, which says "we did not know".
    // It does not become `operational`, which would be a lie.
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'probably-fine' });
      expect(snapshots.latest().get('openai').status).toBe('unknown');
    } finally {
      db.close();
    }
  });

  it('offers exactly four states', () => {
    // `unknown` is in the list because "we did not hear back" is a real state, and it is
    // different from every other one of them.
    expect([...SNAPSHOT_STATES].sort()).toEqual(['degraded', 'down', 'operational', 'unknown']);
  });

  it('says when recording started, and says nothing when it has not', () => {
    const { db, snapshots } = freshStore();
    try {
      expect(snapshots.recordingSince()).toBeNull();
      snapshots.record({ providerId: 'openai', status: 'operational' });
      expect(snapshots.recordingSince()).toBe(snapshots.today());
    } finally {
      db.close();
    }
  });

  it('keeps the providers apart', () => {
    const { db, snapshots } = freshStore();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational' });
      snapshots.record({ providerId: 'anthropic', status: 'down' });
      expect(snapshots.history().get('openai')[0].status).toBe('operational');
      expect(snapshots.history().get('anthropic')[0].status).toBe('down');
    } finally {
      db.close();
    }
  });
});
