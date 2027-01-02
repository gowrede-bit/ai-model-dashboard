/**
 * Registry snapshot — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/snapshot-registry.mjs
 *
 * `latest` is one reading per model, used as the diff base for the next run.
 * `changes` is append-only and records only values that MOVED.
 *
 * `source` on every reading is the registry it came from. For OpenRouter entries that is
 * OpenRouter's own listing price, NOT the publisher's — the two differ for any model served
 * directly by its publisher.
 *
 * Not imported by the app: it is read by scripts and reported on the /site page, so it does
 * not enter the bundle.
 */
import type { RegistrySnapshot } from '../types/registry';

export const REGISTRY_SNAPSHOT: RegistrySnapshot = {
  "scope": "Everything the OpenRouter registry publishes about every model it lists, read keyless: price (input, output, cached read), context window, maximum output, modality, knowledge cutoff, Hugging Face id, moderation, release date, expiry, reasoning support and description. This is OpenRouter's listing price, not the publisher's. It does NOT cover rate limits or free-tier terms — no registry publishes those, they are per-provider facts, and they need research against vendor documentation. History begins at the first run and cannot be backfilled.",
  "firstRunAt": "2026-10-08T14:54:38.635Z",
  "tracked": 491,
  "latest": {
    "~anthropic/claude-fable-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable Latest",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-06-09",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Claude Fable family."
    },
    "~anthropic/claude-haiku-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Haiku Latest",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Claude Haiku family."
    },
    "~anthropic/claude-opus-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus Latest",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-21",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Claude Opus family."
    },
    "~anthropic/claude-sonnet-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet Latest",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Claude Sonnet family."
    },
    "~deepseek/deepseek-flash-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek Flash Latest",
      "context": 1048576,
      "maxOutput": 393216,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.003,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-14",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the DeepSeek Flash family."
    },
    "~deepseek/deepseek-flash-latest:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek Flash Latest (TEE)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.21,
      "output": 1.1,
      "cacheRead": 0.0021,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-14",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the DeepSeek Flash family."
    },
    "~deepseek/deepseek-pro-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek Pro Latest",
      "context": 1048576,
      "maxOutput": 393216,
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-14",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the DeepSeek Pro family."
    },
    "~deepseek/deepseek-v4-flash-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Flash Latest",
      "context": 1048576,
      "maxOutput": 384000,
      "input": 0.06,
      "output": 0.18,
      "cacheRead": 0.015,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-01",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the DeepSeek V4 Flash family."
    },
    "~google/gemini-carbon-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Carbon Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-30",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Gemini Carbon family."
    },
    "~google/gemini-flash-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Flash Latest",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Gemini Flash family."
    },
    "~google/gemini-helium-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Helium Latest",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-18",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Gemini Helium family."
    },
    "~google/gemini-neon-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Neon Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 3,
      "output": 15,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-30",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Gemini Neon family."
    },
    "~google/gemini-pro-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Pro Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Gemini Pro family."
    },
    "~moonshotai/kimi-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.192,
      "output": 15.9,
      "cacheRead": 0.182,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Kimi family."
    },
    "~moonshotai/kimi-pro-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi Pro Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.3,
      "output": 8,
      "cacheRead": 0.15,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-30",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Kimi Pro family."
    },
    "~moonshotai/kimi-pro-latest:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi Pro Latest (TEE)",
      "context": 1048576,
      "maxOutput": 65535,
      "input": 2.7,
      "output": 13.5,
      "cacheRead": 0.27,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-30",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Kimi Pro family."
    },
    "~openai/gpt-astra-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Astra Latest",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "modality": "text+image+file+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GPT Astra family."
    },
    "~openai/gpt-luna-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Luna Latest",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GPT Luna family."
    },
    "~openai/gpt-mini-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Mini Latest",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-08-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GPT Mini family."
    },
    "~openai/gpt-sol-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Sol Latest",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GPT Sol family."
    },
    "~openai/gpt-terra-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Terra Latest",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GPT Terra family."
    },
    "~recursive/flint-latest:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Recursive: Flint Latest (free)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2026-06-01",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-02",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the Flint family."
    },
    "~unbiased/pareto-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Pareto Latest",
      "context": 262144,
      "maxOutput": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": false,
      "description": "This model always redirects to the latest model in the Pareto family."
    },
    "~x-ai/grok-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "xAI: Grok Latest",
      "context": 500000,
      "maxOutput": 450000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-08",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest Grok model from xAI."
    },
    "~z-ai/glm-flash-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM Flash Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.075,
      "output": 0.25,
      "cacheRead": 0.015,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GLM Flash family."
    },
    "~z-ai/glm-flash-latest:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM Flash Latest (TEE)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.08,
      "output": 0.5,
      "cacheRead": 0.012,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-27",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest model in the GLM Flash family."
    },
    "~z-ai/glm-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM Latest",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-19",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest GLM model from Z.ai."
    },
    "~z-ai/glm-latest:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM Latest (free)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-19",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest GLM model from Z.ai."
    },
    "~z-ai/glm-latest:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM Latest (TEE)",
      "context": 262144,
      "maxOutput": 131072,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.25998,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-19",
      "expires": null,
      "reasoning": true,
      "description": "This model always redirects to the latest GLM model from Z.ai."
    },
    "aion-labs/aion-2.0": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion-2.0",
      "context": 131072,
      "maxOutput": 32768,
      "input": 0.8,
      "output": 1.6,
      "cacheRead": 0.2,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-02-23",
      "expires": null,
      "reasoning": true,
      "description": "Aion-2.0 is a variant of DeepSeek V3.2 optimized for immersive roleplaying and storytelling. It is particularly strong at introducing tension, crises, and conflict into stories, making narratives feel more engaging...."
    },
    "aion-labs/aion-3.0": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion-3.0",
      "context": 131072,
      "maxOutput": 32768,
      "input": 3,
      "output": 6,
      "cacheRead": 0.75,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-07",
      "expires": null,
      "reasoning": true,
      "description": "Aion-3.0 is a multi-model roleplaying and storytelling system from AionLabs, built on the GLM family of models. It uses a collaborative generation process in which multiple specialized models each contribute..."
    },
    "aion-labs/aion-3.0-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion-3.0-Mini",
      "context": 131072,
      "maxOutput": 32768,
      "input": 0.7,
      "output": 1.4,
      "cacheRead": 0.18,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-07",
      "expires": null,
      "reasoning": true,
      "description": "Aion-3.0 Mini is a multi-model roleplaying and storytelling system from AionLabs, built on the DeepSeek family of models. It uses a collaborative generation process in which multiple specialized models each..."
    },
    "aion-labs/aion-3.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion 3.5",
      "context": 262144,
      "maxOutput": 32768,
      "input": 3,
      "output": 6,
      "cacheRead": 0.75,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-23",
      "expires": null,
      "reasoning": true,
      "description": "Aion 3.5 is a multi-model roleplaying and storytelling system from AionLabs, built on the GLM family of models. It uses a collaborative generation process in which multiple specialized models each..."
    },
    "aion-labs/aion-3.5-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion 3.5 Mini",
      "context": 262144,
      "maxOutput": 32768,
      "input": 0.7,
      "output": 1.4,
      "cacheRead": 0.18,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-23",
      "expires": null,
      "reasoning": true,
      "description": "Aion 3.5 Mini is a multi-model roleplaying and storytelling system from AionLabs, built on the GLM family of models. It is the smaller, lower-cost sibling of Aion 3.5 and uses..."
    },
    "aion-labs/aion-rp-llama-3.1-8b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "AionLabs: Aion-RP 1.0 (8B)",
      "context": 32768,
      "maxOutput": 29491,
      "input": 0.8,
      "output": 1.6,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "aion-labs/Aion-RP-Llama-3.1-8B",
      "moderated": false,
      "released": "2025-02-04",
      "expires": null,
      "reasoning": false,
      "description": "Aion-RP-Llama-3.1-8B ranks the highest in the character evaluation portion of the RPBench-Auto benchmark, a roleplaying-specific variant of Arena-Hard-Auto, where LLMs evaluate each other’s responses. It is a fine-tuned base model..."
    },
    "amazon/ergo-1.0": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon Ergo",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 1,
      "output": 3,
      "cacheRead": 0.03,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Amazon-FMR/Ergo",
      "moderated": true,
      "released": "2026-12-01",
      "expires": null,
      "reasoning": true,
      "description": "Amazon Ergo is an open-weight agentic reasoning model built for enterprise agent and software development work. It is a mixture-of-experts transformer with 1.1T total and 55B active parameters. The weights..."
    },
    "amazon/ergo-1.0:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon Ergo (batch)",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.409,
      "output": 1.226,
      "cacheRead": 0.015,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Amazon-FMR/Ergo",
      "moderated": false,
      "released": "2026-12-01",
      "expires": null,
      "reasoning": true,
      "description": "Amazon Ergo is an open-weight agentic reasoning model built for enterprise agent and software development work. It is a mixture-of-experts transformer with 1.1T total and 55B active parameters. The weights..."
    },
    "amazon/ergo-1.0:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon Ergo (TEE)",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 1.6,
      "output": 5.05,
      "cacheRead": 0.0544,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Amazon-FMR/Ergo",
      "moderated": false,
      "released": "2026-12-01",
      "expires": null,
      "reasoning": true,
      "description": "Amazon Ergo is an open-weight agentic reasoning model built for enterprise agent and software development work. It is a mixture-of-experts transformer with 1.1T total and 55B active parameters. The weights..."
    },
    "amazon/nova-2-lite-v1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon: Nova 2 Lite",
      "context": 1000000,
      "maxOutput": 65535,
      "input": 0.33,
      "output": 2.75,
      "cacheRead": null,
      "modality": "text+image+file+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-12-02",
      "expires": null,
      "reasoning": true,
      "description": "Nova 2 Lite is a fast, cost-effective reasoning model for everyday workloads that can process text, images, and videos to generate text. Nova 2 Lite demonstrates standout capabilities in processing..."
    },
    "amazon/nova-lite-v1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon: Nova Lite 1.0",
      "context": 300000,
      "maxOutput": 5120,
      "input": 0.06,
      "output": 0.24,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-10-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2024-12-05",
      "expires": null,
      "reasoning": false,
      "description": "Amazon Nova Lite 1.0 is a very low-cost multimodal model from Amazon that focused on fast processing of image, video, and text inputs to generate text output. Amazon Nova Lite..."
    },
    "amazon/nova-micro-v1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon: Nova Micro 1.0",
      "context": 128000,
      "maxOutput": 5120,
      "input": 0.035,
      "output": 0.14,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-10-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2024-12-05",
      "expires": null,
      "reasoning": false,
      "description": "Amazon Nova Micro 1.0 is a text-only model that delivers the lowest latency responses in the Amazon Nova family of models at a very low cost. With a context length..."
    },
    "amazon/nova-pro-v1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Amazon: Nova Pro 1.0",
      "context": 300000,
      "maxOutput": 5120,
      "input": 0.8,
      "output": 3.2,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-10-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2024-12-05",
      "expires": null,
      "reasoning": false,
      "description": "Amazon Nova Pro 1.0 is a capable multimodal model from Amazon focused on providing a combination of accuracy, speed, and cost for a wide range of tasks. As of December..."
    },
    "anthropic/claude-fable-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-06-09",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5 is a Mythos-class model from Anthropic, built for autonomous knowledge work and coding. It supports text, image, and file inputs with text output, with reasoning support and..."
    },
    "anthropic/claude-fable-5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-06-09",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5 is a Mythos-class model from Anthropic, built for autonomous knowledge work and coding. It supports text, image, and file inputs with text output, with reasoning support and..."
    },
    "anthropic/claude-fable-5.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5.1",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-01",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5.1 improves on Claude Fable 5 across the board, with the biggest gains in agentic coding, long-running agentic workflows, and knowledge work: long code refactors, front-end and visual..."
    },
    "anthropic/claude-fable-5.1:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5.1 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.125,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-01",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5.1 improves on Claude Fable 5 across the board, with the biggest gains in agentic coding, long-running agentic workflows, and knowledge work: long code refactors, front-end and visual..."
    },
    "anthropic/claude-fable-5.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5.2",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5.2 is Anthropic's most capable model for the most demanding technical work, with gains over Fable 5.1 in coding, reasoning, and vision. In prerelease testing it completed otherwise-infeasible..."
    },
    "anthropic/claude-fable-5.2:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Fable 5.2 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Claude Fable 5.2 is Anthropic's most capable model for the most demanding technical work, with gains over Fable 5.1 in coding, reasoning, and vision. In prerelease testing it completed otherwise-infeasible..."
    },
    "anthropic/claude-haiku-4.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Haiku 4.5",
      "context": 200000,
      "maxOutput": 64000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-10-15",
      "expires": null,
      "reasoning": true,
      "description": "Claude Haiku 4.5 is Anthropic’s fastest and most efficient model, delivering near-frontier intelligence at a fraction of the cost and latency of larger Claude models. Matching Claude Sonnet 4’s performance..."
    },
    "anthropic/claude-haiku-4.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Haiku 4.5 (batch)",
      "context": 200000,
      "maxOutput": 64000,
      "input": 0.5,
      "output": 2.5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-10-15",
      "expires": null,
      "reasoning": true,
      "description": "Claude Haiku 4.5 is Anthropic’s fastest and most efficient model, delivering near-frontier intelligence at a fraction of the cost and latency of larger Claude models. Matching Claude Sonnet 4’s performance..."
    },
    "anthropic/claude-haiku-5.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Haiku 5.5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-07",
      "expires": null,
      "reasoning": true,
      "description": "Claude Haiku 5.5 is Anthropic's small, fast model for high-volume, cost-sensitive work such as summarization, subagents, and browser use. It succeeds Claude Haiku 4.5 with stronger coding, computer use, and..."
    },
    "anthropic/claude-haiku-5.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Haiku 5.5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 0.05,
      "output": 0.25,
      "cacheRead": 0.005,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-07",
      "expires": null,
      "reasoning": true,
      "description": "Claude Haiku 5.5 is Anthropic's small, fast model for high-volume, cost-sensitive work such as summarization, subagents, and browser use. It succeeds Claude Haiku 4.5 with stronger coding, computer use, and..."
    },
    "anthropic/claude-mythos-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Mythos 5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-01-01",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-29",
      "expires": null,
      "reasoning": true,
      "description": "Claude Mythos 5 is the same model as Claude Fable 5, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity..."
    },
    "anthropic/claude-mythos-5.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Mythos 5.1",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-06-01",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-29",
      "expires": null,
      "reasoning": true,
      "description": "Claude Mythos 5.1 is the same model as Claude Fable 5.1, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity..."
    },
    "anthropic/claude-mythos-5.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Mythos 5.2",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Claude Mythos 5.2 is the same model as Claude Fable 5.2, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity..."
    },
    "anthropic/claude-opus-4.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.1",
      "context": 200000,
      "maxOutput": 32000,
      "input": 15,
      "output": 75,
      "cacheRead": 1.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-08-05",
      "expires": "2027-01-08",
      "reasoning": true,
      "description": "Claude Opus 4.1 is an updated version of Anthropic’s flagship model, offering improved performance in coding, reasoning, and agentic tasks. It achieves 74.5% on SWE-bench Verified and shows notable gains..."
    },
    "anthropic/claude-opus-4.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.5",
      "context": 200000,
      "maxOutput": 64000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-11-24",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 4.5 is Anthropic’s frontier reasoning model optimized for complex software engineering, agentic workflows, and long-horizon computer use. It offers strong multimodal capabilities, competitive performance across real-world coding and..."
    },
    "anthropic/claude-opus-4.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.5 (batch)",
      "context": 200000,
      "maxOutput": 64000,
      "input": 2.5,
      "output": 12.5,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-11-24",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 4.5 is Anthropic’s frontier reasoning model optimized for complex software engineering, agentic workflows, and long-horizon computer use. It offers strong multimodal capabilities, competitive performance across real-world coding and..."
    },
    "anthropic/claude-opus-4.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.6",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-02-04",
      "expires": null,
      "reasoning": true,
      "description": "Opus 4.6 is Anthropic’s strongest model for coding and long-running professional tasks. It is built for agents that operate across entire workflows rather than single prompts, making it especially effective..."
    },
    "anthropic/claude-opus-4.6:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.6 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 12.5,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-02-04",
      "expires": null,
      "reasoning": true,
      "description": "Opus 4.6 is Anthropic’s strongest model for coding and long-running professional tasks. It is built for agents that operate across entire workflows rather than single prompts, making it especially effective..."
    },
    "anthropic/claude-opus-4.7": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.7",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-04-16",
      "expires": null,
      "reasoning": true,
      "description": "Opus 4.7 is the next generation of Anthropic's Opus family, built for long-running, asynchronous agents. Building on the coding and agentic strengths of Opus 4.6, it delivers stronger performance on..."
    },
    "anthropic/claude-opus-4.7:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.7 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 12.5,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-04-16",
      "expires": null,
      "reasoning": true,
      "description": "Opus 4.7 is the next generation of Anthropic's Opus family, built for long-running, asynchronous agents. Building on the coding and agentic strengths of Opus 4.6, it delivers stronger performance on..."
    },
    "anthropic/claude-opus-4.8": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.8",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-05-27",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 4.8 is Anthropic's most capable generally available model in the Opus family. It supports text, image, and file inputs with text output, with reasoning support and a 1M-token..."
    },
    "anthropic/claude-opus-4.8:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 4.8 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 12.5,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-05-27",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 4.8 is Anthropic's most capable generally available model in the Opus family. It supports text, image, and file inputs with text output, with reasoning support and a 1M-token..."
    },
    "anthropic/claude-opus-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-24",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5 is Anthropic’s flagship model for demanding reasoning, coding, and long-horizon agentic work. It is particularly strong at end-to-end software tasks, code review and bug finding, visual analysis..."
    },
    "anthropic/claude-opus-5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 12.5,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-24",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5 is Anthropic’s flagship model for demanding reasoning, coding, and long-horizon agentic work. It is particularly strong at end-to-end software tasks, code review and bug finding, visual analysis..."
    },
    "anthropic/claude-opus-5.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5.5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5.5 is Anthropic's flagship model for demanding reasoning, coding, and long-horizon agentic work, succeeding Claude Opus 5. It is particularly strong at multi-step changes in large codebases, code..."
    },
    "anthropic/claude-opus-5.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5.5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5.5 is Anthropic's flagship model for demanding reasoning, coding, and long-horizon agentic work, succeeding Claude Opus 5. It is particularly strong at multi-step changes in large codebases, code..."
    },
    "anthropic/claude-opus-5.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5.6",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5.6 is Anthropic's flagship model for demanding reasoning, coding, and long-horizon agentic work, succeeding Claude Opus 5.5 at the same price. Anthropic reports a large jump in coding,..."
    },
    "anthropic/claude-opus-5.6:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Opus 5.6 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "Claude Opus 5.6 is Anthropic's flagship model for demanding reasoning, coding, and long-horizon agentic work, succeeding Claude Opus 5.5 at the same price. Anthropic reports a large jump in coding,..."
    },
    "anthropic/claude-sonnet-4.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 4.5",
      "context": 1000000,
      "maxOutput": 64000,
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-09-29",
      "expires": "2027-03-30",
      "reasoning": true,
      "description": "Claude Sonnet 4.5 is Anthropic’s most advanced Sonnet model to date, optimized for real-world agents and coding workflows. It delivers state-of-the-art performance on coding benchmarks such as SWE-bench Verified, with..."
    },
    "anthropic/claude-sonnet-4.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 4.6",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-02-17",
      "expires": null,
      "reasoning": true,
      "description": "Sonnet 4.6 is Anthropic's most capable Sonnet-class model yet, with frontier performance across coding, agents, and professional work. It excels at iterative development, complex codebase navigation, end-to-end project management with..."
    },
    "anthropic/claude-sonnet-4.6:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 4.6 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-02-17",
      "expires": null,
      "reasoning": true,
      "description": "Sonnet 4.6 is Anthropic's most capable Sonnet-class model yet, with frontier performance across coding, agents, and professional work. It excels at iterative development, complex codebase navigation, end-to-end project management with..."
    },
    "anthropic/claude-sonnet-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-06-30",
      "expires": null,
      "reasoning": true,
      "description": "Sonnet 5 is Anthropic's most capable Sonnet-class model, with frontier performance across coding, agents, and professional work. It supports adaptive thinking with selectable reasoning effort levels (low, medium, high, max,..."
    },
    "anthropic/claude-sonnet-5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-06-30",
      "expires": null,
      "reasoning": true,
      "description": "Sonnet 5 is Anthropic's most capable Sonnet-class model, with frontier performance across coding, agents, and professional work. It supports adaptive thinking with selectable reasoning effort levels (low, medium, high, max,..."
    },
    "anthropic/claude-sonnet-5.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5.5",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-28",
      "expires": null,
      "reasoning": true,
      "description": "Claude Sonnet 5.5 is Anthropic's Sonnet-class model for well-scoped everyday work, succeeding Claude Sonnet 5 as a direct upgrade. It is especially strong at building features, fixing bugs, and producing..."
    },
    "anthropic/claude-sonnet-5.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5.5 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-28",
      "expires": null,
      "reasoning": true,
      "description": "Claude Sonnet 5.5 is Anthropic's Sonnet-class model for well-scoped everyday work, succeeding Claude Sonnet 5 as a direct upgrade. It is especially strong at building features, fixing bugs, and producing..."
    },
    "anthropic/claude-sonnet-5.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5.6",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "Claude Sonnet 5.6 is Anthropic's Sonnet-class model for high-volume coding, agentic, and everyday knowledge work, succeeding Claude Sonnet 5.5 at the same per-token price. Anthropic reports it is more intelligent..."
    },
    "anthropic/claude-sonnet-5.6:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Anthropic: Claude Sonnet 5.6 (batch)",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "Claude Sonnet 5.6 is Anthropic's Sonnet-class model for high-volume coding, agentic, and everyday knowledge work, succeeding Claude Sonnet 5.5 at the same per-token price. Anthropic reports it is more intelligent..."
    },
    "baidu/ernie-5.5-flash-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Baidu: ERNIE-5.5-Flash-Preview",
      "context": 1024000,
      "maxOutput": 921600,
      "input": 0.28,
      "output": 1.13,
      "cacheRead": 0.028,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "baidu/ERNIE-5.5-Flash-Preview",
      "moderated": false,
      "released": "2026-11-10",
      "expires": null,
      "reasoning": true,
      "description": "ERNIE 5.5 Flash Preview is the latest foundation model in the ERNIE family, with comprehensive improvements in coding, agentic capabilities, knowledge work, and deep research. It has 280 billion total..."
    },
    "baidu/ernie-light-dt-1.0-intl": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Baidu: ERNIE-Light-DT-1.0",
      "context": 1024000,
      "maxOutput": 131072,
      "input": 1.13,
      "output": 3.94,
      "cacheRead": 0.113,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-10",
      "expires": null,
      "reasoning": true,
      "description": "ERNIE-Light-DT-1.0 is based on open-source GLM models and includes research findings from Baidu Search's Lightning large model. It features Baidu Sparse Attention (BSA), a unique sparse attention mechanism developed by..."
    },
    "bytedance-seed/seed-2-1-turbo": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ByteDance Seed: Seed 2.1 Turbo",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.5,
      "output": 2.5,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-12",
      "expires": null,
      "reasoning": true,
      "description": "Seed 2.1 Turbo is a multimodal model from ByteDance Seed for coding and long-horizon agent workflows. It is suited for end-to-end software delivery, multi-step task execution, and understanding visual and..."
    },
    "bytedance-seed/seed-2.0-lite": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ByteDance Seed: Seed-2.0-Lite",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.25,
      "output": 2,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-03-10",
      "expires": null,
      "reasoning": true,
      "description": "Seed-2.0-Lite is a versatile, cost‑efficient enterprise workhorse that delivers strong multimodal and agent capabilities while offering noticeably lower latency, making it a practical default choice for most production workloads across..."
    },
    "bytedance-seed/seed-2.0-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ByteDance Seed: Seed-2.0-Mini",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.1,
      "output": 0.4,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-02-26",
      "expires": null,
      "reasoning": true,
      "description": "Seed-2.0-mini targets latency-sensitive, high-concurrency, and cost-sensitive scenarios, emphasizing fast response and flexible inference deployment. It delivers performance comparable to ByteDance-Seed-1.6, supports 256k context, four reasoning effort modes (minimal/low/medium/high), multimodal understanding,..."
    },
    "bytedance/ui-tars-1.5-7b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ByteDance: UI-TARS 7B ",
      "context": 128000,
      "maxOutput": 2048,
      "input": 0.1,
      "output": 0.2,
      "cacheRead": 0.1,
      "modality": "text+image->text",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "ByteDance-Seed/UI-TARS-1.5-7B",
      "moderated": false,
      "released": "2025-07-22",
      "expires": null,
      "reasoning": false,
      "description": "UI-TARS-1.5 is a multimodal vision-language agent optimized for GUI-based environments, including desktop interfaces, web browsers, mobile systems, and games. Built by ByteDance, it builds upon the UI-TARS framework with reinforcement..."
    },
    "cognitivecomputations/dolphin-mistral-24b-venice-edition": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Venice: Uncensored",
      "context": 128000,
      "maxOutput": 8192,
      "input": 0.1,
      "output": 0.45,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-04-30",
      "huggingFaceId": "cognitivecomputations/Dolphin-Mistral-24B-Venice-Edition",
      "moderated": false,
      "released": "2025-07-09",
      "expires": null,
      "reasoning": false,
      "description": "Venice Uncensored Dolphin Mistral 24B Venice Edition is a fine-tuned variant of Mistral-Small-24B-Instruct-2501, developed by dphn.ai in collaboration with Venice.ai. This model is designed as an “uncensored” instruct-tuned LLM, preserving..."
    },
    "cohere/command-a": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Cohere: Command A",
      "context": 256000,
      "maxOutput": 8192,
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "CohereForAI/c4ai-command-a-03-2025",
      "moderated": true,
      "released": "2025-03-13",
      "expires": null,
      "reasoning": false,
      "description": "Command A is an open-weights 111B parameter model with a 256k context window focused on delivering great performance across agentic, multilingual, and coding use cases. Compared to other leading proprietary..."
    },
    "cohere/command-a-plus": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Cohere: Command A+",
      "context": 192000,
      "maxOutput": 64000,
      "input": 0.3,
      "output": 1.5,
      "cacheRead": 0.15,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "CohereLabs/command-a-plus-05-2026-bf16",
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "Command A+ is Cohere's flagship model for enterprise agentic workflows. It accepts text and image inputs with a 192K context window, supports native tool calling with strict tool schemas, structured..."
    },
    "cohere/command-r-08-2024": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Cohere: Command R (08-2024)",
      "context": 128000,
      "maxOutput": 4000,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-03-31",
      "huggingFaceId": "CohereLabs/c4ai-command-r-08-2024",
      "moderated": true,
      "released": "2024-08-30",
      "expires": null,
      "reasoning": false,
      "description": "command-r-08-2024 is an update of the [Command R](/models/cohere/command-r) with improved performance for multilingual retrieval-augmented generation (RAG) and tool use. More broadly, it is better at math, code and reasoning and..."
    },
    "cohere/command-r-plus-08-2024": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Cohere: Command R+ (08-2024)",
      "context": 128000,
      "maxOutput": 4000,
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-03-31",
      "huggingFaceId": "CohereLabs/c4ai-command-r-plus-08-2024",
      "moderated": true,
      "released": "2024-08-30",
      "expires": null,
      "reasoning": false,
      "description": "command-r-plus-08-2024 is an update of the [Command R+](/models/cohere/command-r-plus) with roughly 50% higher throughput and 25% lower latencies as compared to the previous Command R+ version, while keeping the hardware footprint..."
    },
    "cohere/command-r7b-12-2024": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Cohere: Command R7B (12-2024)",
      "context": 128000,
      "maxOutput": 4000,
      "input": 0.0375,
      "output": 0.15,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "CohereLabs/c4ai-command-r7b-12-2024",
      "moderated": true,
      "released": "2024-12-14",
      "expires": null,
      "reasoning": false,
      "description": "Command R7B (12-2024) is a small, fast update of the Command R+ model, delivered in December 2024. It excels at RAG, tool use, agents, and similar tasks requiring complex reasoning..."
    },
    "deepseek/deepseek-chat": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3",
      "context": 163840,
      "maxOutput": 16000,
      "input": 0.2574,
      "output": 1.0287,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-07-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-V3",
      "moderated": false,
      "released": "2024-12-26",
      "expires": null,
      "reasoning": false,
      "description": "DeepSeek-V3 is the latest model from the DeepSeek team, building upon the instruction following and coding abilities of the previous versions. Pre-trained on nearly 15 trillion tokens, the reported evaluations..."
    },
    "deepseek/deepseek-chat-v3-0324": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3 0324",
      "context": 163840,
      "maxOutput": 147456,
      "input": 0.25,
      "output": 1,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-07-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-V3-0324",
      "moderated": false,
      "released": "2025-03-24",
      "expires": null,
      "reasoning": false,
      "description": "DeepSeek V3, a 685B-parameter, mixture-of-experts model, is the latest iteration of the flagship chat model family from the DeepSeek team. It succeeds the [DeepSeek V3](/deepseek/deepseek-chat-v3) model and performs really well..."
    },
    "deepseek/deepseek-chat-v3.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3.1",
      "context": 163840,
      "maxOutput": 147456,
      "input": 0.25,
      "output": 0.95,
      "cacheRead": 0.13,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-V3.1",
      "moderated": false,
      "released": "2025-08-21",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-V3.1 is a large hybrid reasoning model (671B parameters, 37B active) that supports both thinking and non-thinking modes via prompt templates. It extends the DeepSeek-V3 base with a two-phase long-context..."
    },
    "deepseek/deepseek-r1-0528": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: R1 0528",
      "context": 163840,
      "maxOutput": 32768,
      "input": 0.5,
      "output": 2.15,
      "cacheRead": 0.35,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-R1-0528",
      "moderated": false,
      "released": "2025-05-28",
      "expires": null,
      "reasoning": true,
      "description": "May 28th update to the [original DeepSeek R1](/deepseek/deepseek-r1) Performance on par with [OpenAI o1](/openai/o1), but open-sourced and with fully open reasoning tokens. It's 671B parameters in size, with 37B active..."
    },
    "deepseek/deepseek-v3.1-terminus": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3.1 Terminus",
      "context": 163840,
      "maxOutput": 147456,
      "input": 0.27,
      "output": 1,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-V3.1-Terminus",
      "moderated": false,
      "released": "2025-09-22",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-V3.1 Terminus is an update to [DeepSeek V3.1](/deepseek/deepseek-chat-v3.1) that maintains the model's original capabilities while addressing issues reported by users, including language consistency and agent capabilities, further optimizing the model's..."
    },
    "deepseek/deepseek-v3.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3.2",
      "context": 163840,
      "maxOutput": 147456,
      "input": 0.26,
      "output": 0.38,
      "cacheRead": 0.13,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V3.2",
      "moderated": false,
      "released": "2025-12-01",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-V3.2 is a large language model designed to harmonize high computational efficiency with strong reasoning and agentic tool-use performance. It introduces DeepSeek Sparse Attention (DSA), a fine-grained sparse attention mechanism..."
    },
    "deepseek/deepseek-v3.2-exp": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3.2 Exp",
      "context": 163840,
      "maxOutput": 147456,
      "input": 0.27,
      "output": 0.41,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-07-31",
      "huggingFaceId": "deepseek-ai/DeepSeek-V3.2-Exp",
      "moderated": false,
      "released": "2025-09-29",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-V3.2-Exp is an experimental large language model released by DeepSeek as an intermediate step between V3.1 and future architectures. It introduces DeepSeek Sparse Attention (DSA), a fine-grained sparse attention mechanism..."
    },
    "deepseek/deepseek-v3.2:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V3.2 (TEE)",
      "context": 163840,
      "maxOutput": 65536,
      "input": 1.42,
      "output": 4.7,
      "cacheRead": 0.2982,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V3.2",
      "moderated": false,
      "released": "2025-12-01",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-V3.2 is a large language model designed to harmonize high computational efficiency with strong reasoning and agentic tool-use performance. It introduces DeepSeek Sparse Attention (DSA), a fine-grained sparse attention mechanism..."
    },
    "deepseek/deepseek-v4-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Flash 0423",
      "context": 1048576,
      "maxOutput": 393216,
      "input": 0.09,
      "output": 0.18,
      "cacheRead": 0.018,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Flash",
      "moderated": false,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Flash is an efficiency-optimized Mixture-of-Experts model from DeepSeek with 284B total parameters and 13B activated parameters, supporting a 1M-token context window. It is designed for fast inference and..."
    },
    "deepseek/deepseek-v4-flash-0731": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Flash 0731",
      "context": 1048576,
      "maxOutput": 384000,
      "input": 0.06,
      "output": 0.18,
      "cacheRead": 0.015,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "moderated": false,
      "released": "2026-07-31",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Flash 0731 is a sparse mixture-of-experts model from DeepSeek, with 13B active parameters out of 284B total. This re-post-trained revision is suited for coding, reasoning, and agent workflows...."
    },
    "deepseek/deepseek-v4-flash-0731:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Flash 0731 (batch)",
      "context": 1048576,
      "maxOutput": 384000,
      "input": 0.048,
      "output": 0.144,
      "cacheRead": 0.012,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "moderated": false,
      "released": "2026-07-31",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Flash 0731 is a sparse mixture-of-experts model from DeepSeek, with 13B active parameters out of 284B total. This re-post-trained revision is suited for coding, reasoning, and agent workflows...."
    },
    "deepseek/deepseek-v4-flash-vision-exp": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Flash Vision Exp",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 0.2156,
      "output": 0.6468,
      "cacheRead": 0.0069,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
      "moderated": false,
      "released": "2026-08-21",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Flash Vision Exp is an experimental vision-enabled version of [DeepSeek V4 Flash 0731](https://openrouter.ai/deepseek/deepseek-v4-flash-0731) from DeepSeek, adding image understanding while matching the base model on text capabilities including agents,..."
    },
    "deepseek/deepseek-v4-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Pro 0423",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.3,
      "output": 2.6,
      "cacheRead": 0.1,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Pro",
      "moderated": false,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Pro is a large-scale Mixture-of-Experts model from DeepSeek with 1.6T total parameters and 49B activated parameters, supporting a 1M-token context window. It is designed for advanced reasoning, coding,..."
    },
    "deepseek/deepseek-v4-pro-0813": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4 Pro 0813",
      "context": 1048576,
      "maxOutput": 393216,
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "moderated": false,
      "released": "2026-08-12",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4 Pro 0813 is a large-scale mixture-of-experts model from DeepSeek. This is the GA release of DeepSeek V4 Pro."
    },
    "deepseek/deepseek-v4.1-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.13,
      "output": 0.59,
      "cacheRead": 0.002,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "moderated": false,
      "released": "2026-09-10",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash is a sparse mixture-of-experts model from DeepSeek, and the first built on the company's Causal Encoder-Decoder (CED) architecture. It activates 8B parameters on input and 16B on..."
    },
    "deepseek/deepseek-v4.1-flash-1017": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.04,
      "output": 0.3,
      "cacheRead": 0.0111,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "moderated": false,
      "released": "2026-10-17",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1017 is the October 17, 2026 snapshot of DeepSeek V4.1 Flash, served by DeepSeek under the `deepseek-flash` API model name. V4.1 Flash is a sparse mixture-of-experts model..."
    },
    "deepseek/deepseek-v4.1-flash-1017:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017 (batch)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.035,
      "output": 0.149,
      "cacheRead": 0.0029,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "moderated": false,
      "released": "2026-10-17",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1017 is the October 17, 2026 snapshot of DeepSeek V4.1 Flash, served by DeepSeek under the `deepseek-flash` API model name. V4.1 Flash is a sparse mixture-of-experts model..."
    },
    "deepseek/deepseek-v4.1-flash-1017:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017 (TEE)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "moderated": false,
      "released": "2026-10-17",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1017 is the October 17, 2026 snapshot of DeepSeek V4.1 Flash, served by DeepSeek under the `deepseek-flash` API model name. V4.1 Flash is a sparse mixture-of-experts model..."
    },
    "deepseek/deepseek-v4.1-flash-1214": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1214",
      "context": 1048576,
      "maxOutput": 393216,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.003,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
      "moderated": false,
      "released": "2026-12-14",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1214 is DeepSeek’s December 14 update for coding agents and computer use. It can call tools in parallel, so an agent can gather results from independent tasks..."
    },
    "deepseek/deepseek-v4.1-flash-1214:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1214 (batch)",
      "context": 1048576,
      "maxOutput": 384000,
      "input": 0.05,
      "output": 0.15,
      "cacheRead": 0,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
      "moderated": false,
      "released": "2026-12-14",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1214 is DeepSeek’s December 14 update for coding agents and computer use. It can call tools in parallel, so an agent can gather results from independent tasks..."
    },
    "deepseek/deepseek-v4.1-flash-1214:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1214 (TEE)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.21,
      "output": 1.1,
      "cacheRead": 0.0021,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
      "moderated": false,
      "released": "2026-12-14",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash 1214 is DeepSeek’s December 14 update for coding agents and computer use. It can call tools in parallel, so an agent can gather results from independent tasks..."
    },
    "deepseek/deepseek-v4.1-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "DeepSeek: DeepSeek V4.1 Flash (batch)",
      "context": 1048576,
      "maxOutput": 384000,
      "input": 0.05,
      "output": 0.15,
      "cacheRead": 0.004,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "moderated": false,
      "released": "2026-09-10",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek V4.1 Flash is a sparse mixture-of-experts model from DeepSeek, and the first built on the company's Causal Encoder-Decoder (CED) architecture. It activates 8B parameters on input and 16B on..."
    },
    "elorian/glimpse": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Elorian: Glimpse",
      "context": 262144,
      "maxOutput": 256000,
      "input": 0.6,
      "output": 3,
      "cacheRead": 0.06,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-17",
      "expires": null,
      "reasoning": true,
      "description": "Glimpse is a multimodal visual reasoning model from Elorian, built for visual understanding and complex visual reasoning in the physical world. It reasons directly over images and video rather than..."
    },
    "fireworks/ember-1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Fireworks: Ember-1",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-24",
      "expires": "2027-01-19",
      "reasoning": true,
      "description": "Ember-1 is a specialized reasoning model from Fireworks Research, built on [Kimi K3](https://openrouter.ai/moonshotai/kimi-k3). It is designed to make every token go further: it produces shorter reasoning traces, using roughly 40%..."
    },
    "google/gemini-2.5-flash-image": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana (Gemini 2.5 Flash Image)",
      "context": 32768,
      "maxOutput": 8192,
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "modality": "text+image->text+image",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-10-07",
      "expires": "2027-03-15",
      "reasoning": false,
      "description": "Gemini 2.5 Flash Image, a.k.a. \"Nano Banana,\" is now generally available. It is a state of the art image generation model with contextual understanding. It is capable of image generation,..."
    },
    "google/gemini-2.5-flash-lite": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 2.5 Flash Lite",
      "context": 1048576,
      "maxOutput": 65535,
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.01,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-07-22",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 2.5 Flash-Lite is a lightweight reasoning model in the Gemini 2.5 family, optimized for ultra-low latency and cost efficiency. It offers improved throughput, faster token generation, and better performance..."
    },
    "google/gemini-3-flash-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3 Flash Preview",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.5,
      "output": 3,
      "cacheRead": 0.05,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-12-17",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3 Flash Preview is a high speed, high value thinking model designed for agentic workflows, multi turn chat, and coding assistance. It delivers near Pro level reasoning and tool..."
    },
    "google/gemini-3-flash-preview:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3 Flash Preview (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.25,
      "output": 1.5,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-12-17",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3 Flash Preview is a high speed, high value thinking model designed for agentic workflows, multi turn chat, and coding assistance. It delivers near Pro level reasoning and tool..."
    },
    "google/gemini-3-pro-image": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana Pro (Gemini 3 Pro Image)",
      "context": 131072,
      "maxOutput": 32768,
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-18",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana Pro is Google’s most advanced image-generation and editing model, built on Gemini 3 Pro. It extends the original Nano Banana with significantly improved multimodal reasoning, real-world grounding, and..."
    },
    "google/gemini-3.1-flash-image": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 2 (Gemini 3.1 Flash Image)",
      "context": 131072,
      "maxOutput": 58982,
      "input": 0.5,
      "output": 3,
      "cacheRead": null,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-18",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Flash Image, a.k.a. \"Nano Banana 2,\" is Google’s latest state of the art image generation and editing model, delivering Pro-level visual quality at Flash speed. It combines advanced..."
    },
    "google/gemini-3.1-flash-lite": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.1 Flash Lite",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.25,
      "output": 1.5,
      "cacheRead": 0.025,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-07",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Flash Lite is Google’s GA high-efficiency multimodal model optimized for low-latency, high-volume workloads. It supports text, image, video, audio, and PDF inputs, and is designed for lightweight agentic..."
    },
    "google/gemini-3.1-flash-lite-image": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 2 Lite (Gemini 3.1 Flash Lite Image)",
      "context": 65536,
      "maxOutput": 58982,
      "input": 0.25,
      "output": 1.5,
      "cacheRead": null,
      "modality": "text+image->text+image",
      "knowledgeCutoff": "2025-01-01",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-30",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 2 Lite (Gemini 3.1 Flash Lite Image) is Google's fastest, most cost-efficient Gemini image model, built for high-velocity developer pipelines and rapid-fire visual exploration. It delivers text-to-image generation..."
    },
    "google/gemini-3.1-flash-lite-image:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 2 Lite (Gemini 3.1 Flash Lite Image) (batch)",
      "context": 65536,
      "maxOutput": 58982,
      "input": 0.125,
      "output": 0.75,
      "cacheRead": 0.0125,
      "modality": "text+image->text+image",
      "knowledgeCutoff": "2025-01-01",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-30",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 2 Lite (Gemini 3.1 Flash Lite Image) is Google's fastest, most cost-efficient Gemini image model, built for high-velocity developer pipelines and rapid-fire visual exploration. It delivers text-to-image generation..."
    },
    "google/gemini-3.1-flash-lite:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.1 Flash Lite (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.125,
      "output": 0.75,
      "cacheRead": 0.0125,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-07",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Flash Lite is Google’s GA high-efficiency multimodal model optimized for low-latency, high-volume workloads. It supports text, image, video, audio, and PDF inputs, and is designed for lightweight agentic..."
    },
    "google/gemini-3.1-pro-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.1 Pro Preview",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-02-19",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Pro Preview is Google’s frontier reasoning model, delivering enhanced software engineering performance, improved agentic reliability, and more efficient token usage across complex workflows. Building on the multimodal foundation..."
    },
    "google/gemini-3.1-pro-preview-customtools": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.1 Pro Preview Custom Tools",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Pro Preview Custom Tools is a variant of Gemini 3.1 Pro that improves tool selection behavior by preventing overuse of a general bash tool when more efficient third-party..."
    },
    "google/gemini-3.1-pro-preview:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.1 Pro Preview (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1,
      "output": 6,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-02-19",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.1 Pro Preview is Google’s frontier reasoning model, delivering enhanced software engineering performance, improved agentic reliability, and more efficient token usage across complex workflows. Building on the multimodal foundation..."
    },
    "google/gemini-3.5-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.5 Flash",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 9,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": "2025-01-01",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-19",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.5 Flash is Google's high-efficiency multimodal model, bringing near-Pro level coding and reasoning at Flash-tier cost and speed. It is highly optimized for coding proficiency and parallel agentic execution..."
    },
    "google/gemini-3.5-flash-lite": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.5 Flash Lite",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.3,
      "output": 2.5,
      "cacheRead": 0.03,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-21",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.5 Flash Lite is a high-efficiency model from Google with upgraded agentic capabilities. It is suited for subagents that execute focused tasks within complex, multi-agent workflows."
    },
    "google/gemini-3.5-flash-lite:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.5 Flash Lite (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.15,
      "output": 1.25,
      "cacheRead": 0.015,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-21",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.5 Flash Lite is a high-efficiency model from Google with upgraded agentic capabilities. It is suited for subagents that execute focused tasks within complex, multi-agent workflows."
    },
    "google/gemini-3.5-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.5 Flash (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": "2025-01-01",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-19",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.5 Flash is Google's high-efficiency multimodal model, bringing near-Pro level coding and reasoning at Flash-tier cost and speed. It is highly optimized for coding proficiency and parallel agentic execution..."
    },
    "google/gemini-3.6-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.6 Flash",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-21",
      "expires": "2027-01-28",
      "reasoning": true,
      "description": "Gemini 3.6 Flash is a high-efficiency model from Google for coding, agentic workflows, and web and app development. It is designed to produce polished outputs with fewer unnecessary edits and..."
    },
    "google/gemini-3.6-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.6 Flash (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-21",
      "expires": "2027-01-28",
      "reasoning": true,
      "description": "Gemini 3.6 Flash is a high-efficiency model from Google for coding, agentic workflows, and web and app development. It is designed to produce polished outputs with fewer unnecessary edits and..."
    },
    "google/gemini-3.7-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.7 Flash",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-13",
      "expires": "2027-01-28",
      "reasoning": true,
      "description": "Gemini 3.7 Flash is a multimodal model from Google for fast agentic workflows, coding, and complex multi-step reasoning. It is designed for tasks that require responsive performance and reliable multi-step..."
    },
    "google/gemini-3.7-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.7 Flash (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-13",
      "expires": "2027-01-28",
      "reasoning": true,
      "description": "Gemini 3.7 Flash is a multimodal model from Google for fast agentic workflows, coding, and complex multi-step reasoning. It is designed for tasks that require responsive performance and reliable multi-step..."
    },
    "google/gemini-3.8-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.8 Flash",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.65,
      "output": 8.25,
      "cacheRead": 0.165,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-02",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.8 Flash is Google's most intelligent Flash model with significant gains from 3.7 Flash across software engineering, agentic tasks, and multi-step reasoning."
    },
    "google/gemini-3.8-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 3.8 Flash (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-02",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 3.8 Flash is Google's most intelligent Flash model with significant gains from 3.7 Flash across software engineering, agentic tasks, and multi-step reasoning."
    },
    "google/gemini-4-argon": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Argon",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Argon is Google's flagship reasoning model, built for complex software engineering, deep mathematical and scientific problem solving, and autonomous multi-step agents. Google trained it to keep context across..."
    },
    "google/gemini-4-argon:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Argon (batch)",
      "context": 1048576,
      "maxOutput": 32768,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Argon is Google's flagship reasoning model, built for complex software engineering, deep mathematical and scientific problem solving, and autonomous multi-step agents. Google trained it to keep context across..."
    },
    "google/gemini-4-carbon": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Carbon",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-10",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Carbon is a frontier Gemini 4 model from Google for coding, agentic and complex reasoning work. It takes text, image, audio, video and file input, supports long decode..."
    },
    "google/gemini-4-carbon:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Carbon (batch)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-10",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Carbon is a frontier Gemini 4 model from Google for coding, agentic and complex reasoning work. It takes text, image, audio, video and file input, supports long decode..."
    },
    "google/gemini-4-hydrogen": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Hydrogen",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-12",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Hydrogen is the high-efficiency workhorse model of the Gemini 4 family from Google, built for high-throughput agentic workflows, coding and multi-model routing at lower cost and latency than..."
    },
    "google/gemini-4-hydrogen:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Hydrogen (batch)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.0375,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-12",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Hydrogen is the high-efficiency workhorse model of the Gemini 4 family from Google, built for high-throughput agentic workflows, coding and multi-model routing at lower cost and latency than..."
    },
    "google/gemini-4-neon": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Neon",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 3,
      "output": 15,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-18",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Neon is a fast, mid-priced model in the Gemini 4 family from Google, built for coding and agentic work. It is suited for repository and terminal coding, web..."
    },
    "google/gemini-4-neon:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini 4 Neon (batch)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-18",
      "expires": null,
      "reasoning": true,
      "description": "Gemini 4 Neon is a fast, mid-priced model in the Gemini 4 family from Google, built for coding and agentic work. It is suited for repository and terminal coding, web..."
    },
    "google/gemini-helium": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Helium",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.075,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-18",
      "expires": null,
      "reasoning": true,
      "description": "Gemini Helium is Google’s successor to Gemini Hydrogen. It accepts text, images, audio, PDFs and video and generates text. It supports reasoning, function calling, JSON Schema outputs and Google Search."
    },
    "google/gemini-helium:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Helium (batch)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.0375,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-18",
      "expires": null,
      "reasoning": true,
      "description": "Gemini Helium is Google’s successor to Gemini Hydrogen. It accepts text, images, audio, PDFs and video and generates text. It supports reasoning, function calling, JSON Schema outputs and Google Search."
    },
    "google/gemini-nano-banana-2.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 2.1",
      "context": 65536,
      "maxOutput": 58982,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": null,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-06",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 2.1 (Gemini Nano Banana 2.1) is Google's image generation and editing model on the Flash tier, succeeding Nano Banana 2 and Nano Banana Pro. It improves product recontextualization,..."
    },
    "google/gemini-nano-banana-2.1:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 2.1 (batch)",
      "context": 65536,
      "maxOutput": 58982,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-06",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 2.1 (Gemini Nano Banana 2.1) is Google's image generation and editing model on the Flash tier, succeeding Nano Banana 2 and Nano Banana Pro. It improves product recontextualization,..."
    },
    "google/gemini-nano-banana-3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 3",
      "context": 131072,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": null,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-08",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 3 (Gemini Nano Banana 3) is Google's image generation and editing model, succeeding Nano Banana 2.1. It accepts text and image inputs and returns images with optional text...."
    },
    "google/gemini-nano-banana-3:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Nano Banana 3 (batch)",
      "context": 131072,
      "maxOutput": 65536,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-08",
      "expires": null,
      "reasoning": true,
      "description": "Nano Banana 3 (Gemini Nano Banana 3) is Google's image generation and editing model, succeeding Nano Banana 2.1. It accepts text and image inputs and returns images with optional text...."
    },
    "google/gemini-omni-1.1-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Omni 1.1 Flash",
      "context": 131072,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "modality": "text+image+video->text+video",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-04",
      "expires": null,
      "reasoning": true,
      "description": "Gemini Omni 1.1 Flash is Google's native multimodal video generation and editing model, the generally available successor to Gemini Omni Flash Preview. It is suited for text-to-video, image-to-video, first and..."
    },
    "google/gemini-omni-1.2-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemini Omni 1.2 Flash",
      "context": 131072,
      "maxOutput": 65536,
      "input": 1.5,
      "output": 9,
      "cacheRead": null,
      "modality": "text+image+video->text+video",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-05",
      "expires": null,
      "reasoning": true,
      "description": "Gemini Omni 1.2 Flash is Google's native multimodal video generation and editing model, the successor to Gemini Omni 1.1 Flash. It generates clips up to 15 seconds long with native..."
    },
    "google/gemma-2-27b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 2 27B",
      "context": 8192,
      "maxOutput": 2048,
      "input": 0.65,
      "output": 0.65,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "google/gemma-2-27b-it",
      "moderated": false,
      "released": "2024-07-13",
      "expires": null,
      "reasoning": false,
      "description": "Gemma 2 27B by Google is an open model built from the same research and technology used to create the [Gemini models](/models?q=gemini). Gemma models are well-suited for a variety of..."
    },
    "google/gemma-3-12b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 3 12B",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.05,
      "output": 0.15,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "google/gemma-3-12b-it",
      "moderated": false,
      "released": "2025-03-13",
      "expires": null,
      "reasoning": false,
      "description": "Gemma 3 introduces multimodality, supporting vision-language input and text outputs. It handles context windows up to 128k tokens, understands over 140 languages, and offers improved math, reasoning, and chat capabilities,..."
    },
    "google/gemma-3-27b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 3 27B",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.08,
      "output": 0.45,
      "cacheRead": 0.04,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "google/gemma-3-27b-it",
      "moderated": false,
      "released": "2025-03-12",
      "expires": null,
      "reasoning": false,
      "description": "Gemma 3 introduces multimodality, supporting vision-language input and text outputs. It handles context windows up to 128k tokens, understands over 140 languages, and offers improved math, reasoning, and chat capabilities,..."
    },
    "google/gemma-3-4b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 3 4B",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.04,
      "output": 0.05,
      "cacheRead": 0.02,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "google/gemma-3-4b-it",
      "moderated": false,
      "released": "2025-03-13",
      "expires": null,
      "reasoning": false,
      "description": "Gemma 3 introduces multimodality, supporting vision-language input and text outputs. It handles context windows up to 128k tokens, understands over 140 languages, and offers improved math, reasoning, and chat capabilities,..."
    },
    "google/gemma-4-26b-a4b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 26B A4B ",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.032878,
      "output": 0.120553,
      "cacheRead": 0.009225,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-26B-A4B-it",
      "moderated": false,
      "released": "2026-04-03",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 26B A4B IT is an instruction-tuned Mixture-of-Experts (MoE) model from Google DeepMind. Despite 25.2B total parameters, only 3.8B activate per token during inference — delivering near-31B quality at..."
    },
    "google/gemma-4-26b-a4b-it:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 26B A4B  (free)",
      "context": 262144,
      "maxOutput": 32768,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-26B-A4B-it",
      "moderated": false,
      "released": "2026-04-03",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 26B A4B IT is an instruction-tuned Mixture-of-Experts (MoE) model from Google DeepMind. Despite 25.2B total parameters, only 3.8B activate per token during inference — delivering near-31B quality at..."
    },
    "google/gemma-4-26b-a4b-it:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 26B A4B  (TEE)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.032,
      "output": 0.117,
      "cacheRead": 0.00864,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-26B-A4B-it",
      "moderated": true,
      "released": "2026-04-03",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 26B A4B IT is an instruction-tuned Mixture-of-Experts (MoE) model from Google DeepMind. Despite 25.2B total parameters, only 3.8B activate per token during inference — delivering near-31B quality at..."
    },
    "google/gemma-4-31b-it": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 31B",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.083,
      "output": 0.14,
      "cacheRead": 0.042,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-31B-it",
      "moderated": false,
      "released": "2026-04-02",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 31B Instruct is Google DeepMind's 30.7B dense multimodal model supporting text and image input with text output. Features a 256K token context window, configurable thinking/reasoning mode, native function..."
    },
    "google/gemma-4-31b-it:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 31B (free)",
      "context": 262144,
      "maxOutput": 32768,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-31B-it",
      "moderated": false,
      "released": "2026-04-02",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 31B Instruct is Google DeepMind's 30.7B dense multimodal model supporting text and image input with text output. Features a 256K token context window, configurable thinking/reasoning mode, native function..."
    },
    "google/gemma-4-31b-it:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Gemma 4 31B (TEE)",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.095,
      "output": 0.29,
      "cacheRead": 0.05605,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "google/gemma-4-31B-it",
      "moderated": false,
      "released": "2026-04-02",
      "expires": null,
      "reasoning": true,
      "description": "Gemma 4 31B Instruct is Google DeepMind's 30.7B dense multimodal model supporting text and image input with text output. Features a 256K token context window, configurable thinking/reasoning mode, native function..."
    },
    "google/lyria-3-clip-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Lyria 3 Clip Preview",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image->text+audio",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-03-30",
      "expires": null,
      "reasoning": false,
      "description": "30 second duration clips are priced at $0.04 per clip. Lyria 3 is Google's family of music generation models, available through the Gemini API. With Lyria 3, you can generate..."
    },
    "google/lyria-3-pro-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Lyria 3 Pro Preview",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image->text+audio",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-03-30",
      "expires": null,
      "reasoning": false,
      "description": "Full-length songs are priced at $0.08 per song. Lyria 3 is Google's family of music generation models, available through the Gemini API. With Lyria 3, you can generate high-quality, 48kHz..."
    },
    "google/lyria-4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Google: Lyria 4",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+audio->text+audio",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-15",
      "expires": null,
      "reasoning": false,
      "description": "Full-length songs are priced at $0.10 per song. Lyria 4 is Google's music generation model, available through the Gemini API. Generate full-length songs (45 seconds to 5 minutes) in 48..."
    },
    "gryphe/mythomax-l2-13b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MythoMax 13B",
      "context": 4096,
      "maxOutput": 3686,
      "input": 0.08,
      "output": 0.11,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-06-30",
      "huggingFaceId": "Gryphe/MythoMax-L2-13b",
      "moderated": false,
      "released": "2023-07-02",
      "expires": null,
      "reasoning": false,
      "description": "One of the highest performing and most popular fine-tunes of Llama 2 13B, with rich descriptions and roleplay. #merge"
    },
    "ibm-granite/granite-4.2-8b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "IBM: Granite 4.2 8B",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.06,
      "output": 0.15,
      "cacheRead": 0.015,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "ibm-granite/granite-4.2-8b",
      "moderated": false,
      "released": "2026-08-31",
      "expires": null,
      "reasoning": true,
      "description": "Granite 4.2 8B is a dense reasoning model from IBM. It is suited for mathematics, code generation, multilingual dialogue, and agentic workflows that need multi-step reasoning. It supports full, low-effort,..."
    },
    "inclusionai/ling-3.1-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "inclusionAI: Ling 3.1 Flash",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 0.4,
      "output": 1.2,
      "cacheRead": 0.08,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inclusionAI/Ling-3.1-flash",
      "moderated": false,
      "released": "2026-10-02",
      "expires": null,
      "reasoning": true,
      "description": "Ling 3.1 Flash is a hybrid reasoning mixture-of-experts model from inclusionAI, with 25B active parameters out of 560B total."
    },
    "inclusionai/ling-3.2-air": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "inclusionAI: Ling 3.2 Air",
      "context": 262144,
      "maxOutput": 32768,
      "input": 0.5,
      "output": 1,
      "cacheRead": 0.05,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inclusionAI/Ling-3.2-air",
      "moderated": false,
      "released": "2026-11-25",
      "expires": null,
      "reasoning": true,
      "description": "Ling-3.2-air is an open-weight, native multimodal model from inclusionAI designed to combine computational efficiency with strong reasoning, workflow automation, and professional document understanding. It employs a hybrid-linear Mixture-of-Experts (MoE) architecture..."
    },
    "inclusionai/ling-3.2-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "inclusionAI: Ling 3.2 Flash",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.06,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inclusionAI/Ling-3.2-flash",
      "moderated": false,
      "released": "2026-11-13",
      "expires": "2027-01-04",
      "reasoning": true,
      "description": "Ling 3.2 Flash is a hybrid reasoning model from inclusionAI that accepts text and image input, with a 1M-token context window and up to 200 images per request. Thinking can..."
    },
    "inclusionai/lingsante-3.1-air-vl": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "inclusionAI: LingSante 3.1 Air VL",
      "context": 131072,
      "maxOutput": 32768,
      "input": 0.12,
      "output": 0.36,
      "cacheRead": 0.024,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inclusionAI/LingSante-3.1-air-VL",
      "moderated": false,
      "released": "2026-11-26",
      "expires": "2027-01-10",
      "reasoning": true,
      "description": "LingSante 3.1 Air VL is inclusionAI's medical vision-language model, a 124B total / 5.5B active MoE. It takes text and up to 16 images (scans, skin and meal photos, lab..."
    },
    "inference-net/schematron-v2-small": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Inference.net: Schematron V2 Small",
      "context": 128000,
      "maxOutput": 8192,
      "input": 0.05,
      "output": 0.23,
      "cacheRead": 0.05,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inference-net/schematron-v2-llama-3.2-3b",
      "moderated": false,
      "released": "2026-09-12",
      "expires": null,
      "reasoning": false,
      "description": "Schematron V2 Small is a 3B-parameter HTML-to-JSON extraction model from Inference.net. It prioritizes extraction quality for complex schemas and long pages. Extraction instructions must be supplied through a JSON schema..."
    },
    "inference-net/schematron-v2-turbo": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Inference.net: Schematron V2 Turbo",
      "context": 128000,
      "maxOutput": 8192,
      "input": 0.03,
      "output": 0.15,
      "cacheRead": 0.03,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "inference-net/schematron-v2-granite-4.0-h-micro",
      "moderated": false,
      "released": "2026-09-12",
      "expires": null,
      "reasoning": false,
      "description": "Schematron V2 Turbo is a 3B-parameter HTML-to-JSON extraction model from Inference.net. It prioritizes throughput for high-volume extraction workloads. Extraction instructions must be supplied through a JSON schema in response_format rather..."
    },
    "juice/juice-1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MagicPath: Juice 1",
      "context": 32000,
      "maxOutput": 28800,
      "input": 4,
      "output": 22,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-15",
      "expires": null,
      "reasoning": false,
      "description": "Juice 1 is a design model from MagicPath. Given a prompt describing a page, and optionally up to four reference images such as screenshots or logos, it returns one complete..."
    },
    "kt/midm-k-3.0-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "KT: Mi:dm K 3.0 Pro",
      "context": 261795,
      "maxOutput": 235615,
      "input": 0.2,
      "output": 0.8,
      "cacheRead": 0.04,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-05",
      "expires": null,
      "reasoning": true,
      "description": "Mi:dm K 3.0 Pro is a Mixture-of-Experts reasoning model from KT, with 120B total and 12B active parameters. It uses a hybrid architecture that mixes Mamba, MoE and attention layers."
    },
    "liquid/lfm-2.5-24b-a2b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "LiquidAI: LFM2.5-24B-A2B",
      "context": 128000,
      "maxOutput": 8192,
      "input": 0.05,
      "output": 0.7,
      "cacheRead": 0.025,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "LiquidAI/LFM2.5-24B-A2B",
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": true,
      "description": "LFM2.5-24B-A2B is a mixture-of-experts reasoning model from Liquid AI with 24B total and 2.45B active parameters. It always reasons before answering and is built for agents that call tools. Liquid..."
    },
    "liquid/lfm-3-1.7b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "LiquidAI: LFM3-1.7B",
      "context": 262144,
      "maxOutput": 8192,
      "input": 0.08,
      "output": 0.2,
      "cacheRead": 0.02,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "LiquidAI/LFM3-1.7B",
      "moderated": false,
      "released": "2026-11-06",
      "expires": null,
      "reasoning": true,
      "description": "A compact 1.7B-parameter text model with a 256K-token context, post-trained for agents, tool calling, and structured outputs. It reasons before it answers. Prompts and outputs may be retained and used..."
    },
    "liquid/lfm-3-1.7b:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "LiquidAI: LFM3-1.7B (free)",
      "context": 262144,
      "maxOutput": 8192,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "LiquidAI/LFM3-1.7B",
      "moderated": false,
      "released": "2026-11-06",
      "expires": null,
      "reasoning": true,
      "description": "A compact 1.7B-parameter text model with a 256K-token context, post-trained for agents, tool calling, and structured outputs. It reasons before it answers. Prompts and outputs may be retained and used..."
    },
    "meta-llama/llama-3.1-70b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 3.1 70B Instruct",
      "context": 131072,
      "maxOutput": 8192,
      "input": 0.72,
      "output": 0.72,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "meta-llama/Meta-Llama-3.1-70B-Instruct",
      "moderated": true,
      "released": "2024-07-23",
      "expires": null,
      "reasoning": false,
      "description": "Meta's latest class of model (Llama 3.1) launched with a variety of sizes & flavors. This 70B instruct-tuned version is optimized for high quality dialogue usecases. It has demonstrated strong..."
    },
    "meta-llama/llama-3.1-8b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 3.1 8B Instruct",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.05,
      "output": 0.08,
      "cacheRead": 0.025,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "meta-llama/Meta-Llama-3.1-8B-Instruct",
      "moderated": false,
      "released": "2024-07-23",
      "expires": null,
      "reasoning": false,
      "description": "Meta's latest class of model (Llama 3.1) launched with a variety of sizes & flavors. This 8B instruct-tuned version is fast and efficient. It has demonstrated strong performance compared to..."
    },
    "meta-llama/llama-3.2-3b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 3.2 3B Instruct",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.05,
      "output": 0.33,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "meta-llama/Llama-3.2-3B-Instruct",
      "moderated": false,
      "released": "2024-09-25",
      "expires": null,
      "reasoning": false,
      "description": "Llama 3.2 3B is a 3-billion-parameter multilingual large language model, optimized for advanced natural language processing tasks like dialogue generation, reasoning, and summarization. Designed with the latest transformer architecture, it..."
    },
    "meta-llama/llama-3.3-70b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 3.3 70B Instruct",
      "context": 131072,
      "maxOutput": 32768,
      "input": 0.59,
      "output": 0.79,
      "cacheRead": 0.295,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "meta-llama/Llama-3.3-70B-Instruct",
      "moderated": false,
      "released": "2024-12-06",
      "expires": null,
      "reasoning": false,
      "description": "The Meta Llama 3.3 multilingual large language model (LLM) is a pretrained and instruction tuned generative model in 70B (text in/text out). The Llama 3.3 instruction tuned text only model..."
    },
    "meta-llama/llama-4-maverick": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 4 Maverick",
      "context": 524288,
      "maxOutput": 32768,
      "input": 0.35,
      "output": 1,
      "cacheRead": 0.17,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "meta-llama/Llama-4-Maverick-17B-128E-Instruct",
      "moderated": false,
      "released": "2025-04-05",
      "expires": null,
      "reasoning": false,
      "description": "Llama 4 Maverick 17B Instruct (128E) is a high-capacity multimodal language model from Meta, built on a mixture-of-experts (MoE) architecture with 128 experts and 17 billion active parameters per forward..."
    },
    "meta-llama/llama-4-scout": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama 4 Scout",
      "context": 1310720,
      "maxOutput": 16384,
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      "moderated": false,
      "released": "2025-04-05",
      "expires": null,
      "reasoning": false,
      "description": "Llama 4 Scout 17B Instruct (16E) is a mixture-of-experts (MoE) language model developed by Meta, activating 17 billion parameters out of a total of 109B. It supports native multimodal input..."
    },
    "meta-llama/llama-guard-4-12b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Llama Guard 4 12B",
      "context": 163840,
      "maxOutput": 16384,
      "input": 0.18,
      "output": 0.18,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-08-31",
      "huggingFaceId": "meta-llama/Llama-Guard-4-12B",
      "moderated": false,
      "released": "2025-04-30",
      "expires": null,
      "reasoning": false,
      "description": "Llama Guard 4 is a Llama 4 Scout-derived multimodal pretrained model, fine-tuned for content safety classification. Similar to previous versions, it can be used to classify content in both LLM..."
    },
    "meta/muse-ember": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Ember",
      "context": 1048576,
      "maxOutput": 524288,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.004,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Muse Ember is the smallest and most efficient model from Meta that’s designed for complex reasoning execution and the work agents repeat all day: tool calls, coding agent subtasks, routing,..."
    },
    "meta/muse-ember-1.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Ember 1.1",
      "context": 1048576,
      "maxOutput": 524288,
      "input": 0.07,
      "output": 0.35,
      "cacheRead": 0.002,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-08",
      "expires": null,
      "reasoning": true,
      "description": "Muse Ember 1.1 is a lightweight execution model from Meta and the successor to [Muse Ember](/meta/muse-ember). It is suited for high-volume coding and agent work, such as coding subtasks, document..."
    },
    "meta/muse-glimmer-1.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Glimmer 1.5",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.04,
      "modality": "text+image+video->text",
      "knowledgeCutoff": "2026-02-28",
      "huggingFaceId": "meta-models/Muse-Glimmer-1.5-30B",
      "moderated": false,
      "released": "2026-12-18",
      "expires": null,
      "reasoning": true,
      "description": "Muse Glimmer 1.5 is a 30B dense, open-weight multimodal model from Meta Superintelligence Labs, built for agentic and coding workflows that run locally on a single consumer GPU. Compared with..."
    },
    "meta/muse-glimmer-1.5:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Glimmer 1.5 (TEE)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.039,
      "modality": "text+image+video->text",
      "knowledgeCutoff": "2026-02-28",
      "huggingFaceId": "meta-models/Muse-Glimmer-1.5-30B",
      "moderated": false,
      "released": "2026-12-18",
      "expires": null,
      "reasoning": true,
      "description": "Muse Glimmer 1.5 is a 30B dense, open-weight multimodal model from Meta Superintelligence Labs, built for agentic and coding workflows that run locally on a single consumer GPU. Compared with..."
    },
    "meta/muse-glimmer-30b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Glimmer 30B",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.04,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "meta-models/Muse-Glimmer-30B",
      "moderated": false,
      "released": "2026-08-09",
      "expires": null,
      "reasoning": true,
      "description": "Muse Glimmer 30B is a dense, open-weight multimodal model from Meta Superintelligence Labs, distilled from Muse Spark and optimized for autonomous agents on consumer hardware. It is suited for long-horizon..."
    },
    "meta/muse-glimmer-30b:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Glimmer 30B (batch)",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.24,
      "output": 0.96,
      "cacheRead": 0.032,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "meta-models/Muse-Glimmer-30B",
      "moderated": false,
      "released": "2026-08-09",
      "expires": null,
      "reasoning": true,
      "description": "Muse Glimmer 30B is a dense, open-weight multimodal model from Meta Superintelligence Labs, distilled from Muse Spark and optimized for autonomous agents on consumer hardware. It is suited for long-horizon..."
    },
    "meta/muse-spark-1.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Spark 1.1",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "modality": "text+image+file+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-16",
      "expires": null,
      "reasoning": true,
      "description": "Muse Spark 1.1 is a multimodal reasoning model from Meta, built for agentic tasks. It accepts text, images, video, and PDF documents and returns text, with a 1M-token context window...."
    },
    "meta/muse-spark-1.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Spark 1.2",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "modality": "text+image+file+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-08-05",
      "expires": null,
      "reasoning": true,
      "description": "Muse Spark 1.2 is a reasoning model from Meta, designed for complex agentic tasks. It accepts text, images, video, and PDF documents, returns text, and offers a 1M-token context window...."
    },
    "meta/muse-spark-1.3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Spark 1.3",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "modality": "text+image+file+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-02",
      "expires": null,
      "reasoning": true,
      "description": "Muse Spark 1.3 is a multimodal reasoning model from Meta for long-running agentic, multi-agent, and coding workflows. It is designed to keep track of information across extended tasks, work through..."
    },
    "meta/muse-spark-open": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Spark Open",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.25,
      "output": 4.25,
      "cacheRead": 0.15,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "meta-models/Muse-Spark-Open-816B-A42B",
      "moderated": false,
      "released": "2026-10-15",
      "expires": null,
      "reasoning": true,
      "description": "Muse Spark Open is a coding-optimized open-weight model. Trained specifically for agentic coding workflows, it delivers higher first-attempt accuracy, reliable tool calling, and deep codebase understanding across the repos developers..."
    },
    "meta/muse-wonder": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Meta: Muse Wonder",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-12",
      "expires": null,
      "reasoning": true,
      "description": "Muse Wonder is a frontier reasoning model from Meta, designed for complex personal and professional agentic tasks. It accepts text, images, video, audio, and PDF documents and returns text, with..."
    },
    "minimax/minimax-m2.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M2.5",
      "context": 65536,
      "maxOutput": 58982,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "MiniMaxAI/MiniMax-M2.5",
      "moderated": false,
      "released": "2026-02-12",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax-M2.5 is a SOTA large language model designed for real-world productivity. Trained in a diverse range of complex real-world digital working environments, M2.5 builds upon the coding expertise of M2.1..."
    },
    "minimax/minimax-m2.7": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M2.7",
      "context": 196608,
      "maxOutput": 131072,
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "MiniMaxAI/MiniMax-M2.7",
      "moderated": false,
      "released": "2026-03-18",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax-M2.7 is a next-generation large language model designed for autonomous, real-world productivity and continuous improvement. Built to actively participate in its own evolution, M2.7 integrates advanced agentic capabilities through multi-agent..."
    },
    "minimax/minimax-m3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M3",
      "context": 1048576,
      "maxOutput": 512000,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "MiniMaxAI/Minimax-M3",
      "moderated": false,
      "released": "2026-05-31",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax-M3 is a multimodal foundation model from MiniMax. It supports text, image, and video inputs with text output, a 1M-token context window, and is suited for long-horizon agentic work, coding,..."
    },
    "minimax/minimax-m3:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M3 (batch)",
      "context": 524288,
      "maxOutput": 512000,
      "input": 0.224,
      "output": 0.88,
      "cacheRead": 0.0448,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "MiniMaxAI/Minimax-M3",
      "moderated": false,
      "released": "2026-05-31",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax-M3 is a multimodal foundation model from MiniMax. It supports text, image, and video inputs with text output, a 1M-token context window, and is suited for long-horizon agentic work, coding,..."
    },
    "minimax/minimax-m3.1-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M3.1 Flash",
      "context": 1048576,
      "maxOutput": 524288,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "moderated": false,
      "released": "2026-10-19",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax-M3.1-Flash is a multimodal model from MiniMax. Compared with M3, it delivers significant improvements across multiple benchmarks, particularly in complex agentic tasks, coding, and cybersecurity. It is built for complex,..."
    },
    "minimax/minimax-m4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MiniMax: MiniMax M4",
      "context": 1048576,
      "maxOutput": 524288,
      "input": 0.8,
      "output": 3.1,
      "cacheRead": 0.05,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-12-03",
      "expires": null,
      "reasoning": true,
      "description": "MiniMax M4 is a flagship open-weight multimodal reasoning model from MiniMax, with 66B active / 2.74T total parameters. It is suited for demanding agentic workloads, including complex software engineering, long-horizon..."
    },
    "mistralai/ministral-14b-2512": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Ministral 3 14B 2512",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.2,
      "output": 0.2,
      "cacheRead": 0.02,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Ministral-3-14B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-02",
      "expires": null,
      "reasoning": false,
      "description": "The largest model in the Ministral 3 family, Ministral 3 14B offers frontier capabilities and performance comparable to its larger Mistral Small 3.2 24B counterpart. A powerful and efficient language..."
    },
    "mistralai/ministral-3b-2512": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Ministral 3 3B 2512",
      "context": 131072,
      "maxOutput": 104857,
      "input": 0.1,
      "output": 0.1,
      "cacheRead": 0.01,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Ministral-3-3B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-02",
      "expires": null,
      "reasoning": false,
      "description": "The smallest model in the Ministral 3 family, Ministral 3 3B is a powerful, efficient tiny language model with vision capabilities."
    },
    "mistralai/ministral-8b-2512": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Ministral 3 8B 2512",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.15,
      "output": 0.15,
      "cacheRead": 0.015,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Ministral-3-8B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-02",
      "expires": null,
      "reasoning": false,
      "description": "A balanced model in the Ministral 3 family, Ministral 3 8B is a powerful, efficient tiny language model with vision capabilities."
    },
    "mistralai/ministral-8b-2512:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Ministral 3 8B 2512 (batch)",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.075,
      "output": 0.075,
      "cacheRead": 0.0075,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Ministral-3-8B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-02",
      "expires": null,
      "reasoning": false,
      "description": "A balanced model in the Ministral 3 family, Ministral 3 8B is a powerful, efficient tiny language model with vision capabilities."
    },
    "mistralai/mistral-5-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral 5 Flash",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 0.168,
      "output": 0.48,
      "cacheRead": 0.02,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/NemoChonk-Flash-422B-A24B-Preview",
      "moderated": false,
      "released": "2026-12-17",
      "expires": null,
      "reasoning": true,
      "description": "Mistral 5 Flash aka NemoChonk is a frontier multimodal (text and image input) model from Mistral AI built for reasoning, coding, and agentic workloads. It offers a 1M-token context window..."
    },
    "mistralai/mistral-5-nano": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral 5 Nano",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 0.084,
      "output": 0.24,
      "cacheRead": 0.01,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/NemoChonk-Nano-95B-A7B-Preview",
      "moderated": false,
      "released": "2026-12-17",
      "expires": null,
      "reasoning": true,
      "description": "Mistral 5 Nano aka NemoChonk is a frontier multimodal (text and image input) model from Mistral AI built for reasoning, coding, and agentic workloads in latency-sensitive scenarios. It offers a..."
    },
    "mistralai/mistral-large-2512": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Large 3 2512",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.5,
      "output": 1.5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Large-3-675B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-01",
      "expires": null,
      "reasoning": false,
      "description": "Mistral Large 3 2512 is Mistral’s most capable model to date, featuring a sparse mixture-of-experts architecture with 41B active parameters (675B total), and released under the Apache 2.0 license."
    },
    "mistralai/mistral-large-2512:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Large 3 2512 (batch)",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.25,
      "output": 0.75,
      "cacheRead": 0.025,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Large-3-675B-Instruct-2512",
      "moderated": false,
      "released": "2025-12-01",
      "expires": null,
      "reasoning": false,
      "description": "Mistral Large 3 2512 is Mistral’s most capable model to date, featuring a sparse mixture-of-experts architecture with 41B active parameters (675B total), and released under the Apache 2.0 license."
    },
    "mistralai/mistral-large-4-0": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Large 4",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 0.7,
      "output": 2.1,
      "cacheRead": 0.07,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Large-4-1T-A52B",
      "moderated": false,
      "released": "2026-10-06",
      "expires": null,
      "reasoning": true,
      "description": "Mistral Large 4 is a frontier multimodal (text and image input) model from Mistral AI built for reasoning, coding, and agentic workloads. It offers a 1M-token context window with up..."
    },
    "mistralai/mistral-medium-3-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Medium 3.5",
      "context": 262144,
      "maxOutput": 209715,
      "input": 1.5,
      "output": 7.5,
      "cacheRead": 0.15,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Medium-3.5-128B",
      "moderated": false,
      "released": "2026-04-30",
      "expires": null,
      "reasoning": true,
      "description": "Mistral Medium 3.5 is a dense 128B instruction-following model from Mistral AI. It supports text and image inputs with text output, and is designed for agentic workflows, coding, and complex..."
    },
    "mistralai/mistral-medium-3-5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Medium 3.5 (batch)",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.75,
      "output": 3.75,
      "cacheRead": 0.075,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Medium-3.5-128B",
      "moderated": false,
      "released": "2026-04-30",
      "expires": null,
      "reasoning": true,
      "description": "Mistral Medium 3.5 is a dense 128B instruction-following model from Mistral AI. It supports text and image inputs with text output, and is designed for agentic workflows, coding, and complex..."
    },
    "mistralai/mistral-nemo": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Nemo",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.029,
      "output": 0.03,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-04-30",
      "huggingFaceId": "mistralai/Mistral-Nemo-Instruct-2407",
      "moderated": false,
      "released": "2024-07-19",
      "expires": null,
      "reasoning": false,
      "description": "A 12B parameter model with a 128k token context length built by Mistral in collaboration with NVIDIA. The model is multilingual, supporting English, French, German, Spanish, Italian, Portuguese, Chinese, Japanese,..."
    },
    "mistralai/mistral-nemo:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Nemo (TEE)",
      "context": 131072,
      "maxOutput": 65536,
      "input": 0.03,
      "output": 0.03,
      "cacheRead": 0.015,
      "modality": "text->text",
      "knowledgeCutoff": "2024-04-30",
      "huggingFaceId": "mistralai/Mistral-Nemo-Instruct-2407",
      "moderated": false,
      "released": "2024-07-19",
      "expires": null,
      "reasoning": false,
      "description": "A 12B parameter model with a 128k token context length built by Mistral in collaboration with NVIDIA. The model is multilingual, supporting English, French, German, Spanish, Italian, Portuguese, Chinese, Japanese,..."
    },
    "mistralai/mistral-small-24b-instruct-2501": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Small 3",
      "context": 32768,
      "maxOutput": 16384,
      "input": 0.05,
      "output": 0.08,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": "mistralai/Mistral-Small-24B-Instruct-2501",
      "moderated": false,
      "released": "2025-01-30",
      "expires": null,
      "reasoning": false,
      "description": "Mistral Small 3 is a 24B-parameter language model optimized for low-latency performance across common AI tasks. Released under the Apache 2.0 license, it features both pre-trained and instruction-tuned versions designed..."
    },
    "mistralai/mistral-small-2603": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Small 4",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.015,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Small-4-119B-2603",
      "moderated": false,
      "released": "2026-03-16",
      "expires": null,
      "reasoning": true,
      "description": "Mistral Small 4 is the next major release in the Mistral Small family, unifying the capabilities of several flagship Mistral models into a single system. It combines strong reasoning from..."
    },
    "mistralai/mistral-small-2603:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Small 4 (batch)",
      "context": 262144,
      "maxOutput": 209715,
      "input": 0.075,
      "output": 0.3,
      "cacheRead": 0.0075,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Mistral-Small-4-119B-2603",
      "moderated": false,
      "released": "2026-03-16",
      "expires": null,
      "reasoning": true,
      "description": "Mistral Small 4 is the next major release in the Mistral Small family, unifying the capabilities of several flagship Mistral models into a single system. It combines strong reasoning from..."
    },
    "mistralai/mistral-small-3.1-24b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Small 3.1 24B",
      "context": 128000,
      "maxOutput": 102400,
      "input": 0.351,
      "output": 0.555,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": "mistralai/Mistral-Small-3.1-24B-Instruct-2503",
      "moderated": false,
      "released": "2025-03-17",
      "expires": null,
      "reasoning": false,
      "description": "Mistral Small 3.1 24B Instruct is an upgraded variant of Mistral Small 3 (2501), featuring 24 billion parameters with advanced multimodal capabilities. It provides state-of-the-art performance in text-based reasoning and..."
    },
    "mistralai/mistral-small-3.2-24b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Mistral Small 3.2 24B",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.075,
      "output": 0.2,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": "mistralai/Mistral-Small-3.2-24B-Instruct-2506",
      "moderated": false,
      "released": "2025-06-20",
      "expires": null,
      "reasoning": false,
      "description": "Mistral-Small-3.2-24B-Instruct-2506 is an updated 24B parameter model from Mistral optimized for instruction following, repetition reduction, and improved function calling. Compared to the 3.1 release, version 3.2 significantly improves accuracy on..."
    },
    "mistralai/pixtral-large-2502": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Pixtral Large 2502",
      "context": 128000,
      "maxOutput": 102400,
      "input": 2,
      "output": 6,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-20",
      "expires": null,
      "reasoning": false,
      "description": "Pixtral Large 2502 is the February 2025 version of Mistral AI's large multimodal model, following [Pixtral Large 2411](https://openrouter.ai/mistralai/pixtral-large-2411). It accepts text and image input, including documents, charts, and natural images,..."
    },
    "mistralai/voxtral-small-24b-2507": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Mistral: Voxtral Small 24B 2507",
      "context": 32768,
      "maxOutput": 26214,
      "input": 0.1,
      "output": 0.3,
      "cacheRead": 0.01,
      "modality": "text+file+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "mistralai/Voxtral-Small-24B-2507",
      "moderated": false,
      "released": "2025-10-30",
      "expires": null,
      "reasoning": false,
      "description": "Voxtral Small is an enhancement of Mistral Small 3, incorporating state-of-the-art audio input capabilities while retaining best-in-class text performance. It excels at speech transcription, translation and audio understanding. Input audio..."
    },
    "moonshotai/kimi-k2.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K2.5",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.6,
      "output": 3,
      "cacheRead": 0.1,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K2.5",
      "moderated": false,
      "released": "2026-01-27",
      "expires": "2027-01-26",
      "reasoning": true,
      "description": "Kimi K2.5 is Moonshot AI's native multimodal model, delivering state-of-the-art visual coding capability and a self-directed agent swarm paradigm. Built on Kimi K2 with continued pretraining over approximately 15T mixed..."
    },
    "moonshotai/kimi-k2.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K2.6",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.65,
      "output": 3.41,
      "cacheRead": 0.15,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K2.6",
      "moderated": false,
      "released": "2026-04-20",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K2.6 is Moonshot AI's next-generation multimodal model, designed for long-horizon coding, coding-driven UI/UX generation, and multi-agent orchestration. It handles complex end-to-end coding tasks across Python, Rust, and Go, and..."
    },
    "moonshotai/kimi-k2.7-code": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K2.7 Code",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.63,
      "output": 3.5,
      "cacheRead": 0.15,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K2.7-Code",
      "moderated": false,
      "released": "2026-06-12",
      "expires": null,
      "reasoning": true,
      "description": "MoonshotAI: Kimi K2.7 Code is a coding-focused model in Moonshot AI's Kimi K2 family, built to complete end-to-end programming tasks reliably over long contexts. It uses a native multimodal mixture-of-experts..."
    },
    "moonshotai/kimi-k3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.192,
      "output": 15.9,
      "cacheRead": 0.182,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K3",
      "moderated": false,
      "released": "2026-07-16",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3 is a 2.8T parameter open-weight multimodal reasoning model from Moonshot AI. It is suited for complex coding, knowledge work, and long-horizon agentic workflows, and is particularly strong at..."
    },
    "moonshotai/kimi-k3:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3 (batch)",
      "context": 1048576,
      "maxOutput": 16384,
      "input": 2.28,
      "output": 11.4,
      "cacheRead": 0.228,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K3",
      "moderated": false,
      "released": "2026-07-16",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3 is a 2.8T parameter open-weight multimodal reasoning model from Moonshot AI. It is suited for complex coding, knowledge work, and long-horizon agentic workflows, and is particularly strong at..."
    },
    "moonshotai/kimi-k3.1-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3.1 Pro",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.3,
      "output": 8,
      "cacheRead": 0.15,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K3.1-Pro",
      "moderated": false,
      "released": "2026-10-23",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3.1 Pro is Moonshot AI's flagship open-weight multimodal reasoning model and a post-trained successor to Kimi K3, with a 1M-token context window. It is built for long-horizon coding, 3D..."
    },
    "moonshotai/kimi-k3.1-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3.1 Pro (batch)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.372,
      "output": 5.583,
      "cacheRead": 0.1,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K3.1-Pro",
      "moderated": false,
      "released": "2026-10-23",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3.1 Pro is Moonshot AI's flagship open-weight multimodal reasoning model and a post-trained successor to Kimi K3, with a 1M-token context window. It is built for long-horizon coding, 3D..."
    },
    "moonshotai/kimi-k3.1-pro:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3.1 Pro (TEE)",
      "context": 1048576,
      "maxOutput": 65535,
      "input": 2.7,
      "output": 13.5,
      "cacheRead": 0.27,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "moonshotai/Kimi-K3.1-Pro",
      "moderated": false,
      "released": "2026-10-23",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3.1 Pro is Moonshot AI's flagship open-weight multimodal reasoning model and a post-trained successor to Kimi K3, with a 1M-token context window. It is built for long-horizon coding, 3D..."
    },
    "moonshotai/kimi-k3.2-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "MoonshotAI: Kimi K3.2 Flash",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-25",
      "expires": null,
      "reasoning": true,
      "description": "Kimi K3.2 Flash is a fast, cost-efficient multimodal reasoning model from Moonshot AI, and the first Flash tier in the Kimi family. It is suited for high-volume and latency-sensitive work..."
    },
    "morph/morph-v3-fast": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Morph: Morph V3 Fast",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.8,
      "output": 1.2,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-07-07",
      "expires": null,
      "reasoning": false,
      "description": "Morph's fastest apply model for code edits. ~10,500 tokens/sec with 96% accuracy for rapid code transformations. The model requires the prompt to be in the following format: <instruction>{instruction}</instruction> <code>{initial_code}</code> <update>{edit_snippet}</update>..."
    },
    "morph/morph-v3-large": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Morph: Morph V3 Large",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.9,
      "output": 1.9,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-07-07",
      "expires": null,
      "reasoning": false,
      "description": "Morph's high-accuracy apply model for complex code edits. ~4,500 tokens/sec with 98% accuracy for precise code transformations. The model requires the prompt to be in the following format: <instruction>{instruction}</instruction> <code>{initial_code}</code>..."
    },
    "morph/morph-v3-large:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Morph: Morph V3 Large (batch)",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.45,
      "output": 0.95,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-07-07",
      "expires": null,
      "reasoning": false,
      "description": "Morph's high-accuracy apply model for complex code edits. ~4,500 tokens/sec with 98% accuracy for precise code transformations. The model requires the prompt to be in the following format: <instruction>{instruction}</instruction> <code>{initial_code}</code>..."
    },
    "motif-technologies/motif-3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Motif Technologies: Motif 3",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Motif-Technologies/Motif-3",
      "moderated": false,
      "released": "2026-11-02",
      "expires": null,
      "reasoning": true,
      "description": "Motif 3 is a Mixture-of-Experts language model from Motif Technologies, with 314B total and 13.2B active parameters. It is a general-purpose multilingual model for English and Korean, particularly strong at..."
    },
    "nex-agi/nex-ic": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Nex AGI: Nex-IC",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.012,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nex-agi/Nex-IC",
      "moderated": false,
      "released": "2026-12-17",
      "expires": null,
      "reasoning": true,
      "description": "Nex-IC is a multimodal agentic model from Nex-AGI, built on [DeepSeek-V4.1-Flash-1017](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017) for the semiconductor industry. Engineered to drive circuit simulators and EDA tools in long-horizon workflows, it supports analog circuit..."
    },
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3 Nano Omni (free)",
      "context": 256000,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/Nemotron-3-Nano-Omni-30B-A3B-Reasoning-BF16",
      "moderated": false,
      "released": "2026-04-28",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron™ 3 Nano Omni is a 30B-A3B open multimodal model designed to function as a perception and context sub-agent in enterprise agent systems. It accepts text, image, video, and..."
    },
    "nvidia/nemotron-3-super-120b-a12b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3 Super",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.075,
      "output": 0.4,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8",
      "moderated": false,
      "released": "2026-03-11",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3 Super is a 120B-parameter open hybrid MoE model, activating just 12B parameters for maximum compute efficiency and accuracy in complex multi-agent applications. Built on a hybrid Mamba-Transformer..."
    },
    "nvidia/nemotron-3-ultra-550b-a55b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3 Ultra",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.06,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "moderated": false,
      "released": "2026-06-04",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3 Ultra is an open frontier-reasoning and orchestration model from NVIDIA, with 55B active parameters out of 550B total (MoE). Built on a hybrid Transformer-Mamba mixture-of-experts architecture, it..."
    },
    "nvidia/nemotron-3-ultra-550b-a55b:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3 Ultra (free)",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "moderated": false,
      "released": "2026-06-04",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3 Ultra is an open frontier-reasoning and orchestration model from NVIDIA, with 55B active parameters out of 550B total (MoE). Built on a hybrid Transformer-Mamba mixture-of-experts architecture, it..."
    },
    "nvidia/nemotron-3.5-lightning": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3.5 Lightning",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.05,
      "output": 0.16,
      "cacheRead": 0.01,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "moderated": false,
      "released": "2026-08-11",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3.5 Lightning is an open mixture-of-experts model from NVIDIA, with 3B active parameters out of 30B total. It is suited for high-throughput agentic workloads and specialized tasks that..."
    },
    "nvidia/nemotron-3.5-lightning:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3.5 Lightning (free)",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "moderated": false,
      "released": "2026-08-11",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3.5 Lightning is an open mixture-of-experts model from NVIDIA, with 3B active parameters out of 30B total. It is suited for high-throughput agentic workloads and specialized tasks that..."
    },
    "nvidia/nemotron-3.5-super-vl": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3.5 Super VL",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.02,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "moderated": false,
      "released": "2026-10-15",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3.5 Super VL is an open multimodal mixture-of-experts model from NVIDIA, with 12B active parameters out of 120B total. It takes text, images, documents, GUI screenshots, and video..."
    },
    "nvidia/nemotron-3.5-super-vl:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Nemotron 3.5 Super VL (free)",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "moderated": false,
      "released": "2026-10-15",
      "expires": null,
      "reasoning": true,
      "description": "NVIDIA Nemotron 3.5 Super VL is an open multimodal mixture-of-experts model from NVIDIA, with 12B active parameters out of 120B total. It takes text, images, documents, GUI screenshots, and video..."
    },
    "nvidia/switchyard": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "NVIDIA: Switchyard",
      "context": 1000000,
      "maxOutput": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": false,
      "description": "Switchyard is an open-source model routing system that switches between multiple models to optimize the cost of requests. By default it will use OpenRouter market data to select the most..."
    },
    "openai/gpt-4.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4.1",
      "context": 1047576,
      "maxOutput": 32768,
      "input": 2,
      "output": 8,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-04-14",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4.1 is a flagship large language model optimized for advanced instruction following, real-world software engineering, and long-context reasoning. It supports a 1 million token context window and outperforms GPT-4o and..."
    },
    "openai/gpt-4.1-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4.1 Mini",
      "context": 1047576,
      "maxOutput": 32768,
      "input": 0.4,
      "output": 1.6,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-04-14",
      "expires": "2027-01-14",
      "reasoning": false,
      "description": "GPT-4.1 Mini is a mid-sized model delivering performance competitive with GPT-4o at substantially lower latency and cost. It retains a 1 million token context window and scores 45.1% on hard..."
    },
    "openai/gpt-4.1-mini:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4.1 Mini (batch)",
      "context": 1047576,
      "maxOutput": 32768,
      "input": 0.2,
      "output": 0.8,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-04-14",
      "expires": "2027-01-14",
      "reasoning": false,
      "description": "GPT-4.1 Mini is a mid-sized model delivering performance competitive with GPT-4o at substantially lower latency and cost. It retains a 1 million token context window and scores 45.1% on hard..."
    },
    "openai/gpt-4.1-nano": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4.1 Nano",
      "context": 1047576,
      "maxOutput": 942818,
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.03,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-04-14",
      "expires": null,
      "reasoning": false,
      "description": "For tasks that demand low latency, GPT‑4.1 nano is the fastest and cheapest model in the GPT-4.1 series. It delivers exceptional performance at a small size with its 1 million..."
    },
    "openai/gpt-4.1:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4.1 (batch)",
      "context": 1047576,
      "maxOutput": 32768,
      "input": 1,
      "output": 4,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-04-14",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4.1 is a flagship large language model optimized for advanced instruction following, real-world software engineering, and long-context reasoning. It supports a 1 million token context window and outperforms GPT-4o and..."
    },
    "openai/gpt-4o": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o",
      "context": 128000,
      "maxOutput": 16384,
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-05-13",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4o (\"o\" for \"omni\") is OpenAI's latest AI model, supporting both text and image inputs with text outputs. It maintains the intelligence level of [GPT-4 Turbo](/models/openai/gpt-4-turbo) while being twice as..."
    },
    "openai/gpt-4o-2024-05-13": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o (2024-05-13)",
      "context": 128000,
      "maxOutput": 4096,
      "input": 5,
      "output": 15,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2024-05-13",
      "expires": "2027-01-13",
      "reasoning": false,
      "description": "GPT-4o (\"o\" for \"omni\") is OpenAI's latest AI model, supporting both text and image inputs with text outputs. It maintains the intelligence level of [GPT-4 Turbo](/models/openai/gpt-4-turbo) while being twice as..."
    },
    "openai/gpt-4o-2024-08-06": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o (2024-08-06)",
      "context": 128000,
      "maxOutput": 16384,
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-08-06",
      "expires": null,
      "reasoning": false,
      "description": "The 2024-08-06 version of GPT-4o offers improved performance in structured outputs, with the ability to supply a JSON schema in the respone_format. Read more [here](https://openai.com/index/introducing-structured-outputs-in-the-api/). GPT-4o (\"o\" for \"omni\") is..."
    },
    "openai/gpt-4o-2024-11-20": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o (2024-11-20)",
      "context": 128000,
      "maxOutput": 16384,
      "input": 2.5,
      "output": 10,
      "cacheRead": 1.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2024-11-20",
      "expires": null,
      "reasoning": false,
      "description": "The 2024-11-20 version of GPT-4o offers a leveled-up creative writing ability with more natural, engaging, and tailored writing to improve relevance & readability. It’s also better at working with uploaded..."
    },
    "openai/gpt-4o-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o-mini",
      "context": 128000,
      "maxOutput": 16384,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-07-18",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4o mini is OpenAI's newest model after [GPT-4 Omni](/models/openai/gpt-4o), supporting both text and image inputs with text outputs. As their most advanced small model, it is many multiples more affordable..."
    },
    "openai/gpt-4o-mini-2024-07-18": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o-mini (2024-07-18)",
      "context": 128000,
      "maxOutput": 16384,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.075,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-07-18",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4o mini is OpenAI's newest model after [GPT-4 Omni](/models/openai/gpt-4o), supporting both text and image inputs with text outputs. As their most advanced small model, it is many multiples more affordable..."
    },
    "openai/gpt-4o-mini:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o-mini (batch)",
      "context": 128000,
      "maxOutput": 16384,
      "input": 0.075,
      "output": 0.3,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-07-18",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4o mini is OpenAI's newest model after [GPT-4 Omni](/models/openai/gpt-4o), supporting both text and image inputs with text outputs. As their most advanced small model, it is many multiples more affordable..."
    },
    "openai/gpt-4o:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-4o (batch)",
      "context": 128000,
      "maxOutput": 16384,
      "input": 1.25,
      "output": 5,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2023-10-31",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2024-05-13",
      "expires": null,
      "reasoning": false,
      "description": "GPT-4o (\"o\" for \"omni\") is OpenAI's latest AI model, supporting both text and image inputs with text outputs. It maintains the intelligence level of [GPT-4 Turbo](/models/openai/gpt-4-turbo) while being twice as..."
    },
    "openai/gpt-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-09-30",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-08-07",
      "expires": "2027-02-09",
      "reasoning": true,
      "description": "GPT-5 is OpenAI’s most advanced model, offering major improvements in reasoning, code quality, and user experience. It is optimized for complex tasks that require step-by-step reasoning, instruction following, and accuracy..."
    },
    "openai/gpt-5-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5 Mini",
      "context": 400000,
      "maxOutput": 360000,
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.03,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-05-31",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-08-07",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5 Mini is a compact version of GPT-5, designed to handle lighter-weight reasoning tasks. It provides the same instruction-following and safety-tuning benefits as GPT-5, but with reduced latency and cost...."
    },
    "openai/gpt-5-nano": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5 Nano",
      "context": 400000,
      "maxOutput": 360000,
      "input": 0.05,
      "output": 0.4,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2024-05-31",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-08-07",
      "expires": "2027-02-09",
      "reasoning": true,
      "description": "GPT-5-Nano is the smallest and fastest variant in the GPT-5 system, optimized for developer tools, rapid interactions, and ultra-low latency environments. While limited in reasoning depth compared to its larger..."
    },
    "openai/gpt-5.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.1",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-11-13",
      "expires": "2027-04-01",
      "reasoning": true,
      "description": "GPT-5.1 is the latest frontier-grade model in the GPT-5 series, offering stronger general-purpose reasoning, improved instruction adherence, and a more natural conversational style compared to GPT-5. It uses adaptive reasoning..."
    },
    "openai/gpt-5.1-codex": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.1-Codex",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.13,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-11-13",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.1-Codex is a specialized version of GPT-5.1 optimized for software engineering and coding workflows. It is designed for both interactive development sessions and long, independent execution of complex engineering tasks...."
    },
    "openai/gpt-5.1-codex-max": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.1-Codex-Max",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.25,
      "output": 10,
      "cacheRead": 0.125,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-12-04",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.1-Codex-Max is OpenAI’s latest agentic coding model, designed for long-running, high-context software development tasks. It is based on an updated version of the 5.1 reasoning stack and trained on agentic..."
    },
    "openai/gpt-5.1-codex-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.1-Codex-Mini",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.25,
      "output": 2,
      "cacheRead": 0.03,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-11-13",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.1-Codex-Mini is a smaller and faster version of GPT-5.1-Codex"
    },
    "openai/gpt-5.1:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.1 (batch)",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.625,
      "output": 5,
      "cacheRead": 0.0625,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-11-13",
      "expires": "2027-04-01",
      "reasoning": true,
      "description": "GPT-5.1 is the latest frontier-grade model in the GPT-5 series, offering stronger general-purpose reasoning, improved instruction adherence, and a more natural conversational style compared to GPT-5. It uses adaptive reasoning..."
    },
    "openai/gpt-5.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-12-10",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.2 is the latest frontier-grade model in the GPT-5 series, offering stronger agentic and long context perfomance compared to GPT-5.1. It uses adaptive reasoning to allocate computation dynamically, responding quickly..."
    },
    "openai/gpt-5.2-chat": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2 Chat",
      "context": 128000,
      "maxOutput": 32000,
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-12-10",
      "expires": null,
      "reasoning": false,
      "description": "GPT-5.2 Chat (AKA Instant) is the fast, lightweight member of the 5.2 family, optimized for low-latency chat while retaining strong general intelligence. It uses adaptive reasoning to selectively “think” on..."
    },
    "openai/gpt-5.2-codex": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2-Codex",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-01-14",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.2-Codex is an upgraded version of GPT-5.1-Codex optimized for software engineering and coding workflows. It is designed for both interactive development sessions and long, independent execution of complex engineering tasks...."
    },
    "openai/gpt-5.2-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2 Pro",
      "context": 400000,
      "maxOutput": 128000,
      "input": 21,
      "output": 168,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-12-10",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.2 Pro is OpenAI’s most advanced model, offering major improvements in agentic coding and long context performance over GPT-5 Pro. It is optimized for complex tasks that require step-by-step reasoning,..."
    },
    "openai/gpt-5.2-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2 Pro (batch)",
      "context": 400000,
      "maxOutput": 128000,
      "input": 10.5,
      "output": 84,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-12-10",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.2 Pro is OpenAI’s most advanced model, offering major improvements in agentic coding and long context performance over GPT-5 Pro. It is optimized for complex tasks that require step-by-step reasoning,..."
    },
    "openai/gpt-5.2:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.2 (batch)",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.875,
      "output": 7,
      "cacheRead": 0.0875,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2025-12-10",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.2 is the latest frontier-grade model in the GPT-5 series, offering stronger agentic and long context perfomance compared to GPT-5.1. It uses adaptive reasoning to allocate computation dynamically, responding quickly..."
    },
    "openai/gpt-5.3-codex": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.3-Codex",
      "context": 400000,
      "maxOutput": 128000,
      "input": 1.75,
      "output": 14,
      "cacheRead": 0.175,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-02-24",
      "expires": "2027-04-01",
      "reasoning": true,
      "description": "GPT-5.3-Codex is OpenAI’s most advanced agentic coding model, combining the frontier software engineering performance of GPT-5.2-Codex with the broader reasoning and professional knowledge capabilities of GPT-5.2. It achieves state-of-the-art results..."
    },
    "openai/gpt-5.4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-05",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 is OpenAI’s latest frontier model, unifying the Codex and GPT lines into a single system. It features a 1M+ token context window (922K input, 128K output) with support for..."
    },
    "openai/gpt-5.4-image-2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Image 2",
      "context": 272000,
      "maxOutput": 128000,
      "input": 8,
      "output": 15,
      "cacheRead": 2,
      "modality": "text+image+file->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-21",
      "expires": null,
      "reasoning": true,
      "description": "[GPT-5.4](https://openrouter.ai/openai/gpt-5.4) Image 2 combines OpenAI's GPT-5.4 model with state-of-the-art image generation capabilities from GPT Image 2. It enables rich multimodal workflows, allowing users to seamlessly move between reasoning, coding, and..."
    },
    "openai/gpt-5.4-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Mini",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.75,
      "output": 4.5,
      "cacheRead": 0.075,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-08-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 mini brings the core capabilities of GPT-5.4 to a faster, more efficient model optimized for high-throughput workloads. It supports text and image inputs with strong performance across reasoning, coding,..."
    },
    "openai/gpt-5.4-mini:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Mini (batch)",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.375,
      "output": 2.25,
      "cacheRead": 0.0375,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-08-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 mini brings the core capabilities of GPT-5.4 to a faster, more efficient model optimized for high-throughput workloads. It supports text and image inputs with strong performance across reasoning, coding,..."
    },
    "openai/gpt-5.4-nano": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Nano",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.2,
      "output": 1.25,
      "cacheRead": 0.02,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-08-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-17",
      "expires": "2027-04-01",
      "reasoning": true,
      "description": "GPT-5.4 nano is the most lightweight and cost-efficient variant of the GPT-5.4 family, optimized for speed-critical and high-volume tasks. It supports text and image inputs and is designed for low-latency..."
    },
    "openai/gpt-5.4-nano:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Nano (batch)",
      "context": 400000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.625,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-08-31",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-17",
      "expires": "2027-04-01",
      "reasoning": true,
      "description": "GPT-5.4 nano is the most lightweight and cost-efficient variant of the GPT-5.4 family, optimized for speed-critical and high-volume tasks. It supports text and image inputs and is designed for low-latency..."
    },
    "openai/gpt-5.4-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-05",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 Pro is OpenAI's most advanced model, building on GPT-5.4's unified architecture with enhanced reasoning capabilities for complex, high-stakes tasks. It features a 1M+ token context window (922K input, 128K..."
    },
    "openai/gpt-5.4-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 15,
      "output": 90,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-05",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 Pro is OpenAI's most advanced model, building on GPT-5.4's unified architecture with enhanced reasoning capabilities for complex, high-stakes tasks. It features a 1M+ token context window (922K input, 128K..."
    },
    "openai/gpt-5.4:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.4 (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1.25,
      "output": 7.5,
      "cacheRead": 0.125,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-03-05",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.4 is OpenAI’s latest frontier model, unifying the Codex and GPT lines into a single system. It features a 1M+ token context window (922K input, 128K output) with support for..."
    },
    "openai/gpt-5.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.5",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-12-01",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.5 is OpenAI’s frontier model designed for complex professional workloads, building on GPT-5.4 with stronger reasoning, higher reliability, and improved token efficiency on hard tasks. It features a 1M+ token..."
    },
    "openai/gpt-5.5-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.5 Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 30,
      "output": 180,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-12-01",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.5 Pro is OpenAI’s high-capability model optimized for deep reasoning and accuracy on complex, high-stakes workloads. It features a 1M+ token context window (922K input, 128K output) with support for..."
    },
    "openai/gpt-5.5-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.5 Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 15,
      "output": 90,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-12-01",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.5 Pro is OpenAI’s high-capability model optimized for deep reasoning and accuracy on complex, high-stakes workloads. It features a 1M+ token context window (922K input, 128K output) with support for..."
    },
    "openai/gpt-5.5:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.5 (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-12-01",
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-04-24",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.5 is OpenAI’s frontier model designed for complex professional workloads, building on GPT-5.4 with stronger reasoning, higher reliability, and improved token efficiency on hard tasks. It features a 1M+ token..."
    },
    "openai/gpt-5.6-cyber": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Cyber",
      "context": 400000,
      "maxOutput": 128000,
      "input": 12.5,
      "output": 75,
      "cacheRead": 1.25,
      "modality": "text+image->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-29",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Cyber is OpenAI's purpose-trained cybersecurity model for approved defenders conducting authorized vulnerability research, exploit validation, and security testing. It accepts text and image input, produces text, supports reasoning, and..."
    },
    "openai/gpt-5.6-luna": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Luna",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.2,
      "output": 1.2,
      "cacheRead": 0.02,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Luna is a fast, cost-efficient model in OpenAI's GPT-5.6 series. It is suited for high-volume, latency-sensitive tasks such as chat, classification, and lightweight agentic workflows, providing capable reasoning for..."
    },
    "openai/gpt-5.6-luna-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Luna Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.2,
      "output": 1.2,
      "cacheRead": 0.02,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Luna Pro is the same underlying model as [GPT-5.6 Luna](https://openrouter.ai/openai/gpt-5.6-luna), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-luna-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Luna Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.6,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Luna Pro is the same underlying model as [GPT-5.6 Luna](https://openrouter.ai/openai/gpt-5.6-luna), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-luna:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Luna (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.6,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Luna is a fast, cost-efficient model in OpenAI's GPT-5.6 series. It is suited for high-volume, latency-sensitive tasks such as chat, classification, and lightweight agentic workflows, providing capable reasoning for..."
    },
    "openai/gpt-5.6-sol": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Sol",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 5.5,
      "output": 33,
      "cacheRead": 0.55,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Sol is the flagship model in OpenAI's GPT-5.6 series. It is suited for complex reasoning, coding, and agentic workflows, and is particularly strong at command-line and multi-step coding tasks..."
    },
    "openai/gpt-5.6-sol-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Sol Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Sol Pro is the same underlying model as [GPT-5.6 Sol](https://openrouter.ai/openai/gpt-5.6-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-sol-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Sol Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Sol Pro is the same underlying model as [GPT-5.6 Sol](https://openrouter.ai/openai/gpt-5.6-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-sol:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Sol (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2.5,
      "output": 15,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Sol is the flagship model in OpenAI's GPT-5.6 series. It is suited for complex reasoning, coding, and agentic workflows, and is particularly strong at command-line and multi-step coding tasks..."
    },
    "openai/gpt-5.6-terra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Terra",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Terra is a balanced model in OpenAI's GPT-5.6 series, positioned between the flagship Sol tier and the cost-efficient Luna tier. It is suited for everyday coding, reasoning, and agentic..."
    },
    "openai/gpt-5.6-terra-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Terra Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 12,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Terra Pro is the same underlying model as [GPT-5.6 Terra](https://openrouter.ai/openai/gpt-5.6-terra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-terra-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Terra Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 6,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Terra Pro is the same underlying model as [GPT-5.6 Terra](https://openrouter.ai/openai/gpt-5.6-terra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-5.6-terra:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-5.6 Terra (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 6,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-02-16",
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-07-09",
      "expires": null,
      "reasoning": true,
      "description": "GPT-5.6 Terra is a balanced model in OpenAI's GPT-5.6 series, positioned between the flagship Sol tier and the cost-efficient Luna tier. It is suited for everyday coding, reasoning, and agentic..."
    },
    "openai/gpt-6-astra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Astra",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-04",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Astra is OpenAI's flagship model for demanding end-to-end work. It is suited for advanced analysis, software engineering, deep research, scientific work, and document creation, with particular strengths in long-horizon..."
    },
    "openai/gpt-6-astra-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Astra Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 10,
      "output": 50,
      "cacheRead": 1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-04",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Astra Pro is the same underlying model as [GPT-6 Astra](https://openrouter.ai/openai/gpt-6-astra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-astra-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Astra Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-04",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Astra Pro is the same underlying model as [GPT-6 Astra](https://openrouter.ai/openai/gpt-6-astra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-astra:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Astra (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 5,
      "output": 25,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-04",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Astra is OpenAI's flagship model for demanding end-to-end work. It is suited for advanced analysis, software engineering, deep research, scientific work, and document creation, with particular strengths in long-horizon..."
    },
    "openai/gpt-6-luna": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Luna",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Luna is the fast, cost-efficient model in OpenAI's GPT-6 series, positioned below GPT-6 Sol. It is suited for high-volume and latency-sensitive workloads such as chat, classification, and lightweight agentic..."
    },
    "openai/gpt-6-luna-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Luna Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.1,
      "output": 0.5,
      "cacheRead": 0.01,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Luna Pro is the same underlying model as [GPT-6 Luna](https://openrouter.ai/openai/gpt-6-luna), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-luna-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Luna Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.05,
      "output": 0.25,
      "cacheRead": 0.005,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Luna Pro is the same underlying model as [GPT-6 Luna](https://openrouter.ai/openai/gpt-6-luna), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-luna:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Luna (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.05,
      "output": 0.25,
      "cacheRead": 0.005,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Luna is the fast, cost-efficient model in OpenAI's GPT-6 series, positioned below GPT-6 Sol. It is suited for high-volume and latency-sensitive workloads such as chat, classification, and lightweight agentic..."
    },
    "openai/gpt-6-sol": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Sol",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Sol is the cost-efficient high-end model in OpenAI's GPT-6 series, positioned below the flagship GPT-6 Astra and above the fast GPT-6 Luna tier. It is suited for demanding professional..."
    },
    "openai/gpt-6-sol-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Sol Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Sol Pro is the same underlying model as [GPT-6 Sol](https://openrouter.ai/openai/gpt-6-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-sol-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Sol Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Sol Pro is the same underlying model as [GPT-6 Sol](https://openrouter.ai/openai/gpt-6-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6-sol:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6 Sol (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-22",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6 Sol is the cost-efficient high-end model in OpenAI's GPT-6 series, positioned below the flagship GPT-6 Astra and above the fast GPT-6 Luna tier. It is suited for demanding professional..."
    },
    "openai/gpt-6.1-sol": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Sol",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-29",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Sol is an upgrade to GPT-6 Sol from OpenAI, positioned below the flagship GPT-6 Astra in the GPT-6 series. It is suited for agentic coding, computer use, document-heavy professional..."
    },
    "openai/gpt-6.1-sol-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Sol Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-29",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Sol Pro is the same underlying model as [GPT-6.1 Sol](https://openrouter.ai/openai/gpt-6.1-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.1-sol-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Sol Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-29",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Sol Pro is the same underlying model as [GPT-6.1 Sol](https://openrouter.ai/openai/gpt-6.1-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.1-sol:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Sol (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-09-29",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Sol is an upgrade to GPT-6 Sol from OpenAI, positioned below the flagship GPT-6 Astra in the GPT-6 series. It is suited for agentic coding, computer use, document-heavy professional..."
    },
    "openai/gpt-6.1-terra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Terra",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-26",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Terra is the mid-tier model in OpenAI's GPT-6.1 series, priced below GPT-6.1 Sol. It is suited for everyday agentic, coding, and writing work, is particularly strong at understanding screenshots..."
    },
    "openai/gpt-6.1-terra-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Terra Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-26",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Terra Pro is the same underlying model as [GPT-6.1 Terra](https://openrouter.ai/openai/gpt-6.1-terra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.1-terra-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Terra Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.5,
      "output": 2.5,
      "cacheRead": 0.025,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-26",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Terra Pro is the same underlying model as [GPT-6.1 Terra](https://openrouter.ai/openai/gpt-6.1-terra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.1-terra:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.1 Terra (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 0.5,
      "output": 2.5,
      "cacheRead": 0.025,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-10-26",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.1 Terra is the mid-tier model in OpenAI's GPT-6.1 series, priced below GPT-6.1 Sol. It is suited for everyday agentic, coding, and writing work, is particularly strong at understanding screenshots..."
    },
    "openai/gpt-6.2-astra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Astra",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Astra is the flagship model in the GPT-6.2 series from OpenAI, built for the hardest projects. It is suited for real-world engineering, professional work and scientific research, with stronger..."
    },
    "openai/gpt-6.2-astra-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Astra Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Astra Pro is the same underlying model as [GPT-6.2 Astra](https://openrouter.ai/openai/gpt-6.2-astra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.2-astra-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Astra Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Astra Pro is the same underlying model as [GPT-6.2 Astra](https://openrouter.ai/openai/gpt-6.2-astra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.2-astra:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Astra (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Astra is the flagship model in the GPT-6.2 series from OpenAI, built for the hardest projects. It is suited for real-world engineering, professional work and scientific research, with stronger..."
    },
    "openai/gpt-6.2-cyber": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Cyber",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 40,
      "output": 200,
      "cacheRead": 2,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Cyber is a reasoning model from OpenAI for authorized security research. It can help maintainers review code, write patches, and verify that fixes address reported vulnerabilities. Access is limited..."
    },
    "openai/gpt-6.2-sol": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Sol",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Sol is an upgrade to GPT-6.1 Sol from OpenAI, positioned below the flagship GPT-6.2 Astra in the GPT-6.2 series. It is an efficient, versatile model for everyday work, suited..."
    },
    "openai/gpt-6.2-sol-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Sol Pro",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 2,
      "output": 10,
      "cacheRead": 0.1,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Sol Pro is the same underlying model as [GPT-6.2 Sol](https://openrouter.ai/openai/gpt-6.2-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.2-sol-pro:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Sol Pro (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Sol Pro is the same underlying model as [GPT-6.2 Sol](https://openrouter.ai/openai/gpt-6.2-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more..."
    },
    "openai/gpt-6.2-sol:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.2 Sol (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 1,
      "output": 5,
      "cacheRead": 0.05,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-11-17",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.2 Sol is an upgrade to GPT-6.1 Sol from OpenAI, positioned below the flagship GPT-6.2 Astra in the GPT-6.2 series. It is an efficient, versatile model for everyday work, suited..."
    },
    "openai/gpt-6.3-astra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.3 Astra",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 8,
      "output": 40,
      "cacheRead": 0.4,
      "modality": "text+image+file+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-11",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.3 Astra is the flagship model in the GPT-6.3 series from OpenAI, built for the hardest work. It is suited for agentic coding, frontend and physical engineering, and professional work,..."
    },
    "openai/gpt-6.3-astra:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT-6.3 Astra (batch)",
      "context": 1050000,
      "maxOutput": 128000,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "modality": "text+image+file+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-12-11",
      "expires": null,
      "reasoning": true,
      "description": "GPT-6.3 Astra is the flagship model in the GPT-6.3 series from OpenAI, built for the hardest work. It is suited for agentic coding, frontend and physical engineering, and professional work,..."
    },
    "openai/gpt-audio": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Audio",
      "context": 128000,
      "maxOutput": 16384,
      "input": 2.5,
      "output": 10,
      "cacheRead": null,
      "modality": "text+audio->text+audio",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-01-19",
      "expires": "2027-01-20",
      "reasoning": false,
      "description": "The gpt-audio model is OpenAI's first generally available audio model. The new snapshot features an upgraded decoder for more natural sounding voices and maintains better voice consistency. Audio is priced..."
    },
    "openai/gpt-audio-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Audio Mini",
      "context": 128000,
      "maxOutput": 16384,
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "modality": "text+audio->text+audio",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-01-19",
      "expires": "2027-01-20",
      "reasoning": false,
      "description": "A cost-efficient version of GPT Audio. The new snapshot features an upgraded decoder for more natural sounding voices and maintains better voice consistency. Input is priced at $0.60 per million..."
    },
    "openai/gpt-chat-latest": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: GPT Chat Latest",
      "context": 400000,
      "maxOutput": 128000,
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": true,
      "released": "2026-05-05",
      "expires": null,
      "reasoning": false,
      "description": "GPT Chat Latest points to OpenAI's stable API alias `chat-latest` that always resolves to the latest Instant chat model used in ChatGPT. As OpenAI rolls out new Instant model updates..."
    },
    "openai/gpt-oss-120b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-120b",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.09,
      "output": 0.36,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "openai/gpt-oss-120b",
      "moderated": false,
      "released": "2025-08-05",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-120b is an open-weight, 117B-parameter Mixture-of-Experts (MoE) language model from OpenAI designed for high-reasoning, agentic, and general-purpose production use cases. It activates 5.1B parameters per forward pass and is optimized..."
    },
    "openai/gpt-oss-120b:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-120b (batch)",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.0296,
      "output": 0.136,
      "cacheRead": 0.0148,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "openai/gpt-oss-120b",
      "moderated": false,
      "released": "2025-08-05",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-120b is an open-weight, 117B-parameter Mixture-of-Experts (MoE) language model from OpenAI designed for high-reasoning, agentic, and general-purpose production use cases. It activates 5.1B parameters per forward pass and is optimized..."
    },
    "openai/gpt-oss-120b:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-120b (TEE)",
      "context": 131072,
      "maxOutput": 65536,
      "input": 0.12,
      "output": 0.5,
      "cacheRead": 0.042,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "openai/gpt-oss-120b",
      "moderated": false,
      "released": "2025-08-05",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-120b is an open-weight, 117B-parameter Mixture-of-Experts (MoE) language model from OpenAI designed for high-reasoning, agentic, and general-purpose production use cases. It activates 5.1B parameters per forward pass and is optimized..."
    },
    "openai/gpt-oss-20b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-20b",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.03,
      "output": 0.13,
      "cacheRead": 0.03,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "openai/gpt-oss-20b",
      "moderated": false,
      "released": "2025-08-05",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-20b is an open-weight 21B parameter model released by OpenAI under the Apache 2.0 license. It uses a Mixture-of-Experts (MoE) architecture with 3.6B active parameters per forward pass, optimized for..."
    },
    "openai/gpt-oss-20b:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-20b (batch)",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.024,
      "output": 0.112,
      "cacheRead": 0.012,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "openai/gpt-oss-20b",
      "moderated": false,
      "released": "2025-08-05",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-20b is an open-weight 21B parameter model released by OpenAI under the Apache 2.0 license. It uses a Mixture-of-Experts (MoE) architecture with 3.6B active parameters per forward pass, optimized for..."
    },
    "openai/gpt-oss-safeguard-20b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenAI: gpt-oss-safeguard-20b",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.07,
      "output": 0.2,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "openai/gpt-oss-safeguard-20b",
      "moderated": true,
      "released": "2025-10-29",
      "expires": null,
      "reasoning": true,
      "description": "gpt-oss-safeguard-20b is a safety reasoning model from OpenAI built upon gpt-oss-20b. This open-weight, 21B-parameter Mixture-of-Experts (MoE) model offers lower latency for safety tasks like content classification, LLM filtering, and trust..."
    },
    "openrouter/auto": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Auto Router",
      "context": 2000000,
      "maxOutput": 65536,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-05",
      "expires": null,
      "reasoning": false,
      "description": "Auto is OpenRouter’s flagship model router, built for general-purpose usage. Each request bills at the routed model's rate (API pricing shows -1). It adapts to each request, choosing cost-optimal models..."
    },
    "openrouter/auto-beta": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Auto Router (Beta)",
      "context": 2000000,
      "maxOutput": 65536,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-17",
      "expires": null,
      "reasoning": false,
      "description": "The experimental version of our Auto Router where we test new improvements. Each request bills at the routed model's rate (API pricing shows -1). Use it to get the latest..."
    },
    "openrouter/auto-code": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Auto Code",
      "context": 2000000,
      "maxOutput": 65536,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text+image",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-05",
      "expires": null,
      "reasoning": false,
      "description": "Auto Code is OpenRouter’s router built specifically for coding agents and harnesses. Each request bills at the routed model's rate (API pricing shows -1). It uses the same routing engine..."
    },
    "openrouter/bodybuilder": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Body Builder (beta)",
      "context": 128000,
      "maxOutput": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-12-05",
      "expires": null,
      "reasoning": false,
      "description": "Transform your natural language requests into structured OpenRouter API request objects. Describe what you want to accomplish with AI models, and Body Builder will construct the appropriate API calls. Example:..."
    },
    "openrouter/free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Free Models Router",
      "context": 200000,
      "maxOutput": null,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-02-01",
      "expires": null,
      "reasoning": false,
      "description": "The simplest way to get free inference. openrouter/free is a router that selects free models at random from the models available on OpenRouter. The router smartly filters for models that..."
    },
    "openrouter/fusion": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "OpenRouter: Fusion",
      "context": 1000000,
      "maxOutput": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-13",
      "expires": null,
      "reasoning": false,
      "description": "Fusion turns your prompt into a small multi-model deliberation. Each request bills at the rates of the models it calls (API pricing shows -1). A panel of expert models (see..."
    },
    "openrouter/pareto-code": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Pareto Code Router",
      "context": 2000000,
      "maxOutput": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-04-21",
      "expires": null,
      "reasoning": false,
      "description": "The Pareto Router maintains a tiered shortlist of strong coding models, ranked by [Artificial Analysis](https://artificialanalysis.ai/) coding percentiles. Each request bills at the routed model's rate (API pricing shows -1). Set..."
    },
    "particle-ai/particle-1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Particle AI: Particle-1",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.07,
      "output": 0.5,
      "cacheRead": 0.03,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-28",
      "expires": null,
      "reasoning": true,
      "description": "Particle-1 is a token-efficient agentic coding model from Particle AI, post-trained on DeepSeek V4.1 Flash. It is suited for software engineering work such as terminal workflows, codebase changes, and data..."
    },
    "particle-ai/particle-1:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Particle AI: Particle-1 (free)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-28",
      "expires": null,
      "reasoning": true,
      "description": "Particle-1 is a token-efficient agentic coding model from Particle AI, post-trained on DeepSeek V4.1 Flash. It is suited for software engineering work such as terminal workflows, codebase changes, and data..."
    },
    "perceptron/perceptron-mk1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perceptron: Perceptron Mk1",
      "context": 32768,
      "maxOutput": 8192,
      "input": 0.15,
      "output": 1.5,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-12",
      "expires": null,
      "reasoning": true,
      "description": "Perceptron Mk1 (Mark One) is Perceptron's highest-quality vision-language model for video and embodied reasoning.** It accepts image and video inputs paired with natural language queries, and produces detailed visual understanding..."
    },
    "perceptron/perceptron-mk1.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perceptron: Perceptron Mk1.5",
      "context": 36864,
      "maxOutput": 8192,
      "input": 0.15,
      "output": 1.5,
      "cacheRead": null,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-25",
      "expires": null,
      "reasoning": true,
      "description": "Perceptron Mk1.5 is Perceptron's embodied reasoning model for physical agents. It accepts text, image, video, and audio input, and answers with text plus optional structured annotations: points, boxes, polygons, tracks,..."
    },
    "perplexity/sonar": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perplexity: Sonar",
      "context": 127072,
      "maxOutput": 114364,
      "input": 1,
      "output": 1,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-01-27",
      "expires": null,
      "reasoning": false,
      "description": "Sonar is lightweight, affordable, fast, and simple to use — now featuring citations and the ability to customize sources. It is designed for companies seeking to integrate lightweight question-and-answer features..."
    },
    "perplexity/sonar-deep-research": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perplexity: Sonar Deep Research",
      "context": 128000,
      "maxOutput": 115200,
      "input": 2,
      "output": 8,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-03-07",
      "expires": null,
      "reasoning": true,
      "description": "Sonar Deep Research is a research-focused model designed for multi-step retrieval, synthesis, and reasoning across complex topics. It autonomously searches, reads, and evaluates sources, refining its approach as it gathers..."
    },
    "perplexity/sonar-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perplexity: Sonar Pro",
      "context": 200000,
      "maxOutput": 8000,
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-03-07",
      "expires": null,
      "reasoning": false,
      "description": "Note: Sonar Pro pricing includes Perplexity search pricing. See [details here](https://docs.perplexity.ai/guides/pricing#detailed-pricing-breakdown-for-sonar-reasoning-pro-and-sonar-pro) For enterprises seeking more advanced capabilities, the Sonar Pro API can handle in-depth, multi-step queries with added extensibility, like..."
    },
    "perplexity/sonar-pro-search": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perplexity: Sonar Pro Search",
      "context": 200000,
      "maxOutput": 8000,
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-10-30",
      "expires": null,
      "reasoning": true,
      "description": "Exclusively available on the OpenRouter API, Sonar Pro's new Pro Search mode is Perplexity's most advanced agentic search system. It is designed for deeper reasoning and analysis. Pricing is based..."
    },
    "perplexity/sonar-reasoning-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Perplexity: Sonar Reasoning Pro",
      "context": 128000,
      "maxOutput": 115200,
      "input": 2,
      "output": 8,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-03-07",
      "expires": null,
      "reasoning": true,
      "description": "Note: Sonar Pro pricing includes Perplexity search pricing. See [details here](https://docs.perplexity.ai/guides/pricing#detailed-pricing-breakdown-for-sonar-reasoning-pro-and-sonar-pro) Sonar Reasoning Pro is a premier reasoning model powered by DeepSeek R1 with Chain of Thought (CoT). Designed for..."
    },
    "prime-intellect/intellect-4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Prime Intellect: INTELLECT-4",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.1,
      "output": 0.4,
      "cacheRead": 0.01,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "PrimeIntellect/INTELLECT-4",
      "moderated": false,
      "released": "2026-12-19",
      "expires": null,
      "reasoning": true,
      "description": "INTELLECT-4 is a 284B-parameter Mixture-of-Experts model (13B active) from Prime Intellect, post-trained from DeepSeek-V4-Flash-Base for long-running agentic work. It is trained as a recursive language model: it acts by writing..."
    },
    "prime-intellect/intellect-4:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Prime Intellect: INTELLECT-4 (free)",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "PrimeIntellect/INTELLECT-4",
      "moderated": false,
      "released": "2026-12-19",
      "expires": null,
      "reasoning": true,
      "description": "INTELLECT-4 is a 284B-parameter Mixture-of-Experts model (13B active) from Prime Intellect, post-trained from DeepSeek-V4-Flash-Base for long-running agentic work. It is trained as a recursive language model: it acts by writing..."
    },
    "prism-ml/ternary-bonsai-2-27b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "PrismML: Ternary Bonsai 2 27B",
      "context": 262144,
      "maxOutput": 32768,
      "input": 0.075,
      "output": 0.5,
      "cacheRead": 0.0375,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "prism-ml/Ternary-Bonsai-2-27B-gguf",
      "moderated": false,
      "released": "2026-09-18",
      "expires": null,
      "reasoning": true,
      "description": "Bonsai 2 27B is a 27B-parameter reasoning model from PrismML derived from Qwen3.8-27B. It supports coding, mathematics, tool calling, and image understanding with a 262K-token context window. Ternary compression shrinks..."
    },
    "prism-ml/ternary-bonsai-2-9b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "PrismML: Ternary Bonsai 2 9B",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.08,
      "output": 0.13,
      "cacheRead": 0.04,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "prism-ml/Ternary-Bonsai-2-9B-gguf",
      "moderated": false,
      "released": "2026-10-16",
      "expires": null,
      "reasoning": true,
      "description": "Ternary Bonsai 2 9B is PrismML’s compact, open-weight language model for conversational AI, reasoning, and tool use. Built on Qwen3.5, it uses ternary weights packed into 2 bits for efficient..."
    },
    "qwen/qwen-2.5-72b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen2.5 72B Instruct",
      "context": 32768,
      "maxOutput": 16384,
      "input": 0.36,
      "output": 0.4,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "Qwen/Qwen2.5-72B-Instruct",
      "moderated": false,
      "released": "2024-09-19",
      "expires": null,
      "reasoning": false,
      "description": "Qwen2.5 72B is the latest series of Qwen large language models. Qwen2.5 brings the following improvements upon Qwen2: - Significantly more knowledge and has greatly improved capabilities in coding and..."
    },
    "qwen/qwen-2.5-coder-32b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen2.5 Coder 32B Instruct",
      "context": 32768,
      "maxOutput": 29491,
      "input": 0.66,
      "output": 1,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "Qwen/Qwen2.5-Coder-32B-Instruct",
      "moderated": false,
      "released": "2024-11-11",
      "expires": null,
      "reasoning": false,
      "description": "Qwen2.5-Coder is the latest series of Code-Specific Qwen large language models (formerly known as CodeQwen). Qwen2.5-Coder brings the following improvements upon CodeQwen1.5: - Significantly improvements in **code generation**, **code reasoning**..."
    },
    "qwen/qwen-plus": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen-Plus",
      "context": 1000000,
      "maxOutput": 32768,
      "input": 0.26,
      "output": 0.78,
      "cacheRead": 0.052,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-02-01",
      "expires": null,
      "reasoning": false,
      "description": "Qwen-Plus, based on the Qwen2.5 foundation model, is a 131K context model with a balanced performance, speed, and cost combination."
    },
    "qwen/qwen2.5-vl-72b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen2.5 VL 72B Instruct",
      "context": 128000,
      "maxOutput": 115200,
      "input": 0.8,
      "output": 1,
      "cacheRead": 0.4,
      "modality": "text+image->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "Qwen/Qwen2.5-VL-72B-Instruct",
      "moderated": false,
      "released": "2025-02-01",
      "expires": null,
      "reasoning": false,
      "description": "Qwen2.5-VL is proficient in recognizing common objects such as flowers, birds, fish, and insects. It is also highly capable of analyzing texts, charts, icons, graphics, and layouts within images."
    },
    "qwen/qwen3-14b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 14B",
      "context": 40960,
      "maxOutput": 16384,
      "input": 0.12,
      "output": 0.24,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-14B",
      "moderated": false,
      "released": "2025-04-28",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3-14B is a dense 14.8B parameter causal language model from the Qwen3 series, designed for both complex reasoning and efficient dialogue. It supports seamless switching between a \"thinking\" mode for..."
    },
    "qwen/qwen3-235b-a22b-2507": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 235B A22B Instruct 2507",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.09,
      "output": 0.55,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "moderated": false,
      "released": "2025-07-21",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-235B-A22B-Instruct-2507 is a multilingual, instruction-tuned mixture-of-experts language model based on the Qwen3-235B architecture, with 22B active parameters per forward pass. It is optimized for general-purpose text generation, including instruction following,..."
    },
    "qwen/qwen3-30b-a3b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 30B A3B",
      "context": 40960,
      "maxOutput": 16384,
      "input": 0.12,
      "output": 0.5,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-30B-A3B",
      "moderated": false,
      "released": "2025-04-28",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3, the latest generation in the Qwen large language model series, features both dense and mixture-of-experts (MoE) architectures to excel in reasoning, multilingual support, and advanced agent tasks. Its unique..."
    },
    "qwen/qwen3-30b-a3b-instruct-2507": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 30B A3B Instruct 2507",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.1,
      "output": 0.32,
      "cacheRead": 0.05,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "Qwen/Qwen3-30B-A3B-Instruct-2507",
      "moderated": false,
      "released": "2025-07-29",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-30B-A3B-Instruct-2507 is a 30.5B-parameter mixture-of-experts language model from Qwen, with 3.3B active parameters per inference. It operates in non-thinking mode and is designed for high-quality instruction following, multilingual understanding, and..."
    },
    "qwen/qwen3-30b-a3b-instruct-2507:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 30B A3B Instruct 2507 (TEE)",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.1,
      "output": 0.32,
      "cacheRead": 0.05,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "Qwen/Qwen3-30B-A3B-Instruct-2507",
      "moderated": false,
      "released": "2025-07-29",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-30B-A3B-Instruct-2507 is a 30.5B-parameter mixture-of-experts language model from Qwen, with 3.3B active parameters per inference. It operates in non-thinking mode and is designed for high-quality instruction following, multilingual understanding, and..."
    },
    "qwen/qwen3-32b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 32B",
      "context": 131072,
      "maxOutput": 16384,
      "input": 0.08,
      "output": 0.28,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-32B",
      "moderated": false,
      "released": "2025-04-28",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3-32B is a dense 32.8B parameter causal language model from the Qwen3 series, optimized for both complex reasoning and efficient dialogue. It supports seamless switching between a \"thinking\" mode for..."
    },
    "qwen/qwen3-coder": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Coder 480B A35B",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.1,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "Qwen/Qwen3-Coder-480B-A35B-Instruct",
      "moderated": false,
      "released": "2025-07-23",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-Coder-480B-A35B-Instruct is a Mixture-of-Experts (MoE) code generation model developed by the Qwen team. It is optimized for agentic coding tasks such as function calling, tool use, and long-context reasoning over..."
    },
    "qwen/qwen3-coder-30b-a3b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Coder 30B A3B Instruct",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "Qwen/Qwen3-Coder-30B-A3B-Instruct",
      "moderated": true,
      "released": "2025-07-31",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-Coder-30B-A3B-Instruct is a 30.5B parameter Mixture-of-Experts (MoE) model with 128 experts (8 active per forward pass), designed for advanced code generation, repository-scale understanding, and agentic tool use. Built on the..."
    },
    "qwen/qwen3-coder-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Coder Flash",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.195,
      "output": 0.975,
      "cacheRead": 0.039,
      "modality": "text->text",
      "knowledgeCutoff": "2025-06-30",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-09-17",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3 Coder Flash is Alibaba's fast and cost efficient version of their proprietary Qwen3 Coder Plus. It is a powerful coding agent model specializing in autonomous programming via tool calling..."
    },
    "qwen/qwen3-coder-next": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Coder Next",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.12,
      "output": 0.8,
      "cacheRead": 0.07,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3-Coder-Next",
      "moderated": false,
      "released": "2026-02-04",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-Coder-Next is an open-weight causal language model optimized for coding agents and local development workflows. It uses a sparse MoE design with 80B total parameters and only 3B activated per..."
    },
    "qwen/qwen3-coder-next:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Coder Next (TEE)",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.11,
      "output": 0.8,
      "cacheRead": 0.0495,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3-Coder-Next",
      "moderated": false,
      "released": "2026-02-04",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-Coder-Next is an open-weight causal language model optimized for coding agents and local development workflows. It uses a sparse MoE design with 80B total parameters and only 3B activated per..."
    },
    "qwen/qwen3-next-80b-a3b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 Next 80B A3B Instruct",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.09,
      "output": 1.1,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-09-30",
      "huggingFaceId": "Qwen/Qwen3-Next-80B-A3B-Instruct",
      "moderated": false,
      "released": "2025-09-11",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-Next-80B-A3B-Instruct is an instruction-tuned chat model in the Qwen3-Next series optimized for fast, stable responses without “thinking” traces. It targets complex tasks across reasoning, code generation, knowledge QA, and multilingual..."
    },
    "qwen/qwen3-vl-235b-a22b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 VL 235B A22B Instruct",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.21,
      "output": 1.9,
      "cacheRead": 0.1,
      "modality": "text+image->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-VL-235B-A22B-Instruct",
      "moderated": false,
      "released": "2025-09-23",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-VL-235B-A22B Instruct is an open-weight multimodal model that unifies strong text generation with visual understanding across images and video. The Instruct model targets general vision-language use (VQA, document parsing, chart/table..."
    },
    "qwen/qwen3-vl-30b-a3b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 VL 30B A3B Instruct",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-VL-30B-A3B-Instruct",
      "moderated": false,
      "released": "2025-10-06",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-VL-30B-A3B-Instruct is a multimodal model that unifies strong text generation with visual understanding for images and videos. Its Instruct variant optimizes instruction-following for general multimodal tasks. It excels in perception..."
    },
    "qwen/qwen3-vl-30b-a3b-instruct:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 VL 30B A3B Instruct (TEE)",
      "context": 262144,
      "maxOutput": 16384,
      "input": 0.17,
      "output": 0.65,
      "cacheRead": 0.085,
      "modality": "text+image->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "Qwen/Qwen3-VL-30B-A3B-Instruct",
      "moderated": false,
      "released": "2025-10-06",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-VL-30B-A3B-Instruct is a multimodal model that unifies strong text generation with visual understanding for images and videos. Its Instruct variant optimizes instruction-following for general multimodal tasks. It excels in perception..."
    },
    "qwen/qwen3-vl-8b-instruct": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3 VL 8B Instruct",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.25,
      "output": 0.75,
      "cacheRead": 0.12,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3-VL-8B-Instruct",
      "moderated": false,
      "released": "2025-10-14",
      "expires": null,
      "reasoning": false,
      "description": "Qwen3-VL-8B-Instruct is a multimodal vision-language model from the Qwen3-VL series, built for high-fidelity understanding and reasoning across text, images, and video. It features improved multimodal fusion with Interleaved-MRoPE for long-horizon..."
    },
    "qwen/qwen3.5-122b-a10b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-122B-A10B",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.26,
      "output": 2.08,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-122B-A10B",
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 122B-A10B native vision-language model is built on a hybrid architecture that integrates a linear attention mechanism with a sparse mixture-of-experts model, achieving higher inference efficiency. In terms of..."
    },
    "qwen/qwen3.5-27b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-27B",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.195,
      "output": 1.56,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-27B",
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 27B native vision-language Dense model incorporates a linear attention mechanism, delivering fast response times while balancing inference speed and performance. Its overall capabilities are comparable to those of..."
    },
    "qwen/qwen3.5-27b:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-27B (TEE)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.225,
      "output": 1.88,
      "cacheRead": 0.05625,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-27B",
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 27B native vision-language Dense model incorporates a linear attention mechanism, delivering fast response times while balancing inference speed and performance. Its overall capabilities are comparable to those of..."
    },
    "qwen/qwen3.5-35b-a3b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-35B-A3B",
      "context": 262144,
      "maxOutput": 81920,
      "input": 0.14,
      "output": 1,
      "cacheRead": 0.05,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-35B-A3B",
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 Series 35B-A3B is a native vision-language model designed with a hybrid architecture that integrates linear attention mechanisms and a sparse mixture-of-experts model, achieving higher inference efficiency. Its overall..."
    },
    "qwen/qwen3.5-397b-a17b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5 397B A17B",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.5,
      "output": 3.6,
      "cacheRead": 0.3,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-397B-A17B",
      "moderated": false,
      "released": "2026-02-16",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 series 397B-A17B native vision-language model is built on a hybrid architecture that integrates a linear attention mechanism with a sparse mixture-of-experts model, achieving higher inference efficiency. It delivers..."
    },
    "qwen/qwen3.5-9b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-9B",
      "context": 262144,
      "maxOutput": 40960,
      "input": 0.085,
      "output": 0.125,
      "cacheRead": 0.0765,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.5-9B",
      "moderated": false,
      "released": "2026-03-10",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.5-9B is a multimodal foundation model from the Qwen3.5 family, designed to deliver strong reasoning, coding, and visual understanding in an efficient 9B-parameter architecture. It uses a unified vision-language design..."
    },
    "qwen/qwen3.5-flash-02-23": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5-Flash",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.065,
      "output": 0.26,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-02-25",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 native vision-language Flash models are built on a hybrid architecture that integrates a linear attention mechanism with a sparse mixture-of-experts model, achieving higher inference efficiency. Compared to the..."
    },
    "qwen/qwen3.5-plus-02-15": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5 Plus 2026-02-15",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.26,
      "output": 1.56,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-02-16",
      "expires": null,
      "reasoning": true,
      "description": "The Qwen3.5 native vision-language series Plus models are built on a hybrid architecture that integrates linear attention mechanisms with sparse mixture-of-experts models, achieving higher inference efficiency. In a variety of..."
    },
    "qwen/qwen3.5-plus-20260420": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.5 Plus 2026-04-20",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.3,
      "output": 1.8,
      "cacheRead": 0.03,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.5 Plus (April 2026) is a large-scale multimodal language model from Alibaba. It accepts text, image, and video input and produces text output, with a 1M token context window. This..."
    },
    "qwen/qwen3.6-27b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.6 27B",
      "context": 262144,
      "maxOutput": 81920,
      "input": 0.32,
      "output": 3.2,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.6-27B",
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.6 27B is a dense 27-billion-parameter language model from the Qwen Team at Alibaba, released in April 2026. It features hybrid multimodal capabilities — accepting text, image, and video inputs..."
    },
    "qwen/qwen3.6-27b:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.6 27B (TEE)",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.31,
      "output": 3.04,
      "cacheRead": 0.1178,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.6-27B",
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.6 27B is a dense 27-billion-parameter language model from the Qwen Team at Alibaba, released in April 2026. It features hybrid multimodal capabilities — accepting text, image, and video inputs..."
    },
    "qwen/qwen3.6-35b-a3b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.6 35B A3B",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.12,
      "output": 0.9,
      "cacheRead": 0.108,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.6-35B-A3B",
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.6-35B-A3B is an open-weight multimodal model from Alibaba Cloud with 35 billion total parameters and 3 billion active parameters per token. It uses a hybrid sparse mixture-of-experts architecture combining Gated..."
    },
    "qwen/qwen3.6-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.6 Flash",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.1875,
      "output": 1.125,
      "cacheRead": 0.01875,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.6 Flash is a fast, efficient language model from Alibaba's Qwen 3.6 series. It supports text, image, and video input with a 1M token context window. Tiered pricing kicks in..."
    },
    "qwen/qwen3.6-plus": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.6 Plus",
      "context": 1000000,
      "maxOutput": 65536,
      "input": 0.325,
      "output": 1.95,
      "cacheRead": 0.0325,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-04-02",
      "expires": null,
      "reasoning": true,
      "description": "Qwen 3.6 Plus builds on a hybrid architecture that combines efficient linear attention with sparse mixture-of-experts routing, enabling strong scalability and high-performance inference. Compared to the 3.5 series, it delivers..."
    },
    "qwen/qwen3.7-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.7 Flash",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 0.03,
      "output": 0.13,
      "cacheRead": 0.006,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-27",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.7 Flash is a vision-language reasoning model from Alibaba. It is suited for multimodal agents, visual coding, search, and computer interaction, with strengths in object recognition, spatial understanding, and real-world..."
    },
    "qwen/qwen3.7-max": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.7 Max",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 1.475,
      "output": 4.425,
      "cacheRead": 0.295,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-05-21",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.7-Max is the flagship model in Alibaba's Qwen3.7 series. It supports text input and output and is designed for agent-centric workloads, with particular strengths in coding, office and productivity tasks,..."
    },
    "qwen/qwen3.7-plus": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.7 Plus",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 0.32,
      "output": 1.28,
      "cacheRead": 0.064,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-03",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.7-Plus is a cost-effective model in Alibaba's Qwen3.7 series. It supports text and image input with text output, building on the series' text capabilities with a comprehensive upgrade to its..."
    },
    "qwen/qwen3.7-plus:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.7 Plus (batch)",
      "context": 262144,
      "maxOutput": 131072,
      "input": 0.23,
      "output": 0.92,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-03",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.7-Plus is a cost-effective model in Alibaba's Qwen3.7 series. It supports text and image input with text output, building on the series' text capabilities with a comprehensive upgrade to its..."
    },
    "qwen/qwen3.8-2.4t-a95b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 2.4T A95B",
      "context": 1000000,
      "maxOutput": 900000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.8-2.4T-A95B",
      "moderated": false,
      "released": "2026-08-12",
      "expires": "2027-01-19",
      "reasoning": true,
      "description": "Qwen3.8 2.4T A95B is an open-weight sparse mixture-of-experts model from Qwen and the open-weight variant of [Qwen3.8 Max](/qwen/qwen3.8-max), with 95 billion active parameters out of 2.4 trillion total. It is..."
    },
    "qwen/qwen3.8-27b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 27B",
      "context": 1024000,
      "maxOutput": 235929,
      "input": 0.06,
      "output": 1.96,
      "cacheRead": 0.059,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.8-27B",
      "moderated": false,
      "released": "2026-08-14",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 27B is an open-weight dense vision-language model from Qwen. It is suited for coding, professional workflows, research, multimodal interaction, and long-running agent tasks, with flexible thinking that can be..."
    },
    "qwen/qwen3.8-27b:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 27B (batch)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.12,
      "output": 1.5,
      "cacheRead": 0.03,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.8-27B",
      "moderated": false,
      "released": "2026-08-14",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 27B is an open-weight dense vision-language model from Qwen. It is suited for coding, professional workflows, research, multimodal interaction, and long-running agent tasks, with flexible thinking that can be..."
    },
    "qwen/qwen3.8-27b:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 27B (TEE)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.04,
      "output": 1.25,
      "cacheRead": 0.01632,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen3.8-27B",
      "moderated": true,
      "released": "2026-08-14",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 27B is an open-weight dense vision-language model from Qwen. It is suited for coding, professional workflows, research, multimodal interaction, and long-running agent tasks, with flexible thinking that can be..."
    },
    "qwen/qwen3.8-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 Flash",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.016,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-26",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 Flash is a multimodal reasoning model from Alibaba. It is suited for coding assistance, agentic workflows, visual understanding, document and codebase analysis, desktop interaction, chart analysis, and long-video analysis."
    },
    "qwen/qwen3.8-max-0902": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 Max (0902)",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-03",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 Max 0902 is an updated snapshot of Qwen3.8 Max from Alibaba's Qwen team. It is a 2.4-trillion-parameter mixture-of-experts model that accepts text, image, and video input and returns text,..."
    },
    "qwen/qwen3.8-max-0902:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 Max (0902) (batch)",
      "context": 262144,
      "maxOutput": 131072,
      "input": 1.15,
      "output": 3.45,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-03",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 Max 0902 is an updated snapshot of Qwen3.8 Max from Alibaba's Qwen team. It is a 2.4-trillion-parameter mixture-of-experts model that accepts text, image, and video input and returns text,..."
    },
    "qwen/qwen3.8-max-prime": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 Max Prime",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 4,
      "output": 12,
      "cacheRead": 0.5,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-23",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 Max Prime is a higher-throughput variant of Qwen3.8 Max from Alibaba's Qwen team, served as a separate SKU at a higher price point. It accepts text, image, and video..."
    },
    "qwen/qwen3.8-omni-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen3.8 Omni Flash",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.016,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "Qwen3.8 Omni Flash is an omni-modal reasoning model from Alibaba, the first Qwen model built around agentic capabilities with native audio-video understanding. It is suited for audio-video analysis and summarization,..."
    },
    "qwen/qwen4-35b-a3b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen4 35B A3B",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.02,
      "output": 0.15,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen4-35B-A3B",
      "moderated": false,
      "released": "2026-12-04",
      "expires": null,
      "reasoning": true,
      "description": "Qwen4-35B-A3B is an open-weight multimodal model from Alibaba's Qwen team, built on the same architecture as Qwen4 Max. It is suited for coding, tool-driven agents, and long-running knowledge work, and..."
    },
    "qwen/qwen4-35b-a3b:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen4 35B A3B (batch)",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.03,
      "output": 0.18,
      "cacheRead": 0.002,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen4-35B-A3B",
      "moderated": false,
      "released": "2026-12-04",
      "expires": null,
      "reasoning": true,
      "description": "Qwen4-35B-A3B is an open-weight multimodal model from Alibaba's Qwen team, built on the same architecture as Qwen4 Max. It is suited for coding, tool-driven agents, and long-running knowledge work, and..."
    },
    "qwen/qwen4-35b-a3b:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen4 35B A3B (TEE)",
      "context": 1048576,
      "maxOutput": 235929,
      "input": 0.029,
      "output": 0.175,
      "cacheRead": 0.00145,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "Qwen/Qwen4-35B-A3B",
      "moderated": true,
      "released": "2026-12-04",
      "expires": null,
      "reasoning": true,
      "description": "Qwen4-35B-A3B is an open-weight multimodal model from Alibaba's Qwen team, built on the same architecture as Qwen4 Max. It is suited for coding, tool-driven agents, and long-running knowledge work, and..."
    },
    "qwen/qwen4-max": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Qwen: Qwen4 Max",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 1.425,
      "output": 4.275,
      "cacheRead": 0.07125,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-16",
      "expires": null,
      "reasoning": true,
      "description": "Qwen4 Max is the flagship model in Alibaba's Qwen4 series. It accepts text, image, and video input and returns text, with a 1M-token context window and reasoning enabled by default...."
    },
    "radixark/daisyrose-27b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "RadixArk: DaisyRose 27B",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0.2,
      "output": 2.5,
      "cacheRead": 0.05,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "RadixArk/DaisyRose-27B",
      "moderated": false,
      "released": "2026-11-21",
      "expires": null,
      "reasoning": true,
      "description": "DaisyRose 27B is an open-weight multimodal reasoning model from RadixArk, trained from [Qwen3.8 27B](https://openrouter.ai/qwen/qwen3.8-27b) using reinforcement learning only on long-horizon agent tasks, with no supervised fine-tuning or distillation. It is..."
    },
    "recursive/flint-v1.1:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Recursive: Flint 1.1 (free)",
      "context": 262144,
      "maxOutput": 235929,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2026-06-01",
      "huggingFaceId": "RecursiveSI/flint-v1.1",
      "moderated": false,
      "released": "2026-12-02",
      "expires": null,
      "reasoning": true,
      "description": "Flint 1.1 is an open-weight mixture-of-experts model from Recursive, with about 2.5B active parameters out of 39.8B total, built for coding agents. It improves agentic coding, multi-turn tool use, and..."
    },
    "reflection/beam-1.0-501b-a23b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Reflection: Beam 1.0 501B A23B",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.26,
      "output": 1,
      "cacheRead": 0.04,
      "modality": "text->text",
      "knowledgeCutoff": "2026-06-30",
      "huggingFaceId": "reflection/Beam-1.0-501B-A23B",
      "moderated": false,
      "released": "2026-10-16",
      "expires": null,
      "reasoning": true,
      "description": "Beam 1.0 is Reflection's open-weight reasoning model for coding and long-horizon agentic workflows. It uses a sparse mixture-of-experts architecture with 501B total and 23B active parameters per token, and a..."
    },
    "rekaai/reka-edge": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Reka Edge",
      "context": 16384,
      "maxOutput": 14745,
      "input": 0.1,
      "output": 0.1,
      "cacheRead": null,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "RekaAI/reka-edge-2603",
      "moderated": false,
      "released": "2026-03-20",
      "expires": null,
      "reasoning": true,
      "description": "Reka Edge is an extremely efficient 7B multimodal vision-language model that accepts image/video+text inputs and generates text outputs. This model is optimized specifically to deliver industry-leading performance in image understanding,..."
    },
    "rekaai/reka-flash-3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Reka Flash 3",
      "context": 65536,
      "maxOutput": 58982,
      "input": 0.1,
      "output": 0.2,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2025-01-31",
      "huggingFaceId": "RekaAI/reka-flash-3",
      "moderated": false,
      "released": "2025-03-12",
      "expires": null,
      "reasoning": true,
      "description": "Reka Flash 3 is a general-purpose, instruction-tuned large language model with 21 billion parameters, developed by Reka. It excels at general chat, coding tasks, instruction-following, and function calling. Featuring a..."
    },
    "relace/relace-apply-3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Relace: Relace Apply 3",
      "context": 256000,
      "maxOutput": 128000,
      "input": 0.85,
      "output": 1.25,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2025-09-26",
      "expires": null,
      "reasoning": false,
      "description": "Relace Apply 3 is a specialized code-patching LLM that merges AI-suggested edits straight into your source files. It can apply updates from GPT-4o, Claude, and others into your files at..."
    },
    "relace/relace-search": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Relace: Relace Search",
      "context": 256000,
      "maxOutput": 128000,
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2025-12-08",
      "expires": null,
      "reasoning": false,
      "description": "The relace-search model uses 4-12 `view_file` and `grep` tools in parallel to explore a codebase and return relevant files to the user request. In contrast to RAG, relace-search performs agentic..."
    },
    "ricursiveai/ripple-65b-preview": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Ricursive: Ripple 65B Preview",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.2,
      "output": 0.6,
      "cacheRead": 0.02,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "ricursiveAI/Ripple-65B-Preview",
      "moderated": false,
      "released": "2026-11-04",
      "expires": null,
      "reasoning": true,
      "description": "Ripple-65B-Preview by ricursiveAI, a 65B model with native tool calling, served in BF16."
    },
    "river/river-1-base": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "River: River-1 Base",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.5,
      "output": 2.5,
      "cacheRead": 0.05,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "riverai-org/River-1-Base",
      "moderated": false,
      "released": "2027-01-01",
      "expires": null,
      "reasoning": false,
      "description": "River-1 Base is a pretrained base model, not a chat or instruction-tuned model. It predicts the continuation of raw text or code, so it won't reliably answer questions or follow..."
    },
    "sakana/fugu-max": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Sakana: Fugu Max",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "Fugu Max is the cost-performance model in Sakana AI's Fugu family. Rather than a single monolithic model, Fugu is a learned multi-agent orchestration system: a language model trained to route..."
    },
    "sakana/fugu-ultra": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Sakana: Fugu Ultra",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-06-24",
      "expires": null,
      "reasoning": true,
      "description": "Fugu Ultra is the higher-performance model in Sakana AI's Fugu family. Rather than a single monolithic model, Fugu is a learned multi-agent orchestration system: a language model trained to route..."
    },
    "sakana/fugu-ultra-v2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Sakana: Fugu Ultra v2",
      "context": 1000000,
      "maxOutput": 128000,
      "input": 5,
      "output": 30,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2026-08-28",
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-11",
      "expires": null,
      "reasoning": true,
      "description": "Fugu Ultra v2 is the higher-performance model in Sakana AI's Fugu family. Rather than a single monolithic model, Fugu is a learned multi-agent orchestration system: a language model trained to..."
    },
    "sakana/sakana-namazu": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Sakana: Sakana Namazu",
      "context": 262144,
      "maxOutput": 65536,
      "input": 1.9,
      "output": 6,
      "cacheRead": 0.3,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-11",
      "expires": null,
      "reasoning": true,
      "description": "Sakana Namazu is a Japanese-specialized reasoning model from Sakana AI, based on Kimi K2.6 with additional training for Japanese language and business contexts. It is suited for Japanese instruction following,..."
    },
    "sao10k/l3-lunaris-8b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Sao10K: Llama 3 8B Lunaris",
      "context": 8192,
      "maxOutput": 7372,
      "input": 0.04,
      "output": 0.05,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2023-12-31",
      "huggingFaceId": "Sao10K/L3-8B-Lunaris-v1",
      "moderated": false,
      "released": "2024-08-13",
      "expires": null,
      "reasoning": false,
      "description": "Lunaris 8B is a versatile generalist and roleplaying model based on Llama 3. It's a strategic merge of multiple models, designed to balance creativity with improved logic and general knowledge...."
    },
    "scaledown/extract": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ScaleDown: Extract",
      "context": 1000000,
      "maxOutput": 900000,
      "input": 0.04,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": false,
      "description": "Extract is a description-driven entity extraction model from ScaleDown. Instead of a fixed set of entity types, callers describe the fields they want in plain English through `provider.options.scaledown.entities`, and the..."
    },
    "scaledown/summarize": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ScaleDown: Summarize",
      "context": 1000000,
      "maxOutput": 4000,
      "input": 0.04,
      "output": 0,
      "cacheRead": null,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-10-13",
      "expires": null,
      "reasoning": false,
      "description": "Summarize is an abstractive summarization model from ScaleDown. It condenses long text and documents into a fluent, faithful rewrite rather than lifting sentences from the source, and is suited for..."
    },
    "scaledown/toolcall-fast": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ScaleDown: Toolcall Fast",
      "context": 100000,
      "maxOutput": 90000,
      "input": 0.04,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-15",
      "expires": null,
      "reasoning": false,
      "description": "Toolcall-Fast is the same Constrained Decoding Model (CDM) as ScaleDown Toolcall, with input capped at 100k tokens so it responds with lower latency. It is constrained to the tools you..."
    },
    "scaledown/toolcall:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "ScaleDown: Toolcall (free)",
      "context": 1000000,
      "maxOutput": 900000,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-01",
      "expires": null,
      "reasoning": false,
      "description": "Toolcall is a Constrained Decoding Model (CDM) from ScaleDown. ScaleDown Toolcall is constrained to the tools you supply, so it never generates text or content: it only returns the tool..."
    },
    "stepfun/step-3.7-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "StepFun: Step 3.7 Flash",
      "context": 256000,
      "maxOutput": 230400,
      "input": 0.2,
      "output": 1.15,
      "cacheRead": 0.04,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "stepfun-ai/Step-3.7-Flash",
      "moderated": false,
      "released": "2026-05-28",
      "expires": null,
      "reasoning": true,
      "description": "Step 3.7 Flash is StepFun's latest high-efficiency multimodal Mixture-of-Experts model. It pairs a 196B-parameter language backbone with a vision encoder for native image and video understanding, activating roughly 11B parameters..."
    },
    "stepfun/step-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "StepFun: Step 5",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1,
      "output": 2.7,
      "cacheRead": 0.1,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "stepfun-ai/Step-5",
      "moderated": false,
      "released": "2026-11-30",
      "expires": null,
      "reasoning": true,
      "description": "Step 5 is StepFun’s latest flagship model for agentic work, built on a sparse Mixture-of-Experts (MoE) architecture with 27B active and 600B total parameters. Compared with Step 5 Preview, it..."
    },
    "subquadratic/subq-savant-1.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Subquadratic: SubQ Savant 1.5",
      "context": 4194304,
      "maxOutput": 32768,
      "input": 0.05,
      "output": 0.25,
      "cacheRead": 0.005,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-12-21",
      "expires": null,
      "reasoning": true,
      "description": "SubQ Savant 1.5 is a long-context reasoning model from Subquadratic. It can trace dependencies across a codebase, answer questions about large document collections, and call tools over multiple steps to..."
    },
    "tencent/hy-mt2-1.8b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy-MT2-1.8B",
      "context": 8192,
      "maxOutput": 4096,
      "input": 0.044,
      "output": 0.177,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy-MT2-1.8B",
      "moderated": false,
      "released": "2026-08-20",
      "expires": null,
      "reasoning": false,
      "description": "Hy-MT2-1.8B is a compact 1.8B-parameter translation model from Tencent. It supports 33 language pairs and five Chinese dialect and minority-language pairs, with workflows for structured, delimiter-based, contextual, glossary-based, and style-guided..."
    },
    "tencent/hy-mt2-30b-a3b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy-MT2-30B-A3B",
      "context": 8192,
      "maxOutput": 4096,
      "input": 0.074,
      "output": 0.295,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy-MT2-30B-A3B",
      "moderated": false,
      "released": "2026-08-20",
      "expires": null,
      "reasoning": false,
      "description": "Hy-MT2-30B-A3B is Tencent's flagship translation model in the Hy-MT2 family. It supports 33 language pairs and five Chinese dialect and minority-language pairs, with workflows for structured, delimiter-based, contextual, glossary-based, and..."
    },
    "tencent/hy-mt2-7b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy-MT2-7B",
      "context": 8192,
      "maxOutput": 4096,
      "input": 0.074,
      "output": 0.295,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy-MT2-7B",
      "moderated": false,
      "released": "2026-08-19",
      "expires": null,
      "reasoning": false,
      "description": "Hy-MT2-7B is a 7B-parameter translation model from Tencent. It supports 33 language pairs and five Chinese dialect and minority-language pairs, with workflows for structured, delimiter-based, contextual, glossary-based, and style-guided translation."
    },
    "tencent/hy4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy4",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.417,
      "output": 1.2505,
      "cacheRead": 0.021,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy4",
      "moderated": false,
      "released": "2026-11-04",
      "expires": null,
      "reasoning": true,
      "description": "The official release of Hy4 delivers comprehensive and substantial improvements over Hy4 Preview, with particularly strong gains in agentic capabilities and performance across a wide range of long-horizon, real-world productivity..."
    },
    "tencent/hy4-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy4 flash",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.05,
      "output": 0.2,
      "cacheRead": 0.003,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy4-flash",
      "moderated": false,
      "released": "2026-11-16",
      "expires": null,
      "reasoning": true,
      "description": "Hy4 flash is a cost-efficient variant of [Hy4](https://openrouter.ai/tencent/hy4) from Tencent, served with roughly a quarter of the flagship's parameter count for lower latency and cost. It targets code assistance, agent..."
    },
    "tencent/hy4.1-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy4.1 flash",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.035,
      "output": 0.1405,
      "cacheRead": 0.0015,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy4.1-flash",
      "moderated": false,
      "released": "2026-12-24",
      "expires": null,
      "reasoning": true,
      "description": "Hy4.1 flash is an open-weight multimodal reasoning model from Tencent, with 12B active parameters, roughly a quarter of the flagship [Hy4](https://openrouter.ai/tencent/hy4). It accepts text and image input, has a 1M-token..."
    },
    "tencent/hy4.1-flash:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Tencent: Hy4.1 flash (TEE)",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.6,
      "output": 2.4,
      "cacheRead": 0.06,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "tencent/Hy4.1-flash",
      "moderated": false,
      "released": "2026-12-24",
      "expires": null,
      "reasoning": true,
      "description": "Hy4.1 flash is an open-weight multimodal reasoning model from Tencent, with 12B active parameters, roughly a quarter of the flagship [Hy4](https://openrouter.ai/tencent/hy4). It accepts text and image input, has a 1M-token..."
    },
    "thedrummer/cydonia-24b-v4.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "TheDrummer: Cydonia 24B V4.1",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.3,
      "output": 0.5,
      "cacheRead": 0.15,
      "modality": "text->text",
      "knowledgeCutoff": "2024-04-30",
      "huggingFaceId": "thedrummer/cydonia-24b-v4.1",
      "moderated": false,
      "released": "2025-09-27",
      "expires": null,
      "reasoning": false,
      "description": "Uncensored and creative writing model based on Mistral Small 3.2 24B with good recall, prompt adherence, and intelligence."
    },
    "thedrummer/skyfall-36b-v2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "TheDrummer: Skyfall 36B V2",
      "context": 32768,
      "maxOutput": 29491,
      "input": 0.55,
      "output": 0.8,
      "cacheRead": 0.25,
      "modality": "text->text",
      "knowledgeCutoff": "2024-06-30",
      "huggingFaceId": "TheDrummer/Skyfall-36B-v2",
      "moderated": false,
      "released": "2025-03-10",
      "expires": null,
      "reasoning": false,
      "description": "Skyfall 36B v2 is an enhanced iteration of Mistral Small 2501, specifically fine-tuned for improved creativity, nuanced writing, role-playing, and coherent storytelling."
    },
    "thedrummer/unslopnemo-12b": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "TheDrummer: UnslopNemo 12B",
      "context": 1024000,
      "maxOutput": 819200,
      "input": 0.4,
      "output": 0.4,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": "2024-04-30",
      "huggingFaceId": "TheDrummer/UnslopNemo-12B-v4.1",
      "moderated": false,
      "released": "2024-11-08",
      "expires": null,
      "reasoning": false,
      "description": "UnslopNemo v4.1 is the latest addition from the creator of Rocinante, designed for adventure writing and role-play scenarios."
    },
    "thinkingmachines/inkling": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling",
      "context": 1048576,
      "maxOutput": 262144,
      "input": 1.2,
      "output": 5,
      "cacheRead": 0.27,
      "modality": "text+image+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling",
      "moderated": false,
      "released": "2026-07-17",
      "expires": null,
      "reasoning": true,
      "description": "Inkling is an open-weight multimodal mixture-of-experts model from Thinking Machines Lab, with 41B active parameters out of 975B total. It is designed for general-purpose reasoning, coding, agentic and tool-use systems,..."
    },
    "thinkingmachines/inkling-2-mini": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling 2 Mini",
      "context": 1048576,
      "maxOutput": 65536,
      "input": 0.02475,
      "output": 0.099,
      "cacheRead": 0.01176,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling-2-Mini",
      "moderated": false,
      "released": "2026-11-21",
      "expires": null,
      "reasoning": true,
      "description": "Inkling 2 Mini is an open-weight multimodal looped transformer from Thinking Machines Lab, with 3.4B active parameters out of 26.4B total (MoE). Its middle layers run three times with shared..."
    },
    "thinkingmachines/inkling-2-mini:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling 2 Mini (TEE)",
      "context": 262144,
      "maxOutput": 65536,
      "input": 0.06,
      "output": 0.24,
      "cacheRead": 0.02838,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling-2-Mini",
      "moderated": false,
      "released": "2026-11-21",
      "expires": null,
      "reasoning": true,
      "description": "Inkling 2 Mini is an open-weight multimodal looped transformer from Thinking Machines Lab, with 3.4B active parameters out of 26.4B total (MoE). Its middle layers run three times with shared..."
    },
    "thinkingmachines/inkling-2-small": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling 2 Small",
      "context": 1048576,
      "maxOutput": 40960,
      "input": 0.19,
      "output": 1.5,
      "cacheRead": null,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling-2-Small",
      "moderated": false,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Inkling 2 Small is an open-weight multimodal mixture-of-experts reasoning model from Thinking Machines Lab, with 17B active parameters out of 594B total. It is the first model in the second..."
    },
    "thinkingmachines/inkling-2-small:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling 2 Small (TEE)",
      "context": 524288,
      "maxOutput": 471859,
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.03,
      "modality": "text+image->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling-2-Small",
      "moderated": false,
      "released": "2026-11-09",
      "expires": null,
      "reasoning": true,
      "description": "Inkling 2 Small is an open-weight multimodal mixture-of-experts reasoning model from Thinking Machines Lab, with 17B active parameters out of 594B total. It is the first model in the second..."
    },
    "thinkingmachines/inkling-small:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Thinking Machines: Inkling Small (batch)",
      "context": 524288,
      "maxOutput": 262144,
      "input": 0.36,
      "output": 0.96,
      "cacheRead": 0.08,
      "modality": "text+image+audio->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "thinkingmachines/Inkling-Small",
      "moderated": false,
      "released": "2026-07-30",
      "expires": null,
      "reasoning": true,
      "description": "Inkling Small is an open-weight multimodal mixture-of-experts model from Thinking Machines Lab, with 12B active parameters out of 276B total. It is positioned as the smaller, more efficient member of..."
    },
    "tngtech/deepseek-r1t2-chimera": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "TNG: DeepSeek R1T2 Chimera",
      "context": 131072,
      "maxOutput": 32768,
      "input": 1,
      "output": 2.625,
      "cacheRead": 0.02,
      "modality": "text->text",
      "knowledgeCutoff": "2024-07-31",
      "huggingFaceId": "tngtech/DeepSeek-TNG-R1T2-Chimera",
      "moderated": false,
      "released": "2025-07-08",
      "expires": null,
      "reasoning": true,
      "description": "DeepSeek-TNG-R1T2-Chimera is the second-generation Chimera model from TNG Tech. It is a 671 B-parameter mixture-of-experts text-generation model assembled from DeepSeek-AI’s R1-0528, R1, and V3-0324 checkpoints with an Assembly-of-Experts merge. The..."
    },
    "typesafe/jev-router": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "TypeSafe: Jev Router",
      "context": 1000000,
      "maxOutput": 65536,
      "input": null,
      "output": null,
      "cacheRead": null,
      "modality": "text+image+file+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-25",
      "expires": null,
      "reasoning": false,
      "description": "Jev Router picks the best model and reasoning effort for each request, balancing quality, speed, and cost. It runs on [Jev](https://openrouter.ai/~typesafe/jev-latest), TypeSafe's first System One model, and adapts as your..."
    },
    "upstage/solar-mini-4-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Upstage: Solar Mini 4.5",
      "context": 524288,
      "maxOutput": 131072,
      "input": 0.03,
      "output": 0.12,
      "cacheRead": 0.003,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-24",
      "expires": null,
      "reasoning": true,
      "description": "Solar Mini 4.5 is Upstage's compact language model, built on a proprietary mixture-of-experts architecture with 34B total and 3B active parameters and a 524K context window. It is a step..."
    },
    "upstage/solar-mini4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Upstage: Solar Mini 4",
      "context": 524288,
      "maxOutput": 131072,
      "input": 0.05,
      "output": 0.2,
      "cacheRead": 0.005,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-23",
      "expires": null,
      "reasoning": true,
      "description": "Solar Mini 4 is Upstage's compact, cost-efficient language model, a 35B-parameter mixture-of-experts with 3B active parameters and a 524K context window. It is built for agentic use cases where response..."
    },
    "upstage/solar-pro-4-contributor": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Upstage: Solar Pro 4 Contributor",
      "context": 524288,
      "maxOutput": 131072,
      "input": 0.09,
      "output": 0.36,
      "cacheRead": 0.018,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-24",
      "expires": null,
      "reasoning": true,
      "description": "Solar Pro 4 Contributor is the same Solar Pro 4 model from Upstage, offered at a lower rate in exchange for allowing Upstage to use interaction data to improve its..."
    },
    "upstage/solar-pro4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Upstage: Solar Pro 4",
      "context": 524288,
      "maxOutput": 131072,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": 0.03,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-10",
      "expires": null,
      "reasoning": true,
      "description": "Solar Pro 4 is Upstage's cost-efficient large language model, featuring a 524K context window. It is built for long-horizon tasks and agentic workflows, with strong capabilities in office productivity, document-intensive..."
    },
    "writer/palmyra-x5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Writer: Palmyra X5",
      "context": 1040000,
      "maxOutput": 8192,
      "input": 0.6,
      "output": 6,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": true,
      "released": "2026-01-21",
      "expires": null,
      "reasoning": false,
      "description": "Palmyra X5 is Writer's most advanced model, purpose-built for building and scaling AI agents across the enterprise. It delivers industry-leading speed and efficiency on context windows up to 1 million..."
    },
    "x-ai/grok-4.20": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.20",
      "context": 2000000,
      "maxOutput": 1800000,
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-09-01",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-03-31",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.20 is a reasoning model from SpaceXSI with industry-leading speed and agentic tool calling capabilities. It combines the lowest hallucination rate on the market with strict prompt adherance, delivering..."
    },
    "x-ai/grok-4.20-multi-agent": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.20 Multi-Agent",
      "context": 2000000,
      "maxOutput": 1800000,
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": "2025-09-01",
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-03-31",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.20 Multi-Agent is a variant of SpaceXSI’s Grok 4.20 designed for collaborative, agent-based workflows. Multiple agents operate in parallel to conduct deep research, coordinate tool use, and synthesize information..."
    },
    "x-ai/grok-4.3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.3",
      "context": 1000000,
      "maxOutput": 900000,
      "input": 1.25,
      "output": 2.5,
      "cacheRead": 0.2,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-30",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.3 is a reasoning model from SpaceXSI. It accepts text and image inputs with text output, and is suited for agentic workflows, instruction-following tasks, and applications requiring high factual..."
    },
    "x-ai/grok-4.3:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.3 (batch)",
      "context": 1000000,
      "maxOutput": 900000,
      "input": 1,
      "output": 2,
      "cacheRead": 0.16,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-04-30",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.3 is a reasoning model from SpaceXSI. It accepts text and image inputs with text output, and is suited for agentic workflows, instruction-following tasks, and applications requiring high factual..."
    },
    "x-ai/grok-4.5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.5",
      "context": 500000,
      "maxOutput": 450000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.3,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-07-08",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.5 is a model from SpaceXSI with frontier performance on coding, knowledge work, and STEM."
    },
    "x-ai/grok-4.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.6",
      "context": 500000,
      "maxOutput": 450000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-12",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.6 is a model from SpaceXSI with frontier performance on coding, knowledge work, and STEM. It is succeeded by [Grok 4.7](/x-ai/grok-4.7)."
    },
    "x-ai/grok-4.6:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.6 (batch)",
      "context": 500000,
      "maxOutput": 450000,
      "input": 1.6,
      "output": 4.8,
      "cacheRead": 0.4,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-08-12",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.6 is a model from SpaceXSI with frontier performance on coding, knowledge work, and STEM. It is succeeded by [Grok 4.7](/x-ai/grok-4.7)."
    },
    "x-ai/grok-4.7": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.7",
      "context": 500000,
      "maxOutput": 450000,
      "input": 2,
      "output": 6,
      "cacheRead": 0.5,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.7 is SpaceXSI's flagship model for coding, agentic tasks, and knowledge work, succeeding Grok 4.6. It is particularly strong at long-running software engineering tasks, verifying its own work, and..."
    },
    "x-ai/grok-4.7:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "SpaceXSI: Grok 4.7 (batch)",
      "context": 500000,
      "maxOutput": 450000,
      "input": 1.6,
      "output": 4.8,
      "cacheRead": 0.4,
      "modality": "text+image+file->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "Grok 4.7 is SpaceXSI's flagship model for coding, agentic tasks, and knowledge work, succeeding Grok 4.6. It is particularly strong at long-running software engineering tasks, verifying its own work, and..."
    },
    "xiaomi/mimo-v2.6-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Xiaomi: MiMo-V2.6-Flash",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.0028,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "MiMo-V2.6-Flash is an open-source foundation model developed by Xiaomi. Built on a Mixture-of-Experts architecture with 309B total parameters and 15B activated per token, it employs a hybrid attention mechanism for..."
    },
    "xiaomi/mimo-v2.6-flash-mopd": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Xiaomi: MiMo-V2.6-Flash-MOPD",
      "context": 1048576,
      "maxOutput": 32768,
      "input": 0.5,
      "output": 1,
      "cacheRead": 0.05,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "moderated": false,
      "released": "2026-11-23",
      "expires": null,
      "reasoning": true,
      "description": "MiMo-V2.6-Flash-MOPD is an updated checkpoint of Xiaomi's MiMo-V2.6-Flash, a Mixture-of-Experts model with 309B total and 15B active parameters, a 1M-token context window, and native multimodal input. It adds a multi-teacher..."
    },
    "xiaomi/mimo-v2.6-pro": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Xiaomi: MiMo-V2.6-Pro",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.435,
      "output": 0.87,
      "cacheRead": 0.0036,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "XiaomiMiMo/MiMo-V2.6-Pro-RL",
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "MiMo-V2.6-Pro is the flagship foundation model developed by Xiaomi. Built at a scale of over 1T parameters, it is designed to push the ceiling of capability for the most demanding..."
    },
    "xiaomi/mimo-v2.6-pro-ultraspeed": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Xiaomi: MiMo-V2.6-Pro-UltraSpeed",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 4.35,
      "output": 8.7,
      "cacheRead": 0.036,
      "modality": "text+image+audio+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-21",
      "expires": null,
      "reasoning": true,
      "description": "MiMo-V2.6-Pro-UltraSpeed is the fast speed edition of Xiaomi's flagship foundation model, MiMo-V2.6-Pro. Built from the same 1T MiMo-V2.6-Pro checkpoint, it matches the original model in quality while delivering roughly 10x..."
    },
    "z-ai/glm-4.5-air": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 4.5 Air",
      "context": 131072,
      "maxOutput": 98304,
      "input": 0.2,
      "output": 1.1,
      "cacheRead": 0.03,
      "modality": "text->text",
      "knowledgeCutoff": "2024-12-31",
      "huggingFaceId": "zai-org/GLM-4.5-Air",
      "moderated": false,
      "released": "2025-07-25",
      "expires": null,
      "reasoning": true,
      "description": "GLM-4.5-Air is the lightweight variant of our latest flagship model family, also purpose-built for agent-centric applications. Like GLM-4.5, it adopts the Mixture-of-Experts (MoE) architecture but with a more compact parameter..."
    },
    "z-ai/glm-4.6": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 4.6",
      "context": 202752,
      "maxOutput": 131072,
      "input": 0.5,
      "output": 2,
      "cacheRead": 0.1,
      "modality": "text->text",
      "knowledgeCutoff": "2025-03-31",
      "huggingFaceId": "zai-org/GLM-4.6",
      "moderated": false,
      "released": "2025-09-30",
      "expires": null,
      "reasoning": true,
      "description": "Compared with GLM-4.5, this generation brings several key improvements: Longer context window: The context window has been expanded from 128K to 200K tokens, enabling the model to handle more complex..."
    },
    "z-ai/glm-4.6v": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 4.6V",
      "context": 131072,
      "maxOutput": 32768,
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.05,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-4.6V",
      "moderated": false,
      "released": "2025-12-08",
      "expires": null,
      "reasoning": true,
      "description": "GLM-4.6V is a large multimodal model designed for high-fidelity visual understanding and long-context reasoning across images, documents, and mixed media. It supports up to 128K tokens, processes complex page layouts..."
    },
    "z-ai/glm-4.7": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 4.7",
      "context": 202752,
      "maxOutput": 131072,
      "input": 0.4,
      "output": 1.75,
      "cacheRead": 0.08,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-4.7",
      "moderated": false,
      "released": "2025-12-22",
      "expires": null,
      "reasoning": true,
      "description": "GLM-4.7 is Z.ai’s latest flagship model, featuring upgrades in two key areas: enhanced programming capabilities and more stable multi-step reasoning/execution. It demonstrates significant improvements in executing complex agent tasks while..."
    },
    "z-ai/glm-4.7-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 4.7 Flash",
      "context": 131072,
      "maxOutput": 117964,
      "input": 0.0605,
      "output": 0.4,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-4.7-Flash",
      "moderated": false,
      "released": "2026-01-19",
      "expires": null,
      "reasoning": true,
      "description": "As a 30B-class SOTA model, GLM-4.7-Flash offers a new option that balances performance and efficiency. It is further optimized for agentic coding use cases, strengthening coding capabilities, long-horizon task planning,..."
    },
    "z-ai/glm-5": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5",
      "context": 204800,
      "maxOutput": 128000,
      "input": 0.6,
      "output": 1.92,
      "cacheRead": 0.12,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5",
      "moderated": false,
      "released": "2026-02-11",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5 is Z.ai’s flagship open-source foundation model engineered for complex systems design and long-horizon agent workflows. Built for expert developers, it delivers production-grade performance on large-scale programming tasks, rivaling leading..."
    },
    "z-ai/glm-5.1": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.1",
      "context": 204800,
      "maxOutput": 131072,
      "input": 1.19,
      "output": 3.74,
      "cacheRead": 0.6,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.1",
      "moderated": false,
      "released": "2026-04-07",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.1 delivers a major leap in coding capability, with particularly significant gains in handling long-horizon tasks. Unlike previous models built around minute-level interactions, GLM-5.1 can work independently and continuously on..."
    },
    "z-ai/glm-5.1:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.1 (TEE)",
      "context": 202752,
      "maxOutput": 65535,
      "input": 1.95,
      "output": 6.2,
      "cacheRead": 0.312,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.1",
      "moderated": false,
      "released": "2026-04-07",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.1 delivers a major leap in coding capability, with particularly significant gains in handling long-horizon tasks. Unlike previous models built around minute-level interactions, GLM-5.1 can work independently and continuously on..."
    },
    "z-ai/glm-5.2": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.2",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.065,
      "output": 5.2,
      "cacheRead": 0.055,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.2",
      "moderated": false,
      "released": "2026-06-16",
      "expires": null,
      "reasoning": true,
      "description": "GLM 5.2 is a large-scale reasoning model from Z.ai. It supports text input and output with a 1M-token context window, and is suited for long-horizon agent workflows, project-level software engineering,..."
    },
    "z-ai/glm-5.3": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.0774,
      "output": 1.554,
      "cacheRead": 0.0765,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3",
      "moderated": false,
      "released": "2026-08-18",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3 is a large-scale reasoning model from Z.ai, built for complex software engineering and long-horizon agent tasks. It supports text input and output with a 1M-token context window, and improves..."
    },
    "z-ai/glm-5.3-flash": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 Flash",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.075,
      "output": 0.25,
      "cacheRead": 0.015,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3-Flash",
      "moderated": false,
      "released": "2026-08-26",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-Flash is a native multimodal model from Z.ai. It is suited for efficient coding and long-horizon agent tasks. Its hybrid sparse and linear attention architecture maintains accurate long-context behavior while..."
    },
    "z-ai/glm-5.3-flash:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 Flash (batch)",
      "context": 1048576,
      "maxOutput": 943717,
      "input": 0.023,
      "output": 0.068,
      "cacheRead": 0.009,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3-Flash",
      "moderated": false,
      "released": "2026-08-26",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-Flash is a native multimodal model from Z.ai. It is suited for efficient coding and long-horizon agent tasks. Its hybrid sparse and linear attention architecture maintains accurate long-context behavior while..."
    },
    "z-ai/glm-5.3-flash:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 Flash (TEE)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0.08,
      "output": 0.5,
      "cacheRead": 0.012,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3-Flash",
      "moderated": false,
      "released": "2026-08-26",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-Flash is a native multimodal model from Z.ai. It is suited for efficient coding and long-horizon agent tasks. Its hybrid sparse and linear attention architecture maintains accurate long-context behavior while..."
    },
    "z-ai/glm-5.3-flashx": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 FlashX",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-09-18",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-FlashX is the high-speed variant of Z.ai's GLM-5.3-Flash, a native multimodal model delivering inference speeds of up to 200 tokens/s. Built on the same hybrid sparse and linear attention architecture..."
    },
    "z-ai/glm-5.3-flashx-legal": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 FlashX Legal",
      "context": 1048576,
      "maxOutput": 131072,
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-11-02",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-FlashX-Legal (GLM-Legal) is Z.ai's legal-domain variant of GLM-5.3-FlashX, a native multimodal model that accepts text, image, and video input and produces text. It adds legal-domain mid-training and post-training with reinforcement..."
    },
    "z-ai/glm-5.3-prime": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 Prime",
      "context": 1000000,
      "maxOutput": 131072,
      "input": 1.68,
      "output": 5.28,
      "cacheRead": 0.336,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": null,
      "moderated": false,
      "released": "2026-09-23",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3-Prime is the high-speed variant of Z.ai's GLM-5.3, inheriting its full capabilities while delivering 1.5–2× the output throughput through inference acceleration. It supports text input and output with a 1M-token..."
    },
    "z-ai/glm-5.3:batch": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 (batch)",
      "context": 1048576,
      "maxOutput": 943717,
      "input": 0.28,
      "output": 1.249,
      "cacheRead": 0.061,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3",
      "moderated": false,
      "released": "2026-08-18",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3 is a large-scale reasoning model from Z.ai, built for complex software engineering and long-horizon agent tasks. It supports text input and output with a 1M-token context window, and improves..."
    },
    "z-ai/glm-5.3:free": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 (free)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 0,
      "output": 0,
      "cacheRead": null,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3",
      "moderated": false,
      "released": "2026-08-18",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3 is a large-scale reasoning model from Z.ai, built for complex software engineering and long-horizon agent tasks. It supports text input and output with a 1M-token context window, and improves..."
    },
    "z-ai/glm-5.3:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.3 (TEE)",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.8,
      "output": 5.75,
      "cacheRead": 0.45,
      "modality": "text->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.3",
      "moderated": false,
      "released": "2026-08-18",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.3 is a large-scale reasoning model from Z.ai, built for complex software engineering and long-horizon agent tasks. It supports text input and output with a 1M-token context window, and improves..."
    },
    "z-ai/glm-5.4": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.4",
      "context": 1048576,
      "maxOutput": 943718,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.4",
      "moderated": false,
      "released": "2026-12-02",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.4 is Z.ai's first flagship model with native vision capabilities, featuring Z.ai's first Loop Transformer architecture with enhanced reasoning and generalized coding capabilities."
    },
    "z-ai/glm-5.4:tee": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5.4 (TEE)",
      "context": 262144,
      "maxOutput": 131072,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.25998,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "zai-org/GLM-5.4",
      "moderated": false,
      "released": "2026-12-02",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5.4 is Z.ai's first flagship model with native vision capabilities, featuring Z.ai's first Loop Transformer architecture with enhanced reasoning and generalized coding capabilities."
    },
    "z-ai/glm-5v-turbo": {
      "at": "2027-01-02",
      "source": "openrouter",
      "name": "Z.ai: GLM 5V Turbo",
      "context": 202752,
      "maxOutput": 131072,
      "input": 1.2,
      "output": 4,
      "cacheRead": 0.24,
      "modality": "text+image+video->text",
      "knowledgeCutoff": null,
      "huggingFaceId": "",
      "moderated": false,
      "released": "2026-04-01",
      "expires": null,
      "reasoning": true,
      "description": "GLM-5V-Turbo is Z.ai’s first native multimodal agent foundation model, built for vision-based coding and agent-driven tasks. It natively handles image, video, and text inputs, excels at long-horizon planning, complex coding,..."
    }
  },
  "changes": [
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.108,
      "to": 0.162,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.081,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0283,
      "to": 0.016,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 4.884164,
      "to": 1.472308,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.0472,
      "to": 0.0312,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.0439,
      "to": 0.029,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.069,
      "to": 0.039,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.048,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.66,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 1.98,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.022,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.049,
      "to": 0.0469,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.14,
      "to": 0.134,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.0245,
      "to": 0.02345,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.00368,
      "to": 0.0137,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.458389,
      "to": 1.28,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.00368,
      "to": 0.0137,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0046,
      "to": 0.0137,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.0046,
      "to": 0.0137,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.62,
      "to": 0.58,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 12.3,
      "to": 12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.43,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.03,
      "to": 0.084,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 10,
      "to": 4.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "z-ai/glm-5.2",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.45,
      "to": 0.58,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 13,
      "to": 12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.45,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.45,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2.7,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.29232,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 0.58464,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.02436,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "moonshotai/kimi-k2.6",
      "field": "input",
      "from": 0.4375,
      "to": 0.465,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "moonshotai/kimi-k2.6",
      "field": "cacheRead",
      "from": 0.1211,
      "to": 0.0975,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "input",
      "from": 0.085,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "output",
      "from": 0.4,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.15,
      "to": 0.1625,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "output",
      "from": 1,
      "to": 1.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.45,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3,
      "to": 3.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 81920,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.15,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "output",
      "from": 1.5,
      "to": 1.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 32768,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "expires",
      "from": "2026-10-08",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.32,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-10-09",
      "id": "mistralai/mistral-nemo",
      "field": "input",
      "from": 0.019,
      "to": 0.029,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.162,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 8,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.219,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.016,
      "to": 0.0021,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.032,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 1.472308,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.0125,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.0312,
      "to": 0.039,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 12,
      "to": 4.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.029,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~z-ai/glm-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 3.39,
      "to": 4.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.66,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 1.98,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.0469,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.134,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.02345,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0137,
      "to": 0.0066,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0137,
      "to": 0.0066,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0137,
      "to": 0.0066,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.0137,
      "to": 0.0066,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.58,
      "to": 0.64,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 12,
      "to": 13.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.084,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 4.3,
      "to": 7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.083,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.58,
      "to": 0.408,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 12,
      "to": 14.9,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.29,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.9483,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.8966,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.079025,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.0075,
      "to": 0.0116,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.0116,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "expires",
      "from": null,
      "to": "2026-10-21",
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "xiaomi/mimo-v2.5",
      "field": "expires",
      "from": null,
      "to": "2026-10-21",
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2.6",
      "field": "cacheRead",
      "from": 0.0975,
      "to": 0.0875,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.1625,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "output",
      "from": 1.3,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "cacheRead",
      "from": null,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 65536,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.45,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 2.25,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": 0.07,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.42,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.135,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2-thinking",
      "field": "cacheRead",
      "from": null,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "moonshotai/kimi-k2-thinking",
      "field": "maxOutput",
      "from": 235929,
      "to": 98304,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-8b-instruct",
      "field": "input",
      "from": 0.117,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-8b-instruct",
      "field": "output",
      "from": 0.455,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-8b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-8b-instruct",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-8b-instruct",
      "field": "expires",
      "from": "2026-10-09",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-30b-a3b-thinking",
      "field": "input",
      "from": 0.2,
      "to": 0.29,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-30b-a3b-thinking",
      "field": "output",
      "from": 2.4,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-30b-a3b-thinking",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-vl-30b-a3b-thinking",
      "field": "expires",
      "from": "2026-10-09",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-4.6",
      "field": "input",
      "from": 0.43,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-4.6",
      "field": "output",
      "from": 1.75,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-4.6",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "z-ai/glm-4.6",
      "field": "maxOutput",
      "from": 16384,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-next-80b-a3b-thinking",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-next-80b-a3b-thinking",
      "field": "expires",
      "from": "2026-10-09",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.09,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-235b-a22b-thinking-2507",
      "field": "input",
      "from": 0.23,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-235b-a22b-thinking-2507",
      "field": "output",
      "from": 2.3,
      "to": 3.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-235b-a22b-thinking-2507",
      "field": "context",
      "from": 131072,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-235b-a22b-thinking-2507",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-235b-a22b-thinking-2507",
      "field": "expires",
      "from": "2026-10-09",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-30b-a3b",
      "field": "context",
      "from": 131072,
      "to": 40960,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-14b",
      "field": "input",
      "from": 0.12,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-14b",
      "field": "output",
      "from": 0.24,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-14b",
      "field": "context",
      "from": 131072,
      "to": 40960,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "qwen/qwen3-14b",
      "field": "maxOutput",
      "from": 16384,
      "to": 36864,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.2574,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 1.0287,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-10-10",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16000,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.3,
      "to": 0.21912,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 5,
      "to": 0.65736,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.219,
      "to": 0.006972,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0021,
      "to": 0.0348,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.6,
      "to": 0.1392,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.000696,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "openai/gpt-6-astra-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.039,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.038,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.039,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.038,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.425,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.55,
      "to": 2.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.085,
      "to": 0.0198,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0066,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 1.28,
      "to": 0.64,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0066,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0066,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 1.28,
      "to": 0.64,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.0066,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.64,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 13.5,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.28,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.2,
      "to": 2.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "maxOutput",
      "from": 16384,
      "to": 182520,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.408,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.15,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 1,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9483,
      "to": 0.2088,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.8966,
      "to": 0.4176,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079025,
      "to": 0.0174,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.0116,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0116,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "input",
      "from": 0.465,
      "to": 0.65,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "output",
      "from": 2.45,
      "to": 3.41,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "cacheRead",
      "from": 0.0875,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3-14b",
      "field": "input",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3-14b",
      "field": "output",
      "from": 0.22,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "qwen/qwen3-14b",
      "field": "maxOutput",
      "from": 36864,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0175,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0175,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0175,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-10-11",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.0175,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "inclusionai/ling-3.1-flash",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.21912,
      "to": 0.24948,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 0.65736,
      "to": 0.74844,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.006972,
      "to": 0.007938,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0348,
      "to": 0.0392,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.1392,
      "to": 1.188,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.000696,
      "to": 0.0048,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.04,
      "to": 0.0232,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.0125,
      "to": 0.0096,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0232,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0096,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.07,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 4.8,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.07,
      "to": 0.079,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.018,
      "to": 0.0128,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.64,
      "to": 0.768,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.0096,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.018,
      "to": 0.016,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.016,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.8,
      "to": 0.73,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.75,
      "to": 0.73,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 14.9,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.29,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.2088,
      "to": 0.41238,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 0.4176,
      "to": 0.82476,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.0174,
      "to": 0.034365,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.03,
      "to": 0.0057,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0057,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "minimax/minimax-m2.7",
      "field": "input",
      "from": 0.21,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "minimax/minimax-m2.7",
      "field": "output",
      "from": 0.84,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "minimax/minimax-m2.7",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "minimax/minimax-m2.7",
      "field": "maxOutput",
      "from": 176947,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.037,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.17,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": null,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "openai/gpt-oss-120b",
      "field": "maxOutput",
      "from": 117964,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-4-scout",
      "field": "input",
      "from": 0.1,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-4-scout",
      "field": "output",
      "from": 0.3,
      "to": 0.59,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-4-scout",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.22,
      "to": 0.59,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.5,
      "to": 0.79,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.295,
      "source": "openrouter"
    },
    {
      "at": "2026-10-13",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "stepfun/step-5-preview",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "stepfun/step-5-preview",
      "field": "context",
      "from": 1000000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": null,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "anthropic/claude-sonnet-5.5",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0392,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.188,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0048,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.0-flash-vl",
      "field": "input",
      "from": 0.021,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.0-flash-vl",
      "field": "output",
      "from": 0.0616,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.0-flash-vl",
      "field": "cacheRead",
      "from": 0.0042,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "inclusionai/ling-3.0-flash-vl",
      "field": "context",
      "from": 262144,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "input",
      "from": 0.112,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "output",
      "from": 0.336,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "cacheRead",
      "from": 0.00336,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemini-3.8-flash",
      "field": "input",
      "from": 0.75,
      "to": 0.825,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemini-3.8-flash",
      "field": "output",
      "from": 3.75,
      "to": 4.125,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemini-3.8-flash",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0232,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 1.2,
      "to": 0.65,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.0096,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0232,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.0096,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.06,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "output",
      "from": 0.2,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.012,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.055,
      "to": 0.079,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 5,
      "to": 4.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.078,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.059,
      "to": 0.078,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.04,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.3,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.0198,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0128,
      "to": 0.021,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.768,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0096,
      "to": 0.0056,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.016,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.64,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.016,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.73,
      "to": 0.304,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 10,
      "to": 11.936,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.55,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "input",
      "from": 1,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "output",
      "from": 5,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "input",
      "from": 1,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "output",
      "from": 5,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.06,
      "to": 0.62,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 7,
      "to": 2.42,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.059,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~google/gemini-pro-latest",
      "field": "output",
      "from": 12,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~google/gemini-pro-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.73,
      "to": 0.294,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10,
      "to": 24,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.55,
      "to": 0.284,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.1,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.95,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.32,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 3.2,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": null,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.41238,
      "to": 0.2088,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 0.82476,
      "to": 0.4176,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.034365,
      "to": 0.0174,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.0057,
      "to": 0.091,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 1.28,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0057,
      "to": 0.0182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.34,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.08,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "output",
      "from": 0.75,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 32768,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.55,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3.5,
      "to": 3.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.225,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 1.08,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.027,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 128000,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5",
      "field": "input",
      "from": 0.6,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5",
      "field": "output",
      "from": 1.92,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-5",
      "field": "maxOutput",
      "from": 128000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.6,
      "to": 0.54,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 2.2,
      "to": 1.98,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.099,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "z-ai/glm-4.7",
      "field": "expires",
      "from": "2026-12-31",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v3.2",
      "field": "input",
      "from": 0.259,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.8,
      "to": 0.42,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "deepseek/deepseek-v3.2",
      "field": "maxOutput",
      "from": 147456,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2",
      "field": "input",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2",
      "field": "output",
      "from": 1.2,
      "to": 1.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "minimax/minimax-m2",
      "field": "maxOutput",
      "from": 176947,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": 0.07,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-4-scout",
      "field": "input",
      "from": 0.18,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-4-scout",
      "field": "output",
      "from": 0.59,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-4-scout",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.59,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.79,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": 0.295,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 32768,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-17",
      "id": "openai/gpt-3.5-turbo-16k",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 1,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "output",
      "from": 3,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "input",
      "from": 0.1,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.4,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~unbiased/pareto-latest",
      "field": "input",
      "from": 2.5,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~unbiased/pareto-latest",
      "field": "output",
      "from": 7.5,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~unbiased/pareto-latest",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~unbiased/pareto-latest",
      "field": "context",
      "from": 262144,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemini-4-argon",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "mistralai/mistral-large-4-0",
      "field": "input",
      "from": 0.68,
      "to": 1.36,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "mistralai/mistral-large-4-0",
      "field": "output",
      "from": 2.09,
      "to": 4.18,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "mistralai/mistral-large-4-0",
      "field": "cacheRead",
      "from": 0.07,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": null,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.24948,
      "to": 0.1188,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 0.74844,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.007938,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.04,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.7,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.04,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.7,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "openai/gpt-6-astra",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.055,
      "to": 0.0513,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.65,
      "to": 0.0701,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.079,
      "to": 0.0703,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 4.8,
      "to": 4.3843,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.078,
      "to": 0.0703,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~z-ai/glm-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 4.8,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.24,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.2,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "maxOutput",
      "from": 131072,
      "to": 909000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "upstage/solar-pro4",
      "field": "input",
      "from": 0.09,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "upstage/solar-pro4",
      "field": "output",
      "from": 0.36,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "upstage/solar-pro4",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.021,
      "to": 0.0422,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.528,
      "to": 0.1694,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0056,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.07,
      "to": 0.04444,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.14,
      "to": 0.13332,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.014,
      "to": 0.001414,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.304,
      "to": 0.239,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 11.936,
      "to": 10.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.62,
      "to": 0.0341,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 2.42,
      "to": 7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~google/gemini-pro-latest",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.294,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 24,
      "to": 16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.284,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.15,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 1,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "input",
      "from": 0.435,
      "to": 0.3045,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "output",
      "from": 0.87,
      "to": 0.609,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "cacheRead",
      "from": 0.0036,
      "to": 0.0028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "maxOutput",
      "from": 131072,
      "to": 945000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "expires",
      "from": "2026-10-21",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5",
      "field": "input",
      "from": 0.14,
      "to": 0.119,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5",
      "field": "output",
      "from": 0.28,
      "to": 0.238,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5",
      "field": "cacheRead",
      "from": 0.0028,
      "to": 0.00255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5",
      "field": "maxOutput",
      "from": 131072,
      "to": 945000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "xiaomi/mimo-v2.5",
      "field": "expires",
      "from": "2026-10-21",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 0.966,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 3.036,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.1794,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 128000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "arcee-ai/trinity-large-thinking",
      "field": "expires",
      "from": null,
      "to": "2026-10-26",
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "input",
      "from": 0.08,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "output",
      "from": 0.45,
      "to": 2.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "cacheRead",
      "from": null,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.1,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.15,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-9b",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-9b",
      "field": "expires",
      "from": "2026-10-21",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.15,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 16384,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.26,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.6,
      "to": 2.16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-27b",
      "field": "cacheRead",
      "from": null,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-122b-a10b",
      "field": "input",
      "from": 0.26,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3.5-122b-a10b",
      "field": "output",
      "from": 2.08,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.27,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 0.95,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 32768,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.055,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-4.6",
      "field": "input",
      "from": 0.5,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-4.6",
      "field": "output",
      "from": 2,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-4.6",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "z-ai/glm-4.5v",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "input",
      "from": 0.1,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemini-2.5-flash-lite",
      "field": "expires",
      "from": "2026-10-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "morph/morph-v3-fast",
      "field": "context",
      "from": 81920,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "morph/morph-v3-fast",
      "field": "maxOutput",
      "from": 38000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "input",
      "from": 0.09375,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "output",
      "from": 0.25,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemini-2.5-flash",
      "field": "expires",
      "from": "2026-10-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemini-2.5-pro",
      "field": "expires",
      "from": "2026-10-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "meta-llama/llama-4-maverick",
      "field": "context",
      "from": 1048576,
      "to": 524288,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.32,
      "to": 0.2574,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 0.89,
      "to": 1.0287,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16384,
      "to": 16000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nousresearch/hermes-3-llama-3.1-70b",
      "field": "expires",
      "from": null,
      "to": "2026-11-02",
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "nousresearch/hermes-3-llama-3.1-405b",
      "field": "expires",
      "from": null,
      "to": "2026-11-02",
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1694,
      "to": 0.1763,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.027,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.17,
      "to": 0.2033,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 16,
      "to": 8.1113,
      "source": "openrouter"
    },
    {
      "at": "2026-10-25",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "anthropic/claude-sonnet-5.5",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1188,
      "to": 0.2325,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0422,
      "to": 0.0475,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1763,
      "to": 0.1637,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.027,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.04444,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.13332,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.001414,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.239,
      "to": 0.161,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 10.8,
      "to": 16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.21,
      "to": 0.151,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.2033,
      "to": 0.161,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 8.1113,
      "to": 16,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.151,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.25,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": 0.025,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.2088,
      "to": 0.9483,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 0.4176,
      "to": 1.8966,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.0174,
      "to": 0.079025,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.091,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.182,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0182,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.4,
      "to": 0.34,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.5-122b-a10b",
      "field": "input",
      "from": 0.4,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3.5-122b-a10b",
      "field": "output",
      "from": 3.2,
      "to": 2.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "openai/gpt-4.1-nano",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "openai/gpt-4.1-nano",
      "field": "maxOutput",
      "from": 32768,
      "to": 942818,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "openai/gpt-4.1-nano",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2325,
      "to": 0.20592,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 8,
      "to": 0.61776,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.23,
      "to": 0.006552,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0513,
      "to": 0.0413,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0701,
      "to": 0.0758,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.0703,
      "to": 0.0699,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 4.3843,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.0703,
      "to": 0.0689,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~z-ai/glm-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.079,
      "to": 0.0699,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.078,
      "to": 0.0689,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1637,
      "to": 0.1568,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.161,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 16,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.151,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.161,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 16,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.151,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9483,
      "to": 0.797616,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.8966,
      "to": 1.595232,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079025,
      "to": 0.066468,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.05,
      "to": 0.091,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.45,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.34,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.1,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "google/gemma-4-31b-it",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "input",
      "from": 0.09,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.20592,
      "to": 0.1853,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 0.61776,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.006552,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0475,
      "to": 0.04708,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1568,
      "to": 0.14124,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.001498,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.44,
      "to": 0.04708,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 1.32,
      "to": 0.14124,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.014,
      "to": 0.001498,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.152,
      "to": 0.226,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.142,
      "to": 0.216,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.152,
      "to": 0.226,
      "source": "openrouter"
    },
    {
      "at": "2026-10-26",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.142,
      "to": 0.216,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1853,
      "to": 0.2541,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~openai/gpt-terra-latest",
      "field": "input",
      "from": 2,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~openai/gpt-terra-latest",
      "field": "output",
      "from": 12,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~openai/gpt-terra-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~openai/gpt-terra-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.02,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1,
      "to": 0.42,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0042,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0413,
      "to": 0.039608,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0758,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.013194,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.66,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 1.98,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.022,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.04708,
      "to": 0.0475,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.14124,
      "to": 0.1568,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.001498,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.04708,
      "to": 0.119,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.14124,
      "to": 0.238,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.001498,
      "to": 0.0238,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.226,
      "to": 0.159,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.216,
      "to": 0.149,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "openai/gpt-5.6-terra-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.6712,
      "to": 0.56,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3.35,
      "to": 3.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.226,
      "to": 0.159,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.216,
      "to": 0.149,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.797616,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.595232,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.066468,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.091,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.182,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0182,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "input",
      "from": 0.3045,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "output",
      "from": 0.609,
      "to": 1.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "cacheRead",
      "from": 0.0028,
      "to": 0.096,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "maxOutput",
      "from": 945000,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5",
      "field": "input",
      "from": 0.119,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5",
      "field": "output",
      "from": 0.238,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5",
      "field": "cacheRead",
      "from": 0.00255,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "xiaomi/mimo-v2.5",
      "field": "maxOutput",
      "from": 945000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 0.966,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 3.036,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.1794,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 131072,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.27,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.16,
      "to": 2.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "qwen/qwen3.5-27b",
      "field": "cacheRead",
      "from": 0.27,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "upstage/solar-pro-3",
      "field": "expires",
      "from": null,
      "to": "2026-10-30",
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": 0.02,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-27",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2541,
      "to": 0.2565,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.02,
      "to": 0.0182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1,
      "to": 1.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0165,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "openai/gpt-6-astra",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.039608,
      "to": 0.0363,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.1,
      "to": 0.146,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.013194,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.2,
      "to": 0.039,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.5,
      "to": 1.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.09,
      "to": 0.0039,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.66,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 1.98,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.159,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.149,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.159,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.149,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.95,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.32,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 3.2,
      "to": 2.7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.875394,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.750788,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.07295,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.05,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.45,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 0.966,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 3.036,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.1794,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 128000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "input",
      "from": 0.3,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "output",
      "from": 2.4,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "cacheRead",
      "from": 0.15,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-nano-30b-a3b",
      "field": "cacheRead",
      "from": null,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nousresearch/hermes-4-405b",
      "field": "cacheRead",
      "from": null,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "cacheRead",
      "from": null,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "expires",
      "from": null,
      "to": "2026-11-03",
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.05,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.08,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": 0.025,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "inclusionai/ling-3.1-flash",
      "field": "context",
      "from": 262144,
      "to": 1000000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "inclusionai/ling-3.1-flash",
      "field": "maxOutput",
      "from": 235929,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2565,
      "to": 0.2542,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0182,
      "to": 0.0151,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0165,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0363,
      "to": 0.0453,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.146,
      "to": 0.0745,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0453,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0745,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.66,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 1.98,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.022,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 20,
      "to": 11.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.0331,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 20,
      "to": 11.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.875394,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.750788,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.07295,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2542,
      "to": 0.2043,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0151,
      "to": 0.0115,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0114,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0453,
      "to": 0.0237,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0745,
      "to": 0.1142,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0237,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0453,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0745,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.66,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 1.98,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0475,
      "to": 0.04444,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1568,
      "to": 0.13332,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.001414,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.15,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 11.5,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.0341,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.0331,
      "to": 0.013,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.15,
      "to": 0.151,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 11.5,
      "to": 10.5634,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.888966,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.777932,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.074081,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.14,
      "to": 0.091,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.28,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.0182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "input",
      "from": 0.08,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "output",
      "from": 0.45,
      "to": 2.4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "cacheRead",
      "from": null,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.151,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10.5634,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.04444,
      "to": 0.0422,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.13332,
      "to": 0.1637,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.001414,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.152,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.142,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.152,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.142,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.2,
      "to": 0.191,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.181,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.2,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-10-28",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 20,
      "to": 10.5634,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "meta/muse-spark-open",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2043,
      "to": 0.1035,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0115,
      "to": 0.0182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.8,
      "to": 1.64,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0114,
      "to": 0.0181,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.14,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.42,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.0042,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "openai/gpt-6-astra-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.25,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0237,
      "to": 0.0457,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.1142,
      "to": 0.0771,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.0237,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0457,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0771,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.66,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 1.98,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.022,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0422,
      "to": 0.0475,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1637,
      "to": 0.1568,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.191,
      "to": 0.192,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.181,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "openai/gpt-5.6-terra-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.014,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.013,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.19,
      "to": 0.1824,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10.5634,
      "to": 9.3388,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.888966,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.777932,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074081,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "context",
      "from": 262144,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "maxOutput",
      "from": 235929,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-4.6",
      "field": "input",
      "from": 0.55,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-4.6",
      "field": "output",
      "from": 2.2,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-4.6",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-chat-v3.1",
      "field": "maxOutput",
      "from": 32768,
      "to": 147456,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.02,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.04,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "stepfun/step-5-preview",
      "field": "context",
      "from": 1048576,
      "to": 1000000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 65536,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0182,
      "to": 0.0281,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.64,
      "to": 1.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0181,
      "to": 0.0279,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0771,
      "to": 0.0742,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0771,
      "to": 0.0742,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.66,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 1.98,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0475,
      "to": 0.0509,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1568,
      "to": 0.1415,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.192,
      "to": 0.239,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 20,
      "to": 10.8,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.182,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.894012,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.788024,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.074501,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0281,
      "to": 0.0309,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0279,
      "to": 0.0306,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1415,
      "to": 0.1487,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.894012,
      "to": 0.892272,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.788024,
      "to": 1.784544,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074501,
      "to": 0.074356,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0309,
      "to": 0.0339,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0306,
      "to": 0.0336,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.892272,
      "to": 0.888966,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.784544,
      "to": 1.777932,
      "source": "openrouter"
    },
    {
      "at": "2026-10-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074356,
      "to": 0.074081,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "stepfun/step-5-preview",
      "field": "context",
      "from": 1000000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "mistralai/mistral-large-4-0",
      "field": "input",
      "from": 1.36,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "mistralai/mistral-large-4-0",
      "field": "output",
      "from": 4.18,
      "to": 2.1,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "mistralai/mistral-large-4-0",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 64000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 8,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.8,
      "to": 1.14,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~openai/gpt-astra-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~openai/gpt-sol-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0457,
      "to": 0.0477,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0742,
      "to": 0.0701,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0457,
      "to": 0.0477,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0742,
      "to": 0.0701,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.0699,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 1.4,
      "to": 3.6,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.0689,
      "to": 0.076,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "maxOutput",
      "from": 909000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.66,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 1.98,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.022,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0509,
      "to": 0.0419,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.1487,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.0409,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": null,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.239,
      "to": 0.192,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 10.8,
      "to": 15,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.21,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1824,
      "to": 0.1719,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.45,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2.7,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.888966,
      "to": 0.816234,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.777932,
      "to": 1.632468,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074081,
      "to": 0.06802,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-10-30",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "particle-ai/particle-1",
      "field": "input",
      "from": 0.25,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "particle-ai/particle-1",
      "field": "output",
      "from": 1,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "particle-ai/particle-1",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "inception/mercury-3",
      "field": "expires",
      "from": null,
      "to": "2026-11-08",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta/muse-spark-open",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "maxOutput",
      "from": 235929,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-5.3-flashx",
      "field": "cacheRead",
      "from": 0.09,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 4,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0339,
      "to": 0.0333,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.14,
      "to": 0.475,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0336,
      "to": 0.00475,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~openai/gpt-terra-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "inception/mercury-2.5",
      "field": "expires",
      "from": null,
      "to": "2026-11-08",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-6-astra-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.15,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0477,
      "to": 0.0313,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0701,
      "to": 0.0846,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0477,
      "to": 0.0313,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0701,
      "to": 0.0846,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.039,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.25,
      "to": 1.875,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.0039,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.8-27b",
      "field": "context",
      "from": 1000000,
      "to": 1024000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.115,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0419,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0409,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.119,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.238,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.0238,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "thinkingmachines/inkling-small:free",
      "field": "expires",
      "from": null,
      "to": "2026-11-04",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "thinkingmachines/inkling:free",
      "field": "expires",
      "from": null,
      "to": "2026-11-04",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.192,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 15,
      "to": 16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.182,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~x-ai/grok-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 7,
      "to": 6.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.56,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3.1,
      "to": 3.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1719,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 9.3388,
      "to": 8.94,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.17,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.32,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 3.2,
      "to": 2.7,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.816234,
      "to": 1.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.632468,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.06802,
      "to": 0.135,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 384000,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.067,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.202,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.034,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "maxOutput",
      "from": 235929,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2.7",
      "field": "expires",
      "from": null,
      "to": "2026-11-05",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "inception/mercury-2",
      "field": "expires",
      "from": null,
      "to": "2026-11-08",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.3,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 1.2,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 131072,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2-her",
      "field": "expires",
      "from": null,
      "to": "2026-11-05",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2.1",
      "field": "expires",
      "from": null,
      "to": "2026-11-05",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.54,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 1.98,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.099,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "z-ai/glm-4.7",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v3.2",
      "field": "input",
      "from": 0.28,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.42,
      "to": 0.38,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "deepseek/deepseek-v3.2",
      "field": "maxOutput",
      "from": 65536,
      "to": 147456,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-m2",
      "field": "expires",
      "from": null,
      "to": "2026-11-05",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.09,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.15,
      "to": 0.029,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.6,
      "to": 0.109,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.026,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.018,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.09,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 32768,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "input",
      "from": 0.07,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "output",
      "from": 0.28,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "minimax/minimax-01",
      "field": "expires",
      "from": null,
      "to": "2026-11-05",
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "input",
      "from": 0.05,
      "to": 0.0509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "output",
      "from": 0.33,
      "to": 0.335,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "maxOutput",
      "from": 117964,
      "to": 72000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "input",
      "from": 0.4,
      "to": 0.72,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "output",
      "from": 0.4,
      "to": 0.72,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 8192,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-04",
      "id": "meta-llama/llama-3.1-70b-instruct",
      "field": "expires",
      "from": "2026-11-03",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.0333,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.475,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.00475,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0313,
      "to": 0.0285,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0846,
      "to": 0.0923,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0285,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0313,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0846,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.08,
      "to": 0.0699,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 3.6,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.076,
      "to": 0.0689,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4,
      "to": 4.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.2,
      "to": 0.192,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.19,
      "to": 0.1824,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 8.94,
      "to": 9.7471,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "xiaomi/mimo-v2.5",
      "field": "context",
      "from": 1050000,
      "to": 1000000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.067,
      "to": 0.027,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.202,
      "to": 0.081,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.034,
      "to": 0.013,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.029,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.109,
      "to": 0.037,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.026,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.03,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.13,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 117964,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "input",
      "from": 0.09,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "output",
      "from": 0.55,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "cacheRead",
      "from": null,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-4-maverick",
      "field": "input",
      "from": 0.1875,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-4-maverick",
      "field": "output",
      "from": 0.6525,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-4-maverick",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-4-maverick",
      "field": "maxOutput",
      "from": 16384,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.32,
      "to": 0.52,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1824,
      "to": 0.1634,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 9.7471,
      "to": 10.5572,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.027,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.081,
      "to": 0.089,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.013,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.01,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.037,
      "to": 0.057,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.018,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.09,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-05",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 32768,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1035,
      "to": 0.0927,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.0927,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "inference-net/schematron-v2-small",
      "field": "maxOutput",
      "from": 4096,
      "to": 8192,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.112,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "output",
      "from": 0.15,
      "to": 0.336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "cacheRead",
      "from": 0.004,
      "to": 0.00336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "maxOutput",
      "from": 384000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "input",
      "from": 0.2156,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "output",
      "from": 0.6468,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "cacheRead",
      "from": 0.00686,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "maxOutput",
      "from": 262144,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.115,
      "to": 0.103,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.6,
      "to": 4.11,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.098,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1634,
      "to": 0.1539,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10.5572,
      "to": 9.3388,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 1.6,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 3.2,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.135,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 393216,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.03,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.089,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "minimax/minimax-m2.7",
      "field": "input",
      "from": 0.3,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "minimax/minimax-m2.7",
      "field": "output",
      "from": 1.2,
      "to": 0.84,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "minimax/minimax-m2.7",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "minimax/minimax-m2.7",
      "field": "maxOutput",
      "from": 131072,
      "to": 176947,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "minimax/minimax-m2.7",
      "field": "expires",
      "from": "2026-11-05",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-5-image-mini",
      "field": "expires",
      "from": null,
      "to": "2026-12-01",
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": 0.07,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.015,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.057,
      "to": 0.104,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.014,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.2,
      "to": 0.59,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.52,
      "to": 0.79,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.295,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 128000,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.2-1b-instruct",
      "field": "expires",
      "from": null,
      "to": "2026-11-15",
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "expires",
      "from": null,
      "to": "2026-11-15",
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1539,
      "to": 0.1824,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 9.3388,
      "to": 10.5539,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.028,
      "to": 0.026,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.104,
      "to": 0.095,
      "source": "openrouter"
    },
    {
      "at": "2026-11-06",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.023,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.225,
      "to": 0.135,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.0927,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.0927,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.045,
      "to": 0.051,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.567,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "openai/gpt-6-astra-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0285,
      "to": 0.0284,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.0285,
      "to": 0.0284,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0284,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0923,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0284,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.103,
      "to": 0.1165,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.11,
      "to": 4.66,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.098,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "liquid/lfm-2.5-2.6b",
      "field": "expires",
      "from": null,
      "to": "2026-11-13",
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "liquid/lfm-2.5-2.6b:free",
      "field": "expires",
      "from": null,
      "to": "2026-11-13",
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1824,
      "to": 0.1539,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.9483,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.8966,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.079025,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "input",
      "from": 0.3,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "output",
      "from": 2.4,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "cacheRead",
      "from": 0.15,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "maxOutput",
      "from": 262144,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.27,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 0.95,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 32768,
      "to": 58982,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.026,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.095,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.023,
      "to": 0.011,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.2574,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 1.0287,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16000,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "anthracite-org/magnum-v4-72b",
      "field": "cacheRead",
      "from": null,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "meta-llama/llama-3.2-1b-instruct",
      "field": "expires",
      "from": "2026-11-15",
      "to": "2026-11-20",
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "expires",
      "from": "2026-11-15",
      "to": "2026-11-20",
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "mancer/weaver",
      "field": "cacheRead",
      "from": null,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-07",
      "id": "undi95/remm-slerp-l2-13b",
      "field": "cacheRead",
      "from": null,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "input",
      "from": 0.112,
      "to": 0.011,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "output",
      "from": 0.336,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "cacheRead",
      "from": 0.00336,
      "to": 0.002,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0284,
      "to": 0.0335,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0923,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.0284,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0284,
      "to": 0.0335,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0923,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.0284,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.45,
      "to": 0.37,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 2,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.1165,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.66,
      "to": 4.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.111,
      "to": 0.106,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.059,
      "to": 0.0434,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.059,
      "to": 0.0434,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k3:batch",
      "field": "input",
      "from": 2.28,
      "to": 1.084,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k3:batch",
      "field": "output",
      "from": 11.4,
      "to": 6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k3:batch",
      "field": "cacheRead",
      "from": 0.228,
      "to": 0.267,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k3:batch",
      "field": "maxOutput",
      "from": 16384,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1539,
      "to": 0.1567,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10.5539,
      "to": 10.5448,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.45,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2.7,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9483,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.8966,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079025,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 384000,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.5,
      "to": 0.532,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 2.5,
      "to": 3.325,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.209,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k2.5",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "moonshotai/kimi-k2.5",
      "field": "expires",
      "from": null,
      "to": "2026-11-18",
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.012,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.044,
      "to": 0.087,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.011,
      "to": 0.021,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "input",
      "from": 0.0509,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "output",
      "from": 0.335,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "maxOutput",
      "from": 72000,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-08",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "expires",
      "from": "2026-11-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.37,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 1.5,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.125,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.106,
      "to": 0.097,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "moonshotai/kimi-k3:batch",
      "field": "input",
      "from": 1.084,
      "to": 0.917,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "moonshotai/kimi-k3:batch",
      "field": "cacheRead",
      "from": 0.267,
      "to": 0.226,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.37,
      "to": 0.623,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 1.5,
      "to": 1.271,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.125,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1567,
      "to": 0.1824,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 10.5448,
      "to": 9.3388,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 393216,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 235929,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.024,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.087,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.021,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.35,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.05,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.08,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": 0.025,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-09",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "meta/muse-spark-open",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.5,
      "to": 0.47,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "stepfun/step-5-preview",
      "field": "context",
      "from": 1048576,
      "to": 1000000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "input",
      "from": 0.011,
      "to": 0.112,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "output",
      "from": 0.2,
      "to": 0.336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "cacheRead",
      "from": 0.002,
      "to": 0.00336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0335,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.083,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "output",
      "from": 0.18,
      "to": 0.061,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.013,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "moonshotai/kimi-k3:batch",
      "field": "input",
      "from": 0.917,
      "to": 2.28,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "moonshotai/kimi-k3:batch",
      "field": "output",
      "from": 6,
      "to": 11.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "moonshotai/kimi-k3:batch",
      "field": "cacheRead",
      "from": 0.226,
      "to": 0.228,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "moonshotai/kimi-k3:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.623,
      "to": 0.573,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 1.271,
      "to": 1.169,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.21,
      "to": 0.194,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "~anthropic/claude-fable-latest",
      "field": "input",
      "from": 10,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "~anthropic/claude-fable-latest",
      "field": "output",
      "from": 50,
      "to": 40,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "~anthropic/claude-fable-latest",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "context",
      "from": 1050000,
      "to": 1024000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.046,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "maxOutput",
      "from": 235929,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "minimax/minimax-m2.7",
      "field": "context",
      "from": 204800,
      "to": 196608,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "minimax/minimax-m2.5",
      "field": "context",
      "from": 204800,
      "to": 200000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-4.7",
      "field": "expires",
      "from": "2026-12-31",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-4.5-air",
      "field": "input",
      "from": 0.13,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-4.5-air",
      "field": "output",
      "from": 0.85,
      "to": 1.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "z-ai/glm-4.5-air",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "input",
      "from": 0.075,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "output",
      "from": 0.2,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 26214,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "qwen/qwen3-14b",
      "field": "input",
      "from": 0.12,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "qwen/qwen3-14b",
      "field": "output",
      "from": 0.24,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "qwen/qwen3-14b",
      "field": "maxOutput",
      "from": 16384,
      "to": 36864,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.59,
      "to": 0.71,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.79,
      "to": 0.71,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": 0.295,
      "to": 0.71,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 32768,
      "to": 115200,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 65536,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 65536,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-10",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 65536,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "meta/muse-spark-open",
      "field": "maxOutput",
      "from": 131072,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0335,
      "to": 0.0399,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.083,
      "to": 0.0784,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0399,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0784,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.03,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.013,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "qwen/qwen3.8-27b",
      "field": "context",
      "from": 1024000,
      "to": 1048575,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.006,
      "to": 0.007,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.573,
      "to": 0.527,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 1.169,
      "to": 1.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.194,
      "to": 0.178,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.091,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.182,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.0182,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 1.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 4.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.247,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "mancer/weaver",
      "field": "input",
      "from": 0.4,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "mancer/weaver",
      "field": "output",
      "from": 0.75,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "mancer/weaver",
      "field": "cacheRead",
      "from": 0.4,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "undi95/remm-slerp-l2-13b",
      "field": "input",
      "from": 0.35,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "undi95/remm-slerp-l2-13b",
      "field": "output",
      "from": 0.65,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "undi95/remm-slerp-l2-13b",
      "field": "cacheRead",
      "from": 0.35,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.042,
      "to": 0.047,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 9.3388,
      "to": 11.0055,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.887226,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.774452,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.073935,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "nvidia/nemotron-3-super-120b-a12b",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.3,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 1.2,
      "to": 1.08,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.027,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 58982,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-image",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-pro",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-pro:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-mini",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-mini:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-nano",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/gpt-5-nano:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/o3-pro",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/o3",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "openai/o3:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-11",
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.887226,
      "to": 0.875394,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.774452,
      "to": 1.750788,
      "source": "openrouter"
    },
    {
      "at": "2026-11-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.073935,
      "to": 0.07295,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.006,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.5,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.006,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.051,
      "to": 0.022,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.567,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.25,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.45,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 2,
      "to": 1.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.118,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 4,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 20,
      "to": 22,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.4,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.527,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.178,
      "to": 0.118,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.875394,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.750788,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.07295,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.33,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.18,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.247,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.17,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.25,
      "to": 0.087,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": null,
      "to": 0.053,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "maxOutput",
      "from": 235929,
      "to": 40960,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.03,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.13,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 2,
      "to": 0.2375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 10,
      "to": 8.7856,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.011,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.2,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "cacheRead",
      "from": 0.002,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.022,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.4,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.004,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.047,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "output",
      "from": 0.061,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.35,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 1.075,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.118,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.35,
      "to": 0.322,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 1.075,
      "to": 0.989,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.118,
      "to": 0.109,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.892272,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.784544,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.074356,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.08,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.046,
      "to": 0.049,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.059,
      "to": 0.162,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.087,
      "to": 0.238,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.053,
      "to": 0.146,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.018,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.09,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3-14b",
      "field": "input",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3-14b",
      "field": "output",
      "from": 0.22,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3-14b",
      "field": "maxOutput",
      "from": 36864,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~google/gemini-flash-latest",
      "field": "input",
      "from": 0.75,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~google/gemini-flash-latest",
      "field": "output",
      "from": 3.75,
      "to": 7.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "~google/gemini-flash-latest",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.892272,
      "to": 0.888966,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.784544,
      "to": 1.777932,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074356,
      "to": 0.074081,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.162,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.238,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.146,
      "to": 0.081,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.532,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 3.325,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": 0.209,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k2.5",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-12",
      "id": "moonshotai/kimi-k2.5",
      "field": "expires",
      "from": "2026-11-18",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.7856,
      "to": 8.4114,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.19,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "meta/muse-spark-open",
      "field": "maxOutput",
      "from": 262144,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.022,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.4,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.004,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.0699,
      "to": 0.084,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 1.4,
      "to": 3.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.0689,
      "to": 0.079,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.888966,
      "to": 0.95526,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.777932,
      "to": 1.91052,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.074081,
      "to": 0.079605,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "input",
      "from": 0.48,
      "to": 0.435,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "output",
      "from": 1.8,
      "to": 0.87,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "cacheRead",
      "from": 0.096,
      "to": 0.0036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "maxOutput",
      "from": 235929,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.28,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.049,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "maxOutput",
      "from": 128000,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.09,
      "to": 0.071,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.132,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.081,
      "to": 0.064,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "input",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.2375,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.4114,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.15,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.322,
      "to": 0.347,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 0.989,
      "to": 1.068,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.109,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.95526,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.91052,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.079605,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 384000,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.071,
      "to": 0.167,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.105,
      "to": 0.245,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.064,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 1.08,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.027,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m2.5",
      "field": "context",
      "from": 200000,
      "to": 198000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 128000,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "stepfun/step-3.5-flash",
      "field": "expires",
      "from": null,
      "to": "2026-11-15",
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "qwen/qwen3-vl-30b-a3b-thinking",
      "field": "expires",
      "from": null,
      "to": "2026-11-15",
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "tencent/hunyuan-a13b-instruct",
      "field": "expires",
      "from": null,
      "to": "2026-11-15",
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.32,
      "to": 0.2574,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 0.89,
      "to": 1.0287,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16384,
      "to": 16000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "input",
      "from": 0.05,
      "to": 0.0509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "output",
      "from": 0.33,
      "to": 0.335,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "maxOutput",
      "from": 117964,
      "to": 72000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-13",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "expires",
      "from": null,
      "to": "2026-11-20",
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.0507,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.2028,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.001014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.8-27b",
      "field": "context",
      "from": 1048575,
      "to": 1024000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 4.4,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 22,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.44,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.347,
      "to": 0.322,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 1.068,
      "to": 0.989,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.117,
      "to": 0.109,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.167,
      "to": 0.136,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.245,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.122,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.136,
      "to": 0.169,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.2,
      "to": 0.249,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.122,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "particle-ai/particle-1",
      "field": "input",
      "from": 0.05,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.169,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.249,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.152,
      "to": 0.153,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 131072,
      "to": 182476,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.1",
      "field": "expires",
      "from": null,
      "to": "2026-11-20",
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.17,
      "to": 0.089,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.25,
      "to": 0.131,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.153,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-r1-0528",
      "field": "input",
      "from": 0.5,
      "to": 0.571,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-r1-0528",
      "field": "output",
      "from": 2.15,
      "to": 2.286,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-r1-0528",
      "field": "cacheRead",
      "from": 0.35,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "deepseek/deepseek-r1-0528",
      "field": "maxOutput",
      "from": 32768,
      "to": 32000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.089,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.131,
      "to": 0.122,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "input",
      "from": 0.322,
      "to": 0.347,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "output",
      "from": 0.989,
      "to": 1.068,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "z-ai/glm-5.2:batch",
      "field": "cacheRead",
      "from": 0.109,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.083,
      "to": 0.067,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.122,
      "to": 0.098,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.074,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.067,
      "to": 0.077,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.098,
      "to": 0.113,
      "source": "openrouter"
    },
    {
      "at": "2026-11-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.069,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0434,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.3,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 4,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 20,
      "to": 22,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.4,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.077,
      "to": 0.095,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.113,
      "to": 0.139,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.069,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.6,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 2.2,
      "to": 1.75,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 2,
      "to": 0.2375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 10,
      "to": 8.4114,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "input",
      "from": 0.7,
      "to": 0.346,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "output",
      "from": 6,
      "to": 4.41,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.15,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "cacheRead",
      "from": 0.004,
      "to": 0.002,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.45,
      "to": 0.347,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 2,
      "to": 1.068,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.095,
      "to": 0.169,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.139,
      "to": 0.249,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.085,
      "to": 0.152,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.2375,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.4114,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "input",
      "from": 0.346,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "output",
      "from": 4.41,
      "to": 6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "cacheRead",
      "from": 0.111,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.038,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.5,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.007,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.045,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.25,
      "to": 0.336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "cacheRead",
      "from": 0.002,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.47,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "maxOutput",
      "from": 943718,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.038,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.007,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.25,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.347,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 1.068,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.117,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.06,
      "to": 0.0434,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.18,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.169,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.249,
      "to": 0.103,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.152,
      "to": 0.063,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.03,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 117964,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-r1-0528",
      "field": "input",
      "from": 0.571,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-r1-0528",
      "field": "output",
      "from": 2.286,
      "to": 2.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-r1-0528",
      "field": "cacheRead",
      "from": null,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-15",
      "id": "deepseek/deepseek-r1-0528",
      "field": "maxOutput",
      "from": 32000,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 2,
      "to": 0.2403,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 10,
      "to": 8.4023,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.02,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.108,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.007,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 384000,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.038,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.336,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "meta/muse-wonder",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.02,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.108,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.007,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0507,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.2028,
      "to": 0.42,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.001014,
      "to": 0.0042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.15,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.084,
      "to": 0.0699,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 3.6,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.079,
      "to": 0.0689,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0434,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.3,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 4.4,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 22,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.44,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.07,
      "to": 0.106,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.103,
      "to": 0.155,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.063,
      "to": 0.095,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.6,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3.6,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 64000,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.27,
      "to": 0.295,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 0.95,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 32768,
      "to": 176947,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-4.5-air",
      "field": "input",
      "from": 0.2,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-4.5-air",
      "field": "output",
      "from": 1.1,
      "to": 0.85,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-4.5-air",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen4-max",
      "field": "input",
      "from": 1.5,
      "to": 1.425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen4-max",
      "field": "output",
      "from": 4.5,
      "to": 4.275,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen4-max",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.07125,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen4-max",
      "field": "maxOutput",
      "from": 393216,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "input",
      "from": 0.7,
      "to": 0.378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "output",
      "from": 6,
      "to": 5.672,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.121,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.15,
      "to": 0.317,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "cacheRead",
      "from": 0.004,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3-prime",
      "field": "input",
      "from": 2.8,
      "to": 1.68,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3-prime",
      "field": "output",
      "from": 8.8,
      "to": 5.28,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "z-ai/glm-5.3-prime",
      "field": "cacheRead",
      "from": 0.56,
      "to": 0.336,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "anthropic/claude-fable-5.1",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "ibm-granite/granite-4.2-8b",
      "field": "output",
      "from": 0.25,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.106,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.155,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-16",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.095,
      "to": 0.153,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "input",
      "from": 0.378,
      "to": 0.372,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "output",
      "from": 5.672,
      "to": 5.583,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k3.1-pro:batch",
      "field": "cacheRead",
      "from": 0.121,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.317,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "output",
      "from": 0.18,
      "to": 0.069,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.45,
      "to": 0.281,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 2,
      "to": 1.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.062,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "context",
      "from": 262144,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.3,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 1.2,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.6,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.4,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "maxOutput",
      "from": 182520,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.17,
      "to": 0.102,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.25,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.153,
      "to": 0.092,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.075,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.3,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 65536,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "thinkingmachines/inkling-2-small:free",
      "field": "expires",
      "from": null,
      "to": "2026-11-19",
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "~openai/gpt-astra-latest",
      "field": "input",
      "from": 10,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "~openai/gpt-astra-latest",
      "field": "output",
      "from": 50,
      "to": 40,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "~openai/gpt-astra-latest",
      "field": "cacheRead",
      "from": 1,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.14,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.42,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.0042,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.6,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3.5,
      "to": 3.75,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3-5",
      "field": "expires",
      "from": null,
      "to": "2027-01-31",
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.102,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.15,
      "to": 0.155,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.092,
      "to": 0.095,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3.1",
      "field": "input",
      "from": 0.4,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3.1",
      "field": "output",
      "from": 2,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3.1",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.03,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.13,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "output",
      "from": 0.3,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "cacheRead",
      "from": 0.01,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "maxOutput",
      "from": 26214,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3",
      "field": "input",
      "from": 0.4,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3",
      "field": "output",
      "from": 2,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "mistralai/mistral-medium-3",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-17",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.051,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.567,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "~z-ai/glm-latest",
      "field": "context",
      "from": 1048576,
      "to": 1050000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.3",
      "field": "context",
      "from": 1048576,
      "to": 1050000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.15,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.875,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.105,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.155,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.095,
      "to": 0.153,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.26,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.6,
      "to": 2.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.055,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.09,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.35,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "openai/gpt-6.2-sol-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.036,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.036,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.0015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.051,
      "to": 0.0507,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.567,
      "to": 0.2028,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.001014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0399,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0784,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "~z-ai/glm-latest",
      "field": "context",
      "from": 1050000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.3",
      "field": "context",
      "from": 1050000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.007,
      "to": 0.62,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 6.8,
      "to": 2.42,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.7,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3.75,
      "to": 3.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.17,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "input",
      "from": 0.435,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "output",
      "from": 0.87,
      "to": 1.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "cacheRead",
      "from": 0.0036,
      "to": 0.096,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "context",
      "from": 1024000,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "xiaomi/mimo-v2.5-pro",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 182476,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "z-ai/glm-5.1",
      "field": "expires",
      "from": "2026-11-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.17,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.25,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.153,
      "to": 0.128,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-r1-0528",
      "field": "input",
      "from": 0.5,
      "to": 0.571,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-r1-0528",
      "field": "output",
      "from": 2.15,
      "to": 2.286,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-r1-0528",
      "field": "cacheRead",
      "from": 0.35,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "deepseek/deepseek-r1-0528",
      "field": "maxOutput",
      "from": 32768,
      "to": 32000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-18",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemini-4-neon",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.2403,
      "to": 0.253,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.4023,
      "to": 8.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.3,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0507,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.2028,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.001014,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "meta/muse-spark-1.3",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0434,
      "to": 0.047,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.06,
      "to": 0.047,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.18,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.62,
      "to": 0.007,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 2.42,
      "to": 6.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 1.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 3.74,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.142,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.21,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.128,
      "to": 0.153,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.3,
      "to": 0.195,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.4,
      "to": 1.56,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": 0.04,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 128000,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.0015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.0507,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.2028,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.001014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "meta/muse-spark-1.3",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.047,
      "to": 0.04664,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.3,
      "to": 0.13992,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.001484,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.047,
      "to": 0.062,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.007,
      "to": 0.62,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 6.8,
      "to": 2.42,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.6,
      "to": 0.66,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.153,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "qwen/qwen3.5-9b",
      "field": "maxOutput",
      "from": 40960,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.66,
      "to": 0.65,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.035,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.15,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.0015,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "openai/gpt-6.2-sol-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.0999,
      "to": 0.1211,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.0999,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.035,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.15,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0015,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.111,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.44,
      "to": 7.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.097,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1824,
      "to": 0.1805,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-19",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 64000,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-6.2-astra-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-6.2-sol-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "input",
      "from": 0.036,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "output",
      "from": 0.15,
      "to": 0.149,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017:batch",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.0029,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1211,
      "to": 0.2565,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0507,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.2028,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.001014,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "input",
      "from": 0.112,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "output",
      "from": 0.336,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "cacheRead",
      "from": 0.00336,
      "to": 0.004,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "field": "maxOutput",
      "from": 131072,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0399,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0784,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "input",
      "from": 0.024,
      "to": 0.023,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "output",
      "from": 0.069,
      "to": 0.068,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.009,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3-flash:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3:batch",
      "field": "input",
      "from": 0.281,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3:batch",
      "field": "output",
      "from": 1.25,
      "to": 1.249,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3:batch",
      "field": "cacheRead",
      "from": 0.062,
      "to": 0.061,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-5.3:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.18,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 7.8,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.04664,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.13992,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.001484,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.062,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.3,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.135,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.65,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3.5,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.195,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 1.56,
      "to": 2.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.15,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.6,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.075,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-120b",
      "field": "maxOutput",
      "from": 65536,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-6.2-astra",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "particle-ai/particle-1",
      "field": "input",
      "from": 0.06,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "particle-ai/particle-1",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.045,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.135,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "xiaomi/mimo-v2.6-flash",
      "field": "context",
      "from": 1050000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "xiaomi/mimo-v2.6-pro",
      "field": "context",
      "from": 1050000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2565,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "input",
      "from": 0.44,
      "to": 0.2156,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "output",
      "from": 1.32,
      "to": 0.6468,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "cacheRead",
      "from": 0.014,
      "to": 0.00686,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "maxOutput",
      "from": 943717,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.2,
      "to": 1.96,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.06,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.18,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0014,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 384000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.14,
      "to": 0.0443,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.23,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.135,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m2.7",
      "field": "input",
      "from": 0.21,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m2.7",
      "field": "output",
      "from": 0.84,
      "to": 1.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m2.7",
      "field": "cacheRead",
      "from": 0.042,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "minimax/minimax-m2.7",
      "field": "maxOutput",
      "from": 176947,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.26,
      "to": 0.195,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.6,
      "to": 1.56,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.055,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.018,
      "to": 0.017,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.09,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.009,
      "to": 0.0085,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-chat-v3-0324",
      "field": "input",
      "from": 0.29,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-chat-v3-0324",
      "field": "output",
      "from": 1.14,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-chat-v3-0324",
      "field": "cacheRead",
      "from": 0.11,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "deepseek/deepseek-chat-v3-0324",
      "field": "maxOutput",
      "from": 115200,
      "to": 147456,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.16,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "input",
      "from": 0.0509,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "output",
      "from": 0.335,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "maxOutput",
      "from": 72000,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-20",
      "id": "meta-llama/llama-3.2-3b-instruct",
      "field": "expires",
      "from": "2026-11-20",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.036,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.5,
      "to": 0.47,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "maxOutput",
      "from": 235929,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.0498,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.1992,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.000996,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.19,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 3.74,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.6,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.295,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 1.2,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 176947,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "input",
      "from": 0.15,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "output",
      "from": 0.6,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.1,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.4,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "maxOutput",
      "from": 131072,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-11-21",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1805,
      "to": 0.1824,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.06,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.96,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.059,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 235929,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.58,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy3",
      "field": "maxOutput",
      "from": 128000,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 1.19,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 3.74,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.195,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 1.56,
      "to": 2.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "gryphe/mythomax-l2-13b",
      "field": "input",
      "from": 0.08,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "gryphe/mythomax-l2-13b",
      "field": "output",
      "from": 0.11,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "gryphe/mythomax-l2-13b",
      "field": "cacheRead",
      "from": null,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "gryphe/mythomax-l2-13b",
      "field": "maxOutput",
      "from": 3686,
      "to": 7372,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "particle-ai/particle-1",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.253,
      "to": 0.2403,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.8,
      "to": 8.4023,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.19,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 3.74,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.6,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.4,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 1.75,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.017,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.085,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-11-22",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.0085,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "inclusionai/ling-3.1-flash",
      "field": "context",
      "from": 1000000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 8,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "anthropic/claude-fable-5.1",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0784,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0784,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.044,
      "to": 0.0434,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.132,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.0014,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0443,
      "to": 0.0434,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "nvidia/nemotron-3.5-content-safety",
      "field": "expires",
      "from": null,
      "to": "2026-11-30",
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.9,
      "to": 0.7,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.09,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.36,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": null,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": 0.04,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.001,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.036,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.001,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~openai/gpt-astra-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~openai/gpt-sol-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0498,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.1992,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.000996,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.834,
      "to": 0.7506,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.501,
      "to": 2.2509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.0378,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0399,
      "to": 0.0475,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.074,
      "to": 0.0729,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0399,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.074,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 1.32,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 3.96,
      "to": 4.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.044,
      "to": 0.097,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "thinkingmachines/inkling",
      "field": "context",
      "from": 524288,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.3,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-11-23",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "openai/gpt-6.2-astra",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "openai/gpt-6.2-sol-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.03,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.2,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~unbiased/pareto-latest",
      "field": "input",
      "from": 0.8,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~unbiased/pareto-latest",
      "field": "output",
      "from": 3.2,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~unbiased/pareto-latest",
      "field": "cacheRead",
      "from": 0.03,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~unbiased/pareto-latest",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~unbiased/pareto-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.06,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.18,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.012,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.0999,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 5,
      "to": 4.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.0999,
      "to": 0.097,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.03,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.2,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~openai/gpt-luna-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 1.2,
      "to": 0.42,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.0042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "meta/muse-spark-1.3",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy4-preview",
      "field": "input",
      "from": 0.7506,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy4-preview",
      "field": "output",
      "from": 2.2509,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy4-preview",
      "field": "cacheRead",
      "from": 0.0378,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0475,
      "to": 0.0356,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0729,
      "to": 0.0815,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.38,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "input",
      "from": 0.2156,
      "to": 0.44,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "output",
      "from": 0.6468,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "cacheRead",
      "from": 0.00686,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "maxOutput",
      "from": 262144,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0434,
      "to": 0.047,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0434,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.3,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.14,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.58,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "tencent/hy3",
      "field": "maxOutput",
      "from": 235929,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "stepfun/step-3.7-flash",
      "field": "context",
      "from": 262144,
      "to": 256000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.7,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9,
      "to": 0.888188,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5,
      "to": 1.5082,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.17,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.45,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3,
      "to": 3.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 81920,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m2.5",
      "field": "input",
      "from": 0.27,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m2.5",
      "field": "output",
      "from": 0.95,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m2.5",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m2.5",
      "field": "context",
      "from": 198000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "minimax/minimax-m2.5",
      "field": "maxOutput",
      "from": 32768,
      "to": 58982,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-4.7-flash",
      "field": "context",
      "from": 200000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-4.6v",
      "field": "cacheRead",
      "from": 0.055,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-4.5-air",
      "field": "input",
      "from": 0.13,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-4.5-air",
      "field": "output",
      "from": 0.85,
      "to": 1.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "z-ai/glm-4.5-air",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "google/gemini-2.5-flash",
      "field": "expires",
      "from": null,
      "to": "2026-12-01",
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "google/gemini-2.5-pro",
      "field": "expires",
      "from": null,
      "to": "2026-12-01",
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.02,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.04,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-11-26",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "openai/gpt-6.2-astra-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "particle-ai/particle-1",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "particle-ai/particle-1:free",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.111,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 4.44,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.097,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.12,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.38,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 943717,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "input",
      "from": 0.44,
      "to": 0.2156,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "output",
      "from": 1.32,
      "to": 0.6468,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.00686,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "maxOutput",
      "from": 393216,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.035,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.5,
      "to": 1.96,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.0175,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.111,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.44,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.097,
      "to": 0.0999,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.35,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 1.5,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.06,
      "to": 0.047,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.18,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 2.5,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": 0.15,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "maxOutput",
      "from": 235929,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "z-ai/glm-4.6",
      "field": "context",
      "from": 204800,
      "to": 202752,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": 0.02,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.16,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "input",
      "from": 0.71,
      "to": 0.59,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "output",
      "from": 0.71,
      "to": 0.79,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "cacheRead",
      "from": 0.71,
      "to": 0.295,
      "source": "openrouter"
    },
    {
      "at": "2026-11-27",
      "id": "meta-llama/llama-3.3-70b-instruct",
      "field": "maxOutput",
      "from": 115200,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.075,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.3,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "thinkingmachines/inkling-2-small",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "thinkingmachines/inkling-2-small",
      "field": "output",
      "from": 1,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.3,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.47,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.14,
      "to": 0.051,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.42,
      "to": 0.567,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.0042,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "context",
      "from": 1048576,
      "to": 1000000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "maxOutput",
      "from": 65536,
      "to": 900000,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.07,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.047,
      "to": 0.04532,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.3,
      "to": 0.13596,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.001442,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.047,
      "to": 0.0456,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "openai/gpt-5.6-terra-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.888188,
      "to": 0.40067,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5082,
      "to": 1.5509,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.1,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.25,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": null,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "qwen/qwen3.5-9b",
      "field": "maxOutput",
      "from": 235929,
      "to": 40960,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": 0.04,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-11-28",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.2403,
      "to": 0.253,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.4023,
      "to": 8.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.3,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.62,
      "to": 0.007,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 2.42,
      "to": 6.8,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.2,
      "to": 2.15,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1824,
      "to": 0.1453,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 11.0055,
      "to": 12.2894,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.40067,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5509,
      "to": 1.5069,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.23,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.03,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 117964,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-r1-0528",
      "field": "input",
      "from": 0.571,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-r1-0528",
      "field": "output",
      "from": 2.286,
      "to": 2.18,
      "source": "openrouter"
    },
    {
      "at": "2026-11-29",
      "id": "deepseek/deepseek-r1-0528",
      "field": "maxOutput",
      "from": 32000,
      "to": 147456,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.34,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943717,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.0699,
      "to": 0.0698,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 1.4,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.0689,
      "to": 0.0703,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~z-ai/glm-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.05,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.04532,
      "to": 0.0456,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.13596,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.001442,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.89,
      "to": 0.888188,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.085,
      "to": 0.067,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.125,
      "to": 0.098,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.0765,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.6,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 2.2,
      "to": 1.75,
      "source": "openrouter"
    },
    {
      "at": "2026-11-30",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "tencent/hy4-flash",
      "field": "input",
      "from": 0.035,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "tencent/hy4-flash",
      "field": "output",
      "from": 0.1405,
      "to": 0.281,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "tencent/hy4-flash",
      "field": "cacheRead",
      "from": 0.0015,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.001,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.3,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "output",
      "from": 0.45,
      "to": 0.47,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "nvidia/nemotron-3.5-super-vl",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "stepfun/step-5-preview",
      "field": "context",
      "from": 1000000,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "stepfun/step-5-preview",
      "field": "maxOutput",
      "from": 64000,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "upstage/solar-mini4",
      "field": "expires",
      "from": null,
      "to": "2026-12-03",
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "openai/gpt-6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.036,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.5,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.001,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.105,
      "to": 0.0356,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.34,
      "to": 0.0815,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.0999,
      "to": 0.111,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 5,
      "to": 4.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.0999,
      "to": 0.097,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 6.8,
      "to": 5.8,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "input",
      "from": 0.6,
      "to": 0.63,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "output",
      "from": 3,
      "to": 3.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "moonshotai/kimi-k2.7-code",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5069,
      "to": 1.5082,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.255,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.0425,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.067,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.098,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": 0.02,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.16,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "sao10k/l3.1-euryale-70b",
      "field": "expires",
      "from": null,
      "to": "2026-12-01",
      "source": "openrouter"
    },
    {
      "at": "2026-12-01",
      "id": "sao10k/l3-lunaris-8b",
      "field": "expires",
      "from": null,
      "to": "2026-12-01",
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-carbon-latest",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-carbon-latest",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-carbon-latest",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon:batch",
      "field": "input",
      "from": 1,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon:batch",
      "field": "output",
      "from": 5,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-carbon:batch",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon:batch",
      "field": "input",
      "from": 1,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon:batch",
      "field": "output",
      "from": 5,
      "to": 10,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "google/gemini-4-argon:batch",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 5,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0356,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0815,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.07,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.2,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 235929,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-terra-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "input",
      "from": 4,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "output",
      "from": 20,
      "to": 30,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro",
      "field": "cacheRead",
      "from": 0.4,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "input",
      "from": 2,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "output",
      "from": 10,
      "to": 15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol-pro:batch",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 4,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 20,
      "to": 30,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.4,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "input",
      "from": 2,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "output",
      "from": 10,
      "to": 15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-5.6-sol:batch",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-pro-latest",
      "field": "input",
      "from": 2,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-pro-latest",
      "field": "output",
      "from": 10,
      "to": 20,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "~google/gemini-pro-latest",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.32,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 3.2,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": null,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.09,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.18,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "input",
      "from": 0.075,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "output",
      "from": 0.3,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "moonshotai/kimi-k2-0905",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.05,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.25,
      "to": 0.187,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.075,
      "to": 0.17,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.3,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "microsoft/phi-4",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-02",
      "id": "sao10k/l3-lunaris-8b",
      "field": "expires",
      "from": "2026-12-01",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "input",
      "from": 0.5,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "output",
      "from": 1,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-ember",
      "field": "maxOutput",
      "from": 943718,
      "to": 524288,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-ember",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.0999,
      "to": 0.2475,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.0999,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.567,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 0.0698,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 1.32,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.0703,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.0699,
      "to": 0.0697,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.111,
      "to": 0.2475,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.3,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.097,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.3,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 1.2,
      "to": 1.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-glimmer-30b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0456,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.27,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.89,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash",
      "field": "input",
      "from": 0.12,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash",
      "field": "output",
      "from": 0.17,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash",
      "field": "cacheRead",
      "from": 0.024,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-v4-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.6,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 3,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": null,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "moonshotai/kimi-k2.5",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "moonshotai/kimi-k2.5",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "z-ai/glm-4.7",
      "field": "context",
      "from": 204800,
      "to": 202752,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-r1-0528",
      "field": "output",
      "from": 2.18,
      "to": 2.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-r1-0528",
      "field": "cacheRead",
      "from": null,
      "to": 0.35,
      "source": "openrouter"
    },
    {
      "at": "2026-12-03",
      "id": "deepseek/deepseek-r1-0528",
      "field": "maxOutput",
      "from": 147456,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "stepfun/step-5",
      "field": "context",
      "from": 1000000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "input",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "context",
      "from": 1048576,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "ricursiveai/ripple-65b-preview",
      "field": "maxOutput",
      "from": 131072,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.225,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2475,
      "to": 0.2941,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.29,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.051,
      "to": 0.0505,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.2475,
      "to": 0.2941,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.25,
      "to": 0.29,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.05,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 943718,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "sakana/sakana-namazu",
      "field": "input",
      "from": 0.95,
      "to": 1.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "sakana/sakana-namazu",
      "field": "output",
      "from": 4,
      "to": 6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "sakana/sakana-namazu",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 1.1,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "meta/muse-glimmer-30b",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.13,
      "to": 0.0458,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.23,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.125,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "mistralai/mistral-medium-3-5:batch",
      "field": "expires",
      "from": null,
      "to": "2027-01-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.12,
      "to": 0.116,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.9,
      "to": 0.867,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.108,
      "to": 0.104,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.888188,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-12-04",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5082,
      "to": 1.5069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "stepfun/step-5",
      "field": "maxOutput",
      "from": 64000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "tencent/hy4",
      "field": "input",
      "from": 0.417,
      "to": 0.834,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "tencent/hy4",
      "field": "output",
      "from": 1.2505,
      "to": 2.501,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "tencent/hy4",
      "field": "cacheRead",
      "from": 0.021,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "tencent/hy4",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "meta/muse-wonder",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "openai/gpt-6-sol",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.2941,
      "to": 0.1307,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.29,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0505,
      "to": 0.0503,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.2941,
      "to": 0.1307,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.29,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0456,
      "to": 0.0458,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 16,
      "to": 15.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.116,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.867,
      "to": 0.878,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.104,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.89,
      "to": 0.52404,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5069,
      "to": 1.5639,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "moonshotai/kimi-k2.6",
      "field": "input",
      "from": 0.65,
      "to": 0.95,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "moonshotai/kimi-k2.6",
      "field": "output",
      "from": 3.41,
      "to": 4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "moonshotai/kimi-k2.6",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.255,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0425,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.085,
      "to": 0.079,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.125,
      "to": 0.116,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.0765,
      "to": 0.071,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "amazon/nova-2-lite-v1",
      "field": "input",
      "from": 0.3,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "amazon/nova-2-lite-v1",
      "field": "output",
      "from": 2.5,
      "to": 2.75,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v3.2",
      "field": "input",
      "from": 0.26,
      "to": 0.259,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.38,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.13,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "openai/gpt-oss-120b",
      "field": "input",
      "from": 0.03,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "openai/gpt-oss-120b",
      "field": "output",
      "from": 0.187,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "openai/gpt-oss-120b",
      "field": "cacheRead",
      "from": 0.03,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "gryphe/mythomax-l2-13b",
      "field": "input",
      "from": 0.3,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "gryphe/mythomax-l2-13b",
      "field": "output",
      "from": 0.5,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "gryphe/mythomax-l2-13b",
      "field": "cacheRead",
      "from": 0.2,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "gryphe/mythomax-l2-13b",
      "field": "context",
      "from": 8192,
      "to": 4096,
      "source": "openrouter"
    },
    {
      "at": "2026-12-05",
      "id": "gryphe/mythomax-l2-13b",
      "field": "maxOutput",
      "from": 7372,
      "to": 3686,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.8,
      "to": 8.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0458,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.27,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.117,
      "to": 0.107,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.878,
      "to": 0.805,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.105,
      "to": 0.097,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.52404,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5639,
      "to": 1.5069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.079,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.116,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.071,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "openai/gpt-oss-20b",
      "field": "input",
      "from": 0.17,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "openai/gpt-oss-20b",
      "field": "output",
      "from": 0.36,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "openai/gpt-oss-20b",
      "field": "cacheRead",
      "from": 0.09,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "openai/gpt-oss-20b",
      "field": "maxOutput",
      "from": 65536,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.2574,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 1.0287,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-12-06",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16000,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1307,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "tencent/hy4-preview",
      "field": "maxOutput",
      "from": 64000,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.0356,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.5,
      "to": 0.0815,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.1307,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 5,
      "to": 5.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 30,
      "to": 33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.5,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.107,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.805,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.097,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v3.2",
      "field": "input",
      "from": 0.259,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.8,
      "to": 0.42,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.028,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "deepseek/deepseek-v3.2",
      "field": "maxOutput",
      "from": 147456,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.45,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": 0.04,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-07",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "stealth/tinsel-alpha",
      "field": "expires",
      "from": null,
      "to": "2026-12-08",
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "inclusionai/lingsante-3.1-air-vl",
      "field": "input",
      "from": 0.06,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "inclusionai/lingsante-3.1-air-vl",
      "field": "output",
      "from": 0.18,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "inclusionai/lingsante-3.1-air-vl",
      "field": "cacheRead",
      "from": 0.012,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "input",
      "from": 0.25,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "output",
      "from": 0.5,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "xiaomi/mimo-v2.6-flash-mopd",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.06,
      "to": 0.02475,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.24,
      "to": 0.099,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.012,
      "to": 0.01176,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "meta/muse-ember",
      "field": "maxOutput",
      "from": 524288,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "meta/muse-ember",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "meta/muse-wonder",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "inclusionai/ling-3.0-flash-vl",
      "field": "expires",
      "from": null,
      "to": "2026-12-15",
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0356,
      "to": 0.0399,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0815,
      "to": 0.0784,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0356,
      "to": 0.0399,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0815,
      "to": 0.0784,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "context",
      "from": 262144,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "~x-ai/grok-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.5,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.15,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "mistralai/mistral-medium-3-5",
      "field": "expires",
      "from": "2027-01-31",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "mistralai/mistral-medium-3-5:batch",
      "field": "expires",
      "from": "2027-01-31",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2,
      "to": 2.43,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.04455,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.16335,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.0125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "mistralai/codestral-2508",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "mistralai/codestral-2508:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "mistralai/mistral-small-3.2-24b-instruct",
      "field": "context",
      "from": 256000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-08",
      "id": "openai/gpt-4o-2024-05-13",
      "field": "expires",
      "from": null,
      "to": "2027-01-13",
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.02475,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.099,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.01176,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "input",
      "from": 0.025,
      "to": 0.0241,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "output",
      "from": 0.1,
      "to": 0.0965,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "cacheRead",
      "from": 0.0025,
      "to": 0.006989,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "maxOutput",
      "from": 943718,
      "to": 693000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0503,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.0024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "tencent/hy4-preview",
      "field": "expires",
      "from": null,
      "to": "2026-12-09",
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.8-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.113,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.8-flash",
      "field": "output",
      "from": 0.47,
      "to": 0.382,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.8-flash",
      "field": "cacheRead",
      "from": 0.016,
      "to": 0.014,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.0399,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.0784,
      "to": 0.184,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.041,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.06,
      "to": 0.0458,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.18,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.25,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2,
      "to": 2.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.7-plus",
      "field": "input",
      "from": 0.32,
      "to": 0.2208,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.7-plus",
      "field": "output",
      "from": 1.28,
      "to": 0.8808,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.7-plus",
      "field": "cacheRead",
      "from": 0.064,
      "to": 0.0448,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.12,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.108,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.25,
      "to": 0.249,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.09462,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1:tee",
      "field": "input",
      "from": 0.85,
      "to": 0.94,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1:tee",
      "field": "output",
      "from": 2.75,
      "to": 2.95,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1:tee",
      "field": "cacheRead",
      "from": 0.085,
      "to": 0.141,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.04455,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.16335,
      "to": 0.2295,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0125,
      "to": 0.03825,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "input",
      "from": 0.045,
      "to": 0.0433,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "output",
      "from": 0.165,
      "to": 0.159,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "cacheRead",
      "from": 0.0045,
      "to": 0.011691,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "openai/gpt-5.4-pro",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "input",
      "from": 0.07,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "output",
      "from": 0.28,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.05,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": 0.02,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen4-35b-a3b",
      "field": "input",
      "from": 0.06,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen4-35b-a3b",
      "field": "output",
      "from": 0.36,
      "to": 0.144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen4-35b-a3b",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.0012,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "amazon/ergo-1.0:tee",
      "field": "cacheRead",
      "from": 0.025627,
      "to": 0.029453,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.3,
      "to": 0.1294,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "~z-ai/glm-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "output",
      "from": 1.25,
      "to": 1.44,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.3,
      "to": 0.1294,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "input",
      "from": 0.0458,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "output",
      "from": 0.27,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-flash-0731",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling",
      "field": "input",
      "from": 1,
      "to": 1.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling",
      "field": "output",
      "from": 4.05,
      "to": 5.0625,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "thinkingmachines/inkling",
      "field": "cacheRead",
      "from": 0.17,
      "to": 0.2125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.1,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.89,
      "to": 0.666,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5069,
      "to": 1.5639,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 0.9394,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 2.9524,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.17446,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.04455,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.2295,
      "to": 0.16335,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.03825,
      "to": 0.0125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "input",
      "from": 0.0433,
      "to": 0.0498,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "cacheRead",
      "from": 0.011691,
      "to": 0.013446,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-31b-it:tee",
      "field": "input",
      "from": 0.096,
      "to": 0.1104,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "google/gemma-4-31b-it:tee",
      "field": "cacheRead",
      "from": 0.05664,
      "to": 0.065136,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.085,
      "to": 0.081,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.125,
      "to": 0.119,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.0765,
      "to": 0.073,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "output",
      "from": 1.5,
      "to": 1.725,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "input",
      "from": 0.14,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "output",
      "from": 0.8,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-09",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "inclusionai/ling-3.2-flash",
      "field": "context",
      "from": 262144,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "anthropic/claude-fable-5.2",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.02,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.2,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.0025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0399,
      "to": 0.0356,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.042,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.184,
      "to": 0.34,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.041,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.06,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.16,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 32768,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.4,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.666,
      "to": 0.5139,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.21,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.4,
      "to": 0.34,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 65024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.081,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.119,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.073,
      "to": 0.076,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "amazon/ergo-1.0:tee",
      "field": "cacheRead",
      "from": 0.029453,
      "to": 0.025627,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1294,
      "to": 0.1386,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 4.4,
      "to": 0.4158,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.13,
      "to": 0.00441,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "output",
      "from": 1.44,
      "to": 1.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.1294,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 4.4,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.132,
      "to": 0.0825,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.528,
      "to": 0.33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.033,
      "to": 0.020625,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~moonshotai/kimi-latest",
      "field": "input",
      "from": 0.1453,
      "to": 0.192,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~moonshotai/kimi-latest",
      "field": "output",
      "from": 12.2894,
      "to": 15.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "~moonshotai/kimi-latest",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.5139,
      "to": 0.61361,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5639,
      "to": 1.5157,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.04455,
      "to": 0.032878,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.16335,
      "to": 0.120553,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0125,
      "to": 0.009225,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "input",
      "from": 0.0498,
      "to": 0.0433,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "cacheRead",
      "from": 0.013446,
      "to": 0.011691,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.34,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.1,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it",
      "field": "maxOutput",
      "from": 65024,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it:tee",
      "field": "input",
      "from": 0.1104,
      "to": 0.096,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "google/gemma-4-31b-it:tee",
      "field": "cacheRead",
      "from": 0.065136,
      "to": 0.05664,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.076,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "output",
      "from": 1.725,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.5,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3.6,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 235929,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "openai/o3:batch",
      "field": "cacheRead",
      "from": 0.25,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "openai/gpt-4.1:batch",
      "field": "cacheRead",
      "from": 0.25,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "openai/gpt-4.1-mini:batch",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "openai/gpt-4o-mini:batch",
      "field": "cacheRead",
      "from": 0.0375,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-10",
      "id": "openai/gpt-4o:batch",
      "field": "cacheRead",
      "from": 0.625,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "input",
      "from": 0.2403,
      "to": 0.253,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "output",
      "from": 8.1523,
      "to": 8.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 693000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "stepfun/step-5",
      "field": "maxOutput",
      "from": 943718,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy4",
      "field": "input",
      "from": 0.834,
      "to": 0.417,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy4",
      "field": "output",
      "from": 2.501,
      "to": 1.2505,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy4",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.021,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy4",
      "field": "maxOutput",
      "from": 943718,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.02,
      "to": 0.026,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.2,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.0013,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.12,
      "to": 0.0498,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.48,
      "to": 0.1992,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.0024,
      "to": 0.000996,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.025,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.1,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 235929,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy3",
      "field": "input",
      "from": 0.0825,
      "to": 0.132,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy3",
      "field": "output",
      "from": 0.33,
      "to": 0.528,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "tencent/hy3",
      "field": "cacheRead",
      "from": 0.020625,
      "to": 0.033,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.61361,
      "to": 0.48179,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5157,
      "to": 1.5016,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "input",
      "from": 0.1,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "cacheRead",
      "from": 0.07,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3-next-80b-a3b-instruct",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "input",
      "from": 0.253,
      "to": 0.2403,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "output",
      "from": 8.1,
      "to": 8.1523,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "maxOutput",
      "from": 693000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "inclusionai/lingsante-3.1-air-vl",
      "field": "expires",
      "from": null,
      "to": "2027-01-10",
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "cacheRead",
      "from": 0.006989,
      "to": 0.011399,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "inclusionai/ling-3.2-flash",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.6,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.0075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemini-4-argon:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.1386,
      "to": 0.54912,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 0.4158,
      "to": 1.64736,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.00441,
      "to": 0.017472,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "~openai/gpt-astra-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.0498,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.1992,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.000996,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.06,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.96,
      "to": 1.35,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.059,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "input",
      "from": 0.034,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 5.5,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 33,
      "to": 30,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.55,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "anthropic/claude-opus-4.8",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.48179,
      "to": 0.51221,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5016,
      "to": 1.5862,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.23,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "input",
      "from": 0.95,
      "to": 0.65,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "output",
      "from": 4,
      "to": 3.41,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "moonshotai/kimi-k2.6",
      "field": "cacheRead",
      "from": 0.16,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "z-ai/glm-5.1:tee",
      "field": "cacheRead",
      "from": 0.141,
      "to": 0.17014,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.032878,
      "to": 0.0675,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.120553,
      "to": 0.2025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.009225,
      "to": 0.03375,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "input",
      "from": 0.0433,
      "to": 0.032,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "output",
      "from": 0.159,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "cacheRead",
      "from": 0.011691,
      "to": 0.00864,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5",
      "field": "expires",
      "from": "2026-12-11",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-mini",
      "field": "cacheRead",
      "from": 0.025,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-mini",
      "field": "maxOutput",
      "from": 128000,
      "to": 360000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-mini",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-mini",
      "field": "expires",
      "from": "2026-12-11",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-nano",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-nano",
      "field": "maxOutput",
      "from": 128000,
      "to": 360000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-nano",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openai/gpt-5-nano",
      "field": "expires",
      "from": "2026-12-11",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-11",
      "id": "openrouter/auto",
      "field": "maxOutput",
      "from": null,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen4-35b-a3b:tee",
      "field": "input",
      "from": 0.039,
      "to": 0.029,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen4-35b-a3b:tee",
      "field": "output",
      "from": 0.29,
      "to": 0.175,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen4-35b-a3b:tee",
      "field": "cacheRead",
      "from": 0.002925,
      "to": 0.00145,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "amazon/ergo-1.0:tee",
      "field": "input",
      "from": 0.765,
      "to": 0.6375,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "amazon/ergo-1.0:tee",
      "field": "output",
      "from": 2.385,
      "to": 1.9875,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "amazon/ergo-1.0:tee",
      "field": "cacheRead",
      "from": 0.025627,
      "to": 0.021356,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling-2-small",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling-2-small",
      "field": "output",
      "from": 0.5,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.045,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.25,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.0025,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.05,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.48,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-flash",
      "field": "input",
      "from": 0.113,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-flash",
      "field": "output",
      "from": 0.382,
      "to": 0.47,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-flash",
      "field": "cacheRead",
      "from": 0.014,
      "to": 0.016,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.105,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.34,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.04,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.35,
      "to": 1.96,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling",
      "field": "input",
      "from": 1.25,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling",
      "field": "output",
      "from": 5.0625,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling",
      "field": "cacheRead",
      "from": 0.2125,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "thinkingmachines/inkling",
      "field": "maxOutput",
      "from": 471859,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 0.192,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 15.9,
      "to": 7.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.182,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 5,
      "to": 5.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 30,
      "to": 33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.5,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.51221,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5862,
      "to": 1.5069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-12",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "output",
      "from": 0.3,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "minimax/minimax-m3.1-flash",
      "field": "cacheRead",
      "from": 0.0075,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.15,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.2,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.007,
      "to": 0.62,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 5.8,
      "to": 2.42,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.4,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 1.75,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "z-ai/glm-4.7",
      "field": "expires",
      "from": null,
      "to": "2026-12-31",
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "input",
      "from": 0.21,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "output",
      "from": 1.9,
      "to": 0.88,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.11,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "maxOutput",
      "from": 32768,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.085,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.125,
      "to": 0.122,
      "source": "openrouter"
    },
    {
      "at": "2026-12-13",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.0765,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "input",
      "from": 0.2403,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "output",
      "from": 8.1523,
      "to": 8.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 693000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.06,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.24,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.012,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.253,
      "to": 0.23,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.3,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.54912,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 1.64736,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.017472,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0784,
      "to": 0.0815,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.06,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.96,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.059,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 235929,
      "to": 900000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.05,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.16,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.3,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 1.2,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "meta/muse-glimmer-30b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.12,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.9,
      "to": 0.878,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.108,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.249,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-27b",
      "field": "output",
      "from": 2.43,
      "to": 3.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": 0.09462,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 65536,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 0.9394,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 2.9524,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.17446,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.083,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.122,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "openai/gpt-5.4-pro",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.45,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "output",
      "from": 3,
      "to": 3.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-14",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 81920,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~google/gemini-neon-latest",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "input",
      "from": 0.23,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.23,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.3,
      "to": 0.036,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 1.2,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.026,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.26,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0013,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 384000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~openai/gpt-sol-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~openai/gpt-terra-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~openai/gpt-luna-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.0356,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.0815,
      "to": 0.184,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.03,
      "to": 0.041,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.074,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.24,
      "to": 0.184,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.041,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-latest",
      "field": "input",
      "from": 1.2,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-latest",
      "field": "output",
      "from": 4,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~z-ai/glm-latest",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.45,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 3,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.0175,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 900000,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.7-flash",
      "field": "expires",
      "from": null,
      "to": "2027-01-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.7-flash:batch",
      "field": "expires",
      "from": null,
      "to": "2027-01-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.02,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.09,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "input",
      "from": 0.0458,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "output",
      "from": 0.27,
      "to": 0.18,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "cacheRead",
      "from": 0.035,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-v4-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.6-flash",
      "field": "expires",
      "from": null,
      "to": "2027-01-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.6-flash:batch",
      "field": "expires",
      "from": null,
      "to": "2027-01-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "moonshotai/kimi-k3",
      "field": "input",
      "from": 1.5,
      "to": 0.192,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "moonshotai/kimi-k3",
      "field": "output",
      "from": 7.5,
      "to": 15.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "moonshotai/kimi-k3",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.182,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 5.5,
      "to": 5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 33,
      "to": 30,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.55,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.7-plus",
      "field": "input",
      "from": 0.2208,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.7-plus",
      "field": "output",
      "from": 0.8808,
      "to": 1.28,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.7-plus",
      "field": "cacheRead",
      "from": 0.0448,
      "to": 0.064,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~anthropic/claude-haiku-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~openai/gpt-mini-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~anthropic/claude-sonnet-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.117,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.878,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.105,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.89,
      "to": 0.6153,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5069,
      "to": 1.5075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0675,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.2025,
      "to": 0.27,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.03375,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.085,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.125,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.0765,
      "to": 0.072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.1-flash-lite-preview",
      "field": "expires",
      "from": null,
      "to": "2026-12-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3.1-flash-image-preview",
      "field": "expires",
      "from": null,
      "to": "2026-12-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-audio",
      "field": "expires",
      "from": null,
      "to": "2027-01-20",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-audio-mini",
      "field": "expires",
      "from": null,
      "to": "2027-01-20",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-3-pro-image-preview",
      "field": "expires",
      "from": null,
      "to": "2026-12-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-2.5-flash-image",
      "field": "expires",
      "from": null,
      "to": "2027-03-15",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5",
      "field": "expires",
      "from": null,
      "to": "2027-02-09",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-5-nano",
      "field": "expires",
      "from": null,
      "to": "2027-02-09",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "anthropic/claude-opus-4.1",
      "field": "expires",
      "from": null,
      "to": "2027-01-08",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "anthropic/claude-opus-4.1:batch",
      "field": "expires",
      "from": null,
      "to": "2026-12-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "google/gemini-2.5-pro-preview",
      "field": "expires",
      "from": null,
      "to": "2026-12-28",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-4.1-mini",
      "field": "expires",
      "from": null,
      "to": "2027-01-14",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "openai/gpt-4.1-mini:batch",
      "field": "expires",
      "from": null,
      "to": "2027-01-14",
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "input",
      "from": 0.08,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "output",
      "from": 0.1,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.3,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.9,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.08,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.1,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.3,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 1.2,
      "to": 2.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.06,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.12,
      "to": 0.117,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.9,
      "to": 0.878,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.108,
      "to": 0.105,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.6153,
      "to": 0.87725,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.08,
      "to": 0.077,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.117,
      "to": 0.114,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.072,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-4.7",
      "field": "input",
      "from": 0.6,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-4.7",
      "field": "output",
      "from": 2.2,
      "to": 1.75,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-4.7",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-15",
      "id": "z-ai/glm-4.7",
      "field": "expires",
      "from": "2026-12-31",
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "meta/muse-ember-1.1:free",
      "field": "expires",
      "from": null,
      "to": "2026-12-16",
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "stepfun/step-5",
      "field": "maxOutput",
      "from": 64000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "upstage/solar-mini-4-5",
      "field": "input",
      "from": 0.01,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "upstage/solar-mini-4-5",
      "field": "output",
      "from": 0.04,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "upstage/solar-mini-4-5",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "thinkingmachines/inkling-2-small",
      "field": "input",
      "from": 0.3,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "thinkingmachines/inkling-2-small",
      "field": "output",
      "from": 1,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "meta/muse-ember",
      "field": "maxOutput",
      "from": 943718,
      "to": 524288,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "meta/muse-ember",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.036,
      "to": 0.045,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.5,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.0025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "input",
      "from": 0.55,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "output",
      "from": 2,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-pro-latest",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.15,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.6,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.006,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.042,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.184,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.041,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "~z-ai/glm-flash-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.042,
      "to": 0.074,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.184,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.041,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "input",
      "from": 0.55,
      "to": 1.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "output",
      "from": 2,
      "to": 3.96,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro-0813",
      "field": "cacheRead",
      "from": 0.3,
      "to": 0.044,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "input",
      "from": 0.117,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "output",
      "from": 0.878,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.6-35b-a3b",
      "field": "cacheRead",
      "from": 0.105,
      "to": 0.108,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.87725,
      "to": 0.5308,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5075,
      "to": 1.5604,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.22,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.4,
      "to": 0.9394,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 4.4,
      "to": 2.9524,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.26,
      "to": 0.17446,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.09,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.27,
      "to": 0.2295,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.045,
      "to": 0.03825,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.5-9b",
      "field": "input",
      "from": 0.077,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.5-9b",
      "field": "output",
      "from": 0.114,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.5-9b",
      "field": "cacheRead",
      "from": 0.07,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.14,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 81920,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-chat",
      "field": "input",
      "from": 0.32,
      "to": 0.2574,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-chat",
      "field": "output",
      "from": 0.89,
      "to": 1.0287,
      "source": "openrouter"
    },
    {
      "at": "2026-12-16",
      "id": "deepseek/deepseek-chat",
      "field": "maxOutput",
      "from": 16384,
      "to": 16000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "input",
      "from": 0.3,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "output",
      "from": 1.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "input",
      "from": 0.05,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "output",
      "from": 0.2,
      "to": 0.115,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "cacheRead",
      "from": 0.002,
      "to": 0.001,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen4-35b-a3b",
      "field": "input",
      "from": 0.024,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen4-35b-a3b",
      "field": "output",
      "from": 0.144,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen4-35b-a3b",
      "field": "cacheRead",
      "from": 0.0012,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen4-35b-a3b:tee",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen4-35b-a3b:tee",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "minimax/minimax-m4",
      "field": "context",
      "from": 1000000,
      "to": 1048576,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "amazon/ergo-1.0:tee",
      "field": "input",
      "from": 0.6375,
      "to": 1.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "amazon/ergo-1.0:tee",
      "field": "output",
      "from": 1.9875,
      "to": 5.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "amazon/ergo-1.0:tee",
      "field": "cacheRead",
      "from": 0.021356,
      "to": 0.0544,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "input",
      "from": 0.21,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "output",
      "from": 8.1,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~moonshotai/kimi-pro-latest",
      "field": "maxOutput",
      "from": 693000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "stepfun/step-5",
      "field": "maxOutput",
      "from": 943718,
      "to": 64000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "input",
      "from": 0.075,
      "to": 0.02475,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "output",
      "from": 0.3,
      "to": 0.099,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.01176,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini",
      "field": "maxOutput",
      "from": 943718,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "input",
      "from": 0.0241,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "output",
      "from": 0.0965,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "thinkingmachines/inkling-2-mini:tee",
      "field": "cacheRead",
      "from": 0.011399,
      "to": 0.02838,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "radixark/daisyrose-27b",
      "field": "input",
      "from": 0.15,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "radixark/daisyrose-27b",
      "field": "output",
      "from": 1.875,
      "to": 2.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "radixark/daisyrose-27b",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "tencent/hy4-flash",
      "field": "input",
      "from": 0.07,
      "to": 0.035,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "tencent/hy4-flash",
      "field": "output",
      "from": 0.281,
      "to": 0.1405,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "tencent/hy4-flash",
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.0015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "tencent/hy4-flash",
      "field": "maxOutput",
      "from": 65536,
      "to": 471859,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "input",
      "from": 0.21,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "output",
      "from": 8.1,
      "to": 8,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "cacheRead",
      "from": 0.18,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k3.1-pro",
      "field": "maxOutput",
      "from": 693000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "input",
      "from": 0.045,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "output",
      "from": 0.25,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "field": "cacheRead",
      "from": 0.0025,
      "to": 0.0111,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.3,
      "to": 0.125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "output",
      "from": 1,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "fireworks/ember-1",
      "field": "expires",
      "from": null,
      "to": "2027-01-19",
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.3,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 1.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.018,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest:tee",
      "field": "input",
      "from": 0.3,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest:tee",
      "field": "output",
      "from": 1.2,
      "to": 1.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest:tee",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.0021,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~deepseek/deepseek-flash-latest:tee",
      "field": "maxOutput",
      "from": 943718,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.48,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "input",
      "from": 0.074,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "output",
      "from": 0.24,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~z-ai/glm-flash-latest",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "input",
      "from": 0.074,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "output",
      "from": 0.24,
      "to": 0.25,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3-flash",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4-flash-vision-exp",
      "field": "cacheRead",
      "from": 0.00686,
      "to": 0.0069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.0697,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 1.4,
      "to": 2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0.0689,
      "to": 0,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.035,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 1.5,
      "to": 2.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.0175,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b",
      "field": "maxOutput",
      "from": 131072,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "input",
      "from": 0.06,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-27b:tee",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.8-2.4t-a95b",
      "field": "expires",
      "from": null,
      "to": "2027-01-19",
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.03,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.15,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.006,
      "to": 0.005,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "maxOutput",
      "from": 943718,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta/muse-glimmer-30b",
      "field": "input",
      "from": 0.13,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta/muse-glimmer-30b",
      "field": "output",
      "from": 0.9,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta/muse-glimmer-30b",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta/muse-glimmer-30b",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.7-flash",
      "field": "maxOutput",
      "from": 65536,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openai/gpt-5.6-sol",
      "field": "input",
      "from": 5,
      "to": 5.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openai/gpt-5.6-sol",
      "field": "output",
      "from": 30,
      "to": 33,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openai/gpt-5.6-sol",
      "field": "cacheRead",
      "from": 0.5,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openai/gpt-5.6-sol",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemini-3.1-flash-image",
      "field": "maxOutput",
      "from": 32768,
      "to": 58982,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "input",
      "from": 0.5,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "output",
      "from": 2.2,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "cacheRead",
      "from": 0.1,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "nvidia/nemotron-3-ultra-550b-a55b",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "~google/gemini-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-plus-20260420",
      "field": "cacheRead",
      "from": null,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-flash",
      "field": "cacheRead",
      "from": null,
      "to": 0.01875,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.32,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": null,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 32768,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b:tee",
      "field": "input",
      "from": 0.249,
      "to": 0.31,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b:tee",
      "field": "output",
      "from": 2.43,
      "to": 3.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-27b:tee",
      "field": "cacheRead",
      "from": 0.09462,
      "to": 0.1178,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.5308,
      "to": 0.89,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5604,
      "to": 1.5069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.22,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 0.9394,
      "to": 1.95,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 2.9524,
      "to": 6.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.17446,
      "to": 0.312,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 131072,
      "to": 65535,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1:tee",
      "field": "input",
      "from": 0.94,
      "to": 1.95,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1:tee",
      "field": "output",
      "from": 2.95,
      "to": 6.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5.1:tee",
      "field": "cacheRead",
      "from": 0.17014,
      "to": 0.312,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0765,
      "to": 0.05625,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.2295,
      "to": 0.16875,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.03825,
      "to": 0.028125,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "maxOutput",
      "from": 65536,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-26b-a4b-it:tee",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.2,
      "to": 0.069,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.4,
      "to": 0.116,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.034,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it:tee",
      "field": "input",
      "from": 0.096,
      "to": 0.095,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it:tee",
      "field": "output",
      "from": 0.296,
      "to": 0.29,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it:tee",
      "field": "cacheRead",
      "from": 0.05664,
      "to": 0.05605,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-4-31b-it:tee",
      "field": "context",
      "from": 131072,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.6-plus",
      "field": "cacheRead",
      "from": null,
      "to": 0.0325,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "input",
      "from": 0.15,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-35b-a3b",
      "field": "maxOutput",
      "from": 235929,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "input",
      "from": 0.18,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "output",
      "from": 1.5,
      "to": 1.88,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-27b:tee",
      "field": "cacheRead",
      "from": 0.045,
      "to": 0.05625,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "input",
      "from": 0.6,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "cacheRead",
      "from": 0.12,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3.5-397b-a17b",
      "field": "maxOutput",
      "from": 64000,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5",
      "field": "input",
      "from": 1,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5",
      "field": "output",
      "from": 3.2,
      "to": 1.92,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "z-ai/glm-5",
      "field": "maxOutput",
      "from": 131072,
      "to": 128000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "input",
      "from": 0.5,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "output",
      "from": 2.5,
      "to": 3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "cacheRead",
      "from": 0.15,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "moonshotai/kimi-k2.5",
      "field": "expires",
      "from": null,
      "to": "2027-01-26",
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "mistralai/mistral-large-2512",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "mistralai/mistral-large-2512",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v3.2",
      "field": "input",
      "from": 0.28,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v3.2",
      "field": "output",
      "from": 0.42,
      "to": 0.38,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v3.2",
      "field": "cacheRead",
      "from": 0.028,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "deepseek/deepseek-v3.2",
      "field": "maxOutput",
      "from": 65536,
      "to": 147456,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "input",
      "from": 0.2,
      "to": 0.21,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "output",
      "from": 0.88,
      "to": 1.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "cacheRead",
      "from": 0.11,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-vl-235b-a22b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "input",
      "from": 0.1,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "cacheRead",
      "from": 0.1,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "input",
      "from": 0.09,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "output",
      "from": 0.55,
      "to": 0.8,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "cacheRead",
      "from": null,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "maxOutput",
      "from": 16384,
      "to": 235929,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "input",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "output",
      "from": 0.9,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-3-27b-it",
      "field": "output",
      "from": 0.16,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-3-27b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "google/gemma-3-27b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.05,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.08,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": 0.025,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 117964,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openrouter/auto",
      "field": "maxOutput",
      "from": 128000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openrouter/auto-code",
      "field": "maxOutput",
      "from": 128000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "typesafe/jev-router",
      "field": "maxOutput",
      "from": 128000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-27",
      "id": "openrouter/auto-beta",
      "field": "maxOutput",
      "from": 128000,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "meta/muse-glimmer-1.5",
      "field": "input",
      "from": 0.29,
      "to": 0.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "meta/muse-glimmer-1.5",
      "field": "cacheRead",
      "from": 0.039,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "meta/muse-glimmer-1.5",
      "field": "maxOutput",
      "from": 65536,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "input",
      "from": 0.02,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "output",
      "from": 0.115,
      "to": 0.143,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "amazon/ergo-1.0:batch",
      "field": "input",
      "from": 0.485,
      "to": 0.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "amazon/ergo-1.0:batch",
      "field": "output",
      "from": 1.466,
      "to": 1.337,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "inclusionai/ling-3.2-flash",
      "field": "expires",
      "from": null,
      "to": "2027-01-04",
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "inclusionai/ling-3.1-flash",
      "field": "input",
      "from": 0.075,
      "to": 0.4,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "inclusionai/ling-3.1-flash",
      "field": "output",
      "from": 0.225,
      "to": 1.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "inclusionai/ling-3.1-flash",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "qwen/qwen3.8-27b",
      "field": "input",
      "from": 0.04,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "qwen/qwen3.8-27b",
      "field": "output",
      "from": 2.3,
      "to": 1.96,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "qwen/qwen3.8-27b",
      "field": "cacheRead",
      "from": 0.02,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "input",
      "from": 0.025,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "output",
      "from": 0.1,
      "to": 0.16,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "nvidia/nemotron-3.5-lightning",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.05625,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.16875,
      "to": 0.225,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.028125,
      "to": 0.0375,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.069,
      "to": 0.085,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.116,
      "to": 0.142,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.034,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "input",
      "from": 0.1,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-28",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "output",
      "from": 0.45,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "input",
      "from": 0.02,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "output",
      "from": 0.1,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.0003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "input",
      "from": 0.024,
      "to": 0.038,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "output",
      "from": 0.143,
      "to": 0.135,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "cacheRead",
      "from": 0.001,
      "to": 0.002,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "stepfun/step-5",
      "field": "maxOutput",
      "from": 64000,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "thinkingmachines/inkling-2-small",
      "field": "input",
      "from": 0.15,
      "to": 0.19,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "thinkingmachines/inkling-2-small",
      "field": "output",
      "from": 0.5,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "thinkingmachines/inkling-2-small",
      "field": "cacheRead",
      "from": 0.03,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "thinkingmachines/inkling-2-small",
      "field": "maxOutput",
      "from": 943718,
      "to": 40960,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "meta/muse-wonder",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.02,
      "to": 0.015,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.1,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.0003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "maxOutput",
      "from": 943718,
      "to": 393216,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.085,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.142,
      "to": 0.139,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "input",
      "from": 0.15,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "output",
      "from": 0.6,
      "to": 0.28,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "input",
      "from": 0.14,
      "to": 0.09,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "output",
      "from": 0.8,
      "to": 0.55,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "cacheRead",
      "from": 0.05,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "qwen/qwen3-235b-a22b-2507",
      "field": "maxOutput",
      "from": 235929,
      "to": 16384,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "input",
      "from": 0.2,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-29",
      "id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
      "field": "output",
      "from": 0.9,
      "to": 0.45,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "input",
      "from": 0.015,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "output",
      "from": 0.06,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214",
      "field": "cacheRead",
      "from": 0.0003,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "input",
      "from": 0.038,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "output",
      "from": 0.135,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "cacheRead",
      "from": 0.002,
      "to": 0,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4.1-flash-1214:batch",
      "field": "maxOutput",
      "from": 943718,
      "to": 384000,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "qwen/qwen4-35b-a3b",
      "field": "input",
      "from": 0.02,
      "to": 0.06,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "qwen/qwen4-35b-a3b",
      "field": "output",
      "from": 0.15,
      "to": 0.36,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "qwen/qwen4-35b-a3b",
      "field": "cacheRead",
      "from": null,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "amazon/ergo-1.0:batch",
      "field": "input",
      "from": 0.5,
      "to": 0.496,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "amazon/ergo-1.0:batch",
      "field": "output",
      "from": 1.337,
      "to": 1.451,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "tencent/hy4-flash",
      "field": "input",
      "from": 0.035,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "tencent/hy4-flash",
      "field": "output",
      "from": 0.1405,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "tencent/hy4-flash",
      "field": "cacheRead",
      "from": 0.0015,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "tencent/hy4-flash",
      "field": "maxOutput",
      "from": 471859,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "input",
      "from": 0.015,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "output",
      "from": 0.06,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "~deepseek/deepseek-flash-latest",
      "field": "cacheRead",
      "from": 0.0003,
      "to": 0.003,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.3",
      "field": "input",
      "from": 0.45,
      "to": 0.0774,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.3",
      "field": "output",
      "from": 2,
      "to": 1.554,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.3",
      "field": "cacheRead",
      "from": 0,
      "to": 0.0765,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.2",
      "field": "input",
      "from": 0.62,
      "to": 0.065,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.2",
      "field": "output",
      "from": 2.42,
      "to": 5.2,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "z-ai/glm-5.2",
      "field": "cacheRead",
      "from": 0.14,
      "to": 0.055,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.89,
      "to": 0.9,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.5069,
      "to": 1.7,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.2,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.075,
      "to": 0.0455,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.225,
      "to": 0.221,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.02275,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.083,
      "to": 0.061,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.139,
      "to": 0.103,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.031,
      "source": "openrouter"
    },
    {
      "at": "2026-12-30",
      "id": "anthropic/claude-sonnet-4.5",
      "field": "expires",
      "from": null,
      "to": "2027-03-30",
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen4-35b-a3b",
      "field": "input",
      "from": 0.06,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen4-35b-a3b",
      "field": "output",
      "from": 0.36,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen4-35b-a3b",
      "field": "cacheRead",
      "from": 0.003,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "amazon/ergo-1.0:batch",
      "field": "input",
      "from": 0.496,
      "to": 0.468,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "amazon/ergo-1.0:batch",
      "field": "output",
      "from": 1.451,
      "to": 1.403,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "anthropic/claude-fable-5.2",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "input",
      "from": 0.125,
      "to": 0.26,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "output",
      "from": 0.4,
      "to": 1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "cacheRead",
      "from": 0.015,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "reflection/beam-1.0-501b-a23b",
      "field": "maxOutput",
      "from": 131072,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.018,
      "to": 0.024,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "openai/gpt-6-astra",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3.8-27b:batch",
      "field": "input",
      "from": 0.16,
      "to": 0.12,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3.8-27b:batch",
      "field": "output",
      "from": 2,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3.8-27b:batch",
      "field": "cacheRead",
      "from": 0.04,
      "to": 0.03,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "~anthropic/claude-fable-latest",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "deepseek/deepseek-v4-pro",
      "field": "input",
      "from": 0.9,
      "to": 1.3,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "deepseek/deepseek-v4-pro",
      "field": "output",
      "from": 1.7,
      "to": 2.6,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "deepseek/deepseek-v4-pro",
      "field": "cacheRead",
      "from": 0.08,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "deepseek/deepseek-v4-pro",
      "field": "maxOutput",
      "from": 393216,
      "to": 943718,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.061,
      "to": 0.059,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.103,
      "to": 0.098,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.031,
      "to": 0.029,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "openai/gpt-oss-120b:batch",
      "field": "cacheRead",
      "from": null,
      "to": 0.0148,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "openai/gpt-oss-20b:batch",
      "field": "cacheRead",
      "from": null,
      "to": 0.012,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "input",
      "from": 0.09,
      "to": 0.1,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "output",
      "from": 0.3,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "cacheRead",
      "from": null,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "qwen/qwen3-30b-a3b-instruct-2507",
      "field": "maxOutput",
      "from": 235929,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-3-4b-it",
      "field": "input",
      "from": 0.05,
      "to": 0.04,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-3-4b-it",
      "field": "output",
      "from": 0.1,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-3-4b-it",
      "field": "cacheRead",
      "from": null,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2026-12-31",
      "id": "google/gemma-3-4b-it",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "amazon/ergo-1.0:batch",
      "field": "input",
      "from": 0.468,
      "to": 0.409,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "amazon/ergo-1.0:batch",
      "field": "output",
      "from": 1.403,
      "to": 1.226,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash",
      "field": "input",
      "from": 0.825,
      "to": 1.65,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash",
      "field": "output",
      "from": 4.125,
      "to": 8.25,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash",
      "field": "cacheRead",
      "from": 0.0825,
      "to": 0.165,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash:batch",
      "field": "input",
      "from": 0.375,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash:batch",
      "field": "output",
      "from": 1.875,
      "to": 3.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.8-flash:batch",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "~z-ai/glm-latest:tee",
      "field": "input",
      "from": 1.8,
      "to": 1.4,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "~z-ai/glm-latest:tee",
      "field": "output",
      "from": 5.75,
      "to": 4.4,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "~z-ai/glm-latest:tee",
      "field": "cacheRead",
      "from": 0.45,
      "to": 0.25998,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "~z-ai/glm-latest:tee",
      "field": "context",
      "from": 1048576,
      "to": 262144,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "~z-ai/glm-latest:tee",
      "field": "maxOutput",
      "from": 943718,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash",
      "field": "input",
      "from": 0.75,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash",
      "field": "output",
      "from": 3.75,
      "to": 7.5,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash:batch",
      "field": "input",
      "from": 0.375,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash:batch",
      "field": "output",
      "from": 1.875,
      "to": 3.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.7-flash:batch",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash",
      "field": "input",
      "from": 0.75,
      "to": 1.5,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash",
      "field": "output",
      "from": 3.75,
      "to": 7.5,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash",
      "field": "cacheRead",
      "from": 0.075,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash:batch",
      "field": "input",
      "from": 0.375,
      "to": 0.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash:batch",
      "field": "output",
      "from": 1.875,
      "to": 3.75,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemini-3.6-flash:batch",
      "field": "cacheRead",
      "from": 0.0375,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.6-27b",
      "field": "input",
      "from": 0.45,
      "to": 0.32,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.6-27b",
      "field": "cacheRead",
      "from": 0.1,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.6-27b",
      "field": "maxOutput",
      "from": 32768,
      "to": 81920,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "input",
      "from": 0.0455,
      "to": 0.032878,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "output",
      "from": 0.221,
      "to": 0.120553,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "google/gemma-4-26b-a4b-it",
      "field": "cacheRead",
      "from": 0.02275,
      "to": 0.009225,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-5.4-nano",
      "field": "expires",
      "from": null,
      "to": "2027-04-01",
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-5.4-nano:batch",
      "field": "expires",
      "from": null,
      "to": "2027-04-01",
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.5-27b",
      "field": "input",
      "from": 0.26,
      "to": 0.195,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.5-27b",
      "field": "output",
      "from": 2.6,
      "to": 1.56,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "qwen/qwen3.5-27b",
      "field": "maxOutput",
      "from": 81920,
      "to": 65536,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-5.3-codex",
      "field": "expires",
      "from": null,
      "to": "2027-04-01",
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-5.1",
      "field": "expires",
      "from": null,
      "to": "2027-04-01",
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-5.1:batch",
      "field": "expires",
      "from": null,
      "to": "2027-04-01",
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "input",
      "from": 0.17,
      "to": 0.07,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "output",
      "from": 0.36,
      "to": 0.2,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "cacheRead",
      "from": 0.09,
      "to": null,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "maxOutput",
      "from": 65536,
      "to": 117964,
      "source": "openrouter"
    },
    {
      "at": "2027-01-01",
      "id": "openai/gpt-oss-safeguard-20b",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-flash",
      "field": "input",
      "from": 0.084,
      "to": 0.168,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-flash",
      "field": "output",
      "from": 0.24,
      "to": 0.48,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-flash",
      "field": "cacheRead",
      "from": 0.01,
      "to": 0.02,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-nano",
      "field": "input",
      "from": 0.042,
      "to": 0.084,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-nano",
      "field": "output",
      "from": 0.12,
      "to": 0.24,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-5-nano",
      "field": "cacheRead",
      "from": 0.005,
      "to": 0.01,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta/muse-ember-1.1",
      "field": "maxOutput",
      "from": 943718,
      "to": 524288,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta/muse-ember-1.1",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "input",
      "from": 0.05,
      "to": 0.13,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "output",
      "from": 0.24,
      "to": 0.59,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "deepseek/deepseek-v4.1-flash",
      "field": "cacheRead",
      "from": 0.024,
      "to": 0.002,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-medium-3-5",
      "field": "cacheRead",
      "from": null,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-medium-3-5:batch",
      "field": "cacheRead",
      "from": null,
      "to": 0.075,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "z-ai/glm-5.1",
      "field": "input",
      "from": 1.95,
      "to": 1.19,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "z-ai/glm-5.1",
      "field": "output",
      "from": 6.2,
      "to": 3.74,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "z-ai/glm-5.1",
      "field": "cacheRead",
      "from": 0.312,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "z-ai/glm-5.1",
      "field": "maxOutput",
      "from": 65535,
      "to": 131072,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "google/gemma-4-31b-it",
      "field": "input",
      "from": 0.059,
      "to": 0.083,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "google/gemma-4-31b-it",
      "field": "output",
      "from": 0.098,
      "to": 0.14,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "google/gemma-4-31b-it",
      "field": "cacheRead",
      "from": 0.029,
      "to": 0.042,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-large-2512",
      "field": "cacheRead",
      "from": null,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "mistralai/mistral-large-2512",
      "field": "moderated",
      "from": true,
      "to": false,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "input",
      "from": 0.07,
      "to": 0.15,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "output",
      "from": 0.28,
      "to": 0.6,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "qwen/qwen3-coder-30b-a3b-instruct",
      "field": "moderated",
      "from": false,
      "to": true,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "input",
      "from": 0.02,
      "to": 0.05,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "output",
      "from": 0.04,
      "to": 0.08,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "cacheRead",
      "from": null,
      "to": 0.025,
      "source": "openrouter"
    },
    {
      "at": "2027-01-02",
      "id": "meta-llama/llama-3.1-8b-instruct",
      "field": "maxOutput",
      "from": 16384,
      "to": 117964,
      "source": "openrouter"
    }
  ]
};
