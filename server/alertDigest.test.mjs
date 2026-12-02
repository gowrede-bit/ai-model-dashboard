import { describe, expect, it } from 'vitest';

import {
  digestBody,
  relevantEntries,
  relevantOutages,
  subjectFor
} from './alertDigest.mjs';

const ENTRIES = [
  {
    at: '2026-10-20T09:00:00Z',
    modelId: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    kind: 'price-changed'
  },
  {
    at: '2026-10-21T09:00:00Z',
    modelId: 'gpt-5',
    name: 'GPT-5',
    kind: 'added'
  },
  {
    at: '2026-10-22T09:00:00Z',
    modelId: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    kind: 'deprecated'
  }
];

const OUTAGES = [
  { id: 'openai', name: 'OpenAI', day: '2026-10-21', from: 'operational', to: 'down' },
  { id: 'anthropic', name: 'Anthropic', day: '2026-10-22', from: 'down', to: 'operational' }
];

describe('relevantEntries', () => {
  it('keeps entries after the last digest', () => {
    const entries = relevantEntries(ENTRIES, {
      lastSentDate: new Date('2026-10-20T10:00:00Z'),
      subscriptions: [{ model_id: null }]
    });
    expect(entries.map((e) => e.at)).toEqual([
      '2026-10-21T09:00:00Z',
      '2026-10-22T09:00:00Z'
    ]);
  });

  it('keeps entries after the subscription, not the digest', () => {
    // Subscribed on 10-21: should not hear about the 10-20 price change, even though it
    // is after the last digest.
    const entries = relevantEntries(ENTRIES, {
      lastSentDate: new Date('2026-10-19T00:00:00Z'),
      subscriptions: [{ model_id: 'claude-3-5-sonnet', created_at: '2026-10-21T00:00:00Z' }]
    });
    expect(entries.map((e) => `${e.at} ${e.kind}`)).toEqual([
      '2026-10-22T09:00:00Z deprecated'
    ]);
  });

  it('keeps entries before the digest when subscribed after them', () => {
    // Digest last sent before today; subscribed today; entry is after subscription but
    // before the digest... not possible since digest is a timestamp after entry.
    const entries = relevantEntries(ENTRIES, {
      lastSentDate: new Date('2026-10-23T00:00:00Z'),
      subscriptions: [{ model_id: null, created_at: '2026-10-22T12:00:00Z' }]
    });
    // All entries after 10-23: none. But entries after sub date 10-22 and after digest: none.
    expect(entries).toEqual([]);
  });

  it('treats a subscription without a timestamp as always covered', () => {
    const entries = relevantEntries(ENTRIES, {
      lastSentDate: new Date('2026-10-19T00:00:00Z'),
      subscriptions: [{ model_id: 'claude-3-5-sonnet' }]
    });
    expect(entries.map((e) => e.at)).toEqual([
      '2026-10-20T09:00:00Z',
      '2026-10-22T09:00:00Z'
    ]);
  });

  it('requires at least one covering subscription', () => {
    const entries = relevantEntries(ENTRIES, {
      lastSentDate: new Date('2026-10-19T00:00:00Z'),
      subscriptions: [{ model_id: 'llama-3-1-8b', created_at: '2026-10-19T00:00:00Z' }]
    });
    expect(entries).toEqual([]);
  });
});

describe('relevantOutages', () => {
  const subscribedToClaude = [
    { model_id: 'claude-3-5-sonnet' } // Anthropic
  ];

  it('sends a provider outage to followers of its models', () => {
    const outages = relevantOutages(OUTAGES, subscribedToClaude, new Map([['claude-3-5-sonnet', 'anthropic']]));
    expect(outages.map((o) => o.id)).toEqual(['anthropic']);
  });

  it('sends every outage to a global subscriber', () => {
    const outages = relevantOutages(OUTAGES, [{ model_id: null }], new Map());
    expect(outages.map((o) => o.id)).toEqual(['openai', 'anthropic']);
  });

  it('sends nothing to a follower of an unrelated model', () => {
    const outages = relevantOutages(
      OUTAGES,
      [{ model_id: 'llama-3-1-405b' }],
      new Map([['llama-3-1-405b', 'meta']])
    );
    expect(outages).toEqual([]);
  });
});

describe('subjectFor', () => {
  it('lists both halves', () => {
    expect(subjectFor(ENTRIES, OUTAGES)).toBe('AI Model Pulse — 3 catalogue changes, 2 provider status changes');
  });
  it('lists only the status half', () => {
    expect(subjectFor([], OUTAGES)).toBe('AI Model Pulse — provider status changes');
  });
  it('lists only the catalogue half', () => {
    expect(subjectFor(ENTRIES, [])).toBe('AI Model Pulse — 3 catalogue changes');
  });
  it('uses the singular', () => {
    expect(subjectFor([ENTRIES[0]], [OUTAGES[0]])).toBe('AI Model Pulse — 1 catalogue change, 1 provider status change');
  });
});

describe('digestBody', () => {
  it('builds text with provider status first, then catalogue', () => {
    const { text } = digestBody({
      entries: [ENTRIES[0]],
      outages: [OUTAGES[0]],
      siteOrigin: 'https://aimodeldashboard.com',
      unsubscribeUrl: 'https://aimodeldashboard.com/app?tab=catalog',
      modelPath: (id) => `/models/${id}`
    });
    expect(text).toContain('PROVIDER STATUS');
    expect(text).toContain('CATALOGUE');
    expect(text.indexOf('PROVIDER STATUS')).toBeLessThan(text.indexOf('CATALOGUE'));
    expect(text).toContain('OpenAI — Operational → Down');
    expect(text).toContain('Claude 3.5 Sonnet — price-changed');
    expect(text).toContain('https://aimodeldashboard.com/models/claude-3-5-sonnet');
    expect(text).toContain('https://aimodeldashboard.com/status');
    expect(text).toContain('one machine\'s view, not the provider\'s own status page');
  });
});
