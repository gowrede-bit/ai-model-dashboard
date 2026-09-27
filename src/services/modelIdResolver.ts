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
  google: 'https://generativelanguage.googleapis.com/v1beta/openai/models'
};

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
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return null;

    const json = (await response.json()) as { data?: { id?: unknown }[] };
    const ids = Array.isArray(json?.data)
      ? json.data
          .map((entry) => (typeof entry?.id === 'string' ? entry.id : ''))
          .filter((id) => id !== '')
      : [];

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
