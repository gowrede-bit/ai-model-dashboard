/**
 * The proxy's gateway table — which upstream a request can be routed to, and how to speak to it.
 *
 * This is Stage 1's routing substrate. It exists as server-side data rather than a client file for
 * the same reason `inferenceMeasure.mjs` does: the fallback loop has to run where the keys are,
 * not where the page is. There are now three HTTP surfaces on this machine (app `/api/*`,
 * accounts `/auth-api/*`, assistant `/assistant-api/*`), and this is the fourth prefix: `/v1/*`.
 *
 * ## Dialects
 *
 * A gateway is reached in one of three wire dialects:
 *
 *  - `openai`    — OpenAI chat completions. The overwhelming majority, *including both local
 *                  runtimes* (Ollama and LM Studio expose an OpenAI-compatible endpoint).
 *  - `anthropic` — the Messages API. Different envelope: system is a parameter, content is
 *                  blocks, tool calls are `tool_use`, auth is `x-api-key` not Bearer.
 *  - `gemini`    — Google's `generateContent`. Contents use `user`/`model` roles, system is a
 *                  `systemInstruction`, images are `inlineData` parts.
 *
 * Everything else about a gateway — name, key requirement — is metadata for the error messages
 * and the `/v1/models` listing, not routing logic.
 *
 * ## What is deliberately NOT here
 *
 * `EXCLUDED_CHAT_GATEWAYS` records every monitored gateway that serves no OpenAI-shaped chat
 * endpoint, with the reason. Leaving it implicit would make a 400 on `amazon/...` look like an
 * oversight; naming it makes it a decision. Replicate and Bedrock need a request-signing dialect
 * of their own; Vertex and OCI need OAuth; Cloudflare AI Gateway is OpenAI-shaped but needs a
 * per-account URL segment. None block Stage 1: the user's fallback chains are built from OpenAI,
 * Anthropic, Gemini and the local runtimes anyway.
 */

/** The dialects this proxy can speak. Anything else is routed nowhere. */
export const DIALECTS = ['openai', 'anthropic', 'gemini'];

/**
 * Every gateway the proxy can route to, keyed by the id used before the `/` in a model spec.
 *
 * `chatBaseUrl` is the **base** for chat requests; each dialect appends its own path
 * (`/chat/completions` for `openai`, `/v1/messages` for anthropic, `/models/{id}:generateContent`
 * for gemini) so the two never drift.
 *
 * A `keyPlaceholder` marks gateways that need no credential — both local runtimes ignore whatever
 * `Authorization` header arrives, but the header is still sent rather than omitted, because some
 * proxies between here and there mishandle a missing one.
 */
