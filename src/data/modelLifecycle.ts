import type {
  AIModel,
  ModelAvailability,
  ModelLifecycle
} from '../types/model';

/**
 * The lifecycle decisions for curated entries.
 *
 * Kept apart from `modelsData.ts` for one reason: retirement is a **product decision**, and it
 * should be reviewable as a short list rather than buried in 2,000 lines of model specifications.
 * The catalogue stays a catalogue; this file says which rows are still callable and what a reader
 * should use instead.
 *
 * A model with no entry here is active unless its `status` says `deprecated` (the old field still
 * exists for component compatibility). Registry-sourced models are likewise active by default:
 * they arrived from a provider's current model list, which is evidence of existence that a
 * hand-written row does not have.
 */
export interface LifecycleOverride {
  lifecycle: ModelLifecycle;
  availability?: ModelAvailability;
  deprecatedAt?: string;
  retiredAt?: string;
  /**
   * True when the publisher never offered this row at all.
   *
   * A different fact from a deprecation, and the two must not be presented as the same thing.
   * A deprecation says "we served this and we are stopping"; this says "we never served it".
   * The NVIDIA rows are the worked example: their ids never matched anything NVIDIA publishes,
   * so there is no announcement, no date and no migration — there is only a catalogue row
   * that was wrong.
   *
   * It is a field rather than a phrase to look for in the status message, because the message
   * is prose written for a reader and its wording is not a data format.
   */
  neverOffered?: boolean;
  /**
   * A **future** removal date the publisher has announced.
   *
   * Separate from `retiredAt`, which is a past fact, and from `deprecatedAt`, which is the
   * announcement. OpenAI deprecated the GPT-4 series on 2026-10-14 with removal announced for
   * 2027-01-14 — a date that had not arrived when the catalogue was checked, so calling it
   * "retired" would be a false statement about a model that still answers.
   */
  retiresAt?: string;
  successorId?: string;
  successorLabel?: string;
  lastVerified?: string;
  statusMessage?: string;
  lifecycleNote?: string;
}

const ANTHROPIC_VERIFIED = '2026-10-17';
const PUBLISHER_VERIFIED = '2026-10-06';
/** The date the publisher fact-check pass read every provider's own pages. */
const PUBLISHER_AUDITED = '2026-10-21';

