/**
 * Catalogue intake — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/draft-catalogue-intake.mjs
 *              node scripts/research-catalogue-intake.mjs
 *
 * Rows drafted from registry listings the curated catalogue does not cover. Every value cites
 * the registry it was read from; verified vendor research fills only fields the registry left
 * empty, and every fact carries the exact words it was read from in
 * `catalogueIntakeResearch.ts`. This is a reading, not a decision.
 */
import type { CatalogueIntake } from '../types/catalogue';

export const CATALOGUE_INTAKE: CatalogueIntake = {
  "scope": "Registry listings (OpenRouter, keyless) the curated catalogue does not already cover, drafted into catalogue rows from the fields the registry published. Every value cites the registry; fields it published nothing for are named in `missing` and omitted. Vendor research in `catalogueIntakeResearch.ts` fills only fields the registry left empty, and only when its exact quote was verified against a fetched vendor page. Rate limits and prices are never copied from the vendor’s direct API onto a gateway row. Rows enter only while within 45 days of release, at most 25 per run, and are kept until the curated catalogue covers the model or the registry withdraws it.",
  "generatedAt": "2026-12-12T22:13:16.821Z",
  "windowDays": 45,
  "maxPerRun": 25,
  "considered": 466,
  "rejected": {
    "price-not-published": 9,
    "already-in-catalogue": 49,
    "no-identity": 1,
    "too-old-to-enter": 266
  },
  "deferred": 0,
  "rows": [
    {
      "registryId": "openai/gpt-6.3-astra",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.3-astra",
        "name": "OpenAI: GPT-6.3 Astra",
        "shortName": "GPT-6.3 Astra",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.3 Astra is the flagship model in the GPT-6.3 series from OpenAI, built for the hardest work. It is suited for agentic coding, frontend and physical engineering, and professional work,...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $8.00/1M · Output $40.00/1M, per the registry",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.3-astra",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-11",
        "modality": "text+image+file+audio->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-05-18",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
            "authority": "vendor",
            "title": "GPT-6.3 Astra Model | OpenAI API",
            "readAt": "2026-12-11"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-6.3-astra"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-nano-banana-3",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-nano-banana-3",
        "name": "Google: Nano Banana 3",
        "shortName": "Nano Banana 3",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Nano Banana 3 (Gemini Nano Banana 3) is Google's image generation and editing model, succeeding Nano Banana 2.1. It accepts text and image inputs and returns images with optional text....",
        "contextWindow": 131072,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $7.50/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 7.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-nano-banana-3",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-08",
        "modality": "text+image->text+image",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-3"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "meta/muse-ember-1.1:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-meta__muse-ember-1.1",
        "name": "Meta: Muse Ember 1.1 (free)",
        "shortName": "Muse Ember 1.1 (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Muse Ember 1.1 is a lightweight execution model from Meta and the successor to [Muse Ember](/meta/muse-ember). It is suited for high-volume coding and agent work, such as coding subtasks, document...",
        "contextWindow": 1048576,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "meta/muse-ember-1.1:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-12-08",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 524288,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://dev.meta.ai/models/muse-ember"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "qwen/qwen4-35b-a3b",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-qwen__qwen4-35b-a3b",
        "name": "Qwen: Qwen4 35B A3B",
        "shortName": "Qwen4 35B A3B",
        "providerId": "qwen",
        "gatewayId": "openrouter",
        "providerName": "Alibaba Qwen",
        "providerBadgeColor": "#6366F1",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Qwen4-35B-A3B is an open-weight multimodal model from Alibaba's Qwen team, built on the same architecture as Qwen4 Max. It is suited for coding, tool-driven agents, and long-running knowledge work, and...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.02/1M · Output $0.14/1M, per the registry",
          "inputPerMillion": 0.024,
          "outputPerMillion": 0.144,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "qwen/qwen4-35b-a3b",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Alibaba Qwen",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-04",
        "modality": "text+image+video->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "Qwen/Qwen4-35B-A3B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/Qwen/Qwen4-35B-A3B"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "minimax/minimax-m4",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-minimax__minimax-m4",
        "name": "MiniMax: MiniMax M4",
        "shortName": "MiniMax M4",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "MiniMax M4 is a flagship open-weight multimodal reasoning model from MiniMax, with 66B active / 2.74T total parameters. It is suited for demanding agentic workloads, including complex software engineering, long-horizon...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.80/1M · Output $3.10/1M, per the registry",
          "inputPerMillion": 0.8,
          "outputPerMillion": 3.1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "minimax/minimax-m4",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-03",
        "modality": "text+image+video->text",
        "maxOutputTokens": 524288,
        "huggingFaceId": "",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://platform.minimax.cn/docs/guides/text-generation"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "~recursive/flint-latest:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or--recursive__flint-latest",
        "name": "Recursive: Flint Latest (free)",
        "shortName": "Flint Latest (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "This model always redirects to the latest model in the Flint family.",
        "contextWindow": 262144,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "~recursive/flint-latest:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-12-02",
        "modality": "text->text",
        "maxOutputTokens": 235929,
        "knowledgeCutoff": "2026-06-01",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "recursive/flint-v1.1:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-recursive__flint-v1.1",
        "name": "Recursive: Flint 1.1 (free)",
        "shortName": "Flint 1.1 (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Flint 1.1 is an open-weight mixture-of-experts model from Recursive, with about 2.5B active parameters out of 39.8B total, built for coding agents. It improves agentic coding, multi-turn tool use, and...",
        "contextWindow": 262144,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "recursive/flint-v1.1:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-12-02",
        "modality": "text->text",
        "maxOutputTokens": 235929,
        "knowledgeCutoff": "2026-06-01",
        "huggingFaceId": "RecursiveSI/flint-v1.1",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "z-ai/glm-5.4",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-z-ai__glm-5.4",
        "name": "Z.ai: GLM 5.4",
        "shortName": "GLM 5.4",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GLM-5.4 is Z.ai's first flagship model with native vision capabilities, featuring Z.ai's first Loop Transformer architecture with enhanced reasoning and generalized coding capabilities.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.40/1M · Output $4.40/1M, per the registry",
          "inputPerMillion": 1.4,
          "outputPerMillion": 4.4,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "z-ai/glm-5.4",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-02",
        "modality": "text+image+video->text",
        "maxOutputTokens": 943718,
        "huggingFaceId": "zai-org/GLM-5.4",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://docs.z.ai/guides/llm/glm-5.4"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "amazon/ergo-1.0",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-amazon__ergo-1.0",
        "name": "Amazon Ergo",
        "shortName": "Amazon Ergo",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Amazon Ergo is an open-weight agentic reasoning model built for enterprise agent and software development work. It is a mixture-of-experts transformer with 1.1T total and 55B active parameters. The weights...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.00/1M · Output $3.00/1M, per the registry",
          "inputPerMillion": 1,
          "outputPerMillion": 3,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "amazon/ergo-1.0",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-12-01",
        "modality": "text->text",
        "maxOutputTokens": 131072,
        "huggingFaceId": "Amazon-FMR/Ergo",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "scaledown/toolcall:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-scaledown__toolcall",
        "name": "ScaleDown: Toolcall (free)",
        "shortName": "Toolcall (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "chat",
        "categoryLabel": "General Chat",
        "description": "Toolcall is a Constrained Decoding Model (CDM) from ScaleDown. ScaleDown Toolcall is constrained to the tools you supply, so it never generates text or content: it only returns the tool...",
        "contextWindow": 1000000,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "scaledown/toolcall:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-12-01",
        "modality": "text->text",
        "maxOutputTokens": 900000,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "~google/gemini-carbon-latest",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or--google__gemini-carbon-latest",
        "name": "Google: Gemini Carbon Latest",
        "shortName": "Gemini Carbon Latest",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "This model always redirects to the latest model in the Gemini Carbon family.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $4.00/1M · Output $20.00/1M, per the registry",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "~google/gemini-carbon-latest",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-30",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "~google/gemini-hydrogen-latest",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or--google__gemini-hydrogen-latest",
        "name": "Google: Gemini Hydrogen Latest",
        "shortName": "Gemini Hydrogen Latest",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "This model always redirects to the latest model in the Gemini Hydrogen family.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $7.50/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 7.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "~google/gemini-hydrogen-latest",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-30",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "~google/gemini-neon-latest",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or--google__gemini-neon-latest",
        "name": "Google: Gemini Neon Latest",
        "shortName": "Gemini Neon Latest",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "This model always redirects to the latest model in the Gemini Neon family.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $3.00/1M · Output $15.00/1M, per the registry",
          "inputPerMillion": 3,
          "outputPerMillion": 15,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "~google/gemini-neon-latest",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-30",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "~moonshotai/kimi-pro-latest",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or--moonshotai__kimi-pro-latest",
        "name": "MoonshotAI: Kimi Pro Latest",
        "shortName": "Kimi Pro Latest",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "This model always redirects to the latest model in the Kimi Pro family.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.24/1M · Output $8.15/1M, per the registry",
          "inputPerMillion": 0.2403,
          "outputPerMillion": 8.1523,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "~moonshotai/kimi-pro-latest",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-30",
        "modality": "text+image+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "stepfun/step-5",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-stepfun__step-5",
        "name": "StepFun: Step 5",
        "shortName": "Step 5",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Step 5 is StepFun’s latest flagship model for agentic work, built on a sparse Mixture-of-Experts (MoE) architecture with 27B active and 600B total parameters. Compared with Step 5 Preview, it...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.00/1M · Output $2.70/1M, per the registry",
          "inputPerMillion": 1,
          "outputPerMillion": 2.7,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "stepfun/step-5",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-30",
        "modality": "text+image+video->text",
        "maxOutputTokens": 64000,
        "huggingFaceId": "stepfun-ai/Step-5",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://huggingface.co/stepfun-ai/Step-5-Preview",
            "authority": "vendor",
            "title": "stepfun-ai/Step-5-Preview · Hugging Face",
            "readAt": "2026-11-15"
          }
        },
        "parameterSize": "600B total parameters · 27B active parameters",
        "officialDocUrl": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "inclusionai/lingsante-3.1-air-vl",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-inclusionai__lingsante-3.1-air-vl",
        "name": "inclusionAI: LingSante 3.1 Air VL",
        "shortName": "LingSante 3.1 Air VL",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "LingSante 3.1 Air VL is inclusionAI's medical vision-language model, a 124B total / 5.5B active MoE. It takes text and up to 16 images (scans, skin and meal photos, lab...",
        "contextWindow": 131072,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.12/1M · Output $0.36/1M, per the registry",
          "inputPerMillion": 0.12,
          "outputPerMillion": 0.36,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "inclusionai/lingsante-3.1-air-vl",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-26",
        "modality": "text+image->text",
        "maxOutputTokens": 32768,
        "huggingFaceId": "inclusionAI/LingSante-3.1-air-VL",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/inclusionAI/LingSante-3.1-air-VL"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "inclusionai/ling-3.2-air",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-inclusionai__ling-3.2-air",
        "name": "inclusionAI: Ling 3.2 Air",
        "shortName": "Ling 3.2 Air",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Ling-3.2-air is an open-weight, native multimodal model from inclusionAI designed to combine computational efficiency with strong reasoning, workflow automation, and professional document understanding. It employs a hybrid-linear Mixture-of-Experts (MoE) architecture...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.50/1M · Output $1.00/1M, per the registry",
          "inputPerMillion": 0.5,
          "outputPerMillion": 1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "inclusionai/ling-3.2-air",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-25",
        "modality": "text+image->text",
        "maxOutputTokens": 32768,
        "huggingFaceId": "inclusionAI/Ling-3.2-air",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://developer.ant-ling.com/en/docs/models/ling",
            "authority": "vendor",
            "title": "Ling",
            "readAt": "2026-12-11"
          }
        },
        "officialDocUrl": "https://huggingface.co/inclusionAI/Ling-3.2-air",
        "parameterSize": "124B total (5.5B activated)"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "upstage/solar-mini-4-5",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-upstage__solar-mini-4-5",
        "name": "Upstage: Solar Mini 4.5",
        "shortName": "Solar Mini 4.5",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Solar Mini 4.5 is Upstage's compact language model, built on a proprietary mixture-of-experts architecture with 34B total and 3B active parameters and a 524K context window. It is a step...",
        "contextWindow": 524288,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.01/1M · Output $0.04/1M, per the registry",
          "inputPerMillion": 0.01,
          "outputPerMillion": 0.04,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "upstage/solar-mini-4-5",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-24",
        "modality": "text->text",
        "maxOutputTokens": 131072,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "upstage/solar-pro-4-contributor",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-upstage__solar-pro-4-contributor",
        "name": "Upstage: Solar Pro 4 Contributor",
        "shortName": "Solar Pro 4 Contributor",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Solar Pro 4 Contributor is the same Solar Pro 4 model from Upstage, offered at a lower rate in exchange for allowing Upstage to use interaction data to improve its...",
        "contextWindow": 524288,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.09/1M · Output $0.36/1M, per the registry",
          "inputPerMillion": 0.09,
          "outputPerMillion": 0.36,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "upstage/solar-pro-4-contributor",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-24",
        "modality": "text->text",
        "maxOutputTokens": 131072,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "xiaomi/mimo-v2.6-flash-mopd",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-xiaomi__mimo-v2.6-flash-mopd",
        "name": "Xiaomi: MiMo-V2.6-Flash-MOPD",
        "shortName": "MiMo-V2.6-Flash-MOPD",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "MiMo-V2.6-Flash-MOPD is an updated checkpoint of Xiaomi's MiMo-V2.6-Flash, a Mixture-of-Experts model with 309B total and 15B active parameters, a 1M-token context window, and native multimodal input. It adds a multi-teacher...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.50/1M · Output $1.00/1M, per the registry",
          "inputPerMillion": 0.5,
          "outputPerMillion": 1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "xiaomi/mimo-v2.6-flash-mopd",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-23",
        "modality": "text+image+audio+video->text",
        "maxOutputTokens": 32768,
        "huggingFaceId": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "radixark/daisyrose-27b",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-radixark__daisyrose-27b",
        "name": "RadixArk: DaisyRose 27B",
        "shortName": "DaisyRose 27B",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "DaisyRose 27B is an open-weight multimodal reasoning model from RadixArk, trained from [Qwen3.8 27B](https://openrouter.ai/qwen/qwen3.8-27b) using reinforcement learning only on long-horizon agent tasks, with no supervised fine-tuning or distillation. It is...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.15/1M · Output $1.88/1M, per the registry",
          "inputPerMillion": 0.15,
          "outputPerMillion": 1.875,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "radixark/daisyrose-27b",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-21",
        "modality": "text+image->text",
        "maxOutputTokens": 235929,
        "huggingFaceId": "RadixArk/DaisyRose-27B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "thinkingmachines/inkling-2-mini",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-thinkingmachines__inkling-2-mini",
        "name": "Thinking Machines: Inkling 2 Mini",
        "shortName": "Inkling 2 Mini",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Inkling 2 Mini is an open-weight multimodal looped transformer from Thinking Machines Lab, with 3.4B active parameters out of 26.4B total (MoE). Its middle layers run three times with shared...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.06/1M · Output $0.24/1M, per the registry",
          "inputPerMillion": 0.06,
          "outputPerMillion": 0.24,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "thinkingmachines/inkling-2-mini",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-21",
        "modality": "text+image->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "thinkingmachines/Inkling-2-Mini",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "mistralai/pixtral-large-2502",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-mistralai__pixtral-large-2502",
        "name": "Mistral: Pixtral Large 2502",
        "shortName": "Pixtral Large 2502",
        "providerId": "mistral",
        "gatewayId": "openrouter",
        "providerName": "Mistral AI",
        "providerBadgeColor": "#EF4444",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Pixtral Large 2502 is the February 2025 version of Mistral AI's large multimodal model, following [Pixtral Large 2411](https://openrouter.ai/mistralai/pixtral-large-2411). It accepts text and image input, including documents, charts, and natural images,...",
        "contextWindow": 128000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $2.00/1M · Output $6.00/1M, per the registry",
          "inputPerMillion": 2,
          "outputPerMillion": 6,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "mistralai/pixtral-large-2502",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Mistral AI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-20",
        "modality": "text+image->text",
        "maxOutputTokens": 102400,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://docs.mistral.ai/models"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-4-neon",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-4-neon",
        "name": "Google: Gemini 4 Neon",
        "shortName": "Gemini 4 Neon",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini 4 Neon is a fast, mid-priced model in the Gemini 4 family from Google, built for coding and agentic work. It is suited for repository and terminal coding, web...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $3.00/1M · Output $15.00/1M, per the registry",
          "inputPerMillion": 3,
          "outputPerMillion": 15,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-4-neon",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-18",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-4-neon"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.2-astra",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.2-astra",
        "name": "OpenAI: GPT-6.2 Astra",
        "shortName": "GPT-6.2 Astra",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.2 Astra is the flagship model in the GPT-6.2 series from OpenAI, built for the hardest projects. It is suited for real-world engineering, professional work and scientific research, with stronger...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $8.00/1M · Output $40.00/1M, per the registry",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.2-astra",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-17",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-05-18",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
            "authority": "vendor",
            "title": "GPT-6.2 Astra Model | OpenAI API",
            "readAt": "2026-11-17"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.2-astra-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.2-astra-pro",
        "name": "OpenAI: GPT-6.2 Astra Pro",
        "shortName": "GPT-6.2 Astra Pro",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.2 Astra Pro is the same underlying model as [GPT-6.2 Astra](https://openrouter.ai/openai/gpt-6.2-astra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $8.00/1M · Output $40.00/1M, per the registry",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.2-astra-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-17",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.2-sol",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.2-sol",
        "name": "OpenAI: GPT-6.2 Sol",
        "shortName": "GPT-6.2 Sol",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.2 Sol is an upgrade to GPT-6.1 Sol from OpenAI, positioned below the flagship GPT-6.2 Astra in the GPT-6.2 series. It is an efficient, versatile model for everyday work, suited...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $2.00/1M · Output $10.00/1M, per the registry",
          "inputPerMillion": 2,
          "outputPerMillion": 10,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.2-sol",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-17",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-06-01",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
            "authority": "vendor",
            "title": "GPT-6.2 Sol Model | OpenAI API",
            "readAt": "2026-11-17"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.2-sol-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.2-sol-pro",
        "name": "OpenAI: GPT-6.2 Sol Pro",
        "shortName": "GPT-6.2 Sol Pro",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.2 Sol Pro is the same underlying model as [GPT-6.2 Sol](https://openrouter.ai/openai/gpt-6.2-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $2.00/1M · Output $10.00/1M, per the registry",
          "inputPerMillion": 2,
          "outputPerMillion": 10,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.2-sol-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-17",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "qwen/qwen4-max",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-qwen__qwen4-max",
        "name": "Qwen: Qwen4 Max",
        "shortName": "Qwen4 Max",
        "providerId": "qwen",
        "gatewayId": "openrouter",
        "providerName": "Alibaba Qwen",
        "providerBadgeColor": "#6366F1",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Qwen4 Max is the flagship model in Alibaba's Qwen4 series. It accepts text, image, and video input and returns text, with a 1M-token context window and reasoning enabled by default....",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.43/1M · Output $4.28/1M, per the registry",
          "inputPerMillion": 1.425,
          "outputPerMillion": 4.275,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "qwen/qwen4-max",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Alibaba Qwen",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-16",
        "modality": "text+image+video->text",
        "maxOutputTokens": 131072,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://www.alibabacloud.com/help/en/model-studio/models"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "tencent/hy4-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-tencent__hy4-flash",
        "name": "Tencent: Hy4 flash",
        "shortName": "Hy4 flash",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Hy4 flash is a cost-efficient variant of [Hy4](https://openrouter.ai/tencent/hy4) from Tencent, served with roughly a quarter of the flagship's parameter count for lower latency and cost. It targets code assistance, agent...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.07/1M · Output $0.28/1M, per the registry",
          "inputPerMillion": 0.07,
          "outputPerMillion": 0.281,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "tencent/hy4-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-16",
        "modality": "text+image->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "tencent/Hy4-flash",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://huggingface.co/tencent/Hy4-flash",
            "authority": "vendor",
            "title": "tencent/Hy4-flash · Hugging Face",
            "readAt": "2026-11-19"
          }
        },
        "parameterSize": "220B total (12B active)",
        "officialDocUrl": "https://huggingface.co/tencent/Hy4-flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "inclusionai/ling-3.2-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-inclusionai__ling-3.2-flash",
        "name": "inclusionAI: Ling 3.2 Flash",
        "shortName": "Ling 3.2 Flash",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Ling 3.2 Flash is a hybrid reasoning model from inclusionAI that accepts text and image input, with a 1M-token context window and up to 200 images per request. Thinking can...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.30/1M · Output $0.90/1M, per the registry",
          "inputPerMillion": 0.3,
          "outputPerMillion": 0.9,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "inclusionai/ling-3.2-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-13",
        "modality": "text+image->text",
        "maxOutputTokens": 235929,
        "huggingFaceId": "inclusionAI/Ling-3.2-flash",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/inclusionAI/Ling-3.2-flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-4-hydrogen",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-4-hydrogen",
        "name": "Google: Gemini 4 Hydrogen",
        "shortName": "Gemini 4 Hydrogen",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini 4 Hydrogen is the high-efficiency workhorse model of the Gemini 4 family from Google, built for high-throughput agentic workflows, coding and multi-model routing at lower cost and latency than...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $7.50/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 7.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-4-hydrogen",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-12",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "baidu/ernie-5.5-flash-preview",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-baidu__ernie-5.5-flash-preview",
        "name": "Baidu: ERNIE-5.5-Flash-Preview",
        "shortName": "ERNIE-5.5-Flash-Preview",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "ERNIE 5.5 Flash Preview is the latest foundation model in the ERNIE family, with comprehensive improvements in coding, agentic capabilities, knowledge work, and deep research. It has 280 billion total...",
        "contextWindow": 1024000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.28/1M · Output $1.13/1M, per the registry",
          "inputPerMillion": 0.28,
          "outputPerMillion": 1.13,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "baidu/ernie-5.5-flash-preview",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-10",
        "modality": "text->text",
        "maxOutputTokens": 921600,
        "huggingFaceId": "baidu/ERNIE-5.5-Flash-Preview",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "baidu/ernie-light-dt-1.0-intl",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-baidu__ernie-light-dt-1.0-intl",
        "name": "Baidu: ERNIE-Light-DT-1.0",
        "shortName": "ERNIE-Light-DT-1.0",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "ERNIE-Light-DT-1.0 is based on open-source GLM models and includes research findings from Baidu Search's Lightning large model. It features Baidu Sparse Attention (BSA), a unique sparse attention mechanism developed by...",
        "contextWindow": 1024000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.13/1M · Output $3.94/1M, per the registry",
          "inputPerMillion": 1.13,
          "outputPerMillion": 3.94,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "baidu/ernie-light-dt-1.0-intl",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-10",
        "modality": "text->text",
        "maxOutputTokens": 131072,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-4-carbon",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-4-carbon",
        "name": "Google: Gemini 4 Carbon",
        "shortName": "Gemini 4 Carbon",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini 4 Carbon is a frontier Gemini 4 model from Google for coding, agentic and complex reasoning work. It takes text, image, audio, video and file input, supports long decode...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $4.00/1M · Output $20.00/1M, per the registry",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-4-carbon",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-10",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "anthropic/claude-fable-5.2",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-anthropic__claude-fable-5.2",
        "name": "Anthropic: Claude Fable 5.2",
        "shortName": "Claude Fable 5.2",
        "providerId": "anthropic",
        "gatewayId": "openrouter",
        "providerName": "Anthropic",
        "providerBadgeColor": "#D97706",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Claude Fable 5.2 is Anthropic's most capable model for the most demanding technical work, with gains over Fable 5.1 in coding, reasoning, and vision. In prerelease testing it completed otherwise-infeasible...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $8.00/1M · Output $40.00/1M, per the registry",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "anthropic/claude-fable-5.2",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Anthropic",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-09",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-06",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
            "authority": "vendor",
            "title": "Claude Fable 5.2 - Claude Platform Docs",
            "readAt": "2026-11-23"
          }
        },
        "officialDocUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "anthropic/claude-mythos-5.2",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-anthropic__claude-mythos-5.2",
        "name": "Anthropic: Claude Mythos 5.2",
        "shortName": "Claude Mythos 5.2",
        "providerId": "anthropic",
        "gatewayId": "openrouter",
        "providerName": "Anthropic",
        "providerBadgeColor": "#D97706",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Claude Mythos 5.2 is the same model as Claude Fable 5.2, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $8.00/1M · Output $40.00/1M, per the registry",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "anthropic/claude-mythos-5.2",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Anthropic",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-09",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://platform.claude.com/docs/en/models/mythos-5-2/overview",
            "authority": "vendor",
            "title": "Claude Mythos 5.2 - Claude Platform Docs",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://platform.claude.com/docs/en/models/mythos-5-2/overview",
        "knowledgeCutoff": "2026-06"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "meta/muse-ember",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-meta__muse-ember",
        "name": "Meta: Muse Ember",
        "shortName": "Muse Ember",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Muse Ember is the smallest and most efficient model from Meta that’s designed for complex reasoning execution and the work agents repeat all day: tool calls, coding agent subtasks, routing,...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.10/1M · Output $0.50/1M, per the registry",
          "inputPerMillion": 0.1,
          "outputPerMillion": 0.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "meta/muse-ember",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-09",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://dev.meta.ai/models/muse-ember"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "thinkingmachines/inkling-2-small",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-thinkingmachines__inkling-2-small",
        "name": "Thinking Machines: Inkling 2 Small",
        "shortName": "Inkling 2 Small",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Inkling 2 Small is an open-weight multimodal mixture-of-experts reasoning model from Thinking Machines Lab, with 17B active parameters out of 594B total. It is the first model in the second...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.30/1M · Output $1.00/1M, per the registry",
          "inputPerMillion": 0.3,
          "outputPerMillion": 1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "thinkingmachines/inkling-2-small",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-09",
        "modality": "text+image->text",
        "maxOutputTokens": 943718,
        "huggingFaceId": "thinkingmachines/Inkling-2-Small",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://thinkingmachines.ai/news/inkling-2-small/",
            "authority": "vendor",
            "title": "Introducing Inkling 2 Small - Thinking Machines Lab",
            "readAt": "2026-11-23"
          }
        },
        "parameterSize": "594B total (17B active)",
        "officialDocUrl": "https://thinkingmachines.ai/news/inkling-2-small/"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "liquid/lfm-3-1.7b:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-liquid__lfm-3-1.7b",
        "name": "LiquidAI: LFM3-1.7B (free)",
        "shortName": "LFM3-1.7B (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "A compact 1.7B-parameter text model with a 256K-token context, post-trained for agents, tool calling, and structured outputs. It reasons before it answers. Prompts and outputs may be retained and used...",
        "contextWindow": 262144,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "liquid/lfm-3-1.7b:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-11-06",
        "modality": "text->text",
        "maxOutputTokens": 8192,
        "huggingFaceId": "LiquidAI/LFM3-1.7B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://docs.liquid.ai/lfm/models/lfm3-1.7b",
            "authority": "vendor",
            "title": "LFM3-1.7B - Liquid AI Docs",
            "readAt": "2026-11-23"
          }
        },
        "parameterSize": "1.73B",
        "officialDocUrl": "https://docs.liquid.ai/lfm/models/lfm3-1.7b"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-omni-1.2-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-omni-1.2-flash",
        "name": "Google: Gemini Omni 1.2 Flash",
        "shortName": "Gemini Omni 1.2 Flash",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini Omni 1.2 Flash is Google's native multimodal video generation and editing model, the successor to Gemini Omni 1.1 Flash. It generates clips up to 15 seconds long with native...",
        "contextWindow": 131072,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $9.00/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 9,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-omni-1.2-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-05",
        "modality": "text+image+video->text+video",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "kt/midm-k-3.0-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-kt__midm-k-3.0-pro",
        "name": "KT: Mi:dm K 3.0 Pro",
        "shortName": "Mi:dm K 3.0 Pro",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Mi:dm K 3.0 Pro is a Mixture-of-Experts reasoning model from KT, with 120B total and 12B active parameters. It uses a hybrid architecture that mixes Mamba, MoE and attention layers.",
        "contextWindow": 261795,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.20/1M · Output $0.80/1M, per the registry",
          "inputPerMillion": 0.2,
          "outputPerMillion": 0.8,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "kt/midm-k-3.0-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-05",
        "modality": "text->text",
        "maxOutputTokens": 235615,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
            "authority": "vendor",
            "title": "Mi:dm K 3.0 Pro | KT 토큰팩토리",
            "readAt": "2026-11-23"
          }
        },
        "parameterSize": "120B (활성 12B)",
        "officialDocUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-omni-1.1-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-omni-1.1-flash",
        "name": "Google: Gemini Omni 1.1 Flash",
        "shortName": "Gemini Omni 1.1 Flash",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini Omni 1.1 Flash is Google's native multimodal video generation and editing model, the generally available successor to Gemini Omni Flash Preview. It is suited for text-to-video, image-to-video, first and...",
        "contextWindow": 131072,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $9.00/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 9,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-omni-1.1-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-04",
        "modality": "text+image+video->text+video",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "ricursiveai/ripple-65b-preview",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-ricursiveai__ripple-65b-preview",
        "name": "Ricursive: Ripple 65B Preview",
        "shortName": "Ripple 65B Preview",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Ripple-65B-Preview by ricursiveAI, a 65B model with native tool calling, served in BF16.",
        "contextWindow": 131072,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.20/1M · Output $0.60/1M, per the registry",
          "inputPerMillion": 0.2,
          "outputPerMillion": 0.6,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "ricursiveai/ripple-65b-preview",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-04",
        "modality": "text->text",
        "maxOutputTokens": 117964,
        "huggingFaceId": "ricursiveAI/Ripple-65B-Preview",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
            "authority": "vendor",
            "title": "ricursiveAI/Ripple-65B-Preview · Hugging Face",
            "readAt": "2026-11-19"
          }
        },
        "parameterSize": "65B",
        "officialDocUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "tencent/hy4",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-tencent__hy4",
        "name": "Tencent: Hy4",
        "shortName": "Hy4",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "The official release of Hy4 delivers comprehensive and substantial improvements over Hy4 Preview, with particularly strong gains in agentic capabilities and performance across a wide range of long-horizon, real-world productivity...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.42/1M · Output $1.25/1M, per the registry",
          "inputPerMillion": 0.417,
          "outputPerMillion": 1.2505,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "tencent/hy4",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-04",
        "modality": "text+image->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "tencent/Hy4",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "motif-technologies/motif-3",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-motif-technologies__motif-3",
        "name": "Motif Technologies: Motif 3",
        "shortName": "Motif 3",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Motif 3 is a Mixture-of-Experts language model from Motif Technologies, with 314B total and 13.2B active parameters. It is a general-purpose multilingual model for English and Korean, particularly strong at...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.30/1M · Output $1.20/1M, per the registry",
          "inputPerMillion": 0.3,
          "outputPerMillion": 1.2,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "motif-technologies/motif-3",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-02",
        "modality": "text->text",
        "maxOutputTokens": 235929,
        "huggingFaceId": "Motif-Technologies/Motif-3",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/Motif-Technologies/Motif-3"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "z-ai/glm-5.3-flashx-legal",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-z-ai__glm-5.3-flashx-legal",
        "name": "Z.ai: GLM 5.3 FlashX Legal",
        "shortName": "GLM 5.3 FlashX Legal",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GLM-5.3-FlashX-Legal (GLM-Legal) is Z.ai's legal-domain variant of GLM-5.3-FlashX, a native multimodal model that accepts text, image, and video input and produces text. It adds legal-domain mid-training and post-training with reinforcement...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.37/1M · Output $1.25/1M, per the registry",
          "inputPerMillion": 0.37,
          "outputPerMillion": 1.25,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "z-ai/glm-5.3-flashx-legal",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-11-02",
        "modality": "text+image+video->text",
        "maxOutputTokens": 131072,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "anthropic/claude-mythos-5",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-anthropic__claude-mythos-5",
        "name": "Anthropic: Claude Mythos 5",
        "shortName": "Claude Mythos 5",
        "providerId": "anthropic",
        "gatewayId": "openrouter",
        "providerName": "Anthropic",
        "providerBadgeColor": "#D97706",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Claude Mythos 5 is the same model as Claude Fable 5, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $10.00/1M · Output $50.00/1M, per the registry",
          "inputPerMillion": 10,
          "outputPerMillion": 50,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "anthropic/claude-mythos-5",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Anthropic",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-29",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-01-01",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://platform.claude.com/docs/en/models/mythos-5/overview"
      },
      "registryMissing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "anthropic/claude-mythos-5.1",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-anthropic__claude-mythos-5.1",
        "name": "Anthropic: Claude Mythos 5.1",
        "shortName": "Claude Mythos 5.1",
        "providerId": "anthropic",
        "gatewayId": "openrouter",
        "providerName": "Anthropic",
        "providerBadgeColor": "#D97706",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Claude Mythos 5.1 is the same model as Claude Fable 5.1, offered by Anthropic to organizations verified through its verification programs (such as the Cyber Verification Program) for defensive cybersecurity...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $10.00/1M · Output $50.00/1M, per the registry",
          "inputPerMillion": 10,
          "outputPerMillion": 50,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "anthropic/claude-mythos-5.1",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Anthropic",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-29",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-06-01",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://platform.claude.com/docs/en/models/mythos-5-1/overview"
      },
      "registryMissing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-5.6-cyber",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-5.6-cyber",
        "name": "OpenAI: GPT-5.6 Cyber",
        "shortName": "GPT-5.6 Cyber",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-5.6 Cyber is OpenAI's purpose-trained cybersecurity model for approved defenders conducting authorized vulnerability research, exploit validation, and security testing. It accepts text and image input, produces text, supports reasoning, and...",
        "contextWindow": 400000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $12.50/1M · Output $75.00/1M, per the registry",
          "inputPerMillion": 12.5,
          "outputPerMillion": 75,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-5.6-cyber",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-29",
        "modality": "text+image->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-02-16",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-5.6-cyber"
      },
      "registryMissing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "particle-ai/particle-1",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-particle-ai__particle-1",
        "name": "Particle AI: Particle-1",
        "shortName": "Particle-1",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Particle-1 is a token-efficient agentic coding model from Particle AI, post-trained on DeepSeek V4.1 Flash. It is suited for software engineering work such as terminal workflows, codebase changes, and data...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.07/1M · Output $0.50/1M, per the registry",
          "inputPerMillion": 0.07,
          "outputPerMillion": 0.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "particle-ai/particle-1",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-28",
        "modality": "text+image->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://docs.particle.ai/models"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.1-terra",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.1-terra",
        "name": "OpenAI: GPT-6.1 Terra",
        "shortName": "GPT-6.1 Terra",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.1 Terra is the mid-tier model in OpenAI's GPT-6.1 series, priced below GPT-6.1 Sol. It is suited for everyday agentic, coding, and writing work, is particularly strong at understanding screenshots...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.00/1M · Output $5.00/1M, per the registry",
          "inputPerMillion": 1,
          "outputPerMillion": 5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.1-terra",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-26",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-06-01",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
            "authority": "vendor",
            "title": "GPT-6.1 Terra Model | OpenAI API",
            "readAt": "2026-11-15"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.1-terra-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.1-terra-pro",
        "name": "OpenAI: GPT-6.1 Terra Pro",
        "shortName": "GPT-6.1 Terra Pro",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.1 Terra Pro is the same underlying model as [GPT-6.1 Terra](https://openrouter.ai/openai/gpt-6.1-terra), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.00/1M · Output $5.00/1M, per the registry",
          "inputPerMillion": 1,
          "outputPerMillion": 5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.1-terra-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-26",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "moonshotai/kimi-k3.1-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-moonshotai__kimi-k3.1-pro",
        "name": "MoonshotAI: Kimi K3.1 Pro",
        "shortName": "Kimi K3.1 Pro",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Kimi K3.1 Pro is Moonshot AI's flagship open-weight multimodal reasoning model and a post-trained successor to Kimi K3, with a 1M-token context window. It is built for long-horizon coding, 3D...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.25/1M · Output $8.10/1M, per the registry",
          "inputPerMillion": 0.253,
          "outputPerMillion": 8.1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "moonshotai/kimi-k3.1-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-23",
        "modality": "text+image+video->text",
        "maxOutputTokens": 693000,
        "huggingFaceId": "moonshotai/Kimi-K3.1-Pro",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "minimax/minimax-m3.1-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-minimax__minimax-m3.1-flash",
        "name": "MiniMax: MiniMax M3.1 Flash",
        "shortName": "MiniMax M3.1 Flash",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "MiniMax-M3.1-Flash is a multimodal model from MiniMax. Compared with M3, it delivers significant improvements across multiple benchmarks, particularly in complex agentic tasks, coding, and cybersecurity. It is built for complex,...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.07/1M · Output $0.30/1M, per the registry",
          "inputPerMillion": 0.075,
          "outputPerMillion": 0.3,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "minimax/minimax-m3.1-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-19",
        "modality": "text+image+video->text",
        "maxOutputTokens": 524288,
        "huggingFaceId": "MiniMaxAI/MiniMax-M3.1-Flash",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "deepseek/deepseek-v4.1-flash-1017",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-deepseek__deepseek-v4.1-flash-1017",
        "name": "DeepSeek: DeepSeek V4.1 Flash 1017",
        "shortName": "DeepSeek V4.1 Flash 1017",
        "providerId": "deepseek",
        "gatewayId": "openrouter",
        "providerName": "DeepSeek",
        "providerBadgeColor": "#06B6D4",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "DeepSeek V4.1 Flash 1017 is the October 17, 2026 snapshot of DeepSeek V4.1 Flash, served by DeepSeek under the `deepseek-flash` API model name. V4.1 Flash is a sparse mixture-of-experts model...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.15/1M · Output $0.60/1M, per the registry",
          "inputPerMillion": 0.15,
          "outputPerMillion": 0.6,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "deepseek/deepseek-v4.1-flash-1017",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "DeepSeek",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-17",
        "modality": "text+image->text",
        "maxOutputTokens": 393216,
        "huggingFaceId": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://api-docs.deepseek.com/"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "elorian/glimpse",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-elorian__glimpse",
        "name": "Elorian: Glimpse",
        "shortName": "Glimpse",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Glimpse is a multimodal visual reasoning model from Elorian, built for visual understanding and complex visual reasoning in the physical world. It reasons directly over images and video rather than...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.60/1M · Output $3.00/1M, per the registry",
          "inputPerMillion": 0.6,
          "outputPerMillion": 3,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "elorian/glimpse",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-17",
        "modality": "text+image+video->text",
        "maxOutputTokens": 256000,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://elorian.ai/blog/introducing-glimpse"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "prism-ml/ternary-bonsai-2-9b",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-prism-ml__ternary-bonsai-2-9b",
        "name": "PrismML: Ternary Bonsai 2 9B",
        "shortName": "Ternary Bonsai 2 9B",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Ternary Bonsai 2 9B is PrismML’s compact, open-weight language model for conversational AI, reasoning, and tool use. Built on Qwen3.5, it uses ternary weights packed into 2 bits for efficient...",
        "contextWindow": 262144,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.08/1M · Output $0.13/1M, per the registry",
          "inputPerMillion": 0.08,
          "outputPerMillion": 0.13,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "prism-ml/ternary-bonsai-2-9b",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-16",
        "modality": "text+image->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "prism-ml/Ternary-Bonsai-2-9B-gguf",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://docs.prismml.com/models/bonsai-2-9b",
            "authority": "vendor",
            "title": "Ternary Bonsai 2 9B - Bonsai",
            "readAt": "2026-11-15"
          }
        },
        "parameterSize": "~8.95B language model (32 blocks, hidden 4096, separate embedding and LM head) + ~0.46B (27 blocks) vision tower",
        "officialDocUrl": "https://docs.prismml.com/models/bonsai-2-9b"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "reflection/beam-1.0-501b-a23b",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-reflection__beam-1.0-501b-a23b",
        "name": "Reflection: Beam 1.0 501B A23B",
        "shortName": "Beam 1.0 501B A23B",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Beam 1.0 is Reflection's open-weight reasoning model for coding and long-horizon agentic workflows. It uses a sparse mixture-of-experts architecture with 501B total and 23B active parameters per token, and a...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.30/1M · Output $1.00/1M, per the registry",
          "inputPerMillion": 0.3,
          "outputPerMillion": 1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "reflection/beam-1.0-501b-a23b",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-16",
        "modality": "text->text",
        "maxOutputTokens": 943718,
        "knowledgeCutoff": "2026-06-30",
        "huggingFaceId": "reflection/Beam-1.0-501B-A23B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — knowledge cutoff",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://reflection.ai/beam-model-card",
            "authority": "vendor",
            "title": "Beam Model Card — Reflection",
            "readAt": "2026-11-19"
          }
        },
        "parameterSize": "501B total (23B active)",
        "officialDocUrl": "https://reflection.ai/beam-model-card"
      },
      "registryMissing": [
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "rateLimits"
      ]
    },
    {
      "registryId": "meta/muse-spark-open",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-meta__muse-spark-open",
        "name": "Meta: Muse Spark Open",
        "shortName": "Muse Spark Open",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Muse Spark Open is a coding-optimized open-weight model. Trained specifically for agentic coding workflows, it delivers higher first-attempt accuracy, reliable tool calling, and deep codebase understanding across the repos developers...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.25/1M · Output $4.25/1M, per the registry",
          "inputPerMillion": 1.25,
          "outputPerMillion": 4.25,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "meta/muse-spark-open",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-15",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "huggingFaceId": "meta-models/Muse-Spark-Open-816B-A42B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://dev.meta.ai/models/muse-spark-open"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "nvidia/nemotron-3.5-super-vl:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-nvidia__nemotron-3.5-super-vl",
        "name": "NVIDIA: Nemotron 3.5 Super VL (free)",
        "shortName": "Nemotron 3.5 Super VL (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "NVIDIA Nemotron 3.5 Super VL is an open multimodal mixture-of-experts model from NVIDIA, with 12B active parameters out of 120B total. It takes text, images, documents, GUI screenshots, and video...",
        "contextWindow": 1000000,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "nvidia/nemotron-3.5-super-vl:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-10-15",
        "modality": "text+image+video->text",
        "maxOutputTokens": 131072,
        "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning/",
            "authority": "vendor",
            "title": "NVIDIA Nemotron 3.5 Super VL Powers Specialized Agents with Multimodal Reasoning | NVIDIA Technical Blog",
            "readAt": "2026-11-14"
          }
        },
        "parameterSize": "120B total (12B active)"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-4-argon",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-4-argon",
        "name": "Google: Gemini 4 Argon",
        "shortName": "Gemini 4 Argon",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemini 4 Argon is Google's flagship reasoning model, built for complex software engineering, deep mathematical and scientific problem solving, and autonomous multi-step agents. Google trained it to keep context across...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $4.00/1M · Output $20.00/1M, per the registry",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-4-argon",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-13",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-4-argon"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "liquid/lfm-2.5-24b-a2b",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-liquid__lfm-2.5-24b-a2b",
        "name": "LiquidAI: LFM2.5-24B-A2B",
        "shortName": "LFM2.5-24B-A2B",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "LFM2.5-24B-A2B is a mixture-of-experts reasoning model from Liquid AI with 24B total and 2.45B active parameters. It always reasons before answering and is built for agents that call tools. Liquid...",
        "contextWindow": 128000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.05/1M · Output $0.70/1M, per the registry",
          "inputPerMillion": 0.05,
          "outputPerMillion": 0.7,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "liquid/lfm-2.5-24b-a2b",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-13",
        "modality": "text->text",
        "maxOutputTokens": 8192,
        "huggingFaceId": "LiquidAI/LFM2.5-24B-A2B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b",
            "authority": "vendor",
            "title": "LFM2.5-24B-A2B - Liquid AI Docs",
            "readAt": "2026-11-15"
          }
        },
        "parameterSize": "24B (2B active)",
        "officialDocUrl": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "scaledown/extract",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-scaledown__extract",
        "name": "ScaleDown: Extract",
        "shortName": "Extract",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Extract is a description-driven entity extraction model from ScaleDown. Instead of a fixed set of entity types, callers describe the fields they want in plain English through `provider.options.scaledown.entities`, and the...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.04/1M · Output $0.00/1M, per the registry",
          "inputPerMillion": 0.04,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "scaledown/extract",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-13",
        "modality": "text+image+file->text",
        "maxOutputTokens": 900000,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://docs.scaledown.ai/api-reference/extract-overview"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "scaledown/summarize",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-scaledown__summarize",
        "name": "ScaleDown: Summarize",
        "shortName": "Summarize",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Summarize is an abstractive summarization model from ScaleDown. It condenses long text and documents into a fluent, faithful rewrite rather than lifting sentences from the source, and is suited for...",
        "contextWindow": 1000000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.04/1M · Output $0.00/1M, per the registry",
          "inputPerMillion": 0.04,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "scaledown/summarize",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-13",
        "modality": "text+image+file->text",
        "maxOutputTokens": 4000,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://docs.scaledown.ai/api-reference/summarize-overview"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "meta/muse-wonder",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-meta__muse-wonder",
        "name": "Meta: Muse Wonder",
        "shortName": "Muse Wonder",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Muse Wonder is a frontier reasoning model from Meta, designed for complex personal and professional agentic tasks. It accepts text, images, video, audio, and PDF documents and returns text, with...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $4.00/1M · Output $20.00/1M, per the registry",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "meta/muse-wonder",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-12",
        "modality": "text+image+file+audio+video->text",
        "maxOutputTokens": 943718,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://dev.meta.ai/models/muse-wonder"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemini-nano-banana-2.1",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemini-nano-banana-2.1",
        "name": "Google: Nano Banana 2.1",
        "shortName": "Nano Banana 2.1",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Nano Banana 2.1 (Gemini Nano Banana 2.1) is Google's image generation and editing model on the Flash tier, succeeding Nano Banana 2 and Nano Banana Pro. It improves product recontextualization,...",
        "contextWindow": 65536,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $1.50/1M · Output $7.50/1M, per the registry",
          "inputPerMillion": 1.5,
          "outputPerMillion": 7.5,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemini-nano-banana-2.1",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-06",
        "modality": "text+image->text+image",
        "maxOutputTokens": 58982,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "mistralai/mistral-large-4-0",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-mistralai__mistral-large-4-0",
        "name": "Mistral: Mistral Large 4",
        "shortName": "Mistral Large 4",
        "providerId": "mistral",
        "gatewayId": "openrouter",
        "providerName": "Mistral AI",
        "providerBadgeColor": "#EF4444",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Mistral Large 4 is a frontier multimodal (text and image input) model from Mistral AI built for reasoning, coding, and agentic workloads. It offers a 1M-token context window with up...",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.70/1M · Output $2.10/1M, per the registry",
          "inputPerMillion": 0.7,
          "outputPerMillion": 2.1,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "mistralai/mistral-large-4-0",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "Mistral AI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-06",
        "modality": "text+image->text",
        "maxOutputTokens": 262144,
        "huggingFaceId": "mistralai/Mistral-Large-4-1T-A52B",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "parameterSize": {
            "url": "https://docs.mistral.ai/models/mistral-large-4-0",
            "authority": "vendor",
            "title": "Mistral Large 4 - Mistral AI | Mistral Docs",
            "readAt": "2026-11-15"
          }
        },
        "parameterSize": "52B active parameters and 1.05T total parameters",
        "officialDocUrl": "https://docs.mistral.ai/models/mistral-large-4-0"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "rateLimits"
      ]
    },
    {
      "registryId": "inclusionai/ling-3.1-flash",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-inclusionai__ling-3.1-flash",
        "name": "inclusionAI: Ling 3.1 Flash",
        "shortName": "Ling 3.1 Flash",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "Ling 3.1 Flash is a hybrid reasoning mixture-of-experts model from inclusionAI, with 25B active parameters out of 560B total.",
        "contextWindow": 1048576,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $0.30/1M · Output $0.90/1M, per the registry",
          "inputPerMillion": 0.3,
          "outputPerMillion": 0.9,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "inclusionai/ling-3.1-flash",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-10-02",
        "modality": "text->text",
        "maxOutputTokens": 262144,
        "huggingFaceId": "inclusionAI/Ling-3.1-flash",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        },
        "officialDocUrl": "https://huggingface.co/inclusionAI/Ling-3.1-flash"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.1-sol",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.1-sol",
        "name": "OpenAI: GPT-6.1 Sol",
        "shortName": "GPT-6.1 Sol",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.1 Sol is an upgrade to GPT-6 Sol from OpenAI, positioned below the flagship GPT-6 Astra in the GPT-6 series. It is suited for agentic coding, computer use, document-heavy professional...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $2.00/1M · Output $10.00/1M, per the registry",
          "inputPerMillion": 2,
          "outputPerMillion": 10,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.1-sol",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-09-29",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "knowledgeCutoff": "2026-04-30",
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          },
          "knowledgeCutoff": {
            "url": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
            "authority": "vendor",
            "title": "GPT-6.1 Sol Model | OpenAI API",
            "readAt": "2026-11-15"
          }
        },
        "officialDocUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "openai/gpt-6.1-sol-pro",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-openai__gpt-6.1-sol-pro",
        "name": "OpenAI: GPT-6.1 Sol Pro",
        "shortName": "GPT-6.1 Sol Pro",
        "providerId": "openai",
        "gatewayId": "openrouter",
        "providerName": "OpenAI",
        "providerBadgeColor": "#10A37F",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "GPT-6.1 Sol Pro is the same underlying model as [GPT-6.1 Sol](https://openrouter.ai/openai/gpt-6.1-sol), served with `reasoning.mode` set to `pro` for higher-quality responses on complex tasks. **Cost note:** pro mode spends far more...",
        "contextWindow": 1050000,
        "freeTierType": "Freemium / Paid",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": false,
          "freeTierDescription": "Input $2.00/1M · Output $10.00/1M, per the registry",
          "inputPerMillion": 2,
          "outputPerMillion": 10,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "openai/gpt-6.1-sol-pro",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Paid",
          "OpenAI",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": true,
        "releaseDate": "2026-09-29",
        "modality": "text+image+file->text",
        "maxOutputTokens": 128000,
        "isModerated": true,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "nvidia/nemotron-3.5-lightning:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-nvidia__nemotron-3.5-lightning",
        "name": "NVIDIA: Nemotron 3.5 Lightning (free)",
        "shortName": "Nemotron 3.5 Lightning (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "NVIDIA Nemotron 3.5 Lightning is an open mixture-of-experts model from NVIDIA, with 3B active parameters out of 30B total. It is suited for high-throughput agentic workloads and specialized tasks that...",
        "contextWindow": 1000000,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "nvidia/nemotron-3.5-lightning:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-08-11",
        "modality": "text->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "nvidia/nemotron-3-ultra-550b-a55b:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-nvidia__nemotron-3-ultra-550b-a55b",
        "name": "NVIDIA: Nemotron 3 Ultra (free)",
        "shortName": "Nemotron 3 Ultra (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "reasoning",
        "categoryLabel": "Chain-of-Thought Reasoning",
        "description": "NVIDIA Nemotron 3 Ultra is an open frontier-reasoning and orchestration model from NVIDIA, with 55B active parameters out of 550B total (MoE). Built on a hybrid Transformer-Mamba mixture-of-experts architecture, it...",
        "contextWindow": 1000000,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "nvidia/nemotron-3-ultra-550b-a55b:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-06-04",
        "modality": "text->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-nvidia__nemotron-3-nano-omni-30b-a3b-reasoning",
        "name": "NVIDIA: Nemotron 3 Nano Omni (free)",
        "shortName": "Nemotron 3 Nano Omni (free)",
        "providerId": "openrouter",
        "gatewayId": "openrouter",
        "providerName": "OpenRouter Gateway",
        "providerBadgeColor": "#8B5CF6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "NVIDIA Nemotron™ 3 Nano Omni is a 30B-A3B open multimodal model designed to function as a perception and context sub-agent in enterprise agent systems. It accepts text, image, video, and...",
        "contextWindow": 256000,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "OpenRouter Gateway",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-04-28",
        "modality": "text+image+audio+video->text",
        "maxOutputTokens": 65536,
        "huggingFaceId": "nvidia/Nemotron-3-Nano-Omni-30B-A3B-Reasoning-BF16",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemma-4-26b-a4b-it:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemma-4-26b-a4b-it",
        "name": "Google: Gemma 4 26B A4B  (free)",
        "shortName": "Gemma 4 26B A4B  (free)",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemma 4 26B A4B IT is an instruction-tuned Mixture-of-Experts (MoE) model from Google DeepMind. Despite 25.2B total parameters, only 3.8B activate per token during inference — delivering near-31B quality at...",
        "contextWindow": 262144,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemma-4-26b-a4b-it:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-04-03",
        "modality": "text+image+video->text",
        "maxOutputTokens": 32768,
        "huggingFaceId": "google/gemma-4-26B-A4B-it",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/gemma-4-31b-it:free",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__gemma-4-31b-it",
        "name": "Google: Gemma 4 31B (free)",
        "shortName": "Gemma 4 31B (free)",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Gemma 4 31B Instruct is Google DeepMind's 30.7B dense multimodal model supporting text and image input with text output. Features a 256K token context window, configurable thinking/reasoning mode, native function...",
        "contextWindow": 262144,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/gemma-4-31b-it:free",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-04-02",
        "modality": "text+image+video->text",
        "maxOutputTokens": 32768,
        "huggingFaceId": "google/gemma-4-31B-it",
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "huggingFaceId": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — Hugging Face id",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/lyria-3-clip-preview",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__lyria-3-clip-preview",
        "name": "Google: Lyria 3 Clip Preview",
        "shortName": "Lyria 3 Clip Preview",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "30 second duration clips are priced at $0.04 per clip. Lyria 3 is Google's family of music generation models, available through the Gemini API. With Lyria 3, you can generate...",
        "contextWindow": 1048576,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/lyria-3-clip-preview",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-03-30",
        "modality": "text+image->text+audio",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    },
    {
      "registryId": "google/lyria-3-pro-preview",
      "seenAt": "2026-12-12",
      "model": {
        "id": "or-google__lyria-3-pro-preview",
        "name": "Google: Lyria 3 Pro Preview",
        "shortName": "Lyria 3 Pro Preview",
        "providerId": "google",
        "gatewayId": "openrouter",
        "providerName": "Google",
        "providerBadgeColor": "#3B82F6",
        "category": "vision",
        "categoryLabel": "Vision & Multimodal",
        "description": "Full-length songs are priced at $0.08 per song. Lyria 3 is Google's family of music generation models, available through the Gemini API. With Lyria 3, you can generate high-quality, 48kHz...",
        "contextWindow": 1048576,
        "freeTierType": "100% Free",
        "status": "operational",
        "statusMessage": "Status not observed yet — awaiting a gateway probe or status feed",
        "lifecycle": "active",
        "metrics": {
          "latencyMs": null,
          "ttftMs": null,
          "tokensPerSec": null,
          "lastChecked": "Registry listing · not probed",
          "rttHistory": [],
          "probed": false,
          "lastHttpCode": null,
          "statusVerified": false
        },
        "pricing": {
          "freeTier": true,
          "freeTierDescription": "No prompt or completion charge in the registry pricing",
          "inputPerMillion": 0,
          "outputPerMillion": 0,
          "priceSource": "gateway",
          "source": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — published price, read 2026-12-12",
            "readAt": "2026-12-12"
          }
        },
        "rateLimits": {},
        "bestFor": [],
        "recommendedFallbacks": [],
        "endpointUrl": "https://openrouter.ai/api/v1/chat/completions",
        "upstreamModelId": "google/lyria-3-pro-preview",
        "apiFormat": "openai",
        "tags": [
          "OpenRouter",
          "Free tier",
          "Google",
          "Discovered"
        ],
        "openCodeCompatible": true,
        "requiresCreditCard": false,
        "releaseDate": "2026-03-30",
        "modality": "text+image->text+audio",
        "maxOutputTokens": 65536,
        "isModerated": false,
        "lastVerified": "2026-12-12",
        "provenance": {
          "contextWindow": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — context window",
            "readAt": "2026-12-12"
          },
          "maxOutputTokens": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — max output tokens",
            "readAt": "2026-12-12"
          },
          "modality": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — modality",
            "readAt": "2026-12-12"
          },
          "releaseDate": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — release date",
            "readAt": "2026-12-12"
          },
          "description": {
            "url": "https://openrouter.ai/api/v1/models",
            "authority": "registry",
            "title": "OpenRouter registry — description",
            "readAt": "2026-12-12"
          }
        }
      },
      "registryMissing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ],
      "missing": [
        "knowledgeCutoff",
        "huggingFaceId",
        "parameterSize",
        "rateLimits"
      ]
    }
  ]
};
