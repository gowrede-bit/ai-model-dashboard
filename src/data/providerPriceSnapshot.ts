/**
 * Provider price snapshot — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/snapshot-provider-prices.mjs
 *
 * The published prices of DeepInfra, Novita and the Hugging Face router, read keyless from
 * their own /models endpoints. `prices` is one current reading per key, the diff base for
 * the next run; `changes` is append-only and records only values that MOVED.
 *
 * Every figure carries the source it came from and the day it was read. Units per source are
 * verified in scripts/lib/providerPriceSources.mjs — nothing here is converted on a hunch.
 * A null price means the source published none; it never means zero.
 *
 * Imported by the app: src/services/providerPrices.ts reads it to price discovered model
 * cards, so it does enter the bundle — unlike the 392 KB registry snapshot, which does not.
 */
import type { ProviderPriceSnapshot } from '../types/providerPrices';

export const PROVIDER_PRICE_SNAPSHOT: ProviderPriceSnapshot = {
  "scope": "Published prices read keyless from three providers' own /models endpoints: DeepInfra (metadata.pricing, USD per 1M tokens), Novita (pricing.*.price_per_m_decimal, USD per 1M tokens) and the Hugging Face router (providers[].pricing per underlying provider, a no-markup pass-through of that provider's own rate). One current reading per (source, model[, provider]); changes are append-only and record only values that MOVED. A null price means the source published none — never zero. History begins at the first run and cannot be backfilled. This is each provider's own listing price: for a model served directly by its publisher it is the publisher's rate, and for the HF router it is the named underlying provider's rate as HF publishes it.",
  "firstRunAt": "2026-10-25T13:15:41.986Z",
  "sources": {
    "deepinfra": {
      "url": "https://api.deepinfra.com/v1/openai/models",
      "authority": "vendor",
      "label": "DeepInfra",
      "note": "DeepInfra's own listing price, from its public /models endpoint (keyless). USD per 1M tokens, verified against deepinfra.com/pricing.",
      "readAt": "2026-12-12",
      "ok": false,
      "error": "fetch failed",
      "listings": 167
    },
    "novita": {
      "url": "https://api.novita.ai/v3/openai/models",
      "authority": "vendor",
      "label": "Novita AI",
      "note": "Novita's own listing price, from its public /models endpoint (keyless). USD per 1M tokens, from the endpoint's own per-million decimal field.",
      "readAt": "2026-12-12",
      "ok": false,
      "error": "fetch failed",
      "listings": 45
    },
    "huggingface": {
      "url": "https://router.huggingface.co/v1/models",
      "authority": "vendor",
      "label": "Hugging Face Inference Providers",
      "note": "The HF router's published price for the named underlying provider — a pass-through of that provider's own rate, no markup (HF docs), cross-checked against DeepInfra and Novita directly.",
      "readAt": "2026-12-12",
      "ok": false,
      "error": "fetch failed",
      "listings": 434
    }
  },
  "prices": {
    "deepinfra:anthropic/claude-fable-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-fable-5",
      "provider": null,
      "input": 10,
      "output": 50,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-haiku-4-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-haiku-4-5",
      "provider": null,
      "input": 1,
      "output": 5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-opus-4-7": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-opus-4-7",
      "provider": null,
      "input": 5,
      "output": 25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-opus-4-8": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-opus-4-8",
      "provider": null,
      "input": 5,
      "output": 25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-opus-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-opus-5",
      "provider": null,
      "input": 5,
      "output": 25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-opus-5-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-opus-5-5",
      "provider": null,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-sonnet-4-6": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-sonnet-4-6",
      "provider": null,
      "input": 2.9999999999999996,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-sonnet-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-sonnet-5",
      "provider": null,
      "input": 2.9999999999999996,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:anthropic/claude-sonnet-5-5": {
      "source": "deepinfra",
      "modelId": "anthropic/claude-sonnet-5-5",
      "provider": null,
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-base-en-v1.5": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-base-en-v1.5",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-en-icl": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-en-icl",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-large-en-v1.5": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-large-en-v1.5",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-m3": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-m3",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-m3-multi": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-m3-multi",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:BAAI/bge-m3-multi-8k": {
      "source": "deepinfra",
      "modelId": "BAAI/bge-m3-multi-8k",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-1-dev": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-1-dev",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-1-schnell": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-1-schnell",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-1.1-pro": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-1.1-pro",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-2-dev": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-2-dev",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-2-klein-4b": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-2-klein-4b",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-2-klein-9b": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-2-klein-9b",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-2-max": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-2-max",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:black-forest-labs/FLUX-2-pro": {
      "source": "deepinfra",
      "modelId": "black-forest-labs/FLUX-2-pro",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:bosonai/HiggsAudioV2.5": {
      "source": "deepinfra",
      "modelId": "bosonai/HiggsAudioV2.5",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/blur_background": {
      "source": "deepinfra",
      "modelId": "Bria/blur_background",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/Bria-3.2": {
      "source": "deepinfra",
      "modelId": "Bria/Bria-3.2",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/Bria-3.2-vector": {
      "source": "deepinfra",
      "modelId": "Bria/Bria-3.2-vector",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/erase_foreground": {
      "source": "deepinfra",
      "modelId": "Bria/erase_foreground",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/expand": {
      "source": "deepinfra",
      "modelId": "Bria/expand",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/fibo_edit": {
      "source": "deepinfra",
      "modelId": "Bria/fibo_edit",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/fibo_edit-1.5": {
      "source": "deepinfra",
      "modelId": "Bria/fibo_edit-1.5",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/fibo-2.0": {
      "source": "deepinfra",
      "modelId": "Bria/fibo-2.0",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/remove_background": {
      "source": "deepinfra",
      "modelId": "Bria/remove_background",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Bria/remove_background_guided": {
      "source": "deepinfra",
      "modelId": "Bria/remove_background_guided",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:ByteDance/Seed-2.0-code": {
      "source": "deepinfra",
      "modelId": "ByteDance/Seed-2.0-code",
      "provider": null,
      "input": 0.5,
      "output": 2.9999999999999996,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "deepinfra:ByteDance/Seed-2.0-pro": {
      "source": "deepinfra",
      "modelId": "ByteDance/Seed-2.0-pro",
      "provider": null,
      "input": 0.5,
      "output": 2.9999999999999996,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "deepinfra:ByteDance/Seedance-2.0": {
      "source": "deepinfra",
      "modelId": "ByteDance/Seedance-2.0",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:ByteDance/Seedream-4": {
      "source": "deepinfra",
      "modelId": "ByteDance/Seedream-4",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-R1-0528": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-R1-0528",
      "provider": null,
      "input": 0.5,
      "output": 2.15,
      "cacheRead": 0.35,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V3": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V3",
      "provider": null,
      "input": 0.32,
      "output": 0.8899999999999999,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V3.1": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V3.1",
      "provider": null,
      "input": 0.25,
      "output": 0.95,
      "cacheRead": 0.13,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V3.2": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V3.2",
      "provider": null,
      "input": 0.26,
      "output": 0.38,
      "cacheRead": 0.13,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4-Flash": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": null,
      "input": 0.09,
      "output": 0.18,
      "cacheRead": 0.018,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4-Flash-0731": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": null,
      "input": 0.060000000000000005,
      "output": 0.18,
      "cacheRead": 0.015000000000000001,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4-Flash-Vision-Exp": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
      "provider": null,
      "input": 0.43999999999999995,
      "output": 1.32,
      "cacheRead": 0.013999999199999998,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4-Pro": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": null,
      "input": 1.2999999999999998,
      "output": 2.5999999999999996,
      "cacheRead": 0.10000000399999999,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4-Pro-0813": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": null,
      "input": 1.2999999999999998,
      "output": 2.5999999999999996,
      "cacheRead": 0.10000000399999999,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4.1-Flash": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": null,
      "input": 0.2,
      "output": 0.6,
      "cacheRead": 0.006,
      "at": "2026-12-12"
    },
    "deepinfra:deepseek-ai/DeepSeek-V4.1-Flash-1017": {
      "source": "deepinfra",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": null,
      "input": 0.2,
      "output": 0.6,
      "cacheRead": 0.006,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-2.5-flash": {
      "source": "deepinfra",
      "modelId": "google/gemini-2.5-flash",
      "provider": null,
      "input": 0.3,
      "output": 2.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-2.5-pro": {
      "source": "deepinfra",
      "modelId": "google/gemini-2.5-pro",
      "provider": null,
      "input": 1.25,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-3-pro-image": {
      "source": "deepinfra",
      "modelId": "google/gemini-3-pro-image",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-3.1-flash-lite": {
      "source": "deepinfra",
      "modelId": "google/gemini-3.1-flash-lite",
      "provider": null,
      "input": 0.25,
      "output": 1.4999999999999998,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-3.1-pro": {
      "source": "deepinfra",
      "modelId": "google/gemini-3.1-pro",
      "provider": null,
      "input": 2,
      "output": 11.999999999999998,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-3.5-flash": {
      "source": "deepinfra",
      "modelId": "google/gemini-3.5-flash",
      "provider": null,
      "input": 1.4999999999999998,
      "output": 9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemini-3.7-flash": {
      "source": "deepinfra",
      "modelId": "google/gemini-3.7-flash",
      "provider": null,
      "input": 0.7499999999999999,
      "output": 3.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-3-12b-it": {
      "source": "deepinfra",
      "modelId": "google/gemma-3-12b-it",
      "provider": null,
      "input": 0.05,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-3-27b-it": {
      "source": "deepinfra",
      "modelId": "google/gemma-3-27b-it",
      "provider": null,
      "input": 0.08,
      "output": 0.16,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-3-4b-it": {
      "source": "deepinfra",
      "modelId": "google/gemma-3-4b-it",
      "provider": null,
      "input": 0.05,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-4-26B-A4B-it": {
      "source": "deepinfra",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": null,
      "input": 0.07,
      "output": 0.33999999999999997,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-4-31B-it": {
      "source": "deepinfra",
      "modelId": "google/gemma-4-31B-it",
      "provider": null,
      "input": 0.2,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-4-31B-it-turbo": {
      "source": "deepinfra",
      "modelId": "google/gemma-4-31B-it-turbo",
      "provider": null,
      "input": 0.09,
      "output": 0.33999999999999997,
      "cacheRead": 0.050000000399999994,
      "at": "2026-12-12"
    },
    "deepinfra:google/gemma-4-31B-it-Ultra": {
      "source": "deepinfra",
      "modelId": "google/gemma-4-31B-it-Ultra",
      "provider": null,
      "input": 0.27,
      "output": 0.76,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/nano-banana-2": {
      "source": "deepinfra",
      "modelId": "google/nano-banana-2",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/nano-banana-2-lite": {
      "source": "deepinfra",
      "modelId": "google/nano-banana-2-lite",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/nano-banana-pro": {
      "source": "deepinfra",
      "modelId": "google/nano-banana-pro",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/veo-3.1": {
      "source": "deepinfra",
      "modelId": "google/veo-3.1",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:google/veo-3.1-fast": {
      "source": "deepinfra",
      "modelId": "google/veo-3.1-fast",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:hexgrad/Kokoro-82M": {
      "source": "deepinfra",
      "modelId": "hexgrad/Kokoro-82M",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:inclusionAI/Ling-3.2-flash": {
      "source": "deepinfra",
      "modelId": "inclusionAI/Ling-3.2-flash",
      "provider": null,
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.06,
      "at": "2026-12-12"
    },
    "deepinfra:inclusionAI/LingSante-3.1-air-VL": {
      "source": "deepinfra",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": null,
      "input": 0.12000000000000001,
      "output": 0.36,
      "cacheRead": 0.024000000000000004,
      "at": "2026-12-12"
    },
    "deepinfra:intfloat/e5-base-v2": {
      "source": "deepinfra",
      "modelId": "intfloat/e5-base-v2",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:intfloat/e5-large-v2": {
      "source": "deepinfra",
      "modelId": "intfloat/e5-large-v2",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:intfloat/multilingual-e5-large": {
      "source": "deepinfra",
      "modelId": "intfloat/multilingual-e5-large",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:intfloat/multilingual-e5-large-instruct": {
      "source": "deepinfra",
      "modelId": "intfloat/multilingual-e5-large-instruct",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:inworld-ai/realtime-tts-2": {
      "source": "deepinfra",
      "modelId": "inworld-ai/realtime-tts-2",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Lightricks/LTX-2.3-Fast": {
      "source": "deepinfra",
      "modelId": "Lightricks/LTX-2.3-Fast",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Lightricks/LTX-2.3-Pro": {
      "source": "deepinfra",
      "modelId": "Lightricks/LTX-2.3-Pro",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Lightricks/LTX-2.5-Fast": {
      "source": "deepinfra",
      "modelId": "Lightricks/LTX-2.5-Fast",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Lightricks/LTX-2.5-Pro": {
      "source": "deepinfra",
      "modelId": "Lightricks/LTX-2.5-Pro",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:meta-llama/Llama-3.3-70B-Instruct-Turbo": {
      "source": "deepinfra",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      "provider": null,
      "input": 0.1,
      "output": 0.32,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:meta-llama/Llama-4-Scout-17B-16E-Instruct": {
      "source": "deepinfra",
      "modelId": "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      "provider": null,
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:meta-llama/Llama-Guard-4-12B": {
      "source": "deepinfra",
      "modelId": "meta-llama/Llama-Guard-4-12B",
      "provider": null,
      "input": 0.18,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo": {
      "source": "deepinfra",
      "modelId": "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      "provider": null,
      "input": 0.02,
      "output": 0.04,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:meta-models/Muse-Glimmer-30B": {
      "source": "deepinfra",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": null,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.039999999,
      "at": "2026-12-12"
    },
    "deepinfra:MiniMaxAI/MiniMax-M3": {
      "source": "deepinfra",
      "modelId": "MiniMaxAI/MiniMax-M3",
      "provider": null,
      "input": 0.28,
      "output": 1.1,
      "cacheRead": 0.05600000000000001,
      "at": "2026-12-12"
    },
    "deepinfra:mistralai/Mistral-Nemo-Instruct-2407": {
      "source": "deepinfra",
      "modelId": "mistralai/Mistral-Nemo-Instruct-2407",
      "provider": null,
      "input": 0.029,
      "output": 0.030000000000000002,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:mistralai/Mistral-Small-24B-Instruct-2501": {
      "source": "deepinfra",
      "modelId": "mistralai/Mistral-Small-24B-Instruct-2501",
      "provider": null,
      "input": 0.05,
      "output": 0.08,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:mistralai/Mistral-Small-3.2-24B-Instruct-2506": {
      "source": "deepinfra",
      "modelId": "mistralai/Mistral-Small-3.2-24B-Instruct-2506",
      "provider": null,
      "input": 0.075,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:mistralai/Voxtral-Mini-3B-2507": {
      "source": "deepinfra",
      "modelId": "mistralai/Voxtral-Mini-3B-2507",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:mistralai/Voxtral-Small-24B-2507": {
      "source": "deepinfra",
      "modelId": "mistralai/Voxtral-Small-24B-2507",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:moonshotai/Kimi-K2.6": {
      "source": "deepinfra",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": null,
      "input": 0.7499999999999999,
      "output": 3.5,
      "cacheRead": 0.15,
      "at": "2026-12-12"
    },
    "deepinfra:moonshotai/Kimi-K3": {
      "source": "deepinfra",
      "modelId": "moonshotai/Kimi-K3",
      "provider": null,
      "input": 2.8499999999999996,
      "output": 14.25,
      "cacheRead": 0.285,
      "at": "2026-12-12"
    },
    "deepinfra:moonshotai/Kimi-K3.1-Pro": {
      "source": "deepinfra",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": null,
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/llama-nemotron-embed-vl-1b-v2": {
      "source": "deepinfra",
      "modelId": "nvidia/llama-nemotron-embed-vl-1b-v2",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/Nemotron-3.5-ASR-Streaming-Multilingual-0.6b": {
      "source": "deepinfra",
      "modelId": "nvidia/Nemotron-3.5-ASR-Streaming-Multilingual-0.6b",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/NVIDIA-Nemotron-3-Super-120B-A12B": {
      "source": "deepinfra",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Super-120B-A12B",
      "provider": null,
      "input": 0.075,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B": {
      "source": "deepinfra",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B",
      "provider": null,
      "input": 0.5,
      "output": 2.2,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/NVIDIA-Nemotron-3.5-Lightning": {
      "source": "deepinfra",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning",
      "provider": null,
      "input": 0.060000000000000005,
      "output": 0.16,
      "cacheRead": 0.030000000000000002,
      "at": "2026-12-12"
    },
    "deepinfra:nvidia/NVIDIA-Nemotron-3.5-Super-VL": {
      "source": "deepinfra",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL",
      "provider": null,
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.0199999995,
      "at": "2026-12-12"
    },
    "deepinfra:openai/gpt-oss-120b": {
      "source": "deepinfra",
      "modelId": "openai/gpt-oss-120b",
      "provider": null,
      "input": 0.037,
      "output": 0.16999999999999998,
      "cacheRead": 0.0185,
      "at": "2026-12-12"
    },
    "deepinfra:openai/gpt-oss-120b-Ultra": {
      "source": "deepinfra",
      "modelId": "openai/gpt-oss-120b-Ultra",
      "provider": null,
      "input": 0.2,
      "output": 0.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:openai/gpt-oss-20b": {
      "source": "deepinfra",
      "modelId": "openai/gpt-oss-20b",
      "provider": null,
      "input": 0.030000000000000002,
      "output": 0.14,
      "cacheRead": 0.015000000000000001,
      "at": "2026-12-12"
    },
    "deepinfra:openai/whisper-large-v3": {
      "source": "deepinfra",
      "modelId": "openai/whisper-large-v3",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:openai/whisper-large-v3-turbo": {
      "source": "deepinfra",
      "modelId": "openai/whisper-large-v3-turbo",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Pixverse/Pixverse-6-T2V": {
      "source": "deepinfra",
      "modelId": "Pixverse/Pixverse-6-T2V",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Pixverse/Pixverse-T2V": {
      "source": "deepinfra",
      "modelId": "Pixverse/Pixverse-T2V",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Pixverse/Pixverse-T2V-HD": {
      "source": "deepinfra",
      "modelId": "Pixverse/Pixverse-T2V-HD",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:PrunaAI/p-image": {
      "source": "deepinfra",
      "modelId": "PrunaAI/p-image",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:PrunaAI/p-video": {
      "source": "deepinfra",
      "modelId": "PrunaAI/p-video",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen2.5-72B-Instruct": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen2.5-72B-Instruct",
      "provider": null,
      "input": 0.36,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-14B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-14B",
      "provider": null,
      "input": 0.12000000000000001,
      "output": 0.24000000000000002,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-235B-A22B-Instruct-2507": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": null,
      "input": 0.09,
      "output": 0.55,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-30B-A3B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-30B-A3B",
      "provider": null,
      "input": 0.12000000000000001,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-32B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-32B",
      "provider": null,
      "input": 0.08,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-ASR-0.6B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-ASR-0.6B",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-ASR-1.7B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-ASR-1.7B",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-Coder-480B-A35B-Instruct-Turbo": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-Coder-480B-A35B-Instruct-Turbo",
      "provider": null,
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.09999999899999999,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-Embedding-0.6B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-Embedding-0.6B",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-Embedding-4B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-Embedding-4B",
      "provider": null,
      "input": 0.02,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-Embedding-8B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-Embedding-8B",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-Next-80B-A3B-Instruct": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-Next-80B-A3B-Instruct",
      "provider": null,
      "input": 0.09,
      "output": 1.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-TTS": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-TTS",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-TTS-VoiceDesign": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-TTS-VoiceDesign",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-VL-235B-A22B-Instruct": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-VL-235B-A22B-Instruct",
      "provider": null,
      "input": 0.2,
      "output": 0.8799999999999999,
      "cacheRead": 0.11000000000000001,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3-VL-30B-A3B-Instruct": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3-VL-30B-A3B-Instruct",
      "provider": null,
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.5-27B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.5-27B",
      "provider": null,
      "input": 0.26,
      "output": 2.5999999999999996,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.5-35B-A3B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.5-35B-A3B",
      "provider": null,
      "input": 0.14,
      "output": 1,
      "cacheRead": 0.05000000040000001,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.5-397B-A17B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.5-397B-A17B",
      "provider": null,
      "input": 0.45,
      "output": 2.9999999999999996,
      "cacheRead": 0.22000000050000001,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.5-9B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": null,
      "input": 0.1,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.6-27B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": null,
      "input": 0.32,
      "output": 3.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.6-35B-A3B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": null,
      "input": 0.1,
      "output": 0.95,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.7-Max": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.7-Max",
      "provider": null,
      "input": 2.5,
      "output": 7.5,
      "cacheRead": 0.5,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.8-27B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": null,
      "input": 0.2,
      "output": 2.5,
      "cacheRead": 0.05,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.8-Flash": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.8-Flash",
      "provider": null,
      "input": 0.113,
      "output": 0.382,
      "cacheRead": 0.01409999988,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen3.8-Max": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen3.8-Max",
      "provider": null,
      "input": 1.6500000000000001,
      "output": 4.9510000000000005,
      "cacheRead": 0.20599999200000002,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen4-35B-A3B": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": null,
      "input": 0.060000000000000005,
      "output": 0.36,
      "cacheRead": 0.0030000000000000005,
      "at": "2026-12-12"
    },
    "deepinfra:Qwen/Qwen4-Max": {
      "source": "deepinfra",
      "modelId": "Qwen/Qwen4-Max",
      "provider": null,
      "input": 1.4129999999999998,
      "output": 4.24,
      "cacheRead": 0.07100000009999999,
      "at": "2026-12-12"
    },
    "deepinfra:RadixArk/DaisyRose-27B": {
      "source": "deepinfra",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": null,
      "input": 0.2,
      "output": 2.5,
      "cacheRead": 0.05,
      "at": "2026-12-12"
    },
    "deepinfra:ResembleAI/chatterbox-multilingual": {
      "source": "deepinfra",
      "modelId": "ResembleAI/chatterbox-multilingual",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:ResembleAI/chatterbox-turbo": {
      "source": "deepinfra",
      "modelId": "ResembleAI/chatterbox-turbo",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/all-MiniLM-L12-v2": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/all-MiniLM-L12-v2",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/all-MiniLM-L6-v2": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/all-MiniLM-L6-v2",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/all-mpnet-base-v2": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/all-mpnet-base-v2",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/clip-ViT-B-32": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/clip-ViT-B-32",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/clip-ViT-B-32-multilingual-v1": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/clip-ViT-B-32-multilingual-v1",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/multi-qa-mpnet-base-dot-v1": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/multi-qa-mpnet-base-dot-v1",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sentence-transformers/paraphrase-MiniLM-L6-v2": {
      "source": "deepinfra",
      "modelId": "sentence-transformers/paraphrase-MiniLM-L6-v2",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:sesame/csm-1b": {
      "source": "deepinfra",
      "modelId": "sesame/csm-1b",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:shibing624/text2vec-base-chinese": {
      "source": "deepinfra",
      "modelId": "shibing624/text2vec-base-chinese",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:tencent/Hy4": {
      "source": "deepinfra",
      "modelId": "tencent/Hy4",
      "provider": null,
      "input": 0.834,
      "output": 2.5010000000000003,
      "cacheRead": 0.04199999814,
      "at": "2026-12-12"
    },
    "deepinfra:tencent/Hy4-flash": {
      "source": "deepinfra",
      "modelId": "tencent/Hy4-flash",
      "provider": null,
      "input": 0.07,
      "output": 0.28099999999999997,
      "cacheRead": 0.0029999998000000004,
      "at": "2026-12-12"
    },
    "deepinfra:thenlper/gte-base": {
      "source": "deepinfra",
      "modelId": "thenlper/gte-base",
      "provider": null,
      "input": 0.005,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:thenlper/gte-large": {
      "source": "deepinfra",
      "modelId": "thenlper/gte-large",
      "provider": null,
      "input": 0.01,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:thinkingmachines/Inkling-2-Mini": {
      "source": "deepinfra",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": null,
      "input": 0.075,
      "output": 0.3,
      "cacheRead": 0.015,
      "at": "2026-12-12"
    },
    "deepinfra:thinkingmachines/Inkling-2-Small": {
      "source": "deepinfra",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": null,
      "input": 0.3,
      "output": 1,
      "cacheRead": 0.03,
      "at": "2026-12-12"
    },
    "deepinfra:thinkingmachines/Inkling-Small": {
      "source": "deepinfra",
      "modelId": "thinkingmachines/Inkling-Small",
      "provider": null,
      "input": 0.45,
      "output": 1.2,
      "cacheRead": 0.099999999,
      "at": "2026-12-12"
    },
    "deepinfra:Wan-AI/Wan2.2-T2V-A14B": {
      "source": "deepinfra",
      "modelId": "Wan-AI/Wan2.2-T2V-A14B",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:XiaomiMiMo/MiMo-V2.5-tts": {
      "source": "deepinfra",
      "modelId": "XiaomiMiMo/MiMo-V2.5-tts",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:XiaomiMiMo/MiMo-V2.5-tts-voicedesign": {
      "source": "deepinfra",
      "modelId": "XiaomiMiMo/MiMo-V2.5-tts-voicedesign",
      "provider": null,
      "input": null,
      "output": null,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "deepinfra:XiaomiMiMo/MiMo-V2.6-Flash": {
      "source": "deepinfra",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash",
      "provider": null,
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.0028000000000000004,
      "at": "2026-12-12"
    },
    "deepinfra:XiaomiMiMo/MiMo-V2.6-Pro": {
      "source": "deepinfra",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Pro",
      "provider": null,
      "input": 0.43,
      "output": 0.87,
      "cacheRead": 0.0035999987000000003,
      "at": "2026-12-12"
    },
    "deepinfra:zai-org/GLM-4.6": {
      "source": "deepinfra",
      "modelId": "zai-org/GLM-4.6",
      "provider": null,
      "input": 0.5,
      "output": 2,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "deepinfra:zai-org/GLM-4.7": {
      "source": "deepinfra",
      "modelId": "zai-org/GLM-4.7",
      "provider": null,
      "input": 0.4,
      "output": 1.75,
      "cacheRead": 0.08000000000000002,
      "at": "2026-12-12"
    },
    "deepinfra:zai-org/GLM-5.2": {
      "source": "deepinfra",
      "modelId": "zai-org/GLM-5.2",
      "provider": null,
      "input": 0.7499999999999999,
      "output": 2.4,
      "cacheRead": 0.1400000025,
      "at": "2026-12-12"
    },
    "deepinfra:zai-org/GLM-5.3": {
      "source": "deepinfra",
      "modelId": "zai-org/GLM-5.3",
      "provider": null,
      "input": 0.9,
      "output": 4,
      "cacheRead": 0.199999998,
      "at": "2026-12-12"
    },
    "deepinfra:zai-org/GLM-5.3-Flash": {
      "source": "deepinfra",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": null,
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "amazon-bedrock",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:doubleword": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "input": 0.78,
      "output": 2.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:featherless-ai": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "featherless-ai",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:inference-net": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "inference-net",
      "input": 0.9,
      "output": 2.7,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:io-net": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "io-net",
      "input": 0.85,
      "output": 2.55,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:morph": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "morph",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:pareto-inference": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "pareto-inference",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:primalabs": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "primalabs",
      "input": 0.95,
      "output": 2.85,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:reka": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "reka",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:relace": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "relace",
      "input": 0.8,
      "output": 2.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Amazon-FMR/Ergo:wafer": {
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "wafer",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:ByteDance-Seed/UI-TARS-1.5-7B:parasail": {
      "source": "huggingface",
      "modelId": "ByteDance-Seed/UI-TARS-1.5-7B",
      "provider": "parasail",
      "input": 0.1,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:CohereLabs/command-a-plus-05-2026-bf16:cohere": {
      "source": "huggingface",
      "modelId": "CohereLabs/command-a-plus-05-2026-bf16",
      "provider": "cohere",
      "input": 0.3,
      "output": 1.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-R1-0528:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-R1-0528",
      "provider": "deepinfra",
      "input": 0.5,
      "output": 2.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-R1-0528:featherless-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-R1-0528",
      "provider": "featherless-ai",
      "input": 1,
      "output": 2.625,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V3-0324:featherless-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3-0324",
      "provider": "featherless-ai",
      "input": 1,
      "output": 2.625,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V3:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3",
      "provider": "deepinfra",
      "input": 0.32,
      "output": 0.89,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V3.1:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3.1",
      "provider": "deepinfra",
      "input": 0.25,
      "output": 0.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V3.2:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3.2",
      "provider": "deepinfra",
      "input": 0.26,
      "output": 0.38,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V3.2:featherless-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3.2",
      "provider": "featherless-ai",
      "input": 0.54,
      "output": 0.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:baseten": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "baseten",
      "input": 0.13,
      "output": 0.26,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "input": 0.08,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:coreweave": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "coreweave",
      "input": 0.13,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "deepinfra",
      "input": 0.06,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:digitalocean": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "digitalocean",
      "input": 0.119,
      "output": 0.238,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:doubleword": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "doubleword",
      "input": 0.09,
      "output": 0.22,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:nebius": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "nebius",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:parasail": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "parasail",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "relace",
      "input": 0.14,
      "output": 0.14,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:sail-research": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "sail-research",
      "input": 0.15,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:venice": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "venice",
      "input": 0.13,
      "output": 0.26,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "input": 0.0458,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash-Vision-Exp:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
      "provider": "deepinfra",
      "input": 0.2156,
      "output": 0.6468,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash:azure": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "azure",
      "input": 0.21,
      "output": 0.56,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash:cohere": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "cohere",
      "input": 0.07,
      "output": 0.14,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "deepinfra",
      "input": 0.09,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash:parasail": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "parasail",
      "input": 0.14,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "input": 0.07,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:baseten": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "baseten",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:coreweave": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "coreweave",
      "input": 1.31,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "deepinfra",
      "input": 1.3,
      "output": 2.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:digitalocean": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "digitalocean",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:nebius": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "nebius",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:parasail": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "parasail",
      "input": 1.32,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:pearl-research": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "pearl-research",
      "input": 1.1,
      "output": 3.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "input": 0.55,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "input": 0.77,
      "output": 4.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro:azure": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "azure",
      "input": 1.91,
      "output": 3.83,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "deepinfra",
      "input": 1.3,
      "output": 2.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "input": 0.89,
      "output": 1.5069,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "baseten",
      "input": 0.231,
      "output": 0.924,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cloudflare": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cloudflare",
      "input": 0.075,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cohere": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cohere",
      "input": 0.045,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:coreweave": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "coreweave",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:crusoe": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "crusoe",
      "input": 0.2117,
      "output": 0.876,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "deepinfra",
      "input": 0.098,
      "output": 0.294,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:digitalocean": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "digitalocean",
      "input": 0.195,
      "output": 0.78,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "input": 0.21,
      "output": 0.84,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:featherless-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "featherless-ai",
      "input": 0.225,
      "output": 0.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "input": 0.18,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inference-net": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inference-net",
      "input": 0.08,
      "output": 0.635,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:ionstream": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "ionstream",
      "input": 0.21,
      "output": 0.62,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:makora": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "makora",
      "input": 0.15,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:mistral": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "mistral",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modal": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modal",
      "input": 0.25,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modelrun": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modelrun",
      "input": 0.055,
      "output": 0.29,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:morph": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "morph",
      "input": 0.059,
      "output": 0.52,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:near-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "near-ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:nebius": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "nebius",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:parasail": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "parasail",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pareto-inference": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pareto-inference",
      "input": 0.075,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "input": 0.09,
      "output": 0.45,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pearl-research": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pearl-research",
      "input": 0.05,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primalabs": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primalabs",
      "input": 0.105,
      "output": 0.42,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "input": 0.194,
      "output": 0.7,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:reka": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "reka",
      "input": 0.1,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "relace",
      "input": 0.08,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:river": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "river",
      "input": 0.12,
      "output": 0.48,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:sail-research": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "sail-research",
      "input": 0.026,
      "output": 0.26,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:tenstorrent": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "tenstorrent",
      "input": 0.051,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:together": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "together",
      "input": 0.2,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:venice": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "venice",
      "input": 0.18,
      "output": 0.72,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:wafer": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "wafer",
      "input": 0.036,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:baseten": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "baseten",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:cohere": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "cohere",
      "input": 0.195,
      "output": 0.66,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:coreweave": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "coreweave",
      "input": 0.13,
      "output": 0.59,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:crusoe": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "crusoe",
      "input": 0.2117,
      "output": 0.876,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:deepinfra": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "deepinfra",
      "input": 0.14,
      "output": 0.42,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:digitalocean": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "digitalocean",
      "input": 0.225,
      "output": 0.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:featherless-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "featherless-ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:fireworks-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "fireworks-ai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:inference-net": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "inference-net",
      "input": 0.103,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:ionstream": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "ionstream",
      "input": 0.2,
      "output": 0.7,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:makora": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "makora",
      "input": 0.26,
      "output": 1.17,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:modal": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "modal",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:parasail": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "parasail",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:particle-ai": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "particle-ai",
      "input": 0.11,
      "output": 0.48,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:reka": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "reka",
      "input": 0.12,
      "output": 0.64,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:relace": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "relace",
      "input": 0.15,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:river": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "river",
      "input": 0.12,
      "output": 0.48,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:together": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "together",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:venice": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "venice",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:wafer": {
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "wafer",
      "input": 0.05,
      "output": 0.48,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:dphn/Dolphin-Mistral-24B-Venice-Edition:venice": {
      "source": "huggingface",
      "modelId": "dphn/Dolphin-Mistral-24B-Venice-Edition",
      "provider": "venice",
      "input": 0.2,
      "output": 0.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-2-27b-it:nextbit": {
      "source": "huggingface",
      "modelId": "google/gemma-2-27b-it",
      "provider": "nextbit",
      "input": 0.65,
      "output": 0.65,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-12b-it:deepinfra": {
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "deepinfra",
      "input": 0.05,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-12b-it:nextbit": {
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "nextbit",
      "input": 0.35,
      "output": 0.45,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-27b-it:deepinfra": {
      "source": "huggingface",
      "modelId": "google/gemma-3-27b-it",
      "provider": "deepinfra",
      "input": 0.08,
      "output": 0.16,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-27b-it:nebius": {
      "source": "huggingface",
      "modelId": "google/gemma-3-27b-it",
      "provider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-27b-it:parasail": {
      "source": "huggingface",
      "modelId": "google/gemma-3-27b-it",
      "provider": "parasail",
      "input": 0.08,
      "output": 0.45,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-4b-it:deepinfra": {
      "source": "huggingface",
      "modelId": "google/gemma-3-4b-it",
      "provider": "deepinfra",
      "input": 0.05,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-3-4b-it:parasail": {
      "source": "huggingface",
      "modelId": "google/gemma-3-4b-it",
      "provider": "parasail",
      "input": 0.04,
      "output": 0.05,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "amazon-bedrock",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:cloudflare": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "cloudflare",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:coreweave": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "coreweave",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:deepinfra": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "deepinfra",
      "input": 0.07,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:google-vertex": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "google-vertex",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:io-net": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "io-net",
      "input": 0.06164,
      "output": 0.2668,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:makora": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "makora",
      "input": 0.09,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:nextbit": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "input": 0.0675,
      "output": 0.2025,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:parasail": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "parasail",
      "input": 0.13,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-26B-A4B-it:primeintellect": {
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "input": 0.091,
      "output": 0.328,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "amazon-bedrock",
      "input": 0.14,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:coreweave": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "coreweave",
      "input": 0.1,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:crusoe": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "crusoe",
      "input": 0.14,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:deepinfra": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "deepinfra",
      "input": 0.2,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:friendli": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "friendli",
      "input": 0.14,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:inferact-vllm": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "inferact-vllm",
      "input": 0.12,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:makora": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "makora",
      "input": 0.12,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:modal": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "modal",
      "input": 0.34,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:modelrun": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "modelrun",
      "input": 0.125,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:nextbit": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "nextbit",
      "input": 0.125,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:open-inference": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "open-inference",
      "input": 0.1,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:parasail": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "parasail",
      "input": 0.15,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:google/gemma-4-31B-it:primeintellect": {
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "input": 0.2,
      "output": 0.335,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Gryphe/MythoMax-L2-13b:parasail": {
      "source": "huggingface",
      "modelId": "Gryphe/MythoMax-L2-13b",
      "provider": "parasail",
      "input": 0.08,
      "output": 0.11,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:ibm-granite/granite-4.2-8b:coreweave": {
      "source": "huggingface",
      "modelId": "ibm-granite/granite-4.2-8b",
      "provider": "coreweave",
      "input": 0.06,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:inclusionAI/Ling-3.0-flash-VL:deepinfra": {
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash-VL",
      "provider": "deepinfra",
      "input": 0.06,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:inclusionAI/Ling-3.0-flash:deepinfra": {
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "deepinfra",
      "input": 0.06,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:inclusionAI/LingSante-3.1-air-VL:deepinfra": {
      "source": "huggingface",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": "deepinfra",
      "input": 0.12,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:LiquidAI/LFM2.5-24B-A2B:liquid": {
      "source": "huggingface",
      "modelId": "LiquidAI/LFM2.5-24B-A2B",
      "provider": "liquid",
      "input": 0.05,
      "output": 0.7,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:LiquidAI/LFM3-1.7B:liquid": {
      "source": "huggingface",
      "modelId": "LiquidAI/LFM3-1.7B",
      "provider": "liquid",
      "input": 0.08,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.1-70B-Instruct:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-70B-Instruct",
      "provider": "amazon-bedrock",
      "input": 0.72,
      "output": 0.72,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.1-8B-Instruct:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-8B-Instruct",
      "provider": "amazon-bedrock",
      "input": 0.22,
      "output": 0.22,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.1-8B-Instruct:coreweave": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-8B-Instruct",
      "provider": "coreweave",
      "input": 0.22,
      "output": 0.22,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.1-8B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-8B-Instruct",
      "provider": "deepinfra",
      "input": 0.02,
      "output": 0.04,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.1-8B-Instruct:groq": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-8B-Instruct",
      "provider": "groq",
      "input": 0.05,
      "output": 0.08,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "amazon-bedrock",
      "input": 0.72,
      "output": 0.72,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:cloudflare": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "cloudflare",
      "input": 0.293,
      "output": 2.253,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:coreweave": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "coreweave",
      "input": 0.71,
      "output": 0.71,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "deepinfra",
      "input": 0.1,
      "output": 0.32,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:groq": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "groq",
      "input": 0.59,
      "output": 0.79,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-3.3-70B-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.3-70B-Instruct",
      "provider": "parasail",
      "input": 0.22,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-4-Maverick-17B-128E-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-4-Maverick-17B-128E-Instruct",
      "provider": "parasail",
      "input": 0.35,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-4-Scout-17B-16E-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      "provider": "deepinfra",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-llama/Llama-Guard-4-12B:deepinfra": {
      "source": "huggingface",
      "modelId": "meta-llama/Llama-Guard-4-12B",
      "provider": "deepinfra",
      "input": 0.18,
      "output": 0.18,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Glimmer-30B:deepinfra": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": "deepinfra",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Glimmer-30B:modelrun": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": "modelrun",
      "input": 0.25,
      "output": 1.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Glimmer-30B:together": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": "together",
      "input": 0.35,
      "output": 1.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Spark-Open-816B-A42B:baseten": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Spark-Open-816B-A42B",
      "provider": "baseten",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Spark-Open-816B-A42B:fireworks-ai": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Spark-Open-816B-A42B",
      "provider": "fireworks-ai",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Spark-Open-816B-A42B:modal": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Spark-Open-816B-A42B",
      "provider": "modal",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Spark-Open-816B-A42B:nebius": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Spark-Open-816B-A42B",
      "provider": "nebius",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:meta-models/Muse-Spark-Open-816B-A42B:together": {
      "source": "huggingface",
      "modelId": "meta-models/Muse-Spark-Open-816B-A42B",
      "provider": "together",
      "input": 1.25,
      "output": 4.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:microsoft/phi-4:deepinfra": {
      "source": "huggingface",
      "modelId": "microsoft/phi-4",
      "provider": "deepinfra",
      "input": 0.07,
      "output": 0.14,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M2.5:digitalocean": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M2.5",
      "provider": "digitalocean",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M2.7:groq": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M2.7",
      "provider": "groq",
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3:coreweave": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3",
      "provider": "coreweave",
      "input": 0.23,
      "output": 0.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3:deepinfra": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3",
      "provider": "deepinfra",
      "input": 0.28,
      "output": 1.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3:parasail": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3",
      "provider": "parasail",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:digitalocean": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "digitalocean",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "input": 0.12,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:fireworks-ai": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "fireworks-ai",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "input": 0.135,
      "output": 0.54,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inference-net": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inference-net",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:modelrun": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "modelrun",
      "input": 0.135,
      "output": 0.54,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:parasail": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "parasail",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:sambanova": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "sambanova",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:together": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "together",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:venice": {
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "venice",
      "input": 0.13125,
      "output": 0.525,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:mistralai/Mistral-Large-4-1T-A52B:mistral": {
      "source": "huggingface",
      "modelId": "mistralai/Mistral-Large-4-1T-A52B",
      "provider": "mistral",
      "input": 0.7,
      "output": 2.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.5:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.5",
      "provider": "amazon-bedrock",
      "input": 0.6,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:coreweave": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "coreweave",
      "input": 0.65,
      "output": 3.41,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:crusoe": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "crusoe",
      "input": 0.7,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:deepinfra": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "deepinfra",
      "input": 0.75,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:digitalocean": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "digitalocean",
      "input": 0.57,
      "output": 2.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:inceptron": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "input": 0.9975,
      "output": 4.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.6:parasail": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "parasail",
      "input": 0.75,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.7-Code:coreweave": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "coreweave",
      "input": 0.6,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K2.7-Code:inceptron": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "input": 0.63,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "amazon-bedrock",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:baseten": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "baseten",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:deepinfra": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "deepinfra",
      "input": 2.85,
      "output": 14.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:digitalocean": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "digitalocean",
      "input": 2.55,
      "output": 12.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:fireworks-ai": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "input": 1.5,
      "output": 7.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:inference-net": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "input": 1.07,
      "output": 15.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:makora": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:modal": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "modal",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:nebius": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "nebius",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:parasail": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "parasail",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:relace": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "input": 0.45,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:river": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "river",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:sail-research": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "sail-research",
      "input": 0.345,
      "output": 16.58,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:together": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "together",
      "input": 3,
      "output": 15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3:wafer": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "wafer",
      "input": 0.276,
      "output": 9.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "amazon-bedrock",
      "input": 4,
      "output": 20,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:baseten": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "baseten",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:deepinfra": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "deepinfra",
      "input": 1.9,
      "output": 9.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:digitalocean": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "digitalocean",
      "input": 1.9,
      "output": 9.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:doubleword": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "doubleword",
      "input": 1.8,
      "output": 9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "input": 1,
      "output": 5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:inferact-vllm": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "inferact-vllm",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:inference-net": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "inference-net",
      "input": 1.8,
      "output": 9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:makora": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "makora",
      "input": 2,
      "output": 9.49,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:modal": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "modal",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:morph": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "input": 1.806,
      "output": 11.819,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:nebius": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "nebius",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:pareto-inference": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "pareto-inference",
      "input": 1.4,
      "output": 7,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "input": 1.691,
      "output": 8.457,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:primalabs": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "primalabs",
      "input": 1.9,
      "output": 9.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:reka": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "reka",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:relace": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "input": 0.2403,
      "output": 8.1523,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:river": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "river",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:sail-research": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "sail-research",
      "input": 1.2,
      "output": 9.35,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:together": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "together",
      "input": 2,
      "output": 10,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:moonshotai/Kimi-K3.1-Pro:wafer": {
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "wafer",
      "input": 0.253,
      "output": 8.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:NousResearch/Hermes-4-405B:nebius": {
      "source": "huggingface",
      "modelId": "NousResearch/Hermes-4-405B",
      "provider": "nebius",
      "input": 1,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16:nebius": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16",
      "provider": "nebius",
      "input": 0.06,
      "output": 0.24,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8:deepinfra": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8",
      "provider": "deepinfra",
      "input": 0.075,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:baseten": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "baseten",
      "input": 0.6,
      "output": 2.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:deepinfra": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "deepinfra",
      "input": 0.5,
      "output": 2.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:fireworks-ai": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "fireworks-ai",
      "input": 0.3,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:coreweave": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "coreweave",
      "input": 0.05,
      "output": 0.16,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:deepinfra": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "deepinfra",
      "input": 0.06,
      "output": 0.16,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:fireworks-ai": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "fireworks-ai",
      "input": 0.025,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:modelrun": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "modelrun",
      "input": 0.05,
      "output": 0.16,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:baseten": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "baseten",
      "input": 0.2,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:coreweave": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "coreweave",
      "input": 0.15,
      "output": 0.47,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:crusoe": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "crusoe",
      "input": 0.1,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:deepinfra": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "deepinfra",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "input": 1.67,
      "output": 1.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:nebius": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "nebius",
      "input": 0.3,
      "output": 0.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:primalabs": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "primalabs",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:river": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "river",
      "input": 0.15,
      "output": 0.45,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:together": {
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "together",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "amazon-bedrock",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:baseten": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "baseten",
      "input": 0.1,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:cerebras": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "cerebras",
      "input": 0.35,
      "output": 0.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:coreweave": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "coreweave",
      "input": 0.03,
      "output": 0.17,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:crusoe": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "crusoe",
      "input": 0.05,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:deepinfra": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "input": 0.037,
      "output": 0.17,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:digitalocean": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "digitalocean",
      "input": 0.06,
      "output": 0.42,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:google-vertex": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "google-vertex",
      "input": 0.09,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:groq": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "input": 0.33,
      "output": 0.71,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:near-ai": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "near-ai",
      "input": 0.03,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:nebius": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "nebius",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:parasail": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "parasail",
      "input": 0.1,
      "output": 0.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:primeintellect": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "input": 0.103,
      "output": 0.22,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:sambanova": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "sambanova",
      "input": 0.14,
      "output": 0.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-120b:together": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "together",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "amazon-bedrock",
      "input": 0.07,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:coreweave": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "coreweave",
      "input": 0.03,
      "output": 0.13,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:deepinfra": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "deepinfra",
      "input": 0.03,
      "output": 0.14,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:groq": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "input": 0.17,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:parasail": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "parasail",
      "input": 0.03,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-20b:primeintellect": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "input": 0.2,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-safeguard-20b:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-safeguard-20b",
      "provider": "amazon-bedrock",
      "input": 0.07,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:openai/gpt-oss-safeguard-20b:groq": {
      "source": "huggingface",
      "modelId": "openai/gpt-oss-safeguard-20b",
      "provider": "groq",
      "input": 0.17,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen2.5-72B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen2.5-72B-Instruct",
      "provider": "deepinfra",
      "input": 0.36,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen2.5-Coder-32B-Instruct:cloudflare": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen2.5-Coder-32B-Instruct",
      "provider": "cloudflare",
      "input": 0.66,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen2.5-VL-72B-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen2.5-VL-72B-Instruct",
      "provider": "parasail",
      "input": 0.8,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-14B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "input": 0.12,
      "output": 0.24,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-14B:nextbit": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "nextbit",
      "input": 0.17,
      "output": 0.34,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "deepinfra",
      "input": 0.09,
      "output": 0.55,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "parasail",
      "input": 0.14,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-30B-A3B-Instruct-2507:nebius": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-30B-A3B-Instruct-2507",
      "provider": "nebius",
      "input": 0.1,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-30B-A3B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-30B-A3B",
      "provider": "deepinfra",
      "input": 0.12,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-32B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-32B",
      "provider": "deepinfra",
      "input": 0.08,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-32B:tenstorrent": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-32B",
      "provider": "tenstorrent",
      "input": 0.14,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-Coder-30B-A3B-Instruct:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-Coder-30B-A3B-Instruct",
      "provider": "amazon-bedrock",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-Coder-480B-A35B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-Coder-480B-A35B-Instruct",
      "provider": "deepinfra",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-Coder-Next:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-Coder-Next",
      "provider": "parasail",
      "input": 0.12,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-Next-80B-A3B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-Next-80B-A3B-Instruct",
      "provider": "deepinfra",
      "input": 0.09,
      "output": 1.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-Next-80B-A3B-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-Next-80B-A3B-Instruct",
      "provider": "parasail",
      "input": 0.1,
      "output": 1.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-VL-235B-A22B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-VL-235B-A22B-Instruct",
      "provider": "deepinfra",
      "input": 0.2,
      "output": 0.88,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-VL-235B-A22B-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-VL-235B-A22B-Instruct",
      "provider": "parasail",
      "input": 0.21,
      "output": 1.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-VL-30B-A3B-Instruct:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-VL-30B-A3B-Instruct",
      "provider": "deepinfra",
      "input": 0.15,
      "output": 0.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3-VL-8B-Instruct:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-VL-8B-Instruct",
      "provider": "parasail",
      "input": 0.25,
      "output": 0.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-27B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-27B",
      "provider": "deepinfra",
      "input": 0.26,
      "output": 2.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-35B-A3B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-35B-A3B",
      "provider": "deepinfra",
      "input": 0.14,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-35B-A3B:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-35B-A3B",
      "provider": "parasail",
      "input": 0.15,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-397B-A17B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-397B-A17B",
      "provider": "deepinfra",
      "input": 0.45,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-397B-A17B:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-397B-A17B",
      "provider": "parasail",
      "input": 0.5,
      "output": 3.6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-9B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "deepinfra",
      "input": 0.1,
      "output": 0.15,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-9B:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "parasail",
      "input": 0.1,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-9B:primeintellect": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "input": 0.085,
      "output": 0.125,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.5-9B:together": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "together",
      "input": 0.17,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.6-27B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "deepinfra",
      "input": 0.32,
      "output": 3.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.6-27B:reka": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "reka",
      "input": 0.45,
      "output": 3.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.6-35B-A3B:coreweave": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "coreweave",
      "input": 0.1,
      "output": 0.89,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.6-35B-A3B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "deepinfra",
      "input": 0.1,
      "output": 0.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "input": 0.12,
      "output": 0.9,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-2.4T-A95B:fireworks-ai": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-2.4T-A95B",
      "provider": "fireworks-ai",
      "input": 2,
      "output": 6,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:cerebras": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "cerebras",
      "input": 0.99,
      "output": 1.49,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:cloudflare": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "cloudflare",
      "input": 0.45,
      "output": 3.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:coreweave": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "coreweave",
      "input": 0.4,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "deepinfra",
      "input": 0.15,
      "output": 1.875,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:modal": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "modal",
      "input": 0.04,
      "output": 2.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:modelrun": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "modelrun",
      "input": 0.2,
      "output": 1.85,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:near-ai": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "near-ai",
      "input": 0.04,
      "output": 1.35,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:nebius": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "nebius",
      "input": 0.45,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:parasail": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "parasail",
      "input": 0.24,
      "output": 2.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:pearl-research": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "pearl-research",
      "input": 0.1,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:primeintellect": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "input": 0.24,
      "output": 2.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:reka": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "reka",
      "input": 0.2,
      "output": 1.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:river": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "river",
      "input": 0.1,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:tenstorrent": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "input": 0.13,
      "output": 1.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-27B:wafer": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "wafer",
      "input": 0.06,
      "output": 1.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen3.8-Flash-Next:featherless-ai": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-Flash-Next",
      "provider": "featherless-ai",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:deepinfra": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "deepinfra",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:featherless-ai": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "featherless-ai",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:io-net": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "io-net",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:makora": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "makora",
      "input": 0.06,
      "output": 0.35,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:modal": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "modal",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:morph": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "morph",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:primeintellect": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "primeintellect",
      "input": 0.06,
      "output": 0.36,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Qwen/Qwen4-35B-A3B:venice": {
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "venice",
      "input": 0.04,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:RadixArk/DaisyRose-27B:deepinfra": {
      "source": "huggingface",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": "deepinfra",
      "input": 0.15,
      "output": 1.875,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:reflection/Beam-1.0-501B-A23B:baseten": {
      "source": "huggingface",
      "modelId": "reflection/Beam-1.0-501B-A23B",
      "provider": "baseten",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:reflection/Beam-1.0-501B-A23B:coreweave": {
      "source": "huggingface",
      "modelId": "reflection/Beam-1.0-501B-A23B",
      "provider": "coreweave",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:reflection/Beam-1.0-501B-A23B:digitalocean": {
      "source": "huggingface",
      "modelId": "reflection/Beam-1.0-501B-A23B",
      "provider": "digitalocean",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:reflection/Beam-1.0-501B-A23B:nebius": {
      "source": "huggingface",
      "modelId": "reflection/Beam-1.0-501B-A23B",
      "provider": "nebius",
      "input": 0.25,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:reflection/Beam-1.0-501B-A23B:together": {
      "source": "huggingface",
      "modelId": "reflection/Beam-1.0-501B-A23B",
      "provider": "together",
      "input": 0.4,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:RekaAI/reka-edge-2603:reka": {
      "source": "huggingface",
      "modelId": "RekaAI/reka-edge-2603",
      "provider": "reka",
      "input": 0.1,
      "output": 0.1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:Sao10K/L3-8B-Lunaris-v1:parasail": {
      "source": "huggingface",
      "modelId": "Sao10K/L3-8B-Lunaris-v1",
      "provider": "parasail",
      "input": 0.04,
      "output": 0.05,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tencent/Hy4-flash:deepinfra": {
      "source": "huggingface",
      "modelId": "tencent/Hy4-flash",
      "provider": "deepinfra",
      "input": 0.07,
      "output": 0.281,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tencent/Hy4-flash:fireworks-ai": {
      "source": "huggingface",
      "modelId": "tencent/Hy4-flash",
      "provider": "fireworks-ai",
      "input": 0.035,
      "output": 0.1405,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tencent/Hy4-flash:pearl-research": {
      "source": "huggingface",
      "modelId": "tencent/Hy4-flash",
      "provider": "pearl-research",
      "input": 0.05,
      "output": 0.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tencent/Hy4:deepinfra": {
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "deepinfra",
      "input": 0.834,
      "output": 2.501,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tencent/Hy4:together": {
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "together",
      "input": 0.834,
      "output": 2.501,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Mini:deepinfra": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "deepinfra",
      "input": 0.075,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Mini:inferact-vllm": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "inferact-vllm",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Mini:io-net": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "input": 0.114,
      "output": 0.4275,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Mini:nextbit": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "nextbit",
      "input": 0.075,
      "output": 0.3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Mini:primeintellect": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "primeintellect",
      "input": 0.06,
      "output": 0.24,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:cloudflare": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "cloudflare",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:deepinfra": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "deepinfra",
      "input": 0.285,
      "output": 0.95,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:digitalocean": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "digitalocean",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:fireworks-ai": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "fireworks-ai",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:modal": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "modal",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:nebius": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "nebius",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:primeintellect": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "primeintellect",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:reka": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "reka",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-2-Small:together": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "together",
      "input": 0.3,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling-Small:deepinfra": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-Small",
      "provider": "deepinfra",
      "input": 0.45,
      "output": 1.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:thinkingmachines/Inkling:modal": {
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling",
      "provider": "modal",
      "input": 1.2,
      "output": 5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:tngtech/DeepSeek-TNG-R1T2-Chimera:featherless-ai": {
      "source": "huggingface",
      "modelId": "tngtech/DeepSeek-TNG-R1T2-Chimera",
      "provider": "featherless-ai",
      "input": 1,
      "output": 2.625,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-MOPD:featherless-ai": {
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "provider": "featherless-ai",
      "input": 0.5,
      "output": 1,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:featherless-ai": {
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "featherless-ai",
      "input": 0.25,
      "output": 0.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora": {
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "input": 0.3,
      "output": 0.27,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:XiaomiMiMo/MiMo-V2.6-Pro-RL:deepinfra": {
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Pro-RL",
      "provider": "deepinfra",
      "input": 0.387,
      "output": 0.783,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:XiaomiMiMo/MiMo-V2.6-Pro-RL:primalabs": {
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Pro-RL",
      "provider": "primalabs",
      "input": 2.64,
      "output": 5.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-4.6:deepinfra": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-4.6",
      "provider": "deepinfra",
      "input": 0.5,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-4.7-Flash:cloudflare": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-4.7-Flash",
      "provider": "cloudflare",
      "input": 0.0605,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-4.7:deepinfra": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-4.7",
      "provider": "deepinfra",
      "input": 0.4,
      "output": 1.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5",
      "provider": "amazon-bedrock",
      "input": 1,
      "output": 3.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:baseten": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "baseten",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:coreweave": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "coreweave",
      "input": 0.62,
      "output": 2.42,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:deepinfra": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "deepinfra",
      "input": 0.5625,
      "output": 1.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:digitalocean": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "digitalocean",
      "input": 0.7,
      "output": 2.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:featherless-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "featherless-ai",
      "input": 0.84,
      "output": 2.64,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:friendli": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "friendli",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:nebius": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:parasail": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "parasail",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:relace": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "relace",
      "input": 0.0069,
      "output": 2.61,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:together": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "together",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.2:wafer": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "wafer",
      "input": 0.007,
      "output": 5.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:baseten": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "baseten",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:cohere": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "input": 0.074,
      "output": 0.24,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:coreweave": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "coreweave",
      "input": 0.12,
      "output": 0.38,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:crusoe": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "crusoe",
      "input": 0.12,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:deepinfra": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:digitalocean": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "digitalocean",
      "input": 0.1125,
      "output": 0.375,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:doubleword": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "doubleword",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:fireworks-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "fireworks-ai",
      "input": 0.075,
      "output": 0.25,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:friendli": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "friendli",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:inceptron": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "input": 0.12,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:inference-net": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "input": 0.115,
      "output": 0.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:makora": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "makora",
      "input": 0.14,
      "output": 0.29,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:mistral": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "mistral",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:modal": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "modal",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:modelrun": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "modelrun",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:near-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "near-ai",
      "input": 0.08,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:nebius": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "nebius",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:parasail": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "parasail",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:pareto-inference": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "pareto-inference",
      "input": 0.0585,
      "output": 0.235,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:particle-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "input": 0.1,
      "output": 0.35,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:reka": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "reka",
      "input": 0.225,
      "output": 0.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:relace": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "relace",
      "input": 0.0356,
      "output": 0.0784,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:river": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "river",
      "input": 0.12,
      "output": 0.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:sail-research": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "sail-research",
      "input": 0.175,
      "output": 0.625,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:together": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "together",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:venice": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "venice",
      "input": 0.15,
      "output": 0.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3-Flash:wafer": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "wafer",
      "input": 0.042,
      "output": 0.184,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:amazon-bedrock": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "amazon-bedrock",
      "input": 1.68,
      "output": 5.28,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:baseten": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "baseten",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:cloudflare": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "cloudflare",
      "input": 0.56,
      "output": 1.76,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:cohere": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "cohere",
      "input": 0.5,
      "output": 3.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:coreweave": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "coreweave",
      "input": 0.75,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:crusoe": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "crusoe",
      "input": 1.19,
      "output": 3.74,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:decart": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "input": 0.56,
      "output": 1.78,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:deepinfra": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "input": 0.5625,
      "output": 2.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:digitalocean": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "digitalocean",
      "input": 0.91,
      "output": 2.86,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:doubleword": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "input": 0.45,
      "output": 1.75,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:featherless-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:fireworks-ai": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "input": 0.7,
      "output": 2.2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:friendli": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "friendli",
      "input": 1.26,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:inceptron": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "input": 0.8,
      "output": 2.47,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:inference-net": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inference-net",
      "input": 0.32,
      "output": 3.78,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:makora": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "makora",
      "input": 1,
      "output": 1.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:mistral": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "input": 1.54,
      "output": 4.84,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:modal": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "modal",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:modelrun": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "modelrun",
      "input": 0.6,
      "output": 1.8,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:nebius": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "nebius",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:parasail": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "parasail",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:pearl-research": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "pearl-research",
      "input": 0.5,
      "output": 1.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:reka": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "reka",
      "input": 0.75,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:relace": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "input": 0.0698,
      "output": 1.32,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:sail-research": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "sail-research",
      "input": 0.75,
      "output": 3,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:sambanova": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "sambanova",
      "input": 1.4,
      "output": 4.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:tenstorrent": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "tenstorrent",
      "input": 0.6,
      "output": 2.5,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:together": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "together",
      "input": 1.26,
      "output": 3.96,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "huggingface:zai-org/GLM-5.3:wafer": {
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "wafer",
      "input": 0.0697,
      "output": 1.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "novita:deepseek/deepseek-v4-flash-0731": {
      "source": "novita",
      "modelId": "deepseek/deepseek-v4-flash-0731",
      "provider": null,
      "input": 0.44,
      "output": 1.32,
      "cacheRead": 0.028,
      "at": "2026-12-12"
    },
    "novita:deepseek/deepseek-v4-pro": {
      "source": "novita",
      "modelId": "deepseek/deepseek-v4-pro",
      "provider": null,
      "input": 1.6,
      "output": 3.2,
      "cacheRead": 0.135,
      "at": "2026-12-12"
    },
    "novita:deepseek/deepseek-v4-pro-0813": {
      "source": "novita",
      "modelId": "deepseek/deepseek-v4-pro-0813",
      "provider": null,
      "input": 1.32,
      "output": 3.96,
      "cacheRead": 0.044,
      "at": "2026-12-12"
    },
    "novita:deepseek/deepseek-v4.1-flash": {
      "source": "novita",
      "modelId": "deepseek/deepseek-v4.1-flash",
      "provider": null,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "at": "2026-12-12"
    },
    "novita:deepseek/deepseek-v4.1-flash-1017": {
      "source": "novita",
      "modelId": "deepseek/deepseek-v4.1-flash-1017",
      "provider": null,
      "input": 0.3,
      "output": 1.2,
      "cacheRead": 0.006,
      "at": "2026-12-12"
    },
    "novita:inclusionai/ling-3.0-flash": {
      "source": "novita",
      "modelId": "inclusionai/ling-3.0-flash",
      "provider": null,
      "input": 0.06,
      "output": 0.18,
      "cacheRead": 0.012,
      "at": "2026-12-12"
    },
    "novita:inclusionai/ling-3.0-flash-fin": {
      "source": "novita",
      "modelId": "inclusionai/ling-3.0-flash-fin",
      "provider": null,
      "input": 0.075,
      "output": 0.22,
      "cacheRead": 0.015,
      "at": "2026-12-12"
    },
    "novita:inclusionai/ling-3.0-flash-sante": {
      "source": "novita",
      "modelId": "inclusionai/ling-3.0-flash-sante",
      "provider": null,
      "input": 0.075,
      "output": 0.22,
      "cacheRead": 0.015,
      "at": "2026-12-12"
    },
    "novita:inclusionai/ling-3.0-flash-vl": {
      "source": "novita",
      "modelId": "inclusionai/ling-3.0-flash-vl",
      "provider": null,
      "input": 0.075,
      "output": 0.22,
      "cacheRead": 0.015,
      "at": "2026-12-12"
    },
    "novita:inclusionai/ling-3.1-flash": {
      "source": "novita",
      "modelId": "inclusionai/ling-3.1-flash",
      "provider": null,
      "input": 0.3,
      "output": 0.9,
      "cacheRead": 0.06,
      "at": "2026-12-12"
    },
    "novita:mindai/macaron-v1-tall": {
      "source": "novita",
      "modelId": "mindai/macaron-v1-tall",
      "provider": null,
      "input": 0.2475,
      "output": 1.43,
      "cacheRead": 0.044,
      "at": "2026-12-12"
    },
    "novita:mindai/macaron-v1-venti": {
      "source": "novita",
      "modelId": "mindai/macaron-v1-venti",
      "provider": null,
      "input": 0.825,
      "output": 2.475,
      "cacheRead": 0.165,
      "at": "2026-12-12"
    },
    "novita:ming-image-0.1-design": {
      "source": "novita",
      "modelId": "ming-image-0.1-design",
      "provider": null,
      "input": null,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "novita:ming-image-0.1-design-layer": {
      "source": "novita",
      "modelId": "ming-image-0.1-design-layer",
      "provider": null,
      "input": null,
      "output": 2,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "novita:moonshotai/kimi-k2.6": {
      "source": "novita",
      "modelId": "moonshotai/kimi-k2.6",
      "provider": null,
      "input": 0.8,
      "output": 3.4,
      "cacheRead": 0.16,
      "at": "2026-12-12"
    },
    "novita:moonshotai/kimi-k3": {
      "source": "novita",
      "modelId": "moonshotai/kimi-k3",
      "provider": null,
      "input": 3,
      "output": 15,
      "cacheRead": 0.3,
      "at": "2026-12-12"
    },
    "novita:moonshotai/kimi-k3.1-pro": {
      "source": "novita",
      "modelId": "moonshotai/kimi-k3.1-pro",
      "provider": null,
      "input": 2,
      "output": 10,
      "cacheRead": 0.2,
      "at": "2026-12-12"
    },
    "novita:moonshotai/kimi-k3.1-pro-highspeed": {
      "source": "novita",
      "modelId": "moonshotai/kimi-k3.1-pro-highspeed",
      "provider": null,
      "input": 4,
      "output": 20,
      "cacheRead": 0.2,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen-mt-plus": {
      "source": "novita",
      "modelId": "qwen/qwen-mt-plus",
      "provider": null,
      "input": 0.259,
      "output": 0.775,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3-vl-plus": {
      "source": "novita",
      "modelId": "qwen/qwen3-vl-plus",
      "provider": null,
      "input": 1,
      "output": 1,
      "cacheRead": 1,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3.5-27b": {
      "source": "novita",
      "modelId": "qwen/qwen3.5-27b",
      "provider": null,
      "input": 0.3,
      "output": 2.4,
      "cacheRead": null,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3.8-2.4t-a95b": {
      "source": "novita",
      "modelId": "qwen/qwen3.8-2.4t-a95b",
      "provider": null,
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3.8-27b": {
      "source": "novita",
      "modelId": "qwen/qwen3.8-27b",
      "provider": null,
      "input": 0.42,
      "output": 3,
      "cacheRead": 0.085,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3.8-flash": {
      "source": "novita",
      "modelId": "qwen/qwen3.8-flash",
      "provider": null,
      "input": 0.15,
      "output": 0.47,
      "cacheRead": 0.016,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen3.8-max": {
      "source": "novita",
      "modelId": "qwen/qwen3.8-max",
      "provider": null,
      "input": 2,
      "output": 6,
      "cacheRead": 0.25,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen4-35b-a3b": {
      "source": "novita",
      "modelId": "qwen/qwen4-35b-a3b",
      "provider": null,
      "input": 0.057,
      "output": 0.339,
      "cacheRead": 0.02,
      "at": "2026-12-12"
    },
    "novita:qwen/qwen4-max": {
      "source": "novita",
      "modelId": "qwen/qwen4-max",
      "provider": null,
      "input": 1.413,
      "output": 4.24,
      "cacheRead": 0.071,
      "at": "2026-12-12"
    },
    "novita:stepfun/step-3.7-flash": {
      "source": "novita",
      "modelId": "stepfun/step-3.7-flash",
      "provider": null,
      "input": 0.2,
      "output": 1.15,
      "cacheRead": 0.04,
      "at": "2026-12-12"
    },
    "novita:stepfun/step-5": {
      "source": "novita",
      "modelId": "stepfun/step-5",
      "provider": null,
      "input": 1,
      "output": 2.7,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "novita:stepfun/step-5-preview": {
      "source": "novita",
      "modelId": "stepfun/step-5-preview",
      "provider": null,
      "input": 1,
      "output": 2.7,
      "cacheRead": 0.1,
      "at": "2026-12-12"
    },
    "novita:tencent/hy3": {
      "source": "novita",
      "modelId": "tencent/hy3",
      "provider": null,
      "input": 0.14,
      "output": 0.58,
      "cacheRead": 0.035,
      "at": "2026-12-12"
    },
    "novita:tencent/hy4": {
      "source": "novita",
      "modelId": "tencent/hy4",
      "provider": null,
      "input": 0.417,
      "output": 1.2505,
      "cacheRead": 0.021,
      "at": "2026-12-12"
    },
    "novita:tencent/hy4-flash": {
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "input": 0.07,
      "output": 0.281,
      "cacheRead": 0.003,
      "at": "2026-12-12"
    },
    "novita:xiaomimimo/mimo-v2.6-flash": {
      "source": "novita",
      "modelId": "xiaomimimo/mimo-v2.6-flash",
      "provider": null,
      "input": 0.14,
      "output": 0.28,
      "cacheRead": 0.0028,
      "at": "2026-12-12"
    },
    "novita:xiaomimimo/mimo-v2.6-pro": {
      "source": "novita",
      "modelId": "xiaomimimo/mimo-v2.6-pro",
      "provider": null,
      "input": 0.435,
      "output": 0.87,
      "cacheRead": 0.0036,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-4.5-air": {
      "source": "novita",
      "modelId": "zai-org/glm-4.5-air",
      "provider": null,
      "input": 0.13,
      "output": 0.85,
      "cacheRead": 0.025,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-4.6": {
      "source": "novita",
      "modelId": "zai-org/glm-4.6",
      "provider": null,
      "input": 0.55,
      "output": 2.2,
      "cacheRead": 0.11,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-4.7": {
      "source": "novita",
      "modelId": "zai-org/glm-4.7",
      "provider": null,
      "input": 0.6,
      "output": 2.2,
      "cacheRead": 0.11,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5": {
      "source": "novita",
      "modelId": "zai-org/glm-5",
      "provider": null,
      "input": 1,
      "output": 3.2,
      "cacheRead": 0.2,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.1": {
      "source": "novita",
      "modelId": "zai-org/glm-5.1",
      "provider": null,
      "input": 1.38,
      "output": 4.4,
      "cacheRead": 0.26,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.2": {
      "source": "novita",
      "modelId": "zai-org/glm-5.2",
      "provider": null,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.3": {
      "source": "novita",
      "modelId": "zai-org/glm-5.3",
      "provider": null,
      "input": 1.4,
      "output": 4.4,
      "cacheRead": 0.26,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.3-flash": {
      "source": "novita",
      "modelId": "zai-org/glm-5.3-flash",
      "provider": null,
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.3-flash-z-ai": {
      "source": "novita",
      "modelId": "zai-org/glm-5.3-flash-z-ai",
      "provider": null,
      "input": 0.15,
      "output": 0.5,
      "cacheRead": 0.03,
      "at": "2026-12-12"
    },
    "novita:zai-org/glm-5.3-flashX": {
      "source": "novita",
      "modelId": "zai-org/glm-5.3-flashX",
      "provider": null,
      "input": 0.37,
      "output": 1.25,
      "cacheRead": 0.075,
      "at": "2026-12-12"
    }
  },
  "changes": [
    {
      "at": "2026-11-04",
      "key": "deepinfra:nvidia/NVIDIA-Nemotron-3-Super-120B-A12B",
      "source": "deepinfra",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Super-120B-A12B",
      "provider": null,
      "field": "input",
      "from": 0.08499999999999999,
      "to": 0.075
    },
    {
      "at": "2026-11-06",
      "key": "novita:tencent/hy4",
      "source": "novita",
      "modelId": "tencent/hy4",
      "provider": null,
      "field": "input",
      "from": 0.834,
      "to": 0.417
    },
    {
      "at": "2026-11-06",
      "key": "novita:tencent/hy4",
      "source": "novita",
      "modelId": "tencent/hy4",
      "provider": null,
      "field": "output",
      "from": 2.501,
      "to": 1.2505
    },
    {
      "at": "2026-11-06",
      "key": "novita:tencent/hy4",
      "source": "novita",
      "modelId": "tencent/hy4",
      "provider": null,
      "field": "cacheRead",
      "from": 0.042,
      "to": 0.021
    },
    {
      "at": "2026-11-10",
      "key": "novita:ming-image-0.1-design-layer",
      "source": "novita",
      "modelId": "ming-image-0.1-design-layer",
      "provider": null,
      "field": "input",
      "from": 1,
      "to": null
    },
    {
      "at": "2026-11-10",
      "key": "novita:ming-image-0.1-design-layer",
      "source": "novita",
      "modelId": "ming-image-0.1-design-layer",
      "provider": null,
      "field": "output",
      "from": 1,
      "to": 2
    },
    {
      "at": "2026-11-10",
      "key": "novita:ming-image-0.1-design",
      "source": "novita",
      "modelId": "ming-image-0.1-design",
      "provider": null,
      "field": "input",
      "from": 1,
      "to": null
    },
    {
      "at": "2026-11-10",
      "key": "novita:ming-image-0.1-design",
      "source": "novita",
      "modelId": "ming-image-0.1-design",
      "provider": null,
      "field": "output",
      "from": 1,
      "to": 2
    },
    {
      "at": "2026-11-17",
      "key": "deepinfra:openai/gpt-oss-120b",
      "source": "deepinfra",
      "modelId": "openai/gpt-oss-120b",
      "provider": null,
      "field": "cacheRead",
      "from": null,
      "to": 0.0185
    },
    {
      "at": "2026-11-17",
      "key": "deepinfra:openai/gpt-oss-20b",
      "source": "deepinfra",
      "modelId": "openai/gpt-oss-20b",
      "provider": null,
      "field": "cacheRead",
      "from": null,
      "to": 0.015000000000000001
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3.8-27B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.2,
      "to": 0.15
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3.8-27B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5,
      "to": 1.875
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:thinkingmachines/Inkling-2-Small:deepinfra",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.3,
      "to": 0.285
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:thinkingmachines/Inkling-2-Small:deepinfra",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "deepinfra",
      "field": "output",
      "from": 1,
      "to": 0.95
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "deepinfra",
      "field": "input",
      "from": 2,
      "to": 1.9
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "deepinfra",
      "field": "output",
      "from": 10,
      "to": 9.5
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.2,
      "to": 0.098
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.6,
      "to": 0.294
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "input",
      "from": 0.3,
      "to": 0.12
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "output",
      "from": 1.2,
      "to": 0.48
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:meta-llama/Llama-3.1-8B-Instruct:deepinfra",
      "source": "huggingface",
      "modelId": "meta-llama/Llama-3.1-8B-Instruct",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.05,
      "to": 0.04
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.2,
      "to": 0.14
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.6,
      "to": 0.42
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "novita",
      "field": "input",
      "from": 0.3,
      "to": 0.12
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "novita",
      "field": "output",
      "from": 1.2,
      "to": 0.48
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.9,
      "to": 0.5625
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "output",
      "from": 4,
      "to": 2.5
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "novita",
      "field": "input",
      "from": 1.4,
      "to": 0.63
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "novita",
      "field": "output",
      "from": 4.4,
      "to": 1.98
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3-Flash:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "novita",
      "field": "input",
      "from": 0.15,
      "to": 0.084
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.3-Flash:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "novita",
      "field": "output",
      "from": 0.5,
      "to": 0.28
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K3:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "deepinfra",
      "field": "input",
      "from": 2.8499999999999996,
      "to": 2.85
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.75,
      "to": 0.6
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:google/gemma-4-26B-A4B-it:deepinfra",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.33999999999999997,
      "to": 0.34
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:openai/gpt-oss-20b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.030000000000000002,
      "to": 0.03
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "input",
      "from": 0.1,
      "to": 0.075
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "output",
      "from": 0.5,
      "to": 0.3
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:tencent/Hy4-preview:deepinfra",
      "source": "huggingface",
      "modelId": "tencent/Hy4-preview",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5010000000000003,
      "to": 2.501
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:ibm-granite/granite-4.2-8b:deepinfra",
      "source": "huggingface",
      "modelId": "ibm-granite/granite-4.2-8b",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.060000000000000005,
      "to": 0.06
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.060000000000000005,
      "to": 0.06
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "novita",
      "field": "input",
      "from": 0.44,
      "to": 0.4092
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "novita",
      "field": "output",
      "from": 1.32,
      "to": 1.2276
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "deepinfra",
      "field": "input",
      "from": 1.2999999999999998,
      "to": 1.3
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5999999999999996,
      "to": 2.6
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.12000000000000001,
      "to": 0.12
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.24000000000000002,
      "to": 0.24
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "deepinfra",
      "field": "input",
      "from": 1.2999999999999998,
      "to": 1.3
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5999999999999996,
      "to": 2.6
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "novita",
      "field": "input",
      "from": 1.32,
      "to": 0.99
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "novita",
      "field": "output",
      "from": 3.96,
      "to": 2.97
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.2:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.7499999999999999,
      "to": 0.5625
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.2:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.4,
      "to": 1.8
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.2:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "novita",
      "field": "input",
      "from": 1.4,
      "to": 0.6496
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:zai-org/GLM-5.2:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "novita",
      "field": "output",
      "from": 4.4,
      "to": 2.0416
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-Vision-Exp:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.43999999999999995,
      "to": 0.2156
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-Vision-Exp:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
      "provider": "deepinfra",
      "field": "output",
      "from": 1.32,
      "to": 0.6468
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:google/gemma-3-12b-it:deepinfra",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.05,
      "to": 0.075
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:google/gemma-3-12b-it:deepinfra",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.15,
      "to": 0.225
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:deepinfra",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "deepinfra",
      "field": "input",
      "from": 1,
      "to": 0.5
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:deepinfra",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "deepinfra",
      "field": "output",
      "from": 5,
      "to": 2.2
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3.5-397B-A17B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-397B-A17B",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.9999999999999996,
      "to": 3
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:inclusionAI/Ling-3.0-flash:deepinfra",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.060000000000000005,
      "to": 0.06
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:inclusionAI/Ling-3.0-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "novita",
      "field": "input",
      "from": 0.06,
      "to": 0.021
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:inclusionAI/Ling-3.0-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "novita",
      "field": "output",
      "from": 0.18,
      "to": 0.063
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3.5-27B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-27B",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5999999999999996,
      "to": 2.6
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.6:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.7499999999999999,
      "to": 1.125
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.6:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "deepinfra",
      "field": "output",
      "from": 3.5,
      "to": 5.25
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "novita",
      "field": "input",
      "from": 0.95,
      "to": 0.912
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "novita",
      "field": "output",
      "from": 4,
      "to": 3.84
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.5:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.5",
      "provider": "novita",
      "field": "input",
      "from": 0.6,
      "to": 0.57
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:moonshotai/Kimi-K2.5:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.5",
      "provider": "novita",
      "field": "output",
      "from": 3,
      "to": 2.85
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:deepseek-ai/DeepSeek-V3:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.8899999999999999,
      "to": 0.89
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:Qwen/Qwen3-30B-A3B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-30B-A3B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.12000000000000001,
      "to": 0.12
    },
    {
      "at": "2026-11-17",
      "key": "huggingface:inclusionAI/Ling-3.0-flash-VL:deepinfra",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash-VL",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.060000000000000005,
      "to": 0.06
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.06,
      "to": 0.155
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.428,
      "to": 1.104
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:mistral",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "mistral",
      "field": "input",
      "from": 0.3,
      "to": 0.24
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:mistral",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "mistral",
      "field": "output",
      "from": 1.2,
      "to": 0.96
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "nebius",
      "field": "input",
      "from": 0.3,
      "to": 0.18
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "nebius",
      "field": "output",
      "from": 1.2,
      "to": 0.72
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:river",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "river",
      "field": "input",
      "from": 0.0864,
      "to": 0.12
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:river",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "river",
      "field": "output",
      "from": 0.3456,
      "to": 0.48
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:decart",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "decart",
      "field": "input",
      "from": 1.22,
      "to": 1.2
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:decart",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "decart",
      "field": "output",
      "from": 6.1,
      "to": 6
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 0.951,
      "to": 0.819
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 14.266,
      "to": 12.287
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:primalabs",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "primalabs",
      "field": "input",
      "from": 2.7,
      "to": 2
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:primalabs",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "primalabs",
      "field": "output",
      "from": 13.5,
      "to": 10
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 4.2,
      "to": 3.85
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3:makora",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "makora",
      "field": "input",
      "from": 1,
      "to": 1.5
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3:makora",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "makora",
      "field": "output",
      "from": 3.6,
      "to": 4.4
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.205,
      "to": 1.105
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 3.707,
      "to": 5.156
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:river",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "river",
      "field": "input",
      "from": 0.096,
      "to": 0.12
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:river",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "river",
      "field": "output",
      "from": 0.384,
      "to": 0.48
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.063,
      "to": 0.165
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.106,
      "to": 0.276
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.164,
      "to": 0.143
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.241,
      "to": 0.211
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.072,
      "to": 0.126
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.208,
      "to": 0.362
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3-Flash:open-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.5,
      "to": 0.6
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3-Flash:river",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "river",
      "field": "input",
      "from": 0.096,
      "to": 0.12
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:zai-org/GLM-5.3-Flash:river",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "river",
      "field": "output",
      "from": 0.32,
      "to": 0.4
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "input",
      "from": 2.1,
      "to": 1.9
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 1,
      "to": 1.2
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.103,
      "to": 0.018
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.946,
      "to": 0.165
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "input",
      "from": 0.075,
      "to": 0.15
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "output",
      "from": 0.3,
      "to": 0.6
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:openai/gpt-oss-120b:mancer",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "mancer",
      "field": "input",
      "from": 0.08,
      "to": 0.095
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.039,
      "to": 0.167
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.084,
      "to": 0.359
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.02,
      "to": 0.2
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.03,
      "to": 0.3
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.069,
      "to": 0.1
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.207,
      "to": 0.3
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.4,
      "to": 0.35
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:inclusionAI/Ling-3.1-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.1-flash",
      "provider": "novita",
      "field": "input",
      "from": 0.3,
      "to": 0.045
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:inclusionAI/Ling-3.1-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.1-flash",
      "provider": "novita",
      "field": "output",
      "from": 0.9,
      "to": 0.135
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.6:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "deepinfra",
      "field": "input",
      "from": 1.125,
      "to": 0.75
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.6:deepinfra",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "deepinfra",
      "field": "output",
      "from": 5.25,
      "to": 3.5
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.7995,
      "to": 0.819
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.75,
      "to": 4.32
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.6,
      "to": 0.7
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "output",
      "from": 3.5,
      "to": 3.75
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-3-12b-it:deepinfra",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.075,
      "to": 0.05
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-3-12b-it:deepinfra",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.225,
      "to": 0.15
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-3-12b-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.075,
      "to": 0.35
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:google/gemma-3-12b-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-3-12b-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.15,
      "to": 0.45
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.09,
      "to": 0.135
    },
    {
      "at": "2026-11-18",
      "key": "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.55,
      "to": 0.825
    },
    {
      "at": "2026-11-19",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "input",
      "from": 0.07,
      "to": 0.035
    },
    {
      "at": "2026-11-19",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "output",
      "from": 0.281,
      "to": 0.1405
    },
    {
      "at": "2026-11-19",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "cacheRead",
      "from": 0.003,
      "to": 0.0015
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.155,
      "to": 0.45
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.104,
      "to": 3.2
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inference-net",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inference-net",
      "field": "output",
      "from": 0.605,
      "to": 0.635
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:makora",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "makora",
      "field": "input",
      "from": 0.12,
      "to": 0.15
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:makora",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "makora",
      "field": "output",
      "from": 0.4,
      "to": 0.8
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.08,
      "to": 0.06
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.6,
      "to": 0.5
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:siliconflow",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "siliconflow",
      "field": "input",
      "from": 0.3,
      "to": 0.15
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:siliconflow",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "siliconflow",
      "field": "output",
      "from": 0.55,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 0.819,
      "to": 1.081
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 12.287,
      "to": 16.216
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-31B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.15,
      "to": 0.125
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-31B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.4,
      "to": 0.34
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.165,
      "to": 0.2
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.276,
      "to": 0.335
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.143,
      "to": 0.17
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.211,
      "to": 0.25
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.175,
      "to": 0.16
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.126,
      "to": 0.085
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.362,
      "to": 0.245
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.018,
      "to": 0.11
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.165,
      "to": 1.01
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 1.2,
      "to": 1
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.6,
      "to": 0.5
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:sambanova",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "sambanova",
      "field": "input",
      "from": 0.15,
      "to": 0.06
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:sambanova",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "sambanova",
      "field": "output",
      "from": 0.6,
      "to": 0.24
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 1.8,
      "to": 1.81
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "input",
      "from": 1.4,
      "to": 0.42
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "output",
      "from": 4.4,
      "to": 1.32
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "input",
      "from": 1,
      "to": 1.05
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 3.85,
      "to": 4.08
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.105,
      "to": 1.007
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 5.156,
      "to": 4.698
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:siliconflow",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "siliconflow",
      "field": "output",
      "from": 2.2,
      "to": 1.9
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.16999999999999998,
      "to": 0.17
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.167,
      "to": 0.296
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.359,
      "to": 0.634
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.6,
      "to": 0.75
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.0434,
      "to": 0.047
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.2,
      "to": 0.143
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.3,
      "to": 0.215
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 0.09,
      "to": 0.59
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "output",
      "from": 0.3,
      "to": 1.83
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "novita",
      "field": "input",
      "from": 1.6,
      "to": 1.28
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "novita",
      "field": "output",
      "from": 3.2,
      "to": 2.56
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:siliconflow",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "siliconflow",
      "field": "input",
      "from": 1,
      "to": 0.9
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:siliconflow",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "siliconflow",
      "field": "output",
      "from": 1.5,
      "to": 1.7
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.819,
      "to": 0.6825
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 4.32,
      "to": 3.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.35,
      "to": 0.4
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.7,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "output",
      "from": 3.75,
      "to": 3.5
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.135,
      "to": 0.09
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3-235B-A22B-Instruct-2507:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-235B-A22B-Instruct-2507",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.825,
      "to": 0.55
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:dekallm",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "dekallm",
      "field": "input",
      "from": 0.18,
      "to": 0.1
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:dekallm",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "dekallm",
      "field": "output",
      "from": 0.68,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "input",
      "from": 0.3,
      "to": 0.1
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "output",
      "from": 1.2,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "input",
      "from": 0.12,
      "to": 0.165
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "output",
      "from": 0.48,
      "to": 0.66
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "input",
      "from": 0.09,
      "to": 0.06
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 1.2,
      "to": 0.9
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.081,
      "to": 1.047
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 16.216,
      "to": 15.696
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.17,
      "to": 0.142
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.25,
      "to": 0.208
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.16,
      "to": 0.15
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.49,
      "to": 0.5
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.085,
      "to": 0.083
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.245,
      "to": 0.239
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:open-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.06,
      "to": 0.05
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3-Flash:open-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.6,
      "to": 0.45
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.234,
      "to": 0.245
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.09,
      "to": 0.06
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 1.2,
      "to": 0.9
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.75,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.296,
      "to": 0.308
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.634,
      "to": 0.661
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-120b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.17,
      "to": 0.16999999999999998
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:sambanova",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "sambanova",
      "field": "input",
      "from": 0.06,
      "to": 0.15
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:sambanova",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "sambanova",
      "field": "output",
      "from": 0.24,
      "to": 0.6
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 4.08,
      "to": 3.4
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.007,
      "to": 0.839
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.698,
      "to": 3.915
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.047,
      "to": 0.062
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.143,
      "to": 0.2
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.215,
      "to": 0.3
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0765,
      "to": 0.09
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.255,
      "to": 0.3
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.05,
      "to": 0.0426
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.2:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "relace",
      "field": "input",
      "from": 0.0066,
      "to": 0.31
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:zai-org/GLM-5.2:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "relace",
      "field": "output",
      "from": 7.9833,
      "to": 2.4
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.6825,
      "to": 0.5453
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.6,
      "to": 2.87
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.6,
      "to": 0.65
    },
    {
      "at": "2026-11-19",
      "key": "huggingface:deepseek-ai/DeepSeek-V3:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.89,
      "to": 0.8899999999999999
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cohere",
      "field": "input",
      "from": 0.15,
      "to": 0.115
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cohere",
      "field": "output",
      "from": 0.5,
      "to": 0.4
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.21,
      "to": 0.3
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.84,
      "to": 1.2
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inference-net",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inference-net",
      "field": "output",
      "from": 0.635,
      "to": 0.666
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:mistral",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "mistral",
      "field": "input",
      "from": 0.24,
      "to": 0.3
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:mistral",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "mistral",
      "field": "output",
      "from": 0.96,
      "to": 1.2
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.047,
      "to": 0.882
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 15.696,
      "to": 13.23
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "input",
      "from": 0.15,
      "to": 0.105
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "output",
      "from": 0.5,
      "to": 0.34
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.083,
      "to": 0.103
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.239,
      "to": 0.298
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "input",
      "from": 0.1824,
      "to": 0.1805
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.21,
      "to": 0.15
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.84,
      "to": 0.6
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:openai/gpt-oss-120b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.16999999999999998,
      "to": 0.17
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:openai/gpt-oss-120b:mancer",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "mancer",
      "field": "input",
      "from": 0.095,
      "to": 0.085
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.308,
      "to": 0.318
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.661,
      "to": 0.682
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.6,
      "to": 0.75
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.2,
      "to": 0.192
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.335,
      "to": 0.321
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "input",
      "from": 1.4,
      "to": 1.36
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 4.4,
      "to": 5.44
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.98,
      "to": 1.4
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 3.08,
      "to": 4.4
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "input",
      "from": 1.4,
      "to": 1.54
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "output",
      "from": 4.4,
      "to": 4.84
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 0.839,
      "to": 1.045
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 3.915,
      "to": 4.876
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.142,
      "to": 0.149
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.208,
      "to": 0.219
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "field": "input",
      "from": 0.14,
      "to": 0.11
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "field": "output",
      "from": 0.28,
      "to": 0.22
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.062,
      "to": 0.14
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "output",
      "from": 0.3,
      "to": 0.23
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.09,
      "to": 0.0765
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.3,
      "to": 0.255
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.08
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.3,
      "to": 0.239
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.105,
      "to": 0.07
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.21,
      "to": 0.14
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0426,
      "to": 0.05
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:venice",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "venice",
      "field": "input",
      "from": 0.0966,
      "to": 0.138
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:venice",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "venice",
      "field": "output",
      "from": 0.1925,
      "to": 0.275
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Pro-RL:primalabs",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Pro-RL",
      "provider": "primalabs",
      "field": "input",
      "from": 4,
      "to": 2.64
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Pro-RL:primalabs",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Pro-RL",
      "provider": "primalabs",
      "field": "output",
      "from": 8,
      "to": 5.28
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.0999,
      "to": 0.2565
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "input",
      "from": 0.111,
      "to": 0.285
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "output",
      "from": 4.44,
      "to": 4.3
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.12,
      "to": 0.18
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.24,
      "to": 0.36
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.5453,
      "to": 0.546
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 2.87,
      "to": 3.15
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:deepseek-ai/DeepSeek-V3:deepinfra",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.8899999999999999,
      "to": 0.89
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K2.5:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.5",
      "provider": "novita",
      "field": "input",
      "from": 0.57,
      "to": 0.6
    },
    {
      "at": "2026-11-20",
      "key": "huggingface:moonshotai/Kimi-K2.5:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.5",
      "provider": "novita",
      "field": "output",
      "from": 2.85,
      "to": 3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:Qwen/Qwen3.8-27B:wafer",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "wafer",
      "field": "output",
      "from": 2.2,
      "to": 1.96
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.18,
      "to": 0.15
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.72,
      "to": 0.6
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.3,
      "to": 0.15
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 1.2,
      "to": 0.6
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "input",
      "from": 0.06,
      "to": 0.05
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 0.9,
      "to": 0.75
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.5,
      "to": 0.55
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.04368,
      "to": 0.056784
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "input",
      "from": 0.165,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "novita",
      "field": "output",
      "from": 0.66,
      "to": 1.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:digitalocean",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "digitalocean",
      "field": "input",
      "from": 2,
      "to": 1.9
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:digitalocean",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "digitalocean",
      "field": "output",
      "from": 10,
      "to": 9.5
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 0.882,
      "to": 1.306
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 13.23,
      "to": 8.55
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.192,
      "to": 0.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.321,
      "to": 0.335
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.15,
      "to": 0.1005
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.5,
      "to": 0.335
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.1125,
      "to": 0.0975
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.375,
      "to": 0.325
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.15,
      "to": 0.16
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.103,
      "to": 0.105
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.298,
      "to": 0.302
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.5,
      "to": 0.65
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "novita",
      "field": "input",
      "from": 0.084,
      "to": 0.15
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3-Flash:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "novita",
      "field": "output",
      "from": 0.28,
      "to": 0.5
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.318,
      "to": 0.35
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.682,
      "to": 0.75
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "output",
      "from": 15,
      "to": 15.75
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "input",
      "from": 1.9,
      "to": 0.9
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.225,
      "to": 0.195
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.9,
      "to": 0.78
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.06,
      "to": 0.05
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.9,
      "to": 0.75
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "novita",
      "field": "input",
      "from": 0.12,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "novita",
      "field": "output",
      "from": 0.48,
      "to": 1.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.149,
      "to": 0.17
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.219,
      "to": 0.25
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "input",
      "from": 0.15,
      "to": 0.17
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.5,
      "to": 0.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "input",
      "from": 1.36,
      "to": 0.7
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 5.44,
      "to": 2.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.42,
      "to": 0.98
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "output",
      "from": 1.32,
      "to": 3.08
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 1.4,
      "to": 0.7
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 4.4,
      "to": 2.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 3.4,
      "to": 3.5
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "input",
      "from": 1.54,
      "to": 1.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "output",
      "from": 4.84,
      "to": 4.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.045,
      "to": 1.024
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.876,
      "to": 4.776
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "novita",
      "field": "input",
      "from": 0.63,
      "to": 1.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.3:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "novita",
      "field": "output",
      "from": 1.98,
      "to": 4.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.14,
      "to": 0.0443
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "output",
      "from": 0.23,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "novita",
      "field": "input",
      "from": 0.4092,
      "to": 0.44
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "novita",
      "field": "output",
      "from": 1.2276,
      "to": 1.32
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.255,
      "to": 0.225
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.08,
      "to": 0.1
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.239,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:mancer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "mancer",
      "field": "input",
      "from": 0.15,
      "to": 0.18
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.05,
      "to": 0.0138
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "novita",
      "field": "input",
      "from": 1.28,
      "to": 1.6
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "novita",
      "field": "output",
      "from": 2.56,
      "to": 3.2
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 0.75,
      "to": 0.09
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "output",
      "from": 2.3,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:primalabs",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "primalabs",
      "field": "input",
      "from": 0.25,
      "to": 0.15
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:primalabs",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "primalabs",
      "field": "output",
      "from": 1.5,
      "to": 0.5
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.2565,
      "to": 0.0999
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "input",
      "from": 0.285,
      "to": 0.111
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "output",
      "from": 4.3,
      "to": 4.44
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "novita",
      "field": "input",
      "from": 0.99,
      "to": 1.32
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:novita",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "novita",
      "field": "output",
      "from": 2.97,
      "to": 3.96
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.2:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "novita",
      "field": "input",
      "from": 0.6496,
      "to": 1.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:zai-org/GLM-5.2:novita",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "novita",
      "field": "output",
      "from": 2.0416,
      "to": 4.4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:inclusionAI/Ling-3.1-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.1-flash",
      "provider": "novita",
      "field": "input",
      "from": 0.045,
      "to": 0.3
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:inclusionAI/Ling-3.1-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.1-flash",
      "provider": "novita",
      "field": "output",
      "from": 0.135,
      "to": 0.9
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.18,
      "to": 0.12
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.36,
      "to": 0.24
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.546,
      "to": 0.5648
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.15,
      "to": 2.788
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.65,
      "to": 0.61
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "output",
      "from": 3.5,
      "to": 3.55
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "novita",
      "field": "input",
      "from": 0.912,
      "to": 0.95
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:novita",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "novita",
      "field": "output",
      "from": 3.84,
      "to": 4
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:inclusionAI/Ling-3.0-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "novita",
      "field": "input",
      "from": 0.021,
      "to": 0.06
    },
    {
      "at": "2026-11-21",
      "key": "huggingface:inclusionAI/Ling-3.0-flash:novita",
      "source": "huggingface",
      "modelId": "inclusionAI/Ling-3.0-flash",
      "provider": "novita",
      "field": "output",
      "from": 0.063,
      "to": 0.18
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:primeintellect",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.075
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:primeintellect",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.4,
      "to": 0.3
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.105,
      "to": 0.108
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.302,
      "to": 0.31
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.11,
      "to": 0.19
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.01,
      "to": 1.7
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.75,
      "to": 0.6
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:openai/gpt-oss-120b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.17,
      "to": 0.16999999999999998
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "input",
      "from": 0.9,
      "to": 0.6
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "output",
      "from": 14,
      "to": 11.5
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "input",
      "from": 0.1805,
      "to": 0.1824
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.4,
      "to": 0.6
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.98,
      "to": 0.84
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "output",
      "from": 3.08,
      "to": 2.64
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.024,
      "to": 1.006
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.776,
      "to": 4.696
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:primeintellect",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.5,
      "to": 0.45
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.15,
      "to": 0.45
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.6,
      "to": 1.8
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.306,
      "to": 1.375
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 8.55,
      "to": 9
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.2,
      "to": 0.162
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.335,
      "to": 0.271
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:openai/gpt-oss-120b:deepinfra",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.16999999999999998,
      "to": 0.17
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 3,
      "to": 4.5
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 15,
      "to": 22.5
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.5625,
      "to": 0.9
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5,
      "to": 4
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.08
    },
    {
      "at": "2026-11-22",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.3,
      "to": 0.24
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "input",
      "from": 0.08,
      "to": 0.12
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "output",
      "from": 0.35,
      "to": 0.5
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.45,
      "to": 0.439
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 3.2,
      "to": 3.12
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "crusoe",
      "field": "input",
      "from": 0.29,
      "to": 0.1885
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "crusoe",
      "field": "output",
      "from": 1.2,
      "to": 0.78
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.45,
      "to": 0.15
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 1.8,
      "to": 0.6
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 0.75,
      "to": 0.9
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.056784,
      "to": 0.075
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:decart",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "decart",
      "field": "input",
      "from": 1.2,
      "to": 1.24
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:decart",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "decart",
      "field": "output",
      "from": 6,
      "to": 6.2
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3-Flash:makora",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.24,
      "to": 0.29
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.108,
      "to": 0.124
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.31,
      "to": 0.356
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "crusoe",
      "field": "input",
      "from": 0.29,
      "to": 0.1885
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "crusoe",
      "field": "output",
      "from": 1.2,
      "to": 0.78
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.05,
      "to": 0.072
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.9,
      "to": 0.5625
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "deepinfra",
      "field": "output",
      "from": 4,
      "to": 2.5
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 2.2,
      "to": 1.2
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.84,
      "to": 1.12
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "output",
      "from": 2.64,
      "to": 3.52
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.006,
      "to": 1.079
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.696,
      "to": 5.034
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.162,
      "to": 0.157
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.271,
      "to": 0.264
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 4.5,
      "to": 3
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 22.5,
      "to": 15
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "input",
      "from": 0.6,
      "to": 0.9
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "io-net",
      "field": "output",
      "from": 11.5,
      "to": 14
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.35,
      "to": 0.341
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.75,
      "to": 0.731
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.0443,
      "to": 0.0434
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0675,
      "to": 0.09
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.225,
      "to": 0.3
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.08,
      "to": 0.057
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.24,
      "to": 0.195
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 0.09,
      "to": 0.51
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "output",
      "from": 0.3,
      "to": 1.53
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "input",
      "from": 0.075,
      "to": 0.1
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "output",
      "from": 0.3,
      "to": 0.5
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0138,
      "to": 0.05
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "output",
      "from": 8,
      "to": 5
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.439,
      "to": 0.45
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 3.12,
      "to": 3.2
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "reka",
      "field": "input",
      "from": 0.15,
      "to": 0.45
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.8-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "reka",
      "field": "output",
      "from": 2.5,
      "to": 3.2
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.15,
      "to": 0.195
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.6,
      "to": 0.78
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.06,
      "to": 0.05
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.55,
      "to": 0.9
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.375,
      "to": 1.306
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 9,
      "to": 8.55
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.16,
      "to": 0.17
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.19,
      "to": 0.189
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.7,
      "to": 1.688
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.195,
      "to": 0.225
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.78,
      "to": 0.9
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "nebius",
      "field": "input",
      "from": 0.3,
      "to": 0.24
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "nebius",
      "field": "output",
      "from": 1.2,
      "to": 0.96
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "input",
      "from": 0.7,
      "to": 1.25
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 1.2,
      "to": 5
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.079,
      "to": 1.065
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 5.034,
      "to": 4.968
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.157,
      "to": 0.183
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.264,
      "to": 0.307
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.057,
      "to": 0.1
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.195,
      "to": 0.36
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.17,
      "to": 0.12
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.25,
      "to": 0.176
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "input",
      "from": 0.17,
      "to": 0.149
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.6,
      "to": 0.59
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.05,
      "to": 0.0138
    },
    {
      "at": "2026-11-23",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.61,
      "to": 0.65
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:RadixArk/DaisyRose-27B:deepinfra",
      "source": "huggingface",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.15,
      "to": 0.2
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:RadixArk/DaisyRose-27B:deepinfra",
      "source": "huggingface",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": "deepinfra",
      "field": "output",
      "from": 1.875,
      "to": 2.5
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cloudflare",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cloudflare",
      "field": "input",
      "from": 0.1,
      "to": 0.075
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cloudflare",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cloudflare",
      "field": "output",
      "from": 0.6,
      "to": 0.3
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modelrun",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modelrun",
      "field": "input",
      "from": 0.17,
      "to": 0.1
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modelrun",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modelrun",
      "field": "output",
      "from": 0.67,
      "to": 0.5
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "input",
      "from": 0.05,
      "to": 0.047
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 0.9,
      "to": 0.8
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.075,
      "to": 0.175
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "input",
      "from": 1.8,
      "to": 2.8
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "output",
      "from": 9,
      "to": 12
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.17,
      "to": 0.185
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.124,
      "to": 0.096
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.356,
      "to": 0.277
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3-Flash:open-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.45,
      "to": 0.5
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.189,
      "to": 0.19
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.688,
      "to": 1.7
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.072,
      "to": 0.052
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.75,
      "to": 0.8
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "input",
      "from": 1.25,
      "to": 0.6
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 5,
      "to": 2.4
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "input",
      "from": 1.05,
      "to": 1
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.065,
      "to": 1.082
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.968,
      "to": 5.047
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.341,
      "to": 0.35
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.731,
      "to": 0.75
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.9,
      "to": 0.730196
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5,
      "to": 1.5169
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.0434,
      "to": 0.0456
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.5-9B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.1,
      "to": 0.15
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.5-9B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.15,
      "to": 0.225
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.12,
      "to": 0.17
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.176,
      "to": 0.25
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "input",
      "from": 0.149,
      "to": 0.1
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:makora",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "makora",
      "field": "output",
      "from": 0.59,
      "to": 0.4
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 0.51,
      "to": 1
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "output",
      "from": 1.53,
      "to": 3
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.6-27B:venice",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "venice",
      "field": "input",
      "from": 0.325,
      "to": 0.32
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:Qwen/Qwen3.6-27B:venice",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "venice",
      "field": "output",
      "from": 3.25,
      "to": 3.2
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0138,
      "to": 0.0474
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "input",
      "from": 0.2,
      "to": 0.14
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.4,
      "to": 0.28
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:venice",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "venice",
      "field": "input",
      "from": 0.175,
      "to": 0.14
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:venice",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "venice",
      "field": "output",
      "from": 0.35,
      "to": 0.28
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.5648,
      "to": 0.5655
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 2.788,
      "to": 3.06
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-4.7:venice",
      "source": "huggingface",
      "modelId": "zai-org/GLM-4.7",
      "provider": "venice",
      "field": "input",
      "from": 0.4004,
      "to": 0.4
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:zai-org/GLM-4.7:venice",
      "source": "huggingface",
      "modelId": "zai-org/GLM-4.7",
      "provider": "venice",
      "field": "output",
      "from": 1.9292,
      "to": 1.75
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:venice",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "venice",
      "field": "input",
      "from": 0.625,
      "to": 0.5
    },
    {
      "at": "2026-11-24",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:venice",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "venice",
      "field": "output",
      "from": 3.125,
      "to": 2.2
    },
    {
      "at": "2026-11-26",
      "key": "novita:qwen/qwen-mt-plus",
      "source": "novita",
      "modelId": "qwen/qwen-mt-plus",
      "provider": null,
      "field": "input",
      "from": 0.25,
      "to": 0.259
    },
    {
      "at": "2026-11-26",
      "key": "novita:qwen/qwen-mt-plus",
      "source": "novita",
      "modelId": "qwen/qwen-mt-plus",
      "provider": null,
      "field": "output",
      "from": 0.75,
      "to": 0.775
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.45,
      "to": 0.418
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 3.2,
      "to": 2.97
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "input",
      "from": 0.15,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "output",
      "from": 1.6,
      "to": 2
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.15,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.6,
      "to": 1.2
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 0.8,
      "to": 0.75
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.175,
      "to": 0.194
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:tenstorrent",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "tenstorrent",
      "field": "input",
      "from": 0.03,
      "to": 0.054
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:tenstorrent",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "tenstorrent",
      "field": "output",
      "from": 0.2,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:tencent/Hy4:deepinfra",
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.834,
      "to": 0.7089
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:tencent/Hy4:deepinfra",
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.501,
      "to": 2.12585
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:RadixArk/DaisyRose-27B:deepinfra",
      "source": "huggingface",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.2,
      "to": 0.15
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:RadixArk/DaisyRose-27B:deepinfra",
      "source": "huggingface",
      "modelId": "RadixArk/DaisyRose-27B",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.5,
      "to": 1.875
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:crusoe",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "crusoe",
      "field": "input",
      "from": 0.15,
      "to": 0.12
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:crusoe",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "crusoe",
      "field": "output",
      "from": 0.5,
      "to": 0.4
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.1005,
      "to": 0.09
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.335,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "digitalocean",
      "field": "input",
      "from": 0.0975,
      "to": 0.1125
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:digitalocean",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "digitalocean",
      "field": "output",
      "from": 0.325,
      "to": 0.375
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.185,
      "to": 0.15
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.09,
      "to": 0.0765
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.3,
      "to": 0.255
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:crusoe",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "crusoe",
      "field": "input",
      "from": 1.4,
      "to": 1.19
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:crusoe",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "crusoe",
      "field": "output",
      "from": 4.4,
      "to": 3.74
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "input",
      "from": 1.12,
      "to": 1.4
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:featherless-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "featherless-ai",
      "field": "output",
      "from": 3.52,
      "to": 4.4
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.082,
      "to": 1.111
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 5.047,
      "to": 5.184
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:coreweave",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "coreweave",
      "field": "output",
      "from": 0.65,
      "to": 0.59
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.8,
      "to": 0.75
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.5-9B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.15,
      "to": 0.1
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.5-9B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.225,
      "to": 0.15
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.730196,
      "to": 0.640586
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5169,
      "to": 1.5875
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "input",
      "from": 0.1,
      "to": 0.075
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:openai/gpt-oss-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "groq",
      "field": "output",
      "from": 0.5,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0474,
      "to": 0.0308
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.2:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "relace",
      "field": "input",
      "from": 0.31,
      "to": 0.0069
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:zai-org/GLM-5.2:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "relace",
      "field": "output",
      "from": 2.4,
      "to": 2.61
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.6-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "reka",
      "field": "input",
      "from": 0.6,
      "to": 0.45
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:Qwen/Qwen3.6-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-27B",
      "provider": "reka",
      "field": "output",
      "from": 6,
      "to": 3.2
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "input",
      "from": 0.15,
      "to": 0.075
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "output",
      "from": 0.6,
      "to": 0.3
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 1,
      "to": 1.25
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.06,
      "to": 3.42
    },
    {
      "at": "2026-11-26",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.0999,
      "to": 0.25
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "input",
      "from": 0.12,
      "to": 0.08
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "output",
      "from": 0.5,
      "to": 0.35
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:primeintellect",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.075,
      "to": 0.06
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:primeintellect",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.3,
      "to": 0.24
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.418,
      "to": 0.229
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.97,
      "to": 2.101
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "input",
      "from": 0.3,
      "to": 0.13
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "output",
      "from": 2,
      "to": 1.4
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.3,
      "to": 0.15
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 1.2,
      "to": 0.6
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "input",
      "from": 0.047,
      "to": 0.048
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "open-inference",
      "field": "output",
      "from": 0.75,
      "to": 0.6
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "input",
      "from": 2.8,
      "to": 1.54
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "output",
      "from": 12,
      "to": 8.4
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.255,
      "to": 0.225
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.5,
      "to": 0.3
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "input",
      "from": 0.052,
      "to": 0.06
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:open-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "open-inference",
      "field": "output",
      "from": 0.75,
      "to": 0.6
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.17,
      "to": 0.085
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.25,
      "to": 0.125
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.19,
      "to": 0.12
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.7,
      "to": 0.9
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.7,
      "to": 2.1
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 2.2,
      "to": 6.6
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.111,
      "to": 1.079
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 5.184,
      "to": 5.033
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.640586,
      "to": 0.56291
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5875,
      "to": 1.5439
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0308,
      "to": 0.0356
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.5655,
      "to": 0.6045
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.42,
      "to": 3.384
    },
    {
      "at": "2026-11-27",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.25,
      "to": 0.0999
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.229,
      "to": 0.234
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.101,
      "to": 2.145
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.306,
      "to": 1.375
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 8.55,
      "to": 9
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.113,
      "to": 0.125
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.327,
      "to": 0.36
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 2.1,
      "to": 0.7
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 6.6,
      "to": 2.2
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.079,
      "to": 1.036
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 5.033,
      "to": 4.833
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.35,
      "to": 0.341
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.75,
      "to": 0.731
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.56291,
      "to": 0.42095
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5439,
      "to": 1.5509
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0356,
      "to": 0.0331
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.234,
      "to": 0.24
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.145,
      "to": 2.2
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.15,
      "to": 0.3
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.6,
      "to": 1.2
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "input",
      "from": 1.54,
      "to": 2.28
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "output",
      "from": 8.4,
      "to": 11.4
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.375,
      "to": 1.306
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 9,
      "to": 8.55
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:tencent/Hy4:deepinfra",
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.7089,
      "to": 0.834
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:tencent/Hy4:deepinfra",
      "source": "huggingface",
      "modelId": "tencent/Hy4",
      "provider": "deepinfra",
      "field": "output",
      "from": 2.12585,
      "to": 2.501
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "input",
      "from": 0.1824,
      "to": 0.1453
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "output",
      "from": 11.0055,
      "to": 12.2894
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.125,
      "to": 0.123
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.36,
      "to": 0.356
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.341,
      "to": 0.35
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.731,
      "to": 0.75
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "input",
      "from": 0.56,
      "to": 0.62
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 1.81,
      "to": 2
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.036,
      "to": 1.069
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.833,
      "to": 4.988
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.42095,
      "to": 0.89
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5509,
      "to": 1.5069
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0331,
      "to": 0.0251
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.2,
      "to": 0.142
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.335,
      "to": 0.238
    },
    {
      "at": "2026-11-28",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "output",
      "from": 0.3,
      "to": 0.27
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.306,
      "to": 1.375
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 8.55,
      "to": 9
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "field": "output",
      "from": 8.4023,
      "to": 8.1523
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.12,
      "to": 0.114
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.9,
      "to": 0.857
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.142,
      "to": 0.2
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.238,
      "to": 0.335
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.085,
      "to": 0.079
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.125,
      "to": 0.116
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.35,
      "to": 0.316
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.75,
      "to": 0.677
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "input",
      "from": 0.123,
      "to": 0.146
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3-Flash:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "morph",
      "field": "output",
      "from": 0.356,
      "to": 0.421
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "input",
      "from": 0.62,
      "to": 0.56
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 2,
      "to": 1.82
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 3.5,
      "to": 3.4
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "input",
      "from": 1.069,
      "to": 1.052
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:morph",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "morph",
      "field": "output",
      "from": 4.988,
      "to": 4.908
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "input",
      "from": 0.0703,
      "to": 0.0698
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "output",
      "from": 4.3843,
      "to": 1.32
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.89,
      "to": 0.881228
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0251,
      "to": 0.05
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:deepseek-ai/DeepSeek-V3.2:featherless-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3.2",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.9,
      "to": 0.54
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:deepseek-ai/DeepSeek-V3.2:featherless-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V3.2",
      "provider": "featherless-ai",
      "field": "output",
      "from": 1.6,
      "to": 0.96
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "input",
      "from": 1.25,
      "to": 0.14
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16:io-net",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
      "provider": "io-net",
      "field": "output",
      "from": 3,
      "to": 0.44
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.079,
      "to": 0.067
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.116,
      "to": 0.098
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.245,
      "to": 0.45
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "output",
      "from": 15.75,
      "to": 18
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.316,
      "to": 0.35
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.677,
      "to": 0.75
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.093
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.36,
      "to": 0.334
    },
    {
      "at": "2026-11-30",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.881228,
      "to": 0.888188
    },
    {
      "at": "2026-12-02",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "input",
      "from": 0.035,
      "to": 0.07
    },
    {
      "at": "2026-12-02",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "output",
      "from": 0.1405,
      "to": 0.281
    },
    {
      "at": "2026-12-02",
      "key": "novita:tencent/hy4-flash",
      "source": "novita",
      "modelId": "tencent/hy4-flash",
      "provider": null,
      "field": "cacheRead",
      "from": 0.0015,
      "to": 0.003
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "input",
      "from": 0.08,
      "to": 0.12
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "output",
      "from": 0.35,
      "to": 0.45
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "reka",
      "field": "input",
      "from": 0.45,
      "to": 0.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:reka",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "reka",
      "field": "output",
      "from": 3.2,
      "to": 1.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "input",
      "from": 0.13,
      "to": 0.3
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "output",
      "from": 1.4,
      "to": 2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "crusoe",
      "field": "input",
      "from": 0.1885,
      "to": 0.2117
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "crusoe",
      "field": "output",
      "from": 0.78,
      "to": 0.876
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.3,
      "to": 0.15
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:fireworks-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 1.2,
      "to": 0.6
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "input",
      "from": 0.1,
      "to": 0.12
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "output",
      "from": 0.6,
      "to": 0.8
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inference-net",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inference-net",
      "field": "output",
      "from": 0.666,
      "to": 0.635
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "nebius",
      "field": "input",
      "from": 0.18,
      "to": 0.3
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:nebius",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "nebius",
      "field": "output",
      "from": 0.72,
      "to": 1.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pearl-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pearl-research",
      "field": "input",
      "from": 0.05,
      "to": 0.06
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:reka",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "reka",
      "field": "input",
      "from": 0.3,
      "to": 0.1
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:reka",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "reka",
      "field": "output",
      "from": 1.2,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:sail-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "sail-research",
      "field": "input",
      "from": 0.04,
      "to": 0.02
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:sail-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "sail-research",
      "field": "output",
      "from": 0.1,
      "to": 0.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:doubleword",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "doubleword",
      "field": "input",
      "from": 2,
      "to": 1.34
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:doubleword",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "doubleword",
      "field": "output",
      "from": 10,
      "to": 6.7
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "input",
      "from": 2.28,
      "to": 2.064
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:io-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "io-net",
      "field": "output",
      "from": 11.4,
      "to": 10.32
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:sail-research",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "sail-research",
      "field": "input",
      "from": 1.0425,
      "to": 1.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:thinkingmachines/Inkling-2-Small:cloudflare",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "cloudflare",
      "field": "input",
      "from": 0.3,
      "to": 0.15
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:thinkingmachines/Inkling-2-Small:cloudflare",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Small",
      "provider": "cloudflare",
      "field": "output",
      "from": 1,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.195,
      "to": 0.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-20b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.293,
      "to": 0.3
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.114,
      "to": 0.12
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.857,
      "to": 0.9
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.067,
      "to": 0.085
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.098,
      "to": 0.125
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "crusoe",
      "field": "input",
      "from": 0.1885,
      "to": 0.2117
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:crusoe",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "crusoe",
      "field": "output",
      "from": 0.78,
      "to": 0.876
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "input",
      "from": 0.15,
      "to": 0.33
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-120b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "groq",
      "field": "output",
      "from": 0.6,
      "to": 0.71
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.45,
      "to": 0.245
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "output",
      "from": 18,
      "to": 15.75
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:io-net",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "io-net",
      "field": "input",
      "from": 0.067,
      "to": 0.06164
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:io-net",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "io-net",
      "field": "output",
      "from": 0.29,
      "to": 0.2668
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:makora",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "makora",
      "field": "output",
      "from": 0.28,
      "to": 0.27
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0675,
      "to": 0.0765
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.225,
      "to": 0.255
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.093,
      "to": 0.1
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.334,
      "to": 0.36
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "input",
      "from": 0.105,
      "to": 0.075
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "output",
      "from": 0.34,
      "to": 0.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.15,
      "to": 0.16
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.3,
      "to": 0.45
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.13,
      "to": 0.12
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.65,
      "to": 0.4
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 3.4,
      "to": 2.82
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "reka",
      "field": "input",
      "from": 1.15,
      "to": 1.4
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "reka",
      "field": "output",
      "from": 4,
      "to": 4.4
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:meta-models/Muse-Glimmer-30B:modelrun",
      "source": "huggingface",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": "modelrun",
      "field": "input",
      "from": 0.3,
      "to": 0.25
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:meta-models/Muse-Glimmer-30B:modelrun",
      "source": "huggingface",
      "modelId": "meta-models/Muse-Glimmer-30B",
      "provider": "modelrun",
      "field": "output",
      "from": 1.2,
      "to": 1.1
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3-14B:nextbit",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "nextbit",
      "field": "input",
      "from": 0.1,
      "to": 0.17
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3-14B:nextbit",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "nextbit",
      "field": "output",
      "from": 0.22,
      "to": 0.34
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:modelrun",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "modelrun",
      "field": "input",
      "from": 0.07,
      "to": 0.05
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:modelrun",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "modelrun",
      "field": "output",
      "from": 0.2,
      "to": 0.16
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.2:wafer",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.2",
      "provider": "wafer",
      "field": "output",
      "from": 6.8,
      "to": 5.8
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "field": "input",
      "from": 0.11,
      "to": 0.0456
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "field": "output",
      "from": 0.22,
      "to": 0.27
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.888188,
      "to": 0.75386
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5069,
      "to": 1.5099
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-safeguard-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-safeguard-20b",
      "provider": "groq",
      "field": "input",
      "from": 0.075,
      "to": 0.17
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:openai/gpt-oss-safeguard-20b:groq",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-safeguard-20b",
      "provider": "groq",
      "field": "output",
      "from": 0.3,
      "to": 0.36
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "output",
      "from": 5,
      "to": 4.4
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "output",
      "from": 4.44,
      "to": 4.3
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "input",
      "from": 0.65,
      "to": 0.63
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.7-Code:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.7-Code",
      "provider": "inceptron",
      "field": "output",
      "from": 3.55,
      "to": 3.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.6045,
      "to": 0.6474
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.384,
      "to": 3.15
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "input",
      "from": 0.3,
      "to": 0.13
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.8-27B:tenstorrent",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "tenstorrent",
      "field": "output",
      "from": 2,
      "to": 1.4
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.375,
      "to": 1.306
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 9,
      "to": 8.55
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.085,
      "to": 0.082
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.125,
      "to": 0.12
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "input",
      "from": 0.075,
      "to": 0.11
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "output",
      "from": 0.3,
      "to": 0.44
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.12,
      "to": 0.18
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.24,
      "to": 0.36
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.75386,
      "to": 0.888188
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5099,
      "to": 1.5082
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "output",
      "from": 0.8,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.306,
      "to": 1.1
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 8.55,
      "to": 7.2
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "wafer",
      "field": "output",
      "from": 0.567,
      "to": 0.48
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.193,
      "to": 0.195
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.323,
      "to": 0.327
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.16,
      "to": 0.14
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.45,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "field": "output",
      "from": 0.35,
      "to": 0.28
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0765,
      "to": 0.09
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.255,
      "to": 0.3
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.082,
      "to": 0.085
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.12,
      "to": 0.125
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 1.82,
      "to": 1.81
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 2.82,
      "to": 2.961
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.05,
      "to": 0.07
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "output",
      "from": 0.45,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.888188,
      "to": 0.75219
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5082,
      "to": 1.5028
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-MOPD:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.5,
      "to": 0.25
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-MOPD:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "provider": "featherless-ai",
      "field": "output",
      "from": 1,
      "to": 0.5
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "input",
      "from": 0.111,
      "to": 0.275
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.6474,
      "to": 0.663
    },
    {
      "at": "2026-12-02",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.15,
      "to": 3.33
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cohere",
      "field": "input",
      "from": 0.115,
      "to": 0.045
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "cohere",
      "field": "output",
      "from": 0.4,
      "to": 0.27
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "input",
      "from": 0.12,
      "to": 0.2
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "output",
      "from": 0.5,
      "to": 0.8
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.194,
      "to": 0.294
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.7,
      "to": 1.14
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.1,
      "to": 1.375
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 7.2,
      "to": 9
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "wafer",
      "field": "input",
      "from": 0.051,
      "to": 0.0503
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.09,
      "to": 0.15
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3-Flash:deepinfra",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.3,
      "to": 0.5
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.14,
      "to": 0.15
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "field": "output",
      "from": 0.28,
      "to": 0.35
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.195,
      "to": 0.2
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.327,
      "to": 0.335
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.35,
      "to": 0.105
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.75,
      "to": 0.225
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "input",
      "from": 0.11,
      "to": 0.135
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:inferact-vllm",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "inferact-vllm",
      "field": "output",
      "from": 0.44,
      "to": 0.54
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 2.961,
      "to": 2.82
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inference-net",
      "field": "output",
      "from": 3.6,
      "to": 3.78
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "reka",
      "field": "input",
      "from": 1.4,
      "to": 0.75
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "reka",
      "field": "output",
      "from": 4.4,
      "to": 3
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:zai-org/GLM-5.3:wafer",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "wafer",
      "field": "input",
      "from": 0.0699,
      "to": 0.0697
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 3,
      "to": 2.1
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 15,
      "to": 10.5
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 1,
      "to": 1.2
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.18,
      "to": 0.12
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:Qwen/Qwen3-14B:deepinfra",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3-14B",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.36,
      "to": 0.24
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.15,
      "to": 0.25
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "featherless-ai",
      "field": "output",
      "from": 0.48,
      "to": 0.8
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "input",
      "from": 0.14,
      "to": 0.15
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.28,
      "to": 0.35
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:cohere",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "cohere",
      "field": "input",
      "from": 0.0456,
      "to": 0.08
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "wafer",
      "field": "input",
      "from": 0.0456,
      "to": 0.0458
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.75219,
      "to": 0.7674
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5028,
      "to": 1.571
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.663,
      "to": 0.741
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.33,
      "to": 3.6
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.0999,
      "to": 0.1307
    },
    {
      "at": "2026-12-04",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "input",
      "from": 0.275,
      "to": 0.8
    },
    {
      "at": "2026-12-07",
      "key": "deepinfra:inclusionAI/LingSante-3.1-air-VL",
      "source": "deepinfra",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": null,
      "field": "input",
      "from": 0.060000000000000005,
      "to": 0.12000000000000001
    },
    {
      "at": "2026-12-07",
      "key": "deepinfra:inclusionAI/LingSante-3.1-air-VL",
      "source": "deepinfra",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": null,
      "field": "output",
      "from": 0.18,
      "to": 0.36
    },
    {
      "at": "2026-12-07",
      "key": "deepinfra:inclusionAI/LingSante-3.1-air-VL",
      "source": "deepinfra",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": null,
      "field": "cacheRead",
      "from": 0.012000000000000002,
      "to": 0.024000000000000004
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:Amazon-FMR/Ergo:io-net",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "io-net",
      "field": "input",
      "from": 1,
      "to": 0.97
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:Amazon-FMR/Ergo:io-net",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "io-net",
      "field": "output",
      "from": 3,
      "to": 2.91
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.294,
      "to": 0.194
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primeintellect",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primeintellect",
      "field": "output",
      "from": 1.14,
      "to": 0.7
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "relace",
      "field": "input",
      "from": 0.12,
      "to": 0.08
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "relace",
      "field": "output",
      "from": 0.5,
      "to": 0.33
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:wafer",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "wafer",
      "field": "output",
      "from": 8.8,
      "to": 8.1
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.3,
      "to": 0.27
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:openai/gpt-oss-20b:amazon-bedrock",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-20b",
      "provider": "amazon-bedrock",
      "field": "output",
      "from": 0.15,
      "to": 0.3
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "input",
      "from": 0.075,
      "to": 0.105
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "output",
      "from": 0.2,
      "to": 0.34
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "field": "input",
      "from": 0.108,
      "to": 0.145
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:pareto-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "pareto-inference",
      "field": "input",
      "from": 0.0375,
      "to": 0.045
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:pareto-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "pareto-inference",
      "field": "output",
      "from": 0.125,
      "to": 0.18
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.12,
      "to": 0.11
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.4,
      "to": 0.6
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.0356,
      "to": 0.0399
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3-Flash:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "relace",
      "field": "output",
      "from": 0.0815,
      "to": 0.0784
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "input",
      "from": 0.56,
      "to": 0.62
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 1.81,
      "to": 1.96
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:zai-org/GLM-5.3:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.084,
      "to": 0.277
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:inclusionAI/LingSante-3.1-air-VL:deepinfra",
      "source": "huggingface",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": "deepinfra",
      "field": "input",
      "from": 0.06,
      "to": 0.12
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:inclusionAI/LingSante-3.1-air-VL:deepinfra",
      "source": "huggingface",
      "modelId": "inclusionAI/LingSante-3.1-air-VL",
      "provider": "deepinfra",
      "field": "output",
      "from": 0.18,
      "to": 0.36
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:moonshotai/Kimi-K3:inference-net",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.245,
      "to": 1.07
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 1.2,
      "to": 0.8
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.12,
      "to": 0.117
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.9,
      "to": 0.878
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash",
      "provider": "relace",
      "field": "output",
      "from": 0.5,
      "to": 0.25
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.35,
      "to": 0.3
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-MOPD:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "provider": "featherless-ai",
      "field": "input",
      "from": 0.25,
      "to": 0.5
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-MOPD:featherless-ai",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
      "provider": "featherless-ai",
      "field": "output",
      "from": 0.5,
      "to": 1
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "relace",
      "field": "input",
      "from": 0.07,
      "to": 0.14
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "relace",
      "field": "output",
      "from": 0.14,
      "to": 0.28
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 0.741,
      "to": 1.026
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 3.6,
      "to": 4.56
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.7674,
      "to": 0.75726
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.571,
      "to": 1.5851
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.1307,
      "to": 0.1259
    },
    {
      "at": "2026-12-07",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "wafer",
      "field": "input",
      "from": 0.8,
      "to": 0.77
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "input",
      "from": 0.12,
      "to": 0.114
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:thinkingmachines/Inkling-2-Mini:io-net",
      "source": "huggingface",
      "modelId": "thinkingmachines/Inkling-2-Mini",
      "provider": "io-net",
      "field": "output",
      "from": 0.45,
      "to": 0.4275
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.24,
      "to": 0.234
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.2,
      "to": 2.145
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "input",
      "from": 0.15,
      "to": 0.17
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "output",
      "from": 0.6,
      "to": 0.68
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:venice",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "venice",
      "field": "input",
      "from": 0.3,
      "to": 0.18
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:venice",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "venice",
      "field": "output",
      "from": 1.2,
      "to": 0.72
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "input",
      "from": 1.8,
      "to": 1.98
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "output",
      "from": 9,
      "to": 9.9
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:zai-org/GLM-5.3-Flash:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "reka",
      "field": "input",
      "from": 0.12,
      "to": 0.225
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:zai-org/GLM-5.3-Flash:reka",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "reka",
      "field": "output",
      "from": 0.3,
      "to": 0.75
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "input",
      "from": 0.62,
      "to": 0.56
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:zai-org/GLM-5.3:decart",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "decart",
      "field": "output",
      "from": 1.96,
      "to": 1.78
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:zai-org/GLM-5.3:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inference-net",
      "field": "input",
      "from": 0.277,
      "to": 0.32
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:wafer",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "wafer",
      "field": "input",
      "from": 0.0503,
      "to": 0.05
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 2.1,
      "to": 1.5
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:moonshotai/Kimi-K3:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 10.5,
      "to": 7.5
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:venice",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "venice",
      "field": "input",
      "from": 0.1875,
      "to": 0.13125
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:venice",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "venice",
      "field": "output",
      "from": 0.75,
      "to": 0.525
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.117,
      "to": 0.12
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.878,
      "to": 0.9
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "input",
      "from": 0.15,
      "to": 0.14
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "output",
      "from": 0.3,
      "to": 0.27
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.75726,
      "to": 0.74712
    },
    {
      "at": "2026-12-08",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5851,
      "to": 1.5087
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Qwen/Qwen4-35B-A3B:makora",
      "source": "huggingface",
      "modelId": "Qwen/Qwen4-35B-A3B",
      "provider": "makora",
      "field": "output",
      "from": 0.36,
      "to": 0.35
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Amazon-FMR/Ergo:io-net",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "io-net",
      "field": "input",
      "from": 0.97,
      "to": 0.9
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Amazon-FMR/Ergo:io-net",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "io-net",
      "field": "output",
      "from": 2.91,
      "to": 2.7
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.234,
      "to": 0.24
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.145,
      "to": 2.2
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "input",
      "from": 0.17,
      "to": 0.23
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "output",
      "from": 0.68,
      "to": 0.92
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:inceptron",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "inceptron",
      "field": "input",
      "from": 0.2,
      "to": 0.18
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pearl-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pearl-research",
      "field": "input",
      "from": 0.06,
      "to": 0.05
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 2,
      "to": 1
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 10,
      "to": 5
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.375,
      "to": 1.306
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 9,
      "to": 8.55
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "input",
      "from": 1.98,
      "to": 2.28
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "output",
      "from": 9.9,
      "to": 11.39
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.09,
      "to": 0.0765
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.27,
      "to": 0.2295
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.085,
      "to": 0.081
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.125,
      "to": 0.119
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 2.82,
      "to": 2.6
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3:together",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "together",
      "field": "input",
      "from": 1.4,
      "to": 1.26
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3:together",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "together",
      "field": "output",
      "from": 4.4,
      "to": 3.96
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.15,
      "to": 0.075
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3-Flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.5,
      "to": 0.25
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3-Flash:pareto-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "pareto-inference",
      "field": "input",
      "from": 0.045,
      "to": 0.0585
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:zai-org/GLM-5.3-Flash:pareto-inference",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "pareto-inference",
      "field": "output",
      "from": 0.18,
      "to": 0.235
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:tencent/Hy4-flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "tencent/Hy4-flash",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.07,
      "to": 0.035
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:tencent/Hy4-flash:fireworks-ai",
      "source": "huggingface",
      "modelId": "tencent/Hy4-flash",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 0.281,
      "to": 0.1405
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 0.8,
      "to": 2
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "output",
      "from": 18,
      "to": 15
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:fireworks-ai",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.6,
      "to": 0.3
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16:fireworks-ai",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 2.4,
      "to": 1.2
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.74712,
      "to": 0.63558
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5087,
      "to": 1.578
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.1259,
      "to": 0.1294
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 1.026,
      "to": 1.083
    },
    {
      "at": "2026-12-09",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 4.56,
      "to": 4.8
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "input",
      "from": 0.9,
      "to": 1
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "output",
      "from": 2.7,
      "to": 3
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Amazon-FMR/Ergo:primalabs",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "primalabs",
      "field": "input",
      "from": 1,
      "to": 0.95
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Amazon-FMR/Ergo:primalabs",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "primalabs",
      "field": "output",
      "from": 3,
      "to": 2.85
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "input",
      "from": 0.23,
      "to": 0.22
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "output",
      "from": 0.92,
      "to": 0.88
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modelrun",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modelrun",
      "field": "input",
      "from": 0.1,
      "to": 0.055
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:modelrun",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "modelrun",
      "field": "output",
      "from": 0.34,
      "to": 0.29
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pareto-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pareto-inference",
      "field": "input",
      "from": 0.075,
      "to": 0.15
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pareto-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pareto-inference",
      "field": "output",
      "from": 0.3,
      "to": 0.6
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primalabs",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primalabs",
      "field": "input",
      "from": 0.24,
      "to": 0.105
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:primalabs",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "primalabs",
      "field": "output",
      "from": 0.96,
      "to": 0.42
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:together",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "together",
      "field": "input",
      "from": 0.3,
      "to": 0.2
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:together",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "together",
      "field": "output",
      "from": 1.2,
      "to": 0.8
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 1,
      "to": 1.25
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 5,
      "to": 6.25
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.306,
      "to": 1.648
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 8.55,
      "to": 10.784
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.2403,
      "to": 1.5
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "field": "output",
      "from": 8.1523,
      "to": 10
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.097
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.36,
      "to": 0.351
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.081,
      "to": 0.085
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:Qwen/Qwen3.5-9B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.5-9B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.119,
      "to": 0.125
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "input",
      "from": 0.6,
      "to": 0.45
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:doubleword",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "doubleword",
      "field": "output",
      "from": 2.4,
      "to": 1.75
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 0.7,
      "to": 1.05
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 2.2,
      "to": 3.3
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 2.6,
      "to": 1.8
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:makora",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "makora",
      "field": "input",
      "from": 1.5,
      "to": 1
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:makora",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "makora",
      "field": "output",
      "from": 4.4,
      "to": 1.8
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "input",
      "from": 0.0698,
      "to": 0.25
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "output",
      "from": 1.32,
      "to": 0.3
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "input",
      "from": 0.15,
      "to": 0.12
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.5,
      "to": 0.4
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3-Flash:parasail",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "parasail",
      "field": "input",
      "from": 0.15,
      "to": 0.1875
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:zai-org/GLM-5.3-Flash:parasail",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "parasail",
      "field": "output",
      "from": 0.5,
      "to": 0.625
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "relace",
      "field": "input",
      "from": 0.12,
      "to": 0.15
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash",
      "provider": "relace",
      "field": "output",
      "from": 0.5,
      "to": 0.2
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.2,
      "to": 0.182
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.335,
      "to": 0.305
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 2,
      "to": 0.8
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "output",
      "from": 15,
      "to": 16
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "input",
      "from": 0.1453,
      "to": 0.45
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:moonshotai/Kimi-K3:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "relace",
      "field": "output",
      "from": 12.2894,
      "to": 3.5
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "input",
      "from": 0.14,
      "to": 0.1
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "output",
      "from": 0.58,
      "to": 0.4
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.63558,
      "to": 0.52235
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.578,
      "to": 1.5721
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "input",
      "from": 0.1294,
      "to": 0.55
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro-0813:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro-0813",
      "provider": "relace",
      "field": "output",
      "from": 4.4,
      "to": 2
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:XiaomiMiMo/MiMo-V2.6-Flash-RL:makora",
      "source": "huggingface",
      "modelId": "XiaomiMiMo/MiMo-V2.6-Flash-RL",
      "provider": "makora",
      "field": "input",
      "from": 0.14,
      "to": 0.3
    },
    {
      "at": "2026-12-11",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Flash-0731:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Flash-0731",
      "provider": "relace",
      "field": "output",
      "from": 0.28,
      "to": 0.14
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "input",
      "from": 1,
      "to": 0.8
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "output",
      "from": 3,
      "to": 2.4
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "baseten",
      "field": "input",
      "from": 0.3,
      "to": 0.39
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "baseten",
      "field": "output",
      "from": 1.2,
      "to": 1.56
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "input",
      "from": 0.22,
      "to": 0.26
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "output",
      "from": 0.88,
      "to": 1.04
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pareto-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pareto-inference",
      "field": "input",
      "from": 0.15,
      "to": 0.075
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:pareto-inference",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "pareto-inference",
      "field": "output",
      "from": 0.6,
      "to": 0.3
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.05,
      "to": 0.09
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:particle-ai",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.9,
      "to": 0.45
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:sail-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "sail-research",
      "field": "input",
      "from": 0.02,
      "to": 0.026
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:sail-research",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "sail-research",
      "field": "output",
      "from": 0.2,
      "to": 0.26
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 1.25,
      "to": 1
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:fireworks-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 6.25,
      "to": 5
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.648,
      "to": 1.673
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 10.784,
      "to": 10.952
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "input",
      "from": 2.28,
      "to": 1.45
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "output",
      "from": 11.39,
      "to": 7.25
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:primalabs",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "primalabs",
      "field": "input",
      "from": 2,
      "to": 1.9
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:primalabs",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "primalabs",
      "field": "output",
      "from": 10,
      "to": 9.5
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "field": "input",
      "from": 1.5,
      "to": 0.2403
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:relace",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "relace",
      "field": "output",
      "from": 10,
      "to": 8.1523
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.24,
      "to": 0.45
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 2.2,
      "to": 3.2
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "input",
      "from": 1.05,
      "to": 0.7
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:fireworks-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "fireworks-ai",
      "field": "output",
      "from": 3.3,
      "to": 2.2
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "input",
      "from": 1,
      "to": 0.8
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "inceptron",
      "field": "output",
      "from": 1.8,
      "to": 2.47
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "input",
      "from": 0.25,
      "to": 0.0698
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:relace",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "relace",
      "field": "output",
      "from": 0.3,
      "to": 1.32
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "input",
      "from": 0.105,
      "to": 0.074
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:cohere",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "cohere",
      "field": "output",
      "from": 0.34,
      "to": 0.24
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inceptron",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inceptron",
      "field": "output",
      "from": 0.4,
      "to": 0.5
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "field": "input",
      "from": 0.145,
      "to": 0.115
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:inference-net",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "inference-net",
      "field": "output",
      "from": 0.35,
      "to": 0.28
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:parasail",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "parasail",
      "field": "input",
      "from": 0.1875,
      "to": 0.15
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:parasail",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "parasail",
      "field": "output",
      "from": 0.625,
      "to": 0.5
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "input",
      "from": 0.11,
      "to": 0.1
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3-Flash:particle-ai",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3-Flash",
      "provider": "particle-ai",
      "field": "output",
      "from": 0.6,
      "to": 0.35
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "input",
      "from": 0.0765,
      "to": 0.0675
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:nextbit",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "nextbit",
      "field": "output",
      "from": 0.2295,
      "to": 0.2025
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.097,
      "to": 0.1
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.351,
      "to": 0.36
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "input",
      "from": 0.8,
      "to": 3
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3:makora",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3",
      "provider": "makora",
      "field": "output",
      "from": 16,
      "to": 15
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.182,
      "to": 0.192
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.305,
      "to": 0.322
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "input",
      "from": 0.1,
      "to": 0.05
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "output",
      "from": 0.4,
      "to": 0.12
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.12,
      "to": 0.11
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.9,
      "to": 0.824
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.52235,
      "to": 0.39053
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.5721,
      "to": 1.558
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:coreweave",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "coreweave",
      "field": "input",
      "from": 0.07,
      "to": 0.05
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16:coreweave",
      "source": "huggingface",
      "modelId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
      "provider": "coreweave",
      "field": "output",
      "from": 0.2,
      "to": 0.16
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "input",
      "from": 1.083,
      "to": 0.9975
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K2.6:inceptron",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K2.6",
      "provider": "inceptron",
      "field": "output",
      "from": 4.8,
      "to": 4.2
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "input",
      "from": 0.8,
      "to": 0.78
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Amazon-FMR/Ergo:doubleword",
      "source": "huggingface",
      "modelId": "Amazon-FMR/Ergo",
      "provider": "doubleword",
      "field": "output",
      "from": 2.4,
      "to": 2.34
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "baseten",
      "field": "input",
      "from": 0.39,
      "to": 0.231
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:baseten",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "baseten",
      "field": "output",
      "from": 1.56,
      "to": 0.924
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "input",
      "from": 0.26,
      "to": 0.21
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:doubleword",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "doubleword",
      "field": "output",
      "from": 1.04,
      "to": 0.84
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4.1-Flash-1017:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
      "provider": "relace",
      "field": "output",
      "from": 0.33,
      "to": 0.1
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "input",
      "from": 1.673,
      "to": 1.806
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:morph",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "morph",
      "field": "output",
      "from": 10.952,
      "to": 11.819
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "input",
      "from": 1.45,
      "to": 1.691
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:moonshotai/Kimi-K3.1-Pro:particle-ai",
      "source": "huggingface",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "provider": "particle-ai",
      "field": "output",
      "from": 7.25,
      "to": 8.457
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.45,
      "to": 0.24
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.8-27B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.8-27B",
      "provider": "primeintellect",
      "field": "output",
      "from": 3.2,
      "to": 2.2
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "input",
      "from": 1.4,
      "to": 1.54
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:zai-org/GLM-5.3:mistral",
      "source": "huggingface",
      "modelId": "zai-org/GLM-5.3",
      "provider": "mistral",
      "field": "output",
      "from": 4.4,
      "to": 4.84
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.1,
      "to": 0.091
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-26B-A4B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-26B-A4B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.36,
      "to": 0.328
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.105,
      "to": 0.103
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:openai/gpt-oss-120b:primeintellect",
      "source": "huggingface",
      "modelId": "openai/gpt-oss-120b",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.225,
      "to": 0.22
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.192,
      "to": 0.2
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:google/gemma-4-31B-it:primeintellect",
      "source": "huggingface",
      "modelId": "google/gemma-4-31B-it",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.322,
      "to": 0.335
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "input",
      "from": 0.05,
      "to": 0.12
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:MiniMaxAI/MiniMax-M3.1-Flash:doubleword",
      "source": "huggingface",
      "modelId": "MiniMaxAI/MiniMax-M3.1-Flash",
      "provider": "doubleword",
      "field": "output",
      "from": 0.12,
      "to": 0.5
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "input",
      "from": 0.11,
      "to": 0.12
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:Qwen/Qwen3.6-35B-A3B:primeintellect",
      "source": "huggingface",
      "modelId": "Qwen/Qwen3.6-35B-A3B",
      "provider": "primeintellect",
      "field": "output",
      "from": 0.824,
      "to": 0.9
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "input",
      "from": 0.39053,
      "to": 0.89
    },
    {
      "at": "2026-12-12",
      "key": "huggingface:deepseek-ai/DeepSeek-V4-Pro:relace",
      "source": "huggingface",
      "modelId": "deepseek-ai/DeepSeek-V4-Pro",
      "provider": "relace",
      "field": "output",
      "from": 1.558,
      "to": 1.5069
    }
  ]
};
