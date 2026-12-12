/**
 * Reference price snapshot - GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/import-reference-prices.mjs  (local, from Jarvis's ledger)
 *         or:  node scripts/fetch-reference-prices.mjs   (CI, from the public catalogues)
 *
 * LiteLLM and models.dev catalogue prices on the recorded days. These are third-party
 * transcriptions of vendor-published prices - not the vendors' own endpoints - so every
 * figure renders as "(litellm listing)" or "(models.dev listing)" with its read date.
 * LiteLLM is imported first and models.dev only fills what it lacks. Lookup is exact:
 * a model absent here has no reference price, and none is invented.
 */
import type { ReferencePriceSnapshot } from '../types/referencePrices';

export const REFERENCE_PRICE_SNAPSHOT: ReferencePriceSnapshot = {
  "scope": "LiteLLM's and models.dev's model catalogues — third-party transcriptions of vendor-published prices — normalised to USD per 1M tokens. One entry per (provider, model), keyed `${providerId}:${upstreamModelId}` for exact lookup. LiteLLM is the wider catalogue and is imported first; models.dev fills only what it lacks. These are NOT the vendors' own endpoints and NOT this project's observations: they render as \"(litellm listing)\" / \"(models.dev listing)\" with read dates, and a model absent here keeps \"Not published\". Provider slugs that price a rail ModelPulse cannot discover are skipped, as are Azure (deployment-named keys) and Bedrock (region-qualified ids) — a coincidence is not a match.",
  "sources": {
    "litellm": {
      "sourceDay": "2026-12-12",
      "sourceUrl": "https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json"
    },
    "modelsdev": {
      "sourceDay": "2026-12-12",
      "sourceUrl": "https://github.com/sst/models.dev"
    }
  },
  "entries": {
    "anthropic:claude-fable-5": {
      "source": "litellm",
      "modelKey": "claude-fable-5",
      "catalogueProvider": "anthropic",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-fable-5-1": {
      "source": "litellm",
      "modelKey": "claude-fable-5-1",
      "catalogueProvider": "anthropic",
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-fable-5-2": {
      "source": "litellm",
      "modelKey": "claude-fable-5-2",
      "catalogueProvider": "anthropic",
      "input": 8,
      "output": 40,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-haiku-4-5": {
      "source": "litellm",
      "modelKey": "claude-haiku-4-5",
      "catalogueProvider": "anthropic",
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-haiku-4-5-20251001": {
      "source": "litellm",
      "modelKey": "claude-haiku-4-5-20251001",
      "catalogueProvider": "anthropic",
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-haiku-5-5": {
      "source": "litellm",
      "modelKey": "claude-haiku-5-5",
      "catalogueProvider": "anthropic",
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-mythos-5": {
      "source": "litellm",
      "modelKey": "claude-mythos-5",
      "catalogueProvider": "anthropic",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-mythos-5-1": {
      "source": "litellm",
      "modelKey": "claude-mythos-5-1",
      "catalogueProvider": "anthropic",
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-mythos-5-2": {
      "source": "litellm",
      "modelKey": "claude-mythos-5-2",
      "catalogueProvider": "anthropic",
      "input": 8,
      "output": 40,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-mythos-preview": {
      "source": "litellm",
      "modelKey": "claude-mythos-preview",
      "catalogueProvider": "anthropic",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-5": {
      "source": "litellm",
      "modelKey": "claude-opus-4-5",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-5-20251101": {
      "source": "litellm",
      "modelKey": "claude-opus-4-5-20251101",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-6": {
      "source": "litellm",
      "modelKey": "claude-opus-4-6",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-6-20260205": {
      "source": "litellm",
      "modelKey": "claude-opus-4-6-20260205",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-7": {
      "source": "litellm",
      "modelKey": "claude-opus-4-7",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-7-20260416": {
      "source": "litellm",
      "modelKey": "claude-opus-4-7-20260416",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-4-8": {
      "source": "litellm",
      "modelKey": "claude-opus-4-8",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-5": {
      "source": "litellm",
      "modelKey": "claude-opus-5",
      "catalogueProvider": "anthropic",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-opus-5-5": {
      "source": "litellm",
      "modelKey": "claude-opus-5-5",
      "catalogueProvider": "anthropic",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-sonnet-4-5": {
      "source": "litellm",
      "modelKey": "claude-sonnet-4-5",
      "catalogueProvider": "anthropic",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-sonnet-4-5-20250929": {
      "source": "litellm",
      "modelKey": "claude-sonnet-4-5-20250929",
      "catalogueProvider": "anthropic",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-sonnet-4-6": {
      "source": "litellm",
      "modelKey": "claude-sonnet-4-6",
      "catalogueProvider": "anthropic",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-sonnet-5": {
      "source": "litellm",
      "modelKey": "claude-sonnet-5",
      "catalogueProvider": "anthropic",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "anthropic:claude-sonnet-5-5": {
      "source": "litellm",
      "modelKey": "claude-sonnet-5-5",
      "catalogueProvider": "anthropic",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "cohere:c4ai-aya-expanse-32b": {
      "source": "modelsdev",
      "modelKey": "cohere/c4ai-aya-expanse-32b",
      "catalogueProvider": "Cohere",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-a-03-2025": {
      "source": "modelsdev",
      "modelKey": "cohere/command-a-03-2025",
      "catalogueProvider": "Cohere",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-a-plus-05-2026": {
      "source": "modelsdev",
      "modelKey": "cohere/command-a-plus-05-2026",
      "catalogueProvider": "Cohere",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-a-reasoning-08-2025": {
      "source": "modelsdev",
      "modelKey": "cohere/command-a-reasoning-08-2025",
      "catalogueProvider": "Cohere",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-a-translate-08-2025": {
      "source": "modelsdev",
      "modelKey": "cohere/command-a-translate-08-2025",
      "catalogueProvider": "Cohere",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-a-vision-07-2025": {
      "source": "modelsdev",
      "modelKey": "cohere/command-a-vision-07-2025",
      "catalogueProvider": "Cohere",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-r-08-2024": {
      "source": "modelsdev",
      "modelKey": "cohere/command-r-08-2024",
      "catalogueProvider": "Cohere",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-r-plus-08-2024": {
      "source": "modelsdev",
      "modelKey": "cohere/command-r-plus-08-2024",
      "catalogueProvider": "Cohere",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-r7b-12-2024": {
      "source": "modelsdev",
      "modelKey": "cohere/command-r7b-12-2024",
      "catalogueProvider": "Cohere",
      "input": 0.0375,
      "output": 0.15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:command-r7b-arabic-02-2025": {
      "source": "modelsdev",
      "modelKey": "cohere/command-r7b-arabic-02-2025",
      "catalogueProvider": "Cohere",
      "input": 0.0375,
      "output": 0.15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:north-mini-code-1-0": {
      "source": "modelsdev",
      "modelKey": "cohere/north-mini-code-1-0",
      "catalogueProvider": "Cohere",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:north-mini-code-1.0": {
      "source": "modelsdev",
      "modelKey": "cohere/north-mini-code-1.0",
      "catalogueProvider": "Cohere",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:north-small-translate-09-2026": {
      "source": "modelsdev",
      "modelKey": "cohere/north-small-translate-09-2026",
      "catalogueProvider": "Cohere",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "cohere:north-small-translate-1.0": {
      "source": "modelsdev",
      "modelKey": "cohere/north-small-translate-1.0",
      "catalogueProvider": "Cohere",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-chat": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-chat",
      "catalogueProvider": "deepseek",
      "input": 0.28,
      "output": 0.42,
      "cacheRead": 0.028,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-coder": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-coder",
      "catalogueProvider": "deepseek",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.014,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-flash": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-flash",
      "catalogueProvider": "deepseek",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-r1": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-r1",
      "catalogueProvider": "deepseek",
      "input": 0.55,
      "output": 2.19,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-reasoner": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-reasoner",
      "catalogueProvider": "deepseek",
      "input": 0.28,
      "output": 0.42,
      "cacheRead": 0.028,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-v3": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-v3",
      "catalogueProvider": "deepseek",
      "input": 0.27,
      "output": 1.1,
      "cacheRead": 0.07,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-v3.2": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-v3.2",
      "catalogueProvider": "deepseek",
      "input": 0.28,
      "output": 0.4,
      "cacheRead": 0.028,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-v4-flash": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-v4-flash",
      "catalogueProvider": "deepseek",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-v4-flash-vision-exp": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-v4-flash-vision-exp",
      "catalogueProvider": "deepseek",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "deepseek:deepseek-v4-pro": {
      "source": "litellm",
      "modelKey": "deepseek/deepseek-v4-pro",
      "catalogueProvider": "deepseek",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "observedOn": "2026-12-12"
    },
    "deepseek:search": {
      "source": "litellm",
      "modelKey": "deepseek/search",
      "catalogueProvider": "deepseek",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:deep-research-max-preview-04-2026": {
      "source": "litellm",
      "modelKey": "gemini/deep-research-max-preview-04-2026",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:deep-research-preview-04-2026": {
      "source": "litellm",
      "modelKey": "gemini/deep-research-preview-04-2026",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:deep-research-pro-preview-12-2025": {
      "source": "litellm",
      "modelKey": "gemini/deep-research-pro-preview-12-2025",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-computer-use-preview-10-2025": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-computer-use-preview-10-2025",
      "catalogueProvider": "gemini",
      "input": 1.25,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash",
      "catalogueProvider": "gemini",
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-image": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-image",
      "catalogueProvider": "gemini",
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-lite": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-lite",
      "catalogueProvider": "gemini",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-native-audio-latest": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-native-audio-latest",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-native-audio-preview-09-2025": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-native-audio-preview-09-2025",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-native-audio-preview-12-2025": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-native-audio-preview-12-2025",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-flash-preview-tts": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-flash-preview-tts",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-pro": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-pro",
      "catalogueProvider": "gemini",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "google:gemini-2.5-pro-preview-tts": {
      "source": "litellm",
      "modelKey": "gemini/gemini-2.5-pro-preview-tts",
      "catalogueProvider": "gemini",
      "input": 1,
      "output": 20,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3-flash-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3-flash-preview",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 3,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3-pro-image": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3-pro-image",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3-pro-image-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3-pro-image-preview",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-image": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-image",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-image-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-image-preview",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-lite": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-lite",
      "catalogueProvider": "gemini",
      "input": 0.25,
      "output": 1.5,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-lite-image": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-lite-image",
      "catalogueProvider": "gemini",
      "input": 0.25,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-lite-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-lite-preview",
      "catalogueProvider": "gemini",
      "input": 0.25,
      "output": 1.5,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-live-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-live-preview",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-flash-tts-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-flash-tts-preview",
      "catalogueProvider": "gemini",
      "input": 1,
      "output": 20,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-pro-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-pro-preview",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.1-pro-preview-customtools": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.1-pro-preview-customtools",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.5-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.5-flash",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 9,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.5-flash-lite": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.5-flash-lite",
      "catalogueProvider": "gemini",
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.5-live-translate-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.5-live-translate-preview",
      "catalogueProvider": "gemini",
      "input": 3.5,
      "output": 21,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.5-transcribe": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.5-transcribe",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.5-transcribe-live": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.5-transcribe-live",
      "catalogueProvider": "gemini",
      "input": 3.5,
      "output": 21,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.6-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.6-flash",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.7-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.7-flash",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.8-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.8-flash",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.8-flash-lite-tts": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.8-flash-lite-tts",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.8-flash-tts": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.8-flash-tts",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.8-live": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.8-live",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-3.8-live-extended-thinking": {
      "source": "litellm",
      "modelKey": "gemini/gemini-3.8-live-extended-thinking",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-argon": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-argon",
      "catalogueProvider": "gemini",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-carbon": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-carbon",
      "catalogueProvider": "gemini",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-hydrogen": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-hydrogen",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-live": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-live",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-live-translate": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-live-translate",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-4-neon": {
      "source": "litellm",
      "modelKey": "gemini/gemini-4-neon",
      "catalogueProvider": "gemini",
      "input": 3,
      "output": 15,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "google:gemini-decision-1": {
      "source": "litellm",
      "modelKey": "gemini/gemini-decision-1",
      "catalogueProvider": "gemini",
      "input": 0.1,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-embedding-001": {
      "source": "litellm",
      "modelKey": "gemini/gemini-embedding-001",
      "catalogueProvider": "gemini",
      "input": 0.15,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-embedding-2": {
      "source": "litellm",
      "modelKey": "gemini/gemini-embedding-2",
      "catalogueProvider": "gemini",
      "input": 0.2,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-embedding-2-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-embedding-2-preview",
      "catalogueProvider": "gemini",
      "input": 0.2,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-exp-1114": {
      "source": "litellm",
      "modelKey": "gemini/gemini-exp-1114",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-exp-1206": {
      "source": "litellm",
      "modelKey": "gemini/gemini-exp-1206",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-flash-latest": {
      "source": "litellm",
      "modelKey": "gemini/gemini-flash-latest",
      "catalogueProvider": "gemini",
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "google:gemini-flash-lite-latest": {
      "source": "litellm",
      "modelKey": "gemini/gemini-flash-lite-latest",
      "catalogueProvider": "gemini",
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "google:gemini-gemma-2-27b-it": {
      "source": "litellm",
      "modelKey": "gemini/gemini-gemma-2-27b-it",
      "catalogueProvider": "gemini",
      "input": 0.35,
      "output": 1.05,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-gemma-2-9b-it": {
      "source": "litellm",
      "modelKey": "gemini/gemini-gemma-2-9b-it",
      "catalogueProvider": "gemini",
      "input": 0.35,
      "output": 1.05,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-live-2.5-flash-preview-native-audio-09-2025": {
      "source": "litellm",
      "modelKey": "gemini/gemini-live-2.5-flash-preview-native-audio-09-2025",
      "catalogueProvider": "gemini",
      "input": 0.5,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-nano-banana-2.1": {
      "source": "litellm",
      "modelKey": "gemini/gemini-nano-banana-2.1",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-nano-banana-3": {
      "source": "litellm",
      "modelKey": "gemini/gemini-nano-banana-3",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-omni-1.1-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-omni-1.1-flash",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-omni-1.2-flash": {
      "source": "litellm",
      "modelKey": "gemini/gemini-omni-1.2-flash",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-omni-flash-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-omni-flash-preview",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-pro-latest": {
      "source": "litellm",
      "modelKey": "gemini/gemini-pro-latest",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "google:gemini-robotics-er-2-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-robotics-er-2-preview",
      "catalogueProvider": "gemini",
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "google:gemini-robotics-er-2-streaming-preview": {
      "source": "litellm",
      "modelKey": "gemini/gemini-robotics-er-2-streaming-preview",
      "catalogueProvider": "gemini",
      "input": 1,
      "output": 5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-transcribe-1": {
      "source": "litellm",
      "modelKey": "gemini/gemini-transcribe-1",
      "catalogueProvider": "gemini",
      "input": 1.25,
      "output": 7.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemini-transcribe-live-1": {
      "source": "litellm",
      "modelKey": "gemini/gemini-transcribe-live-1",
      "catalogueProvider": "gemini",
      "input": 2.5,
      "output": 15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemma-3-27b-it": {
      "source": "litellm",
      "modelKey": "gemini/gemma-3-27b-it",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemma-4-26b-a4b-it": {
      "source": "litellm",
      "modelKey": "gemini/gemma-4-26b-a4b-it",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:gemma-4-31b-it": {
      "source": "litellm",
      "modelKey": "gemini/gemma-4-31b-it",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:genie-4": {
      "source": "litellm",
      "modelKey": "gemini/genie-4",
      "catalogueProvider": "gemini",
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:learnlm-1.5-pro-experimental": {
      "source": "litellm",
      "modelKey": "gemini/learnlm-1.5-pro-experimental",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-3-clip-preview": {
      "source": "litellm",
      "modelKey": "gemini/lyria-3-clip-preview",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-3-pro-preview": {
      "source": "litellm",
      "modelKey": "gemini/lyria-3-pro-preview",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-3.5": {
      "source": "litellm",
      "modelKey": "gemini/lyria-3.5",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-3.5-clip-preview": {
      "source": "litellm",
      "modelKey": "gemini/lyria-3.5-clip-preview",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-3.5-pro-preview": {
      "source": "litellm",
      "modelKey": "gemini/lyria-3.5-pro-preview",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:lyria-realtime-exp": {
      "source": "litellm",
      "modelKey": "gemini/lyria-realtime-exp",
      "catalogueProvider": "gemini",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:nano-banana-pro-preview": {
      "source": "litellm",
      "modelKey": "gemini/nano-banana-pro-preview",
      "catalogueProvider": "gemini",
      "input": 2,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:veo-3.1-fast-generate-001": {
      "source": "litellm",
      "modelKey": "gemini/veo-3.1-fast-generate-001",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:veo-3.1-fast-generate-preview": {
      "source": "litellm",
      "modelKey": "gemini/veo-3.1-fast-generate-preview",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:veo-3.1-generate-001": {
      "source": "litellm",
      "modelKey": "gemini/veo-3.1-generate-001",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:veo-3.1-generate-preview": {
      "source": "litellm",
      "modelKey": "gemini/veo-3.1-generate-preview",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "google:veo-3.1-lite-generate-preview": {
      "source": "litellm",
      "modelKey": "gemini/veo-3.1-lite-generate-preview",
      "catalogueProvider": "gemini",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:allam-2-7b": {
      "source": "modelsdev",
      "modelKey": "groq/allam-2-7b",
      "catalogueProvider": "Groq",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:canopylabs/orpheus-arabic-saudi": {
      "source": "litellm",
      "modelKey": "groq/canopylabs/orpheus-arabic-saudi",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:canopylabs/orpheus-v1-english": {
      "source": "litellm",
      "modelKey": "groq/canopylabs/orpheus-v1-english",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:llama-3.1-8b-instant": {
      "source": "modelsdev",
      "modelKey": "groq/llama-3.1-8b-instant",
      "catalogueProvider": "Groq",
      "input": 0.05,
      "output": 0.08,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:llama-3.3-70b-versatile": {
      "source": "modelsdev",
      "modelKey": "groq/llama-3.3-70b-versatile",
      "catalogueProvider": "Groq",
      "input": 0.59,
      "output": 0.79,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:meta-llama/llama-prompt-guard-2-22m": {
      "source": "litellm",
      "modelKey": "groq/meta-llama/llama-prompt-guard-2-22m",
      "catalogueProvider": "groq",
      "input": 0.03,
      "output": 0.03,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:meta-llama/llama-prompt-guard-2-86m": {
      "source": "litellm",
      "modelKey": "groq/meta-llama/llama-prompt-guard-2-86m",
      "catalogueProvider": "groq",
      "input": 0.04,
      "output": 0.04,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:meta-models/muse-spark-open": {
      "source": "litellm",
      "modelKey": "groq/meta-models/muse-spark-open",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:minimaxai/minimax-m2.7": {
      "source": "litellm",
      "modelKey": "groq/minimaxai/minimax-m2.7",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:openai/gpt-oss-120b": {
      "source": "litellm",
      "modelKey": "groq/openai/gpt-oss-120b",
      "catalogueProvider": "groq",
      "input": 0.33,
      "output": 0.71,
      "cacheRead": 0.165,
      "observedOn": "2026-12-12"
    },
    "groq:openai/gpt-oss-20b": {
      "source": "litellm",
      "modelKey": "groq/openai/gpt-oss-20b",
      "catalogueProvider": "groq",
      "input": 0.17,
      "output": 0.36,
      "cacheRead": 0.09,
      "observedOn": "2026-12-12"
    },
    "groq:openai/gpt-oss-safeguard-20b": {
      "source": "litellm",
      "modelKey": "groq/openai/gpt-oss-safeguard-20b",
      "catalogueProvider": "groq",
      "input": 0.17,
      "output": 0.36,
      "cacheRead": 0.09,
      "observedOn": "2026-12-12"
    },
    "groq:qwen/qwen3.8-27b": {
      "source": "litellm",
      "modelKey": "groq/qwen/qwen3.8-27b",
      "catalogueProvider": "groq",
      "input": 0.8,
      "output": 4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:whisper-large-v3": {
      "source": "litellm",
      "modelKey": "groq/whisper-large-v3",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "groq:whisper-large-v3-turbo": {
      "source": "litellm",
      "modelKey": "groq/whisper-large-v3-turbo",
      "catalogueProvider": "groq",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-clip-v2": {
      "source": "litellm",
      "modelKey": "jina-clip-v2",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-embeddings-v3": {
      "source": "litellm",
      "modelKey": "jina-embeddings-v3",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-embeddings-v5-omni-nano": {
      "source": "litellm",
      "modelKey": "jina-embeddings-v5-omni-nano",
      "catalogueProvider": "jina_ai",
      "input": 0.02,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-embeddings-v5-omni-small": {
      "source": "litellm",
      "modelKey": "jina-embeddings-v5-omni-small",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-embeddings-v5-text-nano": {
      "source": "litellm",
      "modelKey": "jina-embeddings-v5-text-nano",
      "catalogueProvider": "jina_ai",
      "input": 0.02,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-embeddings-v5-text-small": {
      "source": "litellm",
      "modelKey": "jina-embeddings-v5-text-small",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-reranker-m0": {
      "source": "litellm",
      "modelKey": "jina-reranker-m0",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-reranker-v2-base-multilingual": {
      "source": "litellm",
      "modelKey": "jina-reranker-v2-base-multilingual",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-reranker-v3": {
      "source": "litellm",
      "modelKey": "jina-reranker-v3",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "jina:jina-reranker-v3.5": {
      "source": "litellm",
      "modelKey": "jina-reranker-v3.5",
      "catalogueProvider": "jina_ai",
      "input": 0.05,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2.1": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2.1",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2.5": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2.5",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2.5-highspeed": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2.5-highspeed",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2.7": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2.7",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M2.7-highspeed": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M2.7-highspeed",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M3": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M3",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M3.1-Flash": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M3.1-Flash",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "minimax:MiniMax-M4": {
      "source": "modelsdev",
      "modelKey": "minimax/MiniMax-M4",
      "catalogueProvider": "MiniMax (minimax.io)",
      "input": 0.8,
      "output": 3.1,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "mistral:codestral-2508": {
      "source": "litellm",
      "modelKey": "mistral/codestral-2508",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:codestral-embed": {
      "source": "litellm",
      "modelKey": "mistral/codestral-embed",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": null,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:codestral-embed-2505": {
      "source": "litellm",
      "modelKey": "mistral/codestral-embed-2505",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": null,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:codestral-latest": {
      "source": "litellm",
      "modelKey": "mistral/codestral-latest",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:codestral-mamba-latest": {
      "source": "litellm",
      "modelKey": "mistral/codestral-mamba-latest",
      "catalogueProvider": "mistral",
      "input": 0.25,
      "output": 0.25,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "mistral:deepseek-v4-1-flash-1017": {
      "source": "litellm",
      "modelKey": "mistral/deepseek-v4-1-flash-1017",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.007,
      "observedOn": "2026-12-12"
    },
    "mistral:devstral-latest": {
      "source": "litellm",
      "modelKey": "mistral/devstral-latest",
      "catalogueProvider": "mistral",
      "input": 0.4,
      "output": 2,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "mistral:devstral-medium-latest": {
      "source": "litellm",
      "modelKey": "mistral/devstral-medium-latest",
      "catalogueProvider": "mistral",
      "input": 0.4,
      "output": 2,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "mistral:devstral-small-latest": {
      "source": "litellm",
      "modelKey": "mistral/devstral-small-latest",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:glm-5-2": {
      "source": "litellm",
      "modelKey": "mistral/glm-5-2",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:glm-5-latest": {
      "source": "litellm",
      "modelKey": "mistral/glm-5-latest",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:labs-leanstral-1-5": {
      "source": "litellm",
      "modelKey": "mistral/labs-leanstral-1-5",
      "catalogueProvider": "mistral",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:labs-leanstral-1-5-1": {
      "source": "litellm",
      "modelKey": "mistral/labs-leanstral-1-5-1",
      "catalogueProvider": "mistral",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:magistral-medium-latest": {
      "source": "litellm",
      "modelKey": "mistral/magistral-medium-latest",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:magistral-small-latest": {
      "source": "litellm",
      "modelKey": "mistral/magistral-small-latest",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-14b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-14b-2512",
      "catalogueProvider": "mistral",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-14b-latest": {
      "source": "litellm",
      "modelKey": "mistral/ministral-14b-latest",
      "catalogueProvider": "mistral",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-3-14b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-3-14b-2512",
      "catalogueProvider": "mistral",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-3-3b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-3-3b-2512",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-3-8b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-3-8b-2512",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.15,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-3b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-3b-2512",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-3b-latest": {
      "source": "litellm",
      "modelKey": "mistral/ministral-3b-latest",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-8b-2512": {
      "source": "litellm",
      "modelKey": "mistral/ministral-8b-2512",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.15,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:ministral-8b-latest": {
      "source": "litellm",
      "modelKey": "mistral/ministral-8b-latest",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.15,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-code-agent-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-code-agent-latest",
      "catalogueProvider": "mistral",
      "input": 0.4,
      "output": 2,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-code-fim-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-code-fim-latest",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-code-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-code-latest",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-embed": {
      "source": "litellm",
      "modelKey": "mistral/mistral-embed",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": null,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-embed-2312": {
      "source": "litellm",
      "modelKey": "mistral/mistral-embed-2312",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": null,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-large-2512": {
      "source": "litellm",
      "modelKey": "mistral/mistral-large-2512",
      "catalogueProvider": "mistral",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-large-3": {
      "source": "litellm",
      "modelKey": "mistral/mistral-large-3",
      "catalogueProvider": "mistral",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-large-4": {
      "source": "litellm",
      "modelKey": "mistral/mistral-large-4",
      "catalogueProvider": "mistral",
      "input": 0.7,
      "output": 2.1,
      "cacheRead": 0.07,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-large-4-0": {
      "source": "litellm",
      "modelKey": "mistral/mistral-large-4-0",
      "catalogueProvider": "mistral",
      "input": 0.7,
      "output": 2.1,
      "cacheRead": 0.07,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-large-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-large-latest",
      "catalogueProvider": "mistral",
      "input": 0.7,
      "output": 2.1,
      "cacheRead": 0.07,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium-2604": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium-2604",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium-3": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium-3",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium-3-5": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium-3-5",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium-3.5": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium-3.5",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-medium-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-medium-latest",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-moderation-2603": {
      "source": "litellm",
      "modelKey": "mistral/mistral-moderation-2603",
      "catalogueProvider": "mistral",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-2512": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-2512",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-3": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-3",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-3-0": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-3-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-4": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-4",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-4-0": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-4-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-4-1": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-4-1",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-ocr-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-ocr-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-small": {
      "source": "litellm",
      "modelKey": "mistral/mistral-small",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-small-2603": {
      "source": "litellm",
      "modelKey": "mistral/mistral-small-2603",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-small-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-small-latest",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-tiny": {
      "source": "litellm",
      "modelKey": "mistral/mistral-tiny",
      "catalogueProvider": "mistral",
      "input": 0.25,
      "output": 0.25,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-vibe-cli-fast": {
      "source": "litellm",
      "modelKey": "mistral/mistral-vibe-cli-fast",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-vibe-cli-latest": {
      "source": "litellm",
      "modelKey": "mistral/mistral-vibe-cli-latest",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:mistral-vibe-cli-with-tools": {
      "source": "litellm",
      "modelKey": "mistral/mistral-vibe-cli-with-tools",
      "catalogueProvider": "mistral",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "mistral:open-mistral-nemo": {
      "source": "litellm",
      "modelKey": "mistral/open-mistral-nemo",
      "catalogueProvider": "mistral",
      "input": 0.3,
      "output": 0.3,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:pixtral-large-latest": {
      "source": "litellm",
      "modelKey": "mistral/pixtral-large-latest",
      "catalogueProvider": "mistral",
      "input": 2,
      "output": 6,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-2602": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-2602",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-realtime-2602": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-realtime-2602",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-realtime-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-realtime-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-3": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-3",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-3-0": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-3-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-realtime-2602": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-realtime-2602",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-realtime-3": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-realtime-3",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-realtime-3-0": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-realtime-3-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-transcribe-realtime-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-transcribe-realtime-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-tts-2603": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-tts-2603",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-tts-3": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-tts-3",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-tts-3-0": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-tts-3-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-mini-tts-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-mini-tts-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-small-2507": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-small-2507",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-small-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-small-latest",
      "catalogueProvider": "mistral",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-small-transcribe-3": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-small-transcribe-3",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-small-transcribe-3-0": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-small-transcribe-3-0",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:voxtral-small-transcribe-latest": {
      "source": "litellm",
      "modelKey": "mistral/voxtral-small-transcribe-latest",
      "catalogueProvider": "mistral",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-5": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-5",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-5-2": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-5-2",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-5-3": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-5-3",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-5-3-flash": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-5-3-flash",
      "catalogueProvider": "mistral",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-5-4": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-5-4",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "mistral:zai-glm-latest": {
      "source": "litellm",
      "modelKey": "mistral/zai-glm-latest",
      "catalogueProvider": "mistral",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k2.6": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k2.6",
      "catalogueProvider": "Moonshot AI",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.16,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k2.7-code": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k2.7-code",
      "catalogueProvider": "Moonshot AI",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.19,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k2.7-code-highspeed": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k2.7-code-highspeed",
      "catalogueProvider": "Moonshot AI",
      "input": 1.9,
      "output": 8,
      "cacheRead": 0.38,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k3": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k3",
      "catalogueProvider": "Moonshot AI",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k3.1-pro": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k3.1-pro",
      "catalogueProvider": "Moonshot AI",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "moonshot:kimi-k3.1-pro-highspeed": {
      "source": "modelsdev",
      "modelKey": "moonshotai/kimi-k3.1-pro-highspeed",
      "catalogueProvider": "Moonshot AI",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "nebius:BAAI/bge-en-icl": {
      "source": "litellm",
      "modelKey": "nebius/BAAI/bge-en-icl",
      "catalogueProvider": "nebius",
      "input": 0.01,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:BAAI/bge-multilingual-gemma2": {
      "source": "litellm",
      "modelKey": "nebius/BAAI/bge-multilingual-gemma2",
      "catalogueProvider": "nebius",
      "input": 0.01,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-R1": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-R1",
      "catalogueProvider": "nebius",
      "input": 0.8,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-R1-0528": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-R1-0528",
      "catalogueProvider": "nebius",
      "input": 0.8,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-R1-Distill-Llama-70B": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-R1-Distill-Llama-70B",
      "catalogueProvider": "nebius",
      "input": 0.25,
      "output": 0.75,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V3": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V3",
      "catalogueProvider": "nebius",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V3-0324": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V3-0324",
      "catalogueProvider": "nebius",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4-Flash": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4-Flash",
      "catalogueProvider": "nebius",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4-Flash-0731": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4-Flash-0731",
      "catalogueProvider": "nebius",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4-Pro": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4-Pro",
      "catalogueProvider": "nebius",
      "input": 1.75,
      "output": 3.5,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4-Pro-0813": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4-Pro-0813",
      "catalogueProvider": "nebius",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4.1-Flash": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4.1-Flash",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4.1-Flash-1017": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "nebius:deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": {
      "source": "litellm",
      "modelKey": "nebius/deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
      "catalogueProvider": "nebius",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.012,
      "observedOn": "2026-12-12"
    },
    "nebius:google/gemma-3-27b-it": {
      "source": "litellm",
      "modelKey": "nebius/google/gemma-3-27b-it",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "nebius:intfloat/e5-mistral-7b-instruct": {
      "source": "litellm",
      "modelKey": "nebius/intfloat/e5-mistral-7b-instruct",
      "catalogueProvider": "nebius",
      "input": 0.01,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-llama/Llama-3.3-70B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/meta-llama/Llama-3.3-70B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-llama/Llama-Guard-3-8B": {
      "source": "litellm",
      "modelKey": "nebius/meta-llama/Llama-Guard-3-8B",
      "catalogueProvider": "nebius",
      "input": 0.02,
      "output": 0.06,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-llama/Meta-Llama-3.1-405B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/meta-llama/Meta-Llama-3.1-405B-Instruct",
      "catalogueProvider": "nebius",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-llama/Meta-Llama-3.1-70B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/meta-llama/Meta-Llama-3.1-70B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-llama/Meta-Llama-3.1-8B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/meta-llama/Meta-Llama-3.1-8B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.02,
      "output": 0.06,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:meta-models/muse-spark-open": {
      "source": "litellm",
      "modelKey": "nebius/meta-models/muse-spark-open",
      "catalogueProvider": "nebius",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "nebius:MiniMaxAI/MiniMax-M2.5": {
      "source": "litellm",
      "modelKey": "nebius/MiniMaxAI/MiniMax-M2.5",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:MiniMaxAI/MiniMax-M3": {
      "source": "litellm",
      "modelKey": "nebius/MiniMaxAI/MiniMax-M3",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "nebius:MiniMaxAI/MiniMax-M3.1-Flash": {
      "source": "litellm",
      "modelKey": "nebius/MiniMaxAI/MiniMax-M3.1-Flash",
      "catalogueProvider": "nebius",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "nebius:mistralai/Mistral-Nemo-Instruct-2407": {
      "source": "litellm",
      "modelKey": "nebius/mistralai/Mistral-Nemo-Instruct-2407",
      "catalogueProvider": "nebius",
      "input": 0.04,
      "output": 0.12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:moonshotai/Kimi-K2.6": {
      "source": "litellm",
      "modelKey": "nebius/moonshotai/Kimi-K2.6",
      "catalogueProvider": "nebius",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.16,
      "observedOn": "2026-12-12"
    },
    "nebius:moonshotai/Kimi-K2.7-Code": {
      "source": "litellm",
      "modelKey": "nebius/moonshotai/Kimi-K2.7-Code",
      "catalogueProvider": "nebius",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "nebius:moonshotai/Kimi-K3": {
      "source": "litellm",
      "modelKey": "nebius/moonshotai/Kimi-K3",
      "catalogueProvider": "nebius",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "nebius:moonshotai/Kimi-K3.1-Pro": {
      "source": "litellm",
      "modelKey": "nebius/moonshotai/Kimi-K3.1-Pro",
      "catalogueProvider": "nebius",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "nebius:NousResearch/Hermes-3-Llama-3.1-405B": {
      "source": "litellm",
      "modelKey": "nebius/NousResearch/Hermes-3-Llama-3.1-405B",
      "catalogueProvider": "nebius",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:NousResearch/Hermes-4-405B": {
      "source": "litellm",
      "modelKey": "nebius/NousResearch/Hermes-4-405B",
      "catalogueProvider": "nebius",
      "input": 1,
      "output": 3,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "nebius:NousResearch/Hermes-4-70B": {
      "source": "litellm",
      "modelKey": "nebius/NousResearch/Hermes-4-70B",
      "catalogueProvider": "nebius",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Cosmos3-Super-Reasoner": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Cosmos3-Super-Reasoner",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Llama-3_1-Nemotron-Ultra-253B-v1": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Llama-3_1-Nemotron-Ultra-253B-v1",
      "catalogueProvider": "nebius",
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Llama-3.1-Nemotron-Ultra-253B-v1": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Llama-3.1-Nemotron-Ultra-253B-v1",
      "catalogueProvider": "nebius",
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Llama-3.3-Nemotron-Super-49B-v1": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Llama-3.3-Nemotron-Super-49B-v1",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Nemotron-3_5-Lightning": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Nemotron-3_5-Lightning",
      "catalogueProvider": "nebius",
      "input": 0.06,
      "output": 0.24,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Nemotron-3-Nano-Omni": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Nemotron-3-Nano-Omni",
      "catalogueProvider": "nebius",
      "input": 0.06,
      "output": 0.24,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/nemotron-3-super-120b-a12b": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/nemotron-3-super-120b-a12b",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Nemotron-3-Ultra-550b-a55b": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Nemotron-3-Ultra-550b-a55b",
      "catalogueProvider": "nebius",
      "input": 1,
      "output": 3,
      "cacheRead": 0.12,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/Nemotron-3.5-Super-VL": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/Nemotron-3.5-Super-VL",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "nebius:nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B": {
      "source": "litellm",
      "modelKey": "nebius/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
      "catalogueProvider": "nebius",
      "input": 0.06,
      "output": 0.24,
      "cacheRead": 0.012,
      "observedOn": "2026-12-12"
    },
    "nebius:openai/gpt-oss-120b": {
      "source": "litellm",
      "modelKey": "nebius/openai/gpt-oss-120b",
      "catalogueProvider": "nebius",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "nebius:openbmb/MiniCPM-V-4_5": {
      "source": "litellm",
      "modelKey": "nebius/openbmb/MiniCPM-V-4_5",
      "catalogueProvider": "nebius",
      "input": 0.658,
      "output": 1.11,
      "cacheRead": 0.13,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2-VL-72B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2-VL-72B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2-VL-7B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2-VL-7B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.02,
      "output": 0.06,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2.5-32B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2.5-32B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.06,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2.5-72B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2.5-72B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2.5-Coder-7B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2.5-Coder-7B",
      "catalogueProvider": "nebius",
      "input": 0.01,
      "output": 0.03,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen2.5-VL-72B-Instruct": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen2.5-VL-72B-Instruct",
      "catalogueProvider": "nebius",
      "input": 0.25,
      "output": 0.75,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-14B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-14B",
      "catalogueProvider": "nebius",
      "input": 0.08,
      "output": 0.24,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-235B-A22B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-235B-A22B",
      "catalogueProvider": "nebius",
      "input": 0.2,
      "output": 0.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-235B-A22B-Instruct-2507": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-235B-A22B-Instruct-2507",
      "catalogueProvider": "nebius",
      "input": 0.2,
      "output": 0.6,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-30B-A3B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-30B-A3B",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-30B-A3B-Instruct-2507": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-30B-A3B-Instruct-2507",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-32B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-32B",
      "catalogueProvider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-4B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-4B",
      "catalogueProvider": "nebius",
      "input": 0.08,
      "output": 0.24,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-Embedding-8B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-Embedding-8B",
      "catalogueProvider": "nebius",
      "input": 0.01,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3-Next-80B-A3B-Thinking": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3-Next-80B-A3B-Thinking",
      "catalogueProvider": "nebius",
      "input": 0.15,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3.5-397B-A17B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3.5-397B-A17B",
      "catalogueProvider": "nebius",
      "input": 0.6,
      "output": 3.6,
      "cacheRead": 0.12,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/Qwen3.8-27B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/Qwen3.8-27B",
      "catalogueProvider": "nebius",
      "input": 0.45,
      "output": 3,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "nebius:Qwen/QwQ-32B": {
      "source": "litellm",
      "modelKey": "nebius/Qwen/QwQ-32B",
      "catalogueProvider": "nebius",
      "input": 0.15,
      "output": 0.45,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nebius:reflection/beam": {
      "source": "litellm",
      "modelKey": "nebius/reflection/beam",
      "catalogueProvider": "nebius",
      "input": 0.25,
      "output": 1,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "nebius:thinkingmachines/Inkling-2-Small": {
      "source": "litellm",
      "modelKey": "nebius/thinkingmachines/Inkling-2-Small",
      "catalogueProvider": "nebius",
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "nebius:zai-org/GLM-5.1": {
      "source": "litellm",
      "modelKey": "nebius/zai-org/GLM-5.1",
      "catalogueProvider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "nebius:zai-org/GLM-5.2": {
      "source": "litellm",
      "modelKey": "nebius/zai-org/GLM-5.2",
      "catalogueProvider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.14,
      "observedOn": "2026-12-12"
    },
    "nebius:zai-org/GLM-5.3": {
      "source": "litellm",
      "modelKey": "nebius/zai-org/GLM-5.3",
      "catalogueProvider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "nebius:zai-org/GLM-5.3-Flash": {
      "source": "litellm",
      "modelKey": "nebius/zai-org/GLM-5.3-Flash",
      "catalogueProvider": "nebius",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "nebius:zai-org/GLM-5.4": {
      "source": "litellm",
      "modelKey": "nebius/zai-org/GLM-5.4",
      "catalogueProvider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:01-ai/yi-large": {
      "source": "litellm",
      "modelKey": "nvidia_nim/01-ai/yi-large",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:adept/fuyu-8b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/adept/fuyu-8b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ai21labs/jamba-1.5-large-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ai21labs/jamba-1.5-large-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:aisingapore/sea-lion-7b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/aisingapore/sea-lion-7b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:bigcode/starcoder2-15b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/bigcode/starcoder2-15b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:databricks/dbrx-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/databricks/dbrx-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:deepseek-ai/deepseek-coder-6.7b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/deepseek-ai/deepseek-coder-6.7b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:deepseek-ai/deepseek-v4.1-flash": {
      "source": "litellm",
      "modelKey": "nvidia_nim/deepseek-ai/deepseek-v4.1-flash",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/codegemma-1.1-7b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/codegemma-1.1-7b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/codegemma-7b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/codegemma-7b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/deplot": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/deplot",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/diffusiongemma-26b-a4b-it": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/diffusiongemma-26b-a4b-it",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/gemma-2b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/gemma-2b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/gemma-3-12b-it": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/gemma-3-12b-it",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/gemma-3-4b-it": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/gemma-3-4b-it",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/gemma-4-31b-it": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/gemma-4-31b-it",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:google/recurrentgemma-2b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/google/recurrentgemma-2b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ibm/granite-3.0-3b-a800m-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ibm/granite-3.0-3b-a800m-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ibm/granite-3.0-8b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ibm/granite-3.0-8b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ibm/granite-34b-code-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ibm/granite-34b-code-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ibm/granite-8b-code-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ibm/granite-8b-code-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:meta/codellama-70b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/meta/codellama-70b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:meta/llama-3.2-90b-vision-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/meta/llama-3.2-90b-vision-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:meta/llama-guard-4-12b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/meta/llama-guard-4-12b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:meta/llama2-70b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/meta/llama2-70b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:meta/muse-glimmer-30b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/meta/muse-glimmer-30b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:microsoft/kosmos-2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/microsoft/kosmos-2",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:microsoft/phi-3-vision-128k-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/microsoft/phi-3-vision-128k-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:microsoft/phi-3.5-moe-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/microsoft/phi-3.5-moe-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:minimaxai/minimax-m3.1-flash": {
      "source": "litellm",
      "modelKey": "nvidia_nim/minimaxai/minimax-m3.1-flash",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/codestral-22b-instruct-v0.1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/codestral-22b-instruct-v0.1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/mistral-7b-instruct-v0.3": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/mistral-7b-instruct-v0.3",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/mistral-large": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/mistral-large",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/mistral-large-2-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/mistral-large-2-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/mistral-large-4-1t-a52b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/mistral-large-4-1t-a52b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:mistralai/mixtral-8x22b-v0.1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/mistralai/mixtral-8x22b-v0.1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:moonshotai/kimi-k2.6": {
      "source": "litellm",
      "modelKey": "nvidia_nim/moonshotai/kimi-k2.6",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:moonshotai/kimi-k3.1-pro": {
      "source": "litellm",
      "modelKey": "nvidia_nim/moonshotai/kimi-k3.1-pro",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nv-mistralai/mistral-nemo-12b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nv-mistralai/mistral-nemo-12b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/ai-synthetic-video-detector": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/ai-synthetic-video-detector",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/cosmos-reason2-8b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/cosmos-reason2-8b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/embed-qa-4": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/embed-qa-4",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/ising-calibration-1.5-31b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/ising-calibration-1.5-31b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3_2-nv-rerankqa-1b-v2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3_2-nv-rerankqa-1b-v2",
      "catalogueProvider": "nvidia_nim",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemoguard-8b-content-safety": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemoguard-8b-content-safety",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemoguard-8b-topic-control": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemoguard-8b-topic-control",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemotron-51b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemotron-51b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemotron-70b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemotron-70b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemotron-safety-guard-8b-v3": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemotron-safety-guard-8b-v3",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.1-nemotron-ultra-253b-v1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.1-nemotron-ultra-253b-v1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.2-nemoretriever-1b-vlm-embed-v1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.2-nemoretriever-1b-vlm-embed-v1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-3.2-nv-embedqa-1b-v1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-3.2-nv-embedqa-1b-v1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama-nemotron-embed-vl-1b-v2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama-nemotron-embed-vl-1b-v2",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/llama3-chatqa-1.5-70b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/llama3-chatqa-1.5-70b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/mistral-nemo-minitron-8b-8k-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/mistral-nemo-minitron-8b-8k-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3-embed-1b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3-embed-1b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3-nano-omni-30b-a3b-reasoning": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3-super-120b-a12b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3-super-120b-a12b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3-ultra-550b-a55b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3-ultra-550b-a55b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-bolt-e4b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-bolt-e4b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-content-safety": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-content-safety",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-embed-1b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-embed-1b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-embed-8b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-embed-8b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-lightning-30b-a3b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-lightning-30b-a3b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-3.5-super-vl-120b-a12b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-4-340b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-4-340b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-4-340b-reward": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-4-340b-reward",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-nano-3-30b-a3b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-nano-3-30b-a3b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-parse": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-parse",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nemotron-parse-2.0": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nemotron-parse-2.0",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/neva-22b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/neva-22b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nv-embedqa-mistral-7b-v2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nv-embedqa-mistral-7b-v2",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nv-rerankqa-mistral-4b-v3": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nv-rerankqa-mistral-4b-v3",
      "catalogueProvider": "nvidia_nim",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/nvclip": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/nvclip",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/riva-translate-4b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/riva-translate-4b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/riva-translate-4b-instruct-v2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/riva-translate-4b-instruct-v2",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:nvidia/vila": {
      "source": "litellm",
      "modelKey": "nvidia_nim/nvidia/vila",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:openai/gpt-oss-20b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/openai/gpt-oss-20b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:poolside/laguna-xs-2.1": {
      "source": "litellm",
      "modelKey": "nvidia_nim/poolside/laguna-xs-2.1",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:ranking/nvidia/llama-3.2-nv-rerankqa-1b-v2": {
      "source": "litellm",
      "modelKey": "nvidia_nim/ranking/nvidia/llama-3.2-nv-rerankqa-1b-v2",
      "catalogueProvider": "nvidia_nim",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:snowflake/arctic-embed-l": {
      "source": "litellm",
      "modelKey": "nvidia_nim/snowflake/arctic-embed-l",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:stepfun-ai/step-5-preview": {
      "source": "litellm",
      "modelKey": "nvidia_nim/stepfun-ai/step-5-preview",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:thinkingmachines/inkling-2-mini": {
      "source": "litellm",
      "modelKey": "nvidia_nim/thinkingmachines/inkling-2-mini",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:thinkingmachines/inkling-2-small": {
      "source": "litellm",
      "modelKey": "nvidia_nim/thinkingmachines/inkling-2-small",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:writer/palmyra-creative-122b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/writer/palmyra-creative-122b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:writer/palmyra-fin-70b-32k": {
      "source": "litellm",
      "modelKey": "nvidia_nim/writer/palmyra-fin-70b-32k",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:writer/palmyra-med-70b": {
      "source": "litellm",
      "modelKey": "nvidia_nim/writer/palmyra-med-70b",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:writer/palmyra-med-70b-32k": {
      "source": "litellm",
      "modelKey": "nvidia_nim/writer/palmyra-med-70b-32k",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:z-ai/glm-5.3-flash": {
      "source": "litellm",
      "modelKey": "nvidia_nim/z-ai/glm-5.3-flash",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "nvidia_nim:zyphra/zamba2-7b-instruct": {
      "source": "litellm",
      "modelKey": "nvidia_nim/zyphra/zamba2-7b-instruct",
      "catalogueProvider": "nvidia_nim",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1024-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "1024-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1024-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "1024-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1024-x-1536/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "1024-x-1536/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1024-x-1536/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "1024-x-1536/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1536-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "1536-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:1536-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "1536-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:chat-latest": {
      "source": "litellm",
      "modelKey": "chat-latest",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:chatgpt-image-latest": {
      "source": "litellm",
      "modelKey": "chatgpt-image-latest",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:computer-use-preview": {
      "source": "litellm",
      "modelKey": "computer-use-preview",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:computer-use-preview-2025-03-11": {
      "source": "litellm",
      "modelKey": "computer-use-preview-2025-03-11",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 12,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:container": {
      "source": "litellm",
      "modelKey": "openai/container",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:daybreak-blue-latest": {
      "source": "litellm",
      "modelKey": "daybreak-blue-latest",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:daybreak-red-latest": {
      "source": "litellm",
      "modelKey": "daybreak-red-latest",
      "catalogueProvider": "openai",
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-3.5-turbo": {
      "source": "litellm",
      "modelKey": "ft:gpt-3.5-turbo",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-3.5-turbo-0125": {
      "source": "litellm",
      "modelKey": "ft:gpt-3.5-turbo-0125",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-3.5-turbo-0613": {
      "source": "litellm",
      "modelKey": "ft:gpt-3.5-turbo-0613",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-3.5-turbo-1106": {
      "source": "litellm",
      "modelKey": "ft:gpt-3.5-turbo-1106",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4-0613": {
      "source": "litellm",
      "modelKey": "ft:gpt-4-0613",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 60,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4.1-2025-04-14": {
      "source": "litellm",
      "modelKey": "ft:gpt-4.1-2025-04-14",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 12,
      "cacheRead": 0.75,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4.1-mini-2025-04-14": {
      "source": "litellm",
      "modelKey": "ft:gpt-4.1-mini-2025-04-14",
      "catalogueProvider": "openai",
      "input": 0.8,
      "output": 3.2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4.1-nano-2025-04-14": {
      "source": "litellm",
      "modelKey": "ft:gpt-4.1-nano-2025-04-14",
      "catalogueProvider": "openai",
      "input": 0.2,
      "output": 0.8,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4o-2024-08-06": {
      "source": "litellm",
      "modelKey": "ft:gpt-4o-2024-08-06",
      "catalogueProvider": "openai",
      "input": 3.75,
      "output": 15,
      "cacheRead": 1.875,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4o-2024-11-20": {
      "source": "litellm",
      "modelKey": "ft:gpt-4o-2024-11-20",
      "catalogueProvider": "openai",
      "input": 3.75,
      "output": 15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:ft:gpt-4o-mini-2024-07-18": {
      "source": "litellm",
      "modelKey": "ft:gpt-4o-mini-2024-07-18",
      "catalogueProvider": "openai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "openai:ft:o4-mini-2025-04-16": {
      "source": "litellm",
      "modelKey": "ft:o4-mini-2025-04-16",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 16,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-3.5-turbo": {
      "source": "litellm",
      "modelKey": "gpt-3.5-turbo",
      "catalogueProvider": "openai",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-3.5-turbo-0125": {
      "source": "litellm",
      "modelKey": "gpt-3.5-turbo-0125",
      "catalogueProvider": "openai",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-3.5-turbo-1106": {
      "source": "litellm",
      "modelKey": "gpt-3.5-turbo-1106",
      "catalogueProvider": "openai",
      "input": 1,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-3.5-turbo-16k": {
      "source": "litellm",
      "modelKey": "gpt-3.5-turbo-16k",
      "catalogueProvider": "openai",
      "input": 3,
      "output": 4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4": {
      "source": "litellm",
      "modelKey": "gpt-4",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 60,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4-0613": {
      "source": "litellm",
      "modelKey": "gpt-4-0613",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 60,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4-1106-preview": {
      "source": "litellm",
      "modelKey": "gpt-4-1106-preview",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 30,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4-turbo": {
      "source": "litellm",
      "modelKey": "gpt-4-turbo",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 30,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4-turbo-2024-04-09": {
      "source": "litellm",
      "modelKey": "gpt-4-turbo-2024-04-09",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 30,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1": {
      "source": "litellm",
      "modelKey": "gpt-4.1",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1-2025-04-14": {
      "source": "litellm",
      "modelKey": "gpt-4.1-2025-04-14",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1-mini": {
      "source": "litellm",
      "modelKey": "gpt-4.1-mini",
      "catalogueProvider": "openai",
      "input": 0.4,
      "output": 1.6,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1-mini-2025-04-14": {
      "source": "litellm",
      "modelKey": "gpt-4.1-mini-2025-04-14",
      "catalogueProvider": "openai",
      "input": 0.4,
      "output": 1.6,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1-nano": {
      "source": "litellm",
      "modelKey": "gpt-4.1-nano",
      "catalogueProvider": "openai",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4.1-nano-2025-04-14": {
      "source": "litellm",
      "modelKey": "gpt-4.1-nano-2025-04-14",
      "catalogueProvider": "openai",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o": {
      "source": "litellm",
      "modelKey": "gpt-4o",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-2024-05-13": {
      "source": "litellm",
      "modelKey": "gpt-4o-2024-05-13",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-2024-08-06": {
      "source": "litellm",
      "modelKey": "gpt-4o-2024-08-06",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-2024-11-20": {
      "source": "litellm",
      "modelKey": "gpt-4o-2024-11-20",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-audio-preview-2024-12-17": {
      "source": "litellm",
      "modelKey": "gpt-4o-audio-preview-2024-12-17",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-audio-preview-2025-06-03": {
      "source": "litellm",
      "modelKey": "gpt-4o-audio-preview-2025-06-03",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini",
      "catalogueProvider": "openai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-2024-07-18": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-2024-07-18",
      "catalogueProvider": "openai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-audio-preview-2024-12-17": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-audio-preview-2024-12-17",
      "catalogueProvider": "openai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-realtime-preview-2024-12-17": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-realtime-preview-2024-12-17",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-search-preview": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-search-preview",
      "catalogueProvider": "openai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-search-preview-2025-03-11": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-search-preview-2025-03-11",
      "catalogueProvider": "openai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-transcribe": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-transcribe",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-transcribe-2025-03-20": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-transcribe-2025-03-20",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-transcribe-2025-12-15": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-transcribe-2025-12-15",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-tts": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-tts",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-tts-2025-03-20": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-tts-2025-03-20",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-mini-tts-2025-12-15": {
      "source": "litellm",
      "modelKey": "gpt-4o-mini-tts-2025-12-15",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-search-preview": {
      "source": "litellm",
      "modelKey": "gpt-4o-search-preview",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-search-preview-2025-03-11": {
      "source": "litellm",
      "modelKey": "gpt-4o-search-preview-2025-03-11",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-transcribe": {
      "source": "litellm",
      "modelKey": "gpt-4o-transcribe",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-4o-transcribe-diarize": {
      "source": "litellm",
      "modelKey": "gpt-4o-transcribe-diarize",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5": {
      "source": "litellm",
      "modelKey": "gpt-5",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-2025-08-07": {
      "source": "litellm",
      "modelKey": "gpt-5-2025-08-07",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-chat": {
      "source": "litellm",
      "modelKey": "gpt-5-chat",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-chat-latest": {
      "source": "litellm",
      "modelKey": "gpt-5-chat-latest",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-codex": {
      "source": "litellm",
      "modelKey": "gpt-5-codex",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-mini": {
      "source": "litellm",
      "modelKey": "gpt-5-mini",
      "catalogueProvider": "openai",
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-mini-2025-08-07": {
      "source": "litellm",
      "modelKey": "gpt-5-mini-2025-08-07",
      "catalogueProvider": "openai",
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-nano": {
      "source": "litellm",
      "modelKey": "gpt-5-nano",
      "catalogueProvider": "openai",
      "input": 0.05,
      "output": 0.4,
      "cacheRead": 0.005,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-nano-2025-08-07": {
      "source": "litellm",
      "modelKey": "gpt-5-nano-2025-08-07",
      "catalogueProvider": "openai",
      "input": 0.05,
      "output": 0.4,
      "cacheRead": 0.005,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-pro": {
      "source": "litellm",
      "modelKey": "gpt-5-pro",
      "catalogueProvider": "openai",
      "input": 15,
      "output": 120,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-pro-2025-10-06": {
      "source": "litellm",
      "modelKey": "gpt-5-pro-2025-10-06",
      "catalogueProvider": "openai",
      "input": 15,
      "output": 120,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-search-api": {
      "source": "litellm",
      "modelKey": "gpt-5-search-api",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5-search-api-2025-10-14": {
      "source": "litellm",
      "modelKey": "gpt-5-search-api-2025-10-14",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1": {
      "source": "litellm",
      "modelKey": "gpt-5.1",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1-2025-11-13": {
      "source": "litellm",
      "modelKey": "gpt-5.1-2025-11-13",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1-chat-latest": {
      "source": "litellm",
      "modelKey": "gpt-5.1-chat-latest",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1-codex": {
      "source": "litellm",
      "modelKey": "gpt-5.1-codex",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1-codex-max": {
      "source": "litellm",
      "modelKey": "gpt-5.1-codex-max",
      "catalogueProvider": "openai",
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.1-codex-mini": {
      "source": "litellm",
      "modelKey": "gpt-5.1-codex-mini",
      "catalogueProvider": "openai",
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.025,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2": {
      "source": "litellm",
      "modelKey": "gpt-5.2",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2-2025-12-11": {
      "source": "litellm",
      "modelKey": "gpt-5.2-2025-12-11",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2-chat-latest": {
      "source": "litellm",
      "modelKey": "gpt-5.2-chat-latest",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2-codex": {
      "source": "litellm",
      "modelKey": "gpt-5.2-codex",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2-pro": {
      "source": "litellm",
      "modelKey": "gpt-5.2-pro",
      "catalogueProvider": "openai",
      "input": 21,
      "output": 168,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.2-pro-2025-12-11": {
      "source": "litellm",
      "modelKey": "gpt-5.2-pro-2025-12-11",
      "catalogueProvider": "openai",
      "input": 21,
      "output": 168,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.3-chat-latest": {
      "source": "litellm",
      "modelKey": "gpt-5.3-chat-latest",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.3-codex": {
      "source": "litellm",
      "modelKey": "gpt-5.3-codex",
      "catalogueProvider": "openai",
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4": {
      "source": "litellm",
      "modelKey": "gpt-5.4",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-2026-03-05": {
      "source": "litellm",
      "modelKey": "gpt-5.4-2026-03-05",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-mini": {
      "source": "litellm",
      "modelKey": "gpt-5.4-mini",
      "catalogueProvider": "openai",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-mini-2026-03-17": {
      "source": "litellm",
      "modelKey": "gpt-5.4-mini-2026-03-17",
      "catalogueProvider": "openai",
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-nano": {
      "source": "litellm",
      "modelKey": "gpt-5.4-nano",
      "catalogueProvider": "openai",
      "input": 0.2,
      "output": 1.25,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-nano-2026-03-17": {
      "source": "litellm",
      "modelKey": "gpt-5.4-nano-2026-03-17",
      "catalogueProvider": "openai",
      "input": 0.2,
      "output": 1.25,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-pro": {
      "source": "litellm",
      "modelKey": "gpt-5.4-pro",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.4-pro-2026-03-05": {
      "source": "litellm",
      "modelKey": "gpt-5.4-pro-2026-03-05",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5": {
      "source": "litellm",
      "modelKey": "gpt-5.5",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5-2026-04-23": {
      "source": "litellm",
      "modelKey": "gpt-5.5-2026-04-23",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5-cyber": {
      "source": "litellm",
      "modelKey": "gpt-5.5-cyber",
      "catalogueProvider": "openai",
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5-cyber-preview": {
      "source": "litellm",
      "modelKey": "gpt-5.5-cyber-preview",
      "catalogueProvider": "openai",
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5-pro": {
      "source": "litellm",
      "modelKey": "gpt-5.5-pro",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.5-pro-2026-04-23": {
      "source": "litellm",
      "modelKey": "gpt-5.5-pro-2026-04-23",
      "catalogueProvider": "openai",
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.6": {
      "source": "litellm",
      "modelKey": "gpt-5.6",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.6-cyber": {
      "source": "litellm",
      "modelKey": "gpt-5.6-cyber",
      "catalogueProvider": "openai",
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.6-luna": {
      "source": "litellm",
      "modelKey": "gpt-5.6-luna",
      "catalogueProvider": "openai",
      "input": 0.2,
      "output": 1.2,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.6-sol": {
      "source": "litellm",
      "modelKey": "gpt-5.6-sol",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-5.6-terra": {
      "source": "litellm",
      "modelKey": "gpt-5.6-terra",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-astra": {
      "source": "litellm",
      "modelKey": "gpt-6-astra",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-astra-healthcare": {
      "source": "litellm",
      "modelKey": "gpt-6-astra-healthcare",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-astra-law": {
      "source": "litellm",
      "modelKey": "gpt-6-astra-law",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-cyber": {
      "source": "litellm",
      "modelKey": "gpt-6-cyber",
      "catalogueProvider": "openai",
      "input": 20,
      "output": 100,
      "cacheRead": 2,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-luna": {
      "source": "litellm",
      "modelKey": "gpt-6-luna",
      "catalogueProvider": "openai",
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-luna-healthcare": {
      "source": "modelsdev",
      "modelKey": "openai/gpt-6-luna-healthcare",
      "catalogueProvider": "OpenAI",
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-rosalind": {
      "source": "litellm",
      "modelKey": "gpt-6-rosalind",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6-sol": {
      "source": "litellm",
      "modelKey": "gpt-6-sol",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.1-sol": {
      "source": "litellm",
      "modelKey": "gpt-6.1-sol",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.1-sol-healthcare": {
      "source": "litellm",
      "modelKey": "gpt-6.1-sol-healthcare",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.1-terra": {
      "source": "litellm",
      "modelKey": "gpt-6.1-terra",
      "catalogueProvider": "openai",
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.1-terra-healthcare": {
      "source": "modelsdev",
      "modelKey": "openai/gpt-6.1-terra-healthcare",
      "catalogueProvider": "OpenAI",
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.2-astra": {
      "source": "litellm",
      "modelKey": "gpt-6.2-astra",
      "catalogueProvider": "openai",
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.2-astra-healthcare": {
      "source": "litellm",
      "modelKey": "gpt-6.2-astra-healthcare",
      "catalogueProvider": "openai",
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.2-astra-law": {
      "source": "litellm",
      "modelKey": "gpt-6.2-astra-law",
      "catalogueProvider": "openai",
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.2-sol": {
      "source": "litellm",
      "modelKey": "gpt-6.2-sol",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.2-sol-healthcare": {
      "source": "litellm",
      "modelKey": "gpt-6.2-sol-healthcare",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.3-astra": {
      "source": "litellm",
      "modelKey": "gpt-6.3-astra",
      "catalogueProvider": "openai",
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-6.3-astra-healthcare": {
      "source": "modelsdev",
      "modelKey": "openai/gpt-6.3-astra-healthcare",
      "catalogueProvider": "OpenAI",
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio": {
      "source": "litellm",
      "modelKey": "gpt-audio",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio-1.5": {
      "source": "litellm",
      "modelKey": "gpt-audio-1.5",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio-2025-08-28": {
      "source": "litellm",
      "modelKey": "gpt-audio-2025-08-28",
      "catalogueProvider": "openai",
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio-mini": {
      "source": "litellm",
      "modelKey": "gpt-audio-mini",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio-mini-2025-10-06": {
      "source": "litellm",
      "modelKey": "gpt-audio-mini-2025-10-06",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-audio-mini-2025-12-15": {
      "source": "litellm",
      "modelKey": "gpt-audio-mini-2025-12-15",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-daybreak-blue-latest": {
      "source": "litellm",
      "modelKey": "gpt-daybreak-blue-latest",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-daybreak-red-latest": {
      "source": "litellm",
      "modelKey": "gpt-daybreak-red-latest",
      "catalogueProvider": "openai",
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-1": {
      "source": "litellm",
      "modelKey": "gpt-image-1",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": 2,
      "output": null,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 10,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2": {
      "source": "litellm",
      "modelKey": "gpt-image-2",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2-2026-04-21": {
      "source": "litellm",
      "modelKey": "gpt-image-2-2026-04-21",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.5-flare": {
      "source": "litellm",
      "modelKey": "gpt-image-2.5-flare",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.5-flare-2026-09-08": {
      "source": "litellm",
      "modelKey": "gpt-image-2.5-flare-2026-09-08",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.5-sunburst": {
      "source": "litellm",
      "modelKey": "gpt-image-2.5-sunburst",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.5-sunburst-2026-09-08": {
      "source": "litellm",
      "modelKey": "gpt-image-2.5-sunburst-2026-09-08",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.6-flare": {
      "source": "litellm",
      "modelKey": "gpt-image-2.6-flare",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-image-2.6-sunburst": {
      "source": "litellm",
      "modelKey": "gpt-image-2.6-sunburst",
      "catalogueProvider": "openai",
      "input": 5,
      "output": null,
      "cacheRead": 1.25,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-live-1": {
      "source": "litellm",
      "modelKey": "gpt-live-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-live-1.1": {
      "source": "litellm",
      "modelKey": "gpt-live-1.1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-live-transcribe": {
      "source": "litellm",
      "modelKey": "gpt-live-transcribe",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime": {
      "source": "litellm",
      "modelKey": "gpt-realtime",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 16,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-1.5": {
      "source": "litellm",
      "modelKey": "gpt-realtime-1.5",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 16,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-2": {
      "source": "litellm",
      "modelKey": "gpt-realtime-2",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 24,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-2.1": {
      "source": "litellm",
      "modelKey": "gpt-realtime-2.1",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 24,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-2.1-mini": {
      "source": "litellm",
      "modelKey": "gpt-realtime-2.1-mini",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-2025-08-28": {
      "source": "litellm",
      "modelKey": "gpt-realtime-2025-08-28",
      "catalogueProvider": "openai",
      "input": 4,
      "output": 16,
      "cacheRead": 0.4,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-mini": {
      "source": "litellm",
      "modelKey": "gpt-realtime-mini",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-mini-2025-12-15": {
      "source": "litellm",
      "modelKey": "gpt-realtime-mini-2025-12-15",
      "catalogueProvider": "openai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-translate": {
      "source": "litellm",
      "modelKey": "gpt-realtime-translate",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-realtime-whisper": {
      "source": "litellm",
      "modelKey": "gpt-realtime-whisper",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-rosalind-discovery": {
      "source": "litellm",
      "modelKey": "gpt-rosalind-discovery",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-rosalind-research": {
      "source": "litellm",
      "modelKey": "gpt-rosalind-research",
      "catalogueProvider": "openai",
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:gpt-transcribe": {
      "source": "litellm",
      "modelKey": "gpt-transcribe",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "high/1024-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "high/1024-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "high/1024-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1536/gpt-image-1": {
      "source": "litellm",
      "modelKey": "high/1024-x-1536/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1536/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "high/1024-x-1536/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1024-x-1536/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "high/1024-x-1536/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1536-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "high/1536-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1536-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "high/1536-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:high/1536-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "high/1536-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "low/1024-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1024/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "low/1024-x-1024/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "low/1024-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "low/1024-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1536/gpt-image-1": {
      "source": "litellm",
      "modelKey": "low/1024-x-1536/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1536/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "low/1024-x-1536/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1536/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "low/1024-x-1536/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1024-x-1536/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "low/1024-x-1536/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1536-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "low/1536-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1536-x-1024/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "low/1536-x-1024/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1536-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "low/1536-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:low/1536-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "low/1536-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1024/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1024/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1536/gpt-image-1": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1536/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1536/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1536/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1536/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1536/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1024-x-1536/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "medium/1024-x-1536/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1536-x-1024/gpt-image-1": {
      "source": "litellm",
      "modelKey": "medium/1536-x-1024/gpt-image-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1536-x-1024/gpt-image-1-mini": {
      "source": "litellm",
      "modelKey": "medium/1536-x-1024/gpt-image-1-mini",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1536-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "medium/1536-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:medium/1536-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "medium/1536-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:o1": {
      "source": "litellm",
      "modelKey": "o1",
      "catalogueProvider": "openai",
      "input": 15,
      "output": 60,
      "cacheRead": 7.5,
      "observedOn": "2026-12-12"
    },
    "openai:o1-2024-12-17": {
      "source": "litellm",
      "modelKey": "o1-2024-12-17",
      "catalogueProvider": "openai",
      "input": 15,
      "output": 60,
      "cacheRead": 7.5,
      "observedOn": "2026-12-12"
    },
    "openai:o1-pro": {
      "source": "litellm",
      "modelKey": "o1-pro",
      "catalogueProvider": "openai",
      "input": 150,
      "output": 600,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:o1-pro-2025-03-19": {
      "source": "litellm",
      "modelKey": "o1-pro-2025-03-19",
      "catalogueProvider": "openai",
      "input": 150,
      "output": 600,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:o3": {
      "source": "litellm",
      "modelKey": "o3",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:o3-2025-04-16": {
      "source": "litellm",
      "modelKey": "o3-2025-04-16",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:o3-deep-research": {
      "source": "litellm",
      "modelKey": "o3-deep-research",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 40,
      "cacheRead": 2.5,
      "observedOn": "2026-12-12"
    },
    "openai:o3-deep-research-2025-06-26": {
      "source": "litellm",
      "modelKey": "o3-deep-research-2025-06-26",
      "catalogueProvider": "openai",
      "input": 10,
      "output": 40,
      "cacheRead": 2.5,
      "observedOn": "2026-12-12"
    },
    "openai:o3-mini": {
      "source": "litellm",
      "modelKey": "o3-mini",
      "catalogueProvider": "openai",
      "input": 1.1,
      "output": 4.4,
      "cacheRead": 0.55,
      "observedOn": "2026-12-12"
    },
    "openai:o3-mini-2025-01-31": {
      "source": "litellm",
      "modelKey": "o3-mini-2025-01-31",
      "catalogueProvider": "openai",
      "input": 1.1,
      "output": 4.4,
      "cacheRead": 0.55,
      "observedOn": "2026-12-12"
    },
    "openai:o3-pro": {
      "source": "litellm",
      "modelKey": "o3-pro",
      "catalogueProvider": "openai",
      "input": 20,
      "output": 80,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:o3-pro-2025-06-10": {
      "source": "litellm",
      "modelKey": "o3-pro-2025-06-10",
      "catalogueProvider": "openai",
      "input": 20,
      "output": 80,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:o4-mini": {
      "source": "litellm",
      "modelKey": "o4-mini",
      "catalogueProvider": "openai",
      "input": 1.1,
      "output": 4.4,
      "cacheRead": 0.275,
      "observedOn": "2026-12-12"
    },
    "openai:o4-mini-2025-04-16": {
      "source": "litellm",
      "modelKey": "o4-mini-2025-04-16",
      "catalogueProvider": "openai",
      "input": 1.1,
      "output": 4.4,
      "cacheRead": 0.275,
      "observedOn": "2026-12-12"
    },
    "openai:o4-mini-deep-research": {
      "source": "litellm",
      "modelKey": "o4-mini-deep-research",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:o4-mini-deep-research-2025-06-26": {
      "source": "litellm",
      "modelKey": "o4-mini-deep-research-2025-06-26",
      "catalogueProvider": "openai",
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "openai:omni-moderation-2024-09-26": {
      "source": "litellm",
      "modelKey": "omni-moderation-2024-09-26",
      "catalogueProvider": "openai",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:omni-moderation-csam-latest": {
      "source": "litellm",
      "modelKey": "omni-moderation-csam-latest",
      "catalogueProvider": "openai",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:omni-moderation-latest": {
      "source": "litellm",
      "modelKey": "omni-moderation-latest",
      "catalogueProvider": "openai",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:Qwen/Qwen3-ASR-1.7B": {
      "source": "litellm",
      "modelKey": "openai/Qwen/Qwen3-ASR-1.7B",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:sora-2": {
      "source": "litellm",
      "modelKey": "openai/sora-2",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:sora-2-pro": {
      "source": "litellm",
      "modelKey": "openai/sora-2-pro",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:sora-2-pro-high-res": {
      "source": "litellm",
      "modelKey": "openai/sora-2-pro-high-res",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1024-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "standard/1024-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1024-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "standard/1024-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1024-x-1536/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "standard/1024-x-1536/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1024-x-1536/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "standard/1024-x-1536/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1536-x-1024/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "standard/1536-x-1024/gpt-image-1.5",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:standard/1536-x-1024/gpt-image-1.5-2025-12-16": {
      "source": "litellm",
      "modelKey": "standard/1536-x-1024/gpt-image-1.5-2025-12-16",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:text-embedding-3-large": {
      "source": "litellm",
      "modelKey": "text-embedding-3-large",
      "catalogueProvider": "openai",
      "input": 0.13,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:text-embedding-3-small": {
      "source": "litellm",
      "modelKey": "text-embedding-3-small",
      "catalogueProvider": "openai",
      "input": 0.02,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:text-embedding-ada-002": {
      "source": "litellm",
      "modelKey": "text-embedding-ada-002",
      "catalogueProvider": "openai",
      "input": 0.1,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:text-embedding-ada-002-v2": {
      "source": "litellm",
      "modelKey": "text-embedding-ada-002-v2",
      "catalogueProvider": "openai",
      "input": 0.1,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:tts-1": {
      "source": "litellm",
      "modelKey": "tts-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:tts-1-1106": {
      "source": "litellm",
      "modelKey": "tts-1-1106",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:tts-1-hd": {
      "source": "litellm",
      "modelKey": "tts-1-hd",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:tts-1-hd-1106": {
      "source": "litellm",
      "modelKey": "tts-1-hd-1106",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "openai:whisper-1": {
      "source": "litellm",
      "modelKey": "whisper-1",
      "catalogueProvider": "openai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "perplexity:sonar": {
      "source": "modelsdev",
      "modelKey": "perplexity/sonar",
      "catalogueProvider": "Perplexity",
      "input": 1,
      "output": 1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "perplexity:sonar-deep-research": {
      "source": "modelsdev",
      "modelKey": "perplexity/sonar-deep-research",
      "catalogueProvider": "Perplexity",
      "input": 2,
      "output": 8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "perplexity:sonar-pro": {
      "source": "modelsdev",
      "modelKey": "perplexity/sonar-pro",
      "catalogueProvider": "Perplexity",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "perplexity:sonar-reasoning-pro": {
      "source": "modelsdev",
      "modelKey": "perplexity/sonar-reasoning-pro",
      "catalogueProvider": "Perplexity",
      "input": 2,
      "output": 8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4-flash": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4-flash",
      "catalogueProvider": "dashscope",
      "input": 0.2,
      "output": 0.4,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4-flash-0731": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4-flash-0731",
      "catalogueProvider": "dashscope",
      "input": 0.44,
      "output": 1.32,
      "cacheRead": 0.044,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4-pro": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4-pro",
      "catalogueProvider": "dashscope",
      "input": 2.4,
      "output": 4.8,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4-pro-0813": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4-pro-0813",
      "catalogueProvider": "dashscope",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.132,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4.1-flash": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4.1-flash",
      "catalogueProvider": "dashscope",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "qwen:deepseek-v4.1-flash-1017": {
      "source": "litellm",
      "modelKey": "dashscope/deepseek-v4.1-flash-1017",
      "catalogueProvider": "dashscope",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.1": {
      "source": "litellm",
      "modelKey": "dashscope/glm-5.1",
      "catalogueProvider": "dashscope",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.2": {
      "source": "litellm",
      "modelKey": "dashscope/glm-5.2",
      "catalogueProvider": "dashscope",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.28,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.2-fast-preview": {
      "source": "litellm",
      "modelKey": "dashscope/glm-5.2-fast-preview",
      "catalogueProvider": "dashscope",
      "input": 2.8,
      "output": 8.8,
      "cacheRead": 0.56,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.3": {
      "source": "litellm",
      "modelKey": "dashscope/glm-5.3",
      "catalogueProvider": "dashscope",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.28,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.3-prime": {
      "source": "modelsdev",
      "modelKey": "alibaba/glm-5.3-prime",
      "catalogueProvider": "Alibaba",
      "input": 2.8,
      "output": 8.8,
      "cacheRead": 0.56,
      "observedOn": "2026-12-12"
    },
    "qwen:glm-5.4": {
      "source": "modelsdev",
      "modelKey": "alibaba/glm-5.4",
      "catalogueProvider": "Alibaba",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.28,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.0-i2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.0-i2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.0-r2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.0-r2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.0-t2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.0-t2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.1-i2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.1-i2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.1-r2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.1-r2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:happyhorse-1.1-t2v": {
      "source": "litellm",
      "modelKey": "dashscope/happyhorse-1.1-t2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:kimi-k2.7-code": {
      "source": "litellm",
      "modelKey": "dashscope/kimi-k2.7-code",
      "catalogueProvider": "dashscope",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.19,
      "observedOn": "2026-12-12"
    },
    "qwen:kimi-k3": {
      "source": "litellm",
      "modelKey": "dashscope/kimi-k3",
      "catalogueProvider": "dashscope",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "qwen:kimi-k3.1-pro": {
      "source": "litellm",
      "modelKey": "dashscope/kimi-k3.1-pro",
      "catalogueProvider": "dashscope",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "qwen:kimi-k3.1-pro-prime": {
      "source": "modelsdev",
      "modelKey": "alibaba/kimi-k3.1-pro-prime",
      "catalogueProvider": "Alibaba",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "qwen:kimi/kimi-k3": {
      "source": "modelsdev",
      "modelKey": "alibaba/kimi/kimi-k3",
      "catalogueProvider": "Alibaba",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "qwen:mindlab/macaron-v1-tall": {
      "source": "modelsdev",
      "modelKey": "alibaba/mindlab/macaron-v1-tall",
      "catalogueProvider": "Alibaba",
      "input": 0.45,
      "output": 2.6,
      "cacheRead": 0.08,
      "observedOn": "2026-12-12"
    },
    "qwen:mindlab/macaron-v1.1-coding-venti": {
      "source": "modelsdev",
      "modelKey": "alibaba/mindlab/macaron-v1.1-coding-venti",
      "catalogueProvider": "Alibaba",
      "input": 1.19,
      "output": 3.74,
      "cacheRead": 0.22,
      "observedOn": "2026-12-12"
    },
    "qwen:mindlab/macaron-v1.1-venti": {
      "source": "modelsdev",
      "modelKey": "alibaba/mindlab/macaron-v1.1-venti",
      "catalogueProvider": "Alibaba",
      "input": 1.19,
      "output": 3.74,
      "cacheRead": 0.22,
      "observedOn": "2026-12-12"
    },
    "qwen:mindlab/macaron-v1.1-venti-pro": {
      "source": "modelsdev",
      "modelKey": "alibaba/mindlab/macaron-v1.1-venti-pro",
      "catalogueProvider": "Alibaba",
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-audio-3.0-tts-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-audio-3.0-tts-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-audio-3.0-tts-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-audio-3.0-tts-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-audio-3.1-tts-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-audio-3.1-tts-flash",
      "catalogueProvider": "dashscope",
      "input": 0.23,
      "output": 1.87,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-audio-3.1-tts-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-audio-3.1-tts-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-coder": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-coder",
      "catalogueProvider": "dashscope",
      "input": 0.3,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-flash-2025-07-28": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-flash-2025-07-28",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-flash-character": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-flash-character",
      "catalogueProvider": "Alibaba",
      "input": 0.05,
      "output": 0.4,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-image-2.0": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-image-2.0",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-image-2.0-pro": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-image-2.0-pro",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-image-3.0": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-image-3.0",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-image-3.0-pro": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-image-3.0-pro",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-max": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-max",
      "catalogueProvider": "dashscope",
      "input": 1.6,
      "output": 6.4,
      "cacheRead": 0.32,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-mt-flash": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-mt-flash",
      "catalogueProvider": "Alibaba",
      "input": 0.16,
      "output": 0.49,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-mt-lite": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-mt-lite",
      "catalogueProvider": "Alibaba",
      "input": 0.12,
      "output": 0.36,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-mt-plus": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-mt-plus",
      "catalogueProvider": "Alibaba",
      "input": 2.46,
      "output": 7.37,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-01-25": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-01-25",
      "catalogueProvider": "dashscope",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-04-28": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-04-28",
      "catalogueProvider": "dashscope",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-07-14": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-07-14",
      "catalogueProvider": "dashscope",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-07-28": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-07-28",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-09-11": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-09-11",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-2025-12-01": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-2025-12-01",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-character": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-plus-character",
      "catalogueProvider": "Alibaba",
      "input": 0.5,
      "output": 1.4,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-character-ja": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-plus-character-ja",
      "catalogueProvider": "Alibaba",
      "input": 0.5,
      "output": 1.4,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-plus-latest": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-plus-latest",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-turbo": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-turbo",
      "catalogueProvider": "dashscope",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-turbo-2024-11-01": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-turbo-2024-11-01",
      "catalogueProvider": "dashscope",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-turbo-2025-04-28": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-turbo-2025-04-28",
      "catalogueProvider": "dashscope",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-turbo-latest": {
      "source": "litellm",
      "modelKey": "dashscope/qwen-turbo-latest",
      "catalogueProvider": "dashscope",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen-vl-ocr": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen-vl-ocr",
      "catalogueProvider": "Alibaba",
      "input": 0.07,
      "output": 0.16,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-30b-a3b": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-30b-a3b",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-coder-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-coder-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-coder-flash-2025-07-28": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-coder-flash-2025-07-28",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-coder-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-coder-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-coder-plus-2025-07-22": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-coder-plus-2025-07-22",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-max": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-max",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-max-2026-01-23": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-max-2026-01-23",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-max-preview": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-max-preview",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-next-80b-a3b-instruct": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-next-80b-a3b-instruct",
      "catalogueProvider": "dashscope",
      "input": 0.15,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-next-80b-a3b-thinking": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-next-80b-a3b-thinking",
      "catalogueProvider": "dashscope",
      "input": 0.15,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-omni-flash": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3-omni-flash",
      "catalogueProvider": "Alibaba",
      "input": 0.43,
      "output": 1.66,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-tts-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-tts-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-235b-a22b-instruct": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-vl-235b-a22b-instruct",
      "catalogueProvider": "dashscope",
      "input": 0.4,
      "output": 1.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-235b-a22b-thinking": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-vl-235b-a22b-thinking",
      "catalogueProvider": "dashscope",
      "input": 0.4,
      "output": 4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-30b-a3b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3-vl-30b-a3b",
      "catalogueProvider": "Alibaba",
      "input": 0.2,
      "output": 0.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-32b-instruct": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-vl-32b-instruct",
      "catalogueProvider": "dashscope",
      "input": 0.16,
      "output": 0.64,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-32b-thinking": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-vl-32b-thinking",
      "catalogueProvider": "dashscope",
      "input": 0.16,
      "output": 2.87,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3-vl-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3-vl-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-122b-a10b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-122b-a10b",
      "catalogueProvider": "Alibaba",
      "input": 0.4,
      "output": 3.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-27b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-27b",
      "catalogueProvider": "Alibaba",
      "input": 0.3,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-35b-a3b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-35b-a3b",
      "catalogueProvider": "Alibaba",
      "input": 0.25,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-397b-a17b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-397b-a17b",
      "catalogueProvider": "Alibaba",
      "input": 0.6,
      "output": 3.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.5-flash",
      "catalogueProvider": "dashscope",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-flash-2026-02-23": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.5-flash-2026-02-23",
      "catalogueProvider": "dashscope",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-omni-flash": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-omni-flash",
      "catalogueProvider": "Alibaba",
      "input": 0.4,
      "output": 2.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-omni-plus": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.5-omni-plus",
      "catalogueProvider": "Alibaba",
      "input": 1.4,
      "output": 8.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.5-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-plus-2026-02-15": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.5-plus-2026-02-15",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.5-plus-2026-04-20": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.5-plus-2026-04-20",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-27b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.6-27b",
      "catalogueProvider": "Alibaba",
      "input": 0.6,
      "output": 3.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-35b-a3b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen3.6-35b-a3b",
      "catalogueProvider": "Alibaba",
      "input": 0.375,
      "output": 2.25,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.6-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-flash-2026-04-16": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.6-flash-2026-04-16",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.6-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.6-plus-2026-04-02": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.6-plus-2026-04-02",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-flash",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-flash-2026-07-15": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-flash-2026-07-15",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-max": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-max",
      "catalogueProvider": "dashscope",
      "input": 2.5,
      "output": 7.5,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-max-2026-05-20": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-max-2026-05-20",
      "catalogueProvider": "dashscope",
      "input": 2.5,
      "output": 7.5,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-max-2026-06-08": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-max-2026-06-08",
      "catalogueProvider": "dashscope",
      "input": 2.5,
      "output": 7.5,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-plus",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.7-plus-2026-05-26": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.7-plus-2026-05-26",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.8-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.8-flash",
      "catalogueProvider": "dashscope",
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.016,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.8-max": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.8-max",
      "catalogueProvider": "dashscope",
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen3.8-omni-flash": {
      "source": "litellm",
      "modelKey": "dashscope/qwen3.8-omni-flash",
      "catalogueProvider": "dashscope",
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.016,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen4-35b-a3b": {
      "source": "modelsdev",
      "modelKey": "alibaba/qwen4-35b-a3b",
      "catalogueProvider": "Alibaba",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": 0.003,
      "observedOn": "2026-12-12"
    },
    "qwen:qwen4-max": {
      "source": "litellm",
      "modelKey": "dashscope/qwen4-max",
      "catalogueProvider": "dashscope",
      "input": 1.5,
      "output": 4.5,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "qwen:qwq-plus": {
      "source": "litellm",
      "modelKey": "dashscope/qwq-plus",
      "catalogueProvider": "dashscope",
      "input": 0.8,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:wan2.7-i2v": {
      "source": "litellm",
      "modelKey": "dashscope/wan2.7-i2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:wan2.7-r2v": {
      "source": "litellm",
      "modelKey": "dashscope/wan2.7-r2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:wan2.7-t2v": {
      "source": "litellm",
      "modelKey": "dashscope/wan2.7-t2v",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:wan3.0-video": {
      "source": "litellm",
      "modelKey": "dashscope/wan3.0-video",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:wan3.0-video-prime": {
      "source": "litellm",
      "modelKey": "dashscope/wan3.0-video-prime",
      "catalogueProvider": "dashscope",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "qwen:ZHIPU/GLM-5.2": {
      "source": "modelsdev",
      "modelKey": "alibaba/ZHIPU/GLM-5.2",
      "catalogueProvider": "Alibaba",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "qwen:ZHIPU/GLM-5.3": {
      "source": "modelsdev",
      "modelKey": "alibaba/ZHIPU/GLM-5.3",
      "catalogueProvider": "Alibaba",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "sambanova:DeepSeek-R1": {
      "source": "litellm",
      "modelKey": "sambanova/DeepSeek-R1",
      "catalogueProvider": "sambanova",
      "input": 5,
      "output": 7,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:DeepSeek-V3.1": {
      "source": "litellm",
      "modelKey": "sambanova/DeepSeek-V3.1",
      "catalogueProvider": "sambanova",
      "input": 3,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:DeepSeek-V3.2": {
      "source": "litellm",
      "modelKey": "sambanova/DeepSeek-V3.2",
      "catalogueProvider": "sambanova",
      "input": 3,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:gemma-4-31B-it": {
      "source": "litellm",
      "modelKey": "sambanova/gemma-4-31B-it",
      "catalogueProvider": "sambanova",
      "input": 0.38,
      "output": 1.15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:gpt-oss-120b": {
      "source": "litellm",
      "modelKey": "sambanova/gpt-oss-120b",
      "catalogueProvider": "sambanova",
      "input": 0.22,
      "output": 0.59,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:Llama-4-Maverick-17B-128E-Instruct": {
      "source": "litellm",
      "modelKey": "sambanova/Llama-4-Maverick-17B-128E-Instruct",
      "catalogueProvider": "sambanova",
      "input": 0.63,
      "output": 1.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:Meta-Llama-3.3-70B-Instruct": {
      "source": "litellm",
      "modelKey": "sambanova/Meta-Llama-3.3-70B-Instruct",
      "catalogueProvider": "sambanova",
      "input": 0.6,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "sambanova:MiniMax-M2.7": {
      "source": "litellm",
      "modelKey": "sambanova/MiniMax-M2.7",
      "catalogueProvider": "sambanova",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/deepseek-v3.2": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/deepseek-v3.2",
      "catalogueProvider": "tencent",
      "input": 0.28,
      "output": 0.42,
      "cacheRead": 0.056,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/glm-5.2": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/glm-5.2",
      "catalogueProvider": "tencent",
      "input": 1.12,
      "output": 3.92,
      "cacheRead": 0.28,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/glm-5.3": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/glm-5.3",
      "catalogueProvider": "tencent",
      "input": 1.1116,
      "output": 3.8907,
      "cacheRead": 0.2779,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/glm-5.3-flash": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/glm-5.3-flash",
      "catalogueProvider": "tencent",
      "input": 0.11116,
      "output": 0.38907,
      "cacheRead": 0.03196,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/glm-5.3-flashx": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/glm-5.3-flashx",
      "catalogueProvider": "tencent",
      "input": 0.28,
      "output": 0.97,
      "cacheRead": 0.079,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/glm-5.4": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/glm-5.4",
      "catalogueProvider": "tencent",
      "input": 1.1116,
      "output": 3.8907,
      "cacheRead": 0.2779,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/kimi-k2.5": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/kimi-k2.5",
      "catalogueProvider": "tencent",
      "input": 0.56,
      "output": 2.94,
      "cacheRead": 0.098,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/kimi-k3": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/kimi-k3",
      "catalogueProvider": "tencent",
      "input": 2.731,
      "output": 13.653,
      "cacheRead": 0.2731,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/kimi-k3.1-pro": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/kimi-k3.1-pro",
      "catalogueProvider": "tencent",
      "input": 1.775,
      "output": 9.284,
      "cacheRead": 0.177,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/kimi-k3.1-pro-highspeed": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/kimi-k3.1-pro-highspeed",
      "catalogueProvider": "tencent",
      "input": 3.55,
      "output": 18.567,
      "cacheRead": 0.177,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/minimax-m3.1-flash": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/minimax-m3.1-flash",
      "catalogueProvider": "tencent",
      "input": 0.139,
      "output": 0.556,
      "cacheRead": 0.014,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:ap-guangzhou/minimax-m4": {
      "source": "litellm",
      "modelKey": "tencent/ap-guangzhou/minimax-m4",
      "catalogueProvider": "tencent",
      "input": 0.695,
      "output": 2.779,
      "cacheRead": 0.042,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v3.2": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v3.2",
      "catalogueProvider": "tencent",
      "input": 0.57,
      "output": 1.71,
      "cacheRead": 0.114,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4-flash": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4-flash",
      "catalogueProvider": "tencent",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.0028,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4-flash-202605": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4-flash-202605",
      "catalogueProvider": "tencent",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4-pro": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4-pro",
      "catalogueProvider": "tencent",
      "input": 1.74,
      "output": 3.48,
      "cacheRead": 0.145,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4-pro-0813": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4-pro-0813",
      "catalogueProvider": "tencent",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4-pro-202606": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4-pro-202606",
      "catalogueProvider": "tencent",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4.1-flash": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4.1-flash",
      "catalogueProvider": "tencent",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:deepseek-v4.1-flash-1017": {
      "source": "litellm",
      "modelKey": "tencent/deepseek-v4.1-flash-1017",
      "catalogueProvider": "tencent",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:glm-5.2": {
      "source": "litellm",
      "modelKey": "tencent/glm-5.2",
      "catalogueProvider": "tencent",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:glm-5.3": {
      "source": "litellm",
      "modelKey": "tencent/glm-5.3",
      "catalogueProvider": "tencent",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:glm-5.3-flash": {
      "source": "litellm",
      "modelKey": "tencent/glm-5.3-flash",
      "catalogueProvider": "tencent",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:glm-5.3-flashx": {
      "source": "litellm",
      "modelKey": "tencent/glm-5.3-flashx",
      "catalogueProvider": "tencent",
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:glm-5.4": {
      "source": "litellm",
      "modelKey": "tencent/glm-5.4",
      "catalogueProvider": "tencent",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:hy3": {
      "source": "litellm",
      "modelKey": "tencent/hy3",
      "catalogueProvider": "tencent",
      "input": 0.132,
      "output": 0.528,
      "cacheRead": 0.033,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:hy4": {
      "source": "litellm",
      "modelKey": "tencent/hy4",
      "catalogueProvider": "tencent",
      "input": 0.417,
      "output": 1.2505,
      "cacheRead": 0.021,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:hy4-flash": {
      "source": "litellm",
      "modelKey": "tencent/hy4-flash",
      "catalogueProvider": "tencent",
      "input": 0.07,
      "output": 0.281,
      "cacheRead": 0.003,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:hy4-preview": {
      "source": "litellm",
      "modelKey": "tencent/hy4-preview",
      "catalogueProvider": "tencent",
      "input": 0.417,
      "output": 1.2505,
      "cacheRead": 0.021,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k2.5": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k2.5",
      "catalogueProvider": "tencent",
      "input": 0.6,
      "output": 3,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k2.6": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k2.6",
      "catalogueProvider": "tencent",
      "input": 0.858,
      "output": 3.566,
      "cacheRead": 0.145,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k2.7-code": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k2.7-code",
      "catalogueProvider": "tencent",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.19,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k2.7-code-highspeed": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k2.7-code-highspeed",
      "catalogueProvider": "tencent",
      "input": 1.9,
      "output": 8,
      "cacheRead": 0.38,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k2.8-preview": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k2.8-preview",
      "catalogueProvider": "tencent",
      "input": 1,
      "output": 4,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k3": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k3",
      "catalogueProvider": "tencent",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k3.1-pro": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k3.1-pro",
      "catalogueProvider": "tencent",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:kimi-k3.1-pro-highspeed": {
      "source": "litellm",
      "modelKey": "tencent/kimi-k3.1-pro-highspeed",
      "catalogueProvider": "tencent",
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:minimax-m3": {
      "source": "litellm",
      "modelKey": "tencent/minimax-m3",
      "catalogueProvider": "tencent",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:minimax-m3.1-flash": {
      "source": "litellm",
      "modelKey": "tencent/minimax-m3.1-flash",
      "catalogueProvider": "tencent",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:minimax-m4": {
      "source": "litellm",
      "modelKey": "tencent/minimax-m4",
      "catalogueProvider": "tencent",
      "input": 0.8,
      "output": 3.1,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:seedream-image-v5.0-flash": {
      "source": "litellm",
      "modelKey": "tencent/seedream-image-v5.0-flash",
      "catalogueProvider": "tencent",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:seedream-image-v5.0-lite": {
      "source": "litellm",
      "modelKey": "tencent/seedream-image-v5.0-lite",
      "catalogueProvider": "tencent",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "tencent_hunyuan:seedream-image-v5.0-pro": {
      "source": "litellm",
      "modelKey": "tencent/seedream-image-v5.0-pro",
      "catalogueProvider": "tencent",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:arcee-ai/trinity-mini": {
      "source": "litellm",
      "modelKey": "together_ai/arcee-ai/trinity-mini",
      "catalogueProvider": "together_ai",
      "input": 0.045,
      "output": 0.15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:arize-ai/qwen-2-1.5b-instruct": {
      "source": "litellm",
      "modelKey": "together_ai/arize-ai/qwen-2-1.5b-instruct",
      "catalogueProvider": "together_ai",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:BAAI/bge-base-en-v1.5": {
      "source": "litellm",
      "modelKey": "together_ai/BAAI/bge-base-en-v1.5",
      "catalogueProvider": "together_ai",
      "input": 0.008,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.1-kontext-max": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.1-kontext-max",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.1-kontext-pro": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.1-kontext-pro",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.1.1-pro": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.1.1-pro",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.2-dev": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.2-dev",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.2-flex": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.2-flex",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.2-max": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.2-max",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:black-forest-labs/FLUX.2-pro": {
      "source": "litellm",
      "modelKey": "together_ai/black-forest-labs/FLUX.2-pro",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:ByteDance-Seed/Seedream-3.0": {
      "source": "litellm",
      "modelKey": "together_ai/ByteDance-Seed/Seedream-3.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:ByteDance-Seed/Seedream-4.0": {
      "source": "litellm",
      "modelKey": "together_ai/ByteDance-Seed/Seedream-4.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:ByteDance/Seedream-5.0-lite": {
      "source": "litellm",
      "modelKey": "together_ai/ByteDance/Seedream-5.0-lite",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:canopylabs/orpheus-3b-0.1-ft": {
      "source": "litellm",
      "modelKey": "together_ai/canopylabs/orpheus-3b-0.1-ft",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:cartesia/sonic": {
      "source": "litellm",
      "modelKey": "together_ai/cartesia/sonic",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:cartesia/sonic-3": {
      "source": "litellm",
      "modelKey": "together_ai/cartesia/sonic-3",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-R1-0528": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-R1-0528",
      "catalogueProvider": "together_ai",
      "input": 3,
      "output": 7,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V3": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V3",
      "catalogueProvider": "together_ai",
      "input": 1.25,
      "output": 1.25,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V3.1": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V3.1",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 1.7,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4-Flash-0731": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4-Flash-0731",
      "catalogueProvider": "together_ai",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4-Pro-0813": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4-Pro-0813",
      "catalogueProvider": "together_ai",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.13,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4.1-Flash": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4.1-Flash",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4.1-Flash-1017": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.012,
      "observedOn": "2026-12-12"
    },
    "together:deepseek-ai/DeepSeek-V4.1-Flash-1017-spot": {
      "source": "litellm",
      "modelKey": "together_ai/deepseek-ai/DeepSeek-V4.1-Flash-1017-spot",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.8,
      "cacheRead": 0.004,
      "observedOn": "2026-12-12"
    },
    "together:elorian-labs/glimpse-1.0": {
      "source": "litellm",
      "modelKey": "together_ai/elorian-labs/glimpse-1.0",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 3,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "together:essentialai/rnj-1-instruct": {
      "source": "litellm",
      "modelKey": "together_ai/essentialai/rnj-1-instruct",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.15,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:google/flash-image-2.5": {
      "source": "litellm",
      "modelKey": "together_ai/google/flash-image-2.5",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:google/flash-image-3.1": {
      "source": "litellm",
      "modelKey": "together_ai/google/flash-image-3.1",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:google/flash-image-3.1-lite": {
      "source": "litellm",
      "modelKey": "together_ai/google/flash-image-3.1-lite",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:google/gemini-3-pro-image": {
      "source": "litellm",
      "modelKey": "together_ai/google/gemini-3-pro-image",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:google/gemma-4-31B-it": {
      "source": "litellm",
      "modelKey": "together_ai/google/gemma-4-31B-it",
      "catalogueProvider": "together_ai",
      "input": 0.39,
      "output": 0.97,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:hexgrad/Kokoro-82M": {
      "source": "litellm",
      "modelKey": "together_ai/hexgrad/Kokoro-82M",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:ideogram/ideogram-3.0": {
      "source": "litellm",
      "modelKey": "together_ai/ideogram/ideogram-3.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:ideogram/ideogram-4.0": {
      "source": "litellm",
      "modelKey": "together_ai/ideogram/ideogram-4.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Llama-3.1-405B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Llama-3.1-405B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 3.5,
      "output": 3.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Llama-3.2-1B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Llama-3.2-1B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.06,
      "output": 0.06,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Llama-3.2-3B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Llama-3.2-3B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.06,
      "output": 0.06,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Llama-3.3-70B-Instruct-Turbo": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo",
      "catalogueProvider": "together_ai",
      "input": 1.04,
      "output": 1.04,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Llama-4-Scout-17B-16E-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Llama-4-Scout-17B-16E-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.18,
      "output": 0.59,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo",
      "catalogueProvider": "together_ai",
      "input": 0.88,
      "output": 0.88,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Meta-Llama-3.1-8B": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Meta-Llama-3.1-8B",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo": {
      "source": "litellm",
      "modelKey": "together_ai/meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      "catalogueProvider": "together_ai",
      "input": 0.18,
      "output": 0.18,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:meta-models/Muse-Glimmer-30B": {
      "source": "litellm",
      "modelKey": "together_ai/meta-models/Muse-Glimmer-30B",
      "catalogueProvider": "together_ai",
      "input": 0.35,
      "output": 1.5,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "together:meta-models/Muse-Spark-Open-816B-A42B": {
      "source": "litellm",
      "modelKey": "together_ai/meta-models/Muse-Spark-Open-816B-A42B",
      "catalogueProvider": "together_ai",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "observedOn": "2026-12-12"
    },
    "together:MiniMaxAI/MiniMax-M2.7": {
      "source": "litellm",
      "modelKey": "together_ai/MiniMaxAI/MiniMax-M2.7",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "together:MiniMaxAI/MiniMax-M3": {
      "source": "litellm",
      "modelKey": "together_ai/MiniMaxAI/MiniMax-M3",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "observedOn": "2026-12-12"
    },
    "together:MiniMaxAI/MiniMax-M3.1-Flash": {
      "source": "litellm",
      "modelKey": "together_ai/MiniMaxAI/MiniMax-M3.1-Flash",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "observedOn": "2026-12-12"
    },
    "together:mistralai/Ministral-3-14B-Instruct-2512": {
      "source": "litellm",
      "modelKey": "together_ai/mistralai/Ministral-3-14B-Instruct-2512",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:mistralai/Mistral-7B-Instruct-v0.3": {
      "source": "litellm",
      "modelKey": "together_ai/mistralai/Mistral-7B-Instruct-v0.3",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:mistralai/Mistral-Small-24B-Instruct-2501": {
      "source": "litellm",
      "modelKey": "together_ai/mistralai/Mistral-Small-24B-Instruct-2501",
      "catalogueProvider": "together_ai",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:mistralai/Mixtral-8x7B-Instruct-v0.1": {
      "source": "litellm",
      "modelKey": "together_ai/mistralai/Mixtral-8x7B-Instruct-v0.1",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 0.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K2-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K2-Instruct",
      "catalogueProvider": "together_ai",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K2.5-fp4": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K2.5-fp4",
      "catalogueProvider": "together_ai",
      "input": 0.5,
      "output": 2.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K2.6": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K2.6",
      "catalogueProvider": "together_ai",
      "input": 1.2,
      "output": 4.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K2.7-Code": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K2.7-Code",
      "catalogueProvider": "together_ai",
      "input": 0.95,
      "output": 4,
      "cacheRead": 0.19,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K3": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K3",
      "catalogueProvider": "together_ai",
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "together:moonshotai/Kimi-K3.1-Pro": {
      "source": "litellm",
      "modelKey": "together_ai/moonshotai/Kimi-K3.1-Pro",
      "catalogueProvider": "together_ai",
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/nemotron-3-asr-streaming-0.6b": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/nemotron-3-asr-streaming-0.6b",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/nemotron-3-ultra-550b-a55b": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/nemotron-3-ultra-550b-a55b",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 3.6,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/nemotron-3.5-asr-streaming-0.6b": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/nemotron-3.5-asr-streaming-0.6b",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/NVIDIA-Nemotron-3.5-Super-VL": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/NVIDIA-Nemotron-3.5-Super-VL",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/NVIDIA-Nemotron-Nano-9B-v2": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/NVIDIA-Nemotron-Nano-9B-v2",
      "catalogueProvider": "together_ai",
      "input": 0.06,
      "output": 0.25,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:nvidia/parakeet-tdt-0.6b-v3": {
      "source": "litellm",
      "modelKey": "together_ai/nvidia/parakeet-tdt-0.6b-v3",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:openai/gpt-image-1.5": {
      "source": "litellm",
      "modelKey": "together_ai/openai/gpt-image-1.5",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:openai/gpt-image-2": {
      "source": "litellm",
      "modelKey": "together_ai/openai/gpt-image-2",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:openai/gpt-oss-120b": {
      "source": "litellm",
      "modelKey": "together_ai/openai/gpt-oss-120b",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:openai/gpt-oss-20b": {
      "source": "litellm",
      "modelKey": "together_ai/openai/gpt-oss-20b",
      "catalogueProvider": "together_ai",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:openai/whisper-large-v3": {
      "source": "litellm",
      "modelKey": "together_ai/openai/whisper-large-v3",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Prism-ML/Ternary-Bonsai-27B": {
      "source": "litellm",
      "modelKey": "together_ai/Prism-ML/Ternary-Bonsai-27B",
      "catalogueProvider": "together_ai",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:prunaai/p-image-ideogram": {
      "source": "litellm",
      "modelKey": "together_ai/prunaai/p-image-ideogram",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen-Image": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen-Image",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen-Image-2.0": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen-Image-2.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen-Image-2.0-Pro": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen-Image-2.0-Pro",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2-1.5B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2-1.5B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.02,
      "output": 0.02,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2.5-14B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2.5-14B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.8,
      "output": 0.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2.5-72B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2.5-72B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 1.2,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2.5-72B-Instruct-Turbo": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2.5-72B-Instruct-Turbo",
      "catalogueProvider": "together_ai",
      "input": 1.2,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2.5-7B-Instruct-Turbo": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2.5-7B-Instruct-Turbo",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen2.5-VL-72B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen2.5-VL-72B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 1.95,
      "output": 8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-Coder-480B-A35B-Instruct-FP8": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-Coder-480B-A35B-Instruct-FP8",
      "catalogueProvider": "together_ai",
      "input": 2,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-Coder-Next-FP8": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-Coder-Next-FP8",
      "catalogueProvider": "together_ai",
      "input": 0.5,
      "output": 1.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-Next-80B-A3B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-Next-80B-A3B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-Next-80B-A3B-Thinking": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-Next-80B-A3B-Thinking",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-TTS-12Hz-1.7B": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-TTS-12Hz-1.7B",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-VL-32B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-VL-32B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3-VL-8B-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3-VL-8B-Instruct",
      "catalogueProvider": "together_ai",
      "input": 0.18,
      "output": 0.68,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.5-397B-A17B": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.5-397B-A17B",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 3.6,
      "cacheRead": 0.35,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.5-9B": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.5-9B",
      "catalogueProvider": "together_ai",
      "input": 0.17,
      "output": 0.25,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.6-Plus": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.6-Plus",
      "catalogueProvider": "together_ai",
      "input": 0.5,
      "output": 3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.7-Max": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.7-Max",
      "catalogueProvider": "together_ai",
      "input": 2.5,
      "output": 7.5,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.7-Plus": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.7-Plus",
      "catalogueProvider": "together_ai",
      "input": 0.32,
      "output": 1.28,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.8-2.4T-A95B": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.8-2.4T-A95B",
      "catalogueProvider": "together_ai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen3.8-Flash": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen3.8-Flash",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.47,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Qwen/Qwen4-Max": {
      "source": "litellm",
      "modelKey": "together_ai/Qwen/Qwen4-Max",
      "catalogueProvider": "together_ai",
      "input": 1.5,
      "output": 4.5,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "together:reflection/Beam-1.0-501B-A23B": {
      "source": "litellm",
      "modelKey": "together_ai/reflection/Beam-1.0-501B-A23B",
      "catalogueProvider": "together_ai",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": 0.04,
      "observedOn": "2026-12-12"
    },
    "together:ricursive-ai/Ripple-65B-Preview": {
      "source": "litellm",
      "modelKey": "together_ai/ricursive-ai/Ripple-65B-Preview",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.6,
      "cacheRead": 0.02,
      "observedOn": "2026-12-12"
    },
    "together:Rundiffusion/Juggernaut-Lightning-Flux": {
      "source": "litellm",
      "modelKey": "together_ai/Rundiffusion/Juggernaut-Lightning-Flux",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:RunDiffusion/Juggernaut-pro-flux": {
      "source": "litellm",
      "modelKey": "together_ai/RunDiffusion/Juggernaut-pro-flux",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Salesforce/Llama-Rank-V1": {
      "source": "litellm",
      "modelKey": "together_ai/Salesforce/Llama-Rank-V1",
      "catalogueProvider": "together_ai",
      "input": 0.1,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:stabilityai/stable-diffusion-xl-base-1.0": {
      "source": "litellm",
      "modelKey": "together_ai/stabilityai/stable-diffusion-xl-base-1.0",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:stepfun-ai/Step-5": {
      "source": "litellm",
      "modelKey": "together_ai/stepfun-ai/Step-5",
      "catalogueProvider": "together_ai",
      "input": 1,
      "output": 2.7,
      "cacheRead": 0.1,
      "observedOn": "2026-12-12"
    },
    "together:tencent/Hy4": {
      "source": "litellm",
      "modelKey": "together_ai/tencent/Hy4",
      "catalogueProvider": "together_ai",
      "input": 0.834,
      "output": 2.501,
      "cacheRead": 0.042,
      "observedOn": "2026-12-12"
    },
    "together:thinkingmachines/inkling": {
      "source": "litellm",
      "modelKey": "together_ai/thinkingmachines/inkling",
      "catalogueProvider": "together_ai",
      "input": 1,
      "output": 4.05,
      "cacheRead": 0.17,
      "observedOn": "2026-12-12"
    },
    "together:thinkingmachines/Inkling": {
      "source": "litellm",
      "modelKey": "together_ai/thinkingmachines/Inkling",
      "catalogueProvider": "together_ai",
      "input": 1,
      "output": 4.05,
      "cacheRead": 0.17,
      "observedOn": "2026-12-12"
    },
    "together:thinkingmachines/Inkling-2-Small": {
      "source": "litellm",
      "modelKey": "together_ai/thinkingmachines/Inkling-2-Small",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-21.1b-41b": {
      "source": "litellm",
      "modelKey": "together-ai-21.1b-41b",
      "catalogueProvider": "together_ai",
      "input": 0.8,
      "output": 0.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-4.1b-8b": {
      "source": "litellm",
      "modelKey": "together-ai-4.1b-8b",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 0.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-41.1b-80b": {
      "source": "litellm",
      "modelKey": "together-ai-41.1b-80b",
      "catalogueProvider": "together_ai",
      "input": 0.9,
      "output": 0.9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-8.1b-21b": {
      "source": "litellm",
      "modelKey": "together-ai-8.1b-21b",
      "catalogueProvider": "together_ai",
      "input": 0.3,
      "output": 0.3,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-81.1b-110b": {
      "source": "litellm",
      "modelKey": "together-ai-81.1b-110b",
      "catalogueProvider": "together_ai",
      "input": 1.8,
      "output": 1.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-embedding-151m-to-350m": {
      "source": "litellm",
      "modelKey": "together-ai-embedding-151m-to-350m",
      "catalogueProvider": "together_ai",
      "input": 0.016,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-embedding-up-to-150m": {
      "source": "litellm",
      "modelKey": "together-ai-embedding-up-to-150m",
      "catalogueProvider": "together_ai",
      "input": 0.008,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together-ai-up-to-4b": {
      "source": "litellm",
      "modelKey": "together-ai-up-to-4b",
      "catalogueProvider": "together_ai",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:together/Tev1-4B-experimental": {
      "source": "litellm",
      "modelKey": "together_ai/together/Tev1-4B-experimental",
      "catalogueProvider": "together_ai",
      "input": 0.042,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:togethercomputer/CodeLlama-34b-Instruct": {
      "source": "litellm",
      "modelKey": "together_ai/togethercomputer/CodeLlama-34b-Instruct",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:Wan-AI/Wan2.6-image": {
      "source": "litellm",
      "modelKey": "together_ai/Wan-AI/Wan2.6-image",
      "catalogueProvider": "together_ai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-4.5-Air-FP8": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-4.5-Air-FP8",
      "catalogueProvider": "together_ai",
      "input": 0.2,
      "output": 1.1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-4.6": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-4.6",
      "catalogueProvider": "together_ai",
      "input": 0.6,
      "output": 2.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-4.7": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-4.7",
      "catalogueProvider": "together_ai",
      "input": 0.45,
      "output": 2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-5": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-5",
      "catalogueProvider": "together_ai",
      "input": 1,
      "output": 3.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-5.1": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-5.1",
      "catalogueProvider": "together_ai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-5.2": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-5.2",
      "catalogueProvider": "together_ai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-5.3": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-5.3",
      "catalogueProvider": "together_ai",
      "input": 1.26,
      "output": 3.96,
      "cacheRead": 0.234,
      "observedOn": "2026-12-12"
    },
    "together:zai-org/GLM-5.3-Flash": {
      "source": "litellm",
      "modelKey": "together_ai/zai-org/GLM-5.3-Flash",
      "catalogueProvider": "together_ai",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:deepseek-v3-2-251201": {
      "source": "litellm",
      "modelKey": "deepseek-v3-2-251201",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:dola-seedream-5-0-flash-260915": {
      "source": "litellm",
      "modelKey": "volcengine/dola-seedream-5-0-flash-260915",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:dola-seedream-5-0-pro-260628": {
      "source": "litellm",
      "modelKey": "volcengine/dola-seedream-5-0-pro-260628",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:dola-seedream-5-5-261028": {
      "source": "litellm",
      "modelKey": "volcengine/dola-seedream-5-5-261028",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-embedding": {
      "source": "litellm",
      "modelKey": "doubao-embedding",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-embedding-large": {
      "source": "litellm",
      "modelKey": "doubao-embedding-large",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-embedding-large-text-240915": {
      "source": "litellm",
      "modelKey": "doubao-embedding-large-text-240915",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-embedding-large-text-250515": {
      "source": "litellm",
      "modelKey": "doubao-embedding-large-text-250515",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-embedding-text-240715": {
      "source": "litellm",
      "modelKey": "doubao-embedding-text-240715",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-0-code-preview-260215": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-0-code-preview-260215",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-0-lite-260215": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-0-lite-260215",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-0-mini-260215": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-0-mini-260215",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-0-pro-260215": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-0-pro-260215",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-1-lite-260915": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-1-lite-260915",
      "catalogueProvider": "volcengine",
      "input": 0.115,
      "output": 0.388126,
      "cacheRead": 0.023,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-1-pro-260628": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-1-pro-260628",
      "catalogueProvider": "volcengine",
      "input": 0.8625,
      "output": 4.3125,
      "cacheRead": 0.1725,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-1-pro-260915": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-1-pro-260915",
      "catalogueProvider": "volcengine",
      "input": 0.8625,
      "output": 4.3125,
      "cacheRead": 0.1725,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seed-2-1-turbo-260628": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seed-2-1-turbo-260628",
      "catalogueProvider": "volcengine",
      "input": 0.43125,
      "output": 2.15625,
      "cacheRead": 0.08625,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedance-2-0-260128": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedance-2-0-260128",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedance-2-0-fast-260128": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedance-2-0-fast-260128",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedance-2-0-mini-260615": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedance-2-0-mini-260615",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedance-2-5-260628": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedance-2-5-260628",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedream-4-0-20260415": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedream-4-0-20260415",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedream-4-0-260415": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedream-4-0-260415",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedream-5-0-flash-260915": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedream-5-0-flash-260915",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedream-5-0-pro-260628": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedream-5-0-pro-260628",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:doubao-seedream-5-5-261028": {
      "source": "litellm",
      "modelKey": "volcengine/doubao-seedream-5-5-261028",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:glm-4-7-251222": {
      "source": "litellm",
      "modelKey": "glm-4-7-251222",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:kimi-k2-thinking-251104": {
      "source": "litellm",
      "modelKey": "kimi-k2-thinking-251104",
      "catalogueProvider": "volcengine",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:seedream-4-0-250828": {
      "source": "litellm",
      "modelKey": "volcengine/seedream-4-0-250828",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:seedream-4-5-251128": {
      "source": "litellm",
      "modelKey": "volcengine/seedream-4-5-251128",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "volcengine_ark:seedream-5-0-lite-260128": {
      "source": "litellm",
      "modelKey": "volcengine/seedream-5-0-lite-260128",
      "catalogueProvider": "volcengine",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-0309": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-0309",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-0309-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-0309-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-0309-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-0309-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-0309": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-0309",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-0309-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-0309-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-0309-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-0309-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-latest-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-latest-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-latest-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-latest-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-beta-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-beta-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-0304": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-0304",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-0304-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-0304-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-0304-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-0304-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-non-reasoning-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-non-reasoning-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-experimental-beta-reasoning-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-experimental-beta-reasoning-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-0309": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-0309",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-beta-0309": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-beta-0309",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-beta-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-beta-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-experimental-beta-0304": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-experimental-beta-0304",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-experimental-beta-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-experimental-beta-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-multi-agent-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-multi-agent-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-non-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-non-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-non-reasoning-gv2": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-non-reasoning-gv2",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-non-reasoning-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-non-reasoning-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-reasoning": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-reasoning",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-reasoning-gv2": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-reasoning-gv2",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.20-reasoning-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.20-reasoning-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.3": {
      "source": "litellm",
      "modelKey": "xai/grok-4.3",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.3-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.3-latest",
      "catalogueProvider": "xai",
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.5": {
      "source": "litellm",
      "modelKey": "xai/grok-4.5",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.5-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.5-latest",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.6": {
      "source": "litellm",
      "modelKey": "xai/grok-4.6",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.6-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.6-latest",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.7": {
      "source": "litellm",
      "modelKey": "xai/grok-4.7",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "xai:grok-4.7-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-4.7-latest",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "observedOn": "2026-12-12"
    },
    "xai:grok-build-0.1": {
      "source": "litellm",
      "modelKey": "xai/grok-build-0.1",
      "catalogueProvider": "xai",
      "input": 1,
      "output": 2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-build-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-build-latest",
      "catalogueProvider": "xai",
      "input": 2,
      "output": 6,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "xai:grok-code-fast": {
      "source": "litellm",
      "modelKey": "xai/grok-code-fast",
      "catalogueProvider": "xai",
      "input": 1,
      "output": 2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-code-fast-1": {
      "source": "litellm",
      "modelKey": "xai/grok-code-fast-1",
      "catalogueProvider": "xai",
      "input": 1,
      "output": 2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-code-fast-1-0825": {
      "source": "litellm",
      "modelKey": "xai/grok-code-fast-1-0825",
      "catalogueProvider": "xai",
      "input": 1,
      "output": 2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-2.0": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-2.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-2026-03-02": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-2026-03-02",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-pro": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-pro",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-quality": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-quality",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-quality-20260403": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-quality-20260403",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-image-quality-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-image-quality-latest",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-video": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-video",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-video-1.5": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-video-1.5",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-video-1.5-2026-05-30": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-video-1.5-2026-05-30",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-video-1.5-lite": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-video-1.5-lite",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-imagine-video-1.5-preview": {
      "source": "litellm",
      "modelKey": "xai/grok-imagine-video-1.5-preview",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-voice-2.0": {
      "source": "litellm",
      "modelKey": "xai/grok-voice-2.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-voice-3.0": {
      "source": "litellm",
      "modelKey": "xai/grok-voice-3.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-voice-latest": {
      "source": "litellm",
      "modelKey": "xai/grok-voice-latest",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-voice-transcribe-1.0": {
      "source": "litellm",
      "modelKey": "xai/grok-voice-transcribe-1.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:grok-voice-transcribe-2.0": {
      "source": "litellm",
      "modelKey": "xai/grok-voice-transcribe-2.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "xai:low/1024-x-1024/grok-imagine-image-2.0": {
      "source": "litellm",
      "modelKey": "low/1024-x-1024/grok-imagine-image-2.0",
      "catalogueProvider": "xai",
      "input": null,
      "output": null,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4-32b-0414-128k": {
      "source": "litellm",
      "modelKey": "zai/glm-4-32b-0414-128k",
      "catalogueProvider": "zai",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5",
      "catalogueProvider": "zai",
      "input": 0.6,
      "output": 2.2,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5-air": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5-air",
      "catalogueProvider": "zai",
      "input": 0.2,
      "output": 1.1,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5-airx": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5-airx",
      "catalogueProvider": "zai",
      "input": 1.1,
      "output": 4.5,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5-flash": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5-flash",
      "catalogueProvider": "zai",
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5-x": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5-x",
      "catalogueProvider": "zai",
      "input": 2.2,
      "output": 8.9,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.5v": {
      "source": "litellm",
      "modelKey": "zai/glm-4.5v",
      "catalogueProvider": "zai",
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.6": {
      "source": "litellm",
      "modelKey": "zai/glm-4.6",
      "catalogueProvider": "zai",
      "input": 0.6,
      "output": 2.2,
      "cacheRead": 0.11,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.6v": {
      "source": "modelsdev",
      "modelKey": "zai/glm-4.6v",
      "catalogueProvider": "Z.AI",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.05,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.6v-flash": {
      "source": "modelsdev",
      "modelKey": "zai/glm-4.6v-flash",
      "catalogueProvider": "Z.AI",
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.7": {
      "source": "litellm",
      "modelKey": "zai/glm-4.7",
      "catalogueProvider": "zai",
      "input": 0.6,
      "output": 2.2,
      "cacheRead": 0.11,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.7-flash": {
      "source": "litellm",
      "modelKey": "zai/glm-4.7-flash",
      "catalogueProvider": "zai",
      "input": 0,
      "output": 0,
      "cacheRead": 0,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-4.7-flashx": {
      "source": "modelsdev",
      "modelKey": "zai/glm-4.7-flashx",
      "catalogueProvider": "Z.AI",
      "input": 0.07,
      "output": 0.4,
      "cacheRead": 0.01,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5": {
      "source": "litellm",
      "modelKey": "zai/glm-5",
      "catalogueProvider": "zai",
      "input": 1,
      "output": 3.2,
      "cacheRead": 0.2,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5-code": {
      "source": "litellm",
      "modelKey": "zai/glm-5-code",
      "catalogueProvider": "zai",
      "input": 1.2,
      "output": 5,
      "cacheRead": 0.3,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5-turbo": {
      "source": "modelsdev",
      "modelKey": "zai/glm-5-turbo",
      "catalogueProvider": "Z.AI",
      "input": 1.2,
      "output": 4,
      "cacheRead": 0.24,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.1": {
      "source": "litellm",
      "modelKey": "zai/glm-5.1",
      "catalogueProvider": "zai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.2": {
      "source": "litellm",
      "modelKey": "zai/glm-5.2",
      "catalogueProvider": "zai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.3": {
      "source": "litellm",
      "modelKey": "zai/glm-5.3",
      "catalogueProvider": "zai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.3-flash": {
      "source": "litellm",
      "modelKey": "zai/glm-5.3-flash",
      "catalogueProvider": "zai",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.3-flashx": {
      "source": "modelsdev",
      "modelKey": "zai/glm-5.3-flashx",
      "catalogueProvider": "Z.AI",
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.3-flashx-legal": {
      "source": "modelsdev",
      "modelKey": "zai/glm-5.3-flashx-legal",
      "catalogueProvider": "Z.AI",
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5.4": {
      "source": "litellm",
      "modelKey": "zai/glm-5.4",
      "catalogueProvider": "zai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "observedOn": "2026-12-12"
    },
    "z_ai:glm-5v-turbo": {
      "source": "litellm",
      "modelKey": "zai/glm-5v-turbo",
      "catalogueProvider": "zai",
      "input": 1.2,
      "output": 4,
      "cacheRead": 0.24,
      "observedOn": "2026-12-12"
    }
  }
};
