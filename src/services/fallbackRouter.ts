import type { AIModel } from '../types/model';
import { MODELS_DATA } from '../data/modelsData';

export interface FallbackRecommendation {
  originalModel: AIModel;
  primaryFallback: AIModel;
  secondaryFallback: AIModel;
  tertiaryFallback: AIModel;
  reason: string;
}

export function getFallbackChain(targetModelId: string): FallbackRecommendation | null {
  const original = MODELS_DATA.find((m) => m.id === targetModelId);
  if (!original) return null;

  // Filter operational models in the same or compatible category
  const operationalModels = MODELS_DATA.filter(
    (m) => m.id !== targetModelId && m.status === 'operational'
  );

  // Score models based on compatibility
  const scored = operationalModels.map((m) => {
    let score = 0;
    if (m.category === original.category) score += 50;
    if (m.freeTierType === '100% Free') score += 40;
    else if (m.freeTierType === 'Free Trial Credits' || m.freeTierType === 'Free Daily Quota') score += 30;
    if (m.metrics.uptime24h > 99) score += 20;
    if (m.metrics.tokensPerSec > 100) score += 15;
    if (m.openCodeCompatible) score += 10;
    return { model: m, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const fallback1 = scored[0]?.model || operationalModels[0];
  const fallback2 = scored[1]?.model || operationalModels[1];
  const fallback3 = scored[2]?.model || operationalModels[2];

  let reason = `Recommended because ${original.shortName} is currently ${original.status}. ${fallback1.shortName} offers equivalent ${original.categoryLabel} with ${fallback1.metrics.uptime24h}% uptime and ${fallback1.freeTierType}.`;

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
  switch (format) {
    case 'openai':
      return `{
  "model": "${model.id}",
  "provider": "${model.providerId}",
  "base_url": "${model.endpointUrl.replace('/chat/completions', '')}",
  "api_key": "YOUR_${model.providerId.toUpperCase()}_API_KEY",
  "temperature": 0.2,
  "max_tokens": 4096,
  "stream": true,
  "fallbacks": [
    "groq-llama-3.3-70b",
    "gemini-2.0-flash-free"
  ]
}`;

    case 'cursor':
      return `// Add to Cursor Settings > Models > Custom Model:
Model Name: ${model.shortName}
Base URL: ${model.endpointUrl.replace('/chat/completions', '')}
API Key: YOUR_${model.providerId.toUpperCase()}_API_KEY
Context Window: ${model.contextWindow.toLocaleString()} tokens

// .cursorrules snippet:
// Preferred high-uptime endpoint: ${model.name} (${model.providerName})
// Free status: ${model.freeTierType} (${model.pricing.freeTierDescription})`;

    case 'continue':
      return `{
  "models": [
    {
      "title": "${model.name}",
      "provider": "openai",
      "model": "${model.id}",
      "apiBase": "${model.endpointUrl.replace('/chat/completions', '')}",
      "apiKey": "YOUR_${model.providerId.toUpperCase()}_API_KEY",
      "contextLength": ${model.contextWindow}
    }
  ]
}`;

    case 'cline':
      return `{
  "apiProvider": "openai-compatible",
  "openAiBaseUrl": "${model.endpointUrl.replace('/chat/completions', '')}",
  "openAiApiKey": "YOUR_${model.providerId.toUpperCase()}_API_KEY",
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
    api_key="YOUR_${model.providerId.toUpperCase()}_API_KEY"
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
  -H "Authorization: Bearer YOUR_${model.providerId.toUpperCase()}_API_KEY" \\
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
