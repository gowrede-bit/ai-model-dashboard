/**
 * Reference price import — turning third-party catalogues into exact-lookup entries.
 *
 * ## Where the data comes from
 *
 * Jarvis's price ledger (`data/price_history.db` in the Jarvis project) reads two public
 * catalogues that transcribe vendor-published prices — LiteLLM's
 * `model_prices_and_context_window.json` and models.dev's catalogue — and normalises every
 * figure to USD per 1M tokens on the way in. This module reads the latest day of each and
 * projects them into entries ModelPulse's catalogue can look up by exact model id.
 *
 * ## The two catalogues' key conventions
 *
 * Neither is uniform, and they differ from each other:
 *
 * - **LiteLLM** keys by its own provider slug, bare for OpenAI and Anthropic (`gpt-4o`,
 *   `claude-opus-5`), prefixed for most (`gemini/gemini-2.5-pro`), and *both* for Gemini.
 * - **models.dev** keys by slug too (`openai/gpt-4o`, `groq/llama-3.3-70b-versatile`) and
 *   carries the vendor as a display name in a separate column.
 *
 * The generic rule — strip the slug prefix when the key carries one, otherwise take the key as
 * published — handles every shape in both. The provider maps list only providers ModelPulse
 * can actually discover models for, because an entry nothing can look up is a claim with no
 * reader. Azure is deliberately absent (deployment-named keys — a "match" would be a
 * coincidence) and so is Bedrock (region-qualified ids).
 *
 * ## The matching rule
 *
 * Exact, or nothing. `dashscope/deepseek-v4-flash` becomes `qwen:deepseek-v4-flash` and can
 * only ever attach to a Qwen-rail card whose own endpoint listed that exact id — in which case
 * the DashScope price is the right price for that rail. A near-match is never attempted: two
 * ids that differ by a date suffix are two rows until a source says otherwise.
 *
 * ## Which catalogue wins
 *
 * LiteLLM is the wider transcription (745 entries against models.dev's 217 vendor-direct
 * rows), so it is imported first and models.dev only fills what it lacks. Where both list the
 * same model, the wider catalogue's figure stands — a disagreement between two third parties
 * is not something a third opinion would settle.
 */

/** @typedef {'litellm'|'modelsdev'} ReferenceSourceId */

/**
 * LiteLLM provider slug → the ModelPulse provider whose rail it prices.
 *
 * Only slugs whose rail ModelPulse can discover. Extend when a provider's discovery lands.
 */
export const LITELLM_PROVIDER_MAP = {
  openai: 'openai',
  anthropic: 'anthropic',
  gemini: 'google',
  groq: 'groq',
  xai: 'xai',
  mistral: 'mistral',
  deepseek: 'deepseek',
  dashscope: 'qwen',
  together_ai: 'together',
  nvidia_nim: 'nvidia_nim',
  nebius: 'nebius',
  zai: 'z_ai',
  volcengine: 'volcengine_ark',
  tencent: 'tencent_hunyuan',
  jina_ai: 'jina',
  sambanova: 'sambanova',
  siliconflow: 'siliconflow',
  stepfun: 'stepfun',
  baichuan: 'baichuan',
  modelscope: 'modelscope',
  // Fireworks joined on 2026-12-10, after its chat route was probed directly: it answers 404
  // with "Model not found, inaccessible, and/or not deployed", which is a route that parsed the
  // request and then complained about the model. LiteLLM's keys for this rail are Fireworks'
  // own invocation ids — `accounts/fireworks/models/<name>` — so a row here addresses a model
  // the reader can actually call.
  fireworks_ai: 'fireworks'
};

/**
 * models.dev display provider → the ModelPulse provider whose rail it prices.
 *
 * models.dev names its providers ("OpenAI", "Alibaba") while keying rows by slug, so the map
 * is on the display name and the key's slug is cross-checked against the same set of rails.
 * The display names are as the catalogue publishes them — 'Mistral', not 'Mistral AI'; 'Z.AI',
 * not 'Z.ai' — and 'Zhipu AI' is a separate vendor from 'Z.AI' even though both are Zhipu.
 */
export const MODELSDEV_PROVIDER_MAP = {
  OpenAI: 'openai',
  Anthropic: 'anthropic',
  Google: 'google',
  Groq: 'groq',
  xAI: 'xai',
  Mistral: 'mistral',
  DeepSeek: 'deepseek',
  Alibaba: 'qwen',
  'Alibaba (China)': 'qwen',
  Together: 'together',
  'Together AI': 'together',
  Cohere: 'cohere',
  Perplexity: 'perplexity',
  MiniMax: 'minimax',
  'MiniMax (minimax.io)': 'minimax',
  'MiniMax (minimax.cn)': 'minimax',
  'Moonshot AI': 'moonshot',
  'Moonshot AI (China)': 'moonshot',
  'Z.AI': 'z_ai',
  'Z.AI (China)': 'z_ai',
  'Zhipu AI': 'zhipu'
};

/** The slugs models.dev keys its vendor-direct rows under, for the cross-check. */
const MODELSDEV_SLUGS = new Set([
  'openai',
  'anthropic',
  'google',
  'groq',
  'xai',
  'mistral',
  'deepseek',
  'alibaba',
  'together',
  'cohere',
  'perplexity',
  'minimax',
  'moonshotai',
  'zai'
]);

/** One row as read from the ledger. */
/**
 * @typedef {Object} LedgerRow
 * @property {string} model_key
 * @property {string|null} provider
 * @property {number|null} input_per_m
 * @property {number|null} output_per_m
 * @property {number|null} cache_read_per_m
 * @property {number|null} [context_window]
 * @property {number|null} [max_output]
 * @property {string} observed_on
 */

