import type { AIModel } from '../types/model';
import { MODELS_DATA } from '../data/modelsData';
import { servingProviderId, toUpstreamModelId } from './apiProber';
import { isRecommendable } from './modelLifecycle';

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

  // Filter to operational models with a current lifecycle. The old check accepted an unverified
  // or deprecated row because its status field still said `operational`; lifecycle is the
  // publisher fact that closes that hole.
  const operationalModels = models.filter(
    (m) => m.id !== targetModelId && m.status === 'operational' && isRecommendable(m)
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

/**
 * The drop-in formats the router can emit.
 *
 * One list, so the count the landing prints and the formats the renderer knows about cannot
 * drift apart. The type is derived from it rather than written beside it.
 */
export const CONFIG_FORMATS = [
  'openai',
  'cursor',
  'continue',
  'cline',
  'python',
  'curl',
  'litellm'
] as const;

export type ConfigFormat = (typeof CONFIG_FORMATS)[number];

/**
 * Where a shared config should point back to.
 *
 * It is the origin the reader is standing on — the page they generated the config from — so the
 * link works on the interim Funnel route and on the real domain without a rebuild or a second
 * constant to keep in step. The old value was `https://modelpulse.ai`: a domain that belongs to
 * somebody else and resolves nowhere, so the credit line pointed our brand at a stranger's dead
 * host. The fallback is our own canonical domain, used only where there is no browser origin
 * (tests, scripts).
 */
function attributionUrl(): string {
  if (typeof window !== 'undefined' && typeof window.location?.origin === 'string') {
    const origin = window.location.origin;
    if (origin && origin !== 'null') return origin;
  }
  return 'https://aimodeldashboard.com';
}

/** The credit line prepended to every generated snippet. */
export const CONFIG_ATTRIBUTION = `Generated via AI Model Pulse (${attributionUrl()}) — Multi-Provider Fallback Router`;

/**
 * The line-comment prefix for a format, or null when the format has no comment syntax.
 *
 * This is per-format because it is not one decision. Three of these formats emit **pure JSON**
 * (`openai`, `continue`, `cline`), and `//` is not a comment in JSON — it is a syntax error. A
 * watermark that stops the snippet parsing is worse than no watermark, since the whole point of
 * these snippets is that they can be pasted into a working project.
 */
function commentPrefix(format: ConfigFormat): string | null {
  switch (format) {
    case 'python':
    case 'curl':
    case 'litellm':
      return '#';
    case 'cursor':
      // Cursor's block is instructions to read, not a file to parse, and already uses `//`.
      return '//';
    case 'openai':
    case 'continue':
    case 'cline':
      return null;
  }
}

/**
 * Add the credit line to a rendered snippet.
 *
 * Non-JSON formats get a real comment line. JSON formats get a `"//"` **key** instead — valid
 * JSON, and the convention VS Code already uses for comments in its own `.json` settings files,
 * which is the world Continue and Cline live in. A `"//"` key is ignored by any reader that parses
 * the document and reads the keys it knows, which is how all three of these configs are consumed.
 */
function withAttribution(body: string, format: ConfigFormat): string {
  const prefix = commentPrefix(format);
  if (prefix !== null) return `${prefix} ${CONFIG_ATTRIBUTION}\n${body}`;

  const open = body.indexOf('{');
  if (open === -1) return body;
  const entry = `\n  "//": ${JSON.stringify(CONFIG_ATTRIBUTION)},`;
  return `${body.slice(0, open + 1)}${entry}${body.slice(open + 1)}`;
}

/**
 * Render a drop-in config for one model, with the attribution line applied.
 *
 * `fallbacks` is used by `litellm`, which emits a *proxy* config so the failover targets have to
 * be in the file, and by `openai`, whose snippet carries a `fallbacks` array for the same reason.
 * The remaining formats are single-endpoint snippets and ignore it.
 */
export function generateDropinConfig(
  model: AIModel,
  format: ConfigFormat,
  fallbacks: AIModel[] = []
): string {
  return withAttribution(renderConfigBody(model, format, fallbacks), format);
}

function renderConfigBody(
  model: AIModel,
  format: ConfigFormat,
  fallbacks: AIModel[]
): string {
  // The generated snippet pairs `base_url` with an API-key placeholder. Both must name the
  // provider that actually serves the model: for an OpenRouter listing published by OpenAI, the
  // base URL is OpenRouter's, so `YOUR_OPENAI_API_KEY` here would hand the user a config that
  // cannot work. `provider` is only ever emitted as a label, so it follows the same rule.
  const servingId = servingProviderId(model);
  const apiKeyPlaceholder = `YOUR_${servingId.toUpperCase()}_API_KEY`;

  switch (format) {
    case 'openai': {
      // The failover list is the caller's, not a hard-coded pair. It previously named
      // `groq-llama-3.3-70b` and `gemini-2.0-flash-free` — both since shut down by their
      // providers — so the snippet handed the reader two models that cannot be called, which is
      // exactly the kind of stale reference the rest of this app works to avoid.
      const fallbackList = fallbacks.length
        ? `,\n  "fallbacks": [${fallbacks.map((m) => `"${m.id}"`).join(', ')}]`
        : '';

      return `{
  "model": "${model.id}",
  "provider": "${servingId}",
  "base_url": "${model.endpointUrl.replace('/chat/completions', '')}",
  "api_key": "${apiKeyPlaceholder}",
  "temperature": 0.2,
  "max_tokens": 4096,
  "stream": true${fallbackList}
}`;
    }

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
          ? `${model.contextWindow.toLocaleString('en-US')} tokens`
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
      {"role": "user", "content": "Hello from AI Model Pulse!"}
    ],
    "temperature": 0.7,
    "max_tokens": 150
  }'`;

    case 'litellm': {
      // The one format here that keeps working when the upstream fails: the app talks to the
      // proxy, and the proxy retries and fails over on its own. Copying a JSON blob at 2am still
      // requires a redeploy; pointing the app at this proxy does not.
      const chain = [model, ...fallbacks];
      const entryName = (i: number) => (i === 0 ? 'primary' : `fallback-${i}`);

      const entries = chain
        .map((m, i) => {
          const serving = servingProviderId(m);
          return `  - model_name: ${entryName(i)}
    litellm_params:
      model: ${serving}/${toUpstreamModelId(m)}
      api_base: ${m.endpointUrl.replace('/chat/completions', '')}
      api_key: os.environ/${serving.toUpperCase()}_API_KEY`;
        })
        .join('\n');

      const envLines = [...new Set(chain.map((m) => servingProviderId(m).toUpperCase()))]
        .map((id) => `#     export ${id}_API_KEY=sk-...`)
        .join('\n');

      const fallbackList = fallbacks.map((_, i) => `"${entryName(i + 1)}"`).join(', ');
      const routing = fallbacks.length
        ? `  num_retries: 2
  fallbacks: [{ "primary": [${fallbackList}] }]`
        : `  # No alternate was healthy when this was generated, so no fallback list is emitted.
  num_retries: 2`;

      return `# litellm_config.yaml — failover proxy for ${model.name}
#
# Your app talks to this proxy instead of the provider, so an upstream outage never reaches it:
# litellm retries and moves to the next model in the list on its own.
#
# 1. Set the keys referenced below (no secret is written into this file):
${envLines}
# 2. Run the proxy:
#     litellm --config litellm_config.yaml --port 4000
# 3. Point your OpenAI-compatible client at http://localhost:4000/v1

model_list:
${entries}

router_settings:
${routing}`;
    }
  }
}
