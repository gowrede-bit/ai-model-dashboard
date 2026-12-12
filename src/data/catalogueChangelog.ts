/**
 * Catalogue changelog — GENERATED FILE, do not edit by hand.
 *
 * Regenerate with:  node scripts/catalogue-changelog.mjs
 *
 * Scope: the committed catalogue (the hand-curated rows and the registry intake) — the listings a reader’s browser merges in at runtime are not tracked.
 *
 * `evidence` says how each change is known. `commit` means a git commit records it and
 * `commit` cites the SHA. `observed` means it was found in the working tree before it was
 * committed, dated by the source file's mtime — coarse, and labelled as such. Nothing is
 * inferred: a change with no date is not given one.
 */
import type { CatalogueLedger } from '../types/catalogue';

export const CATALOGUE_CHANGELOG: CatalogueLedger = {
  "scope": "the committed catalogue (the hand-curated rows and the registry intake) — the listings a reader’s browser merges in at runtime are not tracked",
  "generatedAt": "2026-12-12T22:14:37.310Z",
  "sourceFileMtime": "2026-12-11T21:54:07.111Z",
  "counts": {
    "entries": 211,
    "added": 147,
    "removed": 19,
    "net": 128,
    "byKind": {
      "spec-changed": 45,
      "added": 147,
      "removed": 19
    }
  },
  "entries": [
    {
      "at": "2026-12-12T03:25:56+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.2-air",
      "name": "inclusionAI: Ling 3.2 Air",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "3ea7b53"
    },
    {
      "at": "2026-12-12T03:25:56+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "3ea7b53"
    },
    {
      "at": "2026-12-12T03:25:56+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.3-astra",
      "name": "OpenAI: GPT-6.3 Astra",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "3ea7b53"
    },
    {
      "at": "2026-12-11T04:05:50+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "81305ec"
    },
    {
      "at": "2026-12-11T04:05:50+05:30",
      "kind": "spec-changed",
      "modelId": "or-particle-ai__particle-1",
      "name": "Particle AI: Particle-1",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "81305ec"
    },
    {
      "at": "2026-12-10T03:22:35+05:30",
      "kind": "spec-changed",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "name": "Baidu: ERNIE-5.5-Flash-Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "6e21374"
    },
    {
      "at": "2026-12-10T03:22:35+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-nano-banana-3",
      "name": "Google: Nano Banana 3",
      "providerId": "google",
      "evidence": "commit",
      "commit": "6e21374"
    },
    {
      "at": "2026-12-10T03:22:35+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "6e21374"
    },
    {
      "at": "2026-12-10T03:22:35+05:30",
      "kind": "added",
      "modelId": "or-meta__muse-ember-1.1",
      "name": "Meta: Muse Ember 1.1 (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "6e21374"
    },
    {
      "at": "2026-12-10T03:22:35+05:30",
      "kind": "removed",
      "modelId": "or-stealth__tinsel-alpha",
      "name": "Tinsel Alpha",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "6e21374"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or--recursive__flint-latest",
      "name": "Recursive: Flint Latest (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-anthropic__claude-mythos-5",
      "name": "Anthropic: Claude Mythos 5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-anthropic__claude-mythos-5.1",
      "name": "Anthropic: Claude Mythos 5.1",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-anthropic__claude-mythos-5.2",
      "name": "Anthropic: Claude Mythos 5.2",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-minimax__minimax-m4",
      "name": "MiniMax: MiniMax M4",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-5.6-cyber",
      "name": "OpenAI: GPT-5.6 Cyber",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "spec-changed",
      "modelId": "or-particle-ai__particle-1",
      "name": "Particle AI: Particle-1 (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-qwen__qwen4-35b-a3b",
      "name": "Qwen: Qwen4 35B A3B",
      "providerId": "qwen",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "removed",
      "modelId": "or-recursive__flint-v1.0",
      "name": "Recursive: Flint (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-recursive__flint-v1.1",
      "name": "Recursive: Flint 1.1 (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "spec-changed",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "name": "Ricursive: Ripple 65B Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-stealth__tinsel-alpha",
      "name": "Tinsel Alpha",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "spec-changed",
      "modelId": "or-stepfun__step-5",
      "name": "StepFun: Step 5",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-07T21:33:34+05:30",
      "kind": "added",
      "modelId": "or-z-ai__glm-5.4",
      "name": "Z.ai: GLM 5.4",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "0b55f6a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or--google__gemini-carbon-latest",
      "name": "Google: Gemini Carbon Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or--google__gemini-hydrogen-latest",
      "name": "Google: Gemini Hydrogen Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or--google__gemini-neon-latest",
      "name": "Google: Gemini Neon Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or--moonshotai__kimi-pro-latest",
      "name": "MoonshotAI: Kimi Pro Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or--unbiased__pareto-latest",
      "name": "Pareto Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-amazon__ergo-1.0",
      "name": "Amazon Ergo",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-google__gemma-4-26b-a4b-it",
      "name": "Google: Gemma 4 26B A4B  (free)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-google__gemma-4-31b-it",
      "name": "Google: Gemma 4 31B (free)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-google__lyria-3-clip-preview",
      "name": "Google: Lyria 3 Clip Preview",
      "providerId": "google",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-google__lyria-3-pro-preview",
      "name": "Google: Lyria 3 Pro Preview",
      "providerId": "google",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__ling-3.2-air",
      "name": "inclusionAI: Ling 3.2 Air",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__lingsante-3.1-air-vl",
      "name": "inclusionAI: LingSante 3.1 Air VL",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "spec-changed",
      "modelId": "or-liquid__lfm-3-1.7b",
      "name": "LiquidAI: LFM3-1.7B (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "name": "Moondream: Moondream 3.1",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-nex-agi__nex-n2.6",
      "name": "Nex AGI: Nex-N2.6",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-nvidia__nemotron-3-nano-omni-30b-a3b-reasoning",
      "name": "NVIDIA: Nemotron 3 Nano Omni (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-nvidia__nemotron-3-ultra-550b-a55b",
      "name": "NVIDIA: Nemotron 3 Ultra (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-nvidia__nemotron-3.5-lightning",
      "name": "NVIDIA: Nemotron 3.5 Lightning (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "spec-changed",
      "modelId": "or-nvidia__nemotron-3.5-super-vl",
      "name": "NVIDIA: Nemotron 3.5 Super VL (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow",
        "freeTierType"
      ],
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-scaledown__toolcall",
      "name": "ScaleDown: Toolcall (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-stepfun__step-5",
      "name": "StepFun: Step 5",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-stepfun__step-5-preview",
      "name": "StepFun: Step 5 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-unbiased__pareto-26.10",
      "name": "Pareto 26.10",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "removed",
      "modelId": "or-unbiased__pareto-26.9",
      "name": "Pareto 26.9",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-upstage__solar-mini-4-5",
      "name": "Upstage: Solar Mini 4.5 (Preview)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-upstage__solar-pro-4-contributor",
      "name": "Upstage: Solar Pro 4 Contributor",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-12-03T20:16:16+05:30",
      "kind": "added",
      "modelId": "or-xiaomi__mimo-v2.6-flash-mopd",
      "name": "Xiaomi: MiMo-V2.6-Flash-MOPD",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "b1d365a"
    },
    {
      "at": "2026-11-24T03:12:37+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "name": "inclusionAI: Ling 3.1 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "0c03438"
    },
    {
      "at": "2026-11-22T04:01:44+05:30",
      "kind": "added",
      "modelId": "or-radixark__daisyrose-27b",
      "name": "RadixArk: DaisyRose 27B",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "8879498"
    },
    {
      "at": "2026-11-22T04:01:44+05:30",
      "kind": "added",
      "modelId": "or-thinkingmachines__inkling-2-mini",
      "name": "Thinking Machines: Inkling 2 Mini",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "8879498"
    },
    {
      "at": "2026-11-21T03:06:13+05:30",
      "kind": "added",
      "modelId": "or-mistralai__pixtral-large-2502",
      "name": "Mistral: Pixtral Large 2502",
      "providerId": "mistral",
      "evidence": "commit",
      "commit": "34f8a45"
    },
    {
      "at": "2026-11-19T18:34:30+05:30",
      "kind": "spec-changed",
      "modelId": "or-tencent__hy4-flash",
      "name": "Tencent: Hy4 flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "8117182"
    },
    {
      "at": "2026-11-19T03:08:17+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-4-neon",
      "name": "Google: Gemini 4 Neon",
      "providerId": "google",
      "evidence": "commit",
      "commit": "86bba8c"
    },
    {
      "at": "2026-11-18T04:00:11+05:30",
      "kind": "spec-changed",
      "modelId": "or-nex-agi__nex-n2.6",
      "name": "Nex AGI: Nex-N2.6",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "b2c502b"
    },
    {
      "at": "2026-11-18T04:00:11+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.2-astra",
      "name": "OpenAI: GPT-6.2 Astra",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "b2c502b"
    },
    {
      "at": "2026-11-18T04:00:11+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.2-astra-pro",
      "name": "OpenAI: GPT-6.2 Astra Pro",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "b2c502b"
    },
    {
      "at": "2026-11-18T04:00:11+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.2-sol",
      "name": "OpenAI: GPT-6.2 Sol",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "b2c502b"
    },
    {
      "at": "2026-11-18T04:00:11+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.2-sol-pro",
      "name": "OpenAI: GPT-6.2 Sol Pro",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "b2c502b"
    },
    {
      "at": "2026-11-17T03:56:43+05:30",
      "kind": "added",
      "modelId": "or-qwen__qwen4-max",
      "name": "Qwen: Qwen4 Max",
      "providerId": "qwen",
      "evidence": "commit",
      "commit": "dd3d287"
    },
    {
      "at": "2026-11-17T03:56:43+05:30",
      "kind": "added",
      "modelId": "or-tencent__hy4-flash",
      "name": "Tencent: Hy4 flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "dd3d287"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "name": "LiquidAI: LFM2.5-24B-A2B",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-liquid__lfm-3-1.7b",
      "name": "LiquidAI: LFM3-1.7B",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-mistralai__mistral-large-4-0",
      "name": "Mistral: Mistral Large 4",
      "providerId": "mistral",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T11:14:33+05:30",
      "kind": "spec-changed",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "name": "PrismML: Ternary Bonsai 2 9B",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "4b3316e"
    },
    {
      "at": "2026-11-15T00:51:54+05:30",
      "kind": "spec-changed",
      "modelId": "or-kt__midm-k-3.0-pro",
      "name": "KT: Mi:dm K 3.0 Pro",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "a98b403"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "name": "Moondream: Moondream 3.1",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-nvidia__nemotron-3.5-super-vl",
      "name": "NVIDIA: Nemotron 3.5 Super VL",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-recursive__flint-v1.0",
      "name": "Recursive: Flint (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "name": "Reflection: Beam 1.0 501B A23B",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "name": "Ricursive: Ripple 65B Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-stepfun__step-5-preview",
      "name": "StepFun: Step 5 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T21:23:59+05:30",
      "kind": "spec-changed",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "parameterSize"
      ],
      "commit": "ee245f4"
    },
    {
      "at": "2026-11-14T17:11:32+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-4-hydrogen",
      "name": "Google: Gemini 4 Hydrogen",
      "providerId": "google",
      "evidence": "commit",
      "commit": "5505221"
    },
    {
      "at": "2026-11-14T17:11:32+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "5505221"
    },
    {
      "at": "2026-11-14T17:11:32+05:30",
      "kind": "spec-changed",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "5505221"
    },
    {
      "at": "2026-11-14T16:47:36+05:30",
      "kind": "removed",
      "modelId": "or-google__gemini-4-hydrogen",
      "name": "Google: Gemini 4 Hydrogen",
      "providerId": "google",
      "evidence": "commit",
      "commit": "85e56dd"
    },
    {
      "at": "2026-11-14T16:47:36+05:30",
      "kind": "removed",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "85e56dd"
    },
    {
      "at": "2026-11-14T16:47:36+05:30",
      "kind": "spec-changed",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "85e56dd"
    },
    {
      "at": "2026-11-14T03:22:43+05:30",
      "kind": "removed",
      "modelId": "or-apodex__apodex-1.1-mini",
      "name": "Apodex: Apodex 1.1 Mini (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "ca8b572"
    },
    {
      "at": "2026-11-14T03:22:43+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__ling-3.2-flash",
      "name": "inclusionAI: Ling 3.2 Flash (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "ca8b572"
    },
    {
      "at": "2026-11-13T03:31:13+05:30",
      "kind": "added",
      "modelId": "or-apodex__apodex-1.1-mini",
      "name": "Apodex: Apodex 1.1 Mini (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "cae9354"
    },
    {
      "at": "2026-11-13T03:31:13+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-4-hydrogen",
      "name": "Google: Gemini 4 Hydrogen",
      "providerId": "google",
      "evidence": "commit",
      "commit": "cae9354"
    },
    {
      "at": "2026-11-13T03:31:13+05:30",
      "kind": "spec-changed",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small",
      "providerId": "openrouter",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "cae9354"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or--unbiased__pareto-latest",
      "name": "Pareto Latest",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-anthropic__claude-fable-5.2",
      "name": "Anthropic: Claude Fable 5.2",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-baidu__ernie-5.5-flash-preview",
      "name": "Baidu: ERNIE-5.5-Flash-Preview (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-baidu__ernie-light-dt-1.0-intl",
      "name": "Baidu: ERNIE-Light-DT-1.0",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-deepseek__deepseek-v4.1-flash-1017",
      "name": "DeepSeek: DeepSeek V4.1 Flash 1017",
      "providerId": "deepseek",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-elorian__glimpse",
      "name": "Elorian: Glimpse",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-4-argon",
      "name": "Google: Gemini 4 Argon",
      "providerId": "google",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-4-carbon",
      "name": "Google: Gemini 4 Carbon",
      "providerId": "google",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-nano-banana-2.1",
      "name": "Google: Nano Banana 2.1",
      "providerId": "google",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-omni-1.1-flash",
      "name": "Google: Gemini Omni 1.1 Flash",
      "providerId": "google",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-google__gemini-omni-1.2-flash",
      "name": "Google: Gemini Omni 1.2 Flash",
      "providerId": "google",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-inclusionai__ling-3.1-flash",
      "name": "inclusionAI: Ling 3.1 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-kt__midm-k-3.0-pro",
      "name": "KT: Mi:dm K 3.0 Pro",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-liquid__lfm-2.5-24b-a2b",
      "name": "LiquidAI: LFM2.5-24B-A2B",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-liquid__lfm-3-1.7b",
      "name": "LiquidAI: LFM3-1.7B",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-meta__muse-ember",
      "name": "Meta: Muse Ember",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-meta__muse-spark-open",
      "name": "Meta: Muse Spark Open",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-meta__muse-wonder",
      "name": "Meta: Muse Wonder",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-minimax__minimax-m3.1-flash",
      "name": "MiniMax: MiniMax M3.1 Flash",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-mistralai__mistral-large-4-0",
      "name": "Mistral: Mistral Large 4",
      "providerId": "mistral",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-moondream__moondream3-preview",
      "name": "Moondream: Moondream 3 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-moondream__moondream3.1-9b-a2b",
      "name": "Moondream: Moondream 3.1",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-moonshotai__kimi-k3.1-pro",
      "name": "MoonshotAI: Kimi K3.1 Pro",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-motif-technologies__motif-3",
      "name": "Motif Technologies: Motif 3",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-nex-agi__nex-n2.6",
      "name": "Nex AGI: Nex-N2.6",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-nvidia__nemotron-3.5-super-vl",
      "name": "NVIDIA: Nemotron 3.5 Super VL",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.1-sol",
      "name": "OpenAI: GPT-6.1 Sol",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.1-sol-pro",
      "name": "OpenAI: GPT-6.1 Sol Pro",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.1-terra",
      "name": "OpenAI: GPT-6.1 Terra",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-openai__gpt-6.1-terra-pro",
      "name": "OpenAI: GPT-6.1 Terra Pro",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-particle-ai__particle-1",
      "name": "Particle AI: Particle-1",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-prism-ml__ternary-bonsai-2-9b",
      "name": "PrismML: Ternary Bonsai 2 9B",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-recursive__flint-v1.0",
      "name": "Recursive: Flint (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-reflection__beam-1.0-501b-a23b",
      "name": "Reflection: Beam 1.0 501B A23B",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-ricursiveai__ripple-65b-preview",
      "name": "Ricursive: Ripple 65B Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-scaledown__extract",
      "name": "ScaleDown: Extract",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-scaledown__summarize",
      "name": "ScaleDown: Summarize",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-stepfun__step-5-preview",
      "name": "StepFun: Step 5 Preview",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-tencent__hy4",
      "name": "Tencent: Hy4",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-thinkingmachines__inkling-2-small",
      "name": "Thinking Machines: Inkling 2 Small (free)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-unbiased__pareto-26.10",
      "name": "Pareto 26.10",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-unbiased__pareto-26.9",
      "name": "Pareto 26.9",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-11-12T22:14:29+05:30",
      "kind": "added",
      "modelId": "or-z-ai__glm-5.3-flashx-legal",
      "name": "Z.ai: GLM 5.3 FlashX Legal",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "c66e1fb"
    },
    {
      "at": "2026-10-28T20:38:42+05:30",
      "kind": "spec-changed",
      "modelId": "minimax-m3",
      "name": "MiniMax M3 (Abab 6.5s Series)",
      "providerId": "minimax",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "83b5e94"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "codestral-2501",
      "name": "Mistral: Codestral 25.01 (Latest)",
      "providerId": "mistral",
      "evidence": "commit",
      "fields": [
        "contextWindow",
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "deepseek-flash",
      "name": "DeepSeek: DeepSeek Flash",
      "providerId": "deepseek",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "deepseek-v4-pro",
      "name": "DeepSeek: DeepSeek V4 Pro",
      "providerId": "deepseek",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "gemini-3.8-flash",
      "name": "Google Gemini 3.8 Flash",
      "providerId": "google",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "gpt-6-luna",
      "name": "OpenAI: GPT-6 Luna",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "grok-2",
      "name": "xAI: Grok-2 (State of the Art)",
      "providerId": "xai",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "grok-4.7",
      "name": "xAI: Grok 4.7",
      "providerId": "xai",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "groq-gpt-oss-120b",
      "name": "Groq: GPT-OSS 120B",
      "providerId": "groq",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "minimax-m3",
      "name": "MiniMax M3 (Abab 6.5s Series)",
      "providerId": "minimax",
      "evidence": "commit",
      "fields": [
        "contextWindow",
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "minimax-text-01",
      "name": "MiniMax Text-01 (1M Context)",
      "providerId": "minimax",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "ollama-deepseek-r1-8b",
      "name": "Ollama: DeepSeek-R1 Distill 8B (Local)",
      "providerId": "ollama",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "qwen-2.5-coder-32b",
      "name": "Alibaba: Qwen 2.5 Coder 32B Instruct",
      "providerId": "qwen",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "qwq-32b-preview",
      "name": "Alibaba: QwQ 32B Preview (Reasoning)",
      "providerId": "qwen",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "spec-changed",
      "modelId": "together-llama-3.3-70b",
      "name": "Together: Meta Llama 3.3 70B Turbo",
      "providerId": "together",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "66626c3"
    },
    {
      "at": "2026-10-26T18:55:41+05:30",
      "kind": "added",
      "modelId": "together-muse-glimmer-30b",
      "name": "Together: Meta Muse Glimmer 30B",
      "providerId": "together",
      "evidence": "commit",
      "commit": "66626c3"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-fable-5",
      "name": "Anthropic: Claude Fable 5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-fable-5-1",
      "name": "Anthropic: Claude Fable 5.1",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-haiku-4-5",
      "name": "Anthropic: Claude Haiku 4.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-haiku-5-5",
      "name": "Anthropic: Claude Haiku 5.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-4-5",
      "name": "Anthropic: Claude Opus 4.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-4-6",
      "name": "Anthropic: Claude Opus 4.6",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-4-7",
      "name": "Anthropic: Claude Opus 4.7",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-4-8",
      "name": "Anthropic: Claude Opus 4.8",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-5",
      "name": "Anthropic: Claude Opus 5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-opus-5-5",
      "name": "Anthropic: Claude Opus 5.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-sonnet-4-5",
      "name": "Anthropic: Claude Sonnet 4.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-sonnet-4-6",
      "name": "Anthropic: Claude Sonnet 4.6",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-sonnet-5",
      "name": "Anthropic: Claude Sonnet 5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-17T17:21:00+05:30",
      "kind": "added",
      "modelId": "claude-sonnet-5-5",
      "name": "Anthropic: Claude Sonnet 5.5",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "aaadd21"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "gemini-1.5-pro-free",
      "name": "Google Gemini 1.5 Pro (2M Context)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "gemini-2.0-flash-free",
      "name": "Google Gemini 2.0 Flash (Free Tier)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "gemini-2.0-flash-thinking",
      "name": "Google Gemini 2.0 Flash Thinking (Free Tier)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "added",
      "modelId": "gemini-2.5-flash",
      "name": "Google Gemini 2.5 Flash",
      "providerId": "google",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "spec-changed",
      "modelId": "groq-deepseek-r1-70b",
      "name": "Groq: DeepSeek-R1 Distill Llama 70B",
      "providerId": "groq",
      "evidence": "commit",
      "fields": [
        "freeTierType"
      ],
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "spec-changed",
      "modelId": "groq-llama-3.3-70b",
      "name": "Groq: Meta Llama 3.3 70B Versatile",
      "providerId": "groq",
      "evidence": "commit",
      "fields": [
        "contextWindow",
        "freeTierType"
      ],
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "spec-changed",
      "modelId": "llama-3.3-70b-nim",
      "name": "NVIDIA NIM: Meta Llama 3.3 70B Instruct",
      "providerId": "nvidia_nim",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "spec-changed",
      "modelId": "minimax-m3",
      "name": "MiniMax M3 (Abab 6.5s Series)",
      "providerId": "minimax",
      "evidence": "commit",
      "fields": [
        "contextWindow"
      ],
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "openrouter-deepseek-r1-free",
      "name": "OpenRouter: DeepSeek-R1 (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "openrouter-llama-3.3-70b-free",
      "name": "OpenRouter: Meta Llama 3.3 70B (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-10-10T17:08:56+05:30",
      "kind": "removed",
      "modelId": "openrouter-qwen-coder-free",
      "name": "OpenRouter: Qwen 2.5 Coder 32B (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "a6b18f7"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "amazon-nova-pro",
      "name": "Amazon Bedrock: Nova Pro",
      "providerId": "amazon",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "claude-3-5-haiku",
      "name": "Anthropic: Claude 3.5 Haiku",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "claude-3-5-sonnet",
      "name": "Anthropic: Claude 3.5 Sonnet (Latest)",
      "providerId": "anthropic",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "codestral-2501",
      "name": "Mistral: Codestral 25.01 (Latest)",
      "providerId": "mistral",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "command-r-plus",
      "name": "Cohere: Command R+ (RAG Master)",
      "providerId": "cohere",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "deepseek-r1-direct",
      "name": "DeepSeek-R1 (671B MoE Direct)",
      "providerId": "deepseek",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "deepseek-r1-nim",
      "name": "NVIDIA NIM: DeepSeek-R1 (Enterprise Host)",
      "providerId": "nvidia_nim",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "deepseek-v3-direct",
      "name": "DeepSeek-V3 (Direct API)",
      "providerId": "deepseek",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "gemini-1.5-pro-free",
      "name": "Google Gemini 1.5 Pro (2M Context)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "gemini-2.0-flash-free",
      "name": "Google Gemini 2.0 Flash (Free Tier)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "gemini-2.0-flash-thinking",
      "name": "Google Gemini 2.0 Flash Thinking (Free Tier)",
      "providerId": "google",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "glm-4-flash-free",
      "name": "Zhipu AI: GLM-4-Flash (100% Free Forever)",
      "providerId": "zhipu",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "gpt-4o",
      "name": "OpenAI: GPT-4o (Omni Frontier)",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "gpt-4o-mini",
      "name": "OpenAI: GPT-4o mini",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "grok-2",
      "name": "xAI: Grok-2 (State of the Art)",
      "providerId": "xai",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "groq-deepseek-r1-70b",
      "name": "Groq: DeepSeek-R1 Distill Llama 70B",
      "providerId": "groq",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "groq-llama-3.3-70b",
      "name": "Groq: Meta Llama 3.3 70B Versatile",
      "providerId": "groq",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "llama-3.1-405b-nim",
      "name": "NVIDIA NIM: Meta Llama 3.1 405B Instruct",
      "providerId": "nvidia_nim",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "llama-3.3-70b-nim",
      "name": "NVIDIA NIM: Meta Llama 3.3 70B Instruct",
      "providerId": "nvidia_nim",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "minimax-m3",
      "name": "MiniMax M3 (Abab 6.5s Series)",
      "providerId": "minimax",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "minimax-text-01",
      "name": "MiniMax Text-01 (1M Context)",
      "providerId": "minimax",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "mistral-large-2",
      "name": "Mistral: Mistral Large 2 (123B)",
      "providerId": "mistral",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "nemo-3-ultra",
      "name": "NVIDIA NeMo 3 Ultra (Nemotron-4 340B / 70B)",
      "providerId": "nvidia_nim",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "o1-preview",
      "name": "OpenAI: o1 Reasoning (Frontier Math & Logic)",
      "providerId": "openai",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "ollama-deepseek-r1-8b",
      "name": "Ollama: DeepSeek-R1 Distill 8B (Local)",
      "providerId": "ollama",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "ollama-qwen-coder-7b",
      "name": "Ollama: Qwen 2.5 Coder 7B (Local Offline)",
      "providerId": "ollama",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "openrouter-deepseek-r1-free",
      "name": "OpenRouter: DeepSeek-R1 (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "openrouter-llama-3.3-70b-free",
      "name": "OpenRouter: Meta Llama 3.3 70B (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "openrouter-qwen-coder-free",
      "name": "OpenRouter: Qwen 2.5 Coder 32B (Free Tier)",
      "providerId": "openrouter",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "phi-4-14b",
      "name": "Microsoft: Phi-4 (14B Reasoning)",
      "providerId": "microsoft",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "qwen-2.5-coder-32b",
      "name": "Alibaba: Qwen 2.5 Coder 32B Instruct",
      "providerId": "qwen",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "qwq-32b-preview",
      "name": "Alibaba: QwQ 32B Preview (Reasoning)",
      "providerId": "qwen",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "sonar-huge-online",
      "name": "Perplexity: Sonar Huge (Live Web Grounded)",
      "providerId": "perplexity",
      "evidence": "commit",
      "commit": "2d6b001"
    },
    {
      "at": "2026-09-13T21:13:40+05:30",
      "kind": "added",
      "modelId": "together-llama-3.3-70b",
      "name": "Together: Meta Llama 3.3 70B Turbo",
      "providerId": "together",
      "evidence": "commit",
      "commit": "2d6b001"
    }
  ]
};