/** A finite number, or null. Anything else the catalogue sent is not a price. */
function finiteOrNull(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return value;
}

/** A positive token count, or null. */
function positiveIntOrNull(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

/**
 * The model id a catalogue key prices, for the given slug.
 *
 * Strips the slug prefix when the key carries one (`gemini/gemini-2.5-pro` → `gemini-2.5-pro`)
 * and takes the key as published otherwise (bare `gpt-4o` stays `gpt-4o`). LiteLLM's Gemini
 * publishes both shapes, so both forms resolve.
 */
export function stripProviderPrefix(slug, modelKey) {
  const prefix = `${slug}/`;
  return modelKey.startsWith(prefix) ? modelKey.slice(prefix.length) : modelKey;
}

/**
 * Project ledger rows into reference entries.
 *
 * @param {LedgerRow[]} rows one source's latest-day rows
 * @param {'litellm'|'modelsdev'} source which catalogue the rows came from
 * @param {Record<string, Object>} [into] entries already projected, to fill without overwriting
 * @returns {{ entries: Record<string, Object>, skipped: number, filled: number, conflicts: string[], unmapped: Array<Object> }}
 *   `unmapped` holds the rows whose rail the app cannot call — kept, dated and sourced, for
 *   the site's index of known-but-not-callable models.
 */
export function toReferenceEntries(rows, source, into = {}) {
  const entries = { ...into };
  const conflicts = [];
  const unmapped = [];
  let skipped = 0;
  let filled = 0;

  for (const row of rows) {
    if (typeof row.model_key !== 'string' || row.model_key === '') {
      skipped += 1;
      continue;
    }

    // LiteLLM maps by its provider slug; models.dev maps by the vendor display name and
    // cross-checks the key's slug, because its rows are keyed by slug but labelled by name.
    let providerId;
    let slug;
    if (source === 'litellm') {
      slug = row.provider;
      providerId = slug ? LITELLM_PROVIDER_MAP[slug] : undefined;
    } else {
      const keySlug = row.model_key.includes('/') ? row.model_key.slice(0, row.model_key.indexOf('/')) : '';
      providerId = MODELSDEV_PROVIDER_MAP[row.provider];
      slug = keySlug;
      // A display name that maps, with a key slug that is not one of this catalogue's
      // vendor-direct slugs, is a gateway row wearing a vendor's name — skip it.
      if (providerId && keySlug && !MODELSDEV_SLUGS.has(keySlug)) providerId = undefined;
    }

    // An unmapped provider is one ModelPulse cannot discover — skip it rather than guess which
    // rail it prices.
    if (!providerId) {
      skipped += 1;
      // …but do not throw the row away. These are the models on rails the app cannot call:
      // Bedrock's region-qualified ids, Azure's deployment names, Replicate's model versions,
      // and the rails that publish an OpenAI-compatible route the app has no adapter for.
      // They are real models with real published prices, and the site's own index of
      // "known but not callable" is built from exactly these rows.
      //
      // A row whose *provider name* maps but whose key slug is a gateway's is NOT one of them:
      // that is a gateway row wearing a vendor's name, and it is recorded as such rather than
      // as a rail the app cannot call.
      if (source === 'litellm' && typeof slug === 'string' && slug !== '') {
        unmapped.push({
          source,
          modelKey: row.model_key,
          catalogueProvider: slug,
          input: finiteOrNull(row.input_per_m),
          output: finiteOrNull(row.output_per_m),
          contextWindow: positiveIntOrNull(row.context_window),
          maxOutput: positiveIntOrNull(row.max_output),
          observedOn: row.observed_on
        });
      }
      continue;
    }

    const modelId = stripProviderPrefix(slug, row.model_key);
    const key = `${providerId}:${modelId}`;
    const entry = {
      source,
      modelKey: row.model_key,
      catalogueProvider: row.provider ?? slug,
      input: finiteOrNull(row.input_per_m),
      output: finiteOrNull(row.output_per_m),
      cacheRead: finiteOrNull(row.cache_read_per_m),
      contextWindow: positiveIntOrNull(row.context_window),
      maxOutput: positiveIntOrNull(row.max_output),
      observedOn: row.observed_on
    };

    const existing = entries[key];
    if (!existing) {
      entries[key] = entry;
      filled += 1;
      continue;
    }

    if (existing.source === source) {
      // One catalogue publishing one model twice — LiteLLM's Gemini lists both `gemini/x`
      // and a bare `x`. The explicitly prefixed form wins, deterministically, and a
      // disagreement between the two is recorded rather than silently resolved.
      const existingPrefixed = existing.modelKey.startsWith(`${existing.catalogueProvider}/`);
      const incomingPrefixed = row.model_key.startsWith(`${slug}/`);
      if (existing.input !== entry.input || existing.output !== entry.output) {
        conflicts.push(`${key}: ${source}(${existing.modelKey}) vs ${source}(${row.model_key})`);
      }
      if (existingPrefixed === incomingPrefixed) continue;
      if (incomingPrefixed) entries[key] = entry;
      continue;
    }

    // A second catalogue only fills gaps. Where both list the same model the wider
    // catalogue's figure stands; a disagreement is recorded, never resolved by a third
    // opinion.
    if (existing.input !== entry.input || existing.output !== entry.output) {
      conflicts.push(`${key}: ${existing.source}(${existing.modelKey}) vs ${source}(${row.model_key})`);
    }
  }

  return { entries, skipped, filled, conflicts, unmapped };
}
