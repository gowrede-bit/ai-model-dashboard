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
  "generatedAt": "2026-10-07T15:40:30.750Z",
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
    }
  ]
};
