import { describe, it, expect } from 'vitest';
import {
  deprecationRadar,
  upcomingDeprecations,
  freeTierIndex,
  providerAlternatives,
  subscriptionIndex,
  SUBSCRIPTION_STALE_DAYS,
  rateLimitIndex
} from './directoryContent';
import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { lifecycleOf } from '../services/modelLifecycle';
import { makeModel } from '../test/makeModel';

/**
 * The deprecation radar, the free-tier index and the provider alternatives.
 *
 * The tests below are about the claims these pages make. Each one is a place where a plausible
 * implementation would publish something the catalogue cannot support — a date it does not
 * have, a "no free tier" it cannot prove, or a quality judgement dressed as a reason.
 */
describe('deprecationRadar', () => {
  it('lists every deprecated and retired row, and nothing else', () => {
    const entries = deprecationRadar(MODELS_DATA);
    const expected = MODELS_DATA.filter((model) => {
      const state = lifecycleOf(model);
      return state === 'deprecated' || state === 'retired';
    });

    expect(entries.length).toBe(expected.length);
    expect(entries.map((e) => e.model.id).sort()).toEqual(expected.map((m) => m.id).sort());
  });

  it('orders rows by the date the change happens, and puts undated rows last', () => {
    const entries = deprecationRadar(MODELS_DATA);
    const dated = entries.filter((entry) => entry.date !== null);
    const undated = entries.filter((entry) => entry.date === null);

    for (let i = 1; i < dated.length; i += 1) {
      expect(dated[i - 1].date! <= dated[i].date!).toBe(true);
    }
    if (undated.length > 0) {
      expect(entries.slice(-undated.length).every((entry) => entry.date === null)).toBe(true);
    }
  });

  it('separates a model that is still callable from one that is already gone', () => {
    const entries = deprecationRadar(MODELS_DATA);
    for (const entry of entries) {
      if (entry.date === null) {
        expect(entry.upcoming).toBeNull();
        continue;
      }
      // "Upcoming" means the date is today or later — compared against the start of today,
      // so the answer does not change with the hour. A model that goes away *today* has not
      // gone yet.
      const startOfToday = Date.parse(new Date().toISOString().slice(0, 10));
      const days = (Date.parse(entry.date) - startOfToday) / (24 * 60 * 60 * 1000);
      expect(entry.upcoming).toBe(days >= 0);
    }
  });

  it('resolves a successor to a model the reader can actually call', () => {
    for (const entry of deprecationRadar(MODELS_DATA)) {
      if (!entry.successor) continue;
      const state = lifecycleOf(entry.successor);
      expect(['active', 'preview']).toContain(state);
    }
  });

  it('never invents a date for a row the publisher announced without one', () => {
    // Cohere's Command R+ deprecation carries no shutdown date. The radar has to say so.
    const commandR = deprecationRadar(MODELS_DATA).find((e) => e.model.id === 'command-r-plus');
    expect(commandR).toBeDefined();
    expect(commandR!.date).toBeNull();
    expect(commandR!.upcoming).toBeNull();
  });

  it('keeps "never offered" apart from a deprecation the publisher announced', () => {
    // A deprecation says "we served this and we are stopping". The NVIDIA rows say "we never
    // served it" — there is no announcement and no migration, so presenting them as
    // deprecations would invent a notice that does not exist.
    const entries = deprecationRadar(MODELS_DATA);
    const nvidia = entries.filter((e) => e.neverOffered);
    expect(nvidia.length).toBeGreaterThan(0);
    for (const entry of nvidia) {
      expect(entry.date).toBeNull();
      expect(entry.upcoming).toBeNull();
    }

    // A row the publisher did announce is not in that group.
    const openai = entries.find((e) => e.model.id === 'gpt-4o');
    expect(openai!.neverOffered).toBe(false);
    expect(openai!.date).toBe('2027-01-14');
  });
});

describe('upcomingDeprecations', () => {
  it('keeps only dates from today through the 90-day horizon', () => {
    const now = new Date('2026-12-13T12:00:00Z');
    const dated = (
      id: string,
      lifecycle: 'deprecated' | 'retired',
      date: string
    ) =>
      makeModel({
        id,
        name: id,
        lifecycle,
        status: 'deprecated',
        retiredAt: date,
        retiresAt: date
      });

    const entries = upcomingDeprecations(
      [
        dated('past', 'retired', '2026-12-01'),
        dated('today', 'deprecated', '2026-12-13'),
        dated('horizon', 'deprecated', '2027-03-13'),
        dated('beyond', 'deprecated', '2027-03-14'),
        makeModel({ id: 'undated', name: 'undated', lifecycle: 'deprecated', status: 'deprecated' })
      ],
      now
    );

    expect(entries.map((entry) => entry.model.id)).toEqual(['today', 'horizon']);
  });
});

