import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';

import { createSnapshotStore } from './cloud/statusSnapshots.mjs';
import { renderStatusPage } from './statusPage.mjs';
import { buildInstrumentationReport } from './instrumentationReport.mjs';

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
   * A status link is shared most often while something is broken, and a preview built from a
   * title alone is the weakest possible card. The image has to be absolute: Slack and X do not
   * resolve a root-relative path.
   */
  it('carries a complete social card with an absolute image', () => {
    const { db, snapshots } = store();
    try {
      const html = page(snapshots);
      expect(html).toContain('<meta property="og:image" content="https://modelpulse.ai/og-image.png" />');
      expect(html).toContain('<meta property="og:image:alt"');
      expect(html).toContain('<meta property="og:description"');
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
      expect(html).toContain('<meta name="twitter:image" content="https://modelpulse.ai/og-image.png" />');
      expect(html).toContain('<meta name="twitter:description"');
      expect(html).not.toContain('content="/og-image.png"');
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

/**
 * What this deployment can and cannot measure.
 *
 * The page's job is to report what was measured, and a reader who finds a card with no number
 * needs to be able to tell "nothing measured" from "the provider refused it". So the page
 * publishes the state of its own instruments, in the provider's own words.
 */
describe('the status page — what is measured here', () => {
  function withInstrumentation() {
    const { snapshots } = store();
    snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 200 });
    return renderStatusPage({
      snapshots,
      index: INDEX,
      origin: 'https://modelpulse.ai',
      instrumentation: buildInstrumentationReport({
        rtt: {
          gateways: { openrouter: [{ at: '2026-11-28T06:00:00.000Z', ms: 412 }] },
          oldestAt: '2026-10-29T21:58:14.293Z',
          newestAt: '2026-11-28T06:00:00.000Z'
        },
        inference: {
          samples: {
            'groq-gpt-oss-120b': [
              { at: '2026-11-28T06:30:00.000Z', ttftMs: 730, tokensPerSec: 608 }
            ]
          },
          oldestAt: '2026-11-28T06:00:00.000Z',
          newestAt: '2026-11-28T06:30:00.000Z'
        },
        outcomes: {
          'groq-gpt-oss-120b': { status: 'measured', reason: 'ttft 730ms, 608 t/s', at: '2026-11-28T06:30:00.000Z' },
          'or-baidu__ernie-5.5-flash-preview': {
            status: 'refused',
            reason: 'HTTP 429: Rate limit exceeded: free-models-per-day',
            at: '2026-11-28T06:00:00.000Z'
          }
        }
      })
    });
  }

  it('says what each instrument measures and how much it has', () => {
    const html = withInstrumentation();

    expect(html).toContain('What is measured here, and what is not');
    expect(html).toContain('Gateway round trip');
    expect(html).toContain('Time to first token & decode speed');
    expect(html).toContain('1 gateway');
    expect(html).toContain('1 model');
  });

  it('names the models that have a real measurement', () => {
    const html = withInstrumentation();

    expect(html).toContain('groq-gpt-oss-120b');
    expect(html).toContain('730ms to first token');
    expect(html).toContain('608 t/s');
  });

  it('gives the provider’s own words for every target without a number', () => {
    const html = withInstrumentation();

    expect(html).toContain('free-models-per-day');
    expect(html).toContain('refused');
    expect(html).toContain('or-baidu__ernie-5.5-flash-preview');
  });

  it('points at the endpoints a reader can call', () => {
    const html = withInstrumentation();

    expect(html).toContain('Check it yourself');
    expect(html).toContain('/api/telemetry/history');
    expect(html).toContain('/api/inference/history');
  });

  it('leaves the section out when there is nothing to report', () => {
    const { snapshots } = store();
    const html = renderStatusPage({ snapshots, index: INDEX, origin: 'https://modelpulse.ai' });

    expect(html).not.toContain('What is measured here, and what is not');
  });
});

/**
 * What a real call feels like.
 *
 * The bars are the provider's front door. This section is the wait a developer feels, from the
 * site's own real calls — and it has to name the models each figure covers, because a time to
 * first token belongs to a model.
 */
describe('the status page — what a real call feels like', () => {
  function withCalls() {
    const { snapshots } = store();
    snapshots.record({ providerId: 'openai', status: 'operational', latencyMs: 200 });
    return renderStatusPage({
      snapshots,
      index: INDEX,
      origin: 'https://modelpulse.ai',
      callLatency: {
        basis: 'real_calls',
        windowDays: 7,
        providers: [
          {
            providerId: 'openai',
            basis: 'real_calls',
            samples: 3,
            models: 1,
            medianTtftMs: 420,
            p95TtftMs: 700,
            medianTotalMs: 900,
            medianTokensPerSec: 48,
            costUsd: 0.0021,
            // The front door the call knocked at: the site's own first request, over the same
            // week. Both are first requests, so the difference is like for like.
            request: { basis: 'first_request', medianMs: 200, samples: 28, differenceMs: 220 },
            perModel: [
              { modelId: 'gpt-4o-mini', shortName: 'GPT-4o mini', samples: 3, medianTtftMs: 420, costUsd: 0.0021 }
            ]
          }
        ]
      }
    });
  }

  it('publishes the real-call figures with the models they cover and what they cost', () => {
    const html = withCalls();

    expect(html).toContain('What a real call feels like');
    expect(html).toContain('420ms');
    expect(html).toContain('GPT-4o mini');
    expect(html).toContain('$0.0021');
  });

  it('compares the call with the front door, live and like for like', () => {
    const html = withCalls();

    // The difference is computed, not quoted from a study: +220ms against a 200ms request.
    expect(html).toContain('+220ms');
    expect(html).toContain('against a 200ms request');
    // And the page says what kind of request it is comparing against.
    expect(html).toContain('first');
  });

  it('leaves the section out when the deployment has made no real calls', () => {
    const { snapshots } = store();
    const html = renderStatusPage({ snapshots, index: INDEX, origin: 'https://modelpulse.ai' });

    expect(html).not.toContain('What a real call feels like');
  });
});
