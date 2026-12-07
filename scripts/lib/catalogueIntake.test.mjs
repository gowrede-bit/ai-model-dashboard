import { describe, it, expect } from 'vitest';

import {
  normaliseKey,
  normaliseKeepingAll,
  keyFor,
  coveredKeysFor,
  vendorFor,
  selfContradiction,
  selectIntake,
  mergeIntake,
  isNew,
  buildRow,
  renderModule,
  stablePart
} from './catalogueIntake.mjs';
// The app's own implementation, imported only by the test: the mirror above is compared against
// it so a change on either side cannot drift silently.
import { normaliseModelKey } from '../../src/services/modelIdentity.ts';

const TODAY = '2026-11-12';

/** One registry reading, in the shape `snapshot-registry.mjs` writes. */
function reading(overrides = {}) {
  return {
    at: TODAY,
    source: 'openrouter',
    name: 'Pulse: Test Model',
    context: 128000,
    maxOutput: 16000,
    input: 1,
    output: 2,
    cacheRead: null,
    modality: 'text->text',
    knowledgeCutoff: '2026-06-01',
    huggingFaceId: null,
    moderated: false,
    released: '2026-11-01',
    expires: null,
    reasoning: false,
    description: 'A test listing.',
    ...overrides
  };
}

describe('normaliseKey mirrors the identity the app groups families on', () => {
  // Every case is a real id from the catalogue or the registry, chosen for the rule it exercises:
  // packaging tokens, the OpenRouter `:free` suffix, dotted versions, hosting namespaces.
  const ids = [
    'google/gemini-2.5-flash',
    'deepseek/deepseek-r1:free',
    'meta-llama/llama-3.3-70b-instruct',
    'groq-llama-3.3-70b',
    'claude-opus-4-5-20251101',
    'models/gemini-2.0-flash',
    'together-llama-3.3-70b',
    'x-ai/grok-4.7',
    'ollama-deepseek-r1-8b',
    'truly-free'
  ];

  it('agrees with normaliseModelKey for every real id', () => {
    for (const id of ids) {
      expect(normaliseKey(id), id).toBe(normaliseModelKey(id));
    }
  });

  it('keeps packaging tokens in the fallback form', () => {
    expect(normaliseKeepingAll('deepseek/deepseek-r1:free')).toBe('deepseekr1');
    expect(normaliseKeepingAll('some/free')).toBe('free');
  });

  it('follows the same source priority as canonicalModelKey', () => {
    // `keyFor` follows `canonicalModelKey`'s priority: declared family, then upstream id, then
    // short name, then the internal id.
    expect(keyFor({ id: 'x', upstreamModelId: 'google/gemini-2.5-flash' })).toBe('gemini25flash');
    expect(keyFor({ id: 'x', familyId: 'declared-family' })).toBe('declaredfamily');
    // A display name wins over the internal id — the same precedence the app uses.
    expect(keyFor({ id: 'gemini-2.5-flash', shortName: 'Something Else' })).toBe('somethingelse');
    expect(keyFor({ id: 'gemini-2.5-flash' })).toBe('gemini25flash');
  });
});

describe('vendorFor names only publishers the catalogue already knows', () => {
  it('maps the publishers the app maps', () => {
    expect(vendorFor('anthropic/claude-x').providerId).toBe('anthropic');
    expect(vendorFor('openai/gpt-x').providerId).toBe('openai');
    expect(vendorFor('x-ai/grok-x').providerId).toBe('xai');
    expect(vendorFor('meta-llama/llama-x').providerId).toBe('openrouter');
  });

  it('attributes an unknown publisher to the gateway rather than guessing', () => {
    expect(vendorFor('baidu/ernie-x')).toEqual({
      providerId: 'openrouter',
      providerName: 'OpenRouter Gateway',
      providerColor: '#8B5CF6'
    });
  });
});

describe('selfContradiction mirrors the verifier tier-2 rules', () => {
  it('passes an internally consistent reading', () => {
    expect(selfContradiction({ id: 'a/b', ...reading() }, TODAY)).toBeNull();
  });

  it('rejects the sentinels a draft must never become a card from', () => {
    expect(selfContradiction({ id: 'a/b', ...reading({ context: null }) }, TODAY))
      .toBe('context-absent');
    expect(selfContradiction({ id: 'a/b', ...reading({ context: 0 }) }, TODAY))
      .toBe('context-not-positive');
    expect(selfContradiction({ id: 'a/b', ...reading({ maxOutput: 200000 }) }, TODAY))
      .toBe('max-output-exceeds-context');
    expect(selfContradiction({ id: 'a/b', ...reading({ input: -1 }) }, TODAY))
      .toBe('negative-price');
    expect(selfContradiction({ id: 'a/b', ...reading({ expires: '2026-01-01' }) }, TODAY))
      .toBe('expired');
    expect(selfContradiction({ id: 'a/b', ...reading({ released: '2026-12-01' }) }, TODAY))
      .toBe('release-in-future');
    expect(selfContradiction({ id: 'a/b', ...reading({ modality: 'text' }) }, TODAY))
      .toBe('modality-not-inputs-arrow-outputs');
    expect(selfContradiction({ id: 'not-a-vendor-id', ...reading() }, TODAY))
      .toBe('id-not-vendor-model');
  });
});