export const MODEL_LIFECYCLE: Record<string, LifecycleOverride> = {
  // ── Confirmed retired or shut down ───────────────────────────────────────────────────────
  'claude-3-5-sonnet': {
    lifecycle: 'retired',
    retiredAt: '2025-10-28',
    successorId: 'claude-sonnet-5-5',
    lastVerified: PUBLISHER_VERIFIED,
    statusMessage: 'Retired by Anthropic on 2025-10-28 — the API rejects requests. Replacement: Claude Sonnet 5.5.'
  },
  'claude-3-5-haiku': {
    lifecycle: 'retired',
    retiredAt: '2026-02-19',
    // The publisher's original replacement was Haiku 4.5; that model is itself approaching its
    // retirement window, so the current equivalent is the better migration target.
    successorId: 'claude-haiku-5-5',
    lastVerified: PUBLISHER_VERIFIED,
    statusMessage: 'Retired by Anthropic on 2026-02-19 — the API rejects requests. Replacement: Claude Haiku 5.5.'
  },
  'o1-preview': {
    lifecycle: 'retired',
    retiredAt: '2025-07-28',
    successorLabel: 'OpenAI o3',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage: 'Shut down by OpenAI on 2025-07-28. Replacement: o3.'
  },
  // Deprecated on 2026-10-14 with removal announced for 2027-01-14. Still callable, so it is
  // `deprecated` rather than `retired`, and the future date is `retiresAt` because `retiredAt`
  // means a removal that has already happened.
  'gpt-4o': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-10-14',
    retiresAt: '2027-01-14',
    successorId: 'gpt-6-luna',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Deprecated by OpenAI on 2026-10-14 — removed from the API on 2027-01-14. OpenAI names gpt-6-luna as the replacement.'
  },
  'gpt-4o-mini': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-10-14',
    retiresAt: '2027-01-14',
    successorId: 'gpt-6-luna',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Deprecated by OpenAI on 2026-10-14 — removed from the API on 2027-01-14. OpenAI names gpt-6-luna as the replacement.'
  },
  'groq-deepseek-r1-70b': {
    lifecycle: 'retired',
    retiredAt: '2025-10-02',
    successorId: 'deepseek-v4-pro',
    successorLabel: 'DeepSeek V4 Pro (Groq also names gpt-oss-120b)',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage: 'Shut down by Groq on 2025-10-02. Groq names llama-3.3-70b-versatile or openai/gpt-oss-120b as replacements.'
  },
  // xAI publishes exactly one Grok retirement notice — 2026-05-15 — and grok-2 is not on it.
  // The model is simply absent from xAI's model, pricing and rate-limit pages, with no
  // published shutdown date. "Unverified" is the honest state: it is not served as a current
  // model, but no publisher statement says when it went away.
  'grok-2': {
    lifecycle: 'unverified',
    successorId: 'grok-4.7',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Not listed in xAI’s current model, pricing or rate-limit pages (checked 2026-10-21). xAI publishes no shutdown date for grok-2 — its one published Grok retirement notice, 2026-05-15, does not name it. The current lineup is Grok 4.x.'
  },
  // Mistral's own card says "Deprecated" and names Mistral Medium 3.5 as the replacement. Its
  // overview table also lists a 2026-05-31 retirement date — a date already in the past, which
  // is why the catalogue keeps the row visible with both dates rather than claiming one.
  'mistral-large-2': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-02-27',
    retiredAt: '2026-05-31',
    successorLabel: 'Mistral Medium 3.5',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Mistral marks mistral-large-2411 (Mistral Large 2.1) as deprecated since 2026-02-27 and names Mistral Medium 3.5 as the replacement. Mistral’s overview table also lists a 2026-05-31 retirement date, which has passed.'
  },
  'codestral-2501': {
    lifecycle: 'retired',
    retiredAt: '2025-11-30',
    successorLabel: 'Codestral 25.08',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Retired by Mistral on 2025-11-30 — requests to its identifiers now fail with a 404. Replacement: Codestral 25.08.'
  },
  'deepseek-v3-direct': {
    lifecycle: 'retired',
    retiredAt: '2026-07-24',
    successorId: 'deepseek-flash',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Retired — DeepSeek now serves deepseek-flash and deepseek-v4-pro. The legacy names deepseek-chat and deepseek-reasoner were retired on 2026-07-24. Replacement: DeepSeek Flash.'
  },
  'deepseek-r1-direct': {
    lifecycle: 'retired',
    retiredAt: '2026-07-24',
    successorId: 'deepseek-v4-pro',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Retired — DeepSeek now serves deepseek-flash and deepseek-v4-pro. The legacy names deepseek-chat and deepseek-reasoner were retired on 2026-07-24. Replacement: DeepSeek V4 Pro.'
  },

  // ── Catalogue rows that do not match the provider's current model list ───────────────────
  // These are not "recently retired": the ids never matched anything NVIDIA serves on its
  // hosted API, so they were never measurable there. Keeping them active would advertise
  // models the provider does not serve.
  //
  // The wording is deliberately narrow. NVIDIA's NIM documentation *does* list Llama 3.3 70B,
  // DeepSeek-R1 and Llama 3.1 405B — as self-hosted container models, which is a different
  // thing from an endpoint you can call with a key. The claim these rows need to support is
  // "NVIDIA hosts no endpoint for this", not "NVIDIA has never heard of it".
  'nemo-3-ultra': {
    lifecycle: 'retired',
    neverOffered: true,
    successorLabel: 'NVIDIA Nemotron 3 Ultra 550B A55B (nvidia/nemotron-3-ultra-550b-a55b)',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'No hosted NVIDIA NIM endpoint — the id and display name disagree, and NVIDIA publishes no matching model. NVIDIA’s nearest published model is nvidia/nemotron-3-ultra-550b-a55b, which it serves at up to 1M context.'
  },
  'llama-3.3-70b-nim': {
    lifecycle: 'retired',
    neverOffered: true,
    // Together's own replacement for Llama 3.3 70B Turbo. It used to point at the Together
    // Llama 3.3 row, which Together removes from serverless on 2026-10-22 — a successor that
    // is itself going away is not a successor.
    successorId: 'together-muse-glimmer-30b',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'No hosted NVIDIA NIM endpoint for Llama 3.3 70B. NVIDIA publishes meta/llama-3.3-70b-instruct as a self-hosted NIM container only. Replacement: Meta Muse Glimmer 30B on Together.'
  },
  'deepseek-r1-nim': {
    lifecycle: 'retired',
    neverOffered: true,
    successorId: 'deepseek-v4-pro',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'No hosted NVIDIA NIM endpoint for DeepSeek-R1. NVIDIA publishes deepseek-ai/deepseek-r1 as a self-hosted NIM container only, and now hosts deepseek-v4.1-flash. Replacement: DeepSeek V4 Pro.'
  },
  'llama-3.1-405b-nim': {
    lifecycle: 'retired',
    neverOffered: true,
    // Closest live entry in the catalogue, and the one Groq itself names as the replacement for
    // the Llama 3.3 70B it ended on its free and developer tiers.
    successorId: 'groq-gpt-oss-120b',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'No hosted NVIDIA NIM endpoint for Llama 3.1 405B. NVIDIA publishes meta/llama-3.1-405b-instruct as a self-hosted NIM container only. Closest live entry: GPT-OSS 120B on Groq.'
  },

  // ── Deprecated, still callable or restricted ─────────────────────────────────────────────
  'claude-sonnet-4-5': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-09-30',
    retiresAt: '2026-11-30',
    successorId: 'claude-sonnet-5-5',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage: 'Deprecated by Anthropic on 2026-09-30 — retires 2026-11-30. Replacement: Claude Sonnet 5.5.'
  },
  'groq-llama-3.3-70b': {
    lifecycle: 'deprecated',
    availability: 'enterprise',
    deprecatedAt: '2026-08-16',
    // The date Groq's own table gives as the shutdown date for free and developer usage.
    retiresAt: '2026-08-16',
    // Groq's own named replacement for the model it ended on its free and developer tiers.
    successorId: 'groq-gpt-oss-120b',
    successorLabel: 'GPT-OSS 120B (Groq also names qwen/qwen3.6-27b)',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Groq ended free and developer-tier access on 2026-08-16; enterprise contracts are unaffected. Groq names openai/gpt-oss-120b and qwen/qwen3.6-27b as the replacements, and publishes no per-token price for it.'
  },
  'command-r-plus': {
    lifecycle: 'deprecated',
    deprecatedAt: '2025-09-15',
    successorLabel: 'Command A; command-r-plus-08-2024 remains live',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Deprecated by Cohere on 2025-09-15. The alias may still resolve; command-r-plus-08-2024 remains live. Cohere publishes no shutdown date for this deprecation.'
  },

  // ── Active, with the date the entry was checked ───────────────────────────────────────────
  // Anthropic's rows were read from the Models API and pricing page on 2026-10-17.
  'claude-opus-5-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-sonnet-5-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-haiku-5-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-fable-5-1': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-opus-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-sonnet-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-fable-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-opus-4-8': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-opus-4-7': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-sonnet-4-6': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-opus-4-6': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-opus-4-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },
  'claude-haiku-4-5': { lifecycle: 'active', lastVerified: ANTHROPIC_VERIFIED },

  // Google does not deprecate the 2.5 models, but it limits access to them for people who have
  // used them before, and points new projects at 3.5 Flash-Lite or 3.8 Flash. That is a
  // restriction, not a retirement — the row stays callable — so the lifecycle is `active` with
  // the restriction stated rather than `deprecated`, which would overstate it.
  'gemini-2.5-flash': {
    lifecycle: 'active',
    lastVerified: PUBLISHER_AUDITED,
    successorLabel: 'Gemini 3.5 Flash-Lite or Gemini 3.8 Flash',
    lifecycleNote:
      'Google limits access to the 2.5 models to accounts that have used them before. New projects should use Gemini 3.5 Flash-Lite or 3.8 Flash.'
  },
  // Together's own deprecation table schedules this one for removal on 2026-10-22 and names
  // meta-models/Muse-Glimmer-30B as the replacement. It is still callable on the day it is
  // removed, so it is `deprecated` with a future date rather than `retired`.
  'together-llama-3.3-70b': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-09-08',
    retiresAt: '2026-10-22',
    successorId: 'together-muse-glimmer-30b',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Together removes Llama 3.3 70B Instruct Turbo from serverless inference on 2026-10-22 and names meta-models/Muse-Glimmer-30B as the replacement. It remains available as a dedicated endpoint.'
  },

  // DeepSeek publishes its own rates, so these are publisher prices now, not gateway listings.
  'deepseek-flash': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },
  'deepseek-v4-pro': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },

  // ── Current replacements, named by their publishers ─────────────────────────────────────
  // These rows exist because a deprecation notice is only half a fact. The other half is where
  // the reader should go, and "this is the model the publisher names" is a claim that can be
  // checked against the publisher's own deprecation table.
  'gpt-6-luna': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },
  'gemini-3.8-flash': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },
  'grok-4.7': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },
  'groq-gpt-oss-120b': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },
  'together-muse-glimmer-30b': { lifecycle: 'active', lastVerified: PUBLISHER_AUDITED },

  // ── Checked against the provider's current model list ────────────────────────────────────
  // The 2026-10-21 publisher pass resolved most of these: several turned out to be published
  // and current (so they are active now), and two turned out to have a published retirement
  // notice (so they are deprecated, not merely unverified).
  'qwen-2.5-coder-32b': {
    lifecycle: 'deprecated',
    deprecatedAt: '2026-10-21',
    // Alibaba states the series "are no longer available for calling" without publishing a
    // removal date, so there is no date to record. The row is shown with an explicit absence
    // rather than an invented one.
    retiresAt: undefined,
    successorLabel: 'Qwen3-Coder on Alibaba Model Studio',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Alibaba states that models in the Qwen2.5 series "are no longer available for calling, and their pricing information can no longer be queried."'
  },
  'qwq-32b-preview': {
    lifecycle: 'unverified',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Not listed in Alibaba Model Studio’s current model list or pricing table (checked 2026-10-21). No deprecation notice for qwq-32b was published.'
  },
  'glm-4-flash-free': {
    lifecycle: 'active',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Published and free: Zhipu lists GLM-4-Flash-250414 at 128K context with a free input and output price.'
  },
  'sonar-huge-online': {
    lifecycle: 'deprecated',
    deprecatedAt: '2025-02-22',
    retiredAt: '2025-02-22',
    successorLabel: 'Perplexity Agent API (the `fast` preset)',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Perplexity removed llama-3.1-sonar-huge-128k-online from the API on 2025-02-22, and Sonar Chat Completions support ended on 2026-09-27. The Agent API presets replace it.'
  },
  'amazon-nova-pro': {
    lifecycle: 'active',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Active in Amazon Bedrock: AWS publishes Nova Pro with a 300K context window and a 10K maximum output.'
  },
  'minimax-m3': {
    lifecycle: 'active',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Current on MiniMax’s international platform, which publishes MiniMax-M3 at 1M context with tiered pricing by input length.'
  },
  'minimax-text-01': {
    lifecycle: 'unverified',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Absent from MiniMax’s current language-model list and pricing tables (checked 2026-10-21). No retirement notice for Text-01 has been published.'
  },
  'phi-4-14b': {
    lifecycle: 'active',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Listed in the Microsoft Foundry model catalogue as Phi-4 version 8, with a 16,384-token input and output limit.'
  },
  'ollama-qwen-coder-7b': {
    lifecycle: 'active',
    availability: 'local',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Published in the Ollama library as qwen2.5-coder:7b with a 32K context window, and free on Ollama’s local-run plan.'
  },
  'ollama-deepseek-r1-8b': {
    lifecycle: 'active',
    availability: 'local',
    lastVerified: PUBLISHER_AUDITED,
    statusMessage:
      'Published in the Ollama library as deepseek-r1:8b with a 128K context window, and free on Ollama’s local-run plan.'
  }
};

