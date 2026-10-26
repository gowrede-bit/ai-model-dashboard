/**
 * Catalogue observations — GENERATED FILE, do not edit by hand.
 *
 * Written by:  node scripts/verify-catalogue.mjs --record
 *
 * A reading, not a decision. Each row is a value a public source reported on a given day,
 * with the registry entry it came from so it can be checked or disputed. Only changes are
 * appended: the ledger records movement, not state, and begins at its first run.
 */
import type { ObservationLedger } from '../types/catalogue';

export const CATALOGUE_OBSERVATIONS: ObservationLedger = {
  "scope": "Values observed by scripts/verify-catalogue.mjs from keyless public sources. Only changes are appended, so the ledger begins at its first run and records movement rather than state. openrouterPrice* is OpenRouter's own listing price, not the publisher's.",
  "generatedAt": "2026-10-26T13:15:33.116Z",
  "observations": [
    {
      "at": "2026-10-07",
      "modelId": "llama-3.3-70b-nim",
      "field": "contextWindow",
      "value": "131072",
      "source": "openrouter:meta-llama/llama-3.3-70b-instruct",
      "catalogue": "128000"
    },
    {
      "at": "2026-10-07",
      "modelId": "llama-3.3-70b-nim",
      "field": "availability",
      "value": "present",
      "source": "openrouter:meta-llama/llama-3.3-70b-instruct",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-07",
      "modelId": "deepseek-r1-nim",
      "field": "contextWindow",
      "value": "64000",
      "source": "openrouter:deepseek/deepseek-r1",
      "catalogue": "64000"
    },
    {
      "at": "2026-10-07",
      "modelId": "deepseek-r1-nim",
      "field": "availability",
      "value": "present",
      "source": "openrouter:deepseek/deepseek-r1",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-07",
      "modelId": "qwen-2.5-coder-32b",
      "field": "contextWindow",
      "value": "32768",
      "source": "openrouter:qwen/qwen-2.5-coder-32b-instruct",
      "catalogue": "131072"
    },
    {
      "at": "2026-10-07",
      "modelId": "qwen-2.5-coder-32b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:qwen/qwen-2.5-coder-32b-instruct",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-07",
      "modelId": "deepseek-r1-direct",
      "field": "contextWindow",
      "value": "64000",
      "source": "openrouter:deepseek/deepseek-r1",
      "catalogue": "64000"
    },
    {
      "at": "2026-10-07",
      "modelId": "deepseek-r1-direct",
      "field": "availability",
      "value": "present",
      "source": "openrouter:deepseek/deepseek-r1",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-07",
      "modelId": "minimax-m3",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:minimax/minimax-m3",
      "catalogue": "245000"
    },
    {
      "at": "2026-10-07",
      "modelId": "minimax-m3",
      "field": "availability",
      "value": "present",
      "source": "openrouter:minimax/minimax-m3",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "gemini-2.5-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:google/gemini-2.5-flash",
      "catalogue": "1048576"
    },
    {
      "at": "2026-10-26",
      "modelId": "gemini-2.5-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:google/gemini-2.5-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "deepseek-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:~deepseek/deepseek-flash-latest",
      "catalogue": "1048576"
    },
    {
      "at": "2026-10-26",
      "modelId": "deepseek-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:~deepseek/deepseek-flash-latest",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "deepseek-v4-pro",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:deepseek/deepseek-v4-pro",
      "catalogue": "1048576"
    },
    {
      "at": "2026-10-26",
      "modelId": "deepseek-v4-pro",
      "field": "availability",
      "value": "present",
      "source": "openrouter:deepseek/deepseek-v4-pro",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "phi-4-14b",
      "field": "contextWindow",
      "value": "16384",
      "source": "openrouter:microsoft/phi-4",
      "catalogue": "16384"
    },
    {
      "at": "2026-10-26",
      "modelId": "phi-4-14b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:microsoft/phi-4",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "grok-4.7",
      "field": "contextWindow",
      "value": "500000",
      "source": "openrouter:x-ai/grok-4.7",
      "catalogue": "500000"
    },
    {
      "at": "2026-10-26",
      "modelId": "grok-4.7",
      "field": "availability",
      "value": "present",
      "source": "openrouter:x-ai/grok-4.7",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-10-26",
      "modelId": "together-muse-glimmer-30b",
      "field": "contextWindow",
      "value": "131072",
      "source": "openrouter:meta/muse-glimmer-30b",
      "catalogue": "131072"
    },
    {
      "at": "2026-10-26",
      "modelId": "together-muse-glimmer-30b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:meta/muse-glimmer-30b",
      "catalogue": "listed as current"
    }
  ]
};
