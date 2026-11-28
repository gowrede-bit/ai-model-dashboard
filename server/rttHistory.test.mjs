import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import {
  createRttHistoryStore,
  RTT_READ_MAX_LIMIT,
  RTT_RETENTION_DAYS
} from './rttHistory.mjs';

/**
 * The gateway round-trip history.
 *
 * The rules that matter are the ones that would make the chart lie: a failed probe counted as a
 * reading, a reading rewritten by a later round, or a retried round doubling a point. Everything
 * else is ordering and retention.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

function freshStore(now = () => Date.parse('2026-11-28T12:00:00Z')) {
  const db = new DatabaseSync(':memory:');
  return { db, rtt: createRttHistoryStore(db, { now }) };
}

function probes(entries) {
  return Object.fromEntries(
    entries.map(([id, latencyMs, httpCode = 200, statusVerified = true]) => [
      id,
      { latencyMs, httpCode, statusVerified }
    ])
  );
}

describe('recording a round', () => {
  it('stores a completed round trip', () => {
    const { db, rtt } = freshStore();
    try {
      const written = rtt.record(probes([['openrouter', 412.4]]), Date.parse('2026-11-28T06:00:00Z'));
      expect(written).toBe(1);

      const history = rtt.read();
      expect(history.gateways.openrouter).toEqual([{ at: '2026-11-28T06:00:00.000Z', ms: 412 }]);
    } finally {
      db.close();
    }
  });

  it('does not store a probe that never completed a round trip', () => {
    // A timeout is the time taken to fail. Storing it would draw a fake low-latency point -
    // the exact bug the client's `applyProbe` documents.
    const { db, rtt } = freshStore();
    try {
      const written = rtt.record(
        {
          openai: { latencyMs: null, httpCode: null, statusVerified: false },
          anthropic: { latencyMs: 0, httpCode: null, statusVerified: false },
          groq: { latencyMs: Number.NaN, httpCode: null, statusVerified: false },
          deepseek: { latencyMs: 90, httpCode: 401, statusVerified: true }
        },
        Date.parse('2026-11-28T06:00:00Z')
      );

      expect(written).toBe(1);
      expect(Object.keys(rtt.read().gateways)).toEqual(['deepseek']);
    } finally {
      db.close();
    }
  });

  it('is idempotent, so a retried round cannot double a point', () => {
    const { db, rtt } = freshStore();
    try {
      const at = Date.parse('2026-11-28T06:00:00Z');
      expect(rtt.record(probes([['openai', 200]]), at)).toBe(1);
      expect(rtt.record(probes([['openai', 200]]), at)).toBe(0);
      expect(rtt.read().gateways.openai).toHaveLength(1);
    } finally {
      db.close();
    }
  });

  it('refuses to rewrite a reading', () => {
    const { db, rtt } = freshStore();
    try {
      rtt.record(probes([['openai', 200]]), Date.parse('2026-11-28T06:00:00Z'));
      expect(() =>
        db.exec("UPDATE gateway_rtt_samples SET latency_ms = 1 WHERE gateway_id = 'openai'")
      ).toThrow(/append-only/);
    } finally {
      db.close();
    }
  });
});

describe('reading the series', () => {
  it('returns oldest first, and keeps the newest N per gateway', () => {
    const { db, rtt } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      for (let i = 0; i < 5; i += 1) {
        rtt.record(probes([['openai', 100 + i], ['groq', 200 + i]]), base + i * 60_000);
      }

      const history = rtt.read({ limit: 2 });
      expect(history.gateways.openai.map((s) => s.ms)).toEqual([103, 104]);
      expect(history.gateways.groq.map((s) => s.ms)).toEqual([203, 204]);
      expect(history.sampleCount).toBe(4);
      expect(history.oldestAt).toBe('2026-11-28T00:03:00.000Z');
      expect(history.newestAt).toBe('2026-11-28T00:04:00.000Z');
    } finally {
      db.close();
    }
  });

  it('honours since, so a caller can ask for a window', () => {
    const { db, rtt } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      rtt.record(probes([['openai', 100]]), base);
      rtt.record(probes([['openai', 200]]), base + 60_000);

      const history = rtt.read({ sinceMs: base + 1 });
      expect(history.gateways.openai).toHaveLength(1);
      expect(history.gateways.openai[0].ms).toBe(200);
    } finally {
      db.close();
    }
  });

  it('clamps the limit instead of trusting the query string', () => {
    const { db, rtt } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      for (let i = 0; i < 3; i += 1) rtt.record(probes([['openai', 100 + i]]), base + i);

      expect(rtt.read({ limit: 0 }).gateways.openai).toHaveLength(1);
      expect(rtt.read({ limit: -5 }).gateways.openai).toHaveLength(1);
      expect(rtt.read({ limit: 10_000 }).gateways.openai).toHaveLength(3);
      expect(RTT_READ_MAX_LIMIT).toBe(500);
    } finally {
      db.close();
    }
  });

  it('is empty, not broken, when nothing has been recorded', () => {
    const { db, rtt } = freshStore();
    try {
      expect(rtt.read()).toEqual({
        gateways: {},
        sampleCount: 0,
        oldestAt: null,
        newestAt: null
      });
    } finally {
      db.close();
    }
  });
});

describe('seeding from the daily snapshots', () => {
  function withSnapshots(rows) {
    const db = new DatabaseSync(':memory:');
    db.exec(`
      CREATE TABLE provider_snapshots (
        provider_id TEXT NOT NULL,
        day         TEXT NOT NULL,
        status      TEXT NOT NULL,
        latency_ms  INTEGER,
        http_code   INTEGER,
        detail      TEXT,
        recorded_at TEXT NOT NULL,
        PRIMARY KEY (provider_id, day)
      );
    `);
    const insert = db.prepare(
      'INSERT INTO provider_snapshots (provider_id, day, status, latency_ms, http_code, recorded_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const row of rows) insert.run(...row);
    return db;
  }

  it('turns days the machine already measured into readings', () => {
    // The status page has been recording a latency per provider per day since before this table
    // existed. Starting every chart at zero would ignore measurements that really happened.
    const db = withSnapshots([
      ['openai', '2026-11-27', 'operational', 210, 200, '2026-11-27T06:00:00.000Z'],
      ['openai', '2026-11-28', 'operational', 190, 200, '2026-11-28T06:00:00.000Z'],
      ['groq', '2026-11-28', 'operational', 95, 200, '2026-11-28T06:00:00.000Z']
    ]);
    try {
      const rtt = createRttHistoryStore(db, { now: () => Date.parse('2026-11-28T12:00:00Z') });
      expect(rtt.seedFromSnapshots()).toBe(3);
      // A second boot must not duplicate them.
      expect(rtt.seedFromSnapshots()).toBe(0);

      const history = rtt.read();
      expect(history.gateways.openai.map((s) => s.ms)).toEqual([210, 190]);
      expect(history.gateways.groq.map((s) => s.ms)).toEqual([95]);
    } finally {
      db.close();
    }
  });

  it('ignores a snapshot with no latency, and one older than the retention window', () => {
    const db = withSnapshots([
      ['openai', '2026-11-28', 'unknown', null, null, '2026-11-28T06:00:00.000Z'],
      ['groq', '2026-10-01', 'operational', 95, 200, '2026-10-01T06:00:00.000Z']
    ]);
    try {
      const rtt = createRttHistoryStore(db, { now: () => Date.parse('2026-11-28T12:00:00Z') });
      expect(rtt.seedFromSnapshots()).toBe(0);
      expect(rtt.read().sampleCount).toBe(0);
    } finally {
      db.close();
    }
  });

  it('does not fail the boot when the snapshots table is missing', () => {
    const db = new DatabaseSync(':memory:');
    try {
      const messages = [];
      const rtt = createRttHistoryStore(db, {
        now: () => Date.parse('2026-11-28T12:00:00Z'),
        log: (message) => messages.push(message)
      });
      expect(rtt.seedFromSnapshots()).toBe(0);
      expect(messages.join(' ')).toContain('no status snapshots');
    } finally {
      db.close();
    }
  });
});

describe('retention', () => {
  it('ages out readings older than the window, and keeps the rest', () => {
    const { db, rtt } = freshStore();
    try {
      const now = Date.parse('2026-11-28T12:00:00Z');
      rtt.record(probes([['openai', 100]]), now - (RTT_RETENTION_DAYS + 1) * DAY_MS);
      rtt.record(probes([['openai', 200]]), now - 1 * DAY_MS);

      expect(rtt.prune()).toBe(1);
      expect(rtt.read().gateways.openai.map((s) => s.ms)).toEqual([200]);
    } finally {
      db.close();
    }
  });
});
