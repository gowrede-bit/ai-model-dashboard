import type { AIModel, EndpointMetric, ModelFamily, RttSample } from '../types/model';
import { groupModelsIntoFamilies } from '../services/modelIdentity';

/**
 * Build gateway readings from bare numbers.
 *
 * `at` starts from a fixed epoch rather than `Date.now()`, so a fixture is deterministic and a
 * test asserting on the span does not depend on when it ran. Spacing defaults to the sweep's
 * ~13.25s so the common case reads like a real sweep series; pass a smaller value to simulate a
 * burst of manual pings.
 */
export function makeRttSamples(
  values: number[],
  source: RttSample['source'] = 'sweep',
  spacingMs = 13_250
): RttSample[] {
  const base = 1_700_000_000_000;
  return values.map((value, index) => ({ at: base + index * spacingMs, value, source }));
}

/**
 * Builds a complete `AIModel` for tests. Defaults describe a freshly-loaded catalogue entry:
 * nothing observed yet, so every measured field is empty. Override `metrics` to simulate a
 * model that has actually been probed.
 *
 * There are deliberately no reference/ballpark fields. The contract is that a metric is
 * either something this client measured or explicitly unknown — see `metricSelectors`.
 */
export function makeModel(overrides: Partial<AIModel> = {}, metrics: Partial<EndpointMetric> = {}): AIModel {
  return {
    id: 'test-model',
    name: 'Test Model',
    shortName: 'Test',
    providerId: 'groq',
    providerName: 'Groq',
    providerBadgeColor: '#f97316',
    category: 'chat',
    categoryLabel: 'General Chat',
    description: 'A model used in tests.',
    contextWindow: 128000,
    freeTierType: '100% Free',
    status: 'operational',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false,
      ...metrics
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free',
      priceSource: 'publisher'
    },
    rateLimits: {},
    bestFor: ['Testing'],
    recommendedFallbacks: [],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['test'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    ...overrides,
    // Legacy fixtures set `status: 'deprecated'` without knowing about lifecycle. Keep that
    // shorthand honest rather than letting an implicit default call the row active.
    lifecycle:
      overrides.lifecycle ?? (overrides.status === 'deprecated' ? 'deprecated' : 'active')
  };
}

/** A model that has been reachability-probed: RTT known, but nothing inferred from it. */
export function makeProbedModel(rtt = 143): AIModel {
  return makeModel(
    { id: 'probed-model' },
    { latencyMs: rtt, probed: true, rttHistory: makeRttSamples([150, rtt]), lastChecked: 'Live probe' }
  );
}

/**
 * A model as it arrives from OpenRouter's registry.
 *
 * `providerId` is the publisher that trained the model — that is what the card badge names —
 * while `gatewayId` is the gateway that actually answers. The two disagree by design, and this
 * is the exact shape that used to make the app pair an OpenAI key with OpenRouter's endpoint.
 *
 * The price is a `gateway` listing for the same reason: it is what OpenRouter charges, not
 * OpenAI's own rate.
 */
export function makeRegistryModel(overrides: Partial<AIModel> = {}): AIModel {
  return makeModel({
    id: 'or-openai__gpt-4o-mini',
    name: 'OpenAI: GPT-4o mini',
    shortName: 'GPT-4o mini',
    providerId: 'openai',
    gatewayId: 'openrouter',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    pricing: {
      freeTier: false,
      freeTierDescription: 'Input $0.15/1M · Output $0.60/1M, per the registry',
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      priceSource: 'gateway'
    },
    ...overrides
  });
}

/**
 * Build a model family from one or more listings of the same model.
 *
 * Goes through the real grouping rather than hand-building a `ModelFamily`, so a test that passes
 * two listings exercises the same identity and ranking logic the catalogue does. Throws when the
 * listings do not group into exactly one family, which is the failure a test author wants to hear
 * about: it means the fixtures were not the same model after all.
 */
export function makeFamily(...models: AIModel[]): ModelFamily {
  const families = groupModelsIntoFamilies(models);
  if (families.length !== 1) {
    throw new Error(
      `makeFamily expected the listings to group into one model, got ${families.length}: ` +
        families.map((family) => family.key).join(', ')
    );
  }
  return families[0];
}

/** A family from a single listing, which is the common case in component tests. */
export function makeFamilyOf(model: AIModel): ModelFamily {
  return makeFamily(model);
}