describe('selectIntake — what may become a row', () => {
  it('keeps sound, priced, uncovered listings and sorts newest first', () => {
    const latest = {
      'a/new': reading({ released: '2026-11-05' }),
      'b/newer': reading({ released: '2026-11-10' })
    };
    const { rows, rejected } = selectIntake({ latest, coveredKeys: new Set(), today: TODAY });
    expect(rows.map((r) => r.registryId)).toEqual(['b/newer', 'a/new']);
    expect(rejected).toEqual({});
  });

  it('never drafts a listing the curated catalogue already covers', () => {
    const latest = { 'google/gemini-2.5-flash': reading() };
    const { rows, rejected } = selectIntake({
      latest,
      coveredKeys: new Set(['gemini25flash']),
      today: TODAY
    });
    expect(rows).toEqual([]);
    expect(rejected['already-in-catalogue']).toBe(1);
  });

  it('covers a dated registry id when a curated row declares the alias', () => {
    // Curated rows declare a family alias (`claude-opus-4-5`) while the registry uses the dated
    // id (`claude-opus-4-5-20251101`). Checking only the preferred key would draft a duplicate
    // perfectly good catalogue row.
    const covered = coveredKeysFor([
      {
        id: 'claude-opus-4-5',
        familyId: 'claude-opus-4-5',
        upstreamModelId: 'claude-opus-4-5-20251101',
        shortName: 'Claude Opus 4.5'
      }
    ]);
    const { rows, rejected } = selectIntake({
      latest: { 'anthropic/claude-opus-4-5-20251101': reading() },
      coveredKeys: covered,
      today: TODAY
    });
    expect(rows).toEqual([]);
    expect(rejected['already-in-catalogue']).toBe(1);
  });

  it('refuses a listing with no published price or window', () => {
    const latest = {
      'a/noprice': reading({ input: null }),
      'b/nocontext': reading({ context: null })
    };
    const { rows, rejected } = selectIntake({ latest, coveredKeys: new Set(), today: TODAY });
    expect(rows).toEqual([]);
    expect(rejected['price-not-published']).toBe(1);
    // A missing context is caught by the consistency gate first — either way it is not drafted.
    expect(Object.keys(rejected).some((k) => k.startsWith('self-contradictory'))).toBe(true);
  });

  it('drafts one row per family, naming the listing the site measures', () => {
    // The site measures the listings the registry publishes at zero cost, so the row has to
    // name that listing: a row named after the paid one carries no readings, and the drawer
    // would show an empty chart for a model the site has measured.
    const latest = {
      'deepseek/deepseek-r1:free': reading({ released: '2026-11-02', input: 0, output: 0 }),
      'deepseek/deepseek-r1': reading({ released: '2026-11-01' })
    };
    const { rows } = selectIntake({ latest, coveredKeys: new Set(), today: TODAY });
    expect(rows).toHaveLength(1);
    expect(rows[0].registryId).toBe('deepseek/deepseek-r1:free');
  });

  it('names the paid listing when the free one is not published as free', () => {
    // "Free" here is the registry's own figure, not the id's suffix: a `:free` listing with a
    // published price is not free, and the site does not call it for nothing.
    const latest = {
      'deepseek/deepseek-r1:free': reading({ released: '2026-11-02' }),
      'deepseek/deepseek-r1': reading({ released: '2026-11-01' })
    };
    const { rows } = selectIntake({ latest, coveredKeys: new Set(), today: TODAY });
    expect(rows).toHaveLength(1);
    expect(rows[0].registryId).toBe('deepseek/deepseek-r1');
  });
});

