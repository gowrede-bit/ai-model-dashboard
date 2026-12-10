import type { AIModel, ProviderId } from '../types/model';
import { toUpstreamModelId, servingProviderId } from './apiProber';

/**
 * Resolving the id a provider actually expects.
 *
 * The catalogue's ids are **internal labels, not provider model ids**. `groq-llama-3.3-70b` is not
 * a Groq model id, and `deepseek-v3-direct` is not a DeepSeek one — sending them straight through
 * yields "model not found" for almost every model. Verified against the providers' own lists:
 * NVIDIA does not publish `llama-3.3-70b`, `deepseek-r1` or `llama-3.1-405b` at all.
 *
 * So when a provider publishes a model list, prefer a match from it. The browser can fetch these
 * with the user's own key, which means the ids come from the provider rather than from us.
 */

/**
 * OpenAI-compatible `/models` endpoints. Verified: NVIDIA and OpenRouter answer without auth.
 *
 * Exported because the local measurement service resolves ids the same way, from Node. It is
 * handed this map rather than keeping a copy, so the browser and the service can never disagree
 * about which list a provider publishes.
 */
export const PROVIDER_MODELS_URLS: Partial<Record<ProviderId, string>> = {
  openai: 'https://api.openai.com/v1/models',
  groq: 'https://api.groq.com/openai/v1/models',
  deepseek: 'https://api.deepseek.com/v1/models',
  mistral: 'https://api.mistral.ai/v1/models',
  xai: 'https://api.x.ai/v1/models',
  qwen: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/models',
  zhipu: 'https://open.bigmodel.cn/api/paas/v4/models',
  together: 'https://api.together.xyz/v1/models',
  nvidia_nim: 'https://integrate.api.nvidia.com/v1/models',
  openrouter: 'https://openrouter.ai/api/v1/models',
  // Google's *native* endpoint, not the OpenAI-compatible surface. `/v1beta/openai/models` does not
  // exist — a GET and a POST both return 404, and a POST to a deliberately fake sibling path
  // (`/v1beta/openai/nonexistent`) returns the same 404, while the known-good
  // `/v1beta/openai/chat/completions` returns 400. So the route is genuinely absent, not
  // method-gated. Verified by curl, 2026-10-15. The native route answers `400 API key not valid`
  // to a bad key, i.e. it exists and is auth-gated — which is why Google discovery yielded nothing
  // even for a user holding a valid key.
  google: 'https://generativelanguage.googleapis.com/v1beta/models',
  // Anthropic's Models API. Answers `{ data: [{ id, display_name, max_input_tokens, max_tokens,
  // line }] }`, which the shared `{ data: [{ id }] }` parser already reads. Two headers are
  // mandatory and neither is `Authorization`: `anthropic-version` (a request without it is a
  // 400 — verified by curl 2026-10-17) and `x-api-key`. Verified against the vault key: 200 with
  // both, and `access-control-allow-origin: *` when the browser-access header is also sent.
  anthropic: 'https://api.anthropic.com/v1/models',
  deepinfra: 'https://api.deepinfra.com/v1/openai/models',
  huggingface: 'https://router.huggingface.co/v1/models',
  novita: 'https://api.novita.ai/v3/openai/models',
  jina: 'https://api.jina.ai/v1/models',
  modelscope: 'https://api-inference.modelscope.cn/v1/models',
  // Providers whose `/models` route is confirmed to exist but is auth-gated: each answered 401 to
  // an anonymous curl (not 404), so the path is real and discovery will populate the moment a key
  // for it lands in the vault. Verified by curl, 2026-10-17. They stay at zero models until then —
  // which is the honest state, and better than having no path at all.
  fireworks: 'https://api.fireworks.ai/inference/v1/models',
  // Cerebras' list answers 403 to an anonymous caller rather than 401 — it completes the round
  // trip and refuses — so the path is real and discovery fills in as soon as a key lands in the
  // vault. Verified 2026-12-10.
  cerebras: 'https://api.cerebras.ai/v1/models',
  siliconflow: 'https://api.siliconflow.cn/v1/models',
  hyperbolic: 'https://api.hyperbolic.xyz/v1/models',
  nebius: 'https://api.studio.nebius.com/v1/models',
  stepfun: 'https://api.stepfun.com/v1/models',
  z_ai: 'https://open.bigmodel.cn/api/paas/v4/models',
  volcengine_ark: 'https://ark.cn-beijing.volces.com/api/v3/models',
  tencent_hunyuan: 'https://api.hunyuan.cloud.tencent.com/v1/models',
  stability: 'https://api.stability.ai/v1/models',
  baichuan: 'https://api.baichuan-ai.com/v1/models',
  oracle_oci:
    'https://inference.generativeai.us-chicago-1.oci.oraclecloud.com/20231130/models',
  replicate: 'https://api.replicate.com/v1/models'
};

/**
 * Providers that authenticate with a header other than `Authorization: Bearer`.
 *
 * Google's native API reads a Bearer token as OAuth and answers `401 Expected OAuth2 access token`,
 * so a Gemini API key sent that way never works — which is why the survey found Google yielding
 * nothing. It expects `x-goog-api-key`, which returns `400 API key not valid` for a bad key, i.e.
 * the header was read. Verified by curl, 2026-10-15. Providers absent here use Bearer.
 */
const API_KEY_HEADER: Partial<Record<ProviderId, string>> = {
  google: 'x-goog-api-key',
  anthropic: 'x-api-key'
};

