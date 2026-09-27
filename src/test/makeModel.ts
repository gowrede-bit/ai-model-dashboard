import type { AIModel, EndpointMetric } from '../types/model';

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
      freeTierDescription: 'Free'
    },
    rateLimits: {},
    bestFor: ['Testing'],
    recommendedFallbacks: [],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['test'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    ...overrides
  };
}

/** A model that has been reachability-probed: RTT known, but nothing inferred from it. */
export function makeProbedModel(rtt = 143): AIModel {
  return makeModel(
    { id: 'probed-model' },
    { latencyMs: rtt, probed: true, rttHistory: [150, rtt], lastChecked: 'Live probe' }
  );
}

/**
 * A model as it arrives from OpenRouter's registry.
 *
 * `providerId` is the publisher that trained the model — that is what the card badge names —
 * while `gatewayId` is the gateway that actually answers. The two disagree by design, and this
 * is the exact shape that used to make the app pair an OpenAI key with OpenRouter's endpoint.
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
    ...overrides
  });
}
