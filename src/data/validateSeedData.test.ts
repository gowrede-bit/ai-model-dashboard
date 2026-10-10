import { describe, it, expect } from 'vitest';
import { findSeedDataProblems } from './validateSeedData';
import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { INCIDENTS_DATA } from './incidentsData';

describe('seed data', () => {
  it('has no dangling references', () => {
    // Every id in the seed is a plain string, so a typo compiles cleanly and then fails
    // silently at runtime. This is the gate that catches it.
    expect(findSeedDataProblems()).toEqual([]);
  });

  it('ships every catalogue model unprobed, with no fabricated measurements', () => {
    // Guards the provenance contract: a catalogue entry has never been observed, so all
    // measured fields must be empty. Without this, someone can quietly reintroduce invented
    // latency or TTFT numbers into the seed and they will render as real readings.
    for (const model of MODELS_DATA) {
      expect(model.metrics.latencyMs, `${model.id} latencyMs`).toBeNull();
      expect(model.metrics.ttftMs, `${model.id} ttftMs`).toBeNull();
      expect(model.metrics.tokensPerSec, `${model.id} tokensPerSec`).toBeNull();
      expect(model.metrics.rttHistory, `${model.id} rttHistory`).toEqual([]);
      expect(model.metrics.probed, `${model.id} probed`).toBe(false);
      // A model that has never been probed cannot have read an HTTP status either.
      expect(model.metrics.lastHttpCode, `${model.id} lastHttpCode`).toBeNull();
      expect(model.metrics.statusVerified, `${model.id} statusVerified`).toBe(false);
    }
  });

  it('gives every model a non-empty display name and endpoint', () => {
    // Cheap structural guard: a blank name renders an empty card, and a blank endpoint makes
    // every generated drop-in config unusable.
    for (const model of MODELS_DATA) {
      expect(model.name.trim(), `${model.id} name`).not.toBe('');
      expect(model.shortName.trim(), `${model.id} shortName`).not.toBe('');
      expect(model.endpointUrl.trim(), `${model.id} endpointUrl`).not.toBe('');
      expect(model.contextWindow, `${model.id} contextWindow`).toBeGreaterThan(0);
    }
  });

  it('covers every provider referenced by a model', () => {
    const providerIds = new Set(PROVIDERS.map((p) => p.id));
    for (const model of MODELS_DATA) {
      expect(providerIds.has(model.providerId), `${model.id} -> ${model.providerId}`).toBe(true);
    }
  });

  it('uses unique model ids', () => {
    const ids = MODELS_DATA.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('marks every catalogue incident as an example rather than live data', () => {
    // These are hand-written so the banner has something to render before the status feeds
    // respond. They must never be presented as a real outage.
    expect(INCIDENTS_DATA.length).toBeGreaterThan(0);
    for (const incident of INCIDENTS_DATA) {
      expect(incident.source, incident.id).toBe('seed');
    }
  });

  it('publishes no sentinel standing in for an unlimited rate limit', () => {
    // Three local entries used `rpm: 999999` to mean "no limit", and it rendered as a published
    // figure — the card read "999999 RPM". That is the same failure the copy check below guards
    // against, in a form the copy check cannot see: a number, not a word. A limit that exists is a
    // figure; a limit that does not is a `notes` sentence, which `rateLimitDetail` renders.
    const sentinels = [999999, 9999999, 99999999, -1, 0];
    for (const model of MODELS_DATA) {
      const { rpm, rpd, tpm, concurrent } = model.rateLimits;
      for (const [field, value] of Object.entries({ rpm, rpd, tpm, concurrent })) {
        if (typeof value !== 'number') continue;
        expect(sentinels, `${model.id} rateLimits.${field} is a sentinel`).not.toContain(value);
        expect(value, `${model.id} rateLimits.${field} is not a usable figure`).toBeGreaterThan(0);
      }
    }
  });

  it('gives every model a priced or explicitly-unpriced rate-limit state', () => {
    // A model with no figures and no note renders "Not published" and nothing else, which is
    // correct but uninformative. Where the absence has a *reason*, the reason is recorded.
    const local = MODELS_DATA.filter((model) => model.endpointUrl.includes('localhost'));
    expect(local.length).toBeGreaterThan(0);
    for (const model of local) {
      expect(model.rateLimits.notes, `${model.id} should say why no limit is published`).toBeTruthy();
    }
  });

  it('makes no claim the app cannot measure, in any hand-written copy', () => {
    // Three rules the rest of the codebase already enforces, applied to the seed text:
    //   - nothing measures uptime (see `fallbackRouter.test.ts`), so no copy may imply an SLA;
    //   - `rateLimitLabel` renders a missing limit as "Not published" precisely because
    //     "unlimited" is a claim the data does not support;
    //   - a throughput figure in status copy reads as a measurement sitting beside a blank one.
    // The word boundaries are load-bearing: "System analysis" contains "sla".
    const banned: Array<[RegExp, string]> = [
      [/\buptime\b|\bSLA\b/i, 'implies an uptime measurement'],
      [/\bunlimited\b/i, 'claims an unlimited limit'],
      [/\btokens?\/sec\b|\btok\/s\b/i, 'quotes a throughput figure']
    ];

    for (const model of MODELS_DATA) {
      const copy = [
        model.description,
        model.statusMessage ?? '',
        model.pricing.freeTierDescription,
        ...model.tags
      ].join(' ');
      for (const [pattern, why] of banned) {
        expect(copy, `${model.id} ${why}`).not.toMatch(pattern);
      }
    }

    for (const provider of PROVIDERS) {
      const copy = [provider.description, provider.freeTierSummary].join(' ');
      for (const [pattern, why] of banned) {
        expect(copy, `${provider.id} ${why}`).not.toMatch(pattern);
      }
    }
  });
});
