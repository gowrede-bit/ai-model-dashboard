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
  "generatedAt": "2026-11-14T19:38:53.435Z",
  "modelBudget": 6,
  "refreshDays": 30,
  "considered": 45,
  "records": [
    {
      "registryId": "inclusionai/ling-3.2-flash:free",
      "familyKey": "ling32flash",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://developer.ant-ling.com/en/docs/models/ling",
          "authority": "vendor",
          "title": "Ling",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "9135340ac28152c14ce75cf8a3d49b0b7b8c243db4aa0be0643ea8cd277a4cec",
          "pageChars": 18373
        },
        {
          "url": "https://developer.ant-ling.com/en/docs/models/price",
          "authority": "vendor",
          "title": "Pricing",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "64cfb38af200e60bee9f3429720025fad33fe6179a4f820faaadf9bf0473b42f",
          "pageChars": 3518
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "560B total (25B activated)",
          "quote": "Released the latest-generation native multimodal model Ling-3.2-flash, with 560B total parameters, 25B activated parameters, 1M context window, focusing on complex visual understanding, multimodal long-horizon Agent, 3D understanding & interaction, and medical multimodal capabilities.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Ling-3.2-flash : Context window up to 1M , with native multimodal understanding.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "560B total (25B activated)",
          "quote": "With 560B total parameters and 25B activated parameters, it targets complex real-world tasks, focusing on four key capabilities:",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: generic page quote does not name this model"
        },
        {
          "field": "modality",
          "value": "image+text+video->text",
          "quote": "Native support for image, text, and video input : Goes beyond simple image captioning — multimodal information serves as a foundational input for reasoning, enabling deeper cross-modal understanding.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "modality <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "560B total (25B activated)",
          "quote": "Ling-3.1-flash is a hybrid reasoning model in the Ling series, optimized for long-horizon real-world tasks and agent / Agent scenarios. The model has around 560B total parameters, activating about 25B parameters per token; the context window is capped at 1M.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "the context window is capped at 1M.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "124B total (5.5B activated)",
          "quote": "It features 124B total parameters with 5.5B activated per inference, natively supports image, text, and video input, with a 256K token context window.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "with a 256K token context window.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "image+text+video->text",
          "quote": "natively supports image, text, and video input, with a 256K token context window.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "modality <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "124B total (5.1B activated)",
          "quote": "Ling-3.0-flash is the latest-generation cost-effective model in the Ling series, with 124B total parameters, 5.1B activated parameters, a native 256K context window extendable up to 1M.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "a native 256K context window extendable up to 1M.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "7.9B total (1.3B activated)",
          "quote": "Ling-3.0-tiny is a lightweight hybrid reasoning model in the Ling series designed for edge deployment scenarios, with 7.9B total parameters and only 1.3B activated parameters.",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "parameterSize <- https://developer.ant-ling.com/en/docs/models/ling: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "1M context window",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/ling",
          "reason": "contextWindow <- https://developer.ant-ling.com/en/docs/models/ling: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.0-flash-VL | Native multimodal | ¥0.50 ¥0.14 | 1M tokens | ¥1.50 ¥0.42 | 1M tokens | ¥0.10 ¥0.028 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.0-flash | Latest high-speed | ¥0.50 ¥0.14 | 1M tokens | ¥1.50 ¥0.42 | 1M tokens | ¥0.10 ¥0.028 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.1-flash | $0.30 $0.075 | $0.90 $0.225 | $0.06 $0.015",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.0-flash-VL | $0.075 $0.021 | $0.22 $0.062 | $0.015 $0.0042",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Ling-3.0-flash | $0.06 $0.0168 | $0.18 $0.0504 | $0.012 $0.0034",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 18 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-hydrogen",
      "familyKey": "gemini4hydrogen",
      "modelId": "or-google__gemini-4-hydrogen",
      "name": "Google: Gemini 4 Hydrogen",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "authority": "vendor",
          "title": "Gemini 4 Hydrogen - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "c800981e4407db64317c07cd0d8c590782dec40004cb000765f908d6291ef1e5",
          "pageChars": 4507
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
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
      "rejected": [
        {
          "field": "unknown",
          "value": "",
          "quote": "Context window (unified input and output token limit) 1,048,576\n\nMax output 65,536 (default synchronous) / up to 1,048,576 (with [long decode](/docs/long-decode))",
          "sourceUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
          "reason": "unknown <- https://aistudio.google.com/docs/models/gemini-4-hydrogen: not a model-intrinsic field"
        },
        {
          "field": "pricing",
          "quote": "Input price\nFree of charge\n$1.50\n\nOutput price (including thinking tokens)\nFree of charge\n$7.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nNot available\n$0.75\n\nOutput price (including thinking tokens)\nNot available\n$3.75",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nNot available\n$0.75\n\nOutput price (including thinking tokens)\nNot available\n$3.75",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nFree of charge\n$2.70\n\nOutput price (including thinking tokens)\nFree of charge\n$13.50",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "baidu/ernie-5.5-flash-preview:free",
      "familyKey": "ernie55flash",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "name": "Baidu: ERNIE-5.5-Flash-Preview (free)",
      "researchedAt": "2026-11-12",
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
      "registryId": "baidu/ernie-light-dt-1.0-intl",
      "familyKey": "ernielightdt10intl",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "name": "Baidu: ERNIE-Light-DT-1.0",
      "researchedAt": "2026-11-14",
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
      "rejected": [],
      "note": "No fetchable official page was found; nothing is guessed. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-4-carbon",
      "familyKey": "gemini4carbon",
      "modelId": "or-google__gemini-4-carbon",
      "name": "Google: Gemini 4 Carbon",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-carbon",
          "authority": "vendor",
          "title": "Gemini 4 Carbon - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "ded7f78126da9e9d71faf6d34cdcd49579cdfee39c082600b053a5cda5a77319",
          "pageChars": 4466
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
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
          "field": "pricing",
          "quote": "Input price\nNot available\n$2.00 through November 30, 2026.\n$4.00 starting December 1, 2026.\n\nOutput price (including thinking tokens)\nNot available\n$10.00 through November 30, 2026.\n$20.00 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nNot available\n$1.00 through November 30, 2026.\n$2.00 starting December 1, 2026.\n\nOutput price (including thinking tokens)\nNot available\n$5.00 through November 30, 2026.\n$10.00 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nNot available\n$1.00 through November 30, 2026.\n$2.00 starting December 1, 2026.\n\nOutput price (including thinking tokens)\nNot available\n$5.00 through November 30, 2026.\n$10.00 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Input price\nNot available\n$3.60 through November 30, 2026.\n$7.20 starting December 1, 2026.\n\nOutput price (including thinking tokens)\nNot available\n$18.00 through November 30, 2026.\n$36.00 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "nex-agi/nex-n2.6",
      "familyKey": "nexn26",
      "modelId": "or-nex-agi__nex-n2.6",
      "name": "Nex AGI: Nex-N2.6",
      "researchedAt": "2026-11-14",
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
      "registryId": "anthropic/claude-fable-5.2",
      "familyKey": "claudefable52",
      "modelId": "or-anthropic__claude-fable-5.2",
      "name": "Anthropic: Claude Fable 5.2",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "authority": "vendor",
          "title": "Claude Fable 5.2 - Claude Platform Docs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "6468961456c0676cfc8958ca78cb20eb19f9a10b951a3ade31949c4a2d794fa9",
          "pageChars": 5205
        },
        {
          "url": "https://platform.claude.com/docs/en/api/rate-limits",
          "authority": "vendor",
          "title": "Rate limits - Claude Platform Docs",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "da065650279229931d7115556be5bfa575f98cfbec60e0c33c6b2105df3fd63a",
          "pageChars": 23654
        },
        {
          "url": "https://platform.claude.com/docs/en/about-claude/pricing",
          "authority": "vendor",
          "title": "Pricing - Claude Platform Docs",
          "readAt": "2026-11-14",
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
          "quote": "| Model | Batch tokens | Name | Input | Output | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $4 / MTok | $20 / MTok",
          "inputPerMillion": 4,
          "outputPerMillion": 20,
          "condition": "Batch tokens"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "inputPerMillion": 8,
          "outputPerMillion": 40,
          "condition": "Base tokens"
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "5m writes",
          "cacheWritePerMillion": 10
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "1h writes",
          "cacheWritePerMillion": 16
        },
        {
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "condition": "Hits and refreshes",
          "cacheReadPerMillion": 0.2
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context window 1M tokens",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "reason": "contextWindow <- https://platform.claude.com/docs/en/models/fable-5-2/overview: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "131072",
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
          "field": "pricing.cacheWritePerMillion",
          "value": "10",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "the page's \"1h writes\" column states 16, not 10"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "16",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "the page's \"5m writes\" column states 10, not 16"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "10",
          "quote": "| Model | Base tokens | Prompt caching | Name | Input | Output | 5m writes | 1h writes | Hits and refreshes | Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "the page's \"1h writes\" column states 16, not 10"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 7 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-ember",
      "familyKey": "museember",
      "modelId": "or-meta__muse-ember",
      "name": "Meta: Muse Ember",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-ember",
          "authority": "vendor",
          "title": "Muse Ember | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "ac21e5ed21808c443cda9ba25e264b01365d29e656a0ef7b2a6fc8779bb3cbb3",
          "pageChars": 6351
        },
        {
          "url": "https://dev.meta.ai/docs/muse-ember",
          "authority": "vendor",
          "title": "Muse Ember - Meta Model API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "48c62e3d2ab7e5e250387a3fd6ffe773e8d0eb0998fe7331b022915806ae755a",
          "pageChars": 3513
        },
        {
          "url": "https://dev.meta.ai/models/muse-ember",
          "authority": "vendor",
          "title": "Muse Ember | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "ac21e5ed21808c443cda9ba25e264b01365d29e656a0ef7b2a6fc8779bb3cbb3",
          "pageChars": 6351
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://dev.meta.ai/docs/muse-ember",
          "quote": "Muse Ember - Meta Model API",
          "sourceUrl": "https://dev.meta.ai/docs/muse-ember"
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
          "field": "unknown",
          "value": "",
          "quote": "Context window | 1,048,576 tokens\n| Max output | 524,288 tokens",
          "sourceUrl": "https://dev.meta.ai/docs/muse-ember",
          "reason": "unknown <- https://dev.meta.ai/docs/muse-ember: not a model-intrinsic field"
        }
      ],
      "note": "Read 3 page(s): docs, docs, docs. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 1 candidate(s) rejected."
    },
    {
      "registryId": "thinkingmachines/inkling-2-small",
      "familyKey": "inkling2small",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://thinkingmachines.ai/news/inkling-2-small/",
          "authority": "vendor",
          "title": "Introducing Inkling 2 Small - Thinking Machines Lab",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "ba5625209c6b4fac5de6c8eed368f71ab267394d5ab67ef12b42f37ec5609c17",
          "pageChars": 58460
        },
        {
          "url": "https://huggingface.co/thinkingmachines/Inkling-2-Small",
          "authority": "vendor",
          "title": "thinkingmachines/Inkling-2-Small · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "7210acf302605191e3cdfc67147aadedf05121ddc246b4ff4e1e874b755b25ee",
          "pageChars": 83846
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
          "value": "image->text",
          "quote": "supports image inputs and variable effort.",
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
          "quote": "Inkling 2 Small’s weights are now available for download on HuggingFace .",
          "sourceUrl": "https://thinkingmachines.ai/news/inkling-2-small",
          "reason": "huggingFaceId <- https://thinkingmachines.ai/news/inkling-2-small: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "liquid/lfm-3-1.7b",
      "familyKey": "lfm317b",
      "modelId": "or-liquid__lfm-3-1.7b",
      "name": "LiquidAI: LFM3-1.7B",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.liquid.ai/lfm/models/complete-library",
          "authority": "vendor",
          "title": "Liquid Foundation Models - Liquid AI Docs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e811b7768bda61ca9468377d41257982466d0f85a32e8c5a8b87b84634af1e96",
          "pageChars": 6277
        },
        {
          "url": "https://www.liquid.ai/",
          "authority": "vendor",
          "title": "Liquid AI | Device-native foundation models.",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e28d1a2f03bc3aba46200593e6081fe632510f3142fb2659fc6b512d213349c5",
          "pageChars": 6042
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
      "rejected": [
        {
          "field": "contextWindow",
          "value": "262144",
          "quote": "Context length depends on the model: 32K tokens for most text, vision, audio, and omni models, 256K for LFM3-1.7B, 128K for LFM3-VL-2B, LFM2.5-8B-A1B, d1-2B, and d1-omni-2B, 131K for LFM2.5-24B-A2B, 8K for the LFM2.5 encoders, and 16K for d1-omni-600M.",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/complete-library",
          "reason": "contextWindow <- https://docs.liquid.ai/lfm/models/complete-library: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 1 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-omni-1.2-flash",
      "familyKey": "geminiomni12flash",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "name": "Google: Gemini Omni 1.2 Flash",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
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
          "field": "modality",
          "value": "text+image+video->text+video",
          "quote": "Our next-generation video generation and editing model supporting up to 15 seconds of video generation and editing with native audio, now generally available to developers on the paid tier of the Gemini API.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->text+video",
          "quote": "Billing is based on total output token consumption, calculated at a rate of 5,792 tokens per second of 720p video. Under Standard pricing ($12.00 per 1M tokens), this equates to an effective price of approximately $0.07 per second (~$0.70 for a 10s clip, ~$1.04 for a 15s clip; $0.023/s for 360p at 1,931 tokens/s; $0.104/s for 1080p with upsampling at 8,688 tokens/s; and $0.209/s for 4K with upsampling at 17,376 tokens/s).",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->text+video",
          "quote": "Billing is based on total output token consumption, calculated at a rate of 5,792 tokens per second of 720p video. Under Standard pricing, this equates to an effective price of approximately $0.10 per second.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "modality <- https://aistudio.google.com/docs/pricing?auto_signin=false: registry or catalogue already states this field"
        },
        {
          "field": "rateLimits",
          "quote": "Usage tier Requests per minute (RPM) Requests per day (RPD) --- Free Not supported Not supported",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Usage tier Requests per minute (RPM) Requests per day (RPD) --- Free Not supported Not supported --- Tier 1 8 40",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Usage tier Requests per minute (RPM) Requests per day (RPD) --- Free Not supported Not supported --- Tier 1 8 40 --- Tier 2 16 200",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "rateLimits",
          "quote": "Usage tier Requests per minute (RPM) Requests per day (RPD) --- Free Not supported Not supported --- Tier 1 8 40 --- Tier 2 16 200 --- Tier 3 40 2,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Input price Not available $1.50 (text / image / video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $12.00 (video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Output price (including thinking tokens) Not available $9.00 (text) $17.50 (video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. Extractor: gemini-2.5-flash-lite. 0 fact(s) verified, 10 candidate(s) rejected."
    },
    {
      "registryId": "kt/midm-k-3.0-pro",
      "familyKey": "midmk30pro",
      "modelId": "or-kt__midm-k-3.0-pro",
      "name": "KT: Mi:dm K 3.0 Pro",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://tokenfactory.kt.com/models/kt/midm-k-3.0-pro",
          "authority": "vendor",
          "title": "Mi:dm K 3.0 Pro | KT 토큰팩토리",
          "readAt": "2026-11-14",
          "kind": "docs",
          "kinds": [
            "docs",
            "pricing"
          ],
          "pageHash": "f2aef07280b25cdacc1ad05fe84aa6a74adc3467d9ef45c52340aa1b8d331ac8",
          "pageChars": 1354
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
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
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
          "field": "pricing",
          "quote": "## Gemini Omni 1.1 Flash\n\n{% two-column-layout %}\n{% left-column class=\"center-vertically\" %}\n[gemini-omni-1.1-flash](/docs/models/gemini-omni-flash#gemini-omni-1.1-flash)\n\n{% /left-column %}\n\n{% right-column class=\"center-vertically right-align\" %}\n{% button href=\"https://aistudio.google.com/prompts/new_chat?model=gemini-omni-1.2-flash\" variant=\"ais\" %}\nTry it in Google AI Studio\n\n{% /button %}\n\n{% /right-column %}\n\n{% /two-column-layout %}\n\n{% hr /%}\n\nPrevious generation video generation and editing model. Effective December 3,\n2026, all API requests to gemini-omni-1.1-flash automatically route to\n[gemini-omni-1.2-flash](/docs/models/gemini-omni-flash#gemini-omni-1.2-flash)\nand are billed at gemini-omni-1.2-flash rates.\n\n{% tabs %}\n{% tab title=\"Standard\" %}\n{% table %}\nFeature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nInput price\nNot available\n$1.50 (text / image / video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "## Gemini Omni 1.1 Flash\n\n{% two-column-layout %}\n{% left-column class=\"center-vertically\" %}\n[gemini-omni-1.1-flash](/docs/models/gemini-omni-flash#gemini-omni-1.1-flash)\n\n{% /left-column %}\n\n{% right-column class=\"center-vertically right-align\" %}\n{% button href=\"https://aistudio.google.com/prompts/new_chat?model=gemini-omni-1.2-flash\" variant=\"ais\" %}\nTry it in Google AI Studio\n\n{% /button %}\n\n{% /right-column %}\n\n{% /two-column-layout %}\n\n{% hr /%}\n\nPrevious generation video generation and editing model. Effective December 3,\n2026, all API requests to gemini-omni-1.1-flash automatically route to\n[gemini-omni-1.2-flash](/docs/models/gemini-omni-flash#gemini-omni-1.2-flash)\nand are billed at gemini-omni-1.2-flash rates.\n\n{% tabs %}\n{% tab title=\"Standard\" %}\n{% table %}\nFeature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price (including thinking tokens)\nNot available\n$9.00 (text)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "## Gemini Omni 1.1 Flash\n\n{% two-column-layout %}\n{% left-column class=\"center-vertically\" %}\n[gemini-omni-1.1-flash](/docs/models/gemini-omni-flash#gemini-omni-1.1-flash)\n\n{% /left-column %}\n\n{% right-column class=\"center-vertically right-align\" %}\n{% button href=\"https://aistudio.google.com/prompts/new_chat?model=gemini-omni-1.2-flash\" variant=\"ais\" %}\nTry it in Google AI Studio\n\n{% /button %}\n\n{% /right-column %}\n\n{% /two-column-layout %}\n\n{% hr /%}\n\nPrevious generation video generation and editing model. Effective December 3,\n2026, all API requests to gemini-omni-1.1-flash automatically route to\n[gemini-omni-1.2-flash](/docs/models/gemini-omni-flash#gemini-omni-1.2-flash)\nand are billed at gemini-omni-1.2-flash rates.\n\n{% tabs %}\n{% tab title=\"Standard\" %}\n{% table %}\nFeature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price (including thinking tokens)\nNot available\n$9.00 (text)\n$17.50 (video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "ricursiveai/ripple-65b-preview",
      "familyKey": "ripple65b",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "name": "Ricursive: Ripple 65B Preview",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://www.ricursive.com/",
          "authority": "vendor",
          "title": "Recursive Self-Improvement via AI for Chip Design & Chip Design for AI - Ricursive Intelligence",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "8abfe33100e662d2e53a92cd2c5ad11730ed4c098d91b3be859a217d7009d4ed",
          "pageChars": 1379
        },
        {
          "url": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "authority": "vendor",
          "title": "ricursiveAI/Ripple-65B-Preview · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "efe69faf85fcc941f2281f44fd2dd3a54ebed9772cce56c1f5e60b7bc052f245",
          "pageChars": 27332
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "65B",
          "quote": "Ricursive Intelligence introduces Ripple-65B Preview , a 65B parameter dense Transformer model pretrained on 12 trillion tokens with support for up to 1Mi (1,048,576 tokens) of context.",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview"
        }
      ],
      "gaps": [
        "knowledgeCutoff",
        "officialDocUrl",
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
          "quote": "ricursiveAI/Ripple-65B-Preview · Hugging Face",
          "sourceUrl": "https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
          "reason": "huggingFaceId <- https://huggingface.co/ricursiveAI/Ripple-65B-Preview: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "tencent/hy4",
      "familyKey": "hy4",
      "modelId": "or-tencent__hy4",
      "name": "Tencent: Hy4",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://cloud.tencent.com/document/product/1729",
          "authority": "vendor",
          "title": "腾讯混元大模型简介_腾讯混元大模型购买指南_腾讯混元大模型操作指南-腾讯云",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "b64a2603d66b9eb7001cad9d8fc12d9478ee29874b66a30eb6a3ed38d8f0de80",
          "pageChars": 914
        },
        {
          "url": "https://cloud.tencent.com/document/product/1729/97731",
          "authority": "vendor",
          "title": "腾讯混元大模型 混元生文计费概述_腾讯云",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "46396512169283e913190ff4dc1a0fc4deea9eb46c4fc4f77c5536b1904bf843",
          "pageChars": 2559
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
      "rejected": [
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-26",
          "quote": "最近更新时间： 2026-06-26 10:56:00",
          "sourceUrl": "https://cloud.tencent.com/document/product/1729/97731",
          "reason": "knowledgeCutoff <- https://cloud.tencent.com/document/product/1729/97731: generic page quote does not name this model"
        },
        {
          "field": "pricing",
          "reason": "10 conditions offered; only the first 8 were kept"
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
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-2.5-flash-lite. 0 fact(s) verified, 10 candidate(s) rejected."
    },
    {
      "registryId": "motif-technologies/motif-3",
      "familyKey": "motif3",
      "modelId": "or-motif-technologies__motif-3",
      "name": "Motif Technologies: Motif 3",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://huggingface.co/Motif-Technologies/Motif-3",
          "authority": "vendor",
          "title": "Motif-Technologies/Motif-3 · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "f4e1ad3cfc98815b1bb2bb4480f03d6945c421bdded7368c943b9f71dac024f4",
          "pageChars": 56455
        },
        {
          "url": "https://huggingface.co/Motif-Technologies/Motif-3",
          "authority": "vendor",
          "title": "Motif-Technologies/Motif-3 · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "f4e1ad3cfc98815b1bb2bb4480f03d6945c421bdded7368c943b9f71dac024f4",
          "pageChars": 56455
        },
        {
          "url": "https://huggingface.co/Motif-Technologies/Motif-3/blob/main/README.md",
          "authority": "vendor",
          "title": "README.md · Motif-Technologies/Motif-3 at main",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "358ce93ae859f32f8785d29c6ddb14a857f919758ea1b6d272a794a0c94b4cc4",
          "pageChars": 23511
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
      "rejected": [
        {
          "field": "huggingFaceId",
          "value": "Motif-Technologies/Motif-3",
          "quote": "id: \"Motif-Technologies/Motif-3\"",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3",
          "reason": "huggingFaceId <- https://huggingface.co/Motif-Technologies/Motif-3: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2026-08-07",
          "quote": "createdAt:\"2026-08-07T05:28:34.000Z\"",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3",
          "reason": "releaseDate <- https://huggingface.co/Motif-Technologies/Motif-3: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text->text",
          "quote": "pipeline_tag:\"text-generation\"",
          "sourceUrl": "https://huggingface.co/Motif-Technologies/Motif-3",
          "reason": "modality <- https://huggingface.co/Motif-Technologies/Motif-3: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): hugging-face, hugging-face, hugging-face. Extractor: gemini-2.5-flash-lite. 0 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "z-ai/glm-5.3-flashx-legal",
      "familyKey": "glm53flashxlegal",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "name": "Z.ai: GLM 5.3 FlashX Legal",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.z.ai/guides/overview/pricing",
          "authority": "vendor",
          "title": "Pricing - Overview - Z.AI DEVELOPER DOCUMENT",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "205fbfe5f4b3d50f2e047119535e16bc4b4ad8d7a0a49a68864e33779ed391c1",
          "pageChars": 2642
        },
        {
          "url": "https://z.ai/model-api",
          "authority": "vendor",
          "title": "Z.ai API Platform — Start building with GLM-5.3",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "b0452cafcc96d15204bb34917cc2cf9f8605ae35b8409c51fcb1bc5137c0736f",
          "pageChars": 2391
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
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Long Context\nUp to 1M tokens",
          "sourceUrl": "https://z.ai/model-api",
          "reason": "contextWindow <- https://z.ai/model-api: registry or catalogue already states this field"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://docs.z.ai/guides/overview/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "particle-ai/particle-1",
      "familyKey": "particle1",
      "modelId": "or-particle-ai__particle-1",
      "name": "Particle AI: Particle-1",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.particle.ai/models",
          "authority": "vendor",
          "title": "Model catalog - Particle API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "9735a690c92337006e70fcfab69d1469a2d3bd9b0eadb879930fb5273d5cf0e0",
          "pageChars": 5196
        },
        {
          "url": "https://docs.particle.ai/usage-billing",
          "authority": "vendor",
          "title": "Usage & billing - Particle API",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "104ac7c182d1bf2184e254469451fe4a343eeeba6775f55d6c4b35955875de97",
          "pageChars": 8334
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
        }
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Three production models, all OpenAI-compatible, all with a 1,048,576-token context window.",
          "sourceUrl": "https://docs.particle.ai/models",
          "reason": "contextWindow <- https://docs.particle.ai/models: registry or catalogue already states this field"
        },
        {
          "field": "pricing.cacheWritePerMillion",
          "value": "0.03",
          "quote": "| Model | Input (uncached) | Cached input | Output | particle-1 | $0.25 | $0.03 | $1.00",
          "sourceUrl": "https://docs.particle.ai/usage-billing",
          "reason": "\"Cached input\" is a cache read rate; stored as cacheReadPerMillion"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-terra",
      "familyKey": "gpt61terra",
      "modelId": "or-openai__gpt-6.1-terra",
      "name": "OpenAI: GPT-6.1 Terra",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "authority": "vendor",
          "title": "GPT-6.1 Terra Model | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "bde8ca937ebcf3f73418be6e0925072cc38b6c39521f9f467ca7f0f96844c0d6",
          "pageChars": 3440
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
          "quote": "GPT-6.1 Terra Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-01",
          "quote": "Jun 01, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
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
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 | gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 | gpt-6.1-terra | $0.50 | $2.50 | $0.025 | $0.625 | $1.25",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00 | gpt-6.1-terra | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 9 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-terra-pro",
      "familyKey": "gpt61terrapro",
      "modelId": "or-openai__gpt-6.1-terra-pro",
      "name": "OpenAI: GPT-6.1 Terra Pro",
      "researchedAt": "2026-11-14",
      "status": "extraction-failed",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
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
      "rejected": [],
      "note": "Read 2 page(s): rate-limits, pricing. Extractor failed: gemini-3.1-flash-lite-preview: HTTP 503. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "moonshotai/kimi-k3.1-pro",
      "familyKey": "kimik31pro",
      "modelId": "or-moonshotai__kimi-k3.1-pro",
      "name": "MoonshotAI: Kimi K3.1 Pro",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://platform.kimi.ai/docs/pricing/chat",
          "authority": "secondary",
          "title": "Model Inference Pricing - Kimi API Platform",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "8916ef1739cb170e263ebc8e1c397ae53d9cfea52ddd4e99872ac8ba61dacdaa",
          "pageChars": 2834
        },
        {
          "url": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "authority": "vendor",
          "title": "moonshotai/Kimi-K3.1-Pro · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "e9b912d6091ab22c7a6ffb784c51b796e2eaf5abdd51e376c4c65595da8aeadf",
          "pageChars": 19618
        },
        {
          "url": "https://platform.kimi.ai/docs/get-your-api-key",
          "authority": "secondary",
          "title": "Quickstart - Kimi API Platform",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "4884088535c5419086ce26a1b798567b3cebadaa6c6322a5abdb0f7ea245cc44",
          "pageChars": 7297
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
        },
        {
          "field": "modality",
          "value": "text+image->text",
          "quote": "| Modality\n| Text, Image",
          "sourceUrl": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "reason": "modality <- https://huggingface.co/moonshotai/Kimi-K3.1-Pro: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "moonshotai/Kimi-K3.1-Pro",
          "quote": "docker model run hf.co/moonshotai/Kimi-K3.1-Pro",
          "sourceUrl": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
          "reason": "huggingFaceId <- https://huggingface.co/moonshotai/Kimi-K3.1-Pro: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): pricing, hugging-face, docs. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "recursive/flint-v1.0:free",
      "familyKey": "flintv10",
      "modelId": "or-recursive__flint-v1.0",
      "name": "Recursive: Flint (free)",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://recursive.com/updates/introducing-recursive-flint",
          "authority": "vendor",
          "title": "Introducing Flint - Recursive",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "ec710638761bec8c97eb545ebe8bf210995d2abb7a8d4dbec7315702fe10a775",
          "pageChars": 9576
        },
        {
          "url": "https://docs.recursive.com/models/flint",
          "authority": "vendor",
          "title": "Using Flint locally - Recursive",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "637243c4a0f93c2a907e9631ded70b9bd8bd8223828125396aba8a8870403a7f",
          "pageChars": 2322
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://recursive.com/updates/introducing-recursive-flint",
          "quote": "Introducing Flint - Recursive",
          "sourceUrl": "https://recursive.com/updates/introducing-recursive-flint"
        },
        {
          "field": "parameterSize",
          "value": "40 billion total parameters",
          "quote": "Flint has 40 billion total parameters and activates just 2.5 billion per token.",
          "sourceUrl": "https://recursive.com/updates/introducing-recursive-flint"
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
          "value": "262144",
          "quote": "The hosted Flint configuration uses a 262,144-token context window , with an output budget of up to 65,536 tokens .",
          "sourceUrl": "https://docs.recursive.com/models/flint",
          "reason": "contextWindow <- https://docs.recursive.com/models/flint: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
          "quote": "The hosted Flint configuration uses a 262,144-token context window , with an output budget of up to 65,536 tokens .",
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
      "note": "Read 2 page(s): docs, docs. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "minimax/minimax-m3.1-flash",
      "familyKey": "minimaxm31flash",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "name": "MiniMax: MiniMax M3.1 Flash",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://platform.minimax.cn/docs/pricing/overview",
          "authority": "secondary",
          "title": "定价概览 - MiniMax 开放平台文档中心",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "0bfa07705511741129bf6c484281da5e3b77e1092e4df7f4a92053e5665255b5",
          "pageChars": 9099
        },
        {
          "url": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "authority": "vendor",
          "title": "MiniMaxAI/MiniMax-M3.1-Flash · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "0d437d6842c849aed3afeebd88e14c3b6914e368123561f1e6cfeb9b37a61a8a",
          "pageChars": 76814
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
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1000000",
          "quote": "It supports text, image, and video inputs with a context window of up to 1M tokens .",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "contextWindow <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video->text",
          "quote": "Inputs / output: Text, image, and video inputs; text output",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "modality <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "Approximately 428B total; 23B activated per token",
          "quote": "Parameters: Approximately 428B total; 23B activated per token",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "parameterSize <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: generic page quote does not name this model"
        },
        {
          "field": "huggingFaceId",
          "value": "MiniMaxAI/MiniMax-M3.1-Flash",
          "quote": "MiniMaxAI/MiniMax-M3.1-Flash · Hugging Face",
          "sourceUrl": "https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
          "reason": "huggingFaceId <- https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): pricing, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "deepseek/deepseek-v4.1-flash-1017",
      "familyKey": "deepseekv41flash1017",
      "modelId": "or-deepseek__deepseek-v4.1-flash-1017",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://api-docs.deepseek.com/quick_start/pricing/",
          "authority": "vendor",
          "title": "Models & Pricing | DeepSeek API Docs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "9fcbd6af0654fb6d3b6b338a5e1e8fe7dd9e3a884acbaa67e1e7ddef91984aee",
          "pageChars": 3293
        },
        {
          "url": "https://api-docs.deepseek.com/quick_start/rate_limit/",
          "authority": "vendor",
          "title": "Rate Limit & Isolation | DeepSeek API Docs",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "827fc1d1d6bbfcef73fd75a8498cb30cf11cae7cd69050b3611e82af32d99258",
          "pageChars": 4040
        },
        {
          "url": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "authority": "vendor",
          "title": "deepseek-ai/DeepSeek-V4.1-Flash-1017 · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "9531bce3b313653edd6c065f685b6aacef1872460caa6534a46fcdc0e02b2543",
          "pageChars": 112283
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
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        },
        {
          "field": "pricing",
          "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing",
          "reason": "pricing source is vendor/docs, not a vendor pricing page"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 9 candidate(s) rejected."
    },
    {
      "registryId": "elorian/glimpse",
      "familyKey": "glimpse",
      "modelId": "or-elorian__glimpse",
      "name": "Elorian: Glimpse",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://elorian.ai/blog/introducing-glimpse",
          "authority": "vendor",
          "title": "Introducing Glimpse — Elorian",
          "readAt": "2026-11-14",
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
      "note": "Read 1 page(s): docs. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "prism-ml/ternary-bonsai-2-9b",
      "familyKey": "ternarybonsai29b",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "name": "PrismML: Ternary Bonsai 2 9B",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://docs.prismml.com/models/bonsai-2-9b",
          "authority": "vendor",
          "title": "Ternary Bonsai 2 9B - Bonsai",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "a34f964751b6aae42a110fc81c9a4c33ad2c6796aa87edb52e909b1f27fd1bbb",
          "pageChars": 10229
        },
        {
          "url": "https://prismml.com/news/bonsai-2-family",
          "authority": "vendor",
          "title": "PrismML — Introducing Ternary Bonsai 2 2B, 4B, and 9B: Bringing Local Agents to Everyday Devices",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "984cf4d54bace21a87f52ea83f4eacc59dd1b55f88d3d462ec025a2931532807",
          "pageChars": 9816
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://docs.prismml.com/models/bonsai-2-9b",
          "quote": "Ternary Bonsai 2 9B - Bonsai",
          "sourceUrl": "https://docs.prismml.com/models/bonsai-2-9b"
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
        },
        {
          "field": "releaseDate",
          "value": "2026-10-15",
          "quote": "October 15, 2026",
          "sourceUrl": "https://prismml.com/news/bonsai-2-family",
          "reason": "releaseDate <- https://prismml.com/news/bonsai-2-family: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "reflection/beam-1.0-501b-a23b",
      "familyKey": "beam10501ba23b",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "name": "Reflection: Beam 1.0 501B A23B",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://reflection.ai/beam-model-card",
          "authority": "vendor",
          "title": "Beam Model Card — Reflection",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "0f20f7f795659375dca01d7612eab0d01be5eb86f474ccc162c649084da3abf1",
          "pageChars": 7640
        },
        {
          "url": "https://huggingface.co/reflection/Beam-1.0-501B-A23B",
          "authority": "vendor",
          "title": "reflection/Beam-1.0-501B-A23B · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "4731aba7190c1af5c7d071089cd11e26dd2869caf4ede957c1e0fd50b836982d",
          "pageChars": 129625
        }
      ],
      "facts": [
        {
          "field": "parameterSize",
          "value": "501B total (23B active)",
          "quote": "Beam is a sparse Mixture-of-Experts model with 501 billion total parameters, 23 billion active, built for coding, reasoning, and agentic workloads.",
          "sourceUrl": "https://reflection.ai/beam-model-card"
        }
      ],
      "gaps": [
        "officialDocUrl",
        "vendorRateLimits",
        "vendorPricing"
      ],
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "It supports a context window of 1M tokens and was developed predominantly for English.",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "contextWindow <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        },
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "Context Length | 1M",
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
          "field": "modality",
          "value": "text->text",
          "quote": "Supported Modalities | Text",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "modality <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-06-30",
          "quote": "Knowledge cutoff | June 30, 2026",
          "sourceUrl": "https://reflection.ai/beam-model-card",
          "reason": "knowledgeCutoff <- https://reflection.ai/beam-model-card: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, hugging-face. Extractor: gemini-2.5-flash-lite. 1 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-spark-open",
      "familyKey": "musesparkopen",
      "modelId": "or-meta__muse-spark-open",
      "name": "Meta: Muse Spark Open",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-spark-open",
          "authority": "vendor",
          "title": "Muse Spark Open | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "7cccb55f556749f0afd5b8d5cbc2b89b39663194dd8ef64878dbffbd0a018ff6",
          "pageChars": 3340
        },
        {
          "url": "https://dev.meta.ai/docs/muse-spark-open",
          "authority": "vendor",
          "title": "Muse Spark Open - Meta Model API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "121503aeb9a5b026f88957e01461bf12154d9e96500af4ef6b1d500bd0a0a2ca",
          "pageChars": 2736
        },
        {
          "url": "https://dev.meta.ai/models/muse-spark-open",
          "authority": "vendor",
          "title": "Muse Spark Open | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "7cccb55f556749f0afd5b8d5cbc2b89b39663194dd8ef64878dbffbd0a018ff6",
          "pageChars": 3340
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
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
          "quote": "| Muse Spark Open | 816B total, 42B active | Sparse mixture of experts, multimodal (text, image, audio, and video input; text output) | 1,048,576 tokens",
          "sourceUrl": "https://dev.meta.ai/docs/muse-spark-open",
          "reason": "contextWindow <- https://dev.meta.ai/docs/muse-spark-open: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "816B total, 42B active",
          "quote": "| Muse Spark Open | 816B total, 42B active | Sparse mixture of experts, multimodal (text, image, audio, and video input; text output) | 1,048,576 tokens",
          "sourceUrl": "https://dev.meta.ai/docs/muse-spark-open",
          "reason": "parameterSize <- https://dev.meta.ai/docs/muse-spark-open: quote does not state the value"
        },
        {
          "field": "modality",
          "value": "text+image+audio+video->text",
          "quote": "| Muse Spark Open | 816B total, 42B active | Sparse mixture of experts, multimodal (text, image, audio, and video input; text output) | 1,048,576 tokens",
          "sourceUrl": "https://dev.meta.ai/docs/muse-spark-open",
          "reason": "modality <- https://dev.meta.ai/docs/muse-spark-open: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, docs, docs. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 3 candidate(s) rejected."
    },
    {
      "registryId": "moondream/moondream3-preview",
      "familyKey": "moondream3",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://moondream.ai/blog/moondream-3-preview",
          "authority": "vendor",
          "title": "Moondream 3 Preview: Frontier-level reasoning at a blazing speed | Moondream",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "75d0cf8bb0aac25437b3e4f0f71c2cede597fc0e9071fdecdf3cfd64e64b03ac",
          "pageChars": 8749
        },
        {
          "url": "https://moondream.ai/pricing",
          "authority": "vendor",
          "title": "Pricing | Moondream",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "2b756e9ed6d74a76dceecf5179318c954504c4ddf72370f6293bc48d48a46d00",
          "pageChars": 2318
        },
        {
          "url": "https://huggingface.co/moondream/moondream3-preview",
          "authority": "vendor",
          "title": "moondream/moondream3-preview · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "4551ead4860f28a200bcb80917283a94d92dd2f003ac29fe41e6accbda77c635",
          "pageChars": 11366
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://moondream.ai/blog/moondream-3-preview",
          "quote": "Moondream 3 Preview: Frontier-level reasoning at a blazing speed | Moondream",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-preview"
        },
        {
          "field": "parameterSize",
          "value": "9B MoE, 2B active",
          "quote": "It's a new architecture of 9B MoE, with 2B active params.",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-preview"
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
          "value": "32768",
          "quote": "One final detail however: we grew the context length from 2k to 32k, making Moondream much better at understanding and producing more complex queries and answers.",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-preview",
          "reason": "contextWindow <- https://moondream.ai/blog/moondream-3-preview: registry or catalogue already states this field"
        },
        {
          "field": "releaseDate",
          "value": "2025-09-18",
          "quote": "Moondream\nSeptember 18, 2025 6 min read",
          "sourceUrl": "https://moondream.ai/blog/moondream-3-preview",
          "reason": "releaseDate <- https://moondream.ai/blog/moondream-3-preview: registry or catalogue already states this field"
        },
        {
          "field": "huggingFaceId",
          "value": "moondream/moondream3-preview",
          "quote": "moondream / \n\nmoondream3-preview",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview",
          "reason": "huggingFaceId <- https://huggingface.co/moondream/moondream3-preview: registry or catalogue already states this field"
        },
        {
          "field": "parameterSize",
          "value": "9B total, 2B active",
          "quote": "Moondream 3 (Preview) is an vision language model with a mixture-of-experts architecture (9B total parameters, 2B active).",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview",
          "reason": "parameterSize <- https://huggingface.co/moondream/moondream3-preview: generic page quote does not name this model"
        },
        {
          "field": "contextWindow",
          "value": "32768",
          "quote": "Usable context length increased to 32K, with a custom efficient SuperBPE tokenizer",
          "sourceUrl": "https://huggingface.co/moondream/moondream3-preview",
          "reason": "contextWindow <- https://huggingface.co/moondream/moondream3-preview: registry or catalogue already states this field"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "300",
          "quote": "Moondream 3 Preview — Real-time $0.30 / 1M input tokens $2.50 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "2500",
          "quote": "Moondream 3 Preview — Real-time $0.30 / 1M input tokens $2.50 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing",
          "quote": "Moondream 3 Preview — Real-time $0.30 / 1M input tokens $2.50 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote states no numeric price"
        },
        {
          "field": "pricing.inputPerMillion",
          "value": "150",
          "quote": "Moondream 3 Preview — Batch $0.15 / 1M input tokens $1.25 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing.outputPerMillion",
          "value": "1250",
          "quote": "Moondream 3 Preview — Batch $0.15 / 1M input tokens $1.25 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote does not state this number"
        },
        {
          "field": "pricing",
          "quote": "Moondream 3 Preview — Batch $0.15 / 1M input tokens $1.25 / 1M output tokens",
          "sourceUrl": "https://moondream.ai/pricing",
          "reason": "pricing quote states no numeric price"
        }
      ],
      "note": "Read 3 page(s): docs, pricing, hugging-face. Extractor: gemini-2.5-flash-lite. 2 fact(s) verified, 11 candidate(s) rejected."
    },
    {
      "registryId": "moondream/moondream3.1-9b-a2b",
      "familyKey": "moondream319ba2b",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "name": "Moondream: Moondream 3.1",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://moondream.ai/blog/moondream-3-1-beyond-benchmarks",
          "authority": "vendor",
          "title": "Moondream 3.1: Beyond Benchmarks | Moondream",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "fad624e74273b6595928f8dbd964bef376683908a18ff6ae83f551f8f5a325f3",
          "pageChars": 11966
        },
        {
          "url": "https://moondream.ai/pricing",
          "authority": "vendor",
          "title": "Pricing | Moondream",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "2b756e9ed6d74a76dceecf5179318c954504c4ddf72370f6293bc48d48a46d00",
          "pageChars": 2318
        },
        {
          "url": "https://huggingface.co/moondream/moondream3.1-9B-A2B",
          "authority": "vendor",
          "title": "moondream/moondream3.1-9B-A2B · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "95f3c8a284028faaa8e40a8ee7d7de1f6dd5d4209402e3bb3897e4ecc566c4d4",
          "pageChars": 2426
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
        }
      ],
      "note": "Read 3 page(s): docs, pricing, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "nvidia/nemotron-3.5-super-vl",
      "familyKey": "nemotron35supervl",
      "modelId": "or-nvidia__nemotron-3.5-super-vl",
      "name": "NVIDIA: Nemotron 3.5 Super VL",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://build.nvidia.com/models",
          "authority": "vendor",
          "title": "Models | Try NVIDIA NIM APIs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "3078fb77b3c7ff0740885ef4907095f4135c466df4d9df95e116986c168cd93b",
          "pageChars": 4591
        },
        {
          "url": "https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-super-vl",
          "authority": "vendor",
          "title": "Nemotron 3.5 Super VL | NVIDIA Dynamo Documentation",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "477b402558ab7a46c0eb407c34bbec94697f70ec4e85ccbccd72ac5370870cd6",
          "pageChars": 18672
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
          "field": "officialDocUrl",
          "value": "https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-super-vl",
          "quote": "Nemotron 3.5 Super VL | NVIDIA Dynamo Documentation",
          "sourceUrl": "https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-super-vl"
        },
        {
          "field": "parameterSize",
          "value": "120B total (12B active)",
          "quote": "NVIDIA Nemotron 3.5 Super VL is an open, customizable multimodal model with a 120B-parameter mixture-of-experts architecture that activates 12B parameters per token for agentic workflows.",
          "sourceUrl": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning"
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
          "value": "1000000",
          "quote": "Each target below is a Dynamo + vLLM or TensorRT-LLM deployment of NVIDIA Nemotron 3.5 Super VL, a multimodal MoE model serving up to 1M-token context.",
          "sourceUrl": "https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-super-vl",
          "reason": "contextWindow <- https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-super-vl: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+document+video->text",
          "quote": "The model combines reasoning, instruction following, tool use, and text, image, document, and video understanding in a single model, eliminating the need for separate vision-language models.",
          "sourceUrl": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning",
          "reason": "modality <- https://developer.nvidia.com/blog/nvidia-nemotron-3-5-super-vl-powers-specialized-agents-with-multimodal-reasoning: registry or catalogue already states this field"
        }
      ],
      "note": "Read 3 page(s): docs, docs, docs. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "unbiased/pareto-26.10",
      "familyKey": "pareto2610",
      "modelId": "or-unbiased__pareto-26.10",
      "name": "Pareto 26.10",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-14",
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
      "registryId": "~unbiased/pareto-latest",
      "familyKey": "pareto",
      "modelId": "or--unbiased__pareto-latest",
      "name": "Pareto Latest",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-14",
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
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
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
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-4-argon",
          "authority": "vendor",
          "title": "Gemini 4 Argon - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "2c88511578dff460802df0d9d50cb824b0585f91587f87d74f3931da16d86c7f",
          "pageChars": 4676
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "3a3d64f5e65eaa2ef66ec19d08d3c97bda19a20d60c7d842886e3c8ffc62cb32",
          "pageChars": 100621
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
          "field": "rateLimits",
          "quote": "Tier 1\nGemini 4 Argon\n5,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 2\nGemini 4 Argon\n500,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "rateLimits",
          "quote": "Tier 3\nGemini 4 Argon\n1,000,000,000",
          "sourceUrl": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "reason": "rate-limits quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Standard | Feature | Free Tier | Paid Tier, per 1M tokens in USD\n---\nInput price\nNot available\n$2.00 through November 30, 2026.\n$4.00 starting December 1, 2026.\n---\nOutput price (including thinking tokens)\nNot available\n$10.00 through November 30, 2026.\n$20.00 starting December 1, 2026.\n---\nContext caching price\nNot available\n$0.10 through November 30, 2026.\n$0.20 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Batch | Feature | Free Tier | Paid Tier, per 1M tokens in USD\n---\nInput price\nNot available\n$1.00 through November 30, 2026.\n$2.00 starting December 1, 2026.\n---\nOutput price (including thinking tokens)\nNot available\n$5.00 through November 30, 2026.\n$10.00 starting December 1, 2026.\n---\nContext caching price\nNot available\n$0.05 through November 30, 2026.\n$0.10 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Flex | Feature | Free Tier | Paid Tier, per 1M tokens in USD\n---\nInput price\nNot available\n$1.00 through November 30, 2026.\n$2.00 starting December 1, 2026.\n---\nOutput price (including thinking tokens)\nNot available\n$5.00 through November 30, 2026.\n$10.00 starting December 1, 2026.\n---\nContext caching price\nNot available\n$0.05 through November 30, 2026.\n$0.10 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Priority | Feature | Free Tier | Paid Tier, per 1M tokens in USD\n---\nInput price\nNot available\n$3.60 through November 30, 2026.\n$7.20 starting December 1, 2026.\n---\nOutput price (including thinking tokens)\nNot available\n$18.00 through November 30, 2026.\n$36.00 starting December 1, 2026.\n---\nContext caching price\nNot available\n$0.18 through November 30, 2026.\n$0.36 starting December 1, 2026.",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 10 candidate(s) rejected."
    },
    {
      "registryId": "liquid/lfm-2.5-24b-a2b",
      "familyKey": "lfm2524ba2b",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "name": "LiquidAI: LFM2.5-24B-A2B",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.liquid.ai/lfm/models/complete-library",
          "authority": "vendor",
          "title": "Liquid Foundation Models - Liquid AI Docs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e811b7768bda61ca9468377d41257982466d0f85a32e8c5a8b87b84634af1e96",
          "pageChars": 6277
        },
        {
          "url": "https://www.liquid.ai/",
          "authority": "vendor",
          "title": "Liquid AI | Device-native foundation models.",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e28d1a2f03bc3aba46200593e6081fe632510f3142fb2659fc6b512d213349c5",
          "pageChars": 6042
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
      "rejected": [
        {
          "field": "contextWindow",
          "value": "131000",
          "quote": "131K for LFM2.5-24B-A2B",
          "sourceUrl": "https://docs.liquid.ai/lfm/models/complete-library",
          "reason": "contextWindow <- https://docs.liquid.ai/lfm/models/complete-library: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): docs, docs. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 1 candidate(s) rejected."
    },
    {
      "registryId": "scaledown/extract",
      "familyKey": "extract",
      "modelId": "or-scaledown__extract",
      "name": "ScaleDown: Extract",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.scaledown.ai/api-reference/extract-overview",
          "authority": "vendor",
          "title": "Overview - ScaleDown",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e1c3d8859849aa3442b69575c1169470579156bca08ea2fbccb7d0f52472e01d",
          "pageChars": 5784
        },
        {
          "url": "https://scaledown.ai/",
          "authority": "vendor",
          "title": "ScaleDown AI | Task-specific SLMs",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "2b418918e725f4f7efb9de03d044cbe4479a0cdc17708e781510bc895dbf09e5",
          "pageChars": 562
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
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "scaledown/summarize",
      "familyKey": "summarize",
      "modelId": "or-scaledown__summarize",
      "name": "ScaleDown: Summarize",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.scaledown.ai/api-reference/summarize-overview",
          "authority": "vendor",
          "title": "Overview - ScaleDown",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e2a09f1e70414733ca91b1bed122de0d435bda0b6f840c0dee24283d68a58128",
          "pageChars": 2902
        },
        {
          "url": "https://scaledown.ai/",
          "authority": "vendor",
          "title": "ScaleDown AI | Task-specific SLMs",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "2b418918e725f4f7efb9de03d044cbe4479a0cdc17708e781510bc895dbf09e5",
          "pageChars": 562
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
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 2 candidate(s) rejected."
    },
    {
      "registryId": "unbiased/pareto-26.9",
      "familyKey": "pareto269",
      "modelId": "or-unbiased__pareto-26.9",
      "name": "Pareto 26.9",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://unbiased.ai/model-card/",
          "authority": "vendor",
          "title": "Pareto 26.10 Model Card | Unbiased",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "8907056c16e4b510caa4a7813517a8f0adced5c669b4446b02ec68eef126f30c",
          "pageChars": 6426
        },
        {
          "url": "https://unbiased.ai/pricing/",
          "authority": "vendor",
          "title": "Unbiased plans & API pricing",
          "readAt": "2026-11-14",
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
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Pay-as-you-go usage is billed at these published per-token rates. Input $0.80 / Mtok Cached input $0.03 / Mtok Output $3.20 / Mtok",
          "sourceUrl": "https://unbiased.ai/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): docs, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 6 candidate(s) rejected."
    },
    {
      "registryId": "meta/muse-wonder",
      "familyKey": "musewonder",
      "modelId": "or-meta__muse-wonder",
      "name": "Meta: Muse Wonder",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://dev.meta.ai/models/muse-wonder",
          "authority": "vendor",
          "title": "Muse Wonder | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "cdae19c09ce6816ecef6062992d11c97f8422bc5efbf5ad73f97ab1849a63bee",
          "pageChars": 5412
        },
        {
          "url": "https://dev.meta.ai/docs/muse-wonder",
          "authority": "vendor",
          "title": "Muse Wonder - Meta Model API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "5ea44431a187f874da0c00b794d86cf743209b523d2cc6ed5a7cdd792c855a02",
          "pageChars": 3841
        },
        {
          "url": "https://dev.meta.ai/models/muse-wonder",
          "authority": "vendor",
          "title": "Muse Wonder | Meta",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "cdae19c09ce6816ecef6062992d11c97f8422bc5efbf5ad73f97ab1849a63bee",
          "pageChars": 5412
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://dev.meta.ai/docs/muse-wonder",
          "quote": "Muse Wonder - Meta Model API",
          "sourceUrl": "https://dev.meta.ai/docs/muse-wonder"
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
          "quote": "Muse Wonder\nContext 1M New",
          "sourceUrl": "https://dev.meta.ai/models/muse-wonder",
          "reason": "contextWindow <- https://dev.meta.ai/models/muse-wonder: registry or catalogue already states this field"
        },
        {
          "field": "modality",
          "value": "text+image+video+audio+pdf->text",
          "quote": "| Input | Text, image, video, audio, and PDF\n| Output | Text",
          "sourceUrl": "https://dev.meta.ai/docs/muse-wonder",
          "reason": "modality <- https://dev.meta.ai/docs/muse-wonder: registry or catalogue already states this field"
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
      "note": "Read 3 page(s): docs, docs, docs. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 5 candidate(s) rejected."
    },
    {
      "registryId": "stepfun/step-5-preview",
      "familyKey": "step5",
      "modelId": "or-stepfun__step-5-preview",
      "name": "StepFun: Step 5 Preview",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "authority": "vendor",
          "title": "stepfun-ai/Step-5-Preview · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "37c5a3e70153f2e3dc59bbfb635188d1c54e6586d815b6d55d145a474ef76531",
          "pageChars": 53929
        },
        {
          "url": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "authority": "vendor",
          "title": "Step 5 Preview - StepFun 开放平台文档中心",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "50dff27d8c7bb66e94408b1d25c35e0637c37ca60a3e03c14c7f668e238688fb",
          "pageChars": 2002
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview",
          "quote": "Step 5 Preview - StepFun 开放平台文档中心",
          "sourceUrl": "https://platform.stepfun.com/docs/zh/guides/models/step-5-preview"
        },
        {
          "field": "parameterSize",
          "value": "600B total parameters · 27B active parameters",
          "quote": "Step 5 Preview is a sparse Mixture-of-Experts (MoE) model with 600B total parameters and 27B active parameters.",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview"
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
          "value": "1000000",
          "quote": "600B total parameters · 27B active parameters · Up to 1M context",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "reason": "contextWindow <- https://huggingface.co/stepfun-ai/Step-5-Preview: registry or catalogue already states this field"
        },
        {
          "field": "maxOutputTokens",
          "value": "65536",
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
          "field": "huggingFaceId",
          "value": "stepfun-ai/Step-5-Preview",
          "quote": "id\":\"stepfun-ai/Step-5-Preview\"",
          "sourceUrl": "https://huggingface.co/stepfun-ai/Step-5-Preview",
          "reason": "huggingFaceId <- https://huggingface.co/stepfun-ai/Step-5-Preview: registry or catalogue already states this field"
        }
      ],
      "note": "Read 2 page(s): hugging-face, docs. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "google/gemini-nano-banana-2.1",
      "familyKey": "gemininanobanana21",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "name": "Google: Nano Banana 2.1",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1",
          "authority": "vendor",
          "title": "Gemini Nano Banana 2.1 - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e87a1c56400d7a4b4dceadb260ff8fa86f6e65b2d3c2eb82a576996e3641e8a0",
          "pageChars": 4633
        },
        {
          "url": "https://aistudio.google.com/docs/rate-limits?auto_signin=false",
          "authority": "vendor",
          "title": "Rate limits - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "f02705383f685e8809f40558a2828c08ac50a0bdc4ced14e172e3744fa7bdfd7",
          "pageChars": 10690
        },
        {
          "url": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "authority": "vendor",
          "title": "Gemini Developer API pricing - Gemini API | Google AI Studio",
          "readAt": "2026-11-14",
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
          "quote": "Feature Free Tier Paid Tier, per 1M tokens in USD --- Input price Not available $1.50 (text/image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Feature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price\nNot available\n$7.50 (text and thinking)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Feature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price\nNot available\n$7.50 (text and thinking)\n$30.00 (images)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Feature Free Tier Paid Tier, per 1M tokens in USD --- Input price Not available $0.75 (text/image/video)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "Feature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price\nNot available\n$3.75 (text and thinking)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        },
        {
          "field": "pricing",
          "quote": "Feature\nFree Tier\nPaid Tier, per 1M tokens in USD\n\n---\n\nOutput price\nNot available\n$3.75 (text and thinking)\n$15.00 (images)",
          "sourceUrl": "https://aistudio.google.com/docs/pricing?auto_signin=false",
          "reason": "pricing quote is not a contiguous substring of the page"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 1 fact(s) verified, 9 candidate(s) rejected."
    },
    {
      "registryId": "mistralai/mistral-large-4-0",
      "familyKey": "mistrallarge40",
      "modelId": "or-mistralai__mistral-large-4-0",
      "name": "Mistral: Mistral Large 4",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://docs.mistral.ai/models",
          "authority": "vendor",
          "title": "Models Overview | Mistral Docs",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "e8c478e1a61088c58c67c328e1733f8c96ae84707901791d2462e215e0a2f69b",
          "pageChars": 10532
        },
        {
          "url": "https://mistral.ai/products/studio/",
          "authority": "vendor",
          "title": "Mistral Studio | Your AI production platform.",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "a0427585a341d5d9342dcfd0df6c9af35d6958e1a21fae6c98ff8efcdd1e2d06",
          "pageChars": 3250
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
      "rejected": [],
      "note": "Read 2 page(s): docs, docs. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 0 candidate(s) rejected."
    },
    {
      "registryId": "inclusionai/ling-3.1-flash",
      "familyKey": "ling31flash",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "name": "inclusionAI: Ling 3.1 Flash",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://developer.ant-ling.com/en/docs/models/ling",
          "authority": "vendor",
          "title": "Ling",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "9135340ac28152c14ce75cf8a3d49b0b7b8c243db4aa0be0643ea8cd277a4cec",
          "pageChars": 18373
        },
        {
          "url": "https://developer.ant-ling.com/en/docs/models/price",
          "authority": "vendor",
          "title": "Pricing",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "64cfb38af200e60bee9f3429720025fad33fe6179a4f820faaadf9bf0473b42f",
          "pageChars": 3518
        },
        {
          "url": "https://huggingface.co/inclusionAI/Ling-3.1-flash",
          "authority": "vendor",
          "title": "inclusionAI/Ling-3.1-flash · Hugging Face",
          "readAt": "2026-11-14",
          "kind": "hugging-face",
          "pageHash": "a3fb936583b7269298cf9a3d9df63ba3aec2999926ed980b10e116d797d8b16a",
          "pageChars": 48891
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
      "rejected": [
        {
          "field": "contextWindow",
          "value": "1048576",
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
          "quote": "| Ling-3.1-flash | New long-horizon | ¥2.00 ¥0.50 | 1M tokens | ¥6.00 ¥1.50 | 1M tokens | ¥0.40 ¥0.10 | 1M tokens",
          "sourceUrl": "https://developer.ant-ling.com/en/docs/models/price",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        }
      ],
      "note": "Read 3 page(s): docs, pricing, hugging-face. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 4 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-sol",
      "familyKey": "gpt61sol",
      "modelId": "or-openai__gpt-6.1-sol",
      "name": "OpenAI: GPT-6.1 Sol",
      "researchedAt": "2026-11-14",
      "status": "researched",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "authority": "vendor",
          "title": "GPT-6.1 Sol Model | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "docs",
          "pageHash": "1983c9804abd3905aacfa5e25cdeed207c50201e55718476dbf06bcdc43df931",
          "pageChars": 3295
        },
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
        }
      ],
      "facts": [
        {
          "field": "officialDocUrl",
          "value": "https://developers.openai.com/api/docs/models/gpt-6.1-sol",
          "quote": "GPT-6.1 Sol Model | OpenAI API",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-04-30",
          "quote": "Apr 30, 2026 knowledge cutoff",
          "sourceUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorRateLimits",
        "vendorPricing"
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
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "a cache rate needs a cache condition; input/output pricing cannot carry it"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 10 candidate(s) rejected."
    },
    {
      "registryId": "openai/gpt-6.1-sol-pro",
      "familyKey": "gpt61solpro",
      "modelId": "or-openai__gpt-6.1-sol-pro",
      "name": "OpenAI: GPT-6.1 Sol Pro",
      "researchedAt": "2026-11-14",
      "status": "partial",
      "sources": [
        {
          "url": "https://developers.openai.com/api/docs/guides/rate-limits",
          "authority": "vendor",
          "title": "Rate limits | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "rate-limits",
          "pageHash": "a1d537cbbb4bf991a531404b88da0f9960b73819eacc3a4ae506382d0729b14e",
          "pageChars": 19996
        },
        {
          "url": "https://developers.openai.com/api/docs/pricing",
          "authority": "vendor",
          "title": "Pricing | OpenAI API",
          "readAt": "2026-11-14",
          "kind": "pricing",
          "pageHash": "eb31c10b324b60388db613f9c747539db4186f3ba09ecaf8879f7ce9876f84b5",
          "pageChars": 6405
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
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $10.00 | $50.00 | $1.00 | $12.50 | $25.00 | gpt-6.1-sol | $2.00 | $10.00 | $0.10 | $2.50 | $5.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $5.00 | $25.00 | $0.50 | $6.25 | $12.50 | gpt-6.1-sol | $1.00 | $5.00 | $0.05 | $1.25 | $2.50",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $20.00 | $100.00 | $2.00 | $25.00 | $50.00 | gpt-6.1-sol | $4.00 | $20.00 | $0.20 | $5.00 | $10.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        },
        {
          "field": "pricing",
          "quote": "| Model | Input | Output | Cached input | 30m write | 12h write | gpt-6-astra | $60.00 | $300.00 | $6.00 | $75.00 | $150.00 | gpt-6.1-sol | $12.00 | $60.00 | $0.60 | $15.00 | $30.00",
          "sourceUrl": "https://developers.openai.com/api/docs/pricing",
          "reason": "pricing quote does not name this model"
        }
      ],
      "note": "Read 2 page(s): rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 0 fact(s) verified, 7 candidate(s) rejected."
    }
  ],
  "gapRetryDays": 7
};
