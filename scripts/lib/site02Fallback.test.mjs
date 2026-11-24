import { describe, expect, it } from 'vitest';

import {
  SITE02_ARTIFACT_FILES,
  SITE02_CANONICAL_URL,
  SITE02_NO_RECORDED_CHECK,
  SITE02_NOT_PUBLISHED,
  SITE02_UNVERIFIED,
  buildSite02Evidence,
  escapeHtml,
  findForbiddenClaims,
  formatPrice,
  renderSite02Artifact,
  validateSite02Evidence
} from './site02Fallback.mjs';

const ARTIFACT_BUILT_AT = '2026-11-22T12:34:56.000Z';

const pricedModel = {
  id: 'priced-model',
  name: 'Priced Model',
  providerName: 'Example Publisher',
  lastVerified: '2026-10-17',
  pricing: {
    inputPerMillion: 1.25,
    outputPerMillion: 5,
    priceSource: 'publisher',
    source: {
      url: 'https://publisher.example/pricing',
      authority: 'vendor',
      title: 'Publisher pricing',
      readAt: '2026-10-17'
    }
  }
};

const unpricedModel = {
  id: 'unpriced-model',
  name: 'Unpriced Model',
  providerName: 'Example Publisher',
  pricing: {
    priceSource: 'publisher'
  }
};

const intakeModel = {
  id: 'intake-model',
  name: 'Intake Model',
  providerName: 'Example Gateway',
  pricing: {
    inputPerMillion: 0,
    outputPerMillion: 0,
    priceSource: 'gateway',
    source: {
      url: 'https://gateway.example/api/v1/models',
      authority: 'registry',
      title: 'Gateway listing',
      readAt: '2026-11-21'
    }
  }
};

function fixture(overrides = {}) {
  return {
    models: [pricedModel, unpricedModel, intakeModel],
    providers: [{ id: 'publisher', sourcesReadAt: '2026-10-17' }],
    catalogueCheck: {
      checkedAt: '2026-11-21T22:30:27.851Z',
      entries: 2,
      models: 1,
      added: 1,
      removed: 0
    },
    catalogueIntake: {
      generatedAt: '2026-11-21T22:28:54.407Z',
      windowDays: 45,
      maxPerRun: 25,
      rows: [
        {
          seenAt: '2026-11-21',
          model: intakeModel
        }
      ]
    },
    priceIndex: {
      generatedAt: '2026-11-20',
      tracked: 3,
      priced: 1,
      free: 1,
      unpriced: 1,
      medianInput: 1.25,
      medianOutput: 5,
      changes: 1,
      up: 1,
      down: 0,
      modelsChanged: 1,
      unlisted: [
        ['publisher', 'catalogue-only', 2, 4, 'litellm']
      ],
      rises: [
        {
          id: 'priced-model',
          name: 'Priced Model',
          day: '2026-11-20',
          from: 1,
          to: 1.25,
          percent: 25,
          delta: 0.25
        }
      ],
      falls: [],
      ledger: {
        asOf: '2026-11-20',
        firstDay: '2021-11-20',
        readings: 10,
        identities: 4,
        providers: 2,
        moves: 3,
        up: 2,
        down: 1,
        modelsMoved: 2,
        spanDays: 1826,
        years: [{ year: '2026', moves: 3 }],
        sources: [{ source: 'litellm', moves: 3 }]
      }
    },
    registrySnapshot: {
      firstRunAt: '2026-10-08T14:54:38.635Z',
      tracked: 3,
      latest: {
        'priced-model': {
          at: '2026-11-22',
          source: 'openrouter'
        }
      }
    },
    providerPriceSnapshot: {
      sources: {
        deepinfra: {
          url: 'https://api.deepinfra.com/v1/openai/models',
          readAt: '2026-11-22',
          listings: 3
        }
      },
      prices: {}
    },
    referencePriceSnapshot: {
      sources: {
        litellm: {
          sourceDay: '2026-11-22',
          sourceUrl: 'https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json'
        }
      },
      entries: {
        'publisher:catalogue-only': {
          source: 'litellm',
          observedOn: '2026-11-22'
        }
      }
    },
    artifactBuiltAt: ARTIFACT_BUILT_AT,
    ...overrides
  };
}

describe('SITE-02 price formatting', () => {
  it('says Not published for an absent price and never substitutes zero', () => {
    expect(formatPrice(null)).toBe(SITE02_NOT_PUBLISHED);
    expect(formatPrice(undefined)).toBe(SITE02_NOT_PUBLISHED);
    expect(formatPrice(null)).not.toBe('$0');
  });

  it('keeps an actually published zero as zero', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });

  it('rejects a negative or non-finite published value', () => {
    expect(() => formatPrice(-1)).toThrow(/Invalid published price/);
    expect(() => formatPrice(Number.NaN)).toThrow(/Invalid published price/);
  });
});

