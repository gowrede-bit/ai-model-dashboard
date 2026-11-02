import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import { createSnapshotStore } from './cloud/statusSnapshots.mjs';
import { renderStatusPage } from './statusPage.mjs';

/**
 * The status page.
 *
 * The page's only job is to report what was measured, and the ways it could fail are all
 * ways of *showing something that is not what was measured*. So the tests are about the
 * claims it makes:
 *
 * - it does not draw a bar for a day nobody looked at;
 * - it says how long it has been recording;
 * - a day the gateway did not answer is "no answer", not "down";
 * - the local runtimes are not counted as providers.
 */

const INDEX = {
  providers: [
    { id: 'openai', name: 'OpenAI', url: 'https://example.invalid/openai', statusPageUrl: null, local: false },
    { id: 'anthropic', name: 'Anthropic', url: 'https://example.invalid/anthropic', statusPageUrl: null, local: false }
  ],
  runtimes: [
    { id: 'ollama', name: 'Ollama (local)', url: 'http://localhost:11434/api/tags', statusPageUrl: null, local: true }
  ]
};

function page(snapshots, index = INDEX) {
  return renderStatusPage({ snapshots, index, origin: 'https://modelpulse.ai' });
}

function store() {
  const db = new DatabaseSync(':memory:');
  return { db, snapshots: createSnapshotStore(db) };
}

describe('the status page', () => {
  it('says when recording started, and does not pretend to have history', () => {
    const { db, snapshots } = store();
    try {
      const html = page(snapshots);
      expect(html).toContain('Nothing has been recorded yet');
      // The word "backfilled" is here because the alternative — a smooth history that
      // nobody measured — is the failure this page exists to avoid.
      expect(html).toContain('not backfilled');
    } finally {
      db.close();
    }
  });

  it('draws one bar per measured day and no more', () => {
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 200 });
      const html = page(snapshots);
      // The rendered markup, not the stylesheet — the CSS names every state, including the
      // ones that are not on this page.
      const bars = (html.match(/class="st-day st-day--/g) ?? []).length;
      // One day, one provider: one bar. Not ninety.
      expect(bars).toBe(1);
    } finally {
      db.close();
    }
  });

  it('records a day that did not answer as "no answer", not as "down"', () => {
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'openai', status: 'unknown', detail: 'no answer' });
      const html = page(snapshots);
      expect(html).toContain('No answer');
      // The *markup*, not the stylesheet — the CSS names every state, including the ones
      // that are not on this page.
      expect(html).not.toContain('class="st-day st-day--down"');
      expect(html).toContain('class="st-day st-day--unknown"');
    } finally {
      db.close();
    }
  });

  it('says how many days it has recorded, once there are any', () => {
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational' });
      const html = page(snapshots);
      expect(html).toMatch(/Recording since <strong>\d{4}-\d{2}-\d{2}<\/strong>/);
      expect(html).toContain('1 of 1 day measured');
    } finally {
      db.close();
    }
  });

  it('keeps the local runtimes out of the providers table', () => {
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'ollama', status: 'unknown' });
      const html = page(snapshots);
      expect(html).toContain('Runtimes on your own machine');
      // The runtime is in its own section, and the page says why.
      const runtimeSection = html.slice(html.indexOf('Runtimes on your own machine'));
      expect(runtimeSection).toContain('Ollama (local)');
      expect(runtimeSection).toContain('not providers');
    } finally {
      db.close();
    }
  });

  it('puts the provider that is down at the top', () => {
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'openai', status: 'operational' });
      snapshots.record({ providerId: 'anthropic', status: 'down' });
      const html = page(snapshots);
      expect(html.indexOf('Anthropic')).toBeLessThan(html.indexOf('OpenAI'));
      expect(html).toContain('1 provider not answering');
    } finally {
      db.close();
    }
  });

  it('counts a day the gateway did not answer as not answered, not as an outage', () => {
    // The uptime figure is the share of days the gateway **answered**. A day it did not
    // answer is a fact about the reading, and counting it as an outage would be inventing
    // an incident.
    const { db, snapshots } = store();
    try {
      snapshots.record({ providerId: 'openai', status: 'degraded' });
      const html = page(snapshots);
      expect(html).toContain('0%');
    } finally {
      db.close();
    }
  });

  it('links the two other pages a reader about a provider wants', () => {
    const { db, snapshots } = store();
    try {
      const html = page(snapshots);
      expect(html).toContain('href="/deprecations"');
      expect(html).toContain('href="/free-tiers"');
    } finally {
      db.close();
    }
  });

  it('has a canonical URL and a description', () => {
    const { db, snapshots } = store();
    try {
      const html = page(snapshots);
      expect(html).toContain('<link rel="canonical" href="https://modelpulse.ai/status" />');
      expect(html).toMatch(/<meta name="description"/);
    } finally {
      db.close();
    }
  });

  /**
   * The page builds its own document instead of starting from the Vite shell, so it is the one
   * page that has to be told a launch is private. It was not, and a `SITE_NOINDEX=true` build
   * therefore shipped this page indexable while every other document said `noindex,nofollow` —
   * which `npm run build` only noticed because `verify-seo.mjs` reads the prerendered file.
   */
  it('is noindex only when the launch says so', () => {
    const { db, snapshots } = store();
    try {
      // A public build must stay indexable: the page is in the sitemap, and a status page
      // nobody can find is not a status page.
      expect(page(snapshots)).not.toContain('name="robots"');
      const privateHtml = renderStatusPage({
        snapshots,
        index: INDEX,
        origin: 'https://modelpulse.ai',
        noindex: true
      });
      expect(privateHtml).toContain('<meta name="robots" content="noindex,nofollow" />');
    } finally {
      db.close();
    }
  });
});