/**
 * Headers a provider requires in addition to its credential.
 *
 * Anthropic needs two: `anthropic-version` on every request (omitting it is a 400, not a
 * default), and `anthropic-dangerous-direct-browser-access`, which is what makes the API return
 * CORS headers to a page rather than only to a server. Both are static, so they belong here
 * rather than in a call site.
 */
const EXTRA_HEADERS: Partial<Record<ProviderId, Record<string, string>>> = {
  anthropic: {
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true'
  }
};

/**
 * Pull model ids out of either list shape.
 *
 * OpenAI-compatible endpoints return `{ data: [{ id }] }`. Google's native endpoint returns
 * `{ models: [{ name: 'models/gemini-…' }] }`, where the id is the `name` with its `models/`
 * prefix stripped. Both are accepted rather than branching at the call site, so a provider that
 * changes shape degrades to "no ids" instead of throwing.
 */
export function extractModelIds(json: unknown): string[] {
  const body = json as { data?: { id?: unknown }[]; models?: { name?: unknown }[] };
  const raw = Array.isArray(body?.data)
    ? body.data.map((entry) => (typeof entry?.id === 'string' ? entry.id : ''))
    : Array.isArray(body?.models)
      ? body.models.map((entry) =>
          typeof entry?.name === 'string' ? entry.name.replace(/^models\//, '') : ''
        )
      : [];
  return raw.filter((id) => id !== '');
}

/** A provider's model list is stable within a session, so fetch it at most once. */
const modelListCache = new Map<ProviderId, string[]>();

/** Test hook — the cache would otherwise leak between cases. */
export function clearModelListCache(): void {
  modelListCache.clear();
}

/**
 * Lowercase and strip every separator, so `llama-3.3-70b`, `llama_3.3_70b` and
 * `models/llama-3.3-70b` all compare equal. Google prefixes its ids with `models/`.
 */
export function normaliseModelId(id: string): string {
  return id.toLowerCase().replace(/^models\//, '').replace(/[^a-z0-9]/g, '');
}

/** The provider's own model list, or null when it has none, the call failed, or it returned none. */
export async function fetchProviderModelIds(
  providerId: ProviderId,
  apiKey: string
): Promise<string[] | null> {
  const cached = modelListCache.get(providerId);
  if (cached) return cached;

  const url = PROVIDER_MODELS_URLS[providerId];
  if (!url) return null;

  try {
    // A keyless endpoint is asked with no Authorization header at all rather than an empty
    // `Bearer ` — some vendors reject the malformed form, and these lists answer 200 anonymously
    // (verified by curl, 2026-10-15).
    //
    // Google is the exception to `Authorization: Bearer`: its native API reads that header as
    // OAuth and answers `401 Expected OAuth2 access token`, so a key sent that way never works.
    // It expects `x-goog-api-key`, which returns `400 API key not valid` for a bad key — i.e. the
    // header was read. Verified by curl, 2026-10-15.
    const headerName = API_KEY_HEADER[providerId];
    const headers: Record<string, string> = {
      ...(EXTRA_HEADERS[providerId] ?? {}),
      ...(!apiKey
        ? {}
        : headerName
          ? { [headerName]: apiKey }
          : { Authorization: `Bearer ${apiKey}` })
    };

    const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;

    const ids = extractModelIds(await response.json());
    if (ids.length === 0) return null;
    modelListCache.set(providerId, ids);
    return ids;
  } catch {
    // A missing list is not fatal — we fall back to the derived id and let the provider judge it.
    return null;
  }
}

export type IdResolution =
  /** An id we set by hand, or matched from the provider's own list. */
  | { kind: 'explicit' | 'resolved'; id: string }
  /** No list available; the derived id is our best guess and the provider will judge it. */
  | { kind: 'derived'; id: string }
  /** A list was available but nothing matched safely. */
  | { kind: 'unresolved'; id: string; candidates: string[] };

/**
 * Work out which id to send.
 *
 * Matching is deliberately strict: an exact normalised match, or a containment that is *unique*.
 * Anything looser risks silently measuring a different model and attributing its numbers to this
 * one — a worse outcome than failing, and precisely the class of error this project exists to
 * avoid. When nothing matches safely, the real candidates are returned so they can be shown.
 */
export async function resolveUpstreamModelId(
  model: AIModel,
  apiKey: string
): Promise<IdResolution> {
  // An explicit id always wins — it is the escape hatch for anything the heuristics get wrong.
  if (model.upstreamModelId) return { kind: 'explicit', id: model.upstreamModelId };

  const derived = toUpstreamModelId(model);
  // The list to match against is the **serving** provider's, not the publisher's. A registry
  // listing like `openai/gpt-4o-mini` is OpenRouter's id for an OpenAI model; asking OpenAI's
  // list about it can never match, and the derived id is only valid at OpenRouter anyway.
  const available = await fetchProviderModelIds(servingProviderId(model), apiKey);
  if (!available) return { kind: 'derived', id: derived };

  const target = normaliseModelId(derived);
  if (target === '') return { kind: 'derived', id: derived };

  const exact = available.find((id) => normaliseModelId(id) === target);
  if (exact) return { kind: 'resolved', id: exact };

  const containing = available.filter((id) => normaliseModelId(id).includes(target));
  if (containing.length === 1) return { kind: 'resolved', id: containing[0] };

  return {
    kind: 'unresolved',
    id: derived,
    candidates: (containing.length > 0 ? containing : available).slice(0, 8)
  };
}
