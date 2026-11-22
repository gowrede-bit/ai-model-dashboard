/**
 * Catalogue intake research — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/research-catalogue-intake.mjs
 *
 * Vendor pages read for the intake rows, the exact words each fact was read from, and what
 * remained unknown. A fact is only here after its quote was found as a contiguous substring
 * of a fetched page. Vendor rate limits and prices are the vendor-direct API’s, not the
 * gateway listing’s, and are never copied onto a catalogue row.
 */
import type { CatalogueIntakeResearch } from '../types/catalogue';

export const CATALOGUE_INTAKE_RESEARCH: CatalogueIntakeResearch = {
  "scope": "Vendor pages read for the automatically drafted intake rows. A fact is kept only when its quote is a contiguous substring of a fetched page and the quote states the value. Vendor rate limits and prices are recorded as the vendor-direct API’s, never as the gateway listing’s. A field not present here is UNKNOWN, not zero and not unchanged.",
  "generatedAt": "2026-11-22T22:35:34.527Z",
  "modelBudget": 6,
  "refreshDays": 30,
  "considered": 55,
  "records": [
    {
      "registryId": "radixark/daisyrose-27b",
      "familyKey": "daisyrose27b",
      "modelId": "or-radixark__daisyrose-27b",
      "name": "RadixArk: DaisyRose 27B",
      "researchedAt": "2026-11-21",
      "status": "not-found",
      "sources": [],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [],
      "note": "No fetchable official page was found; nothing is guessed. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "thinkingmachines/inkling-2-mini",
      "familyKey": "inkling2mini",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "name": "Thinking Machines: Inkling 2 Mini",
      "researchedAt": "2026-11-21",
      "status": "researched",
      "sources": [
        {
          "url": "https://thinkingmachines.ai/news/inkling-2-small/",
          "authority": "vendor",
          "title": "Introducing Inkling 2 Small - Thinking Machines Lab",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "b16eafd02b99b4dbe5f95250d80ebf0c167b11694cd0b54e38b6f455c797732a",
          "pageChars": 58463
        },
        {
          "url": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "authority": "vendor",
          "title": "thinkingmachines/Inkling-2-Mini · Hugging Face",
          "readAt": "2026-11-21",
          "kind": "hugging-face",
          "pageHash": "e4cad7a6fec2d670a2839ad3b5d7d7c0ea66e5597b0ad8a5362ed6da4e75cd24",
          "pageChars": 56898
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "quote": "thinkingmachines/Inkling-2-Mini · Hugging Face",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "parameterSize",
          "value": "594B total (17B active)",
          "quote": "Today we are introducing our second model generation with Inkling 2 Small. It is a Mixture-of-Experts model with 594B total parameters, 17B active, and supports image inputs and variable effort.",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small",
          "reason": "parameterSize <- https://thinkingmachines.ai/news/inkling-2-small: generic page quote does not name this model"
        },
        {
          "field": "parameterSize",
          "value": "26.4B, 3.4B active",
          "quote": "Parameters 26.4B, 3.4B active",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "reason": "parameterSize <- https://huggingface.co/thinkingmachines/Inkling-2-Mini: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Inkling 2 Mini supports a context window of up to 1M tokens.",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "reason": "contextWindow <- https://huggingface.co/thinkingmachines/Inkling-2-Mini: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "Inkling 2 Mini is a general-purpose multimodal model that accepts text and image inputs and generates text outputs.",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "reason": "modality <- https://huggingface.co/thinkingmachines/Inkling-2-Mini: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-20",
          "quote": "Date of release: November 20, 2026",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Mini",
          "reason": "releaseDate <- https://huggingface.co/thinkingmachines/Inkling-2-Mini: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "mistralai/pixtral-large-2502",
      "familyKey": "pixtrallarge2502",
      "modelId": "or-mistralai__pixtral-large-2502",
      "name": "Mistral: Pixtral Large 2502",
      "researchedAt": "2026-11-20",
      "status": "researched",
      "sources": [
        {
          "url": "https://mistral.ai/products/studio/",
          "authority": "vendor",
          "title": "Mistral Studio | Your AI production platform.",
          "readAt": "2026-11-20",
          "kind": "docs",
          "pageHash": "a0427585a341d5d9342dcfd0df6c9af35d6958e1a21fae6c98ff8efcdd1e2d06",
          "pageChars": 3250
        },
        {
          "url": "https://docs.mistral.ai/models",
          "authority": "vendor",
          "title": "Models Overview | Mistral Docs",
          "readAt": "2026-11-20",
          "kind": "docs",
          "pageHash": "e8c478e1a61088c58c67c328e1733f8c96ae84707901791d2462e215e0a2f69b",
          "pageChars": 10532
        },
        {
          "url": "https://mistral.ai/products/studio/",
          "authority": "vendor",
          "title": "Mistral Studio | Your AI production platform.",
          "readAt": "2026-11-20",
          "kind": "docs",
          "pageHash": "a0427585a341d5d9342dcfd0df6c9af35d6958e1a21fae6c98ff8efcdd1e2d06",
          "pageChars": 3250
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://docs.mistral.ai/models",
          "quote": "| Pixtral Large ↗ | 24.11 | pixtral-large-2411 | 2/27/2026 5/31/2026",
          "sourceUrl": "https://docs.mistral.ai/models"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://docs.mistral.ai/models/pixtral-large-2502",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/mistralai/pixtral-large-2502",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "releaseDate",
          "value": "2024-11-01",
          "quote": "Pixtral Large ↗ | 24.11 | pixtral-large-2411 | 2/27/2026 5/31/2026",
          "sourceUrl": "https://docs.mistral.ai/models",
          "reason": "releaseDate <- https://docs.mistral.ai/models: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, docs, docs. 2 page(s) could not be read: https://docs.mistral.ai/models/pixtral-large-2502, https://huggingface.co/mistralai/pixtral-large-2502. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 1 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-neon",
      "familyKey": "gemini4neon",
      "modelId": "or-google__gemini-4-neon",
      "name": "Google: Gemini 4 Neon",
      "researchedAt": "2026-11-18",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-neon",
          "authority": "vendor",
          "title": "Gemini 4 Neon - Gemini API | Google AI Studio",
          "readAt": "2026-11-18",
          "kind": "docs",
          "pageHash": "402e52379cb553d89441caf1723b02535a333859465105f8a9b80eb7d2358da2",
          "pageChars": 4581
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-18",
          "kind": "rate-limits",
          "pageHash": "c3cb4d1a89aa44b5295719e96f4eb58e8a2c1cadada32441dd5f65519c5a0069",
          "pageChars": 10800
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-18",
          "kind": "pricing",
          "pageHash": "ae8dadc8d63a8ff963cf3aac3a58fa674c2c8f7d6cbe0fe54890b4d439f231d8",
          "pageChars": 104481
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-4-neon",
          "quote": "Gemini 4 Neon - Gemini API | Google AI Studio",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-neon"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://deepmind.google/models/model-cards/gemini-4-neon",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/google/gemini-4-neon",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context window (unified input and output token limit) 1,048,576",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-neon",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-4-neon: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "1048576",
          "quote": "Max output 65,536 (default synchronous) / up to 1,048,576 (with [long decode](/docs/long-decode))",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-neon",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-4-neon: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio+file->text",
          "quote": "Inputs Text, Image, Video, Audio, and PDF\n\nOutput Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-neon",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-4-neon: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Neon 5,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Neon 500,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Neon 1,000,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $3.00",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $15.00",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.15 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $7.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.075 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $7.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.075 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $5.40",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $27.00",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.27 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 2 page(s) could not be read: https://deepmind.google/models/model-cards/gemini-4-neon, https://huggingface.co/google/gemini-4-neon. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 18 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.2-astra",
      "familyKey": "gpt62astra",
      "modelId": "or-openai__gpt-6.2-astra",
      "name": "OpenAI: GPT-6.2 Astra",
      "researchedAt": "2026-11-17",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "authority": "vendor",
          "title": "GPT-6.2 Astra Model | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "docs",
          "pageHash": "073d5f0570c393585af80e3f243c5126ef714079ca43e249e3845222b6374699",
          "pageChars": 2886
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "rate-limits",
          "pageHash": "f13fb6422c6e08256db478d283eccd9e77fcb70ab59f1892c7d7693fbc901fb0",
          "pageChars": 21614
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "quote": "GPT-6.2 Astra Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-05-18",
          "quote": "May 18, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://openai.com/index/gpt-6.2-astra",
          "error": "HTTP 404"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00",
          "condition": "Standard · Cached input",
          "cacheReadPerMillion": 0.4
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00",
          "condition": "Standard · 30m write",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00",
          "condition": "Standard · 12h write",
          "cacheWritePerMillion": 20
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00",
          "condition": "Standard",
          "inputPerMillion": 8,
          "outputPerMillion": 40
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Batch · Cached input",
          "cacheReadPerMillion": 0.2
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Batch · 30m write",
          "cacheWritePerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Batch · 12h write",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Batch",
          "inputPerMillion": 4,
          "outputPerMillion": 20
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00",
          "condition": "Fast · Cached input",
          "cacheReadPerMillion": 0.8
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00",
          "condition": "Fast · 30m write",
          "cacheWritePerMillion": 20
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00",
          "condition": "Fast · 12h write",
          "cacheWritePerMillion": 40
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00",
          "condition": "Fast",
          "inputPerMillion": 16,
          "outputPerMillion": 80
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00",
          "condition": "Ultrafast · Cached input",
          "cacheReadPerMillion": 1.2
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00",
          "condition": "Ultrafast · 30m write",
          "cacheWritePerMillion": 30
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00",
          "condition": "Ultrafast · 12h write",
          "cacheWritePerMillion": 60
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00",
          "condition": "Ultrafast",
          "inputPerMillion": 24,
          "outputPerMillion": 120
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1050000",
          "quote": "1,050,000 context window",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "contextWindow <- https://developers.openai.com/api/docs/models/gpt-6.2-astra: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "128000",
          "quote": "128,000 max output tokens",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "maxOutputTokens <- https://developers.openai.com/api/docs/models/gpt-6.2-astra: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "It accepts text and images and responds with text.",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "modality <- https://developers.openai.com/api/docs/models/gpt-6.2-astra: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "quote": "Build | Astra, Sol, Terra | 5,000 | 1,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Luna | 5,000 | 2,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Launch | Astra, Sol, Terra | 10,000 | 4,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Luna | 10,000 | 10,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Grow | Astra, Sol, Terra | 15,000 | 40,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Luna | 30,000 | 180,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "reason": "20 price conditions verified; only the first 16 were kept"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 1 page(s) could not be read: https://openai.com/index/gpt-6.2-astra. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 13 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.2-astra-pro",
      "familyKey": "gpt62astrapro",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "name": "OpenAI: GPT-6.2 Astra Pro",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "65db1faf670539eb35562b5f68faa852c6ed161d3f37ae0e290b7a563ea3f01c",
          "pageChars": 29305
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.2-astra-pro",
          "error": "HTTP 404"
        },
        {
          "url": "https://openai.com/index/gpt-6.2-astra-pro",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "quote": "| Build | Astra, Sol, Terra | 5,000 | 1,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Launch | Astra, Sol, Terra | 10,000 | 4,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Grow | Astra, Sol, Terra | 15,000 | 40,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Flex | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. 2 page(s) could not be read: https://developers.openai.com/api/docs/models/gpt-6.2-astra-pro, https://openai.com/index/gpt-6.2-astra-pro. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.2-sol",
      "familyKey": "gpt62sol",
      "modelId": "or-openai__gpt-6.2-sol",
      "name": "OpenAI: GPT-6.2 Sol",
      "researchedAt": "2026-11-17",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "authority": "vendor",
          "title": "GPT-6.2 Sol Model | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "docs",
          "pageHash": "8404a38c012e361a157075c50b0fd08e9da14c94394abeb5d6f506f4004a4677",
          "pageChars": 2872
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "rate-limits",
          "pageHash": "f13fb6422c6e08256db478d283eccd9e77fcb70ab59f1892c7d7693fbc901fb0",
          "pageChars": 21614
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-17",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "quote": "GPT-6.2 Sol Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-01",
          "quote": "Jun 01, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://openai.com/index/gpt-6.2-sol",
          "error": "HTTP 404"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · Cached input",
          "cacheReadPerMillion": 0.1
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · 30m write",
          "cacheWritePerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · 12h write",
          "cacheWritePerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard",
          "inputPerMillion": 2,
          "outputPerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · Cached input",
          "cacheReadPerMillion": 0.05
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · 30m write",
          "cacheWritePerMillion": 1.25
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · 12h write",
          "cacheWritePerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch",
          "inputPerMillion": 1,
          "outputPerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · Cached input",
          "cacheReadPerMillion": 0.2
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · 30m write",
          "cacheWritePerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · 12h write",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast",
          "inputPerMillion": 4,
          "outputPerMillion": 20
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00 | gpt-6.2-sol | $6.00 | $30.00 | $0.30 | $7.50 | $15.00",
          "condition": "Ultrafast · Cached input",
          "cacheReadPerMillion": 0.3
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00 | gpt-6.2-sol | $6.00 | $30.00 | $0.30 | $7.50 | $15.00",
          "condition": "Ultrafast · 30m write",
          "cacheWritePerMillion": 7.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00 | gpt-6.2-sol | $6.00 | $30.00 | $0.30 | $7.50 | $15.00",
          "condition": "Ultrafast · 12h write",
          "cacheWritePerMillion": 15
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00 For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time). | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $24.00 | $120.00 | $1.20 | $30.00 | $60.00 | gpt-6.2-sol | $6.00 | $30.00 | $0.30 | $7.50 | $15.00",
          "condition": "Ultrafast",
          "inputPerMillion": 6,
          "outputPerMillion": 30
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1050000",
          "quote": "1,050,000 context window",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "contextWindow <- https://developers.openai.com/api/docs/models/gpt-6.2-sol: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "128000",
          "quote": "128,000 max output tokens",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "maxOutputTokens <- https://developers.openai.com/api/docs/models/gpt-6.2-sol: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "GPT-6.2 Sol accepts text and image inputs and produces text.",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "modality <- https://developers.openai.com/api/docs/models/gpt-6.2-sol: registry or catalogue already states this field"
        },
        {
          "field": "maxInputTokens",
          "value": "922000",
          "quote": "922,000 max input tokens",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "maxInputTokens <- https://developers.openai.com/api/docs/models/gpt-6.2-sol: not a model-intrinsic field"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "quote": "Build | Astra, Sol, Terra | 5,000 | 1,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Launch | Astra, Sol, Terra | 10,000 | 4,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Grow | Astra, Sol, Terra | 15,000 | 40,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 1 page(s) could not be read: https://openai.com/index/gpt-6.2-sol. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 10 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.2-sol-pro",
      "familyKey": "gpt62solpro",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "name": "OpenAI: GPT-6.2 Sol Pro",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "65db1faf670539eb35562b5f68faa852c6ed161d3f37ae0e290b7a563ea3f01c",
          "pageChars": 29305
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.2-sol-pro",
          "error": "HTTP 404"
        },
        {
          "url": "https://openai.com/index/gpt-6.2-sol-pro",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "quote": "| Tier | Model | RPM | TPM | Build | Astra, Sol, Terra | 5,000 | 1,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Launch | Astra, Sol, Terra | 10,000 | 4,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Grow | Astra, Sol, Terra | 15,000 | 40,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. 2 page(s) could not be read: https://developers.openai.com/api/docs/models/gpt-6.2-sol-pro, https://openai.com/index/gpt-6.2-sol-pro. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 6 candidate(s) rejected."
    },
    {
      "registryId": "qwen/qwen4-max",
      "familyKey": "qwen4max",
      "modelId": "or-qwen__qwen4-max",
      "name": "Qwen: Qwen4 Max",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "authority": "vendor",
          "title": "Rate limiting - Alibaba Cloud Model Studio - Alibaba Cloud Documentation Center",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "cb311062a8c0455c16f3f82fae8d60a9cbb6bae8d3b13de3d5819998b3bb2710",
          "pageChars": 78419
        },
        {
          "url": "https://www.alibabacloud.com/help/en/model-studio/models",
          "authority": "vendor",
          "title": "Supported Models and Capabilities Overview - Model Studio - Alibaba Cloud_Alibaba Cloud Model Studio(Model Studio) - Alibaba Cloud Model Studio - Alibaba Cloud Documentation Center",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "425f3bb4ebbc47a2c0907907fd757823fb6a4bed767ed0b0846c05848b3ba12b",
          "pageChars": 3606
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://www.alibabacloud.com/help/en/model-studio/models",
          "quote": "qwen4-max Complex reasoning and coding",
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/models"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/qwen/qwen4-max",
          "error": "HTTP 401"
        },
        {
          "url": "https://www.alibabacloud.com/help/en/model-studio/getting-started/billing-description",
          "error": "only 27 characters of text"
        },
        {
          "url": "https://qwen.ai",
          "error": "only 10 characters of text"
        }
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "quote": "| Supported models | TPM rate limit tiers | qwen4-max | 5,000,000 | 10,000,000 | 20,000,000",
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "reason": "3 entries share this page but this one has no tier"
        },
        {
          "field": "rateLimits",
          "quote": "| Supported models | TPM rate limit tiers | qwen4-max | 5,000,000 | 10,000,000 | 20,000,000",
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "reason": "3 entries share this page but this one has no tier"
        },
        {
          "field": "rateLimits",
          "quote": "| Supported models | TPM rate limit tiers | qwen4-max | 5,000,000 | 10,000,000 | 20,000,000",
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "reason": "3 entries share this page but this one has no tier"
        }
      ],
      "note": "Read 2 page(s): rate-limits, docs. 3 page(s) could not be read: https://huggingface.co/qwen/qwen4-max, https://www.alibabacloud.com/help/en/model-studio/getting-started/billing-description, https://qwen.ai. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 3 candidate(s) rejected. Earlier verified evidence this refresh did not reproduce is retained.",
      "vendorRateLimits": [
        {
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "quote": "China (Beijing) | Bailian platform monthly consumption: | Tier 1 (current) ≤$8,000 | Tier 2 $8,000~$140,000 | Tier 3 >$140,000 | Supported models | TPM rate limit tiers | qwen4-max | 5,000,000",
          "tpm": 5000000,
          "tier": "Tier 1 (current) ≤$8,000"
        },
        {
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "quote": "China (Beijing) | Bailian platform monthly consumption: | Tier 1 (current) ≤$8,000 | Tier 2 $8,000~$140,000 | Tier 3 >$140,000 | Supported models | TPM rate limit tiers | qwen4-max | 5,000,000 | 10,000,000",
          "tpm": 10000000,
          "tier": "Tier 2 $8,000~$140,000"
        },
        {
          "sourceUrl": "https://www.alibabacloud.com/help/en/model-studio/rate-limit",
          "quote": "China (Beijing) | Bailian platform monthly consumption: | Tier 1 (current) ≤$8,000 | Tier 2 $8,000~$140,000 | Tier 3 >$140,000 | Supported models | TPM rate limit tiers | qwen4-max | 5,000,000 | 10,000,000 | 20,000,000",
          "tpm": 20000000,
          "tier": "Tier 3 >$140,000"
        }
      ]
    },
    {
      "registryId": "tencent/hy4-flash",
      "familyKey": "hy4flash",
      "modelId": "or-tencent__hy4-flash",
      "name": "Tencent: Hy4 flash",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://huggingface.co/tencent/Hy4-flash",
          "authority": "vendor",
          "title": "tencent/Hy4-flash · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "5e44498bf223b080ef8fc5f9d9c10f580c69571c919c7c123efa060228b8d7c2",
          "pageChars": 94036
        },
        {
          "url": "https://cloud.tencent.com/document/product/1729/97731",
          "authority": "vendor",
          "title": "腾讯混元大模型 混元生文计费概述_腾讯云",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "46396512169283e913190ff4dc1a0fc4deea9eb46c4fc4f77c5536b1904bf843",
          "pageChars": 2559
        },
        {
          "url": "https://cloud.tencent.com/document/product/1729",
          "authority": "vendor",
          "title": "腾讯混元大模型简介_腾讯混元大模型购买指南_腾讯混元大模型操作指南-腾讯云",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "b64a2603d66b9eb7001cad9d8fc12d9478ee29874b66a30eb6a3ed38d8f0de80",
          "pageChars": 914
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "220B total (12B active)",
          "quote": "Hy4 flash is our most cost-effective Hy model to date, featuring 220B total parameters (including 64B Engram parameters) with just 12B active parameters per token.",
          "sourceUrl": "https://huggingface.co/tencent/Hy4-flash"
        },
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/tencent/Hy4-flash",
          "quote": "tencent/Hy4-flash · Hugging Face",
          "sourceUrl": "https://huggingface.co/tencent/Hy4-flash"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://cloud.tencent.com/product/tclm",
          "error": "only 58 characters of text"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "It natively accepts text and image inputs, generates text, and supports a context window of up to 1M tokens.",
          "sourceUrl": "https://huggingface.co/tencent/Hy4-flash",
          "reason": "contextWindow <- https://huggingface.co/tencent/Hy4-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "It natively accepts text and image inputs, generates text, and supports a context window of up to 1M tokens.",
          "sourceUrl": "https://huggingface.co/tencent/Hy4-flash",
          "reason": "modality <- https://huggingface.co/tencent/Hy4-flash: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-a13b | 输入：0.5元 输出：2元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-role-latest | 输入：2.4元 输出：9.6元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-translation | 输入：1.2元 输出：3.6元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-translation-lite | 输入：1元 输出：3元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Tencent HY Vision 1.5 Instruct | 输入：3元 输出：9元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-turbos-vision | 输入：3元 输出：9元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-t1-vision | 输入：3元 输出：9元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-turbos-vision-video | 输入：3元 输出：9元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Hunyuan-embedding | 输入：0.7元 输出：0.7元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "腾讯元器 | 输入：100元 输出：100元",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): hugging-face, pricing, docs. 1 page(s) could not be read: https://cloud.tencent.com/product/tclm. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 12 candidate(s) rejected."
    },
    {
      "registryId": "inclusionai/ling-3.2-flash:free",
      "familyKey": "ling32flash",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://developer.ant-ling.com/en/docs/models/ling",
          "authority": "vendor",
          "title": "Ling",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "9135340ac28152c14ce75cf8a3d49b0b7b8c243db4aa0be0643ea8cd277a4cec",
          "pageChars": 18373
        },
        {
          "url": "https://developer.ant-ling.com/en/docs/models/price",
          "authority": "vendor",
          "title": "Pricing",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "64cfb38af200e60bee9f3429720025fad33fe6179a4f820faaadf9bf0473b42f",
          "pageChars": 3518
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "560B total (25B active)",
          "quote": "The latest-generation native multimodal model in the Ling series, Ling-3.2-flash , is now released. With 560B total parameters and 25B activated parameters",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling"
        },
        {
          "field": "officialDocUrl",
          "value": "https://developer.ant-ling.com/en/docs/models/ling",
          "quote": "Ling-3.2-flash : Context window up to 1M , with native multimodal understanding.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/inclusionAI/ling-3.2-flash",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "Ling-3.2-flash : Context window up to 1M , with native multimodal understanding.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "image+text+video->text",
          "quote": "Ling-3.2-flash | Latest-generation native multimodal model supporting image, text, and video input",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "modality <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. 1 page(s) could not be read: https://huggingface.co/inclusionAI/ling-3.2-flash. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-hydrogen",
      "familyKey": "gemini4hydrogen",
      "modelId": "or-google__gemini-4-hydrogen",
      "name": "Google: Gemini 4 Hydrogen",
      "researchedAt": "2026-11-22",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "authority": "vendor",
          "title": "Gemini 4 Hydrogen - Gemini API | Google AI Studio",
          "readAt": "2026-11-22",
          "kind": "docs",
          "pageHash": "abd096831a92b30c2b8f74b3af09be6e0e6377a0a63bac77e693da7bddafaa5f",
          "pageChars": 4757
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-4-hydrogen/",
          "authority": "vendor",
          "title": "Gemini 4 Hydrogen - Model Card — Google DeepMind",
          "readAt": "2026-11-22",
          "kind": "docs",
          "pageHash": "4c943a0ceb33a4fdd82e4aa52ab6687ae61292c6e87dde224d6c9acdf26166aa",
          "pageChars": 12870
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-22",
          "kind": "rate-limits",
          "pageHash": "b8427e2c9685d26bd669e2d376414e82544bef963b8770e3982172b282b6ccd3",
          "pageChars": 11442
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-22",
          "kind": "pricing",
          "pageHash": "f1f460b04e658793ed302fdae611c656022f5138c206ca5dcf7239c75f7e08f2",
          "pageChars": 106348
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "quote": "Gemini 4 Hydrogen - Gemini API | Google AI Studio",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/google/gemini-4-hydrogen",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context window (unified input and output token limit) 1,048,576",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "1048576",
          "quote": "Max output 65,536 (default synchronous) / up to 1,048,576 (with [long decode](/docs/long-decode))",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio+file->text",
          "quote": "Inputs Text, Image, Video, Audio, and PDF\n\nOutput Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Inputs\nText strings (e.g., a question, a prompt, document(s) to be summarized), images, audio, and video files, with a combined input-output token context window of up to 1M.\n\nOutputs\n1M unified context window with up to 64K default synchronous output tokens / up to 1M via background long decode.",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-4-hydrogen",
          "reason": "contextWindow <- https://deepmind.google/models/model-cards/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "1048576",
          "quote": "Outputs\n1M unified context window with up to 64K default synchronous output tokens / up to 1M via background long decode.",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-4-hydrogen",
          "reason": "maxOutputTokens <- https://deepmind.google/models/model-cards/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-12",
          "quote": "Published 12 November 2026 Gemini 4 Hydrogen",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-4-hydrogen",
          "reason": "releaseDate <- https://deepmind.google/models/model-cards/gemini-4-hydrogen: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Hydrogen 3,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Hydrogen 400,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "rateLimits",
          "quote": "Gemini 4 Hydrogen 1,000,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limit quote states no numeric limit"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $7.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.075 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $0.75",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $3.75",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.0375 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $5.40",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $27.00",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Not available $0.27 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Free of charge $2.70",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Free of charge $13.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Context caching price Free of charge $0.135 Implicit caching only (explicit caching is not supported).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 4 page(s): docs, docs, rate-limits, pricing. 1 page(s) could not be read: https://huggingface.co/google/gemini-4-hydrogen. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 21 candidate(s) rejected."
    },
    {
      "registryId": "baidu/ernie-5.5-flash-preview:free",
      "familyKey": "ernie55flash",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "name": "Baidu: ERNIE-5.5-Flash-Preview (free)",
      "researchedAt": "2026-11-22",
      "status": "not-found",
      "sources": [],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/baidu/ernie-5.5-flash-preview",
          "error": "HTTP 401"
        },
        {
          "url": "https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya",
          "error": "fetch failed"
        },
        {
          "url": "https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Fm2vrveyu",
          "error": "fetch failed"
        },
        {
          "url": "https://ernie.baidu.com",
          "error": "fetch failed"
        },
        {
          "url": "https://ernie.baidu.com/release/ernie-5-5-flash-preview/",
          "error": "fetch failed"
        },
        {
          "url": "https://ernie.baidu.com/release/ernie-5-5-flash-base/",
          "error": "fetch failed"
        }
      ],
      "rejected": [],
      "note": "No fetchable official page was found; nothing is guessed. 6 page(s) could not be read: https://huggingface.co/baidu/ernie-5.5-flash-preview, https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya, https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Fm2vrveyu, https://ernie.baidu.com, https://ernie.baidu.com/release/ernie-5-5-flash-preview/, https://ernie.baidu.com/release/ernie-5-5-flash-base/. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "baidu/ernie-light-dt-1.0-intl",
      "familyKey": "ernielightdt10intl",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "name": "Baidu: ERNIE-Light-DT-1.0",
      "researchedAt": "2026-11-22",
      "status": "not-found",
      "sources": [],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/baidu/ernie-light-dt-1.0-intl",
          "error": "HTTP 401"
        },
        {
          "url": "https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya",
          "error": "fetch failed"
        },
        {
          "url": "https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Fm2vrveyu",
          "error": "fetch failed"
        },
        {
          "url": "https://ernie.baidu.com",
          "error": "fetch failed"
        },
        {
          "url": "https://ernie.baidu.com/",
          "error": "The operation was aborted due to timeout"
        }
      ],
      "rejected": [],
      "note": "No fetchable official page was found; nothing is guessed. 5 page(s) could not be read: https://huggingface.co/baidu/ernie-light-dt-1.0-intl, https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya, https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Fm2vrveyu, https://ernie.baidu.com, https://ernie.baidu.com/. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-carbon",
      "familyKey": "gemini4carbon",
      "modelId": "or-google__gemini-4-carbon",
      "name": "Google: Gemini 4 Carbon",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "authority": "vendor",
          "title": "Gemini 4 Carbon - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "ded7f78126da9e9d71faf6d34cdcd49579cdfee39c082600b053a5cda5a77319",
          "pageChars": 4466
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-4-carbon/",
          "authority": "vendor",
          "title": "Gemini 4 Carbon - Model Card — Google DeepMind",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "0687a8d963e846cd900e46cce9c1f86cc5f16c68da7a81b256e1fc2af1381095",
          "pageChars": 10641
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "quote": "Gemini 4 Carbon - Gemini API | Google AI Studio",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/google/gemini-4-carbon",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context window (unified input and output token limit) 1,048,576",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-4-carbon: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "1048576",
          "quote": "Max output 65,536 (default synchronous) / up to 1,048,576 (with [long decode](/docs/long-decode))",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-4-carbon: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio+pdf->text",
          "quote": "Inputs Text, Image, Video, Audio, and PDF\n\nOutput Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-4-carbon: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-10",
          "quote": "Published 10 November 2026 Gemini 4 Carbon",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-4-carbon",
          "reason": "releaseDate <- https://deepmind.google/models/model-cards/gemini-4-carbon: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 1\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n5,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 2\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n500,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 3\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n1,000,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, docs, rate-limits. 1 page(s) could not be read: https://huggingface.co/google/gemini-4-carbon. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "nex-agi/nex-n2.6",
      "familyKey": "nexn26",
      "modelId": "or-nex-agi__nex-n2.6",
      "name": "Nex AGI: Nex-N2.6",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://nex-agi.com/",
          "authority": "vendor",
          "title": "Nex-N2.5 · 所见，即行动",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "6051bdd52fb8233ecc515c0647c6b6c74791280bcdbeae96c1f4a31c87e9a723",
          "pageChars": 5916
        },
        {
          "url": "https://huggingface.co/nex-agi/Nex-N2.6",
          "authority": "vendor",
          "title": "nex-agi/Nex-N2.6 · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "b127b2e9a4189c059ca6a104c611683f957197a823c6965e264146428d50cdaa",
          "pageChars": 54325
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "321B",
          "quote": "Nex-N2.6 is our latest agentic model, built on GLM-5.3-Flash with about 321B parameters for computer use, coding, and long-horizon tool use.",
          "sourceUrl": "https://nex-agi.com"
        },
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/nex-agi/Nex-N2.6",
          "quote": "nex-agi/Nex-N2.6 · Hugging Face",
          "sourceUrl": "https://huggingface.co/nex-agi/Nex-N2.6"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "parameterSize",
          "value": "321B",
          "quote": "Nex-N2.6 是最新升级的 Agent 模型，基于 GLM-5.3-Flash，约 321B 参数，面向 Computer Use、Coding 和长程工具任务。",
          "sourceUrl": "https://nex-agi.com",
          "reason": "parameterSize <- https://nex-agi.com: quote does not state the value"
        },
        {
          "field": "modality",
          "value": "image+text->text",
          "quote": "Image-Text-to-Text",
          "sourceUrl": "https://huggingface.co/nex-agi/Nex-N2.6",
          "reason": "modality <- https://huggingface.co/nex-agi/Nex-N2.6: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "nex-agi/Nex-N2.6",
          "quote": "nex-agi/Nex-N2.6 · Hugging Face",
          "sourceUrl": "https://huggingface.co/nex-agi/Nex-N2.6",
          "reason": "huggingFaceId <- https://huggingface.co/nex-agi/Nex-N2.6: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 3 candidate(s) rejected. Earlier verified evidence this refresh did not reproduce is retained."
    },
    {
      "registryId": "anthropic/claude-fable-5.2",
      "familyKey": "claudefable52",
      "modelId": "or-anthropic__claude-fable-5.2",
      "name": "Anthropic: Claude Fable 5.2",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "authority": "vendor",
          "title": "Claude Fable 5.2 - Claude Platform Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "6468961456c0676cfc8958ca78cb20eb19f9a10b951a3ade31949c4a2d794fa9",
          "pageChars": 5205
        },
        {
          "url": "https://platform.claude.com/docs/en/api/rate-limits",
          "authority": "vendor",
          "title": "Rate limits - Claude Platform Docs",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "da065650279229931d7115556be5bfa575f98cfbec60e0c33c6b2105df3fd63a",
          "pageChars": 23654
        },
        {
          "url": "https://platform.claude.com/docs/en/about-claude/pricing",
          "authority": "vendor",
          "title": "Pricing - Claude Platform Docs",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "474611c6d354747056b6fea85df01777a17a7f2c84f84844cbc712f6b9fccd17",
          "pageChars": 31091
        }
      ],
      "facts": [
        {
          "field": "knowledgeCutoff",
          "value": "2026-06",
          "quote": "Reliable knowledge cutoff Jun 2026",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
        },
        {
          "field": "officialDocUrl",
          "value": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "quote": "Claude Fable 5.2 - Claude Platform Docs",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId"
      ],
      "vendorRateLimits": [
        {
          "sourceUrl": "https://platform.claude.com/docs/en/api/rate-limits",
          "quote": "Start tier | Model | Maximum requests per minute (RPM) | Maximum input tokens per minute (ITPM) | Maximum output tokens per minute (OTPM) | Claude Fable 5.2 | 4,000 | 500,000 | 100,000",
          "rpm": 4000,
          "inputTpm": 500000,
          "outputTpm": 100000,
          "tier": "Start tier"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/api/rate-limits",
          "quote": "Build tier | Model | Maximum requests per minute (RPM) | Maximum input tokens per minute (ITPM) | Maximum output tokens per minute (OTPM) | Claude Fable 5.2 | 10,000 | 1,500,000 | 300,000",
          "rpm": 10000,
          "inputTpm": 1500000,
          "outputTpm": 300000,
          "tier": "Build tier"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/api/rate-limits",
          "quote": "Scale tier | Model | Maximum requests per minute (RPM) | Maximum input tokens per minute (ITPM) | Maximum output tokens per minute (OTPM) | Claude Fable 5.2 | 13,000 | 4,000,000 | 800,000",
          "rpm": 13000,
          "inputTpm": 4000000,
          "outputTpm": 800000,
          "tier": "Scale tier"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "Model | Batch tokens | Name | Input | Output | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $4 / MTok | $20 / MTok",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "condition": "Batch tokens"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "condition": "Base tokens"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "5m writes",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "1h writes",
          "cacheWritePerMillion": 16
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "Hits and refreshes",
          "cacheReadPerMillion": 0.2
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "Context window 1M tokens",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "contextWindow <- https://platform.claude.com/docs/en/models/fable-5-2/overview: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "128000",
          "quote": "Max output 128K tokens",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "maxOutputTokens <- https://platform.claude.com/docs/en/models/fable-5-2/overview: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "Input → output Text and images → text",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "modality <- https://platform.claude.com/docs/en/models/fable-5-2/overview: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-09",
          "quote": "Released November 9, 2026",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "releaseDate <- https://platform.claude.com/docs/en/models/fable-5-2/overview: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "claude-fable-5-2",
          "quote": "Claude API claude-fable-5-2",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "huggingFaceId <- https://platform.claude.com/docs/en/models/fable-5-2/overview: quote does not state the value"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-ember",
      "familyKey": "museember",
      "modelId": "or-meta__muse-ember",
      "name": "Meta: Muse Ember",
      "researchedAt": "2026-11-21",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-ember",
          "authority": "vendor",
          "title": "Muse Ember | Meta",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "ac21e5ed21808c443cda9ba25e264b01365d29e656a0ef7b2a6fc8779bb3cbb3",
          "pageChars": 6351
        },
        {
          "url": "https://dev.meta.ai/",
          "authority": "vendor",
          "title": "Products & Solutions for AI Developers | Meta",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "642578bd1bc8076fe78f053c4a948748f8780d6539f613a54aec85ab2ac5688e",
          "pageChars": 1495
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://dev.meta.ai/models/muse-ember",
          "quote": "Muse Ember is our smallest multimodal model built for high-volume agentic workflow execution, from coding subtasks and tool calls to document summarization and extraction.",
          "sourceUrl": "https://dev.meta.ai/models/muse-ember"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/meta-llama/muse-ember",
          "error": "HTTP 401"
        },
        {
          "url": "https://huggingface.co/facebook/muse-ember",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "modality",
          "value": "text+image+audio+video->text",
          "quote": "Work with text, image, audio and video inputs using Muse Ember, bringing multimodal understanding to high-volume agent workflows.",
          "sourceUrl": "https://dev.meta.ai/models/muse-ember",
          "reason": "modality <- https://dev.meta.ai/models/muse-ember: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+audio+video->text",
          "quote": "Work with text, image, audio and video inputs using Muse Ember, bringing multimodal understanding to high-volume agent workflows.",
          "sourceUrl": "https://dev.meta.ai/models/muse-ember",
          "reason": "modality <- https://dev.meta.ai/models/muse-ember: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+audio+video->text",
          "quote": "Work with text, image, audio and video inputs using Muse Ember, bringing multimodal understanding to high-volume agent workflows.",
          "sourceUrl": "https://dev.meta.ai/models/muse-ember",
          "reason": "modality <- https://dev.meta.ai/models/muse-ember: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+audio+video->text",
          "quote": "Work with text, image, audio and video inputs using Muse Ember, bringing multimodal understanding to high-volume agent workflows.",
          "sourceUrl": "https://dev.meta.ai/models/muse-ember",
          "reason": "modality <- https://dev.meta.ai/models/muse-ember: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. 2 page(s) could not be read: https://huggingface.co/meta-llama/muse-ember, https://huggingface.co/facebook/muse-ember. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "thinkingmachines/inkling-2-small",
      "familyKey": "inkling2small",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://thinkingmachines.ai/news/inkling-2-small/",
          "authority": "vendor",
          "title": "Introducing Inkling 2 Small - Thinking Machines Lab",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "ba5625209c6b4fac5de6c8eed368f71ab267394d5ab67ef12b42f37ec5609c17",
          "pageChars": 58460
        },
        {
          "url": "https://huggingface.co/thinkingmachines/Inkling-2-Small",
          "authority": "vendor",
          "title": "thinkingmachines/Inkling-2-Small · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "4f4a3cf0a1fcb63e94ac696b237f2981824d1502a4478f953a00ce134adcdb0f",
          "pageChars": 84069
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "594B total (17B active)",
          "quote": "It is a Mixture-of-Experts model with 594B total parameters, 17B active, and supports image inputs and variable effort.",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small"
        },
        {
          "field": "officialDocUrl",
          "value": "https://thinkingmachines.ai/news/inkling-2-small/",
          "quote": "Introducing Inkling 2 Small - Thinking Machines Lab",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small/"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "modality",
          "value": "image+text->text",
          "quote": "It is a Mixture-of-Experts model with 594B total parameters, 17B active, and supports image inputs and variable effort.",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small",
          "reason": "modality <- https://thinkingmachines.ai/news/inkling-2-small: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-05",
          "quote": "Introducing Inkling 2 Small\nNov 5, 2026",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small",
          "reason": "releaseDate <- https://thinkingmachines.ai/news/inkling-2-small: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "thinkingmachines/Inkling-2-Small",
          "quote": "id\":\"thinkingmachines/Inkling-2-Small\"",
          "sourceUrl": "https://huggingface.co/thinkingmachines/Inkling-2-Small",
          "reason": "huggingFaceId <- https://huggingface.co/thinkingmachines/Inkling-2-Small: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "liquid/lfm-3-1.7b",
      "familyKey": "lfm317b",
      "modelId": "or-liquid__lfm-3-1.7b",
      "name": "LiquidAI: LFM3-1.7B",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.liquid.ai/lfm/models/lfm3-1.7b",
          "authority": "vendor",
          "title": "LFM3-1.7B - Liquid AI Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "af46e99a78d220ec2ad26117251b00d98420470d81b9adef68a59872256449c8",
          "pageChars": 4744
        },
        {
          "url": "https://huggingface.co/LiquidAI/LFM3-1.7B",
          "authority": "vendor",
          "title": "LiquidAI/LFM3-1.7B · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "9e492c5db8f9ddb7c646addea30098615a57ac24fd40e4e6e79a7dcd0c9e430d",
          "pageChars": 83241
        },
        {
          "url": "https://docs.liquid.ai/lfm/models/complete-library",
          "authority": "vendor",
          "title": "Liquid Foundation Models - Liquid AI Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "e811b7768bda61ca9468377d41257982466d0f85a32e8c5a8b87b84634af1e96",
          "pageChars": 6277
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "1.73B",
          "quote": "| Parameters | 1.73B",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm3-1.7b"
        },
        {
          "field": "officialDocUrl",
          "value": "https://docs.liquid.ai/lfm/models/lfm3-1.7b",
          "quote": "LFM3-1.7B - Liquid AI Docs",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm3-1.7b"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://docs.liquid.ai/lfm/models/lfm3-17b",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "Context Length | 256K tokens (input + output)",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm3-1.7b",
          "reason": "contextWindow <- https://docs.liquid.ai/lfm/models/lfm3-1.7b: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, docs. 1 page(s) could not be read: https://docs.liquid.ai/lfm/models/lfm3-17b. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 1 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-omni-1.2-flash",
      "familyKey": "geminiomni12flash",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "name": "Google: Gemini Omni 1.2 Flash",
      "researchedAt": "2026-11-17",
      "status": "researched",
      "sources": [
        {
          "url": "https://deepmind.google/models/model-cards/gemini-omni-1-2-flash/",
          "authority": "vendor",
          "title": "Gemini Omni Flash - Model Card — Google DeepMind",
          "readAt": "2026-11-17",
          "kind": "docs",
          "pageHash": "fae3578914aa04c5b7af06add8c8a7d7cc2fdac1518a7c129f2eeb6bb32391d0",
          "pageChars": 5470
        },
        {
          "url": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "authority": "vendor",
          "title": "Gemini Omni Flash - Gemini API | Google AI Studio",
          "readAt": "2026-11-17",
          "kind": "docs",
          "pageHash": "c52da464f7ef3a319bcfb80607adeaeaad19d66dc11c8e2b3c055ec6a546c05c",
          "pageChars": 3576
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-17",
          "kind": "rate-limits",
          "pageHash": "13817b4fa8a73a3503dbe211df34598963c4d08a7028590eb0efae2ff1182b8a",
          "pageChars": 10704
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "quote": "## gemini-omni-1.2-flash {% id=\"gemini-omni-1.2-flash\" %}",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-omni-1.2-flash",
          "error": "only 73 characters of text"
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-omni-1.2-flash",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/google/gemini-omni-1.2-flash",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "releaseDate",
          "value": "2026-11",
          "quote": "Published 5 November 2026 Gemini Omni 1.2 Flash",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-omni-1-2-flash",
          "reason": "releaseDate <- https://deepmind.google/models/model-cards/gemini-omni-1-2-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio->video+text",
          "quote": "Input Text, Image, Video (up to 15s for editing and 10s lookback for extension)\n\nOutput Video with native Audio, Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "131072",
          "quote": "Input token limit 131,072 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
          "quote": "Output token limit 65,536 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Free | N/A",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 1 | $10",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 2 | $200",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 3 | $200",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, docs, rate-limits. 3 page(s) could not be read: https://aistudio.google.com/docs/models/gemini-omni-1.2-flash, https://deepmind.google/models/model-cards/gemini-omni-1.2-flash, https://huggingface.co/google/gemini-omni-1.2-flash. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 8 candidate(s) rejected."
    },
    {
      "registryId": "kt/midm-k-3.0-pro",
      "familyKey": "midmk30pro",
      "modelId": "or-kt__midm-k-3.0-pro",
      "name": "KT: Mi:dm K 3.0 Pro",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "authority": "vendor",
          "title": "Mi:dm K 3.0 Pro | KT 토큰팩토리",
          "readAt": "2026-11-15",
          "kind": "docs",
          "kinds": [
            "docs",
            "pricing"
          ],
          "pageHash": "81422bf55e43c3005fc21480a80d44d96538888c9874b16178908623e548f68b",
          "pageChars": 1349
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "120B (활성 12B)",
          "quote": "총 120B(활성 12B) 파라미터의 MoE 추론 모델입니다(KT 발표 기준).",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro"
        },
        {
          "field": "officialDocUrl",
          "value": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "quote": "Mi:dm K 3.0 Pro | KT 토큰팩토리",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "quote": "| 제공사 | 입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M | 할인율 | 응답 완료 시간 | 처리량 | KT 대표 | ₩187 ₩266 $0.14 $0.2",
          "inputPerMillion": 0.14,
          "condition": "입력단가/1M"
        },
        {
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "quote": "| 제공사 | 입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M | 할인율 | 응답 완료 시간 | 처리량 | KT 대표 | ₩187 ₩266 $0.14 $0.2 | ₩746 ₩1,066 $0.56 $0.8",
          "outputPerMillion": 0.56,
          "condition": "출력단가/1M"
        },
        {
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "quote": "| 제공사 | 입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M | 할인율 | 응답 완료 시간 | 처리량 | KT 대표 | ₩187 ₩266 $0.14 $0.2 | ₩746 ₩1,066 $0.56 $0.8 | ₩37 ₩53 $0.03 $0.04",
          "cacheReadPerMillion": 0.03,
          "condition": "캐시 읽기/1M"
        },
        {
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "quote": "| 제공사 | 입력단가/1M | 출력단가/1M | 캐시 읽기/1M | 캐시 쓰기/1M | 할인율 | 응답 완료 시간 | 처리량 | KT 대표 | ₩187 ₩266 $0.14 $0.2 | ₩746 ₩1,066 $0.56 $0.8 | ₩37 ₩53 $0.03 $0.04 | ₩187 ₩266 $0.14 $0.2",
          "cacheWritePerMillion": 0.14,
          "condition": "캐시 쓰기/1M"
        }
      ],
      "rejected": [
        {
          "field": "modality",
          "value": "text->text",
          "quote": "Modalities\n입력: text . 출력: text .",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "reason": "modality <- https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "261795",
          "quote": "컨텍스트 길이\n261,795",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "reason": "contextWindow <- https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-10-29",
          "quote": "출시일\n2026-10-29",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "reason": "releaseDate <- https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "kt/midm-k-3.0-pro",
          "quote": "kt/midm-k-3.0-pro",
          "sourceUrl": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "reason": "huggingFaceId <- https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro: quote is not a contiguous substring of the fetched page"
        }
      ],
      "note": "Read 1 page(s): docs. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-omni-1.1-flash",
      "familyKey": "geminiomni11flash",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "name": "Google: Gemini Omni 1.1 Flash",
      "researchedAt": "2026-11-17",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "authority": "vendor",
          "title": "Gemini Omni Flash - Gemini API | Google AI Studio",
          "readAt": "2026-11-17",
          "kind": "docs",
          "pageHash": "c52da464f7ef3a319bcfb80607adeaeaad19d66dc11c8e2b3c055ec6a546c05c",
          "pageChars": 3576
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-17",
          "kind": "rate-limits",
          "pageHash": "13817b4fa8a73a3503dbe211df34598963c4d08a7028590eb0efae2ff1182b8a",
          "pageChars": 10704
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-17",
          "kind": "pricing",
          "pageHash": "d7b99bc65c87c0d890258866e53a26c891638243ff9cbcf17f4ec998362a49f2",
          "pageChars": 100635
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "quote": "## gemini-omni-1.1-flash {% id=\"gemini-omni-1.1-flash\" %}",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-omni-1.1-flash",
          "error": "only 73 characters of text"
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-omni-1.1-flash",
          "error": "HTTP 404"
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-omni-1-1-flash",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/google/gemini-omni-1.1-flash",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "131072",
          "quote": "Input token limit 131,072 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "131072",
          "quote": "Input token limit 131,072 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
          "quote": "Output token limit 65,536 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
          "quote": "Output token limit 65,536 tokens",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video+text",
          "quote": "Input Text, Image, Video (up to 15s for editing and 10s lookback for extension)\n\nOutput Video with native Audio, Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video",
          "quote": "Input Text, Image, Video (up to 10s for editing and extension)\n\nOutput Video",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video+text",
          "quote": "Input Text, Image, Video (up to 15s for editing and 10s lookback for extension)\n\nOutput Video with native Audio, Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video",
          "quote": "Input Text, Image, Video (up to 10s for editing and extension)\n\nOutput Video",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video+text",
          "quote": "Input Text, Image, Video (up to 15s for editing and 10s lookback for extension)\n\nOutput Video with native Audio, Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->video",
          "quote": "Input Text, Image, Video (up to 10s for editing and extension)\n\nOutput Video",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-omni-flash",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-omni-flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+audio+image+video->text+audio",
          "quote": "Input price\nFree of charge\n$0.75 (text)\n$3.00 or $0.005/min (audio)\n$1.00 or $0.002/min (image/video)\n\n---",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+audio+image+video->text+audio",
          "quote": "Input price\nFree of charge\n$0.75 (text)\n$3.00 or $0.005/min (audio)\n$1.00 or $0.002/min (image/video)\n\n---",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+audio+image+video->text+audio",
          "quote": "Input price\nFree of charge\n$0.75 (text)\n$3.00 or $0.005/min (audio)\n$1.00 or $0.002/min (image/video)\n\n---",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+audio->text+audio",
          "quote": "Input price\nFree of charge\n$3.50 or $0.0053/min{% sup %}{% /sup %} (audio)\n\n---",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+audio->text+audio",
          "quote": "Input price\nFree of charge\n$3.50 or $0.0053/min{% sup %}{% /sup %} (audio)\n\n---",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50 (text / image / video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $12.00 (video){% sup %}{% /sup %}",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $12.00 (video){% sup %}{% /sup %}",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50 (text / image / video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $17.50 (video){% sup %}{% /sup %}",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $17.50 (video){% sup %}{% /sup %}",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Free of charge $0.75 (text) $3.00 or $0.005/min (audio) $1.00 or $0.002/min (image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Free of charge $0.75 (text) $3.00 or $0.005/min (audio) $1.00 or $0.002/min (image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Free of charge $0.75 (text) $3.00 or $0.005/min (audio) $1.00 or $0.002/min (image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Free of charge $4.50 (text) $12.00 or $0.018/min (audio)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Free of charge $4.50 (text) $12.00 or $0.018/min (audio)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Free of charge $3.50 or $0.0053/min{% sup %}{% /sup %} (audio)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Free of charge $21.00 or $0.0315/min{% sup %}{% /sup %} (audio)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 4 page(s) could not be read: https://aistudio.google.com/docs/models/gemini-omni-1.1-flash, https://deepmind.google/models/model-cards/gemini-omni-1.1-flash, https://deepmind.google/models/model-cards/gemini-omni-1-1-flash, https://huggingface.co/google/gemini-omni-1.1-flash. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 28 candidate(s) rejected."
    },
    {
      "registryId": "ricursiveai/ripple-65b-preview",
      "familyKey": "ripple65b",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "name": "Ricursive: Ripple 65B Preview",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://www.ricursive.com/",
          "authority": "vendor",
          "title": "Recursive Self-Improvement via AI for Chip Design & Chip Design for AI - Ricursive Intelligence",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "8abfe33100e662d2e53a92cd2c5ad11730ed4c098d91b3be859a217d7009d4ed",
          "pageChars": 1379
        },
        {
          "url": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "authority": "vendor",
          "title": "ricursiveAI/Ripple-65B-Preview · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "2ce596758b807c35d978a298eab56046ef7e5b092cb509a7b06fb398effdc5f7",
          "pageChars": 28126
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "65B",
          "quote": "Ricursive Intelligence introduces Ripple-65B Preview , a 65B parameter dense Transformer model pretrained on 12 trillion tokens with support for up to 1Mi (1,048,576 tokens) of context.",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview"
        },
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "quote": "ricursiveAI/Ripple-65B-Preview · Hugging Face",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Ricursive Intelligence introduces Ripple-65B Preview , a 65B parameter dense Transformer model pretrained on 12 trillion tokens with support for up to 1Mi (1,048,576 tokens) of context.",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "reason": "contextWindow <- https://huggingface.co/ricursiveAI/Ripple-65B-Preview: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "ricursiveAI/Ripple-65B-Preview",
          "quote": "id\":\"ricursiveAI/Ripple-65B-Preview\"",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "reason": "huggingFaceId <- https://huggingface.co/ricursiveAI/Ripple-65B-Preview: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "tencent/hy4",
      "familyKey": "hy4",
      "modelId": "or-tencent__hy4",
      "name": "Tencent: Hy4",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://cloud.tencent.com/document/product/1729/97731",
          "authority": "vendor",
          "title": "腾讯混元大模型 混元生文计费概述_腾讯云",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "46396512169283e913190ff4dc1a0fc4deea9eb46c4fc4f77c5536b1904bf843",
          "pageChars": 2559
        },
        {
          "url": "https://cloud.tencent.com/document/product/1729",
          "authority": "vendor",
          "title": "腾讯混元大模型简介_腾讯混元大模型购买指南_腾讯混元大模型操作指南-腾讯云",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "b64a2603d66b9eb7001cad9d8fc12d9478ee29874b66a30eb6a3ed38d8f0de80",
          "pageChars": 914
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://cloud.tencent.com/product/tclm",
          "error": "only 58 characters of text"
        },
        {
          "url": "https://huggingface.co/tencent/hy4",
          "error": "HTTP 401"
        },
        {
          "url": "https://hunyuan.tencent.com",
          "error": "only 9 characters of text"
        }
      ],
      "rejected": [],
      "note": "Read 2 page(s): pricing, docs. 3 page(s) could not be read: https://cloud.tencent.com/product/tclm, https://huggingface.co/tencent/hy4, https://hunyuan.tencent.com. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "motif-technologies/motif-3",
      "familyKey": "motif3",
      "modelId": "or-motif-technologies__motif-3",
      "name": "Motif Technologies: Motif 3",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://huggingface.co/Motif-Technologies/Motif-3",
          "authority": "vendor",
          "title": "Motif-Technologies/Motif-3 · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "8d51a0b361cc52c31e962550e7607c3cbcd3398c6b2936d51239227f71278e07",
          "pageChars": 56980
        },
        {
          "url": "https://huggingface.co/Motif-Technologies/Motif-3/blob/main/README.md",
          "authority": "vendor",
          "title": "README.md · Motif-Technologies/Motif-3 at main",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "6e2bef07b03714ff00b2d9d478a9e44e32f636a87da0f8b4bc5802e226399a64",
          "pageChars": 23679
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/Motif-Technologies/Motif-3",
          "quote": "Motif-Technologies/Motif-3 · Hugging Face",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://motiftechnologies.com",
          "error": "HTTP 403"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "Card-wide sampling settings: temperature=1.0, top_p=0.95, max sequence length=262144.",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3",
          "reason": "contextWindow <- https://huggingface.co/Motif-Technologies/Motif-3: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-08-07",
          "quote": "\"createdAt\":\"2026-08-07T05:28:34.000Z\"",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3",
          "reason": "releaseDate <- https://huggingface.co/Motif-Technologies/Motif-3: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): hugging-face, hugging-face, hugging-face. 1 page(s) could not be read: https://motiftechnologies.com. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "z-ai/glm-5.3-flashx-legal",
      "familyKey": "glm53flashxlegal",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "name": "Z.ai: GLM 5.3 FlashX Legal",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://z.ai/model-api",
          "authority": "vendor",
          "title": "Z.ai API Platform — Start building with GLM-5.3",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "b0452cafcc96d15204bb34917cc2cf9f8605ae35b8409c51fcb1bc5137c0736f",
          "pageChars": 2391
        },
        {
          "url": "https://docs.z.ai/guides/overview/pricing",
          "authority": "vendor",
          "title": "Pricing - Overview - Z.AI DEVELOPER DOCUMENT",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "205fbfe5f4b3d50f2e047119535e16bc4b4ad8d7a0a49a68864e33779ed391c1",
          "pageChars": 2642
        },
        {
          "url": "https://docs.z.ai/devpack/overview",
          "authority": "vendor",
          "title": "Overview - Overview - Z.AI DEVELOPER DOCUMENT",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "00b91616f5d43e965802c7428803c8fcf0c3d48301c9bfb9db0b9bbc0f9baf87",
          "pageChars": 5847
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://docs.z.ai/guides/vlm/glm-5.3-flashx-legal",
          "error": "HTTP 404"
        },
        {
          "url": "https://docs.z.ai/guides/vlm/glm-5.3-flashx",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/zai-org/glm-5.3-flashx-legal",
          "error": "HTTP 401"
        },
        {
          "url": "https://huggingface.co/thudm/glm-5.3-flashx-legal",
          "error": "HTTP 401"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://docs.z.ai/guides/overview/pricing",
          "quote": "Text Models Prices per 1M tokens. | Model | Input | Cached Input | Cached Input Storage | Output | GLM-5.3-FlashX-Legal | $0.37 | $0.075 | Limited-time Free | $1.25",
          "condition": "Text Models",
          "inputPerMillion": 0.37,
          "outputPerMillion": 1.25
        },
        {
          "sourceUrl": "https://docs.z.ai/guides/overview/pricing",
          "quote": "Text Models Prices per 1M tokens. | Model | Input | Cached Input | Cached Input Storage | Output | GLM-5.3-FlashX-Legal | $0.37 | $0.075 | Limited-time Free | $1.25",
          "condition": "Text Models · Cached Input",
          "cacheReadPerMillion": 0.075
        }
      ],
      "rejected": [],
      "note": "Read 3 page(s): pricing, pricing, docs. 4 page(s) could not be read: https://docs.z.ai/guides/vlm/glm-5.3-flashx-legal, https://docs.z.ai/guides/vlm/glm-5.3-flashx, https://huggingface.co/zai-org/glm-5.3-flashx-legal, https://huggingface.co/thudm/glm-5.3-flashx-legal. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "particle-ai/particle-1",
      "familyKey": "particle1",
      "modelId": "or-particle-ai__particle-1",
      "name": "Particle AI: Particle-1",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.particle.ai/models",
          "authority": "vendor",
          "title": "Model catalog - Particle API",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "9735a690c92337006e70fcfab69d1469a2d3bd9b0eadb879930fb5273d5cf0e0",
          "pageChars": 5196
        },
        {
          "url": "https://docs.particle.ai/usage-billing",
          "authority": "vendor",
          "title": "Usage & billing - Particle API",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "104ac7c182d1bf2184e254469451fe4a343eeeba6775f55d6c4b35955875de97",
          "pageChars": 8334
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://docs.particle.ai/models",
          "quote": "Model catalog - Particle API",
          "sourceUrl": "https://docs.particle.ai/models"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "quote": "| Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "condition": "Cached input",
          "cacheReadPerMillion": 0.03
        },
        {
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "quote": "| Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "condition": "Input (uncached)",
          "inputPerMillion": 0.25
        },
        {
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "quote": "| Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "condition": "Output",
          "outputPerMillion": 1
        },
        {
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "quote": "Prices Default prices in USD per million tokens (account-specific overrides may apply; the Billing page always shows your effective prices): | Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "condition": "Prices · Cached input",
          "currency": "USD",
          "cacheReadPerMillion": 0.03
        },
        {
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "quote": "Prices Default prices in USD per million tokens (account-specific overrides may apply; the Billing page always shows your effective prices): | Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "condition": "Prices",
          "currency": "USD",
          "inputPerMillion": 0.25,
          "outputPerMillion": 1
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "| Context window | 1,048,576 tokens (prompt + completion combined)",
          "sourceUrl": "https://docs.particle.ai/models",
          "reason": "contextWindow <- https://docs.particle.ai/models: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "| Modalities | Text and images in → text out. Chat: inline base64 data URLs and public HTTPS image URLs ( image_url parts). Raw completions: ordered top-level images list with one <｜particle_image｜> marker per image.",
          "sourceUrl": "https://docs.particle.ai/models",
          "reason": "modality <- https://docs.particle.ai/models: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-terra",
      "familyKey": "gpt61terra",
      "modelId": "or-openai__gpt-6.1-terra",
      "name": "OpenAI: GPT-6.1 Terra",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "authority": "vendor",
          "title": "GPT-6.1 Terra Model | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "bde8ca937ebcf3f73418be6e0925072cc38b6c39521f9f467ca7f0f96844c0d6",
          "pageChars": 3440
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
        }
      ],
      "facts": [
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-01",
          "quote": "Jun 01, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra"
        },
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "quote": "GPT-6.1 Terra Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://openai.com/index/gpt-6.1-terra",
          "error": "HTTP 404"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Standard · Cached input",
          "cacheReadPerMillion": 0.05
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Standard · 30m write",
          "cacheWritePerMillion": 1.25
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Standard · 12h write",
          "cacheWritePerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Standard",
          "inputPerMillion": 1,
          "outputPerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "condition": "Batch · Cached input",
          "cacheReadPerMillion": 0.025
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "condition": "Batch · 30m write",
          "cacheWritePerMillion": 0.625
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "condition": "Batch",
          "inputPerMillion": 0.5,
          "outputPerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "condition": "Batch · 12h write",
          "cacheWritePerMillion": 1.25
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Fast · Cached input",
          "cacheReadPerMillion": 0.1
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Fast · 12h write",
          "cacheWritePerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Fast",
          "inputPerMillion": 2,
          "outputPerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Fast · 30m write",
          "cacheWritePerMillion": 2.5
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1050000",
          "quote": "1,050,000 context window",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "contextWindow <- https://developers.openai.com/api/docs/models/gpt-6.1-terra: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "128000",
          "quote": "128,000 max output tokens",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "maxOutputTokens <- https://developers.openai.com/api/docs/models/gpt-6.1-terra: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "Input\n\nText, Image\n\nOutput\n\nText",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "modality <- https://developers.openai.com/api/docs/models/gpt-6.1-terra: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "100",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "500",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "125",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "5",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.05, not 5"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "50",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "250",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "62.5",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "2.5",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.025, not 2.5"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "200",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "1000",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "250",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "10",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.1, not 10"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 1 page(s) could not be read: https://openai.com/index/gpt-6.1-terra. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 19 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-terra-pro",
      "familyKey": "gpt61terrapro",
      "modelId": "or-openai__gpt-6.1-terra-pro",
      "name": "OpenAI: GPT-6.1 Terra Pro",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "65db1faf670539eb35562b5f68faa852c6ed161d3f37ae0e290b7a563ea3f01c",
          "pageChars": 29305
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-terra-pro",
          "error": "HTTP 404"
        },
        {
          "url": "https://openai.com/index/gpt-6.1-terra-pro",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "pricing",
          "quote": "Flex | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25 | gpt-6-luna | $0.05 | $0.25 | $0.005 | $0.0625 | $0.125",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Flex | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25 | gpt-6-luna | $0.05 | $0.25 | $0.005 | $0.0625 | $0.125",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Flex | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25 | gpt-6-luna | $0.05 | $0.25 | $0.005 | $0.0625 | $0.125",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. 2 page(s) could not be read: https://developers.openai.com/api/docs/models/gpt-6.1-terra-pro, https://openai.com/index/gpt-6.1-terra-pro. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "moonshotai/kimi-k3.1-pro",
      "familyKey": "kimik31pro",
      "modelId": "or-moonshotai__kimi-k3.1-pro",
      "name": "MoonshotAI: Kimi K3.1 Pro",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart",
          "authority": "vendor",
          "title": "Kimi K3.1 Pro - Kimi API Platform",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "12b09c13026c177be8790473f4cc3589bb16caad6bf1e542bfbf081ac5098b4a",
          "pageChars": 16884
        },
        {
          "url": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "authority": "vendor",
          "title": "moonshotai/Kimi-K3.1-Pro · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "65929dc22712780c0039593d8c8731633d74924a69e02fc3db1c9e5f3e1f327b",
          "pageChars": 19543
        },
        {
          "url": "https://platform.kimi.ai/docs/pricing/chat",
          "authority": "vendor",
          "title": "Model Inference Pricing - Kimi API Platform",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "8916ef1739cb170e263ebc8e1c397ae53d9cfea52ddd4e99872ac8ba61dacdaa",
          "pageChars": 2834
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart",
          "quote": "Kimi K3.1 Pro - Kimi API Platform",
          "sourceUrl": "https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "With a 1-million-token context window, Kimi K3.1 Pro delivers substantial improvements in coding, 3D creation, financial research, factual accuracy, and other agentic capabilities.",
          "sourceUrl": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "reason": "contextWindow <- https://huggingface.co/moonshotai/Kimi-K3.1-Pro: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "2.8T",
          "quote": "| Total Parameters | 2.8T",
          "sourceUrl": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "reason": "parameterSize <- https://huggingface.co/moonshotai/Kimi-K3.1-Pro: generic page quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "recursive/flint-v1.0:free",
      "familyKey": "flintv10",
      "modelId": "or-recursive__flint-v1.0",
      "name": "Recursive: Flint (free)",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://recursive.com/updates/introducing-recursive-flint",
          "authority": "vendor",
          "title": "Introducing Flint - Recursive",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "ec710638761bec8c97eb545ebe8bf210995d2abb7a8d4dbec7315702fe10a775",
          "pageChars": 9576
        },
        {
          "url": "https://docs.recursive.com/models/flint",
          "authority": "vendor",
          "title": "Using Flint locally - Recursive",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "637243c4a0f93c2a907e9631ded70b9bd8bd8223828125396aba8a8870403a7f",
          "pageChars": 2322
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "40 billion total parameters",
          "quote": "Flint has 40 billion total parameters and activates just 2.5 billion per token.",
          "sourceUrl": "https://recursive.com/updates/introducing-recursive-flint"
        },
        {
          "field": "officialDocUrl",
          "value": "https://recursive.com/updates/introducing-recursive-flint",
          "quote": "Introducing Flint - Recursive",
          "sourceUrl": "https://recursive.com/updates/introducing-recursive-flint"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/RecursiveSI/flint-v1.0",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "The hosted Flint configuration uses a 262,144-token context window",
          "sourceUrl": "https://docs.recursive.com/models/flint",
          "reason": "contextWindow <- https://docs.recursive.com/models/flint: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
          "quote": "with an output budget of up to 65,536 tokens",
          "sourceUrl": "https://docs.recursive.com/models/flint",
          "reason": "maxOutputTokens <- https://docs.recursive.com/models/flint: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text->text",
          "quote": "| Input and output | Text",
          "sourceUrl": "https://docs.recursive.com/models/flint",
          "reason": "modality <- https://docs.recursive.com/models/flint: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. 1 page(s) could not be read: https://huggingface.co/RecursiveSI/flint-v1.0. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "minimax/minimax-m3.1-flash",
      "familyKey": "minimaxm31flash",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "name": "MiniMax: MiniMax M3.1 Flash",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://platform.minimax.cn/docs/guides/text-generation",
          "authority": "vendor",
          "title": "模型调用 - MiniMax 开放平台文档中心",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "dbf7d9e5ccd3c23c2a2bda5fbbe601e2e194b4c1716a9c9bd926204d8b02d3f6",
          "pageChars": 5405
        },
        {
          "url": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "authority": "vendor",
          "title": "MiniMaxAI/MiniMax-M3.1-Flash · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "a820b92caa5015463256269203dec43852cf37ab4d426d5c0f5096d502f9d9d3",
          "pageChars": 87353
        },
        {
          "url": "https://platform.minimax.cn/docs/pricing/overview",
          "authority": "vendor",
          "title": "定价概览 - MiniMax 开放平台文档中心",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "8a4cfedb71e128f748442566db325a37ef9b2bb586114543b709bee5ae4466fb",
          "pageChars": 8884
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "quote": "MiniMaxAI/MiniMax-M3.1-Flash · Hugging Face",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/minimax/minimax-m3.1-flash",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "| MiniMax-M3.1-Flash | 1,000,000 | 原生多模态、1M 上下文的 Frontier Coding 模型，思考深度可调 。一个面向真实工作的日常高效主力模型。",
          "sourceUrl": "https://platform.minimax.cn/docs/guides/text-generation",
          "reason": "contextWindow <- https://platform.minimax.cn/docs/guides/text-generation: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->text",
          "quote": "MiniMax-M3.1-Flash is a native multimodal mixture-of-experts model for coding, agentic workflows, computer use, and cybersecurity. It supports text, image, and video inputs with a context window of up to 1M tokens .",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "modality <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "428B total (23B active)",
          "quote": "Parameters: Approximately 428B total; 23B activated per token",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "parameterSize <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: generic page quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "语言模型 立即充值 | 模型 | 输入价格 元/百万 tokens | 输出价格 元/百万 tokens | 缓存读取 元/百万 tokens | MiniMax-M3.1-Flash | 1.00 | 4.00 | 0.10",
          "sourceUrl": "https://platform.minimax.cn/docs/pricing/overview",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, pricing. 1 page(s) could not be read: https://huggingface.co/minimax/minimax-m3.1-flash. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 4 candidate(s) rejected. Earlier verified evidence this refresh did not reproduce is retained.",
      "vendorPricing": [
        {
          "sourceUrl": "https://platform.minimax.cn/docs/pricing/overview",
          "quote": "立即充值 | 模型 | 输入价格 元/百万 tokens | 输出价格 元/百万 tokens | 缓存读取 元/百万 tokens | MiniMax-M3.1-Flash | 1.00 | 4.00 | 0.10",
          "inputPerMillion": 1,
          "condition": "输入价格 元/百万 tokens",
          "currency": "元"
        },
        {
          "sourceUrl": "https://platform.minimax.cn/docs/pricing/overview",
          "quote": "立即充值 | 模型 | 输入价格 元/百万 tokens | 输出价格 元/百万 tokens | 缓存读取 元/百万 tokens | MiniMax-M3.1-Flash | 1.00 | 4.00 | 0.10",
          "outputPerMillion": 4,
          "condition": "输出价格 元/百万 tokens",
          "currency": "元"
        },
        {
          "sourceUrl": "https://platform.minimax.cn/docs/pricing/overview",
          "quote": "语言模型 立即充值 | 模型 | 输入价格 元/百万 tokens | 输出价格 元/百万 tokens | 缓存读取 元/百万 tokens | MiniMax-M3.1-Flash | 1.00 | 4.00 | 0.10",
          "inputPerMillion": 1,
          "condition": "输入价格",
          "currency": "元"
        },
        {
          "sourceUrl": "https://platform.minimax.cn/docs/pricing/overview",
          "quote": "语言模型 立即充值 | 模型 | 输入价格 元/百万 tokens | 输出价格 元/百万 tokens | 缓存读取 元/百万 tokens | MiniMax-M3.1-Flash | 1.00 | 4.00 | 0.10",
          "outputPerMillion": 4,
          "condition": "输出价格",
          "currency": "元"
        }
      ]
    },
    {
      "registryId": "deepseek/deepseek-v4.1-flash-1017",
      "familyKey": "deepseekv41flash1017",
      "modelId": "or-deepseek__deepseek-v4.1-flash-1017",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash",
          "authority": "vendor",
          "title": "deepseek-ai/DeepSeek-V4.1-Flash · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "3cfac74b84d1fa71bd68e610eb9b73a7f5ca6723ad34aee4fea2641bea560f0b",
          "pageChars": 166424
        },
        {
          "url": "https://api-docs.deepseek.com/quick_start/rate_limit/",
          "authority": "vendor",
          "title": "Rate Limit & Isolation | DeepSeek API Docs",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "827fc1d1d6bbfcef73fd75a8498cb30cf11cae7cd69050b3611e82af32d99258",
          "pageChars": 4040
        },
        {
          "url": "https://api-docs.deepseek.com/quick_start/pricing/",
          "authority": "vendor",
          "title": "Models & Pricing | DeepSeek API Docs",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "5d2a1da9d828fc3e97ae834de9f770ccf506ec0cb6e24cd6d21f0219d2315ea4",
          "pageChars": 3575
        },
        {
          "url": "https://api-docs.deepseek.com/",
          "authority": "vendor",
          "title": "Your First API Call | DeepSeek API Docs",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "7b42fc6066ebfd65c5b7be88725ee5fb355eea23bbe207f1d8ea84e9adee22e2",
          "pageChars": 3385
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://api-docs.deepseek.com/",
          "quote": "(1) Use deepseek-flash as the model name. It is now served by DeepSeek-V4.1-Flash-1017, and the calling method remains unchanged. The legacy names deepseek-v4-flash and deepseek-v4-flash-vision-exp are still accepted, but the corresponding models have been retired; their requests are served by DeepSeek-V4.1-Flash-1017 and billed at the Flash price.",
          "sourceUrl": "https://api-docs.deepseek.com/"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "condition": "1M INPUT TOKENS (CACHE HIT) · OFF-PEAK",
          "quote": "| MODEL VERSION | DeepSeek-V4.1-Flash-1017 | DeepSeek-V4-Pro-0813\n| THINKING MODE | Supports both non-thinking and thinking (default) modes\nSee Thinking Mode for how to switch\n| CONTEXT LENGTH | 1M\n| MAX OUTPUT | MAXIMUM: 384K\n| FEATURES | Json Output | ✓ | ✓\n| Tool Calls | ✓ | ✓\n| Responses API | ✓ | ✓\n| Anthropic API | ✓ | ✓\n| Chat Prefix Completion（Beta） | ✓ | ✓\n| FIM Completion（Beta） | Non-thinking mode only | Non-thinking mode only\n| Vision | ✓ | Not supported\n| PRICING (2) | 1M INPUT TOKENS\n(CACHE HIT) | OFF-PEAK | $0.003 | $0.022",
          "cacheReadPerMillion": 0.003,
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing"
        },
        {
          "condition": "1M INPUT TOKENS (CACHE HIT) · PEAK",
          "quote": "| MODEL VERSION | DeepSeek-V4.1-Flash-1017 | DeepSeek-V4-Pro-0813\n| THINKING MODE | Supports both non-thinking and thinking (default) modes\nSee Thinking Mode for how to switch\n| CONTEXT LENGTH | 1M\n| MAX OUTPUT | MAXIMUM: 384K\n| FEATURES | Json Output | ✓ | ✓\n| Tool Calls | ✓ | ✓\n| Responses API | ✓ | ✓\n| Anthropic API | ✓ | ✓\n| Chat Prefix Completion（Beta） | ✓ | ✓\n| FIM Completion（Beta） | Non-thinking mode only | Non-thinking mode only\n| Vision | ✓ | Not supported\n| PRICING (2) | 1M INPUT TOKENS\n(CACHE HIT) | OFF-PEAK | $0.003 | $0.022\n| PEAK | $0.006 | $0.044",
          "cacheReadPerMillion": 0.006,
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "| CONTEXT LENGTH | 1M",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "contextWindow <- https://api-docs.deepseek.com/quick_start/pricing: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "393216",
          "quote": "| MAX OUTPUT | MAXIMUM: 384K",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "maxOutputTokens <- https://api-docs.deepseek.com/quick_start/pricing: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "| | deepseek-flash | deepseek-v4-pro | Concurrency Limit | 2500 | 500",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/rate_limit",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| PRICING (2) | 1M INPUT TOKENS (CACHE HIT) | OFF-PEAK | $0.003 | $0.022 | PEAK | $0.006 | $0.044",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| PRICING (2) | 1M INPUT TOKENS (CACHE HIT) | OFF-PEAK | $0.003 | $0.022 | PEAK | $0.006 | $0.044",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| 1M INPUT TOKENS (CACHE MISS) | OFF-PEAK | $0.15 | $0.66 | PEAK | $0.3 | $1.32",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| 1M INPUT TOKENS (CACHE MISS) | OFF-PEAK | $0.15 | $0.66 | PEAK | $0.3 | $1.32",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| 1M OUTPUT TOKENS | OFF-PEAK | $0.6 | $1.98 | PEAK | $1.2 | $3.96",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| 1M OUTPUT TOKENS | OFF-PEAK | $0.6 | $1.98 | PEAK | $1.2 | $3.96",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 4 page(s): hugging-face, rate-limits, pricing, docs. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 9 candidate(s) rejected."
    },
    {
      "registryId": "elorian/glimpse",
      "familyKey": "glimpse",
      "modelId": "or-elorian__glimpse",
      "name": "Elorian: Glimpse",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://elorian.ai/blog/introducing-glimpse",
          "authority": "vendor",
          "title": "Introducing Glimpse — Elorian",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "8679508182e2e0996d2b9ebc48ecc1a7bf1e952a000f560554bb8561816f0165",
          "pageChars": 18066
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://elorian.ai/blog/introducing-glimpse",
          "quote": "Introducing Glimpse — Elorian",
          "sourceUrl": "https://elorian.ai/blog/introducing-glimpse"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://platform.elorian.ai/",
          "error": "only 16 characters of text"
        }
      ],
      "rejected": [
        {
          "field": "pricing",
          "sourceUrl": "https://elorian.ai/blog/introducing-glimpse",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://elorian.ai/blog/introducing-glimpse",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        }
      ],
      "note": "Read 1 page(s): docs. 1 page(s) could not be read: https://platform.elorian.ai/. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "prism-ml/ternary-bonsai-2-9b",
      "familyKey": "ternarybonsai29b",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "name": "PrismML: Ternary Bonsai 2 9B",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.prismml.com/models/bonsai-2-9b",
          "authority": "vendor",
          "title": "Ternary Bonsai 2 9B - Bonsai",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "a938f07568d8b47e337d7e5ca306ce83503d664d91349894ff3d4c7d6e745e0a",
          "pageChars": 10259
        },
        {
          "url": "https://docs.prismml.com/get-started/introduction",
          "authority": "vendor",
          "title": "Introduction - Bonsai",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "02345c6d30c68b354e2e71d47cab42b58c7326dede7480533735fb117e987247",
          "pageChars": 3909
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "~8.95B language model (32 blocks, hidden 4096, separate embedding and LM head) + ~0.46B (27 blocks) vision tower",
          "quote": "Parameters | ~8.95B language model (32 blocks, hidden 4096, separate embedding and LM head) + ~0.46B (27 blocks) vision tower",
          "sourceUrl": "https://docs.prismml.com/models/bonsai-2-9b"
        },
        {
          "field": "officialDocUrl",
          "value": "https://docs.prismml.com/models/bonsai-2-9b",
          "quote": "Ternary Bonsai 2 9B - Bonsai",
          "sourceUrl": "https://docs.prismml.com/models/bonsai-2-9b"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/prism-ml/ternary-bonsai-2-9b",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "Max context | 262,144 tokens",
          "sourceUrl": "https://docs.prismml.com/models/bonsai-2-9b",
          "reason": "contextWindow <- https://docs.prismml.com/models/bonsai-2-9b: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "Modalities | Text + image in, text out",
          "sourceUrl": "https://docs.prismml.com/models/bonsai-2-9b",
          "reason": "modality <- https://docs.prismml.com/models/bonsai-2-9b: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. 1 page(s) could not be read: https://huggingface.co/prism-ml/ternary-bonsai-2-9b. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "reflection/beam-1.0-501b-a23b",
      "familyKey": "beam10501ba23b",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "name": "Reflection: Beam 1.0 501B A23B",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://reflection.ai/beam-model-card",
          "authority": "vendor",
          "title": "Beam Model Card — Reflection",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "0f20f7f795659375dca01d7612eab0d01be5eb86f474ccc162c649084da3abf1",
          "pageChars": 7640
        },
        {
          "url": "https://huggingface.co/reflection/Beam-1.0-501B-A23B",
          "authority": "vendor",
          "title": "reflection/Beam-1.0-501B-A23B · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "32ae573dcedd0d3b94b6fb5707f732ab87ef75b8923222cfb8c2d724f186eb35",
          "pageChars": 140258
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "501B total (23B active)",
          "quote": "Beam uses a sparse mixture-of-experts (MoE) architecture with 501B total parameters and 23B active parameters.",
          "sourceUrl": "https://reflection.ai/beam-model-card"
        },
        {
          "field": "officialDocUrl",
          "value": "https://reflection.ai/beam-model-card",
          "quote": "Beam Model Card — Reflection",
          "sourceUrl": "https://reflection.ai/beam-model-card"
        }
      ],
      "gaps": [
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "It supports a context window of 1M tokens and was developed predominantly for English.",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "contextWindow <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text->text",
          "quote": "Beam takes text as input and generates text as output.",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "modality <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-30",
          "quote": "Knowledge cutoff | June 30, 2026",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "knowledgeCutoff <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "reflection/Beam-1.0-501B-A23B",
          "quote": "reflection/Beam-1.0-501B-A23B · Hugging Face",
          "sourceUrl": "https://huggingface.co/reflection/Beam-1.0-501B-A23B",
          "reason": "huggingFaceId <- https://huggingface.co/reflection/Beam-1.0-501B-A23B: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-spark-open",
      "familyKey": "musesparkopen",
      "modelId": "or-meta__muse-spark-open",
      "name": "Meta: Muse Spark Open",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-spark-open",
          "authority": "vendor",
          "title": "Muse Spark Open | Meta",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "7cccb55f556749f0afd5b8d5cbc2b89b39663194dd8ef64878dbffbd0a018ff6",
          "pageChars": 3340
        },
        {
          "url": "https://dev.meta.ai/",
          "authority": "vendor",
          "title": "Products & Solutions for AI Developers | Meta",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "642578bd1bc8076fe78f053c4a948748f8780d6539f613a54aec85ab2ac5688e",
          "pageChars": 1495
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://dev.meta.ai/models/muse-spark-open",
          "quote": "Muse Spark Open | Meta",
          "sourceUrl": "https://dev.meta.ai/models/muse-spark-open"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/meta-llama/muse-spark-open",
          "error": "HTTP 401"
        },
        {
          "url": "https://huggingface.co/facebook/muse-spark-open",
          "error": "HTTP 401"
        }
      ],
      "rejected": [],
      "note": "Read 2 page(s): docs, docs. 2 page(s) could not be read: https://huggingface.co/meta-llama/muse-spark-open, https://huggingface.co/facebook/muse-spark-open. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "moondream/moondream3-preview",
      "familyKey": "moondream3",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://moondream.ai/blog/moondream-3-preview",
          "authority": "vendor",
          "title": "Moondream 3 Preview: Frontier-level reasoning at a blazing speed | Moondream",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "75d0cf8bb0aac25437b3e4f0f71c2cede597fc0e9071fdecdf3cfd64e64b03ac",
          "pageChars": 8749
        },
        {
          "url": "https://huggingface.co/moondream/moondream3-preview",
          "authority": "vendor",
          "title": "moondream/moondream3-preview · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "e964195c3af60ca7373c288b4caf1dc66a61c481b4f8ee19134bcbfea3fdb471",
          "pageChars": 11366
        },
        {
          "url": "https://moondream.ai/pricing",
          "authority": "vendor",
          "title": "Pricing | Moondream",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "2b756e9ed6d74a76dceecf5179318c954504c4ddf72370f6293bc48d48a46d00",
          "pageChars": 2318
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "9B total (2B active)",
          "quote": "Moondream 3 (Preview) is an vision language model with a mixture-of-experts architecture (9B total parameters, 2B active).",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview"
        },
        {
          "field": "officialDocUrl",
          "value": "https://moondream.ai/blog/moondream-3-preview",
          "quote": "Moondream 3 Preview: Frontier-level reasoning at a blazing speed | Moondream",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-preview"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://moondream.ai/pricing",
          "quote": "Moondream 3 Preview — Real-time $0.30 / 1M input tokens $2.50 / 1M output tokens",
          "inputPerMillion": 0.3,
          "outputPerMillion": 2.5,
          "condition": "Moondream 3 Preview — Real-time"
        },
        {
          "sourceUrl": "https://moondream.ai/pricing",
          "quote": "Moondream 3 Preview — Batch $0.15 / 1M input tokens $1.25 / 1M output tokens",
          "inputPerMillion": 0.15,
          "outputPerMillion": 1.25,
          "condition": "Moondream 3 Preview — Batch"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "32768",
          "quote": "Usable context length increased to 32K, with a custom efficient SuperBPE tokenizer",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview",
          "reason": "contextWindow <- https://huggingface.co/moondream/moondream3-preview: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "image+text->text",
          "quote": "Image-Text-to-Text",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview",
          "reason": "modality <- https://huggingface.co/moondream/moondream3-preview: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "moondream/moondream3.1-9b-a2b",
      "familyKey": "moondream319ba2b",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "name": "Moondream: Moondream 3.1",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://moondream.ai/blog/moondream-3-1-beyond-benchmarks",
          "authority": "vendor",
          "title": "Moondream 3.1: Beyond Benchmarks | Moondream",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "fad624e74273b6595928f8dbd964bef376683908a18ff6ae83f551f8f5a325f3",
          "pageChars": 11966
        },
        {
          "url": "https://huggingface.co/moondream/moondream3.1-9B-A2B",
          "authority": "vendor",
          "title": "moondream/moondream3.1-9B-A2B · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "5cb0d2760a1ca1f4cf57c8bf51fc45612ff1bdf2837df1381d293a8df8de1a63",
          "pageChars": 2426
        },
        {
          "url": "https://moondream.ai/pricing",
          "authority": "vendor",
          "title": "Pricing | Moondream",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "2b756e9ed6d74a76dceecf5179318c954504c4ddf72370f6293bc48d48a46d00",
          "pageChars": 2318
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "9B total (2B active)",
          "quote": "Moondream 3.1 is a vision language model with a mixture-of-experts architecture (9B total parameters, 2B active).",
          "sourceUrl": "https://huggingface.co/moondream/moondream3.1-9B-A2B"
        },
        {
          "field": "officialDocUrl",
          "value": "https://moondream.ai/blog/moondream-3-1-beyond-benchmarks",
          "quote": "Moondream 3.1: Beyond Benchmarks | Moondream",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-1-beyond-benchmarks"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://moondream.ai/pricing",
          "quote": "Moondream 3.1 9B A2B — Real-time $0.30 / 1M input tokens $1.00 / 1M output tokens",
          "inputPerMillion": 0.3,
          "outputPerMillion": 1,
          "condition": "Moondream 3.1 9B A2B — Real-time"
        },
        {
          "sourceUrl": "https://moondream.ai/pricing",
          "quote": "Moondream 3.1 9B A2B — Batch $0.15 / 1M input tokens $0.50 / 1M output tokens",
          "inputPerMillion": 0.15,
          "outputPerMillion": 0.5,
          "condition": "Moondream 3.1 9B A2B — Batch"
        }
      ],
      "rejected": [
        {
          "field": "modality",
          "value": "image+text->text",
          "quote": "Image-Text-to-Text",
          "sourceUrl": "https://huggingface.co/moondream/moondream3.1-9B-A2B",
          "reason": "modality <- https://huggingface.co/moondream/moondream3.1-9B-A2B: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "moondream/moondream3.1-9B-A2B",
          "quote": "moondream/moondream3.1-9B-A2B",
          "sourceUrl": "https://huggingface.co/moondream/moondream3.1-9B-A2B",
          "reason": "huggingFaceId <- https://huggingface.co/moondream/moondream3.1-9B-A2B: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Training $0.60 / 1M training tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "nvidia/nemotron-3.5-super-vl",
      "familyKey": "nemotron35supervl",
      "modelId": "or-nvidia__nemotron-3.5-super-vl",
      "name": "NVIDIA: Nemotron 3.5 Super VL",
      "researchedAt": "2026-11-21",
      "status": "researched",
      "sources": [
        {
          "url": "https://build.nvidia.com/models",
          "authority": "vendor",
          "title": "Models | Try NVIDIA NIM APIs",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "dd28bbd1b4ebafdbfe638825a96b9a0ddb6283c3863b0cd47584677db688f9fb",
          "pageChars": 4489
        },
        {
          "url": "https://docs.nvidia.com/nim/index.html",
          "authority": "vendor",
          "title": "NVIDIA NIM - NVIDIA Docs",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "663db92c2f97d7ac62351bd1bfeb1477f504f32094eb837269e4d9233dc196df",
          "pageChars": 708
        },
        {
          "url": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning/",
          "authority": "vendor",
          "title": "NVIDIA Nemotron 3.5 Super VL Powers Specialized Agents with Multimodal Reasoning | NVIDIA Technical Blog",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "0f84711102d77569359af82086fbe7c293a840000ec19d7bef378cf20e5fbc99",
          "pageChars": 17295
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "120B total (12B active)",
          "quote": "NVIDIA Nemotron 3.5 Super VL is an open, customizable multimodal model with a 120B-parameter mixture-of-experts architecture that activates 12B parameters per token for agentic workflows.",
          "sourceUrl": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning"
        },
        {
          "field": "officialDocUrl",
          "value": "https://build.nvidia.com/models",
          "quote": "Nemotron 3.5 Bolt E4B",
          "sourceUrl": "https://build.nvidia.com/models"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://build.nvidia.com/nemotron-3.5-super-vl",
          "error": "only 65 characters of text"
        },
        {
          "url": "https://huggingface.co/nvidia/nemotron-3.5-super-vl",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "parameterSize",
          "value": "120B total (12B active)",
          "quote": "Nemotron 3.5 Super early-access reasoning model for agentic, coding, tool-calling, and multimodal workloads",
          "sourceUrl": "https://build.nvidia.com/models",
          "reason": "parameterSize <- https://build.nvidia.com/models: quote does not state the value"
        }
      ],
      "note": "Read 2 page(s): docs, docs. 2 page(s) could not be read: https://build.nvidia.com/nemotron-3.5-super-vl, https://huggingface.co/nvidia/nemotron-3.5-super-vl. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 1 candidate(s) rejected. Earlier verified evidence this refresh did not reproduce is retained."
    },
    {
      "registryId": "unbiased/pareto-26.10",
      "familyKey": "pareto2610",
      "modelId": "or-unbiased__pareto-26.10",
      "name": "Pareto 26.10",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "0186d410a3f47536e467e1899f870ba148010a648af6f321f97bf1da28350f29",
          "pageChars": 3533
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://unbiased.ai/model-card/",
          "quote": "Pareto 26.10 Model Card | Unbiased",
          "sourceUrl": "https://unbiased.ai/model-card/"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 6 candidate(s) rejected."
    },
    {
      "registryId": "~unbiased/pareto-latest",
      "familyKey": "pareto",
      "modelId": "or--unbiased__pareto-latest",
      "name": "Pareto Latest",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "0186d410a3f47536e467e1899f870ba148010a648af6f321f97bf1da28350f29",
          "pageChars": 3533
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 6 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-argon",
      "familyKey": "gemini4argon",
      "modelId": "or-google__gemini-4-argon",
      "name": "Google: Gemini 4 Argon",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "authority": "vendor",
          "title": "Gemini 4 Argon - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "2c88511578dff460802df0d9d50cb824b0585f91587f87d74f3931da16d86c7f",
          "pageChars": 4676
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-4-argon/",
          "authority": "vendor",
          "title": "Gemini 4 Argon - Model Card — Google DeepMind",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "1a4d7eb4acd3da6a7cf8d0df1427ba67935d1e2007159e18d521bd377a427955",
          "pageChars": 19089
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "quote": "Gemini 4 Argon - Gemini API | Google AI Studio",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-argon"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/google/gemini-4-argon",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context window (unified input and output token limit) 1,048,576",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-4-argon: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "1048576",
          "quote": "Max output 65,536 (default synchronous) / up to 1,048,576 (with [long decode](/docs/long-decode))",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-4-argon: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio+pdf->text",
          "quote": "Inputs Text, Image, Video, Audio, and PDF\n\nOutput Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-4-argon: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-10-13",
          "quote": "Published 13 October 2026 Gemini 4 Argon",
          "sourceUrl": "https://deepmind.google/models/model-cards/gemini-4-argon",
          "reason": "releaseDate <- https://deepmind.google/models/model-cards/gemini-4-argon: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 1\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n5,000,000\n---\nGemini 4 Argon\n5,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 2\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n500,000,000\n---\nGemini 4 Argon\n500,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 3\nModel\nBatch enqueued tokens\n---\nGemini 4 Carbon\n1,000,000,000\n---\nGemini 4 Argon\n1,000,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, docs, rate-limits. 1 page(s) could not be read: https://huggingface.co/google/gemini-4-argon. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "liquid/lfm-2.5-24b-a2b",
      "familyKey": "lfm2524ba2b",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "name": "LiquidAI: LFM2.5-24B-A2B",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b",
          "authority": "vendor",
          "title": "LFM2.5-24B-A2B - Liquid AI Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "b0438324c6b57746660202891a8ff74f89db5258bc3e2fda62c066c628642389",
          "pageChars": 4336
        },
        {
          "url": "https://huggingface.co/LiquidAI/LFM2.5-24B-A2B",
          "authority": "vendor",
          "title": "LiquidAI/LFM2.5-24B-A2B · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "f8df236bb6d2210cb5277ea2f52283c543b546f79ff8ccc2d7221a78e31e5feb",
          "pageChars": 57196
        },
        {
          "url": "https://docs.liquid.ai/lfm/models/complete-library",
          "authority": "vendor",
          "title": "Liquid Foundation Models - Liquid AI Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "e811b7768bda61ca9468377d41257982466d0f85a32e8c5a8b87b84634af1e96",
          "pageChars": 6277
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "24B (2B active)",
          "quote": "| Parameters | 24B (2B active)",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b"
        },
        {
          "field": "officialDocUrl",
          "value": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b",
          "quote": "LFM2.5-24B-A2B - Liquid AI Docs",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://docs.liquid.ai/lfm/models/lfm2.5-24b-a2b",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "131072",
          "quote": "LFM2.5-24B-A2B is the largest LFM2.5 model, a Mixture-of-Experts model combining 24B total parameters with only 2B active parameters per token and a 131K context window.",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b",
          "reason": "contextWindow <- https://docs.liquid.ai/lfm/models/lfm25-24b-a2b: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "LiquidAI/LFM2.5-24B-A2B",
          "quote": "model_id = \"LiquidAI/LFM2.5-24B-A2B\"",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/lfm25-24b-a2b",
          "reason": "huggingFaceId <- https://docs.liquid.ai/lfm/models/lfm25-24b-a2b: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, docs. 1 page(s) could not be read: https://docs.liquid.ai/lfm/models/lfm2.5-24b-a2b. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "scaledown/extract",
      "familyKey": "extract",
      "modelId": "or-scaledown__extract",
      "name": "ScaleDown: Extract",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.scaledown.ai/api-reference/extract-overview",
          "authority": "vendor",
          "title": "Overview - ScaleDown",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "e1c3d8859849aa3442b69575c1169470579156bca08ea2fbccb7d0f52472e01d",
          "pageChars": 5784
        },
        {
          "url": "https://scaledown.ai/",
          "authority": "vendor",
          "title": "ScaleDown AI | Task-specific SLMs",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "2b418918e725f4f7efb9de03d044cbe4479a0cdc17708e781510bc895dbf09e5",
          "pageChars": 562
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://docs.scaledown.ai/api-reference/extract-overview",
          "quote": "The extract model, called through the OpenAI-compatible POST /v1/chat/completions endpoint, runs Named Entity Recognition (NER) over arbitrary text - but instead of a fixed set of entity types (person, place, organization), you define exactly what you’re looking for in plain English. The model interprets your descriptions and finds matching spans in the text, returning each one with a confidence score, character offsets, and surrounding context.",
          "sourceUrl": "https://docs.scaledown.ai/api-reference/extract-overview"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "1M context window, unlimited compression",
          "sourceUrl": "https://scaledown.ai",
          "reason": "contextWindow <- https://scaledown.ai: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Pricing API: $0.05 per 1M tokens",
          "sourceUrl": "https://scaledown.ai",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "scaledown/summarize",
      "familyKey": "summarize",
      "modelId": "or-scaledown__summarize",
      "name": "ScaleDown: Summarize",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.scaledown.ai/api-reference/summarize-overview",
          "authority": "vendor",
          "title": "Overview - ScaleDown",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "e2a09f1e70414733ca91b1bed122de0d435bda0b6f840c0dee24283d68a58128",
          "pageChars": 2902
        },
        {
          "url": "https://scaledown.ai/",
          "authority": "vendor",
          "title": "ScaleDown AI | Task-specific SLMs",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "2b418918e725f4f7efb9de03d044cbe4479a0cdc17708e781510bc895dbf09e5",
          "pageChars": 562
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://docs.scaledown.ai/api-reference/summarize-overview",
          "quote": "The summarize model, called through the OpenAI-compatible POST /v1/chat/completions endpoint, condenses text into a shorter, fluent rewrite in the model’s own words. Unlike extractive summarization - which lifts sentences directly from the source - abstractive summarization produces a coherent output that captures the key information without being constrained to the original phrasing.",
          "sourceUrl": "https://docs.scaledown.ai/api-reference/summarize-overview"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "1M context window, unlimited compression",
          "sourceUrl": "https://scaledown.ai",
          "reason": "contextWindow <- https://scaledown.ai: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Pricing API: $0.05 per 1M tokens",
          "sourceUrl": "https://scaledown.ai",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "unbiased/pareto-26.9",
      "familyKey": "pareto269",
      "modelId": "or-unbiased__pareto-26.9",
      "name": "Pareto 26.9",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "0186d410a3f47536e467e1899f870ba148010a648af6f321f97bf1da28350f29",
          "pageChars": 3533
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://unbiased.ai/model-card/",
          "quote": "| Pareto 26.9 Sep 20, 2026 | 70.0% | $0.29",
          "sourceUrl": "https://unbiased.ai/model-card/"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "rate-limits source is vendor/pricing, not a vendor rate-limits page"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay as you go Pareto is Unbiased's blended AI model: it selects frontier and open models for each request and blends their outputs into one answer. Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 6 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-wonder",
      "familyKey": "musewonder",
      "modelId": "or-meta__muse-wonder",
      "name": "Meta: Muse Wonder",
      "researchedAt": "2026-11-21",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-wonder",
          "authority": "vendor",
          "title": "Muse Wonder | Meta",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "cdae19c09ce6816ecef6062992d11c97f8422bc5efbf5ad73f97ab1849a63bee",
          "pageChars": 5412
        },
        {
          "url": "https://dev.meta.ai/",
          "authority": "vendor",
          "title": "Products & Solutions for AI Developers | Meta",
          "readAt": "2026-11-21",
          "kind": "docs",
          "pageHash": "642578bd1bc8076fe78f053c4a948748f8780d6539f613a54aec85ab2ac5688e",
          "pageChars": 1495
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://dev.meta.ai/models/muse-wonder",
          "quote": "The Muse Wonder series combines frontier coding, long-running agents and advanced computer use to tackle your most demanding work.",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/meta-llama/muse-wonder",
          "error": "HTTP 401"
        },
        {
          "url": "https://huggingface.co/facebook/muse-wonder",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Muse Wonder\nContext 1M New",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "contextWindow <- https://dev.meta.ai/models/muse-wonder: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Muse Wonder Full\nContext 1M New",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "contextWindow <- https://dev.meta.ai/models/muse-wonder: registry or catalogue already states this field"
        },
        {
          "field": "inputPerMillion",
          "value": "4",
          "quote": "Input $4.00\nCached input $0.20\nOutput $20.00",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "inputPerMillion <- https://dev.meta.ai/models/muse-wonder: not a model-intrinsic field"
        },
        {
          "field": "cacheReadPerMillion",
          "value": "0.2",
          "quote": "Input $4.00\nCached input $0.20\nOutput $20.00",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "cacheReadPerMillion <- https://dev.meta.ai/models/muse-wonder: not a model-intrinsic field"
        },
        {
          "field": "outputPerMillion",
          "value": "20",
          "quote": "Input $4.00\nCached input $0.20\nOutput $20.00",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "outputPerMillion <- https://dev.meta.ai/models/muse-wonder: not a model-intrinsic field"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        }
      ],
      "note": "Read 2 page(s): docs, docs. 2 page(s) could not be read: https://huggingface.co/meta-llama/muse-wonder, https://huggingface.co/facebook/muse-wonder. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 8 candidate(s) rejected."
    },
    {
      "registryId": "stepfun/step-5-preview",
      "familyKey": "step5",
      "modelId": "or-stepfun__step-5-preview",
      "name": "StepFun: Step 5 Preview",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "authority": "vendor",
          "title": "stepfun-ai/Step-5-Preview · Hugging Face",
          "readAt": "2026-11-15",
          "kind": "hugging-face",
          "pageHash": "cf621c8b099920cd919f7d3b9b68418454c3674f12ae0d97c22fdfa3eec87ea4",
          "pageChars": 53918
        },
        {
          "url": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "authority": "vendor",
          "title": "Step 5 Preview - StepFun 开放平台文档中心",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "50dff27d8c7bb66e94408b1d25c35e0637c37ca60a3e03c14c7f668e238688fb",
          "pageChars": 2002
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "600B total parameters · 27B active parameters",
          "quote": "Step 5 Preview is a sparse Mixture-of-Experts (MoE) model with 600B total parameters and 27B active parameters.",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview"
        },
        {
          "field": "officialDocUrl",
          "value": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "quote": "Step 5 Preview - StepFun 开放平台文档中心",
          "sourceUrl": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://platform.stepfun.com/docs/pricing",
          "error": "HTTP 404"
        },
        {
          "url": "https://platform.stepfun.com/docs/overview/concept",
          "error": "HTTP 404"
        },
        {
          "url": "https://www.stepfun.com",
          "error": "only 10 characters of text"
        },
        {
          "url": "https://www.stepfun.com/step-5-preview",
          "error": "only 10 characters of text"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "Step 5 Preview is a sparse Mixture-of-Experts (MoE) model with 600B total parameters and 27B active parameters. It supports up to 1 million tokens of context",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "reason": "contextWindow <- https://huggingface.co/stepfun-ai/Step-5-Preview: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "64000",
          "quote": "| 最大输出 | 64k tokens",
          "sourceUrl": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "reason": "maxOutputTokens <- https://platform.stepfun.com/docs/zh/guides/models/step-5-preview: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->text",
          "quote": "| 输入类型 | 文本、图片、视频\n| 输出类型 | 文本",
          "sourceUrl": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "reason": "modality <- https://platform.stepfun.com/docs/zh/guides/models/step-5-preview: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "600B total parameters · 27B active parameters",
          "quote": "600B total parameters · 27B active parameters · Up to 1M context",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "reason": "parameterSize <- https://huggingface.co/stepfun-ai/Step-5-Preview: generic page quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): hugging-face, docs. 4 page(s) could not be read: https://platform.stepfun.com/docs/pricing, https://platform.stepfun.com/docs/overview/concept, https://www.stepfun.com, https://www.stepfun.com/step-5-preview. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 4 candidate(s) rejected. Earlier verified evidence this refresh did not reproduce is retained."
    },
    {
      "registryId": "google/gemini-nano-banana-2.1",
      "familyKey": "gemininanobanana21",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "name": "Google: Nano Banana 2.1",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "authority": "vendor",
          "title": "Gemini Nano Banana 2.1 - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "e87a1c56400d7a4b4dceadb260ff8fa86f6e65b2d3c2eb82a576996e3641e8a0",
          "pageChars": 4633
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "quote": "Gemini Nano Banana 2.1 - Gemini API | Google AI Studio",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://deepmind.google/models/model-cards/gemini-nano-banana-2.1",
          "error": "HTTP 404"
        },
        {
          "url": "https://deepmind.google/models/model-cards/gemini-nano-banana-2-1",
          "error": "HTTP 404"
        },
        {
          "url": "https://huggingface.co/google/gemini-nano-banana-2.1",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "131072",
          "quote": "Input token limit 131,072",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "reason": "contextWindow <- https://aistudio.google.com/docs/models/gemini-nano-banana-2.1: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "32768",
          "quote": "Output token limit 32,768",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "reason": "maxOutputTokens <- https://aistudio.google.com/docs/models/gemini-nano-banana-2.1: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+pdf->image+text",
          "quote": "Inputs Text, Image, Video, and PDF\n\nOutput Image and Text",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "reason": "modality <- https://aistudio.google.com/docs/models/gemini-nano-banana-2.1: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "## Gemini Nano Banana 2.1 🍌\n\n{% two-column-layout %}\n{% left-column class=\"center-vertically\" %}\n[gemini-nano-banana-2.1](/docs/models/gemini-nano-banana-2.1)\n\n{% /left-column %}\n\n{% right-column class=\"center-vertically right-align\" %}\n{% button href=\"https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-2.1\" variant=\"ais\" %}\nTry it in Google AI Studio\n\n{% /button %}\n\n{% /right-column %}\n\n{% /two-column-layout %}\n\n{% hr /%}\n\nAn update to Nano Banana 2 (Gemini 3.1 Flash Image), built for high-efficiency\nimage generation and conversational editing with improved visual quality,\nmulti-turn character consistency, accurate text rendering, and search-grounded\ngeneration across 1K, 2K, and 4K resolutions.\n\n{% tabs %}\n{% tab title=\"Standard\" %}\n{% table %}\nFeature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nInput price\nNot available\n$1.50 (text/image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "## Gemini Nano Banana 2.1 🍌\n\n{% two-column-layout %}\n{% left-column class=\"center-vertically\" %}\n[gemini-nano-banana-2.1](/docs/models/gemini-nano-banana-2.1)\n\n{% /left-column %}\n\n{% right-column class=\"center-vertically right-align\" %}\n{% button href=\"https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-2.1\" variant=\"ais\" %}\nTry it in Google AI Studio\n\n{% /button %}\n\n{% /right-column %}\n\n{% /two-column-layout %}\n\n{% hr /%}\n\nAn update to Nano Banana 2 (Gemini 3.1 Flash Image), built for high-efficiency\nimage generation and conversational editing with improved visual quality,\nmulti-turn character consistency, accurate text rendering, and search-grounded\ngeneration across 1K, 2K, and 4K resolutions.\n\n{% tabs %}\n{% tab title=\"Standard\" %}\n{% table %}\nFeature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nInput price\nNot available\n$1.50 (text/image/video)\n\n---\n\nOutput price\nNot available\n$7.50 (text and thinking)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "{% tab title=\"Batch\" %} {% table %} Feature Free Tier Paid Tier, per 1M tokens in USD --- Input price Not available $0.75 (text/image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "{% tab title=\"Batch\" %} {% table %} Feature Free Tier Paid Tier, per 1M tokens in USD --- Input price Not available $0.75 (text/image/video) --- Output price Not available $3.75 (text and thinking)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 3 page(s) could not be read: https://deepmind.google/models/model-cards/gemini-nano-banana-2.1, https://deepmind.google/models/model-cards/gemini-nano-banana-2-1, https://huggingface.co/google/gemini-nano-banana-2.1. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "mistralai/mistral-large-4-0",
      "familyKey": "mistrallarge40",
      "modelId": "or-mistralai__mistral-large-4-0",
      "name": "Mistral: Mistral Large 4",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.mistral.ai/models/mistral-large-4-0",
          "authority": "vendor",
          "title": "Mistral Large 4 - Mistral AI | Mistral Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "51619c7e45ee43b75b3097a371e8563fba10a2bdbc9e57fad0af9e64d9548e74",
          "pageChars": 1247
        },
        {
          "url": "https://mistral.ai/products/studio/",
          "authority": "vendor",
          "title": "Mistral Studio | Your AI production platform.",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "a0427585a341d5d9342dcfd0df6c9af35d6958e1a21fae6c98ff8efcdd1e2d06",
          "pageChars": 3250
        },
        {
          "url": "https://docs.mistral.ai/models",
          "authority": "vendor",
          "title": "Models Overview | Mistral Docs",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "e8c478e1a61088c58c67c328e1733f8c96ae84707901791d2462e215e0a2f69b",
          "pageChars": 10532
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "52B active parameters and 1.05T total parameters",
          "quote": "It features 52B active parameters and 1.05T total parameters, and a 1.6B vision encoder.",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0"
        },
        {
          "field": "officialDocUrl",
          "value": "https://docs.mistral.ai/models/mistral-large-4-0",
          "quote": "Mistral Large 4 - Mistral AI | Mistral Docs",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://huggingface.co/mistralai/mistral-large-4-0",
          "error": "HTTP 401"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context i\n1M",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
          "reason": "contextWindow <- https://docs.mistral.ai/models/mistral-large-4-0: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-11-05",
          "quote": "November 5, 2026 GA Mistral Ecosystem Open Weight License v 26.10",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
          "reason": "releaseDate <- https://docs.mistral.ai/models/mistral-large-4-0: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        }
      ],
      "note": "Read 3 page(s): docs, docs, docs. 1 page(s) could not be read: https://huggingface.co/mistralai/mistral-large-4-0. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "inclusionai/ling-3.1-flash",
      "familyKey": "ling31flash",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "name": "inclusionAI: Ling 3.1 Flash",
      "researchedAt": "2026-11-19",
      "status": "researched",
      "sources": [
        {
          "url": "https://developer.ant-ling.com/en/docs/models/ling",
          "authority": "vendor",
          "title": "Ling",
          "readAt": "2026-11-19",
          "kind": "docs",
          "pageHash": "9135340ac28152c14ce75cf8a3d49b0b7b8c243db4aa0be0643ea8cd277a4cec",
          "pageChars": 18373
        },
        {
          "url": "https://huggingface.co/inclusionAI/Ling-3.1-flash",
          "authority": "vendor",
          "title": "inclusionAI/Ling-3.1-flash · Hugging Face",
          "readAt": "2026-11-19",
          "kind": "hugging-face",
          "pageHash": "371579379714f6e757252c224b401df84e47c01cc81c34234f3d0436c05f56dd",
          "pageChars": 53134
        },
        {
          "url": "https://developer.ant-ling.com/en/docs/models/price",
          "authority": "vendor",
          "title": "Pricing",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "64cfb38af200e60bee9f3429720025fad33fe6179a4f820faaadf9bf0473b42f",
          "pageChars": 3518
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://huggingface.co/inclusionAI/Ling-3.1-flash",
          "quote": "inclusionAI/Ling-3.1-flash · Hugging Face",
          "sourceUrl": "https://huggingface.co/inclusionAI/Ling-3.1-flash"
        }
      ],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "vendorRateLimits"
      ],
      "vendorPricing": [
        {
          "condition": "Input Price · 75% off",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "inputPerMillion": 0.5,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        },
        {
          "condition": "Input Price · original",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "inputPerMillion": 2,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        },
        {
          "condition": "Output Price · 75% off",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "outputPerMillion": 1.5,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        },
        {
          "condition": "Output Price · original",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "outputPerMillion": 6,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        },
        {
          "condition": "Cache Read · 75% off",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "cacheReadPerMillion": 0.1,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        },
        {
          "condition": "Cache Read · original",
          "quote": "All prices below are in CNY. | Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "currency": "CNY",
          "cacheReadPerMillion": 0.4,
          "discount": {
            "percent": 75,
            "quote": "Ling-3.1-flash 75% off, Ling-3.0-flash-VL and Ling-3.0-flash 72% off, and Ming-Image-0.1-Design and Ming-Image-0.1-Design-Layer 70% off — on sale now! Original prices will gradually resume after the promotional period ends — please keep an eye on your account balance."
          },
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price"
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "Ling-3.1-flash : Context window up to 1M .",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "560B total (25B active)",
          "quote": "| Ling-3.1-flash | New-generation hybrid reasoning model, purpose-built for everyday office work, long-horizon software development, and complex Agent tasks | 1M | 560B | 25B",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: quote does not state the value"
        },
        {
          "field": "huggingFaceId",
          "value": "inclusionAI/Ling-3.1-flash",
          "quote": "inclusionAI/Ling-3.1-flash · Hugging Face",
          "sourceUrl": "https://huggingface.co/inclusionAI/Ling-3.1-flash",
          "reason": "huggingFaceId <- https://huggingface.co/inclusionAI/Ling-3.1-flash: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "| Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        },
        {
          "field": "pricing",
          "quote": "| Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        },
        {
          "field": "pricing",
          "quote": "| Model | Use Case | Input Price | Unit | Output Price | Unit | Cache Read | Unit | Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input (per 1M tokens) | Output (per 1M tokens) | Cache Read (per 1M tokens) | Ling-3.1-flash | $0.30 $0.075 | $0.90 $0.225 | $0.06 $0.015",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input (per 1M tokens) | Output (per 1M tokens) | Cache Read (per 1M tokens) | Ling-3.1-flash | $0.30 $0.075 | $0.90 $0.225 | $0.06 $0.015",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input (per 1M tokens) | Output (per 1M tokens) | Cache Read (per 1M tokens) | Ling-3.1-flash | $0.30 $0.075 | $0.90 $0.225 | $0.06 $0.015",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "the table row prints several figures for one column and does not say which applies"
        }
      ],
      "note": "Read 3 page(s): docs, hugging-face, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 9 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-sol",
      "familyKey": "gpt61sol",
      "modelId": "or-openai__gpt-6.1-sol",
      "name": "OpenAI: GPT-6.1 Sol",
      "researchedAt": "2026-11-15",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "authority": "vendor",
          "title": "GPT-6.1 Sol Model | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "docs",
          "pageHash": "1983c9804abd3905aacfa5e25cdeed207c50201e55718476dbf06bcdc43df931",
          "pageChars": 3295
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-15",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
        }
      ],
      "facts": [
        {
          "field": "knowledgeCutoff",
          "value": "2026-04-30",
          "quote": "Apr 30, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
        },
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "quote": "GPT-6.1 Sol Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits"
      ],
      "failedPages": [
        {
          "url": "https://openai.com/index/gpt-6.1-sol",
          "error": "HTTP 404"
        }
      ],
      "vendorPricing": [
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · Cached input",
          "cacheReadPerMillion": 0.1
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard",
          "inputPerMillion": 2,
          "outputPerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · 30m write",
          "cacheWritePerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "condition": "Standard · 12h write",
          "cacheWritePerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "condition": "Ultrafast",
          "inputPerMillion": 12,
          "outputPerMillion": 60
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "condition": "Ultrafast · 30m write",
          "cacheWritePerMillion": 15
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "condition": "Ultrafast · 12h write",
          "cacheWritePerMillion": 30
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "condition": "Ultrafast · Cached input",
          "cacheReadPerMillion": 0.6
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · Cached input",
          "cacheReadPerMillion": 0.05
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch",
          "inputPerMillion": 1,
          "outputPerMillion": 5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · 30m write",
          "cacheWritePerMillion": 1.25
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "condition": "Batch · 12h write",
          "cacheWritePerMillion": 2.5
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · Cached input",
          "cacheReadPerMillion": 0.2
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast",
          "inputPerMillion": 4,
          "outputPerMillion": 20
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · 12h write",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "condition": "Fast · 30m write",
          "cacheWritePerMillion": 5
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1050000",
          "quote": "1,050,000 context window",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "contextWindow <- https://developers.openai.com/api/docs/models/gpt-6.1-sol: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "128000",
          "quote": "128,000 max output tokens",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "maxOutputTokens <- https://developers.openai.com/api/docs/models/gpt-6.1-sol: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "Input\n\nText, Image\n\nOutput\n\nText",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "modality <- https://developers.openai.com/api/docs/models/gpt-6.1-sol: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "rateLimits",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "reason": "rate-limits source is vendor/docs, not a vendor rate-limits page"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "200",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "1000",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "250",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "10",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.1, not 10"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "100",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "500",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "125",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "5",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.05, not 5"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "400",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "2000",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "500",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "20",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.2, not 20"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "1200",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "6000",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "1500",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.cacheReadPerMillion",
          "value": "60",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "the page's \"Cached input\" column states 0.6, not 60"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. 1 page(s) could not be read: https://openai.com/index/gpt-6.1-sol. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 22 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-sol-pro",
      "familyKey": "gpt61solpro",
      "modelId": "or-openai__gpt-6.1-sol-pro",
      "name": "OpenAI: GPT-6.1 Sol Pro",
      "researchedAt": "2026-11-19",
      "status": "partial",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "rate-limits",
          "pageHash": "65db1faf670539eb35562b5f68faa852c6ed161d3f37ae0e290b7a563ea3f01c",
          "pageChars": 29305
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-19",
          "kind": "pricing",
          "pageHash": "6ddb18661c3effbf35f631381c80083d38c3d9144d275c4c1501884b457e661a",
          "pageChars": 7796
        }
      ],
      "facts": [],
      "gaps": [
        "parameterSize",
        "knowledgeCutoff",
        "huggingFaceId",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "failedPages": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-sol-pro",
          "error": "HTTP 404"
        },
        {
          "url": "https://openai.com/index/gpt-6.1-sol-pro",
          "error": "HTTP 404"
        }
      ],
      "rejected": [
        {
          "field": "rateLimits",
          "quote": "| Build | Astra, Sol, Terra | 5,000 | 1,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Launch | Astra, Sol, Terra | 10,000 | 4,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "| Grow | Astra, Sol, Terra | 15,000 | 40,000,000",
          "sourceUrl": "https://developers.openai.com/api/docs/guides/rate-limits",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Standard | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 | gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Batch | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.2-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Flex | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25 | gpt-6-luna | $0.05 | $0.25 | $0.005 | $0.0625 | $0.125",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Fast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6.2-astra | $16.00 | $80.00 | $0.80 | $20.00 | $40.00 | gpt-6.2-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ultrafast | | Prompt caching | Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. 2 page(s) could not be read: https://developers.openai.com/api/docs/models/gpt-6.1-sol-pro, https://openai.com/index/gpt-6.1-sol-pro. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 8 candidate(s) rejected."
    }
  ],
  "gapRetryDays": 7
};
