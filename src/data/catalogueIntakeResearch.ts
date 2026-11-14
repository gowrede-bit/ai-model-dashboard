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
  "generatedAt": "2026-11-14T11:09:09.945Z",
  "modelBudget": 6,
  "refreshDays": 30,
  "considered": 43,
  "records": [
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
          "field": "officialDocUrl",
          "value": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "quote": "Claude Fable 5.2 - Claude Platform Docs",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
        },
        {
          "field": "knowledgeCutoff",
          "value": "2026-06",
          "quote": "Reliable knowledge cutoff Jun 2026",
          "sourceUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
        }
      ],
      "gaps": [
        "parameterSize",
        "huggingFaceId",
        "vendorPricing"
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
        },
        {
          "field": "pricing",
          "quote": "Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $8 / MTok | $40 / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "3 entries share this page but this one has no condition"
        },
        {
          "field": "pricing",
          "quote": "Claude Fable 5.2 | $16 USD / MTok | $80 USD / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "3 entries share this page but this one has no condition"
        },
        {
          "field": "pricing",
          "quote": "Claude Fable 5.2 For demanding reasoning and long-horizon agentic work | $4 / MTok | $20 / MTok",
          "sourceUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
          "reason": "3 entries share this page but this one has no condition"
        }
      ],
      "note": "Read 3 page(s): docs, rate-limits, pricing. Extractor: gemini-3.1-flash-lite-preview. 2 fact(s) verified, 8 candidate(s) rejected."
    }
  ]
};