/**
 * Attach the lifecycle decision to a curated entry.
 *
 * Retired and deprecated rows are given `status: 'deprecated'` so the old status pills cannot
 * paint a green "operational" dot on a model the publisher no longer serves. A row with no
 * override is active unless its own status says otherwise.
 */
export function applyModelLifecycle(model: AIModel): AIModel {
  const override = MODEL_LIFECYCLE[model.id];
  const lifecycle = override?.lifecycle ?? model.lifecycle ?? (model.status === 'deprecated' ? 'deprecated' : 'active');
  const status =
    lifecycle === 'retired' || lifecycle === 'deprecated' ? 'deprecated' : model.status;

  if (!override) {
    return { ...model, lifecycle, status };
  }

  return {
    ...model,
    ...override,
    lifecycle,
    status,
    // An unverified row needs to say what that word means where the reader meets it. A row that
    // already carries a more specific reason keeps it.
    statusMessage:
      override.statusMessage ??
      (lifecycle === 'unverified'
        ? 'Unverified — facts have not been checked against the provider’s current model list.'
        : model.statusMessage)
  };
}

/** All curated rows, with lifecycle decisions applied. */
export function applyLifecycles(models: AIModel[]): AIModel[] {
  const names = new Map(models.map((model) => [model.id, model.shortName]));

  return models.map((model) => {
    const applied = applyModelLifecycle(model);
    // A successor named only by id would reach the card as `deepseek-flash`. Resolve the display
    // name from the same catalogue so the replacement reads like the row it came from.
    if (!applied.successorLabel && applied.successorId) {
      const label = names.get(applied.successorId);
      if (label) return { ...applied, successorLabel: label };
    }
    return applied;
  });
}