describe('freeTierIndex', () => {
  it('lists every provider, including the ones with no free tier', () => {
    // A reader asking "is this one free?" needs the negative answer on the page.
    const entries = freeTierIndex(MODELS_DATA);
    expect(entries.length).toBe(PROVIDERS.length);
  });

  it('puts the providers with a free tier first', () => {
    const entries = freeTierIndex(MODELS_DATA);
    const firstWithout = entries.findIndex((entry) => !entry.hasFreeTier);
    if (firstWithout !== -1) {
      expect(entries.slice(firstWithout).every((entry) => !entry.hasFreeTier)).toBe(true);
    }
  });

  it('does not call a provider free when its own pages publish no free tier', () => {
    const entries = freeTierIndex(MODELS_DATA);
    const together = entries.find((entry) => entry.provider.id === 'together');
    expect(together).toBeDefined();
    // Together states that it does not offer free trials and requires a minimum purchase.
    expect(together!.hasFreeTier).toBe(false);
  });

  it('does not treat "nobody read a free-tier page" as "there is no free tier"', () => {
    const entries = freeTierIndex(MODELS_DATA);
    for (const entry of entries) {
      if (entry.status === 'unknown') {
        // The distinction the audit insists on: not established is not the same as absent.
        expect(entry.hasFreeTier).toBe(false);
        expect(entry.summary).toMatch(/^Not established/);
      }
    }
  });

  it('separates a provider that publishes no free tier from one nobody checked', () => {
    const entries = freeTierIndex(MODELS_DATA);
    const together = entries.find((entry) => entry.provider.id === 'together');
    const deepinfra = entries.find((entry) => entry.provider.id === 'deepinfra');

    // Together publishes that it does not offer free trials.
    expect(together!.status).toBe('none');
    // DeepInfra's free-tier page was never read, so this site does not know.
    expect(deepinfra!.status).toBe('unknown');
  });

  it('reports the card requirement as recorded, and as unknown when it is', () => {
    const entries = freeTierIndex(MODELS_DATA);
    const openai = entries.find((entry) => entry.provider.id === 'openai');
    const mistral = entries.find((entry) => entry.provider.id === 'mistral');
    expect(openai!.creditCardRequired).toBe(true);
    expect(mistral!.creditCardRequired).toBe(false);
  });

  it('counts only the models a reader can call today', () => {
    const entries = freeTierIndex(MODELS_DATA);
    for (const entry of entries) {
      const current = entry.models.filter((model) => {
        const state = lifecycleOf(model);
        return state === 'active' || state === 'preview';
      });
      expect(entry.currentCount).toBe(current.length);
    }
  });
});

describe('providerAlternatives', () => {
  it('offers no alternatives for a provider with no current model', () => {
    // Every alternative is a live model, so a provider with nothing live cannot be compared.
    const alternatives = providerAlternatives('mistral', MODELS_DATA);
    expect(alternatives.length).toBe(0);
  });

  it('counts a listing by the gateway that serves it, not by its publisher', () => {
    // A model published by Mistral and listed on OpenRouter's registry is served by OpenRouter:
    // it needs an OpenRouter key, it is priced with OpenRouter's rate, and offering it as a
    // Mistral alternative would send the reader looking for the wrong key. The rail's chips
    // have always counted by the serving gateway; the directory pages now agree.
    const registryListing = makeModel({
      id: 'or-mistral__mistral-large',
      providerId: 'mistral',
      gatewayId: 'openrouter',
      lifecycle: 'active'
    });

    const alternatives = providerAlternatives('mistral', [registryListing]);

    expect(alternatives.length).toBe(0);
  });

  it('never offers a provider as an alternative to itself', () => {
    for (const provider of PROVIDERS) {
      for (const alternative of providerAlternatives(provider.id, MODELS_DATA)) {
        expect(alternative.provider.id).not.toBe(provider.id);
      }
    }
  });

  it('only offers providers that serve a live model in the same category', () => {
    for (const provider of PROVIDERS) {
      const source = MODELS_DATA.filter(
        (model) =>
          model.providerId === provider.id &&
          (lifecycleOf(model) === 'active' || lifecycleOf(model) === 'preview')
      );
      if (source.length === 0) continue;
      const categories = new Set(source.map((model) => model.category));

      for (const alternative of providerAlternatives(provider.id, MODELS_DATA)) {
        expect(alternative.models.length).toBeGreaterThan(0);
        expect(alternative.models.every((model) => categories.has(model.category))).toBe(true);
        expect(
          alternative.models.every((model) => {
            const state = lifecycleOf(model);
            return state === 'active' || state === 'preview';
          })
        ).toBe(true);
      }
    }
  });

  it('gives every alternative a reason drawn from a published figure', () => {
    for (const provider of PROVIDERS) {
      for (const alternative of providerAlternatives(provider.id, MODELS_DATA)) {
        expect(alternative.reason.length).toBeGreaterThan(10);
        // A reason that is only about capability would be a quality claim, which the
        // catalogue has no benchmark to support.
        expect(alternative.reason).not.toMatch(/\b(better|best|quality|outperform|faster than)\b/i);
      }
    }
  });
});