export const GATEWAYS = {
  /* ── First-party ─────────────────────────────────────────────────────────── */
  openai: { name: 'OpenAI', dialect: 'openai', chatBaseUrl: 'https://api.openai.com/v1' },
  anthropic: { name: 'Anthropic', dialect: 'anthropic', chatBaseUrl: 'https://api.anthropic.com' },
  google: { name: 'Google AI Studio', dialect: 'gemini', chatBaseUrl: 'https://generativelanguage.googleapis.com/v1beta' },

  /* ── OpenAI-compatible clouds ────────────────────────────────────────────── */
  groq: { name: 'GroqCloud', dialect: 'openai', chatBaseUrl: 'https://api.groq.com/openai/v1' },
  deepseek: { name: 'DeepSeek', dialect: 'openai', chatBaseUrl: 'https://api.deepseek.com/v1' },
  openrouter: { name: 'OpenRouter', dialect: 'openai', chatBaseUrl: 'https://openrouter.ai/api/v1' },
  mistral: { name: 'Mistral', dialect: 'openai', chatBaseUrl: 'https://api.mistral.ai/v1' },
  together: { name: 'Together', dialect: 'openai', chatBaseUrl: 'https://api.together.xyz/v1' },
  perplexity: { name: 'Perplexity', dialect: 'openai', chatBaseUrl: 'https://api.perplexity.ai' },
  nvidia_nim: { name: 'NVIDIA NIM', dialect: 'openai', chatBaseUrl: 'https://integrate.api.nvidia.com/v1' },
  minimax: { name: 'MiniMax', dialect: 'openai', chatBaseUrl: 'https://api.minimaxi.com/v1' },
  xai: { name: 'xAI', dialect: 'openai', chatBaseUrl: 'https://api.x.ai/v1' },
  qwen: { name: 'Qwen (DashScope)', dialect: 'openai', chatBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1' },
  microsoft: { name: 'GitHub Models', dialect: 'openai', chatBaseUrl: 'https://models.inference.ai.azure.com' },
  cohere: { name: 'Cohere', dialect: 'openai', chatBaseUrl: 'https://api.cohere.com/compatibility/v1' },
  zhipu: { name: 'Zhipu (Z.ai)', dialect: 'openai', chatBaseUrl: 'https://open.bigmodel.cn/api/paas/v4' },
  moonshot: { name: 'Moonshot (Kimi)', dialect: 'openai', chatBaseUrl: 'https://api.moonshot.cn/v1' },
  yi: { name: 'Lingyiwanwu (Yi)', dialect: 'openai', chatBaseUrl: 'https://api.lingyiwanwu.com/v1' },
  deepinfra: { name: 'DeepInfra', dialect: 'openai', chatBaseUrl: 'https://api.deepinfra.com/v1/openai' },
  huggingface: { name: 'Hugging Face Router', dialect: 'openai', chatBaseUrl: 'https://router.huggingface.co/v1' },
  novita: { name: 'Novita', dialect: 'openai', chatBaseUrl: 'https://api.novita.ai/v3/openai' },
  modelscope: { name: 'ModelScope', dialect: 'openai', chatBaseUrl: 'https://api-inference.modelscope.cn/v1' },
  featherless: { name: 'Featherless', dialect: 'openai', chatBaseUrl: 'https://api.featherless.ai/v1' },
  sambanova: { name: 'SambaNova', dialect: 'openai', chatBaseUrl: 'https://api.sambanova.ai/v1' },
  fireworks: { name: 'Fireworks', dialect: 'openai', chatBaseUrl: 'https://api.fireworks.ai/inference/v1' },
  cerebras: { name: 'Cerebras', dialect: 'openai', chatBaseUrl: 'https://api.cerebras.ai/v1' },
  siliconflow: { name: 'SiliconFlow', dialect: 'openai', chatBaseUrl: 'https://api.siliconflow.cn/v1' },
  z_ai: { name: 'Z.ai', dialect: 'openai', chatBaseUrl: 'https://api.z.ai/api/paas/v4' },
  volcengine_ark: { name: 'Volcengine Ark', dialect: 'openai', chatBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3' },
  tencent_hunyuan: { name: 'Tencent Hunyuan', dialect: 'openai', chatBaseUrl: 'https://api.hunyuan.cloud.tencent.com/v1' },
  baidu_qianfan: { name: 'Baidu Qianfan', dialect: 'openai', chatBaseUrl: 'https://qianfan.baidubce.com/v2' },
  stepfun: { name: 'StepFun', dialect: 'openai', chatBaseUrl: 'https://api.stepfun.com/v1' },
  parasail: { name: 'Parasail', dialect: 'openai', chatBaseUrl: 'https://api.parasail.io/v1' },
  hyperbolic: { name: 'Hyperbolic', dialect: 'openai', chatBaseUrl: 'https://api.hyperbolic.xyz/v1' },
  baichuan: { name: 'Baichuan', dialect: 'openai', chatBaseUrl: 'https://api.baichuan-ai.com/v1' },
  nebius: { name: 'Nebius Token Factory', dialect: 'openai', chatBaseUrl: 'https://api.tokenfactory.nebius.com/v1' },

  /* ── Local runtimes (OpenAI-shaped, no credential) ───────────────────────── */
  ollama: {
    name: 'Ollama',
    dialect: 'openai',
    chatBaseUrl: 'http://localhost:11434/v1',
    keyPlaceholder: 'ollama'
  },
  lmstudio: {
    name: 'LM Studio',
    dialect: 'openai',
    chatBaseUrl: 'http://127.0.0.1:1234/v1',
    keyPlaceholder: 'lmstudio'
  }
};

/**
 * Gateways the monitor tracks that Stage 1 deliberately does not proxy, and why.
 *
 * Kept beside the table so coverage is reviewable in one read: a request naming any of these
 * gets an explanation, not a bare 400.
 */
export const EXCLUDED_CHAT_GATEWAYS = {
  amazon: 'Bedrock uses SigV4 request signing, not a bearer header.',
  replicate: 'Replicate is a job API (create prediction, then poll), not a chat endpoint.',
  google_vertex: 'Vertex AI uses Google OAuth tokens, not an API key.',
  oracle_oci: 'OCI Generative AI uses its own request signing.',
  ibm: 'watsonx.ai uses IAM tokens and a different envelope.',
  cloudflare: 'OpenAI-shaped, but the base URL needs your account id.',
  jina: 'Embeddings-first; no chat-completions surface.',
  voyage: 'Embeddings only.',
  deepgram: 'Speech-to-text only.',
  elevenlabs: 'Text-to-speech only.',
  assemblyai: 'Speech-to-text only.',
  stability: 'Image generation only.',
  blackforestlabs: 'Image generation only.'
};

/** Gateway ids in a stable order, for listings and for "did you mean" suggestions. */
export const CHAT_GATEWAY_IDS = Object.freeze(Object.keys(GATEWAYS));

/** The gateway table entry for an id, or null. */
export function gatewayFor(gatewayId) {
  if (typeof gatewayId !== 'string') return null;
  return GATEWAYS[gatewayId.trim().toLowerCase()] ?? null;
}

/** True when the id names a gateway this proxy can route to. */
export function isGatewayId(gatewayId) {
  return gatewayFor(gatewayId) !== null;
}

/** Message listing the ids a caller can use — the shape every bad-spec error needs. */
export function gatewayIdHint() {
  return `Known gateways: ${CHAT_GATEWAY_IDS.join(', ')}.`;
}

/**
 * Parse one model spec into the gateway that serves it and the id that gateway expects.
 *
 * The rule that matters: the part before the first `/` is treated as a gateway **only when it
 * names one**. OpenRouter model ids (`meta-llama/llama-4-maverick`) contain a slash and must
 * survive intact, so `openrouter/meta-llama/llama-4-maverick` still parses (head is a gateway)
 * while `meta-llama/llama-4-maverick` with a default gateway keeps its full id.
 *
 * A leading `models/` is stripped only for Gemini, whose API accepts both spellings and whose
 * docs use the long one.
 */
export function parseModelSpec(spec, defaultGatewayId = null) {
  const text = typeof spec === 'string' ? spec.trim() : '';
  if (text === '') {
    throw new Error(`A model spec is required — "gateway/model", e.g. "anthropic/claude-sonnet-4-5". ${gatewayIdHint()}`);
  }

  const slash = text.indexOf('/');
  if (slash > 0) {
    const head = text.slice(0, slash);
    if (isGatewayId(head)) {
      return { gatewayId: head.toLowerCase(), modelId: text.slice(slash + 1), spec: text };
    }
  }

  const fallbackGateway = typeof defaultGatewayId === 'string' ? defaultGatewayId.trim().toLowerCase() : '';
  if (fallbackGateway !== '' && isGatewayId(fallbackGateway)) {
    const modelId = gatewayFor(fallbackGateway).dialect === 'gemini' ? text.replace(/^models\//, '') : text;
    return { gatewayId: fallbackGateway, modelId, spec: `${fallbackGateway}/${modelId}` };
  }

  throw new Error(
    `"${text}" does not name a gateway. Use "gateway/model" (e.g. "openai/gpt-4o") or pass a default \`gateway\`. ${gatewayIdHint()}`
  );
}

/** The chat endpoint an upstream request goes to. One function per dialect, resolved by name. */
export function chatEndpoint(gatewayId, modelId) {
  const gateway = gatewayFor(gatewayId);
  if (!gateway) throw new Error(`Unknown gateway "${gatewayId}".`);
  const model = encodeURIComponent(modelId);

  switch (gateway.dialect) {
    case 'anthropic':
      return `${gateway.chatBaseUrl}/v1/messages`;
    case 'gemini':
      return `${gateway.chatBaseUrl}/models/${model}:generateContent`;
    default:
      return `${gateway.chatBaseUrl}/chat/completions`;
  }
}
