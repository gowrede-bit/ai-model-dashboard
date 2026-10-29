/**
 * Catalogue changelog — GENERATED FILE, do not edit by hand.
 *
 * Regenerate with:  node scripts/catalogue-changelog.mjs
 *
 * Scope: hand-curated catalogue (src/data/modelsData.ts) — registry-sourced models are not tracked.
 *
 * `evidence` says how each change is known. `commit` means a git commit records it and
 * `commit` cites the SHA. `observed` means it was found in the working tree before it was
 * committed, dated by the source file's mtime — coarse, and labelled as such. Nothing is
 * inferred: a change with no date is not given one.
 */
import type { CatalogueLedger } from '../types/catalogue';

export const CATALOGUE_CHANGELOG: CatalogueLedger = {
  "scope": "hand-curated catalogue (src/data/modelsData.ts) — registry-sourced models are not tracked",
  "generatedAt": "2026-10-29T13:53:59.717Z",
  "sourceFileMtime": "2026-10-28T15:20:16.254Z",
  "counts": {
    "entries": 75,
    "added": 56,
    "removed": 6,
    "net": 50,
    "byKind": {
      "spec-changed": 13,
      "added": 56,
      "removed": 6
    }
  },
  "entries": [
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
