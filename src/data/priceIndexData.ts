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
  "generatedAt": "2026-10-29",
  "firstRunAt": "2026-10-08T14:54:38.635Z",
  "tracked": 457,
  "priced": 431,
  "free": 19,
  "unpriced": 7,
  "medianInput": 0.5,
  "medianOutput": 2,
  "changes": 254,
  "up": 129,
  "down": 125,
  "modelsChanged": 71,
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
      "up": 12,
      "down": 10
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
      "id": "z-ai/glm-5.2",
      "name": "Z.ai: GLM 5.2",
      "day": "2026-10-17",
      "from": 0.06,
      "to": 0.62,
      "percent": 933.3333333333334,
      "delta": 0.56
    },
    {
      "id": "deepseek/deepseek-v4-flash-0731",
      "name": "DeepSeek V4 Flash 0731",
      "day": "2026-10-26",
      "from": 0.04444,
      "to": 0.44,
      "percent": 890.09900990099,
      "delta": 0.39556
    },
    {
      "id": "deepseek/deepseek-v4.1-flash",
      "name": "DeepSeek V4.1 Flash",
      "day": "2026-10-27",
      "from": 0.02,
      "to": 0.14,
      "percent": 600,
      "delta": 0.12000000000000001
    },
    {
      "id": "z-ai/glm-5.3-flash",
      "name": "Z.ai: GLM 5.3 Flash",
      "day": "2026-10-17",
      "from": 0.0232,
      "to": 0.15,
      "percent": 546.551724137931,
      "delta": 0.1268
    },
    {
      "id": "qwen/qwen3.8-27b",
      "name": "Qwen3.8 27B",
      "day": "2026-10-17",
      "from": 0.04,
      "to": 0.24,
      "percent": 499.9999999999999,
      "delta": 0.19999999999999998
    },
    {
      "id": "deepseek/deepseek-v4-pro",
      "name": "DeepSeek V4 Pro 0423",
      "day": "2026-10-26",
      "from": 0.2088,
      "to": 0.9483,
      "percent": 354.16666666666663,
      "delta": 0.7395
    },
    {
      "id": "deepseek/deepseek-v4-flash-0731",
      "name": "DeepSeek V4 Flash 0731",
      "day": "2026-10-17",
      "from": 0.016,
      "to": 0.07,
      "percent": 337.50000000000006,
      "delta": 0.054000000000000006
    }
  ],
  "falls": [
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
      "id": "qwen/qwen3.8-27b",
      "name": "Qwen3.8 27B",
      "day": "2026-10-11",
      "from": 0.425,
      "to": 0.04,
      "percent": -90.58823529411765,
      "delta": -0.385
    },
    {
      "id": "deepseek/deepseek-v4-flash-0731",
      "name": "DeepSeek V4 Flash 0731",
      "day": "2026-10-26",
      "from": 0.44,
      "to": 0.04708,
      "percent": -89.3,
      "delta": -0.39292
    },
    {
      "id": "~deepseek/deepseek-flash-latest",
      "name": "DeepSeek Flash Latest",
      "day": "2026-10-10",
      "from": 0.016,
      "to": 0.0021,
      "percent": -86.875,
      "delta": -0.013900000000000001
    },
    {
      "id": "z-ai/glm-5.3-flash",
      "name": "Z.ai: GLM 5.3 Flash",
      "day": "2026-10-13",
      "from": 0.15,
      "to": 0.0232,
      "percent": -84.53333333333333,
      "delta": -0.1268
    },
    {
      "id": "meta-llama/llama-3.3-70b-instruct",
      "name": "Meta: Llama 3.3 70B Instruct",
      "day": "2026-10-17",
      "from": 0.59,
      "to": 0.1,
      "percent": -83.05084745762711,
      "delta": -0.49
    },
    {
      "id": "deepseek/deepseek-v4-flash",
      "name": "DeepSeek V4 Flash 0423",
      "day": "2026-10-13",
      "from": 0.03,
      "to": 0.0057,
      "percent": -81,
      "delta": -0.0243
    },
    {
      "id": "qwen/qwen3.8-27b",
      "name": "Qwen3.8 27B",
      "day": "2026-10-28",
      "from": 0.2,
      "to": 0.039,
      "percent": -80.5,
      "delta": -0.161
    },
    {
      "id": "deepseek/deepseek-v4-pro",
      "name": "DeepSeek V4 Pro 0423",
      "day": "2026-10-11",
      "from": 0.9483,
      "to": 0.2088,
      "percent": -77.98165137614679,
      "delta": -0.7395
    },
    {
      "id": "reflection/beam-1.0-501b-a23b",
      "name": "Reflection: Beam 1.0 501B A23B",
      "day": "2026-10-25",
      "from": 1,
      "to": 0.25,
      "percent": -75,
      "delta": -0.75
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
    "id": "~deepseek/deepseek-flash-latest",
    "name": "DeepSeek Flash Latest",
    "day": "2026-10-11",
    "from": 0.0021,
    "to": 0.0348,
    "percent": 1557.1428571428573,
    "delta": 0.0327
  },
  "spanDays": 20
};
