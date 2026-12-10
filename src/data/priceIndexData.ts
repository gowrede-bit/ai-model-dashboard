/**
 * Price index data — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/build-price-index.mjs
 *
 * It is a projection of `registrySnapshot.ts`, which stays out of the bundle because it is
 * 392 KB of maintainer data. The page and the data cannot disagree: both renderers read this
 * constant, and the script computes it with the same `priceIndex()` the tests use.
 *
 * The numbers are a **level and a set of recorded movements**, not a time series. The
 * snapshot stores changes rather than full daily copies, so a historical median would be a
 * reconstruction — see the comment at the top of `src/services/priceIndex.ts`.
 *
 * Regenerate with:  npm run build:price-index
 */
import type { PriceIndex } from '../services/priceIndex';

export const PRICE_INDEX_DATA: PriceIndex = {
  "generatedAt": "2026-12-10",
  "firstRunAt": "2026-10-08T14:54:38.635Z",
  "tracked": 475,
  "priced": 451,
  "free": 15,
  "unpriced": 9,
  "medianInput": 0.5,
  "medianOutput": 2.1,
  "changes": 839,
  "up": 416,
  "down": 423,
  "modelsChanged": 126,
  "days": [
    {
      "day": "2026-10-09",
      "up": 12,
      "down": 9
    },
    {
      "day": "2026-10-10",
      "up": 13,
      "down": 10
    },
    {
      "day": "2026-10-11",
      "up": 13,
      "down": 4
    },
    {
      "day": "2026-10-13",
      "up": 9,
      "down": 9
    },
    {
      "day": "2026-10-17",
      "up": 21,
      "down": 14
    },
    {
      "day": "2026-10-25",
      "up": 12,
      "down": 20
    },
    {
      "day": "2026-10-26",
      "up": 11,
      "down": 15
    },
    {
      "day": "2026-10-27",
      "up": 10,
      "down": 8
    },
    {
      "day": "2026-10-28",
      "up": 16,
      "down": 26
    },
    {
      "day": "2026-10-29",
      "up": 14,
      "down": 12
    },
    {
      "day": "2026-10-30",
      "up": 5,
      "down": 7
    },
    {
      "day": "2026-11-04",
      "up": 13,
      "down": 10
    },
    {
      "day": "2026-11-05",
      "up": 7,
      "down": 9
    },
    {
      "day": "2026-11-06",
      "up": 7,
      "down": 7
    },
    {
      "day": "2026-11-07",
      "up": 5,
      "down": 9
    },
    {
      "day": "2026-11-08",
      "up": 5,
      "down": 10
    },
    {
      "day": "2026-11-09",
      "up": 6,
      "down": 2
    },
    {
      "day": "2026-11-10",
      "up": 7,
      "down": 4
    },
    {
      "day": "2026-11-11",
      "up": 4,
      "down": 12
    },
    {
      "day": "2026-11-12",
      "up": 17,
      "down": 15
    },
    {
      "day": "2026-11-13",
      "up": 11,
      "down": 11
    },
    {
      "day": "2026-11-14",
      "up": 9,
      "down": 10
    },
    {
      "day": "2026-11-15",
      "up": 11,
      "down": 14
    },
    {
      "day": "2026-11-16",
      "up": 12,
      "down": 13
    },
    {
      "day": "2026-11-17",
      "up": 9,
      "down": 13
    },
    {
      "day": "2026-11-18",
      "up": 11,
      "down": 9
    },
    {
      "day": "2026-11-19",
      "up": 16,
      "down": 14
    },
    {
      "day": "2026-11-20",
      "up": 13,
      "down": 20
    },
    {
      "day": "2026-11-21",
      "up": 6,
      "down": 7
    },
    {
      "day": "2026-11-22",
      "up": 8,
      "down": 6
    },
    {
      "day": "2026-11-23",
      "up": 6,
      "down": 10
    },
    {
      "day": "2026-11-26",
      "up": 15,
      "down": 6
    },
    {
      "day": "2026-11-27",
      "up": 4,
      "down": 6
    },
    {
      "day": "2026-11-28",
      "up": 0,
      "down": 12
    },
    {
      "day": "2026-11-29",
      "up": 4,
      "down": 3
    },
    {
      "day": "2026-11-30",
      "up": 3,
      "down": 5
    },
    {
      "day": "2026-12-01",
      "up": 6,
      "down": 4
    },
    {
      "day": "2026-12-02",
      "up": 14,
      "down": 3
    },
    {
      "day": "2026-12-03",
      "up": 5,
      "down": 5
    },
    {
      "day": "2026-12-04",
      "up": 9,
      "down": 3
    },
    {
      "day": "2026-12-05",
      "up": 6,
      "down": 8
    },
    {
      "day": "2026-12-06",
      "up": 4,
      "down": 2
    },
    {
      "day": "2026-12-07",
      "up": 5,
      "down": 1
    },
    {
      "day": "2026-12-08",
      "up": 4,
      "down": 4
    },
    {
      "day": "2026-12-09",
      "up": 13,
      "down": 17
    },
    {
      "day": "2026-12-10",
      "up": 5,
      "down": 5
    }
  ],
  "rises": [
    {
      "id": "inclusionai/ling-3.1-flash",
      "name": "inclusionAI: Ling 3.1 Flash",
      "day": "2026-10-17",
      "from": 0,
      "to": 0.075,
      "percent": null,
      "delta": 0.075
    },
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-11-18",
      "from": 0.007,
      "to": 0.62,
      "percent": 8757.142857142857,
      "delta": 0.613
    },
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-11-19",
      "from": 0.007,
      "to": 0.62,
      "percent": 8757.142857142857,
      "delta": 0.613
    },
    {
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "name": "DeepSeek V4.1 Flash 1017",
      "day": "2026-11-12",
      "from": 0.006,
      "to": 0.3,
      "percent": 4899.999999999999,
      "delta": 0.294
    },
    {
      "id": "~z-ai/glm-latest",
      "name": "Z.ai: GLM Latest",
      "day": "2026-12-03",
      "from": 0.0698,
      "to": 1.2,
      "percent": 1619.1977077363895,
      "delta": 1.1301999999999999
    },
    {
      "id": "~deepseek/deepseek-flash-latest",
      "name": "DeepSeek Flash Latest",
      "day": "2026-10-11",
      "from": 0.0021,
      "to": 0.0348,
      "percent": 1557.1428571428573,
      "delta": 0.0327
    },
    {
      "id": "deepseek/deepseek-v4-flash",
      "name": "DeepSeek V4 Flash 0423",
      "day": "2026-10-17",
      "from": 0.0057,
      "to": 0.091,
      "percent": 1496.4912280701753,
      "delta": 0.0853
    },
    {
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "name": "DeepSeek V4.1 Flash 1017",
      "day": "2026-11-16",
      "from": 0.02,
      "to": 0.3,
      "percent": 1399.9999999999998,
      "delta": 0.27999999999999997
    },
    {
      "id": "deepseek/deepseek-v4.1-flash",
      "name": "DeepSeek V4.1 Flash",
      "day": "2026-11-12",
      "from": 0.022,
      "to": 0.3,
      "percent": 1263.6363636363635,
      "delta": 0.27799999999999997
    },
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-10-17",
      "from": 0.06,
      "to": 0.62,
      "percent": 933.3333333333334,
      "delta": 0.56
    }
  ],
  "falls": [
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-11-19",
      "from": 0.62,
      "to": 0.007,
      "percent": -98.87096774193547,
      "delta": -0.613
    },
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-11-29",
      "from": 0.62,
      "to": 0.007,
      "percent": -98.87096774193547,
      "delta": -0.613
    },
    {
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "name": "DeepSeek V4.1 Flash 1017",
      "day": "2026-11-08",
      "from": 0.15,
      "to": 0.006,
      "percent": -96,
      "delta": -0.144
    },
    {
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-10-25",
      "from": 0.62,
      "to": 0.0341,
      "percent": -94.5,
      "delta": -0.5859
    },
    {
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "name": "DeepSeek V4.1 Flash 1017",
      "day": "2026-12-01",
      "from": 0.3,
      "to": 0.02,
      "percent": -93.33333333333333,
      "delta": -0.27999999999999997
    },
    {
      "id": "deepseek/deepseek-v4-pro-0813",
      "name": "DeepSeek V4 Pro 0813",
      "day": "2026-11-23",
      "from": 1.32,
      "to": 0.111,
      "percent": -91.5909090909091,
      "delta": -1.209
    },
    {
      "id": "deepseek/deepseek-v4-pro-0813",
      "name": "DeepSeek V4 Pro 0813",
      "day": "2026-11-04",
      "from": 1.32,
      "to": 0.115,
      "percent": -91.28787878787878,
      "delta": -1.205
    },
    {
      "id": "qwen/qwen3.8-27b",
      "name": "Qwen3.8 27B",
      "day": "2026-10-11",
      "from": 0.425,
      "to": 0.04,
      "percent": -90.58823529411765,
      "delta": -0.385
    },
    {
      "id": "deepseek/deepseek-v4.1-flash:batch",
      "name": "DeepSeek V4.1 Flash (batch)",
      "day": "2026-11-08",
      "from": 0.112,
      "to": 0.011,
      "percent": -90.17857142857143,
      "delta": -0.101
    },
    {
      "id": "deepseek/deepseek-v4-flash-0731",
      "name": "DeepSeek V4 Flash 0731",
      "day": "2026-10-26",
      "from": 0.44,
      "to": 0.04708,
      "percent": -89.3,
      "delta": -0.39292
    }
  ],
  "largestAbsolute": {
    "id": "openai/gpt-5.6-sol-pro",
    "name": "OpenAI: GPT-5.6 Sol Pro",
    "day": "2026-10-17",
    "from": 2,
    "to": 4,
    "percent": 100,
    "delta": 2
  },
  "largestPercentRise": {
    "id": "z-ai/glm-5.2",
    "name": "Z.ai: GLM 5.2",
    "day": "2026-11-18",
    "from": 0.007,
    "to": 0.62,
    "percent": 8757.142857142857,
    "delta": 0.613
  },
  "spanDays": 62,
  "unlisted": [
    [
      "qwen",
      "qwen-flash-character",
      0.05,
      0.4,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen-turbo",
      0.05,
      0.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen3.5-flash",
      0.1,
      0.4,
      "litellm"
    ],
    [
      "qwen",
      "qwen-mt-lite",
      0.12,
      0.36,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3-next-80b-a3b-thinking",
      0.15,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen-mt-flash",
      0.16,
      0.49,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3-vl-32b-instruct",
      0.16,
      0.64,
      "litellm"
    ],
    [
      "qwen",
      "qwen3-vl-32b-thinking",
      0.16,
      2.87,
      "litellm"
    ],
    [
      "qwen",
      "deepseek-v4-flash",
      0.2,
      0.4,
      "litellm"
    ],
    [
      "qwen",
      "qwen3-vl-30b-a3b",
      0.2,
      0.8,
      "modelsdev"
    ],
    [
      "qwen",
      "deepseek-v4.1-flash",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "deepseek-v4.1-flash-1017",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen-coder",
      0.3,
      1.5,
      "litellm"
    ],
    [
      "qwen",
      "qwen-plus-2025-01-25",
      0.4,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen-plus-2025-04-28",
      0.4,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen-plus-2025-07-14",
      0.4,
      1.2,
      "litellm"
    ],
    [
      "qwen",
      "qwen3-vl-235b-a22b-thinking",
      0.4,
      4,
      "litellm"
    ],
    [
      "qwen",
      "qwen3.5-omni-flash",
      0.4,
      2.2,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3-omni-flash",
      0.43,
      1.66,
      "modelsdev"
    ],
    [
      "qwen",
      "deepseek-v4-flash-0731",
      0.44,
      1.32,
      "litellm"
    ],
    [
      "qwen",
      "mindlab/macaron-v1-tall",
      0.45,
      2.6,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen-plus-character",
      0.5,
      1.4,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen-plus-character-ja",
      0.5,
      1.4,
      "modelsdev"
    ],
    [
      "qwen",
      "qwq-plus",
      0.8,
      2.4,
      "litellm"
    ],
    [
      "qwen",
      "kimi-k2.7-code",
      0.95,
      4,
      "litellm"
    ],
    [
      "qwen",
      "mindlab/macaron-v1.1-coding-venti",
      1.19,
      3.74,
      "modelsdev"
    ],
    [
      "qwen",
      "mindlab/macaron-v1.1-venti",
      1.19,
      3.74,
      "modelsdev"
    ],
    [
      "qwen",
      "deepseek-v4-pro-0813",
      1.32,
      3.96,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.1",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.3",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.4",
      1.4,
      4.4,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3.5-omni-plus",
      1.4,
      8.3,
      "modelsdev"
    ],
    [
      "qwen",
      "ZHIPU/GLM-5.2",
      1.4,
      4.4,
      "modelsdev"
    ],
    [
      "qwen",
      "ZHIPU/GLM-5.3",
      1.4,
      4.4,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen-max",
      1.6,
      6.4,
      "litellm"
    ],
    [
      "qwen",
      "kimi-k3.1-pro",
      2,
      10,
      "litellm"
    ],
    [
      "qwen",
      "mindlab/macaron-v1.1-venti-pro",
      2,
      10,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3.8-max",
      2,
      6,
      "litellm"
    ],
    [
      "qwen",
      "deepseek-v4-pro",
      2.4,
      4.8,
      "litellm"
    ],
    [
      "qwen",
      "qwen-mt-plus",
      2.46,
      7.37,
      "modelsdev"
    ],
    [
      "qwen",
      "qwen3.7-max-2026-05-20",
      2.5,
      7.5,
      "litellm"
    ],
    [
      "qwen",
      "qwen3.7-max-2026-06-08",
      2.5,
      7.5,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.2-fast-preview",
      2.8,
      8.8,
      "litellm"
    ],
    [
      "qwen",
      "glm-5.3-prime",
      2.8,
      8.8,
      "modelsdev"
    ],
    [
      "qwen",
      "kimi-k3",
      3,
      15,
      "litellm"
    ],
    [
      "qwen",
      "kimi/kimi-k3",
      3,
      15,
      "modelsdev"
    ],
    [
      "qwen",
      "kimi-k3.1-pro-prime",
      4,
      20,
      "modelsdev"
    ],
    [
      "anthropic",
      "claude-opus-4-6-20260205",
      5,
      25,
      "litellm"
    ],
    [
      "anthropic",
      "claude-opus-4-7-20260416",
      5,
      25,
      "litellm"
    ],
    [
      "anthropic",
      "claude-fable-5-2",
      8,
      40,
      "litellm"
    ],
    [
      "anthropic",
      "claude-mythos-5-2",
      8,
      40,
      "litellm"
    ],
    [
      "anthropic",
      "claude-mythos-5-1",
      10,
      50,
      "litellm"
    ],
    [
      "anthropic",
      "claude-mythos-preview",
      10,
      50,
      "litellm"
    ],
    [
      "cohere",
      "command-a-plus-05-2026",
      0,
      0,
      "modelsdev"
    ],
    [
      "cohere",
      "north-mini-code-1-0",
      0,
      0,
      "modelsdev"
    ],
    [
      "cohere",
      "north-mini-code-1.0",
      0,
      0,
      "modelsdev"
    ],
    [
      "cohere",
      "north-small-translate-09-2026",
      0,
      0,
      "modelsdev"
    ],
    [
      "cohere",
      "north-small-translate-1.0",
      0,
      0,
      "modelsdev"
    ],
    [
      "cohere",
      "command-r7b-arabic-02-2025",
      0.0375,
      0.15,
      "modelsdev"
    ],
    [
      "cohere",
      "c4ai-aya-expanse-32b",
      0.5,
      1.5,
      "modelsdev"
    ],
    [
      "cohere",
      "command-a-03-2025",
      2.5,
      10,
      "modelsdev"
    ],
    [
      "cohere",
      "command-a-reasoning-08-2025",
      2.5,
      10,
      "modelsdev"
    ],
    [
      "cohere",
      "command-a-translate-08-2025",
      2.5,
      10,
      "modelsdev"
    ],
    [
      "cohere",
      "command-a-vision-07-2025",
      2.5,
      10,
      "modelsdev"
    ],
    [
      "deepseek",
      "deepseek-coder",
      0.14,
      0.28,
      "litellm"
    ],
    [
      "deepseek",
      "deepseek-v3",
      0.27,
      1.1,
      "litellm"
    ],
    [
      "deepseek",
      "deepseek-reasoner",
      0.28,
      0.42,
      "litellm"
    ],
    [
      "deepseek",
      "deepseek-r1",
      0.55,
      2.19,
      "litellm"
    ],
    [
      "google",
      "gemini-exp-1114",
      0,
      0,
      "litellm"
    ],
    [
      "google",
      "gemini-exp-1206",
      0,
      0,
      "litellm"
    ],
    [
      "google",
      "learnlm-1.5-pro-experimental",
      0,
      0,
      "litellm"
    ],
    [
      "google",
      "gemini-decision-1",
      0.1,
      0,
      "litellm"
    ],
    [
      "google",
      "gemini-flash-lite-latest",
      0.3,
      2.5,
      "litellm"
    ],
    [
      "google",
      "gemini-gemma-2-27b-it",
      0.35,
      1.05,
      "litellm"
    ],
    [
      "google",
      "gemini-gemma-2-9b-it",
      0.35,
      1.05,
      "litellm"
    ],
    [
      "google",
      "gemini-2.5-flash-native-audio-latest",
      0.5,
      2,
      "litellm"
    ],
    [
      "google",
      "gemini-2.5-flash-native-audio-preview-09-2025",
      0.5,
      2,
      "litellm"
    ],
    [
      "google",
      "gemini-2.5-flash-native-audio-preview-12-2025",
      0.5,
      2,
      "litellm"
    ],
    [
      "google",
      "gemini-live-2.5-flash-preview-native-audio-09-2025",
      0.5,
      2,
      "litellm"
    ],
    [
      "google",
      "gemini-3.1-flash-live-preview",
      0.75,
      4.5,
      "litellm"
    ],
    [
      "google",
      "gemini-3.8-live",
      0.75,
      4.5,
      "litellm"
    ],
    [
      "google",
      "gemini-3.8-live-extended-thinking",
      0.75,
      4.5,
      "litellm"
    ],
    [
      "google",
      "gemini-4-live",
      0.75,
      4.5,
      "litellm"
    ],
    [
      "google",
      "gemini-flash-latest",
      0.75,
      3.75,
      "litellm"
    ],
    [
      "google",
      "gemini-robotics-er-2-preview",
      1,
      5,
      "litellm"
    ],
    [
      "google",
      "gemini-robotics-er-2-streaming-preview",
      1,
      5,
      "litellm"
    ],
    [
      "google",
      "gemini-2.5-computer-use-preview-10-2025",
      1.25,
      10,
      "litellm"
    ],
    [
      "google",
      "gemini-2.5-pro",
      1.25,
      10,
      "litellm"
    ],
    [
      "google",
      "gemini-omni-flash-preview",
      1.5,
      9,
      "litellm"
    ],
    [
      "google",
      "genie-4",
      1.5,
      9,
      "litellm"
    ],
    [
      "google",
      "deep-research-max-preview-04-2026",
      2,
      12,
      "litellm"
    ],
    [
      "google",
      "deep-research-preview-04-2026",
      2,
      12,
      "litellm"
    ],
    [
      "google",
      "deep-research-pro-preview-12-2025",
      2,
      12,
      "litellm"
    ],
    [
      "google",
      "gemini-pro-latest",
      2,
      12,
      "litellm"
    ],
    [
      "google",
      "gemini-3.5-live-translate-preview",
      3.5,
      21,
      "litellm"
    ],
    [
      "groq",
      "allam-2-7b",
      0,
      0,
      "modelsdev"
    ],
    [
      "groq",
      "llama-3.1-8b-instant",
      0.05,
      0.08,
      "modelsdev"
    ],
    [
      "groq",
      "openai/gpt-oss-20b",
      0.17,
      0.36,
      "litellm"
    ],
    [
      "groq",
      "llama-3.3-70b-versatile",
      0.59,
      0.79,
      "modelsdev"
    ],
    [
      "groq",
      "qwen/qwen3.8-27b",
      0.8,
      4,
      "litellm"
    ],
    [
      "jina",
      "jina-clip-v2",
      0.05,
      0,
      "litellm"
    ],
    [
      "minimax",
      "MiniMax-M2",
      0.3,
      1.2,
      "modelsdev"
    ],
    [
      "minimax",
      "MiniMax-M2.1",
      0.3,
      1.2,
      "modelsdev"
    ],
    [
      "minimax",
      "MiniMax-M2.5-highspeed",
      0.6,
      2.4,
      "modelsdev"
    ],
    [
      "minimax",
      "MiniMax-M2.7-highspeed",
      0.6,
      2.4,
      "modelsdev"
    ],
    [
      "mistral",
      "labs-leanstral-1-5",
      0,
      0,
      "litellm"
    ],
    [
      "mistral",
      "labs-leanstral-1-5-1",
      0,
      0,
      "litellm"
    ],
    [
      "mistral",
      "devstral-small-latest",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "mistral",
      "ministral-3-3b-2512",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "mistral",
      "ministral-3b-2512",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "mistral",
      "ministral-3b-latest",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "mistral",
      "mistral-small",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "mistral",
      "voxtral-small-2507",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "mistral",
      "voxtral-small-latest",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "mistral",
      "magistral-small-latest",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "mistral",
      "ministral-3-8b-2512",
      0.15,
      0.15,
      "litellm"
    ],
    [
      "mistral",
      "ministral-8b-2512",
      0.15,
      0.15,
      "litellm"
    ],
    [
      "mistral",
      "ministral-8b-latest",
      0.15,
      0.15,
      "litellm"
    ],
    [
      "mistral",
      "mistral-small-2603",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "mistral",
      "mistral-vibe-cli-fast",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-5-3-flash",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "mistral",
      "ministral-14b-2512",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "mistral",
      "ministral-14b-latest",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "mistral",
      "ministral-3-14b-2512",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "mistral",
      "codestral-mamba-latest",
      0.25,
      0.25,
      "litellm"
    ],
    [
      "mistral",
      "mistral-tiny",
      0.25,
      0.25,
      "litellm"
    ],
    [
      "mistral",
      "codestral-2508",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "mistral",
      "codestral-latest",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "mistral",
      "deepseek-v4-1-flash-1017",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "mistral",
      "mistral-code-fim-latest",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "mistral",
      "mistral-code-latest",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "mistral",
      "open-mistral-nemo",
      0.3,
      0.3,
      "litellm"
    ],
    [
      "mistral",
      "devstral-latest",
      0.4,
      2,
      "litellm"
    ],
    [
      "mistral",
      "devstral-medium-latest",
      0.4,
      2,
      "litellm"
    ],
    [
      "mistral",
      "mistral-code-agent-latest",
      0.4,
      2,
      "litellm"
    ],
    [
      "mistral",
      "mistral-large-2512",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-large-3",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-large-4",
      0.7,
      2.1,
      "litellm"
    ],
    [
      "mistral",
      "mistral-large-4-0",
      0.7,
      2.1,
      "litellm"
    ],
    [
      "mistral",
      "mistral-large-latest",
      0.7,
      2.1,
      "litellm"
    ],
    [
      "mistral",
      "glm-5-2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-5",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-5-2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-5-3",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-5-4",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "zai-glm-latest",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "mistral",
      "magistral-medium-latest",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-medium",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-medium-2604",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-medium-3",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-medium-3-5",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-medium-3.5",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-vibe-cli-latest",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "mistral-vibe-cli-with-tools",
      1.5,
      7.5,
      "litellm"
    ],
    [
      "mistral",
      "pixtral-large-latest",
      2,
      6,
      "litellm"
    ],
    [
      "moonshot",
      "kimi-k2.6",
      0.95,
      4,
      "modelsdev"
    ],
    [
      "moonshot",
      "kimi-k2.7-code",
      0.95,
      4,
      "modelsdev"
    ],
    [
      "moonshot",
      "kimi-k2.7-code-highspeed",
      1.9,
      8,
      "modelsdev"
    ],
    [
      "moonshot",
      "kimi-k3.1-pro",
      2,
      10,
      "modelsdev"
    ],
    [
      "moonshot",
      "kimi-k3",
      3,
      15,
      "modelsdev"
    ],
    [
      "moonshot",
      "kimi-k3.1-pro-highspeed",
      4,
      20,
      "modelsdev"
    ],
    [
      "nebius",
      "Qwen/Qwen2.5-Coder-7B",
      0.01,
      0.03,
      "litellm"
    ],
    [
      "nebius",
      "meta-llama/Meta-Llama-3.1-8B-Instruct",
      0.02,
      0.06,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen2-VL-7B-Instruct",
      0.02,
      0.06,
      "litellm"
    ],
    [
      "nebius",
      "mistralai/Mistral-Nemo-Instruct-2407",
      0.04,
      0.12,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Nemotron-3_5-Lightning",
      0.06,
      0.24,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Nemotron-3-Nano-Omni",
      0.06,
      0.24,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
      0.06,
      0.24,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen2.5-32B-Instruct",
      0.06,
      0.2,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-14B",
      0.08,
      0.24,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-4B",
      0.08,
      0.24,
      "litellm"
    ],
    [
      "nebius",
      "google/gemma-3-27b-it",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Cosmos3-Super-Reasoner",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Llama-3.3-Nemotron-Super-49B-v1",
      0.1,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-30B-A3B",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-30B-A3B-Instruct-2507",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-32B",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "nebius",
      "meta-llama/Llama-3.3-70B-Instruct",
      0.13,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "meta-llama/Meta-Llama-3.1-70B-Instruct",
      0.13,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "NousResearch/Hermes-4-70B",
      0.13,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen2-VL-72B-Instruct",
      0.13,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen2.5-72B-Instruct",
      0.13,
      0.4,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4-Flash",
      0.14,
      0.28,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4-Flash-0731",
      0.14,
      0.28,
      "litellm"
    ],
    [
      "nebius",
      "MiniMaxAI/MiniMax-M3.1-Flash",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "nebius",
      "openai/gpt-oss-120b",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-Next-80B-A3B-Thinking",
      0.15,
      1.2,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/QwQ-32B",
      0.15,
      0.45,
      "litellm"
    ],
    [
      "nebius",
      "zai-org/GLM-5.3-Flash",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-235B-A22B",
      0.2,
      0.6,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3-235B-A22B-Instruct-2507",
      0.2,
      0.6,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-R1-Distill-Llama-70B",
      0.25,
      0.75,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen2.5-VL-72B-Instruct",
      0.25,
      0.75,
      "litellm"
    ],
    [
      "nebius",
      "reflection/beam",
      0.25,
      1,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4.1-Flash",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "nebius",
      "MiniMaxAI/MiniMax-M2.5",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "nebius",
      "MiniMaxAI/MiniMax-M3",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/nemotron-3-super-120b-a12b",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Nemotron-3.5-Super-VL",
      0.3,
      0.9,
      "litellm"
    ],
    [
      "nebius",
      "thinkingmachines/Inkling-2-Small",
      0.3,
      1,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3.8-27B",
      0.45,
      3,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V3",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V3-0324",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Llama-3_1-Nemotron-Ultra-253B-v1",
      0.6,
      1.8,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Llama-3.1-Nemotron-Ultra-253B-v1",
      0.6,
      1.8,
      "litellm"
    ],
    [
      "nebius",
      "Qwen/Qwen3.5-397B-A17B",
      0.6,
      3.6,
      "litellm"
    ],
    [
      "nebius",
      "openbmb/MiniCPM-V-4_5",
      0.658,
      1.11,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-R1",
      0.8,
      2.4,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-R1-0528",
      0.8,
      2.4,
      "litellm"
    ],
    [
      "nebius",
      "moonshotai/Kimi-K2.6",
      0.95,
      4,
      "litellm"
    ],
    [
      "nebius",
      "moonshotai/Kimi-K2.7-Code",
      0.95,
      4,
      "litellm"
    ],
    [
      "nebius",
      "meta-llama/Meta-Llama-3.1-405B-Instruct",
      1,
      3,
      "litellm"
    ],
    [
      "nebius",
      "NousResearch/Hermes-3-Llama-3.1-405B",
      1,
      3,
      "litellm"
    ],
    [
      "nebius",
      "NousResearch/Hermes-4-405B",
      1,
      3,
      "litellm"
    ],
    [
      "nebius",
      "nvidia/Nemotron-3-Ultra-550b-a55b",
      1,
      3,
      "litellm"
    ],
    [
      "nebius",
      "meta-models/muse-spark-open",
      1.25,
      4.25,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4-Pro-0813",
      1.32,
      3.96,
      "litellm"
    ],
    [
      "nebius",
      "zai-org/GLM-5.1",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "nebius",
      "zai-org/GLM-5.2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "nebius",
      "zai-org/GLM-5.3",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "nebius",
      "zai-org/GLM-5.4",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "nebius",
      "deepseek-ai/DeepSeek-V4-Pro",
      1.75,
      3.5,
      "litellm"
    ],
    [
      "nebius",
      "moonshotai/Kimi-K3.1-Pro",
      2,
      10,
      "litellm"
    ],
    [
      "nebius",
      "moonshotai/Kimi-K3",
      3,
      15,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-nano-2025-08-07",
      0.05,
      0.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-4.1-nano-2025-04-14",
      0.1,
      0.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-mini-audio-preview-2024-12-17",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-mini-search-preview",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.4-nano-2026-03-17",
      0.2,
      1.25,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-mini-2025-08-07",
      0.25,
      2,
      "litellm"
    ],
    [
      "openai",
      "gpt-4.1-mini-2025-04-14",
      0.4,
      1.6,
      "litellm"
    ],
    [
      "openai",
      "gpt-3.5-turbo",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "openai",
      "gpt-3.5-turbo-0125",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-mini-realtime-preview-2024-12-17",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-audio-mini-2025-10-06",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-audio-mini-2025-12-15",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime-2.1-mini",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime-mini",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.4-mini-2026-03-17",
      0.75,
      4.5,
      "litellm"
    ],
    [
      "openai",
      "gpt-3.5-turbo-1106",
      1,
      2,
      "litellm"
    ],
    [
      "openai",
      "o3-mini",
      1.1,
      4.4,
      "litellm"
    ],
    [
      "openai",
      "o4-mini",
      1.1,
      4.4,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-2025-08-07",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-chat",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-codex",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-search-api",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.1-2025-11-13",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.1-chat-latest",
      1.25,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.2-2025-12-11",
      1.75,
      14,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.2-chat-latest",
      1.75,
      14,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.3-chat-latest",
      1.75,
      14,
      "litellm"
    ],
    [
      "openai",
      "gpt-4.1-2025-04-14",
      2,
      8,
      "litellm"
    ],
    [
      "openai",
      "gpt-6.1-sol-healthcare",
      2,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-6.2-sol-healthcare",
      2,
      10,
      "litellm"
    ],
    [
      "openai",
      "o3-2025-04-16",
      2,
      8,
      "litellm"
    ],
    [
      "openai",
      "o4-mini-deep-research",
      2,
      8,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-audio-preview-2024-12-17",
      2.5,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-audio-preview-2025-06-03",
      2.5,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-4o-search-preview",
      2.5,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.4-2026-03-05",
      2.5,
      15,
      "litellm"
    ],
    [
      "openai",
      "gpt-audio-1.5",
      2.5,
      10,
      "litellm"
    ],
    [
      "openai",
      "gpt-audio-2025-08-28",
      2.5,
      10,
      "litellm"
    ],
    [
      "openai",
      "computer-use-preview",
      3,
      12,
      "litellm"
    ],
    [
      "openai",
      "gpt-3.5-turbo-16k",
      3,
      4,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime",
      4,
      16,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime-1.5",
      4,
      16,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime-2",
      4,
      24,
      "litellm"
    ],
    [
      "openai",
      "gpt-realtime-2.1",
      4,
      24,
      "litellm"
    ],
    [
      "openai",
      "chat-latest",
      5,
      30,
      "litellm"
    ],
    [
      "openai",
      "daybreak-blue-latest",
      5,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.5-2026-04-23",
      5,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.6",
      5,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-daybreak-blue-latest",
      5,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-rosalind-discovery",
      5,
      25,
      "litellm"
    ],
    [
      "openai",
      "gpt-rosalind-research",
      5,
      25,
      "litellm"
    ],
    [
      "openai",
      "gpt-6.2-astra-healthcare",
      8,
      40,
      "litellm"
    ],
    [
      "openai",
      "gpt-6.2-astra-law",
      8,
      40,
      "litellm"
    ],
    [
      "openai",
      "gpt-4-1106-preview",
      10,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-4-turbo",
      10,
      30,
      "litellm"
    ],
    [
      "openai",
      "gpt-6-astra-healthcare",
      10,
      50,
      "litellm"
    ],
    [
      "openai",
      "gpt-6-astra-law",
      10,
      50,
      "litellm"
    ],
    [
      "openai",
      "gpt-6-rosalind",
      10,
      50,
      "litellm"
    ],
    [
      "openai",
      "o3-deep-research",
      10,
      40,
      "litellm"
    ],
    [
      "openai",
      "daybreak-red-latest",
      12.5,
      75,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.5-cyber",
      12.5,
      75,
      "litellm"
    ],
    [
      "openai",
      "gpt-daybreak-red-latest",
      12.5,
      75,
      "litellm"
    ],
    [
      "openai",
      "gpt-5-pro-2025-10-06",
      15,
      120,
      "litellm"
    ],
    [
      "openai",
      "o1",
      15,
      60,
      "litellm"
    ],
    [
      "openai",
      "gpt-6-cyber",
      20,
      100,
      "litellm"
    ],
    [
      "openai",
      "o3-pro-2025-06-10",
      20,
      80,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.2-pro-2025-12-11",
      21,
      168,
      "litellm"
    ],
    [
      "openai",
      "gpt-4",
      30,
      60,
      "litellm"
    ],
    [
      "openai",
      "gpt-4-0613",
      30,
      60,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.4-pro-2026-03-05",
      30,
      180,
      "litellm"
    ],
    [
      "openai",
      "gpt-5.5-pro-2026-04-23",
      30,
      180,
      "litellm"
    ],
    [
      "openai",
      "o1-pro",
      150,
      600,
      "litellm"
    ],
    [
      "sambanova",
      "MiniMax-M2.7",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "sambanova",
      "Llama-4-Maverick-17B-128E-Instruct",
      0.63,
      1.8,
      "litellm"
    ],
    [
      "sambanova",
      "DeepSeek-R1",
      5,
      7,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "hy4-flash",
      0.07,
      0.281,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/glm-5.3-flash",
      0.11116,
      0.38907,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "hy3",
      0.132,
      0.528,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/minimax-m3.1-flash",
      0.139,
      0.556,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4-flash",
      0.14,
      0.28,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "glm-5.3-flash",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "minimax-m3.1-flash",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/deepseek-v3.2",
      0.28,
      0.42,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/glm-5.3-flashx",
      0.28,
      0.97,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4-flash-202605",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4.1-flash",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4.1-flash-1017",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "minimax-m3",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "glm-5.3-flashx",
      0.37,
      1.25,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "hy4",
      0.417,
      1.2505,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/kimi-k2.5",
      0.56,
      2.94,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v3.2",
      0.57,
      1.71,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k2.5",
      0.6,
      3,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/minimax-m4",
      0.695,
      2.779,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "minimax-m4",
      0.8,
      3.1,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k2.6",
      0.858,
      3.566,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k2.7-code",
      0.95,
      4,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k2.8-preview",
      1,
      4,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/glm-5.3",
      1.1116,
      3.8907,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/glm-5.4",
      1.1116,
      3.8907,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/glm-5.2",
      1.12,
      3.92,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4-pro-0813",
      1.32,
      3.96,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4-pro-202606",
      1.32,
      3.96,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "glm-5.2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "glm-5.3",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "glm-5.4",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "deepseek-v4-pro",
      1.74,
      3.48,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/kimi-k3.1-pro",
      1.775,
      9.284,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k2.7-code-highspeed",
      1.9,
      8,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k3.1-pro",
      2,
      10,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/kimi-k3",
      2.731,
      13.653,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k3",
      3,
      15,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "ap-guangzhou/kimi-k3.1-pro-highspeed",
      3.55,
      18.567,
      "litellm"
    ],
    [
      "tencent_hunyuan",
      "kimi-k3.1-pro-highspeed",
      4,
      20,
      "litellm"
    ],
    [
      "together",
      "Prism-ML/Ternary-Bonsai-27B",
      0,
      0,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2-1.5B-Instruct",
      0.02,
      0.02,
      "litellm"
    ],
    [
      "together",
      "together/Tev1-4B-experimental",
      0.042,
      0,
      "litellm"
    ],
    [
      "together",
      "arcee-ai/trinity-mini",
      0.045,
      0.15,
      "litellm"
    ],
    [
      "together",
      "openai/gpt-oss-20b",
      0.05,
      0.2,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Llama-3.2-1B-Instruct",
      0.06,
      0.06,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Llama-3.2-3B-Instruct",
      0.06,
      0.06,
      "litellm"
    ],
    [
      "together",
      "nvidia/NVIDIA-Nemotron-Nano-9B-v2",
      0.06,
      0.25,
      "litellm"
    ],
    [
      "together",
      "arize-ai/qwen-2-1.5b-instruct",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "together",
      "mistralai/Mistral-Small-24B-Instruct-2501",
      0.1,
      0.3,
      "litellm"
    ],
    [
      "together",
      "together-ai-up-to-4b",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V4-Flash-0731",
      0.14,
      0.28,
      "litellm"
    ],
    [
      "together",
      "essentialai/rnj-1-instruct",
      0.15,
      0.15,
      "litellm"
    ],
    [
      "together",
      "MiniMaxAI/MiniMax-M3.1-Flash",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "together",
      "nvidia/NVIDIA-Nemotron-3.5-Super-VL",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "together",
      "openai/gpt-oss-120b",
      0.15,
      0.6,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-Next-80B-A3B-Instruct",
      0.15,
      1.5,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-Next-80B-A3B-Thinking",
      0.15,
      1.5,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.8-Flash",
      0.15,
      0.47,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-5.3-Flash",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.5-9B",
      0.17,
      0.25,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      0.18,
      0.59,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      0.18,
      0.18,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-VL-8B-Instruct",
      0.18,
      0.68,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Meta-Llama-3.1-8B",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "together",
      "mistralai/Ministral-3-14B-Instruct-2512",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "together",
      "mistralai/Mistral-7B-Instruct-v0.3",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "together",
      "ricursive-ai/Ripple-65B-Preview",
      0.2,
      0.6,
      "litellm"
    ],
    [
      "together",
      "together-ai-4.1b-8b",
      0.2,
      0.2,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-4.5-Air-FP8",
      0.2,
      1.1,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V4.1-Flash",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "together",
      "MiniMaxAI/MiniMax-M2.7",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "together",
      "MiniMaxAI/MiniMax-M3",
      0.3,
      1.2,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2.5-7B-Instruct-Turbo",
      0.3,
      0.3,
      "litellm"
    ],
    [
      "together",
      "thinkingmachines/Inkling-2-Small",
      0.3,
      1,
      "litellm"
    ],
    [
      "together",
      "together-ai-8.1b-21b",
      0.3,
      0.3,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.7-Plus",
      0.32,
      1.28,
      "litellm"
    ],
    [
      "together",
      "google/gemma-4-31B-it",
      0.39,
      0.97,
      "litellm"
    ],
    [
      "together",
      "reflection/Beam-1.0-501B-A23B",
      0.4,
      1.2,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-4.7",
      0.45,
      2,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K2.5-fp4",
      0.5,
      2.8,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-Coder-Next-FP8",
      0.5,
      1.2,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-VL-32B-Instruct",
      0.5,
      1.5,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.6-Plus",
      0.5,
      3,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V3.1",
      0.6,
      1.7,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
      0.6,
      2.4,
      "litellm"
    ],
    [
      "together",
      "elorian-labs/glimpse-1.0",
      0.6,
      3,
      "litellm"
    ],
    [
      "together",
      "mistralai/Mixtral-8x7B-Instruct-v0.1",
      0.6,
      0.6,
      "litellm"
    ],
    [
      "together",
      "nvidia/nemotron-3-ultra-550b-a55b",
      0.6,
      3.6,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.5-397B-A17B",
      0.6,
      3.6,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-4.6",
      0.6,
      2.2,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2.5-14B-Instruct",
      0.8,
      0.8,
      "litellm"
    ],
    [
      "together",
      "together-ai-21.1b-41b",
      0.8,
      0.8,
      "litellm"
    ],
    [
      "together",
      "tencent/Hy4",
      0.834,
      2.501,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo",
      0.88,
      0.88,
      "litellm"
    ],
    [
      "together",
      "together-ai-41.1b-80b",
      0.9,
      0.9,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K2.7-Code",
      0.95,
      4,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K2-Instruct",
      1,
      3,
      "litellm"
    ],
    [
      "together",
      "stepfun-ai/Step-5",
      1,
      2.7,
      "litellm"
    ],
    [
      "together",
      "thinkingmachines/inkling",
      1,
      4.05,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-5",
      1,
      3.2,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      1.04,
      1.04,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K2.6",
      1.2,
      4.5,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2.5-72B-Instruct",
      1.2,
      1.2,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2.5-72B-Instruct-Turbo",
      1.2,
      1.2,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V3",
      1.25,
      1.25,
      "litellm"
    ],
    [
      "together",
      "meta-models/Muse-Spark-Open-816B-A42B",
      1.25,
      4.25,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-5.3",
      1.26,
      3.96,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-V4-Pro-0813",
      1.32,
      3.96,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-5.1",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "together",
      "zai-org/GLM-5.2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen4-Max",
      1.5,
      4.5,
      "litellm"
    ],
    [
      "together",
      "together-ai-81.1b-110b",
      1.8,
      1.8,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen2.5-VL-72B-Instruct",
      1.95,
      8,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K3.1-Pro",
      2,
      10,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3-Coder-480B-A35B-Instruct-FP8",
      2,
      2,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.8-2.4T-A95B",
      2,
      6,
      "litellm"
    ],
    [
      "together",
      "Qwen/Qwen3.7-Max",
      2.5,
      7.5,
      "litellm"
    ],
    [
      "together",
      "deepseek-ai/DeepSeek-R1-0528",
      3,
      7,
      "litellm"
    ],
    [
      "together",
      "moonshotai/Kimi-K3",
      3,
      15,
      "litellm"
    ],
    [
      "together",
      "meta-llama/Llama-3.1-405B-Instruct",
      3.5,
      3.5,
      "litellm"
    ],
    [
      "volcengine_ark",
      "deepseek-v3-2-251201",
      0,
      0,
      "litellm"
    ],
    [
      "volcengine_ark",
      "glm-4-7-251222",
      0,
      0,
      "litellm"
    ],
    [
      "volcengine_ark",
      "kimi-k2-thinking-251104",
      0,
      0,
      "litellm"
    ],
    [
      "volcengine_ark",
      "doubao-seed-2-1-lite-260915",
      0.115,
      0.388126,
      "litellm"
    ],
    [
      "volcengine_ark",
      "doubao-seed-2-1-turbo-260628",
      0.43125,
      2.15625,
      "litellm"
    ],
    [
      "volcengine_ark",
      "doubao-seed-2-1-pro-260628",
      0.8625,
      4.3125,
      "litellm"
    ],
    [
      "volcengine_ark",
      "doubao-seed-2-1-pro-260915",
      0.8625,
      4.3125,
      "litellm"
    ],
    [
      "xai",
      "grok-build-0.1",
      1,
      2,
      "litellm"
    ],
    [
      "xai",
      "grok-code-fast",
      1,
      2,
      "litellm"
    ],
    [
      "xai",
      "grok-code-fast-1",
      1,
      2,
      "litellm"
    ],
    [
      "xai",
      "grok-code-fast-1-0825",
      1,
      2,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-0309",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-0309-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-0309-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-0309",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-0309-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-0309-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-latest-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-latest-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-beta-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-0304",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-0304-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-0304-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-latest",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-non-reasoning-latest",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-experimental-beta-reasoning-latest",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent-0309",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent-beta-0309",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent-beta-latest",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent-experimental-beta-0304",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-multi-agent-experimental-beta-latest",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-non-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-non-reasoning-gv2",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-reasoning",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.20-reasoning-gv2",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.3",
      1.25,
      2.5,
      "litellm"
    ],
    [
      "xai",
      "grok-4.5",
      2,
      6,
      "litellm"
    ],
    [
      "xai",
      "grok-4.6",
      2,
      6,
      "litellm"
    ],
    [
      "xai",
      "grok-4.7-latest",
      2,
      6,
      "litellm"
    ],
    [
      "xai",
      "grok-build-latest",
      2,
      6,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.5-flash",
      0,
      0,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.6v-flash",
      0,
      0,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-4.7-flash",
      0,
      0,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.7-flashx",
      0.07,
      0.4,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-4-32b-0414-128k",
      0.1,
      0.1,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5.3-flash",
      0.15,
      0.5,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.5-air",
      0.2,
      1.1,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.6v",
      0.3,
      0.9,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-5.3-flashx",
      0.37,
      1.25,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-5.3-flashx-legal",
      0.37,
      1.25,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-4.5",
      0.6,
      2.2,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.5v",
      0.6,
      1.8,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.6",
      0.6,
      2.2,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.7",
      0.6,
      2.2,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5",
      1,
      3.2,
      "litellm"
    ],
    [
      "z_ai",
      "glm-4.5-airx",
      1.1,
      4.5,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5-code",
      1.2,
      5,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5-turbo",
      1.2,
      4,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-5v-turbo",
      1.2,
      4,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5.1",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5.2",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5.3",
      1.4,
      4.4,
      "litellm"
    ],
    [
      "z_ai",
      "glm-5.4",
      1.4,
      4.4,
      "modelsdev"
    ],
    [
      "z_ai",
      "glm-4.5-x",
      2.2,
      8.9,
      "litellm"
    ]
  ],
  "ledger": {
    "asOf": "2026-12-10",
    "firstDay": "2021-11-20",
    "readings": 4201596,
    "identities": 27055,
    "providers": 677,
    "moves": 27862,
    "up": 12963,
    "down": 14899,
    "modelsMoved": 4338,
    "years": [
      {
        "year": "2023",
        "moves": 65
      },
      {
        "year": "2024",
        "moves": 601
      },
      {
        "year": "2025",
        "moves": 2200
      },
      {
        "year": "2026",
        "moves": 24996
      }
    ],
    "sources": [
      {
        "source": "modelsdev-history",
        "moves": 14849
      },
      {
        "source": "openrouter-archive",
        "moves": 5031
      },
      {
        "source": "modelsdev",
        "moves": 4684
      },
      {
        "source": "litellm",
        "moves": 2361
      },
      {
        "source": "openrouter",
        "moves": 937
      }
    ],
    "largestRises": [
      {
        "id": "cloudflare-ai-gateway/llama-3-8b-instruct",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "output",
        "from": 0.83,
        "to": 830000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-1-8b-instruct",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "output",
        "from": 0.83,
        "to": 830000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-guard-3-8b",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "input",
        "from": 0.48,
        "to": 480000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-1-8b-instruct-fp8",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "output",
        "from": 0.29,
        "to": 290000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-3-70b-instruct-fp8-fast",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "input",
        "from": 0.29,
        "to": 290000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-1-8b-instruct-fp8",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "input",
        "from": 0.15,
        "to": 150000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-8b-instruct-awq",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "input",
        "from": 0.12,
        "to": 120000,
        "percent": 99999900.00000001
      },
      {
        "id": "cloudflare-ai-gateway/llama-3-1-8b-instruct-awq",
        "day": "2025-12-25",
        "source": "modelsdev-history",
        "kind": "input",
        "from": 0.12,
        "to": 120000,
        "percent": 99999900.00000001
      }
    ],
    "largestFalls": [
      {
        "id": "deepseek-chat-v3-1",
        "day": "2025-12-06",
        "source": "openrouter-archive",
        "kind": "input",
        "from": 0.2,
        "to": 0,
        "percent": -100
      },
      {
        "id": "deepseek-chat-v3-1",
        "day": "2025-12-06",
        "source": "openrouter-archive",
        "kind": "output",
        "from": 0.8,
        "to": 0,
        "percent": -100
      },
      {
        "id": "gemini-2-0-flash-exp:free",
        "day": "2026-01-26",
        "source": "openrouter-archive",
        "kind": "input",
        "from": 0.1,
        "to": 0,
        "percent": -100
      },
      {
        "id": "gemini-2-0-flash-exp:free",
        "day": "2026-01-26",
        "source": "openrouter-archive",
        "kind": "output",
        "from": 0.4,
        "to": 0,
        "percent": -100
      },
      {
        "id": "llama-4-maverick",
        "day": "2025-07-19",
        "source": "openrouter-archive",
        "kind": "input",
        "from": 0.15,
        "to": 0,
        "percent": -100
      },
      {
        "id": "llama-4-maverick",
        "day": "2025-07-19",
        "source": "openrouter-archive",
        "kind": "output",
        "from": 0.6,
        "to": 0,
        "percent": -100
      },
      {
        "id": "minimax/minimax-m1:extended",
        "day": "2025-06-24",
        "source": "openrouter-archive",
        "kind": "input",
        "from": 0.55,
        "to": 0,
        "percent": -100
      },
      {
        "id": "minimax/minimax-m1:extended",
        "day": "2025-06-24",
        "source": "openrouter-archive",
        "kind": "output",
        "from": 2.2,
        "to": 0,
        "percent": -100
      }
    ],
    "spanDays": 1846
  }
};