describe('SITE-02 evidence', () => {
  it('keeps row verification separate from a price-source read date', () => {
    const evidence = buildSite02Evidence(fixture());
    const priced = evidence.rows.find((row) => row.id === 'priced-model');
    const intake = evidence.rows.find((row) => row.id === 'intake-model');

    expect(priced.catalogue.lastVerified).toBe('2026-10-17');
    expect(priced.price.source.readAt).toBe('2026-10-17');
    expect(intake.catalogue.lastVerified).toBeNull();
    expect(intake.catalogue.verification).toBe(SITE02_UNVERIFIED);
    expect(intake.catalogue.verificationDetail).toBe(SITE02_NO_RECORDED_CHECK);
    expect(intake.catalogue.intakeSeenAt).toBe('2026-11-21');
    expect(intake.price.source.readAt).toBe('2026-11-21');
  });

  it('does not use the catalogue maintenance date as a row verification date', () => {
    const evidence = buildSite02Evidence(fixture());
    const intake = evidence.rows.find((row) => row.id === 'intake-model');
    expect(intake.catalogue.lastVerified).not.toBe('2026-11-21');
    expect(intake.catalogue.verification).toBe(SITE02_UNVERIFIED);
  });

  it('renders absent prices as Not published on both sides', () => {
    const evidence = buildSite02Evidence(fixture());
    const unpriced = evidence.rows.find((row) => row.id === 'unpriced-model');
    expect(unpriced.price.inputLabel).toBe(SITE02_NOT_PUBLISHED);
    expect(unpriced.price.outputLabel).toBe(SITE02_NOT_PUBLISHED);
    expect(unpriced.price.input).toBeNull();
    expect(unpriced.price.output).toBeNull();
  });

  it('requires an HTTPS source URL and read date for every priced row', () => {
    const noSource = {
      ...pricedModel,
      pricing: { ...pricedModel.pricing, source: undefined }
    };
    expect(() => buildSite02Evidence(fixture({ models: [noSource] }))).toThrow(/has no source/);

    const insecure = {
      ...pricedModel,
      pricing: {
        ...pricedModel.pricing,
        source: { ...pricedModel.pricing.source, url: 'http://publisher.example/pricing' }
      }
    };
    expect(() => buildSite02Evidence(fixture({ models: [insecure] }))).toThrow(/HTTPS source URL/);

    const undated = {
      ...pricedModel,
      pricing: {
        ...pricedModel.pricing,
        source: { ...pricedModel.pricing.source, readAt: undefined }
      }
    };
    expect(() => buildSite02Evidence(fixture({ models: [undated] }))).toThrow(/source read date/);
  });

  it('keeps the artifact build time out of the source-date fields', () => {
    const evidence = buildSite02Evidence(fixture());
    expect(evidence.artifactBuiltAt).toBe(ARTIFACT_BUILT_AT);
    expect(evidence.sources).not.toHaveProperty('artifactBuiltAt');
    expect(evidence.sources.catalogue.check.checkedAt).not.toBe(ARTIFACT_BUILT_AT);
    expect(evidence.sources.priceIndex.ledger.asOf).not.toBe(ARTIFACT_BUILT_AT);
  });

  it('requires the committed ledger block', () => {
    const data = fixture();
    data.priceIndex.ledger = null;
    expect(() => buildSite02Evidence(data)).toThrow(/must include its ledger block/);
  });

  it('records the committed registry, provider and reference reading dates separately', () => {
    const evidence = buildSite02Evidence(fixture());
    expect(evidence.sources.registry.latestReadAt).toBe('2026-11-22');
    expect(evidence.sources.providerPrices[0].readAt).toBe('2026-11-22');
    expect(evidence.sources.referencePrices[0].readAt).toBe('2026-11-22');
    expect(evidence.sources.priceIndex.generatedAt).toBe('2026-11-20');
    expect(evidence.sources.priceIndex.ledger.asOf).toBe('2026-11-20');
    expect(evidence.sources.catalogue.check).toEqual({ checkedAt: '2026-11-21T22:30:27.851Z' });
    expect(evidence.sources.catalogue.intake).toEqual({ generatedAt: '2026-11-21T22:28:54.407Z' });
    expect(evidence.sources.providerPrices[0]).not.toHaveProperty('listings');
    expect(evidence.sources.referencePrices[0]).not.toHaveProperty('entries');
    expect(evidence.sources.registry).not.toHaveProperty('tracked');
  });

  it('keeps only the ledger boundary and publishes no movement or history series', () => {
    const evidence = buildSite02Evidence(fixture());
    expect(evidence.sources.priceIndex.ledger).toEqual({ asOf: '2026-11-20' });
    expect(evidence).not.toHaveProperty('priceMovements');
    expect(evidence.sources.priceIndex).not.toHaveProperty('changes');
    expect(evidence.sources.priceIndex).not.toHaveProperty('up');
    expect(evidence.sources.priceIndex).not.toHaveProperty('down');
    expect(evidence.sources.priceIndex).not.toHaveProperty('medianInput');
    expect(evidence.sources.priceIndex).not.toHaveProperty('medianOutput');
    expect(evidence.sources.priceIndex).not.toHaveProperty('tracked');
    expect(evidence.sourceRevision).toBe('local-unversioned');
    expect(evidence.sourceDirty).toBe(false);
    expect(evidence.sourceFingerprint).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('SITE-02 static artifact', () => {
  it('writes exactly the five static files', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    expect(Object.keys(files).sort()).toEqual([...SITE02_ARTIFACT_FILES].sort());
  });

  it('has one self-contained root document with no client-side code', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    expect(files['index.html']).toContain(`<link rel="canonical" href="${SITE02_CANONICAL_URL}">`);
    expect(files['index.html']).toContain('name="robots" content="noindex,nofollow,noarchive"');
    expect(files['index.html']).toContain('<style>');
    expect(files['index.html']).not.toMatch(/<script\b/i);
    expect(files['index.html']).not.toMatch(/<img\b/i);
  });

  it('makes every other route a 404 and keeps the crawler policy closed', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    expect(files['404.html']).toContain('404 — route not published');
    expect(files['404.html']).not.toMatch(/<script\b/i);
    expect(files['robots.txt']).toBe('User-agent: *\nDisallow: /\n');
  });

  it('sets noindex and a script-free security policy in the response headers', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    expect(files._headers).toContain('X-Robots-Tag: noindex, nofollow, noarchive');
    expect(files._headers).toContain('X-Content-Type-Options: nosniff');
    expect(files._headers).toContain("script-src 'none'");
    expect(files._headers).toContain("connect-src 'none'");
    expect(files._headers).toContain("frame-ancestors 'none'");
  });

  it('keeps the manifest audit-only and out of the document head', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    const manifest = JSON.parse(files['manifest.json']);
    expect(manifest.purpose).toContain('audit-only');
    expect(manifest.kind).toBe('modelpulse.site-02.audit-manifest');
    expect(manifest.routes.public).toEqual(['/']);
    expect(manifest.routes.notFound).toEqual(['/*']);
    expect(manifest).not.toHaveProperty('icons');
    expect(manifest).not.toHaveProperty('start_url');
    expect(manifest).not.toHaveProperty('priceMovements');
    expect(manifest.sources.priceIndex.ledger).toEqual({ asOf: '2026-11-20' });
    expect(manifest.unavailable).toContain('ledger-history');
    expect(files['index.html']).not.toMatch(/rel=["']manifest["']/i);
  });

  it('publishes only row-level prices and provenance, without aggregates, trends or history', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    expect(files['index.html']).not.toContain('Price-index reading');
    expect(files['index.html']).not.toContain('Median positive input');
    expect(files['index.html']).not.toContain('Median positive output');
    expect(files['index.html']).not.toContain('Dated recorded price movements');
    expect(files['index.html']).not.toContain('Ledger observations');
    expect(files['index.html']).not.toContain('2021-11-20');
    expect(files['index.html']).toContain('Unavailable in this fallback');
  });

  it('makes no claim outside catalogue and price evidence', () => {
    const files = renderSite02Artifact(buildSite02Evidence(fixture()));
    for (const [name, contents] of Object.entries(files)) {
      expect(findForbiddenClaims(contents), name).toEqual([]);
    }
    expect(findForbiddenClaims('Live status is available')).not.toEqual([]);
    expect(findForbiddenClaims('Live status and latency are unavailable')).toEqual([]);
  });

  it('passes its evidence validator', () => {
    const evidence = buildSite02Evidence(fixture());
    expect(validateSite02Evidence(evidence)).toEqual([]);
  });
});

describe('SITE-02 HTML escaping', () => {
  it('escapes text and quoted attribute values', () => {
    const amp = String.fromCharCode(38);
    expect(escapeHtml('<a href="x">\u0026</a>')).toBe(
      `${amp}lt;a href=${amp}quot;x${amp}quot;${amp}gt;${amp}amp;${amp}lt;/a${amp}gt;`
    );
  });
});