describe('mergeIntake — what stays, what enters, what waits', () => {
  const old = buildRow('a/old', reading({ released: '2026-08-01' }), TODAY);

  it('keeps an existing row even after the recency window has passed', () => {
    const eligible = [old];
    const { rows, added, dropped } = mergeIntake({
      existingRows: [old],
      eligibleRows: eligible,
      today: TODAY,
      windowDays: 45
    });
    expect(dropped).toBe(0);
    expect(added).toBe(0);
    expect(rows.map((r) => r.registryId)).toEqual(['a/old']);
  });

  it('refreshes a surviving row from the current reading', () => {
    // The row is a reading: a price that moved must move here too, or the intake slowly becomes
    // a museum of release-day facts. Survival is what persists, not the values.
    const now = buildRow('a/old', reading({ released: '2026-08-01', input: 9, output: 18 }), TODAY);
    const { rows } = mergeIntake({
      existingRows: [old],
      eligibleRows: [now],
      today: TODAY,
      windowDays: 45
    });
    expect(rows).toHaveLength(1);
    expect(rows[0].model.pricing.inputPerMillion).toBe(9);
    expect(rows[0].seenAt).toBe(TODAY);
  });

  it('survives a registry variant swap within the same family', () => {
    // OpenRouter can add or withdraw a `:free` variant without the model changing. A row keyed by
    // raw registry id would vanish on that swap even though the model is still published.
    const free = buildRow('a/old:free', reading({ released: '2026-08-01' }), TODAY);
    const paid = buildRow('a/old', reading({ released: '2026-08-01', input: 3, output: 6 }), TODAY);
    const { rows, dropped } = mergeIntake({
      existingRows: [free],
      eligibleRows: [paid],
      today: TODAY,
      windowDays: 45
    });
    expect(dropped).toBe(0);
    expect(rows).toHaveLength(1);
    expect(rows[0].registryId).toBe('a/old');
    expect(rows[0].model.pricing.inputPerMillion).toBe(3);
  });

  it('drops a row once the curated catalogue covers it', () => {
    const { rows, dropped } = mergeIntake({
      existingRows: [old],
      eligibleRows: [],       // no longer eligible: it is covered now
      today: TODAY
    });
    expect(rows).toEqual([]);
    expect(dropped).toBe(1);
  });

  it('admits a listing the site measures, however old the model is', () => {
    // The recency window decides what enters as *news*. A listing the registry publishes at
    // zero cost is not news: the site's own measurement programme calls it, and a measurement
    // with no row is a reading nobody can find.
    const free = buildRow('a/free', reading({ released: '2026-01-01', input: 0, output: 0 }), TODAY);
    const { rows, added } = mergeIntake({
      existingRows: [],
      eligibleRows: [free],
      today: TODAY,
      windowDays: 45
    });
    expect(added).toBe(1);
    expect(rows.map((r) => r.registryId)).toEqual(['a/free']);
  });

  it('does not admit an old listing the site cannot call for nothing', () => {
    const paid = buildRow('a/paid', reading({ released: '2026-01-01' }), TODAY);
    const { rows, added } = mergeIntake({
      existingRows: [],
      eligibleRows: [paid],
      today: TODAY,
      windowDays: 45
    });
    expect(added).toBe(0);
    expect(rows).toEqual([]);
  });

  it('adds at most maxNewPerRun and reports the rest as deferred', () => {
    const eligible = [
      buildRow('a/one', reading({ released: '2026-11-10' }), TODAY),
      buildRow('b/two', reading({ released: '2026-11-09' }), TODAY),
      buildRow('c/three', reading({ released: '2026-11-08' }), TODAY)
    ];
    const { rows, added, deferred } = mergeIntake({
      existingRows: [],
      eligibleRows: eligible,
      today: TODAY,
      maxNewPerRun: 2
    });
    expect(added).toBe(2);
    expect(deferred).toBe(1);
    expect(rows).toHaveLength(2);
  });

  it('does not add a listing outside the window', () => {
    const eligible = [buildRow('a/old', reading({ released: '2026-08-01' }), TODAY)];
    const { rows, added } = mergeIntake({
      existingRows: [],
      eligibleRows: eligible,
      today: TODAY,
      windowDays: 45
    });
    expect(added).toBe(0);
    expect(rows).toEqual([]);
    expect(isNew(eligible[0], TODAY, 45)).toBe(false);
  });
});

