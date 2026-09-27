import type { AIModel } from '../types/model';
import { MODELS_DATA } from '../data/modelsData';
import { servingProviderId } from './apiProber';

export interface FallbackRecommendation {
  originalModel: AIModel;
  primaryFallback: AIModel;
  secondaryFallback: AIModel;
  tertiaryFallback: AIModel;
  reason: string;
}

/**
 * Compute a ranked fallback chain for a model.
 *
 * `models` must be the live model array from App state, not the static seed. The seed
 * carries frozen statuses, so passing it here would recommend fallbacks based on stale
 * health — the router would happily suggest a provider that is down right now.
 */
export function getFallbackChain(
  targetModelId: string,
  models: AIModel[] = MODELS_DATA
): FallbackRecommendation | null {
  const original = models.find((m) => m.id === targetModelId);
  if (!original) return null;

  // Filter operational models in the same or compatible category
  const operationalModels = models.filter(
    (m) => m.id !== targetModelId && m.status === 'operational'
  );

  // Score models based on compatibility
  const scored = operationalModels.map((m) => {
    let score = 0;
    if (m.category === original.category) score += 50;
    if (m.freeTierType === '100% Free') score += 40;
    else if (m.freeTierType === 'Free Trial Credits' || m.freeTierType === 'Free Daily Quota') score += 30;
    if (m.openCodeCompatible) score += 10;

    // Prefer models whose status we have actually observed — either this client probed the
    // gateway or the provider's official feed reported it. An unprobed model is only *assumed*
    // operational (that is the default the catalogue and the registry merge assign), so it
    // should not outrank one we hold real evidence for.
    if (m.metrics.probed || m.metrics.statusFromFeed) score += 15;

    // Measured RTT is the only performance signal we actually have. It only contributes when
    // the model has genuinely been probed, so an unprobed model is neither rewarded nor
    // penalised on the strength of a number nobody took.
    const rtt = m.metrics.latencyMs;
    if (rtt !== null) score += rtt < 400 ? 20 : rtt < 900 ? 10 : 0;

    return { model: m, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const fallback1 = scored[0]?.model || operationalModels[0];
  const fallback2 = scored[1]?.model || operationalModels[1];
  const fallback3 = scored[2]?.model || operationalModels[2];

  // With every provider down there is nothing healthy to route to; let the caller render
  // an explicit "no fallback available" state rather than crashing on undefined.
  if (!fallback1 || !fallback2 || !fallback3) return null;

  // Describe only what we know: the free-tier terms are catalogue facts, and the RTT is
  // available only once this client has probed the gateway.
  const measuredRtt = fallback1.metrics.latencyMs;
  const reason =
    `Recommended because ${original.shortName} is currently ${original.status}. ` +
    `${fallback1.shortName} offers equivalent ${original.categoryLabel} on ${fallback1.freeTierType}.` +
    (measuredRtt !== null
      ? ` Measured client RTT from this browser: ${measuredRtt}ms.`
      : ' Not yet probed from this client, so no latency figure is available for it.');

  return {
    originalModel: original,
    primaryFallback: fallback1,
    secondaryFallback: fallback2,
    tertiaryFallback: fallback3,
    reason
  };
}

export type ConfigFormat = 'openai' | 'cursor' | 'continue' | 'cline' | 'python' | 'curl';

export function generateDropinConfig(model: AIModel, format: ConfigFormat): string {
  // The generated snippet pairs `base_url` with an API-key placeholder. Both must name the
  // provider that actually serves the model: for an OpenRouter listing published by OpenAI, the
  // base URL is OpenRouter's, so `YOUR_OPENAI_API_KEY` here would hand the user a config that
  // cannot work. `provider` is only ever emitted as a label, so it follows the same rule.
  const servingId = servingProviderId(model);
  const apiKeyPlaceholder = `YOUR_${servingId.toUpperCase()}_API_KEY`;

  switch (format) {
    case 'openai':
      return `{
  "model": "${model.id}",
  "provider": "${servingId}",
  "base_url": "${model.endpointUrl.replace('/chat/completions', '')}",
  "api_key": "${apiKeyPlaceholder}",
  "temperature": 0.2,
  "max_tokens": 4096,
  "stream": true,
  "fallbacks": [
    "groq-llama-3.3-70b",
    "gemini-2.0-flash-free"
  ]
}`;

    case 'cursor':
      // Cursor forwards the "Model Name" field to the API as the `model` parameter, so it
      // must be the provider's real model id. This previously emitted `shortName`, a display
      // label like "Llama 3.3 70B", which the API would reject.
      return `// Add to Cursor Settings > Models > Custom Model:
Model Name: ${model.id}
Base URL: ${model.endpointUrl.replace('/chat/completions', '')}
API Key: ${apiKeyPlaceholder}
Context Window: ${
        typeof model.contextWindow === 'number'
          ? `${model.contextWindow.toLocaleString()} tokens`
          : 'not published by the provider'
      }

// "Model Name" is sent to the API as the model id, so it must match exactly.
// Friendly label: ${model.shortName} — ${model.providerName}
// Free status: ${model.freeTierType} (${model.pricing.freeTierDescription})`;

    case 'continue':
      return `{
  "models": [
    {
      "title": "${model.name}",
      "provider": "openai",
      "model": "${model.id}",
      "apiBase": "${model.endpointUrl.replace('/chat/completions', '')}",
      "apiKey": "${apiKeyPlaceholder}",
      "contextLength": ${model.contextWindow}
    }
  ]
}`;

    case 'cline':
      return `{
  "apiProvider": "openai-compatible",
  "openAiBaseUrl": "${model.endpointUrl.replace('/chat/completions', '')}",
  "openAiApiKey": "${apiKeyPlaceholder}",
  "openAiModelId": "${model.id}",
  "openAiCustomModelInfo": {
    "maxTokens": 8192,
    "contextWindow": ${model.contextWindow},
    "supportsImages": ${model.category === 'vision' || model.id.includes('gemini')}
  }
}`;

    case 'python':
      return `from openai import OpenAI

# Drop-in OpenAI-compatible client for ${model.name}
client = OpenAI(
    base_url="${model.endpointUrl.replace('/chat/completions', '')}",
    api_key="${apiKeyPlaceholder}"
)

response = client.chat.completions.create(
    model="${model.id}",
    messages=[
        {"role": "system", "content": "You are an expert AI assistant."},
        {"role": "user", "content": "Write a high-speed HTTP health check function."}
    ],
    temperature=0.2,
    stream=True
)

for chunk in response:
    content = chunk.choices[0].delta.content or ""
    print(content, end="", flush=True)
`;

    case 'curl':
      return `curl "${model.endpointUrl}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${apiKeyPlaceholder}" \\
  -d '{
    "model": "${model.id}",
    "messages": [
      {"role": "user", "content": "Hello from ModelPulse AI!"}
    ],
    "temperature": 0.7,
    "max_tokens": 150
  }'`;
  }
}