/**
 * The consumer-subscription index.
 *
 * These tests guard the one thing this page must never do: turn "we have not checked"
 * into "there is no plan", and turn "here is the page that states the tiers" into a
 * price. Both are easy to ship by accident and impossible to notice afterwards, because
 * the page would look complete either way.
 */
describe('subscriptionIndex', () => {
  it('covers every provider, and never invents a "none"', () => {
    const entries = subscriptionIndex();
    expect(entries).toHaveLength(PROVIDERS.length);
    for (const entry of entries) {
      // A provider with no recorded status is unknown. Rendering it as 'none' would
      // claim nobody sells a plan, which is a fact this site does not have.
      expect(['published', 'none', 'unknown']).toContain(entry.status);
      if (entry.status === 'unknown') {
        expect(entry.summary).toBe('');
      }
    }
  });

  it('puts the published rows first so a reader does not scroll past the unknown ones', () => {
    const statuses = subscriptionIndex().map((entry) => entry.status);
    const firstUnknown = statuses.indexOf('unknown');
    const lastPublished = statuses.lastIndexOf('published');
    if (firstUnknown !== -1 && lastPublished !== -1) {
      expect(lastPublished).toBeLessThan(firstUnknown);
    }
  });

  it('never carries a price, in any currency', () => {
    // The plan pages localise by region — reading two of them on 2026-11-05 returned
    // PEN for one and EUR for the other for the same nominal plan. A figure stored
    // here would therefore be wrong for most readers and undetectably so.
    const money = /[$€£¥₹]|\bPEN\b|\bUSD\b|\bEUR\b|\bper month\b|\/ ?month/i;
    for (const entry of subscriptionIndex()) {
      expect(entry.summary).not.toMatch(money);
    }
  });

  it('cites a page and a date for every published claim', () => {
    for (const entry of subscriptionIndex()) {
      if (entry.status !== 'published') continue;
      expect(entry.url).toMatch(/^https:\/\//);
      expect(entry.summary.length).toBeGreaterThan(40);
      expect(entry.sourcesReadAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('subscriptionIndex staleness', () => {
  it('derives "re-check due" from the age, for every row', () => {
    // The flag must be a function of the age, not a hand-set boolean that can drift
    // out of step with the date it is supposed to describe.
    for (const entry of subscriptionIndex()) {
      expect(entry.stale).toBe(
        entry.ageDays !== null && entry.ageDays > SUBSCRIPTION_STALE_DAYS
      );
    }
  });

  it('does not flag a reading inside the limit', () => {
    for (const entry of subscriptionIndex()) {
      if (entry.status !== 'published') continue;
      expect(entry.stale).toBe(false);
      expect(entry.ageDays).not.toBeNull();
    }
  });

  it('dates a subscription claim with its own read date, not the price-table date', () => {
    // sourcesReadAt belongs to the API price table and the free-tier terms. Reusing it
    // would date this claim with the day a different claim was checked.
    for (const entry of subscriptionIndex()) {
      if (entry.status !== 'published') continue;
      expect(entry.sourcesReadAt).toBe(entry.provider.subscriptionReadAt);
    }
  });
});

/**
 * The rate-limit index.
 *
 * The trap here is a page that looks complete because every row has something in it.
 * A model with no published limit must render as "Not published" — a claim about the
 * provider — and must never be filled in from a neighbouring model's figure.
 */
describe('rateLimitIndex', () => {
  it('splits models by whether a figure was actually published', () => {
    const entries = rateLimitIndex();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      for (const model of entry.published) {
        const r = model.rateLimits || {};
        const has = [r.rpm, r.rpd, r.tpm, r.concurrent].some((v) => typeof v === 'number');
        expect(has).toBe(true);
      }
      for (const model of entry.unpublished) {
        const r = model.rateLimits || {};
        const has = [r.rpm, r.rpd, r.tpm, r.concurrent].some((v) => typeof v === 'number');
        expect(has).toBe(false);
      }
    }
  });

  it('puts the providers that publish the most first', () => {
    const counts = rateLimitIndex().map((entry) => entry.published.length);
    const sorted = [...counts].sort((a, b) => b - a);
    expect(counts).toEqual(sorted);
  });

  it('cites the provider rate-limit page, not the pricing page', () => {
    for (const entry of rateLimitIndex()) {
      if (!entry.docUrl) continue;
      expect(entry.docUrl).toMatch(/^https:\/\//);
      // The pricing page is a different document and would not support the claim.
      if (entry.provider.officialPricingUrl) {
        expect(entry.docUrl).not.toBe(entry.provider.officialPricingUrl);
      }
    }
  });
});
