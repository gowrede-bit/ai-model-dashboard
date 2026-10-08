/**
 * Price and context history — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/snapshot-prices.mjs
 *
 * `latest` is one reading per model, used as the diff base for the next run.
 * `changes` is append-only and records only values that MOVED.
 *
 * `source` on every reading is the registry it came from. For OpenRouter entries that is
 * OpenRouter's own listing price, NOT the publisher's — the two differ for any model served
 * directly by its publisher.
 */
import type { PriceHistory } from '../types/pricing';

export const PRICE_HISTORY: PriceHistory = {
  "scope": "Prices and context windows published by the OpenRouter registry, read keyless. This is OpenRouter's listing price, not the publisher's. Direct-provider pricing has no keyless API and is not covered here. History begins at the first run — it cannot be backfilled, and is not invented.",
  "generatedAt": "2026-10-08T14:45:17.275Z",
  "firstRunAt": "2026-10-08T14:44:49.160Z",
  "tracked": 468,
  "latest": {
    "stepfun/step-5-preview": {
      "at": "2026-10-08",
      "input": 1,
      "output": 2.7,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-haiku-5.5": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-haiku-5.5:batch": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.25,
      "context": 1000000,
      "source": "openrouter"
    },
    "google/gemini-nano-banana-2.1": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 7.5,
      "context": 65536,
      "source": "openrouter"
    },
    "mistralai/mistral-large-4-0": {
      "at": "2026-10-08",
      "input": 0.68,
      "output": 2.09,
      "context": 1048576,
      "source": "openrouter"
    },
    "inclusionai/ling-3.1-flash": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "apodex/apodex-1.1-mini:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "unbiased/pareto-26.10-preview": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 3.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "openai/gpt-6.1-sol-pro": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6.1-sol": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-5.5": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-5.5:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1000000,
      "source": "openrouter"
    },
    "typesafe/jev-router": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 1000000,
      "source": "openrouter"
    },
    "perceptron/perceptron-mk1.5": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.5,
      "context": 36864,
      "source": "openrouter"
    },
    "fireworks/ember-1": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 1048576,
      "source": "openrouter"
    },
    "z-ai/glm-5.3-prime": {
      "at": "2026-10-08",
      "input": 2.8,
      "output": 8.8,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.8-max-prime": {
      "at": "2026-10-08",
      "input": 4,
      "output": 12,
      "context": 1000000,
      "source": "openrouter"
    },
    "aion-labs/aion-3.5-mini": {
      "at": "2026-10-08",
      "input": 0.7,
      "output": 1.4,
      "context": 262144,
      "source": "openrouter"
    },
    "aion-labs/aion-3.5": {
      "at": "2026-10-08",
      "input": 3,
      "output": 6,
      "context": 262144,
      "source": "openrouter"
    },
    "upstage/solar-mini4": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.2,
      "context": 524288,
      "source": "openrouter"
    },
    "cohere/command-a-plus": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.5,
      "context": 192000,
      "source": "openrouter"
    },
    "openai/gpt-6-luna-pro": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.5,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-luna-pro:batch": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.25,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-luna": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.5,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-luna:batch": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.25,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-sol-pro": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-sol-pro:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-sol": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-sol:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1050000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-5.5": {
      "at": "2026-10-08",
      "input": 4,
      "output": 20,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-5.5:batch": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1000000,
      "source": "openrouter"
    },
    "nvidia/switchyard": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 1000000,
      "source": "openrouter"
    },
    "xiaomi/mimo-v2.6-pro-ultraspeed": {
      "at": "2026-10-08",
      "input": 4.35,
      "output": 8.7,
      "context": 1048576,
      "source": "openrouter"
    },
    "xiaomi/mimo-v2.6-flash": {
      "at": "2026-10-08",
      "input": 0.14,
      "output": 0.28,
      "context": 1050000,
      "source": "openrouter"
    },
    "xiaomi/mimo-v2.6-pro": {
      "at": "2026-10-08",
      "input": 0.435,
      "output": 0.87,
      "context": 1050000,
      "source": "openrouter"
    },
    "x-ai/grok-4.7": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 500000,
      "source": "openrouter"
    },
    "qwen/qwen3.8-omni-flash": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.47,
      "context": 1000000,
      "source": "openrouter"
    },
    "prism-ml/ternary-bonsai-2-27b": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.5,
      "context": 262144,
      "source": "openrouter"
    },
    "z-ai/glm-5.3-flashx": {
      "at": "2026-10-08",
      "input": 0.37,
      "output": 1.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "unbiased/pareto": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 7.5,
      "context": 262144,
      "source": "openrouter"
    },
    "~deepseek/deepseek-pro-latest": {
      "at": "2026-10-08",
      "input": 0.108,
      "output": 8,
      "context": 1048576,
      "source": "openrouter"
    },
    "~deepseek/deepseek-flash-latest": {
      "at": "2026-10-08",
      "input": 0.0283,
      "output": 1,
      "context": 1048576,
      "source": "openrouter"
    },
    "inference-net/schematron-v2-turbo": {
      "at": "2026-10-08",
      "input": 0.03,
      "output": 0.15,
      "context": 128000,
      "source": "openrouter"
    },
    "inference-net/schematron-v2-small": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.23,
      "context": 128000,
      "source": "openrouter"
    },
    "~openai/gpt-astra-latest": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1050000,
      "source": "openrouter"
    },
    "~openai/gpt-sol-latest": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "~openai/gpt-terra-latest": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1050000,
      "source": "openrouter"
    },
    "~openai/gpt-luna-latest": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.5,
      "context": 1050000,
      "source": "openrouter"
    },
    "sakana/fugu-ultra-v2": {
      "at": "2026-10-08",
      "input": 5,
      "output": 30,
      "context": 1000000,
      "source": "openrouter"
    },
    "sakana/fugu-max": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 1000000,
      "source": "openrouter"
    },
    "inclusionai/ling-3.0-flash-vl": {
      "at": "2026-10-08",
      "input": 0.021,
      "output": 0.0616,
      "context": 262144,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4.1-flash": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4.1-flash:batch": {
      "at": "2026-10-08",
      "input": 0.112,
      "output": 0.336,
      "context": 1048576,
      "source": "openrouter"
    },
    "inception/mercury-2.5": {
      "at": "2026-10-08",
      "input": 0.04,
      "output": 0.15,
      "context": 260000,
      "source": "openrouter"
    },
    "nex-agi/nex-n2.5-mini": {
      "at": "2026-10-08",
      "input": 0.025,
      "output": 0.1,
      "context": 262144,
      "source": "openrouter"
    },
    "nex-agi/nex-n2.5-pro": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.25,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-6-astra": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-astra:batch": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-astra-pro": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-6-astra-pro:batch": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1050000,
      "source": "openrouter"
    },
    "inclusionai/ling-3.0-flash-sante:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.8-max-0902": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 1000000,
      "source": "openrouter"
    },
    "meta/muse-spark-1.3-contributor": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "meta/muse-spark-1.3": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 4.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.8-flash": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 3.75,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.8-flash:batch": {
      "at": "2026-10-08",
      "input": 0.375,
      "output": 1.875,
      "context": 1048576,
      "source": "openrouter"
    },
    "anthropic/claude-fable-5.1": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-fable-5.1:batch": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "ibm-granite/granite-4.2-8b": {
      "at": "2026-10-08",
      "input": 0.06,
      "output": 0.25,
      "context": 131072,
      "source": "openrouter"
    },
    "tencent/hy4-preview": {
      "at": "2026-10-08",
      "input": 0.834,
      "output": 2.501,
      "context": 1048576,
      "source": "openrouter"
    },
    "inclusionai/ling-3.0-flash-fin": {
      "at": "2026-10-08",
      "input": 0.042,
      "output": 0.1232,
      "context": 262144,
      "source": "openrouter"
    },
    "~z-ai/glm-flash-latest": {
      "at": "2026-10-08",
      "input": 0.032,
      "output": 4.440149,
      "context": 1048576,
      "source": "openrouter"
    },
    "qwen/qwen3.8-flash": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.47,
      "context": 1000000,
      "source": "openrouter"
    },
    "z-ai/glm-5.3-flash": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "z-ai/glm-5.3-flash:batch": {
      "at": "2026-10-08",
      "input": 0.06,
      "output": 0.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "meta/muse-spark-1.2-contributor": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4-flash-vision-exp": {
      "at": "2026-10-08",
      "input": 0.2156,
      "output": 0.6468,
      "context": 1048576,
      "source": "openrouter"
    },
    "tencent/hy-mt2-1.8b": {
      "at": "2026-10-08",
      "input": 0.044,
      "output": 0.177,
      "context": 8192,
      "source": "openrouter"
    },
    "tencent/hy-mt2-30b-a3b": {
      "at": "2026-10-08",
      "input": 0.074,
      "output": 0.295,
      "context": 8192,
      "source": "openrouter"
    },
    "~z-ai/glm-latest": {
      "at": "2026-10-08",
      "input": 0.0472,
      "output": 12,
      "context": 1048576,
      "source": "openrouter"
    },
    "tencent/hy-mt2-7b": {
      "at": "2026-10-08",
      "input": 0.074,
      "output": 0.295,
      "context": 8192,
      "source": "openrouter"
    },
    "z-ai/glm-5.3": {
      "at": "2026-10-08",
      "input": 0.059,
      "output": 3.39,
      "context": 1048576,
      "source": "openrouter"
    },
    "z-ai/glm-5.3:batch": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 2,
      "context": 1048576,
      "source": "openrouter"
    },
    "qwen/qwen3.8-27b": {
      "at": "2026-10-08",
      "input": 0.425,
      "output": 2.55,
      "context": 1000000,
      "source": "openrouter"
    },
    "dots-studio/dots-3-note-preview:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 512000,
      "source": "openrouter"
    },
    "google/gemini-3.7-flash": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 3.75,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.7-flash:batch": {
      "at": "2026-10-08",
      "input": 0.375,
      "output": 1.875,
      "context": 1048576,
      "source": "openrouter"
    },
    "bytedance-seed/seed-2-1-turbo": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 2.5,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.8-2.4t-a95b": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 1048576,
      "source": "openrouter"
    },
    "bytedance-seed/seed-2.0-code": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 3,
      "context": 262144,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4-pro-0813": {
      "at": "2026-10-08",
      "input": 0.66,
      "output": 1.98,
      "context": 1048576,
      "source": "openrouter"
    },
    "x-ai/grok-4.6": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 500000,
      "source": "openrouter"
    },
    "liquid/lfm-2.5-2.6b:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 65536,
      "source": "openrouter"
    },
    "nvidia/nemotron-3.5-lightning": {
      "at": "2026-10-08",
      "input": 0.049,
      "output": 0.14,
      "context": 262144,
      "source": "openrouter"
    },
    "nvidia/nemotron-3.5-lightning:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1000000,
      "source": "openrouter"
    },
    "sakana/sakana-namazu": {
      "at": "2026-10-08",
      "input": 0.95,
      "output": 4,
      "context": 262144,
      "source": "openrouter"
    },
    "upstage/solar-pro4": {
      "at": "2026-10-08",
      "input": 0.09,
      "output": 0.36,
      "context": 524288,
      "source": "openrouter"
    },
    "meta/muse-glimmer-30b": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 131072,
      "source": "openrouter"
    },
    "meta/muse-spark-1.2": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 4.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "~deepseek/deepseek-v4-flash-latest": {
      "at": "2026-10-08",
      "input": 0.0046,
      "output": 1.28,
      "context": 1048576,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4-flash-0731": {
      "at": "2026-10-08",
      "input": 0.0046,
      "output": 1.28,
      "context": 1048576,
      "source": "openrouter"
    },
    "thinkingmachines/inkling-small": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 1.2,
      "context": 524288,
      "source": "openrouter"
    },
    "thinkingmachines/inkling-small:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1048576,
      "source": "openrouter"
    },
    "qwen/qwen3.7-flash": {
      "at": "2026-10-08",
      "input": 0.03,
      "output": 0.13,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-5": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-5:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "inclusionai/ling-3.0-flash": {
      "at": "2026-10-08",
      "input": 0.021,
      "output": 0.063,
      "context": 262144,
      "source": "openrouter"
    },
    "poolside/laguna-s-2.1": {
      "at": "2026-10-08",
      "input": 0.09,
      "output": 0.18,
      "context": 1048576,
      "source": "openrouter"
    },
    "poolside/laguna-s-2.1:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "google/gemini-3.6-flash": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 3.75,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.6-flash:batch": {
      "at": "2026-10-08",
      "input": 0.375,
      "output": 1.875,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.5-flash-lite": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 2.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.5-flash-lite:batch": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "meituan/longcat-2.0": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 1048756,
      "source": "openrouter"
    },
    "thinkingmachines/inkling": {
      "at": "2026-10-08",
      "input": 1,
      "output": 4.05,
      "context": 524288,
      "source": "openrouter"
    },
    "thinkingmachines/inkling:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1048576,
      "source": "openrouter"
    },
    "openrouter/auto-beta": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 2000000,
      "source": "openrouter"
    },
    "moonshotai/kimi-k3": {
      "at": "2026-10-08",
      "input": 0.62,
      "output": 12.3,
      "context": 1048576,
      "source": "openrouter"
    },
    "moonshotai/kimi-k3:batch": {
      "at": "2026-10-08",
      "input": 2.28,
      "output": 11.4,
      "context": 1048576,
      "source": "openrouter"
    },
    "meta/muse-spark-1.1": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 4.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "openai/gpt-5.6-luna-pro": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1.2,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-luna-pro:batch": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.6,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-luna": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1.2,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-luna:batch": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.6,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-terra-pro": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-terra-pro:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 6,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-terra": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-terra:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 6,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-sol-pro": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-sol-pro:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-sol": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.6-sol:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1050000,
      "source": "openrouter"
    },
    "x-ai/grok-4.5": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 500000,
      "source": "openrouter"
    },
    "~x-ai/grok-latest": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 500000,
      "source": "openrouter"
    },
    "aion-labs/aion-3.0-mini": {
      "at": "2026-10-08",
      "input": 0.7,
      "output": 1.4,
      "context": 131072,
      "source": "openrouter"
    },
    "aion-labs/aion-3.0": {
      "at": "2026-10-08",
      "input": 3,
      "output": 6,
      "context": 131072,
      "source": "openrouter"
    },
    "tencent/hy3": {
      "at": "2026-10-08",
      "input": 0.132,
      "output": 0.528,
      "context": 262144,
      "source": "openrouter"
    },
    "poolside/laguna-xs-2.1": {
      "at": "2026-10-08",
      "input": 0.06,
      "output": 0.12,
      "context": 262144,
      "source": "openrouter"
    },
    "poolside/laguna-xs-2.1:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-5": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-5:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 1000000,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-lite-image": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 1.5,
      "context": 65536,
      "source": "openrouter"
    },
    "sakana/fugu-ultra": {
      "at": "2026-10-08",
      "input": 5,
      "output": 30,
      "context": 1000000,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-image": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 3,
      "context": 131072,
      "source": "openrouter"
    },
    "google/gemini-3-pro-image": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 131072,
      "source": "openrouter"
    },
    "cohere/north-mini-code:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 256000,
      "source": "openrouter"
    },
    "z-ai/glm-5.2": {
      "at": "2026-10-08",
      "input": 0.03,
      "output": 10,
      "context": 1048576,
      "source": "openrouter"
    },
    "openrouter/fusion": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 1000000,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2.7-code": {
      "at": "2026-10-08",
      "input": 0.6712,
      "output": 3.35,
      "context": 262144,
      "source": "openrouter"
    },
    "~anthropic/claude-fable-latest": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-fable-5": {
      "at": "2026-10-08",
      "input": 10,
      "output": 50,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-fable-5:batch": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "nvidia/nemotron-3.5-content-safety": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 0.2,
      "context": 131072,
      "source": "openrouter"
    },
    "nvidia/nemotron-3.5-content-safety:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 128000,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-ultra-550b-a55b": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 2.2,
      "context": 262144,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-ultra-550b-a55b:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.7-plus": {
      "at": "2026-10-08",
      "input": 0.32,
      "output": 1.28,
      "context": 1000000,
      "source": "openrouter"
    },
    "minimax/minimax-m3": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "stepfun/step-3.7-flash": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1.15,
      "context": 262144,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.8": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.8:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.7-max": {
      "at": "2026-10-08",
      "input": 1.475,
      "output": 4.425,
      "context": 1000000,
      "source": "openrouter"
    },
    "x-ai/grok-build-0.1": {
      "at": "2026-10-08",
      "input": 1,
      "output": 2,
      "context": 256000,
      "source": "openrouter"
    },
    "google/gemini-3.5-flash": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 9,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.5-flash:batch": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 4.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "perceptron/perceptron-mk1": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.5,
      "context": 32768,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-lite": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 1.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-lite:batch": {
      "at": "2026-10-08",
      "input": 0.125,
      "output": 0.75,
      "context": 1048576,
      "source": "openrouter"
    },
    "openai/gpt-chat-latest": {
      "at": "2026-10-08",
      "input": 5,
      "output": 30,
      "context": 400000,
      "source": "openrouter"
    },
    "x-ai/grok-4.3": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 2.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "x-ai/grok-4.3:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 2,
      "context": 1000000,
      "source": "openrouter"
    },
    "mistralai/mistral-medium-3-5": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 7.5,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/mistral-medium-3-5:batch": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 3.75,
      "context": 262144,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 256000,
      "source": "openrouter"
    },
    "~anthropic/claude-haiku-latest": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "~openai/gpt-mini-latest": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 4.5,
      "context": 400000,
      "source": "openrouter"
    },
    "~google/gemini-pro-latest": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1048576,
      "source": "openrouter"
    },
    "~moonshotai/kimi-latest": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 13,
      "context": 1048576,
      "source": "openrouter"
    },
    "~google/gemini-flash-latest": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 3.75,
      "context": 1048576,
      "source": "openrouter"
    },
    "~anthropic/claude-sonnet-latest": {
      "at": "2026-10-08",
      "input": 2,
      "output": 10,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.5-plus-20260420": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.8,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.6-flash": {
      "at": "2026-10-08",
      "input": 0.1875,
      "output": 1.125,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.6-35b-a3b": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.6-max-preview": {
      "at": "2026-10-08",
      "input": 1.027,
      "output": 6.162,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.6-27b": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 2.7,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-5.5-pro": {
      "at": "2026-10-08",
      "input": 30,
      "output": 180,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.5-pro:batch": {
      "at": "2026-10-08",
      "input": 15,
      "output": 90,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.5": {
      "at": "2026-10-08",
      "input": 5,
      "output": 30,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.5:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 15,
      "context": 1050000,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4-pro": {
      "at": "2026-10-08",
      "input": 0.29232,
      "output": 0.58464,
      "context": 1048576,
      "source": "openrouter"
    },
    "deepseek/deepseek-v4-flash": {
      "at": "2026-10-08",
      "input": 0.0075,
      "output": 1.28,
      "context": 1048576,
      "source": "openrouter"
    },
    "tencent/hy3-preview": {
      "at": "2026-10-08",
      "input": 0.18,
      "output": 0.6,
      "context": 262144,
      "source": "openrouter"
    },
    "xiaomi/mimo-v2.5-pro": {
      "at": "2026-10-08",
      "input": 0.435,
      "output": 0.87,
      "context": 1050000,
      "source": "openrouter"
    },
    "xiaomi/mimo-v2.5": {
      "at": "2026-10-08",
      "input": 0.14,
      "output": 0.28,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.4-image-2": {
      "at": "2026-10-08",
      "input": 8,
      "output": 15,
      "context": 272000,
      "source": "openrouter"
    },
    "~anthropic/claude-opus-latest": {
      "at": "2026-10-08",
      "input": 4,
      "output": 20,
      "context": 1000000,
      "source": "openrouter"
    },
    "openrouter/pareto-code": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 2000000,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2.6": {
      "at": "2026-10-08",
      "input": 0.4375,
      "output": 2.45,
      "context": 262144,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.7": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.7:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "z-ai/glm-5.1": {
      "at": "2026-10-08",
      "input": 0.966,
      "output": 3.036,
      "context": 204800,
      "source": "openrouter"
    },
    "google/gemma-4-26b-a4b-it": {
      "at": "2026-10-08",
      "input": 0.09,
      "output": 0.3,
      "context": 262144,
      "source": "openrouter"
    },
    "google/gemma-4-26b-a4b-it:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "google/gemma-4-31b-it": {
      "at": "2026-10-08",
      "input": 0.09,
      "output": 0.34,
      "context": 262144,
      "source": "openrouter"
    },
    "google/gemma-4-31b-it:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.6-plus": {
      "at": "2026-10-08",
      "input": 0.325,
      "output": 1.95,
      "context": 1000000,
      "source": "openrouter"
    },
    "z-ai/glm-5v-turbo": {
      "at": "2026-10-08",
      "input": 1.2,
      "output": 4,
      "context": 202752,
      "source": "openrouter"
    },
    "arcee-ai/trinity-large-thinking": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 0.8,
      "context": 262144,
      "source": "openrouter"
    },
    "x-ai/grok-4.20-multi-agent": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 2.5,
      "context": 2000000,
      "source": "openrouter"
    },
    "x-ai/grok-4.20": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 2.5,
      "context": 2000000,
      "source": "openrouter"
    },
    "google/lyria-3-pro-preview": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/lyria-3-clip-preview": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 1048576,
      "source": "openrouter"
    },
    "rekaai/reka-edge": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.1,
      "context": 16384,
      "source": "openrouter"
    },
    "minimax/minimax-m2.7": {
      "at": "2026-10-08",
      "input": 0.21,
      "output": 0.84,
      "context": 204800,
      "source": "openrouter"
    },
    "openai/gpt-5.4-nano": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1.25,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.4-nano:batch": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.625,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.4-mini": {
      "at": "2026-10-08",
      "input": 0.75,
      "output": 4.5,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.4-mini:batch": {
      "at": "2026-10-08",
      "input": 0.375,
      "output": 2.25,
      "context": 400000,
      "source": "openrouter"
    },
    "mistralai/mistral-small-2603": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/mistral-small-2603:batch": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.3,
      "context": 262144,
      "source": "openrouter"
    },
    "z-ai/glm-5-turbo": {
      "at": "2026-10-08",
      "input": 1.2,
      "output": 4,
      "context": 202752,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-super-120b-a12b": {
      "at": "2026-10-08",
      "input": 0.085,
      "output": 0.4,
      "context": 262144,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-super-120b-a12b:free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 262144,
      "source": "openrouter"
    },
    "bytedance-seed/seed-2.0-lite": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 2,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.5-9b": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.15,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-5.4-pro": {
      "at": "2026-10-08",
      "input": 30,
      "output": 180,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.4-pro:batch": {
      "at": "2026-10-08",
      "input": 15,
      "output": 90,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.4": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 15,
      "context": 1050000,
      "source": "openrouter"
    },
    "openai/gpt-5.4:batch": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 7.5,
      "context": 1050000,
      "source": "openrouter"
    },
    "inception/mercury-2": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 0.75,
      "context": 128000,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-lite-preview": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 1.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "bytedance-seed/seed-2.0-mini": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.4,
      "context": 262144,
      "source": "openrouter"
    },
    "google/gemini-3.1-flash-image-preview": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 3,
      "context": 65536,
      "source": "openrouter"
    },
    "qwen/qwen3.5-35b-a3b": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.5-27b": {
      "at": "2026-10-08",
      "input": 0.26,
      "output": 2.6,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.5-122b-a10b": {
      "at": "2026-10-08",
      "input": 0.26,
      "output": 2.08,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3.5-flash-02-23": {
      "at": "2026-10-08",
      "input": 0.065,
      "output": 0.26,
      "context": 1000000,
      "source": "openrouter"
    },
    "google/gemini-3.1-pro-preview-customtools": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1048576,
      "source": "openrouter"
    },
    "openai/gpt-5.3-codex": {
      "at": "2026-10-08",
      "input": 1.75,
      "output": 14,
      "context": 400000,
      "source": "openrouter"
    },
    "aion-labs/aion-2.0": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 1.6,
      "context": 131072,
      "source": "openrouter"
    },
    "google/gemini-3.1-pro-preview": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3.1-pro-preview:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 6,
      "context": 1048576,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-4.6": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-4.6:batch": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 7.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.5-plus-02-15": {
      "at": "2026-10-08",
      "input": 0.26,
      "output": 1.56,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3.5-397b-a17b": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 3,
      "context": 262144,
      "source": "openrouter"
    },
    "minimax/minimax-m2.5": {
      "at": "2026-10-08",
      "input": 0.27,
      "output": 1.08,
      "context": 204800,
      "source": "openrouter"
    },
    "z-ai/glm-5": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 1.92,
      "context": 204800,
      "source": "openrouter"
    },
    "qwen/qwen3-max-thinking": {
      "at": "2026-10-08",
      "input": 0.78,
      "output": 3.9,
      "context": 262144,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.6": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.6:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3-coder-next": {
      "at": "2026-10-08",
      "input": 0.12,
      "output": 0.8,
      "context": 262144,
      "source": "openrouter"
    },
    "openrouter/free": {
      "at": "2026-10-08",
      "input": 0,
      "output": 0,
      "context": 200000,
      "source": "openrouter"
    },
    "stepfun/step-3.5-flash": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.3,
      "context": 262144,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2.5": {
      "at": "2026-10-08",
      "input": 0.45,
      "output": 2.25,
      "context": 262144,
      "source": "openrouter"
    },
    "upstage/solar-pro-3": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 131072,
      "source": "openrouter"
    },
    "minimax/minimax-m2-her": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 65536,
      "source": "openrouter"
    },
    "writer/palmyra-x5": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 6,
      "context": 1040000,
      "source": "openrouter"
    },
    "openai/gpt-audio": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-audio-mini": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 2.4,
      "context": 128000,
      "source": "openrouter"
    },
    "z-ai/glm-4.7-flash": {
      "at": "2026-10-08",
      "input": 0.0605,
      "output": 0.4,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/gpt-5.2-codex": {
      "at": "2026-10-08",
      "input": 1.75,
      "output": 14,
      "context": 400000,
      "source": "openrouter"
    },
    "bytedance-seed/seed-1.6-flash": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.3,
      "context": 262144,
      "source": "openrouter"
    },
    "bytedance-seed/seed-1.6": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 2,
      "context": 262144,
      "source": "openrouter"
    },
    "minimax/minimax-m2.1": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 204800,
      "source": "openrouter"
    },
    "z-ai/glm-4.7": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 2.2,
      "context": 204800,
      "source": "openrouter"
    },
    "google/gemini-3-flash-preview": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 3,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-3-flash-preview:batch": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 1.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "nvidia/nemotron-3-nano-30b-a3b": {
      "at": "2026-10-08",
      "input": 0.06,
      "output": 0.24,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-5.2-chat": {
      "at": "2026-10-08",
      "input": 1.75,
      "output": 14,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-5.2-pro": {
      "at": "2026-10-08",
      "input": 21,
      "output": 168,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.2-pro:batch": {
      "at": "2026-10-08",
      "input": 10.5,
      "output": 84,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.2": {
      "at": "2026-10-08",
      "input": 1.75,
      "output": 14,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.2:batch": {
      "at": "2026-10-08",
      "input": 0.875,
      "output": 7,
      "context": 400000,
      "source": "openrouter"
    },
    "mistralai/devstral-2512": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 2,
      "context": 262144,
      "source": "openrouter"
    },
    "relace/relace-search": {
      "at": "2026-10-08",
      "input": 1,
      "output": 3,
      "context": 256000,
      "source": "openrouter"
    },
    "z-ai/glm-4.6v": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 0.9,
      "context": 131072,
      "source": "openrouter"
    },
    "openrouter/bodybuilder": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-5.1-codex-max": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 400000,
      "source": "openrouter"
    },
    "amazon/nova-2-lite-v1": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 2.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "mistralai/ministral-14b-2512": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 0.2,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/ministral-8b-2512": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.15,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/ministral-8b-2512:batch": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.075,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/ministral-3b-2512": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.1,
      "context": 131072,
      "source": "openrouter"
    },
    "mistralai/mistral-large-2512": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 1.5,
      "context": 262144,
      "source": "openrouter"
    },
    "mistralai/mistral-large-2512:batch": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 0.75,
      "context": 262144,
      "source": "openrouter"
    },
    "deepseek/deepseek-v3.2": {
      "at": "2026-10-08",
      "input": 0.259,
      "output": 0.42,
      "context": 163840,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.5": {
      "at": "2026-10-08",
      "input": 5,
      "output": 25,
      "context": 200000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.5:batch": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 200000,
      "source": "openrouter"
    },
    "google/gemini-3-pro-image-preview": {
      "at": "2026-10-08",
      "input": 2,
      "output": 12,
      "context": 65536,
      "source": "openrouter"
    },
    "openai/gpt-5.1": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.1:batch": {
      "at": "2026-10-08",
      "input": 0.625,
      "output": 5,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.1-codex": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5.1-codex-mini": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 2,
      "context": 400000,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2-thinking": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 2.5,
      "context": 262144,
      "source": "openrouter"
    },
    "amazon/nova-premier-v1": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 12.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "perplexity/sonar-pro-search": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 200000,
      "source": "openrouter"
    },
    "mistralai/voxtral-small-24b-2507": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.3,
      "context": 32768,
      "source": "openrouter"
    },
    "openai/gpt-oss-safeguard-20b": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.3,
      "context": 131072,
      "source": "openrouter"
    },
    "minimax/minimax-m2": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1.2,
      "context": 204800,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-32b-instruct": {
      "at": "2026-10-08",
      "input": 0.104,
      "output": 0.416,
      "context": 131072,
      "source": "openrouter"
    },
    "ibm-granite/granite-4.0-h-micro": {
      "at": "2026-10-08",
      "input": 0.017,
      "output": 0.112,
      "context": 131000,
      "source": "openrouter"
    },
    "openai/gpt-5-image-mini": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 2,
      "context": 400000,
      "source": "openrouter"
    },
    "anthropic/claude-haiku-4.5": {
      "at": "2026-10-08",
      "input": 1,
      "output": 5,
      "context": 200000,
      "source": "openrouter"
    },
    "anthropic/claude-haiku-4.5:batch": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 2.5,
      "context": 200000,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-8b-thinking": {
      "at": "2026-10-08",
      "input": 0.18,
      "output": 2.1,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-8b-instruct": {
      "at": "2026-10-08",
      "input": 0.117,
      "output": 0.455,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-5-image": {
      "at": "2026-10-08",
      "input": 10,
      "output": 10,
      "context": 400000,
      "source": "openrouter"
    },
    "google/gemini-2.5-flash-image": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 2.5,
      "context": 32768,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-30b-a3b-thinking": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 2.4,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-30b-a3b-instruct": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 262144,
      "source": "openrouter"
    },
    "openai/gpt-5-pro": {
      "at": "2026-10-08",
      "input": 15,
      "output": 120,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5-pro:batch": {
      "at": "2026-10-08",
      "input": 7.5,
      "output": 60,
      "context": 400000,
      "source": "openrouter"
    },
    "z-ai/glm-4.6": {
      "at": "2026-10-08",
      "input": 0.43,
      "output": 1.75,
      "context": 204800,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-4.5": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 1000000,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-4.5:batch": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 7.5,
      "context": 1000000,
      "source": "openrouter"
    },
    "deepseek/deepseek-v3.2-exp": {
      "at": "2026-10-08",
      "input": 0.27,
      "output": 0.41,
      "context": 163840,
      "source": "openrouter"
    },
    "thedrummer/cydonia-24b-v4.1": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 0.5,
      "context": 131072,
      "source": "openrouter"
    },
    "relace/relace-apply-3": {
      "at": "2026-10-08",
      "input": 0.85,
      "output": 1.25,
      "context": 256000,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-235b-a22b-thinking": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 4,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-vl-235b-a22b-instruct": {
      "at": "2026-10-08",
      "input": 0.21,
      "output": 1.9,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-max": {
      "at": "2026-10-08",
      "input": 0.78,
      "output": 3.9,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-coder-plus": {
      "at": "2026-10-08",
      "input": 0.65,
      "output": 3.25,
      "context": 1000000,
      "source": "openrouter"
    },
    "deepseek/deepseek-v3.1-terminus": {
      "at": "2026-10-08",
      "input": 0.27,
      "output": 1,
      "context": 163840,
      "source": "openrouter"
    },
    "qwen/qwen3-coder-flash": {
      "at": "2026-10-08",
      "input": 0.195,
      "output": 0.975,
      "context": 1000000,
      "source": "openrouter"
    },
    "qwen/qwen3-next-80b-a3b-thinking": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.2,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-next-80b-a3b-instruct": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.5,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen-plus-2025-07-28": {
      "at": "2026-10-08",
      "input": 0.26,
      "output": 0.78,
      "context": 1000000,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2-0905": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 2.5,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-30b-a3b-thinking-2507": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 2.4,
      "context": 81920,
      "source": "openrouter"
    },
    "nousresearch/hermes-4-405b": {
      "at": "2026-10-08",
      "input": 1,
      "output": 3,
      "context": 131072,
      "source": "openrouter"
    },
    "deepseek/deepseek-chat-v3.1": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 0.95,
      "context": 163840,
      "source": "openrouter"
    },
    "mistralai/mistral-medium-3.1": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 2,
      "context": 131072,
      "source": "openrouter"
    },
    "mistralai/mistral-medium-3.1:batch": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1,
      "context": 131072,
      "source": "openrouter"
    },
    "z-ai/glm-4.5v": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 1.8,
      "context": 65536,
      "source": "openrouter"
    },
    "openai/gpt-5": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5:batch": {
      "at": "2026-10-08",
      "input": 0.625,
      "output": 5,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5-mini": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 2,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5-mini:batch": {
      "at": "2026-10-08",
      "input": 0.125,
      "output": 1,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5-nano": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.4,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-5-nano:batch": {
      "at": "2026-10-08",
      "input": 0.025,
      "output": 0.2,
      "context": 400000,
      "source": "openrouter"
    },
    "openai/gpt-oss-120b": {
      "at": "2026-10-08",
      "input": 0.037,
      "output": 0.17,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/gpt-oss-120b:batch": {
      "at": "2026-10-08",
      "input": 0.0296,
      "output": 0.136,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/gpt-oss-20b": {
      "at": "2026-10-08",
      "input": 0.018,
      "output": 0.09,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/gpt-oss-20b:batch": {
      "at": "2026-10-08",
      "input": 0.024,
      "output": 0.112,
      "context": 131072,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.1": {
      "at": "2026-10-08",
      "input": 15,
      "output": 75,
      "context": 200000,
      "source": "openrouter"
    },
    "anthropic/claude-opus-4.1:batch": {
      "at": "2026-10-08",
      "input": 7.5,
      "output": 37.5,
      "context": 200000,
      "source": "openrouter"
    },
    "mistralai/codestral-2508": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 0.9,
      "context": 256000,
      "source": "openrouter"
    },
    "mistralai/codestral-2508:batch": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.45,
      "context": 256000,
      "source": "openrouter"
    },
    "qwen/qwen3-coder-30b-a3b-instruct": {
      "at": "2026-10-08",
      "input": 0.07,
      "output": 0.28,
      "context": 262144,
      "source": "openrouter"
    },
    "qwen/qwen3-30b-a3b-instruct-2507": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.3,
      "context": 262144,
      "source": "openrouter"
    },
    "z-ai/glm-4.5": {
      "at": "2026-10-08",
      "input": 0.6,
      "output": 2.2,
      "context": 131072,
      "source": "openrouter"
    },
    "z-ai/glm-4.5-air": {
      "at": "2026-10-08",
      "input": 0.13,
      "output": 0.85,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-235b-a22b-thinking-2507": {
      "at": "2026-10-08",
      "input": 0.23,
      "output": 2.3,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-coder": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 1,
      "context": 262144,
      "source": "openrouter"
    },
    "bytedance/ui-tars-1.5-7b": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.2,
      "context": 128000,
      "source": "openrouter"
    },
    "google/gemini-2.5-flash-lite": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.4,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-2.5-flash-lite:batch": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.2,
      "context": 1048576,
      "source": "openrouter"
    },
    "qwen/qwen3-235b-a22b-2507": {
      "at": "2026-10-08",
      "input": 0.09,
      "output": 0.55,
      "context": 262144,
      "source": "openrouter"
    },
    "moonshotai/kimi-k2": {
      "at": "2026-10-08",
      "input": 0.57,
      "output": 2.3,
      "context": 131072,
      "source": "openrouter"
    },
    "cognitivecomputations/dolphin-mistral-24b-venice-edition": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 0.9,
      "context": 128000,
      "source": "openrouter"
    },
    "tencent/hunyuan-a13b-instruct": {
      "at": "2026-10-08",
      "input": 0.14,
      "output": 0.57,
      "context": 131072,
      "source": "openrouter"
    },
    "morph/morph-v3-large": {
      "at": "2026-10-08",
      "input": 0.9,
      "output": 1.9,
      "context": 262144,
      "source": "openrouter"
    },
    "morph/morph-v3-fast": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 1.2,
      "context": 81920,
      "source": "openrouter"
    },
    "baidu/ernie-4.5-vl-424b-a47b": {
      "at": "2026-10-08",
      "input": 0.42,
      "output": 1.25,
      "context": 123000,
      "source": "openrouter"
    },
    "mistralai/mistral-small-3.2-24b-instruct": {
      "at": "2026-10-08",
      "input": 0.09375,
      "output": 0.25,
      "context": 256000,
      "source": "openrouter"
    },
    "minimax/minimax-m1": {
      "at": "2026-10-08",
      "input": 0.55,
      "output": 2.2,
      "context": 1000000,
      "source": "openrouter"
    },
    "google/gemini-2.5-flash": {
      "at": "2026-10-08",
      "input": 0.3,
      "output": 2.5,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-2.5-flash:batch": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 1.25,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-2.5-pro": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 1048576,
      "source": "openrouter"
    },
    "google/gemini-2.5-pro:batch": {
      "at": "2026-10-08",
      "input": 0.625,
      "output": 5,
      "context": 1048576,
      "source": "openrouter"
    },
    "openai/o3-pro": {
      "at": "2026-10-08",
      "input": 20,
      "output": 80,
      "context": 200000,
      "source": "openrouter"
    },
    "google/gemini-2.5-pro-preview": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 10,
      "context": 1048576,
      "source": "openrouter"
    },
    "deepseek/deepseek-r1-0528": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 2.15,
      "context": 163840,
      "source": "openrouter"
    },
    "anthropic/claude-sonnet-4": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 200000,
      "source": "openrouter"
    },
    "mistralai/mistral-medium-3": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 2,
      "context": 131072,
      "source": "openrouter"
    },
    "meta-llama/llama-guard-4-12b": {
      "at": "2026-10-08",
      "input": 0.18,
      "output": 0.18,
      "context": 163840,
      "source": "openrouter"
    },
    "qwen/qwen3-30b-a3b": {
      "at": "2026-10-08",
      "input": 0.12,
      "output": 0.5,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-8b": {
      "at": "2026-10-08",
      "input": 0.117,
      "output": 0.455,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-14b": {
      "at": "2026-10-08",
      "input": 0.12,
      "output": 0.24,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-32b": {
      "at": "2026-10-08",
      "input": 0.08,
      "output": 0.28,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen3-235b-a22b": {
      "at": "2026-10-08",
      "input": 0.455,
      "output": 1.82,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/o4-mini-high": {
      "at": "2026-10-08",
      "input": 1.1,
      "output": 4.4,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/o3": {
      "at": "2026-10-08",
      "input": 2,
      "output": 8,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/o3:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 4,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/o4-mini": {
      "at": "2026-10-08",
      "input": 1.1,
      "output": 4.4,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/o4-mini:batch": {
      "at": "2026-10-08",
      "input": 0.55,
      "output": 2.2,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/gpt-4.1": {
      "at": "2026-10-08",
      "input": 2,
      "output": 8,
      "context": 1047576,
      "source": "openrouter"
    },
    "openai/gpt-4.1:batch": {
      "at": "2026-10-08",
      "input": 1,
      "output": 4,
      "context": 1047576,
      "source": "openrouter"
    },
    "openai/gpt-4.1-mini": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 1.6,
      "context": 1047576,
      "source": "openrouter"
    },
    "openai/gpt-4.1-mini:batch": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 0.8,
      "context": 1047576,
      "source": "openrouter"
    },
    "openai/gpt-4.1-nano": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.4,
      "context": 1047576,
      "source": "openrouter"
    },
    "openai/gpt-4.1-nano:batch": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.2,
      "context": 1047576,
      "source": "openrouter"
    },
    "meta-llama/llama-4-maverick": {
      "at": "2026-10-08",
      "input": 0.1875,
      "output": 0.6525,
      "context": 1048576,
      "source": "openrouter"
    },
    "meta-llama/llama-4-scout": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.3,
      "context": 1310720,
      "source": "openrouter"
    },
    "deepseek/deepseek-chat-v3-0324": {
      "at": "2026-10-08",
      "input": 0.29,
      "output": 1.14,
      "context": 163840,
      "source": "openrouter"
    },
    "openai/o1-pro": {
      "at": "2026-10-08",
      "input": 150,
      "output": 600,
      "context": 200000,
      "source": "openrouter"
    },
    "mistralai/mistral-small-3.1-24b-instruct": {
      "at": "2026-10-08",
      "input": 0.351,
      "output": 0.555,
      "context": 128000,
      "source": "openrouter"
    },
    "google/gemma-3-4b-it": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.1,
      "context": 131072,
      "source": "openrouter"
    },
    "google/gemma-3-12b-it": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.15,
      "context": 131072,
      "source": "openrouter"
    },
    "cohere/command-a": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 256000,
      "source": "openrouter"
    },
    "rekaai/reka-flash-3": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.2,
      "context": 65536,
      "source": "openrouter"
    },
    "google/gemma-3-27b-it": {
      "at": "2026-10-08",
      "input": 0.08,
      "output": 0.45,
      "context": 131072,
      "source": "openrouter"
    },
    "thedrummer/skyfall-36b-v2": {
      "at": "2026-10-08",
      "input": 0.55,
      "output": 0.8,
      "context": 32768,
      "source": "openrouter"
    },
    "perplexity/sonar-reasoning-pro": {
      "at": "2026-10-08",
      "input": 2,
      "output": 8,
      "context": 128000,
      "source": "openrouter"
    },
    "perplexity/sonar-pro": {
      "at": "2026-10-08",
      "input": 3,
      "output": 15,
      "context": 200000,
      "source": "openrouter"
    },
    "perplexity/sonar-deep-research": {
      "at": "2026-10-08",
      "input": 2,
      "output": 8,
      "context": 128000,
      "source": "openrouter"
    },
    "mistralai/mistral-saba": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 0.6,
      "context": 32768,
      "source": "openrouter"
    },
    "openai/o3-mini-high": {
      "at": "2026-10-08",
      "input": 1.1,
      "output": 4.4,
      "context": 200000,
      "source": "openrouter"
    },
    "aion-labs/aion-rp-llama-3.1-8b": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 1.6,
      "context": 32768,
      "source": "openrouter"
    },
    "qwen/qwen2.5-vl-72b-instruct": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 1,
      "context": 128000,
      "source": "openrouter"
    },
    "qwen/qwen-plus": {
      "at": "2026-10-08",
      "input": 0.26,
      "output": 0.78,
      "context": 1000000,
      "source": "openrouter"
    },
    "openai/o3-mini": {
      "at": "2026-10-08",
      "input": 1.1,
      "output": 4.4,
      "context": 200000,
      "source": "openrouter"
    },
    "openai/o3-mini:batch": {
      "at": "2026-10-08",
      "input": 0.55,
      "output": 2.2,
      "context": 200000,
      "source": "openrouter"
    },
    "mistralai/mistral-small-24b-instruct-2501": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.08,
      "context": 32768,
      "source": "openrouter"
    },
    "perplexity/sonar": {
      "at": "2026-10-08",
      "input": 1,
      "output": 1,
      "context": 127072,
      "source": "openrouter"
    },
    "deepseek/deepseek-r1": {
      "at": "2026-10-08",
      "input": 0.7,
      "output": 2.5,
      "context": 64000,
      "source": "openrouter"
    },
    "minimax/minimax-01": {
      "at": "2026-10-08",
      "input": 0.2,
      "output": 1.1,
      "context": 1000192,
      "source": "openrouter"
    },
    "microsoft/phi-4": {
      "at": "2026-10-08",
      "input": 0.07,
      "output": 0.14,
      "context": 16384,
      "source": "openrouter"
    },
    "deepseek/deepseek-chat": {
      "at": "2026-10-08",
      "input": 0.2574,
      "output": 1.0287,
      "context": 163840,
      "source": "openrouter"
    },
    "sao10k/l3.3-euryale-70b": {
      "at": "2026-10-08",
      "input": 0.65,
      "output": 0.75,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/o1": {
      "at": "2026-10-08",
      "input": 15,
      "output": 60,
      "context": 200000,
      "source": "openrouter"
    },
    "cohere/command-r7b-12-2024": {
      "at": "2026-10-08",
      "input": 0.0375,
      "output": 0.15,
      "context": 128000,
      "source": "openrouter"
    },
    "meta-llama/llama-3.3-70b-instruct": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.32,
      "context": 131072,
      "source": "openrouter"
    },
    "amazon/nova-lite-v1": {
      "at": "2026-10-08",
      "input": 0.06,
      "output": 0.24,
      "context": 300000,
      "source": "openrouter"
    },
    "amazon/nova-micro-v1": {
      "at": "2026-10-08",
      "input": 0.035,
      "output": 0.14,
      "context": 128000,
      "source": "openrouter"
    },
    "amazon/nova-pro-v1": {
      "at": "2026-10-08",
      "input": 0.8,
      "output": 3.2,
      "context": 300000,
      "source": "openrouter"
    },
    "openai/gpt-4o-2024-11-20": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 128000,
      "source": "openrouter"
    },
    "mistralai/mistral-large-2407": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen-2.5-coder-32b-instruct": {
      "at": "2026-10-08",
      "input": 0.66,
      "output": 1,
      "context": 32768,
      "source": "openrouter"
    },
    "thedrummer/unslopnemo-12b": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 0.4,
      "context": 1024000,
      "source": "openrouter"
    },
    "anthracite-org/magnum-v4-72b": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 5,
      "context": 32768,
      "source": "openrouter"
    },
    "qwen/qwen-2.5-7b-instruct": {
      "at": "2026-10-08",
      "input": 0.1,
      "output": 0.2,
      "context": 32768,
      "source": "openrouter"
    },
    "meta-llama/llama-3.2-1b-instruct": {
      "at": "2026-10-08",
      "input": 0.027,
      "output": 0.201,
      "context": 60000,
      "source": "openrouter"
    },
    "meta-llama/llama-3.2-3b-instruct": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.33,
      "context": 131072,
      "source": "openrouter"
    },
    "qwen/qwen-2.5-72b-instruct": {
      "at": "2026-10-08",
      "input": 0.36,
      "output": 0.4,
      "context": 32768,
      "source": "openrouter"
    },
    "cohere/command-r-08-2024": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 128000,
      "source": "openrouter"
    },
    "cohere/command-r-plus-08-2024": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 128000,
      "source": "openrouter"
    },
    "sao10k/l3.1-euryale-70b": {
      "at": "2026-10-08",
      "input": 0.85,
      "output": 0.85,
      "context": 131072,
      "source": "openrouter"
    },
    "nousresearch/hermes-3-llama-3.1-70b": {
      "at": "2026-10-08",
      "input": 0.7,
      "output": 0.7,
      "context": 131072,
      "source": "openrouter"
    },
    "nousresearch/hermes-3-llama-3.1-405b": {
      "at": "2026-10-08",
      "input": 1,
      "output": 1,
      "context": 131072,
      "source": "openrouter"
    },
    "sao10k/l3-lunaris-8b": {
      "at": "2026-10-08",
      "input": 0.04,
      "output": 0.05,
      "context": 8192,
      "source": "openrouter"
    },
    "openai/gpt-4o-2024-08-06": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 128000,
      "source": "openrouter"
    },
    "meta-llama/llama-3.1-70b-instruct": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 0.4,
      "context": 131072,
      "source": "openrouter"
    },
    "meta-llama/llama-3.1-8b-instruct": {
      "at": "2026-10-08",
      "input": 0.05,
      "output": 0.08,
      "context": 131072,
      "source": "openrouter"
    },
    "mistralai/mistral-nemo": {
      "at": "2026-10-08",
      "input": 0.019,
      "output": 0.03,
      "context": 131072,
      "source": "openrouter"
    },
    "openai/gpt-4o-mini": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-4o-mini-2024-07-18": {
      "at": "2026-10-08",
      "input": 0.15,
      "output": 0.6,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-4o-mini:batch": {
      "at": "2026-10-08",
      "input": 0.075,
      "output": 0.3,
      "context": 128000,
      "source": "openrouter"
    },
    "google/gemma-2-27b-it": {
      "at": "2026-10-08",
      "input": 0.65,
      "output": 0.65,
      "context": 8192,
      "source": "openrouter"
    },
    "openai/gpt-4o": {
      "at": "2026-10-08",
      "input": 2.5,
      "output": 10,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-4o-2024-05-13": {
      "at": "2026-10-08",
      "input": 5,
      "output": 15,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-4o:batch": {
      "at": "2026-10-08",
      "input": 1.25,
      "output": 5,
      "context": 128000,
      "source": "openrouter"
    },
    "mistralai/mixtral-8x22b-instruct": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 65536,
      "source": "openrouter"
    },
    "microsoft/wizardlm-2-8x22b": {
      "at": "2026-10-08",
      "input": 0.62,
      "output": 0.62,
      "context": 65535,
      "source": "openrouter"
    },
    "openai/gpt-4-turbo": {
      "at": "2026-10-08",
      "input": 10,
      "output": 30,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-4-turbo:batch": {
      "at": "2026-10-08",
      "input": 5,
      "output": 15,
      "context": 128000,
      "source": "openrouter"
    },
    "mistralai/mistral-large": {
      "at": "2026-10-08",
      "input": 2,
      "output": 6,
      "context": 128000,
      "source": "openrouter"
    },
    "openai/gpt-3.5-turbo-0613": {
      "at": "2026-10-08",
      "input": 1,
      "output": 2,
      "context": 4095,
      "source": "openrouter"
    },
    "openrouter/auto": {
      "at": "2026-10-08",
      "input": null,
      "output": null,
      "context": 2000000,
      "source": "openrouter"
    },
    "openai/gpt-3.5-turbo-instruct": {
      "at": "2026-10-08",
      "input": 1.5,
      "output": 2,
      "context": 4095,
      "source": "openrouter"
    },
    "openai/gpt-3.5-turbo-16k": {
      "at": "2026-10-08",
      "input": 3,
      "output": 4,
      "context": 16385,
      "source": "openrouter"
    },
    "mancer/weaver": {
      "at": "2026-10-08",
      "input": 0.4,
      "output": 0.75,
      "context": 8000,
      "source": "openrouter"
    },
    "undi95/remm-slerp-l2-13b": {
      "at": "2026-10-08",
      "input": 0.35,
      "output": 0.65,
      "context": 6144,
      "source": "openrouter"
    },
    "gryphe/mythomax-l2-13b": {
      "at": "2026-10-08",
      "input": 0.08,
      "output": 0.11,
      "context": 8192,
      "source": "openrouter"
    },
    "openai/gpt-3.5-turbo": {
      "at": "2026-10-08",
      "input": 0.5,
      "output": 1.5,
      "context": 16385,
      "source": "openrouter"
    },
    "openai/gpt-3.5-turbo:batch": {
      "at": "2026-10-08",
      "input": 0.25,
      "output": 0.75,
      "context": 16385,
      "source": "openrouter"
    },
    "openai/gpt-4": {
      "at": "2026-10-08",
      "input": 30,
      "output": 60,
      "context": 8191,
      "source": "openrouter"
    }
  },
  "changes": []
};
