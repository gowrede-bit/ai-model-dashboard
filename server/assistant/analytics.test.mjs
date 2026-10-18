import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  assistantStats,
  classifyTopic,
  countAsksToday,
  ensureAssistantTables,
  extractModelIds,
  hashIp,
  recordAsk,
  recordSearch
} from './analytics.mjs';

/**
 * The analytics half: what gets counted, and what a question is counted *as*.
 *
 * `classifyTopic` and `extractModelIds` are deterministic on purpose — a keyword match and an
 * id match, not a second model call — so these tests assert exactly which phrase lands in which
 * bucket. A relabelled topic would make the trend line lie, and the line is the whole point.
 */

let dir;
let db;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'mp-assistant-analytics-'));
  db = new DatabaseSync(join(dir, 'test.db'));
  ensureAssistantTables(db);
});

afterAll(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('classifyTopic', () => {
  it('maps a question to the most specific topic it mentions', () => {
    expect(classifyTopic('Why is Claude down?')).toBe('status & incidents');
    expect(classifyTopic('what is the cheapest model per million tokens')).toBe('pricing & cost');
    expect(classifyTopic('any free tier without a credit card?')).toBe('free tier');
    expect(classifyTopic('which model has the longest context window')).toBe('context window');
    expect(classifyTopic('what is the tokens per second here')).toBe('speed & latency');
    expect(classifyTopic('what should I use for python refactoring')).toBe('coding');
    expect(classifyTopic('compare claude vs gpt')).toBe('comparison');
    expect(classifyTopic('hello there')).toBe('general');
  });

  it('prefers the specific over the generic when a question mentions both', () => {
    // "compare free coding models with the biggest context" — free tier, context and comparison
    // all match; the first rule in the declared order wins, deterministically.
    expect(classifyTopic('compare free coding models by context window')).toBe('free tier');
  });
});

describe('extractModelIds', () => {
  const digest = {
    entries: [
      { id: 'qwen-2.5-coder-32b', shortName: 'Qwen 2.5 Coder' },
      { id: 'claude-opus-4-5', shortName: 'Claude Opus 4.5' },
      { id: 'llama-3.3-70b', shortName: 'Llama 3.3 70B' }
    ]
  };

  it('finds models named in the text, by id or short name', () => {
    const ids = extractModelIds('I asked about claude-opus-4-5 and Qwen 2.5 Coder.', digest);
    expect(ids).toContain('claude-opus-4-5');
    expect(ids).toContain('qwen-2.5-coder-32b');
  });

  it('never reports a model the catalogue does not contain', () => {
    expect(extractModelIds('gpt-9-ultra is great', digest)).toEqual([]);
  });

  it('caps the list at five models', () => {
    const many = {
      entries: Array.from({ length: 12 }, (_, index) => ({
        id: `model-number-${index}`,
        shortName: `Model Number ${index}`
      }))
    };
    expect(extractModelIds(many.entries.map((entry) => entry.id).join(' '), many)).toHaveLength(5);
  });
});

describe('hashIp', () => {
  it('is salted, so the same address differs across peppers', () => {
    expect(hashIp('203.0.113.7', 'pepper-a')).not.toBe(hashIp('203.0.113.7', 'pepper-b'));
  });

  it('is stable for the same address and pepper', () => {
    expect(hashIp('203.0.113.7', 'pepper-a')).toBe(hashIp('203.0.113.7', 'pepper-a'));
  });

  it('never contains the address itself', () => {
    expect(hashIp('203.0.113.7', 'pepper-a')).not.toContain('203');
  });
});

describe('the log and the aggregates', () => {
  it('records asks and searches, and counts today', () => {
    expect(countAsksToday(db)).toBe(0);

    recordAsk({
      db,
      question: 'why is claude down?',
      answer: 'It is not.',
      topic: classifyTopic('why is claude down?'),
      models: ['claude-opus-4-5'],
      actions: [{ type: 'show_model', modelId: 'claude-opus-4-5' }],
      sources: 2,
      tools: ['search_catalogue'],
      ipHash: hashIp('203.0.113.7', 'pepper')
    });
    recordAsk({
      db,
      question: 'cheapest 128k model?',
      answer: 'Llama.',
      topic: classifyTopic('cheapest 128k model?'),
      models: ['llama-3.3-70b'],
      actions: [],
      sources: 0,
      tools: ['search_catalogue'],
      ipHash: hashIp('203.0.113.8', 'pepper')
    });
    recordSearch({ db, query: 'qwen', ipHash: hashIp('203.0.113.7', 'pepper') });

    expect(countAsksToday(db)).toBe(2);

    const stats = assistantStats(db);
    expect(stats.totals).toEqual({ asks: 2, searches: 1 });
    expect(stats.topTopics.map((topic) => topic.topic)).toContain('status & incidents');
    expect(stats.topTopics.find((topic) => topic.topic === 'pricing & cost')?.count).toBe(1);
    expect(stats.topModels).toEqual([
      { modelId: 'claude-opus-4-5', count: 1 },
      { modelId: 'llama-3.3-70b', count: 1 }
    ]);

    // The daily series carries today's counts.
    const today = stats.daily.at(-1);
    expect(today.asks).toBe(2);
    expect(today.searches).toBe(1);
  });

  it('aggregates only — no question or answer text leaves the database through here', () => {
    const stats = assistantStats(db);
    const serialized = JSON.stringify(stats);
    expect(serialized).not.toContain('why is claude down');
    expect(serialized).not.toContain('203.0.113');
  });
});