describe('buildRow — a row built only from published fields', () => {
  const row = buildRow('google/gemini-4-carbon', reading({
    name: 'Google: Gemini 4 Carbon',
    context: 1048576,
    input: 2,
    output: 10,
    reasoning: true
  }), TODAY);

  it('is the same card the live registry mapping would produce', () => {
    expect(row.model.id).toBe('or-google__gemini-4-carbon');
    expect(row.model.gatewayId).toBe('openrouter');
    expect(row.model.upstreamModelId).toBe('google/gemini-4-carbon');
    expect(row.model.endpointUrl).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(row.model.providerId).toBe('google');
    // The registry prefixes the publisher; the card's short name is the model, not the vendor.
    expect(row.model.shortName).toBe('Gemini 4 Carbon');
  });

  it('is a current choice on the gateway, with nothing measured', () => {
    // The gateway published this listing today — the same evidence the live registry merge
    // reads — so the committed row and the live row for the same listing agree. What has not
    // been checked is the publisher's own model list, and every fact says where it came from.
    expect(row.model.lifecycle).toBe('active');
    expect(row.model.metrics.probed).toBe(false);
    expect(row.model.metrics.latencyMs).toBeNull();
    expect(row.model.statusMessage).toMatch(/not observed/i);
  });

  it('states the price as the gateway listing, never the publisher rate', () => {
    expect(row.model.pricing.priceSource).toBe('gateway');
    expect(row.model.pricing.inputPerMillion).toBe(2);
    expect(row.model.pricing.source?.url).toBe('https://openrouter.ai/api/v1/models');
  });

  it('names what it could not state instead of inventing it', () => {
    expect(row.missing).toContain('rateLimits');
    expect(row.missing).toContain('parameterSize');
    expect(row.model.rateLimits).toEqual({});
    expect(row.model.parameterSize).toBeUndefined();
  });

  it('separates what the registry omitted from what is still unknown', () => {
    // `registryMissing` is a fact about the registry reading and never moves; `missing` is the
    // live list of fields nobody has established. Research fills a field in the second list and
    // must not be able to edit the first.
    expect(row.registryMissing).toContain('parameterSize');
    expect(row.registryMissing).toContain('rateLimits');
    expect(row.registryMissing).not.toContain('contextWindow');
    expect(row.missing).toEqual(row.registryMissing);
  });

  it('cites the registry for every fact it does copy', () => {
    expect(row.model.provenance?.contextWindow?.url).toBe('https://openrouter.ai/api/v1/models');
    expect(row.model.provenance?.modality?.readAt).toBe(TODAY);
  });
});

describe('the generated module', () => {
  it('round-trips through its own export marker and is stable without generatedAt', () => {
    const intake = {
      scope: 'test',
      generatedAt: '2026-11-12T00:00:00.000Z',
      windowDays: 45,
      maxPerRun: 25,
      considered: 1,
      rejected: {},
      deferred: 0,
      rows: [buildRow('a/b', reading(), TODAY)]
    };
    const text = renderModule(intake);
    expect(text).toContain('GENERATED FILE, do not edit by hand');
    expect(text).toContain('export const CATALOGUE_INTAKE: CatalogueIntake = ');
    expect(stablePart(intake)).toBe(stablePart({ ...intake, generatedAt: '2026-12-01T00:00:00.000Z' }));
  });
});

/**
 * The snapshot's own numbers: 467 listings, of which 50 are already covered by hand. Those are
 * facts about today's data, not about the rules, so they are asserted only as sanity bounds — a
 * change that made the rule draft the whole registry would fail here.
 */
describe('against the committed registry snapshot', () => {
  it('drafts a small, bounded slice of the registry, not all of it', async () => {
    const { REGISTRY_SNAPSHOT } = await import('../../src/data/registrySnapshot.ts');
    const { CURATED_MODELS } = await import('../../src/data/modelsData.ts');
    const coveredKeys = coveredKeysFor(CURATED_MODELS);
    const { rows } = selectIntake({ latest: REGISTRY_SNAPSHOT.latest, coveredKeys, today: TODAY });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(REGISTRY_SNAPSHOT.tracked);
  });

  it('every drafted row is a valid catalogue row', async () => {
    const { REGISTRY_SNAPSHOT } = await import('../../src/data/registrySnapshot.ts');
    const { CURATED_MODELS } = await import('../../src/data/modelsData.ts');
    const coveredKeys = coveredKeysFor(CURATED_MODELS);
    const { rows } = selectIntake({ latest: REGISTRY_SNAPSHOT.latest, coveredKeys, today: TODAY });
    for (const row of rows) {
      expect(row.model.id).toMatch(/^or-/);
      // A model id becomes a page slug, so it must need no escaping. The live registry mapping
      // keeps the OpenRouter `:free` suffix; this row cannot, because a colon in a slug is a
      // different page. `upstreamModelId` keeps the registry id, so the offer still de-dupes.
      expect(encodeURIComponent(row.model.id), row.model.id).toBe(row.model.id);
      expect(row.model.pricing.inputPerMillion).toBeGreaterThanOrEqual(0);
      expect(row.model.contextWindow).toBeGreaterThan(0);
      expect(row.model.rateLimits).toEqual({});
      expect(row.model.recommendedFallbacks).toEqual([]);
    }
  });
});