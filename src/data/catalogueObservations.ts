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
  "generatedAt": "2026-11-23T21:40:04.995Z",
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
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "field": "contextWindow",
      "value": "1024000",
      "source": "openrouter:baidu/ernie-5.5-flash-preview:free",
      "catalogue": "1024000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "field": "availability",
      "value": "present",
      "source": "openrouter:baidu/ernie-5.5-flash-preview:free",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "field": "openrouterPriceInput",
      "value": "0",
      "source": "openrouter:baidu/ernie-5.5-flash-preview:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:baidu/ernie-5.5-flash-preview:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "field": "contextWindow",
      "value": "1024000",
      "source": "openrouter:baidu/ernie-light-dt-1.0-intl",
      "catalogue": "1024000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "field": "availability",
      "value": "present",
      "source": "openrouter:baidu/ernie-light-dt-1.0-intl",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "field": "openrouterPriceInput",
      "value": "1.13",
      "source": "openrouter:baidu/ernie-light-dt-1.0-intl",
      "catalogue": "1.13"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "field": "openrouterPriceOutput",
      "value": "3.94",
      "source": "openrouter:baidu/ernie-light-dt-1.0-intl",
      "catalogue": "3.94"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-nex-agi__nex-n2.6",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:nex-agi/nex-n2.6",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-nex-agi__nex-n2.6",
      "field": "availability",
      "value": "present",
      "source": "openrouter:nex-agi/nex-n2.6",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-nex-agi__nex-n2.6",
      "field": "openrouterPriceInput",
      "value": "0.12",
      "source": "openrouter:nex-agi/nex-n2.6",
      "catalogue": "0.12"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-nex-agi__nex-n2.6",
      "field": "openrouterPriceOutput",
      "value": "0.4",
      "source": "openrouter:nex-agi/nex-n2.6",
      "catalogue": "0.4"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-ember",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:meta/muse-ember",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-ember",
      "field": "availability",
      "value": "present",
      "source": "openrouter:meta/muse-ember",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-ember",
      "field": "openrouterPriceInput",
      "value": "0.1",
      "source": "openrouter:meta/muse-ember",
      "catalogue": "0.1"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-ember",
      "field": "openrouterPriceOutput",
      "value": "0.5",
      "source": "openrouter:meta/muse-ember",
      "catalogue": "0.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:thinkingmachines/inkling-2-small:free",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "availability",
      "value": "present",
      "source": "openrouter:thinkingmachines/inkling-2-small:free",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "openrouterPriceInput",
      "value": "0",
      "source": "openrouter:thinkingmachines/inkling-2-small:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:thinkingmachines/inkling-2-small:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "field": "contextWindow",
      "value": "131072",
      "source": "openrouter:google/gemini-omni-1.2-flash",
      "catalogue": "131072"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:google/gemini-omni-1.2-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "field": "openrouterPriceInput",
      "value": "1.5",
      "source": "openrouter:google/gemini-omni-1.2-flash",
      "catalogue": "1.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "field": "openrouterPriceOutput",
      "value": "9",
      "source": "openrouter:google/gemini-omni-1.2-flash",
      "catalogue": "9"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-kt__midm-k-3.0-pro",
      "field": "contextWindow",
      "value": "261795",
      "source": "openrouter:kt/midm-k-3.0-pro",
      "catalogue": "261795"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-kt__midm-k-3.0-pro",
      "field": "availability",
      "value": "present",
      "source": "openrouter:kt/midm-k-3.0-pro",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-kt__midm-k-3.0-pro",
      "field": "openrouterPriceInput",
      "value": "0.2",
      "source": "openrouter:kt/midm-k-3.0-pro",
      "catalogue": "0.2"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-kt__midm-k-3.0-pro",
      "field": "openrouterPriceOutput",
      "value": "0.8",
      "source": "openrouter:kt/midm-k-3.0-pro",
      "catalogue": "0.8"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "field": "contextWindow",
      "value": "131072",
      "source": "openrouter:google/gemini-omni-1.1-flash",
      "catalogue": "131072"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:google/gemini-omni-1.1-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "field": "openrouterPriceInput",
      "value": "1.5",
      "source": "openrouter:google/gemini-omni-1.1-flash",
      "catalogue": "1.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "field": "openrouterPriceOutput",
      "value": "9",
      "source": "openrouter:google/gemini-omni-1.1-flash",
      "catalogue": "9"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "availability",
      "value": "present",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "openrouterPriceInput",
      "value": "0.2",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "0.2"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "openrouterPriceOutput",
      "value": "0.6",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "0.6"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-motif-technologies__motif-3",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:motif-technologies/motif-3",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-motif-technologies__motif-3",
      "field": "availability",
      "value": "present",
      "source": "openrouter:motif-technologies/motif-3",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-motif-technologies__motif-3",
      "field": "openrouterPriceInput",
      "value": "0.3",
      "source": "openrouter:motif-technologies/motif-3",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-motif-technologies__motif-3",
      "field": "openrouterPriceOutput",
      "value": "1.2",
      "source": "openrouter:motif-technologies/motif-3",
      "catalogue": "1.2"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:z-ai/glm-5.3-flashx-legal",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "field": "availability",
      "value": "present",
      "source": "openrouter:z-ai/glm-5.3-flashx-legal",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "field": "openrouterPriceInput",
      "value": "0.37",
      "source": "openrouter:z-ai/glm-5.3-flashx-legal",
      "catalogue": "0.37"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "field": "openrouterPriceOutput",
      "value": "1.25",
      "source": "openrouter:z-ai/glm-5.3-flashx-legal",
      "catalogue": "1.25"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-particle-ai__particle-1",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:particle-ai/particle-1",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-particle-ai__particle-1",
      "field": "availability",
      "value": "present",
      "source": "openrouter:particle-ai/particle-1",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-particle-ai__particle-1",
      "field": "openrouterPriceInput",
      "value": "0.05",
      "source": "openrouter:particle-ai/particle-1",
      "catalogue": "0.05"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-particle-ai__particle-1",
      "field": "openrouterPriceOutput",
      "value": "0.5",
      "source": "openrouter:particle-ai/particle-1",
      "catalogue": "0.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-recursive__flint-v1.0",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:recursive/flint-v1.0:free",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-recursive__flint-v1.0",
      "field": "availability",
      "value": "present",
      "source": "openrouter:recursive/flint-v1.0:free",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-recursive__flint-v1.0",
      "field": "openrouterPriceInput",
      "value": "0",
      "source": "openrouter:recursive/flint-v1.0:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-recursive__flint-v1.0",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:recursive/flint-v1.0:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.075",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.075"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-elorian__glimpse",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:elorian/glimpse",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-elorian__glimpse",
      "field": "availability",
      "value": "present",
      "source": "openrouter:elorian/glimpse",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-elorian__glimpse",
      "field": "openrouterPriceInput",
      "value": "0.6",
      "source": "openrouter:elorian/glimpse",
      "catalogue": "0.6"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-elorian__glimpse",
      "field": "openrouterPriceOutput",
      "value": "3",
      "source": "openrouter:elorian/glimpse",
      "catalogue": "3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:prism-ml/ternary-bonsai-2-9b",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:prism-ml/ternary-bonsai-2-9b",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "field": "openrouterPriceInput",
      "value": "0.08",
      "source": "openrouter:prism-ml/ternary-bonsai-2-9b",
      "catalogue": "0.08"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "field": "openrouterPriceOutput",
      "value": "0.13",
      "source": "openrouter:prism-ml/ternary-bonsai-2-9b",
      "catalogue": "0.13"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:reflection/beam-1.0-501b-a23b",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:reflection/beam-1.0-501b-a23b",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "field": "openrouterPriceInput",
      "value": "0.3",
      "source": "openrouter:reflection/beam-1.0-501b-a23b",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "field": "openrouterPriceOutput",
      "value": "1",
      "source": "openrouter:reflection/beam-1.0-501b-a23b",
      "catalogue": "1"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-spark-open",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:meta/muse-spark-open",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-spark-open",
      "field": "availability",
      "value": "present",
      "source": "openrouter:meta/muse-spark-open",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-spark-open",
      "field": "openrouterPriceInput",
      "value": "1.25",
      "source": "openrouter:meta/muse-spark-open",
      "catalogue": "1.25"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-spark-open",
      "field": "openrouterPriceOutput",
      "value": "4.25",
      "source": "openrouter:meta/muse-spark-open",
      "catalogue": "4.25"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3-preview",
      "field": "contextWindow",
      "value": "32000",
      "source": "openrouter:moondream/moondream3-preview",
      "catalogue": "32000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3-preview",
      "field": "availability",
      "value": "present",
      "source": "openrouter:moondream/moondream3-preview",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3-preview",
      "field": "openrouterPriceInput",
      "value": "0.3",
      "source": "openrouter:moondream/moondream3-preview",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3-preview",
      "field": "openrouterPriceOutput",
      "value": "2.5",
      "source": "openrouter:moondream/moondream3-preview",
      "catalogue": "2.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "field": "contextWindow",
      "value": "32000",
      "source": "openrouter:moondream/moondream3.1-9b-a2b",
      "catalogue": "32000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:moondream/moondream3.1-9b-a2b",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "field": "openrouterPriceInput",
      "value": "0.3",
      "source": "openrouter:moondream/moondream3.1-9b-a2b",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "field": "openrouterPriceOutput",
      "value": "2.5",
      "source": "openrouter:moondream/moondream3.1-9b-a2b",
      "catalogue": "2.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or--unbiased__pareto-latest",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:~unbiased/pareto-latest",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or--unbiased__pareto-latest",
      "field": "availability",
      "value": "present",
      "source": "openrouter:~unbiased/pareto-latest",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or--unbiased__pareto-latest",
      "field": "openrouterPriceInput",
      "value": "0.8",
      "source": "openrouter:~unbiased/pareto-latest",
      "catalogue": "0.8"
    },
    {
      "at": "2026-11-12",
      "modelId": "or--unbiased__pareto-latest",
      "field": "openrouterPriceOutput",
      "value": "3.2",
      "source": "openrouter:~unbiased/pareto-latest",
      "catalogue": "3.2"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "field": "contextWindow",
      "value": "128000",
      "source": "openrouter:liquid/lfm-2.5-24b-a2b",
      "catalogue": "128000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:liquid/lfm-2.5-24b-a2b",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "field": "openrouterPriceInput",
      "value": "0.05",
      "source": "openrouter:liquid/lfm-2.5-24b-a2b",
      "catalogue": "0.05"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "field": "openrouterPriceOutput",
      "value": "0.7",
      "source": "openrouter:liquid/lfm-2.5-24b-a2b",
      "catalogue": "0.7"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__extract",
      "field": "contextWindow",
      "value": "1000000",
      "source": "openrouter:scaledown/extract",
      "catalogue": "1000000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__extract",
      "field": "availability",
      "value": "present",
      "source": "openrouter:scaledown/extract",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__extract",
      "field": "openrouterPriceInput",
      "value": "0.04",
      "source": "openrouter:scaledown/extract",
      "catalogue": "0.04"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__extract",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:scaledown/extract",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__summarize",
      "field": "contextWindow",
      "value": "1000000",
      "source": "openrouter:scaledown/summarize",
      "catalogue": "1000000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__summarize",
      "field": "availability",
      "value": "present",
      "source": "openrouter:scaledown/summarize",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__summarize",
      "field": "openrouterPriceInput",
      "value": "0.04",
      "source": "openrouter:scaledown/summarize",
      "catalogue": "0.04"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-scaledown__summarize",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:scaledown/summarize",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-unbiased__pareto-26.9",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:unbiased/pareto-26.9",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-unbiased__pareto-26.9",
      "field": "availability",
      "value": "present",
      "source": "openrouter:unbiased/pareto-26.9",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-unbiased__pareto-26.9",
      "field": "openrouterPriceInput",
      "value": "2.5",
      "source": "openrouter:unbiased/pareto-26.9",
      "catalogue": "2.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-unbiased__pareto-26.9",
      "field": "openrouterPriceOutput",
      "value": "7.5",
      "source": "openrouter:unbiased/pareto-26.9",
      "catalogue": "7.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-wonder",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:meta/muse-wonder",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-wonder",
      "field": "availability",
      "value": "present",
      "source": "openrouter:meta/muse-wonder",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-wonder",
      "field": "openrouterPriceInput",
      "value": "4",
      "source": "openrouter:meta/muse-wonder",
      "catalogue": "4"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-meta__muse-wonder",
      "field": "openrouterPriceOutput",
      "value": "20",
      "source": "openrouter:meta/muse-wonder",
      "catalogue": "20"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-stepfun__step-5-preview",
      "field": "contextWindow",
      "value": "1000000",
      "source": "openrouter:stepfun/step-5-preview",
      "catalogue": "1000000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-stepfun__step-5-preview",
      "field": "availability",
      "value": "present",
      "source": "openrouter:stepfun/step-5-preview",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-stepfun__step-5-preview",
      "field": "openrouterPriceInput",
      "value": "1",
      "source": "openrouter:stepfun/step-5-preview",
      "catalogue": "1"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-stepfun__step-5-preview",
      "field": "openrouterPriceOutput",
      "value": "2.7",
      "source": "openrouter:stepfun/step-5-preview",
      "catalogue": "2.7"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "field": "contextWindow",
      "value": "65536",
      "source": "openrouter:google/gemini-nano-banana-2.1",
      "catalogue": "65536"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "field": "availability",
      "value": "present",
      "source": "openrouter:google/gemini-nano-banana-2.1",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "field": "openrouterPriceInput",
      "value": "1.5",
      "source": "openrouter:google/gemini-nano-banana-2.1",
      "catalogue": "1.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "field": "openrouterPriceOutput",
      "value": "7.5",
      "source": "openrouter:google/gemini-nano-banana-2.1",
      "catalogue": "7.5"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-mistralai__mistral-large-4-0",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:mistralai/mistral-large-4-0",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-mistralai__mistral-large-4-0",
      "field": "availability",
      "value": "present",
      "source": "openrouter:mistralai/mistral-large-4-0",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-mistralai__mistral-large-4-0",
      "field": "openrouterPriceInput",
      "value": "0.7",
      "source": "openrouter:mistralai/mistral-large-4-0",
      "catalogue": "0.7"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-mistralai__mistral-large-4-0",
      "field": "openrouterPriceOutput",
      "value": "2.1",
      "source": "openrouter:mistralai/mistral-large-4-0",
      "catalogue": "2.1"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "contextWindow",
      "value": "1000000",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "1000000"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.045",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "0.045"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.135",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "0.135"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-apodex__apodex-1.1-mini",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:apodex/apodex-1.1-mini:free",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-apodex__apodex-1.1-mini",
      "field": "availability",
      "value": "present",
      "source": "openrouter:apodex/apodex-1.1-mini:free",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-apodex__apodex-1.1-mini",
      "field": "openrouterPriceInput",
      "value": "0",
      "source": "openrouter:apodex/apodex-1.1-mini:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-12",
      "modelId": "or-apodex__apodex-1.1-mini",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:apodex/apodex-1.1-mini:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:inclusionai/ling-3.2-flash:free",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:inclusionai/ling-3.2-flash:free",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "field": "openrouterPriceInput",
      "value": "0",
      "source": "openrouter:inclusionai/ling-3.2-flash:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "field": "openrouterPriceOutput",
      "value": "0",
      "source": "openrouter:inclusionai/ling-3.2-flash:free",
      "catalogue": "0"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "openrouterPriceInput",
      "value": "0.1",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "0.1"
    },
    {
      "at": "2026-11-13",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:ricursiveai/ripple-65b-preview",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-14",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.15",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.15"
    },
    {
      "at": "2026-11-14",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.6",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.6"
    },
    {
      "at": "2026-11-14",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.075",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.075"
    },
    {
      "at": "2026-11-14",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-15",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.15",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.15"
    },
    {
      "at": "2026-11-15",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.6",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.6"
    },
    {
      "at": "2026-11-15",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.075",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.075"
    },
    {
      "at": "2026-11-15",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-qwen__qwen4-max",
      "field": "contextWindow",
      "value": "1000000",
      "source": "openrouter:qwen/qwen4-max",
      "catalogue": "1000000"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-qwen__qwen4-max",
      "field": "availability",
      "value": "present",
      "source": "openrouter:qwen/qwen4-max",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-qwen__qwen4-max",
      "field": "openrouterPriceInput",
      "value": "1.425",
      "source": "openrouter:qwen/qwen4-max",
      "catalogue": "1.425"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-qwen__qwen4-max",
      "field": "openrouterPriceOutput",
      "value": "4.275",
      "source": "openrouter:qwen/qwen4-max",
      "catalogue": "4.275"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-tencent__hy4-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:tencent/hy4-flash",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-tencent__hy4-flash",
      "field": "availability",
      "value": "present",
      "source": "openrouter:tencent/hy4-flash",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-tencent__hy4-flash",
      "field": "openrouterPriceInput",
      "value": "0.035",
      "source": "openrouter:tencent/hy4-flash",
      "catalogue": "0.035"
    },
    {
      "at": "2026-11-16",
      "modelId": "or-tencent__hy4-flash",
      "field": "openrouterPriceOutput",
      "value": "0.1405",
      "source": "openrouter:tencent/hy4-flash",
      "catalogue": "0.1405"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra",
      "field": "contextWindow",
      "value": "1050000",
      "source": "openrouter:openai/gpt-6.2-astra",
      "catalogue": "1050000"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra",
      "field": "availability",
      "value": "present",
      "source": "openrouter:openai/gpt-6.2-astra",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra",
      "field": "openrouterPriceInput",
      "value": "8",
      "source": "openrouter:openai/gpt-6.2-astra",
      "catalogue": "8"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra",
      "field": "openrouterPriceOutput",
      "value": "40",
      "source": "openrouter:openai/gpt-6.2-astra",
      "catalogue": "40"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "field": "contextWindow",
      "value": "1050000",
      "source": "openrouter:openai/gpt-6.2-astra-pro",
      "catalogue": "1050000"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "field": "availability",
      "value": "present",
      "source": "openrouter:openai/gpt-6.2-astra-pro",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "field": "openrouterPriceInput",
      "value": "8",
      "source": "openrouter:openai/gpt-6.2-astra-pro",
      "catalogue": "8"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "field": "openrouterPriceOutput",
      "value": "40",
      "source": "openrouter:openai/gpt-6.2-astra-pro",
      "catalogue": "40"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol",
      "field": "contextWindow",
      "value": "1050000",
      "source": "openrouter:openai/gpt-6.2-sol",
      "catalogue": "1050000"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol",
      "field": "availability",
      "value": "present",
      "source": "openrouter:openai/gpt-6.2-sol",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol",
      "field": "openrouterPriceInput",
      "value": "2",
      "source": "openrouter:openai/gpt-6.2-sol",
      "catalogue": "2"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol",
      "field": "openrouterPriceOutput",
      "value": "10",
      "source": "openrouter:openai/gpt-6.2-sol",
      "catalogue": "10"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "field": "contextWindow",
      "value": "1050000",
      "source": "openrouter:openai/gpt-6.2-sol-pro",
      "catalogue": "1050000"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "field": "availability",
      "value": "present",
      "source": "openrouter:openai/gpt-6.2-sol-pro",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "field": "openrouterPriceInput",
      "value": "2",
      "source": "openrouter:openai/gpt-6.2-sol-pro",
      "catalogue": "2"
    },
    {
      "at": "2026-11-17",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "field": "openrouterPriceOutput",
      "value": "10",
      "source": "openrouter:openai/gpt-6.2-sol-pro",
      "catalogue": "10"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "openrouterPriceInput",
      "value": "0.3",
      "source": "openrouter:thinkingmachines/inkling-2-small",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "field": "openrouterPriceOutput",
      "value": "1",
      "source": "openrouter:thinkingmachines/inkling-2-small",
      "catalogue": "1"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.15",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.15"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.6",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.6"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "field": "openrouterPriceInput",
      "value": "0.25",
      "source": "openrouter:reflection/beam-1.0-501b-a23b",
      "catalogue": "0.25"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.075",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.075"
    },
    {
      "at": "2026-11-19",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:minimax/minimax-m3.1-flash",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-mistralai__pixtral-large-2502",
      "field": "contextWindow",
      "value": "128000",
      "source": "openrouter:mistralai/pixtral-large-2502",
      "catalogue": "128000"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-mistralai__pixtral-large-2502",
      "field": "availability",
      "value": "present",
      "source": "openrouter:mistralai/pixtral-large-2502",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-mistralai__pixtral-large-2502",
      "field": "openrouterPriceInput",
      "value": "2",
      "source": "openrouter:mistralai/pixtral-large-2502",
      "catalogue": "2"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-mistralai__pixtral-large-2502",
      "field": "openrouterPriceOutput",
      "value": "6",
      "source": "openrouter:mistralai/pixtral-large-2502",
      "catalogue": "6"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "openrouterPriceInput",
      "value": "0.06",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "0.06"
    },
    {
      "at": "2026-11-20",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "openrouterPriceOutput",
      "value": "0.18",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "0.18"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-radixark__daisyrose-27b",
      "field": "contextWindow",
      "value": "262144",
      "source": "openrouter:radixark/daisyrose-27b",
      "catalogue": "262144"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-radixark__daisyrose-27b",
      "field": "availability",
      "value": "present",
      "source": "openrouter:radixark/daisyrose-27b",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-radixark__daisyrose-27b",
      "field": "openrouterPriceInput",
      "value": "0.15",
      "source": "openrouter:radixark/daisyrose-27b",
      "catalogue": "0.15"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-radixark__daisyrose-27b",
      "field": "openrouterPriceOutput",
      "value": "1.875",
      "source": "openrouter:radixark/daisyrose-27b",
      "catalogue": "1.875"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:thinkingmachines/inkling-2-mini",
      "catalogue": "1048576"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "field": "availability",
      "value": "present",
      "source": "openrouter:thinkingmachines/inkling-2-mini",
      "catalogue": "listed as current"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "field": "openrouterPriceInput",
      "value": "0.075",
      "source": "openrouter:thinkingmachines/inkling-2-mini",
      "catalogue": "0.075"
    },
    {
      "at": "2026-11-21",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "field": "openrouterPriceOutput",
      "value": "0.3",
      "source": "openrouter:thinkingmachines/inkling-2-mini",
      "catalogue": "0.3"
    },
    {
      "at": "2026-11-23",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "field": "contextWindow",
      "value": "1048576",
      "source": "openrouter:inclusionai/ling-3.1-flash",
      "catalogue": "1048576"
    }
  ]
};
