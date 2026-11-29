import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import {
  createInferenceHistoryStore,
  INFERENCE_RETENTION_DAYS
} from './inferenceHistory.mjs';

/**
 * The inference-sample history.
 *
 * The rules that matter are the ones that would make a chart lie: a sample with no time-to-first
 * token, a sample rewritten by a later run, and a speed invented from a window that does not
 * exist.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

function freshStore(now = () => Date.parse('2026-11-28T12:00:00Z')) {
  const db = new DatabaseSync(':memory:');
  return { db, inference: createInferenceHistoryStore(db, { now }) };
}

const sample = (overrides = {}) => ({
  at: '2026-11-28T06:00:00.000Z',
  ttftMs: 870,
  totalMs: 1500,
  outputTokens: 64,
  tokensEstimated: false,
  tokensPerSec: 42,
  decodeWindowMs: 1500,
  costUsd: 0,
  modelId: 'groq-gpt-oss-120b',
  upstreamModelId: 'openai/gpt-oss-120b',
  ...overrides
});

describe('recording a measurement', () => {
  it('stores a completed generation', () => {
    const { db, inference } = freshStore();
    try {
      expect(inference.record(sample(), { providerId: 'groq' })).toBe(true);

      const history = inference.read();
      expect(history.sampleCount).toBe(1);
      expect(history.samples['groq-gpt-oss-120b'][0]).toMatchObject({
        ttftMs: 870,
        totalMs: 1500,
        outputTokens: 64,
        tokensPerSec: 42,
        source: 'server'
      });
    } finally {
      db.close();
    }
  });

  it('refuses a sample with no measured time-to-first-token', () => {
    // There is no reading without a first token. Recording one anyway would put a point on the
    // chart that no provider ever produced.
    const { db, inference } = freshStore();
    try {
      expect(inference.record(sample({ ttftMs: 0 }))).toBe(false);
      expect(inference.record(sample({ ttftMs: Number.NaN }))).toBe(false);
      expect(inference.record(null)).toBe(false);
      expect(inference.count()).toBe(0);
    } finally {
      db.close();
    }
  });

  it('keeps a null speed, because a narrow decode window is a real answer', () => {
    const { db, inference } = freshStore();
    try {
      inference.record(sample({ tokensPerSec: null, decodeWindowMs: 10 }));
      const stored = inference.read().samples['groq-gpt-oss-120b'][0];
      expect(stored.tokensPerSec).toBeNull();
      expect(stored.decodeWindowMs).toBe(10);
    } finally {
      db.close();
    }
  });

  it('is idempotent, so a repeated round cannot double a point', () => {
    const { db, inference } = freshStore();
    try {
      expect(inference.record(sample())).toBe(true);
      expect(inference.record(sample())).toBe(false);
      expect(inference.count()).toBe(1);
    } finally {
      db.close();
    }
  });

  it('refuses to rewrite a measurement', () => {
    const { db, inference } = freshStore();
    try {
      inference.record(sample());
      expect(() =>
        db.exec("UPDATE inference_samples SET ttft_ms = 1 WHERE model_id = 'groq-gpt-oss-120b'")
      ).toThrow(/append-only/);
    } finally {
      db.close();
    }
  });
});

describe('reading the series', () => {
  it('returns oldest first and keeps the newest N per model', () => {
    const { db, inference } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      for (let i = 0; i < 5; i += 1) {
        inference.record(
          sample({ at: new Date(base + i * 60_000).toISOString(), ttftMs: 100 + i })
        );
      }

      const history = inference.read({ limit: 2 });
      expect(history.samples['groq-gpt-oss-120b'].map((s) => s.ttftMs)).toEqual([103, 104]);
      expect(history.sampleCount).toBe(2);
    } finally {
      db.close();
    }
  });

  it('honours since, so a caller can ask for a window', () => {
    const { db, inference } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      inference.record(sample({ at: new Date(base).toISOString() }));
      inference.record(sample({ at: new Date(base + 60_000).toISOString() }));

      const history = inference.read({ sinceMs: base + 1 });
      expect(history.samples['groq-gpt-oss-120b']).toHaveLength(1);
    } finally {
      db.close();
    }
  });

  it('reports the newest sample per model for the headline figures', () => {
    const { db, inference } = freshStore();
    try {
      const base = Date.parse('2026-11-28T00:00:00Z');
      inference.record(sample({ at: new Date(base).toISOString(), ttftMs: 900 }));
      inference.record(sample({ at: new Date(base + 60_000).toISOString(), ttftMs: 700 }));

      const latest = inference.latest();
      expect(latest['groq-gpt-oss-120b'].ttftMs).toBe(700);
    } finally {
      db.close();
    }
  });
});

describe('retention', () => {
  it('ages out samples older than the window', () => {
    const { db, inference } = freshStore();
    try {
      const now = Date.parse('2026-11-28T12:00:00Z');
      inference.record(sample({ at: new Date(now - (INFERENCE_RETENTION_DAYS + 1) * DAY_MS).toISOString() }));
      inference.record(sample({ at: new Date(now - DAY_MS).toISOString() }));

      expect(inference.prune()).toBe(1);
      expect(inference.count()).toBe(1);
    } finally {
      db.close();
    }
  });
});

describe('the outcome of each target', () => {
  it('survives a restart, because the reason a card is empty is the useful part', () => {
    // Held in memory it would be lost on every deploy, and the page that publishes it would
    // go quiet exactly when the deployment was newest.
    const db = new DatabaseSync(':memory:');
    try {
      const first = createInferenceHistoryStore(db);
      first.recordOutcome('or-a:free', {
        status: 'refused',
        reason: 'HTTP 429: Rate limit exceeded: free-models-per-day',
        at: '2026-11-28T06:00:00.000Z'
      });

      // A second store over the same file is what a restart looks like.
      const second = createInferenceHistoryStore(db);
      const outcomes = second.outcomes();
      expect(Object.keys(outcomes)).toEqual(['or-a:free']);
      expect(outcomes['or-a:free'].status).toBe('refused');
      expect(outcomes['or-a:free'].reason).toContain('free-models-per-day');
    } finally {
      db.close();
    }
  });

  it('keeps the last outcome for a target, not a log of them', () => {
    const { db, inference } = freshStore();
    try {
      inference.recordOutcome('or-a:free', { status: 'refused', reason: 'first' });
      inference.recordOutcome('or-a:free', { status: 'measured', reason: 'second' });

      const outcomes = inference.outcomes();
      expect(Object.keys(outcomes)).toHaveLength(1);
      expect(outcomes['or-a:free'].status).toBe('measured');
      expect(outcomes['or-a:free'].reason).toBe('second');
    } finally {
      db.close();
    }
  });
});
