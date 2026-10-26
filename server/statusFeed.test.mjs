import { describe, expect, it } from 'vitest';

import { renderStatusFeed, stateChanges } from './statusFeed.mjs';

/**
 * The status feed.
 *
 * The feed's whole value is that an item means something happened. A feed that publishes a
 * "no answer → operational" item every time a machine wakes up trains its subscribers to
 * ignore it, which is the one failure mode a status feed cannot survive.
 */
const INDEX = {
  providers: [
    { id: 'openai', name: 'OpenAI' },
    { id: 'anthropic', name: 'Anthropic' }
  ],
  runtimes: [{ id: 'ollama', name: 'Ollama' }]
};

function history(map) {
  return new Map(
    Object.entries(map).map(([id, days]) => [
      id,
      days.map(([day, status, latencyMs = null]) => ({ day, status, latencyMs, detail: null }))
    ])
  );
}

describe('stateChanges', () => {
  it('publishes a transition and not a run of identical days', () => {
    const changes = stateChanges(
      history({
        openai: [
          ['2026-10-20', 'operational'],
          ['2026-10-21', 'operational'],
          ['2026-10-22', 'down']
        ]
      }),
      INDEX
    );
    expect(changes).toHaveLength(1);
    expect(changes[0].from).toBe('operational');
    expect(changes[0].to).toBe('down');
    expect(changes[0].day).toBe('2026-10-22');
  });

  it('does not publish a move from or into "unknown"', () => {
    const changes = stateChanges(
      history({
        openai: [
          ['2026-10-21', 'unknown'],
          ['2026-10-22', 'operational'],
          ['2026-10-23', 'unknown']
        ]
      }),
      INDEX
    );
    expect(changes).toEqual([]);
  });

  it('treats two recorded days as adjacent even when a day is missing between them', () => {
    const changes = stateChanges(
      history({
        openai: [
          ['2026-10-20', 'operational'],
          ['2026-10-23', 'degraded']
        ]
      }),
      INDEX
    );
    expect(changes).toHaveLength(1);
    expect(changes[0].day).toBe('2026-10-23');
  });

  it('uses the index name, and falls back to the id', () => {
    const changes = stateChanges(
      history({
        openai: [['2026-10-21', 'operational'], ['2026-10-22', 'down']],
        mystery: [['2026-10-21', 'operational'], ['2026-10-22', 'down']]
      }),
      INDEX
    );
    const names = changes.map((change) => change.name).sort();
    expect(names).toEqual(['OpenAI', 'mystery']);
  });

  it('reports the worst state of a day, not its last reading', () => {
    // A provider that was down at 09:00 and healthy again at 18:00 records an operational
    // day by its last reading. The outage is still an outage, and the feed has to say so.
    const changes = stateChanges(
      new Map([
        [
          'openai',
          [
            {
              day: '2026-10-21',
              status: 'operational',
              worstStatus: 'operational',
              latencyMs: 100,
              detail: null
            },
            {
              day: '2026-10-22',
              status: 'operational',
              worstStatus: 'down',
              latencyMs: 90,
              detail: '502'
            }
          ]
        ]
      ]),
      INDEX
    );
    expect(changes).toHaveLength(1);
    expect(changes[0].to).toBe('down');
  });

  it('keeps only the days after the one it was given', () => {
    const map = history({
      openai: [
        ['2026-10-20', 'operational'],
        ['2026-10-21', 'down'],
        ['2026-10-22', 'operational'],
        ['2026-10-23', 'down']
      ]
    });
    // "Days after 10-21" is 10-22 and 10-23, newest first.
    expect(stateChanges(map, INDEX, { sinceDay: '2026-10-21' }).map((c) => c.day)).toEqual([
      '2026-10-23',
      '2026-10-22'
    ]);
  });

  it('puts the newest reading first', () => {
    const changes = stateChanges(
      history({
        openai: [
          ['2026-10-20', 'operational'],
          ['2026-10-21', 'down'],
          ['2026-10-22', 'operational']
        ]
      }),
      INDEX
    );
    expect(changes.map((change) => change.day)).toEqual(['2026-10-22', '2026-10-21']);
  });
});

describe('renderStatusFeed', () => {
  const snapshots = {
    history: () =>
      history({
        openai: [
          ['2026-10-21', 'operational'],
          ['2026-10-22', 'down', 1200]
        ]
      }),
    recordingSince: () => '2026-10-21'
  };

  it('renders an RSS document with the origin in its links', () => {
    const xml = renderStatusFeed({
      snapshots,
      index: INDEX,
      origin: 'https://example.test/'
    });
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<link>https://example.test/status</link>');
    expect(xml).toContain('href="https://example.test/status/rss.xml"');
    // The trailing slash must not double up.
    expect(xml).not.toContain('example.test//status');
  });

  it('publishes one item with the reading and the vantage point', () => {
    const xml = renderStatusFeed({ snapshots, index: INDEX, origin: 'https://example.test' });
    expect(xml.match(/<item>/g)).toHaveLength(1);
    expect(xml).toContain('<title>OpenAI: Operational → Down</title>');
    expect(xml).toContain('answered with a server error');
    expect(xml).toContain('one machine');
  });

  it('says why it is empty rather than looking broken', () => {
    const xml = renderStatusFeed({
      snapshots: { history: () => new Map(), recordingSince: () => '2026-10-22' },
      index: INDEX,
      origin: 'https://example.test'
    });
    expect(xml.match(/<item>/g)).toHaveLength(1);
    expect(xml).toContain('Recording started');
    expect(xml).toContain('2026-10-22');
  });

  it('escapes a provider name that contains markup', () => {
    const xml = renderStatusFeed({
      snapshots,
      index: { providers: [{ id: 'openai', name: 'Open<AI> & Co' }], runtimes: [] },
      origin: 'https://example.test'
    });
    expect(xml).toContain('Open&lt;AI&gt; &amp; Co');
    expect(xml).not.toContain('<title>Open<AI>');
  });
});
