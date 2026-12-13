import { describe, expect, it } from 'vitest';
import { LANDING_SUMMARY } from './landingSummary';
import { MODELS_DATA } from './modelsData';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import { catalogueFreshness } from '../services/catalogueFreshness';
import { CONFIG_FORMATS, generateDropinConfig } from '../services/fallbackRouter';

/**
 * The landing must not import the catalogue, so its facts are frozen in `landingSummary.ts`.
 * This test is what makes "frozen" honest: it recomputes them from the live data and fails when
 * the catalogue moves. Update the summary deliberately when it does.
 */
describe('LANDING_SUMMARY', () => {
  const families = groupModelsIntoFamilies(MODELS_DATA);
  const gatewayCount = new Set(MODELS_DATA.map((model) => model.providerId)).size;
  const proofFamily =
    families.find((family) => family.key === 'claudesonnet55') ??
    families.find((family) => family.lifecycle === 'active') ??
    families[0];
  const offer = proofFamily?.referenceOffer ?? null;

  it('matches the live family and gateway counts', () => {
    expect(LANDING_SUMMARY.familyCount).toBe(families.length);
    expect(LANDING_SUMMARY.gatewayCount).toBe(gatewayCount);
  });

  it('counts the models the publishers deprecated or retired in the stated window', () => {
    const window = LANDING_SUMMARY.recentlyLifecycleChanged;
    const end = Date.parse(window.asOf);
    const start = end - window.windowDays * 86_400_000;

    const changed = MODELS_DATA.filter((model) => {
      const dates = [model.deprecatedAt, model.retiredAt, model.retiresAt].filter(Boolean) as string[];
      return dates.some((date) => {
        const at = Date.parse(date);
        return !Number.isNaN(at) && at > start && at <= end;
      });
    });

    expect(window.count).toBe(changed.length);
    expect(window.count).toBeGreaterThan(0);
  });

  it('names the next dated removal, and it is still ahead of us', () => {
    const removal = LANDING_SUMMARY.nextRemoval;
    expect(removal).not.toBeNull();

    const model = MODELS_DATA.find((row) => row.id === removal?.id);
    expect(model).toBeDefined();
    expect(model?.retiresAt).toBe(removal?.date);
    expect(Date.parse(removal!.date)).toBeGreaterThan(Date.now());
  });

  it('states the newest catalogue check and the number of config formats', () => {
    expect(LANDING_SUMMARY.newestChecked).toBe(catalogueFreshness(MODELS_DATA).newestChecked);
    expect(LANDING_SUMMARY.configFormatCount).toBe(CONFIG_FORMATS.length);
  });

  it('freezes a failover example that is exactly what the router would render', () => {
    const example = LANDING_SUMMARY.failoverExample;
    expect(example).not.toBeNull();

    const primary = MODELS_DATA.find((model) => model.id === example?.primary.id);
    const fallbacks = (example?.fallbacks ?? [])
      .map((model) => MODELS_DATA.find((row) => row.id === model.id))
      .filter((row) => row !== undefined);
    expect(primary).toBeDefined();
    expect(fallbacks).toHaveLength(example?.fallbacks.length ?? 0);

    // The snippet on the page is the renderer's own output. If the renderer changes, this fails
    // and the frozen copy is updated on purpose rather than quietly drifting.
    expect(example?.config).toBe(generateDropinConfig(primary!, 'openai', fallbacks));
  });

  it('matches the live proof offer, field for field', () => {
    expect(LANDING_SUMMARY.proofOffer).toEqual(
      offer
        ? {
            shortName: offer.shortName,
            providerName: offer.providerName,
            lastVerified: offer.lastVerified,
            pricing: {
              inputPerMillion: offer.pricing.inputPerMillion,
              outputPerMillion: offer.pricing.outputPerMillion
            },
            contextWindow: offer.contextWindow,
            rateLimits: {
              rpm: offer.rateLimits.rpm,
              rpd: offer.rateLimits.rpd,
              tpm: offer.rateLimits.tpm
            }
          }
        : null
    );
  });

  it('carries a source date and at least one published figure', () => {
    const summary = LANDING_SUMMARY.proofOffer;
    expect(summary).not.toBeNull();
    expect(summary?.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(
      summary?.pricing.inputPerMillion !== undefined ||
        summary?.pricing.outputPerMillion !== undefined
    ).toBe(true);
  });
});