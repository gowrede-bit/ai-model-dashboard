import type { AIModel } from '../types/model';

export const MODELS_DATA: AIModel[] = [
  // ==================== ANTHROPIC ====================
  {
    id: 'claude-3-5-sonnet',
    name: 'Anthropic: Claude 3.5 Sonnet (Latest)',
    shortName: 'Claude 3.5 Sonnet',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Agents',
    description: 'The global standard in software engineering, complex architectural refactoring, tool use, and multimodal artifact generation.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · 99.9% Uptime SLA',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Free tier on claude.ai web. API is paid ($3 / $15 per 1M tokens) with $5 initial credits.',
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      creditsOnSignup: '$5 Developer Credit'
    },
    rateLimits: {
      rpm: 50,
      tpm: 160000
    },
    bestFor: ['Full repo coding', 'Agentic tool use', 'Complex debugging', 'System architecture'],
    recommendedFallbacks: ['nemo-3-ultra', 'gemini-2.0-flash-free', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    // Anthropic wants its own alias, not our short name — sending "claude-3-5-sonnet" is rejected.
    upstreamModelId: 'claude-3-5-sonnet-latest',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Claude 3.5', 'Industry Benchmark', '200k Context'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2024-10-22'
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Anthropic: Claude 3.5 Haiku',
    shortName: 'Claude 3.5 Haiku',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    providerBadgeColor: '#D97706',
    category: 'chat',
    categoryLabel: 'Ultra-Fast Lightweight',
    description: 'Blazingly fast, highly intelligent compact model matching the original Claude 3 Opus on many benchmarks at a fraction of the cost.',
    contextWindow: 200000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Low latency',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($0.80 / $4.00 per 1M tokens).',
      inputPerMillion: 0.80,
      outputPerMillion: 4.00
    },
    rateLimits: {
      rpm: 100,
      tpm: 200000
    },
    bestFor: ['Fast inline completions', 'Sub-second chat', 'High volume pipelines'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    upstreamModelId: 'claude-3-5-haiku-latest',
    apiFormat: 'anthropic',
    tags: ['Anthropic', 'Haiku', 'Fast'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== OPENAI ====================
  {
    id: 'gpt-4o',
    name: 'OpenAI: GPT-4o (Omni Frontier)',
    shortName: 'GPT-4o',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'coding',
    categoryLabel: 'Multimodal Flagship',
    description: 'OpenAI flagship model with native audio, vision, and text processing. High coding performance and structured output reliability.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Global CDN active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Free tier on web chat. API is paid ($2.50 / $10.00 per 1M tokens).',
      inputPerMillion: 2.50,
      outputPerMillion: 10.00,
      creditsOnSignup: '$5 Free Trial Credit'
    },
    rateLimits: {
      rpm: 500,
      tpm: 300000
    },
    bestFor: ['General coding', 'Multimodal vision QA', 'Enterprise tools'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'llama-3.3-70b-nim', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'GPT-4o', 'Multimodal', '128k'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'gpt-4o-mini',
    name: 'OpenAI: GPT-4o mini',
    shortName: 'GPT-4o mini',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'chat',
    categoryLabel: 'Cost-Efficient Omni',
    description: 'Ultra-cheap, high speed model outperforming GPT-3.5 Turbo across all benchmarks with 128k context.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · High throughput',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Ultra-low cost ($0.15 / $0.60 per 1M tokens).',
      inputPerMillion: 0.15,
      outputPerMillion: 0.60
    },
    rateLimits: {
      rpm: 1000,
      tpm: 2000000
    },
    bestFor: ['Lightweight classification', 'Chatbots', 'Summarization'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'Mini', 'Cheap'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'o1-preview',
    name: 'OpenAI: o1 Reasoning (Frontier Math & Logic)',
    shortName: 'OpenAI o1',
    providerId: 'openai',
    providerName: 'OpenAI',
    providerBadgeColor: '#10A37F',
    category: 'reasoning',
    categoryLabel: 'Deep Chain-of-Thought',
    description: 'Breakthrough reasoning model designed to spend more time thinking before answering. World champion math & competitive coding.',
    contextWindow: 128000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Compute-heavy reasoning active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'High-tier pricing ($15.00 / $60.00 per 1M tokens).',
      inputPerMillion: 15.00,
      outputPerMillion: 60.00
    },
    rateLimits: {
      rpm: 20,
      tpm: 100000
    },
    bestFor: ['PhD-level science', 'Competitive programming', 'Complex algorithm design'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra', 'gemini-2.0-flash-thinking'],
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenAI', 'o1', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== NVIDIA NIM ====================
  {
    id: 'nemo-3-ultra',
    name: 'NVIDIA NeMo 3 Ultra (Nemotron-4 340B / 70B)',
    shortName: 'NeMo 3 Ultra',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: 'Advanced Reasoning & Code',
    description: 'NVIDIA flagship frontier reasoning & synthetic data generation model. Optimized for CUDA architectures and complex logic.',
    contextWindow: 128000,
    parameterSize: 'Nemotron 70B / 340B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Hardware accelerated (NVIDIA H100 SXM5 cluster)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '1,000 free inference credits on build.nvidia.com upon signing up (No credit card needed).',
      creditsOnSignup: '1,000 API Credits (~250,000 queries)',
      inputPerMillion: 0.60,
      outputPerMillion: 1.80
    },
    rateLimits: {
      rpm: 40,
      rpd: 5000,
      tpm: 120000
    },
    bestFor: ['Mathematical reasoning', 'Complex architecture design', 'Synthetic data generation', 'Enterprise coding'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'gemini-2.0-flash-thinking'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'Reasoning', 'H100 Powered', 'Free Credits'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2024-10-01'
  },
  {
    id: 'llama-3.3-70b-nim',
    name: 'NVIDIA NIM: Meta Llama 3.3 70B Instruct',
    shortName: 'Llama 3.3 70B NIM',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'coding',
    categoryLabel: 'General & Coding',
    description: 'Meta’s latest Llama 3.3 70B running on NVIDIA TensorRT-LLM engine. Unmatched instruction following, agentic tool use, and coding precision.',
    contextWindow: 128000,
    parameterSize: '70B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · TensorRT-LLM optimized',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free credits on NVIDIA NIM portal. Replenished for active developers.',
      creditsOnSignup: '1,000 API Credits',
      inputPerMillion: 0.70,
      outputPerMillion: 0.90
    },
    rateLimits: {
      rpm: 40,
      rpd: 4000,
      tpm: 100000
    },
    bestFor: ['Fullstack coding', 'Agents & Tool calling', 'Code analysis', 'Fast responses'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'openrouter-llama-3.3-70b-free'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'Llama 3.3', 'TensorRT', 'Recommended Drop-in'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'deepseek-r1-nim',
    name: 'NVIDIA NIM: DeepSeek-R1 (Enterprise Host)',
    shortName: 'DeepSeek-R1 (NIM)',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: 'Deep Reasoning (R1)',
    description: 'Full DeepSeek-R1 671B MoE reasoning model hosted on NVIDIA infrastructure with dedicated throughput.',
    contextWindow: 64000,
    parameterSize: '671B MoE',
    freeTierType: 'Free Trial Credits',
    status: 'degraded',
    statusMessage: 'High Demand · Queue wait times ~4s during peak hours',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '1,000 free credits on NVIDIA developer account.',
      inputPerMillion: 0.80,
      outputPerMillion: 2.40
    },
    rateLimits: {
      rpm: 15,
      rpd: 1000,
      tpm: 40000
    },
    bestFor: ['Complex math proof', 'Algorithmic code generation', 'Deep chain-of-thought'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'gemini-2.0-flash-thinking'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', 'DeepSeek-R1', 'Reasoning', 'Frontier'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'llama-3.1-405b-nim',
    name: 'NVIDIA NIM: Meta Llama 3.1 405B Instruct',
    shortName: 'Llama 3.1 405B (NIM)',
    providerId: 'nvidia_nim',
    providerName: 'NVIDIA NIM',
    providerBadgeColor: '#76B900',
    category: 'reasoning',
    categoryLabel: '405B Frontier Giant',
    description: 'The largest open-weight model on earth running on 8x H100 clusters. Unmatched synthetic data and domain reasoning.',
    contextWindow: 128000,
    parameterSize: '405B Dense',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Multi-node NVLink cluster',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free credits on NVIDIA NIM.',
      inputPerMillion: 3.00,
      outputPerMillion: 3.00
    },
    rateLimits: {
      rpm: 10,
      rpd: 500,
      tpm: 60000
    },
    bestFor: ['Model distillation', 'Synthetic benchmark creation', 'Complex domain research'],
    recommendedFallbacks: ['claude-3-5-sonnet', 'nemo-3-ultra'],
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['NVIDIA NIM', '405B', 'Meta'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== GOOGLE AI STUDIO ====================
  {
    id: 'gemini-2.0-flash-free',
    name: 'Google Gemini 2.0 Flash (Free Tier)',
    shortName: 'Gemini 2.0 Flash',
    providerId: 'google',
    providerName: 'Google AI Studio',
    providerBadgeColor: '#3B82F6',
    category: 'coding',
    categoryLabel: 'Next-Gen Multimodal & Code',
    description: 'Google’s breakthrough Gemini 2.0 Flash model. Incredibly fast, 1M context window, multimodal vision/audio input, and native tool calling.',
    contextWindow: 1048576,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · High throughput (15 RPM / 1,500 RPD free)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '15 RPM, 1,000,000 TPM, and 1,500 Requests per day 100% Free forever in Google AI Studio. No credit card required.',
      inputPerMillion: 0.10,
      outputPerMillion: 0.40
    },
    rateLimits: {
      rpm: 15,
      rpd: 1500,
      tpm: 1000000,
      notes: 'Most generous free token throughput in the industry (1M TPM free!)'
    },
    bestFor: ['Large repo ingestion', 'Fast coding assistance', 'Multimodal image/diagram parsing', 'Agent workflows'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'nemo-3-ultra'],
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiFormat: 'openai',
    tags: ['Google', '1M Context', '15 RPM Free', '1M TPM Free', 'Multimodal'],
    openCodeCompatible: true,
    requiresCreditCard: false,
    releaseDate: '2024-12-11'
  },
  {
    id: 'gemini-2.0-flash-thinking',
    name: 'Google Gemini 2.0 Flash Thinking (Free Tier)',
    shortName: 'Gemini 2.0 Flash Thinking',
    providerId: 'google',
    providerName: 'Google AI Studio',
    providerBadgeColor: '#3B82F6',
    category: 'reasoning',
    categoryLabel: 'Chain-of-Thought Reasoning',
    description: 'Experimental reasoning variant of Gemini 2.0 Flash that exposes internal thought trace before answering. Exceptional at math and coding bugs.',
    contextWindow: 1048576,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Chain-of-thought visible',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '10 RPM / 1,500 RPD free during developer preview in AI Studio.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 10,
      rpd: 1500,
      tpm: 500000
    },
    bestFor: ['Difficult debugging', 'Competitive programming', 'Complex logical architectures'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra'],
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiFormat: 'openai',
    tags: ['Google', 'Thinking Mode', 'Reasoning', 'Free Preview'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'gemini-1.5-pro-free',
    name: 'Google Gemini 1.5 Pro (2M Context)',
    shortName: 'Gemini 1.5 Pro',
    providerId: 'google',
    providerName: 'Google AI Studio',
    providerBadgeColor: '#3B82F6',
    category: 'reasoning',
    categoryLabel: '2 Million Token Context',
    description: 'Gigantic 2,097,152 token context window. Ingest entire git repositories, hours of audio, and multiple books in a single prompt.',
    contextWindow: 2097152,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · 2M context active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '2 RPM / 50 Requests per day free in Google AI Studio.',
      inputPerMillion: 1.25,
      outputPerMillion: 5.00
    },
    rateLimits: {
      rpm: 2,
      rpd: 50,
      tpm: 32000
    },
    bestFor: ['Massive code repository ingestion', 'Full video analysis', 'Multi-document synthesis'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'minimax-text-01'],
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiFormat: 'openai',
    tags: ['Google', '2M Context', 'Needle in Haystack'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== GROQ CLOUD ====================
  {
    id: 'groq-llama-3.3-70b',
    name: 'Groq: Meta Llama 3.3 70B Versatile',
    shortName: 'Llama 3.3 70B (Groq)',
    providerId: 'groq',
    providerName: 'GroqCloud',
    providerBadgeColor: '#F97316',
    category: 'coding',
    categoryLabel: 'Lightning Fast Coding',
    description: 'Blazing fast inference powered by Groq LPU chips. Generates up to ~300 tokens/sec. The fastest coding experience on the web.',
    contextWindow: 128000,
    parameterSize: '70B',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · ~285 tokens/sec speed',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Developer Tier (30 RPM / 14,400 Requests per day). No CC required.',
      inputPerMillion: 0.59,
      outputPerMillion: 0.79
    },
    rateLimits: {
      rpm: 30,
      rpd: 14400,
      tpm: 6000
    },
    bestFor: ['Real-time code autocomplete', 'Instant answers', 'Interactive chat', 'Streaming CLI'],
    recommendedFallbacks: ['llama-3.3-70b-nim', 'gemini-2.0-flash-free'],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Groq LPU', '300 tok/s', '100% Free Tier', 'Editor Favorite'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'groq-deepseek-r1-70b',
    name: 'Groq: DeepSeek-R1 Distill Llama 70B',
    shortName: 'DeepSeek-R1 Distill (Groq)',
    providerId: 'groq',
    providerName: 'GroqCloud',
    providerBadgeColor: '#F97316',
    category: 'reasoning',
    categoryLabel: 'Fast Reasoning (R1)',
    description: 'Distilled DeepSeek-R1 reasoning engine running on Groq LPUs. Complete chain-of-thought at ~260 tokens per second.',
    contextWindow: 128000,
    parameterSize: '70B Distill',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · ~260 tokens/sec reasoning stream',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free tier on GroqCloud. Generous limits.',
      inputPerMillion: 0.75,
      outputPerMillion: 0.99
    },
    rateLimits: {
      rpm: 30,
      rpd: 14400,
      tpm: 6000
    },
    bestFor: ['Fast code reasoning', 'Bug root-cause analysis', 'Logic puzzles', 'Architectural breakdown'],
    recommendedFallbacks: ['nemo-3-ultra', 'gemini-2.0-flash-thinking'],
    endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Groq', 'DeepSeek-R1', 'CoT Reasoning', 'Instant Stream'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== ALIBABA CLOUD (QWEN) ====================
  {
    id: 'qwen-2.5-coder-32b',
    name: 'Alibaba: Qwen 2.5 Coder 32B Instruct',
    shortName: 'Qwen 2.5 Coder 32B',
    providerId: 'qwen',
    providerName: 'Alibaba Cloud (Qwen)',
    providerBadgeColor: '#6366F1',
    category: 'coding',
    categoryLabel: 'Open Source Coding King',
    description: 'The world’s highest benchmarked open coding model. Outperforms GPT-4o on HumanEval, MultiPL-E, and agentic benchmarks.',
    contextWindow: 131072,
    parameterSize: '32B',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · High coding precision',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free tier on OpenRouter & 1M free tokens on Alibaba DashScope.',
      inputPerMillion: 0.20,
      outputPerMillion: 0.60
    },
    rateLimits: {
      rpm: 30,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Autonomous agents', 'Python & Rust development', 'AST refactoring'],
    recommendedFallbacks: ['llama-3.3-70b-nim', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Qwen', 'Coder', 'Open Weight King', '128k'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'qwq-32b-preview',
    name: 'Alibaba: QwQ 32B Preview (Reasoning)',
    shortName: 'QwQ 32B Reasoning',
    providerId: 'qwen',
    providerName: 'Alibaba Cloud (Qwen)',
    providerBadgeColor: '#6366F1',
    category: 'reasoning',
    categoryLabel: 'Open Reasoning Model',
    description: 'Qwen’s dedicated reasoning engine competing with OpenAI o1. Explores deep tree search reasoning steps before replying.',
    contextWindow: 32768,
    parameterSize: '32B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Chain-of-thought enabled',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free credits on DashScope & HuggingFace inference.',
      inputPerMillion: 0.30,
      outputPerMillion: 0.90
    },
    rateLimits: {
      rpm: 20,
      tpm: 50000
    },
    bestFor: ['Mathematical Olympiad problems', 'Logic deduction', 'Complex algorithms'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra'],
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Qwen', 'QwQ', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MISTRAL AI ====================
  {
    id: 'codestral-2501',
    name: 'Mistral: Codestral 25.01 (Latest)',
    shortName: 'Codestral 25.01',
    providerId: 'mistral',
    providerName: 'Mistral AI',
    providerBadgeColor: '#EF4444',
    category: 'coding',
    categoryLabel: 'Specialized Code & FIM',
    description: 'Mistral’s premier 22B coding model supporting 80+ programming languages with fill-in-the-middle (FIM) and 256k context.',
    contextWindow: 256000,
    parameterSize: '22B',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Dedicated code router',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free API key on codestral.mistral.ai for developers with daily rate limits.',
      inputPerMillion: 0.30,
      outputPerMillion: 0.90
    },
    rateLimits: {
      rpm: 30,
      rpd: 1000,
      tpm: 60000
    },
    bestFor: ['Fill-in-the-middle (FIM)', 'Inline IDE completion', 'Polyglot coding (80+ langs)'],
    recommendedFallbacks: ['qwen-2.5-coder-32b', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://codestral.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Codestral', 'FIM', '256k'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'mistral-large-2',
    name: 'Mistral: Mistral Large 2 (123B)',
    shortName: 'Mistral Large 2',
    providerId: 'mistral',
    providerName: 'Mistral AI',
    providerBadgeColor: '#EF4444',
    category: 'reasoning',
    categoryLabel: 'Frontier Multilingual',
    description: 'Flagship 123B parameter model with top-tier reasoning, multilingual proficiency in 10+ languages, and 128k context.',
    contextWindow: 128000,
    parameterSize: '123B Dense',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Enterprise cluster',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid API ($2.00 / $6.00 per 1M tokens).',
      inputPerMillion: 2.00,
      outputPerMillion: 6.00
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Complex business logic', 'Multilingual translation', 'System analysis'],
    recommendedFallbacks: ['claude-3-5-sonnet', 'nemo-3-ultra'],
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Mistral', 'Large 2', '123B'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== DEEPSEEK DIRECT ====================
  {
    id: 'deepseek-v3-direct',
    name: 'DeepSeek-V3 (Direct API)',
    shortName: 'DeepSeek-V3',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'coding',
    categoryLabel: 'Frontier Coding & Chat',
    description: 'DeepSeek’s 671B parameter MoE architecture. World-class code generation at 1/10th the price of proprietary models.',
    contextWindow: 64000,
    parameterSize: '671B MoE (37B active)',
    freeTierType: 'Free Trial Credits',
    status: 'degraded',
    statusMessage: 'Degraded · Intermittent 503 during peak Asia/Europe hours',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '5 Million free tokens upon sign-up on platform.deepseek.com.',
      creditsOnSignup: '5,000,000 Free Tokens',
      inputPerMillion: 0.14,
      outputPerMillion: 0.28
    },
    rateLimits: {
      rpm: 60,
      rpd: 10000,
      tpm: 120000
    },
    bestFor: ['High volume coding', 'Architecture review', 'TypeScript & Python dev'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'nemo-3-ultra', 'gemini-2.0-flash-free'],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'V3', '5M Free Tokens', 'Ultra Cheap'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'deepseek-r1-direct',
    name: 'DeepSeek-R1 (671B MoE Direct)',
    shortName: 'DeepSeek-R1 Direct',
    providerId: 'deepseek',
    providerName: 'DeepSeek Direct',
    providerBadgeColor: '#06B6D4',
    category: 'reasoning',
    categoryLabel: 'Open Reasoning Frontier',
    description: 'Full 671B MoE reasoning model matching OpenAI o1 on AIME, MATH-500, and Codeforces.',
    contextWindow: 64000,
    parameterSize: '671B MoE',
    freeTierType: 'Free Trial Credits',
    status: 'degraded',
    statusMessage: 'High Server Traffic · Concurrency throttling',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '5M Free tokens grant.',
      inputPerMillion: 0.55,
      outputPerMillion: 2.19
    },
    rateLimits: {
      rpm: 30,
      tpm: 60000
    },
    bestFor: ['Deep mathematical reasoning', 'Formal logic verification', 'Hard algorithms'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra'],
    endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['DeepSeek', 'R1', 'Reasoning'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== XAI (GROK) ====================
  {
    id: 'grok-2',
    name: 'xAI: Grok-2 (State of the Art)',
    shortName: 'Grok-2',
    providerId: 'xai',
    providerName: 'xAI (Grok)',
    providerBadgeColor: '#A855F7',
    category: 'reasoning',
    categoryLabel: 'Frontier Multimodal & Real-time',
    description: 'xAI’s flagship frontier model with real-time knowledge synthesis, deep reasoning, and high coding capabilities.',
    contextWindow: 131072,
    parameterSize: 'Proprietary',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Low latency',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '$25 monthly free credit during developer API public beta.',
      creditsOnSignup: '$25 / month free credits',
      inputPerMillion: 2.00,
      outputPerMillion: 10.00
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Real-time news & event reasoning', 'Coding', 'Unbiased answers'],
    recommendedFallbacks: ['claude-3-5-sonnet', 'gemini-2.0-flash-free'],
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['xAI', 'Grok-2', '$25 Free Credits', 'Real-time'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== ZHIPU AI (GLM) ====================
  {
    id: 'glm-4-flash-free',
    name: 'Zhipu AI: GLM-4-Flash (100% Free Forever)',
    shortName: 'GLM-4-Flash',
    providerId: 'zhipu',
    providerName: 'Zhipu AI (GLM)',
    providerBadgeColor: '#38BDF8',
    category: 'chat',
    categoryLabel: 'Infinite Free Fast Chat',
    description: 'Tsinghua / Zhipu AI’s ultra-fast model provided 100% free with unlimited API tokens. 128k context window and high bilingual proficiency.',
    contextWindow: 128000,
    parameterSize: '30B MoE',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · 100% Free Unlimited API',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Forever via direct API. Zero balance required.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 60,
      rpd: 100000,
      tpm: 120000
    },
    bestFor: ['Free continuous pipelines', 'Chatbots', 'Bilingual English/Chinese QA'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'groq-llama-3.3-70b'],
    endpointUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    apiFormat: 'openai',
    tags: ['Zhipu', 'GLM-4', '100% Free Forever', 'Fast'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MICROSOFT AI ====================
  {
    id: 'phi-4-14b',
    name: 'Microsoft: Phi-4 (14B Reasoning)',
    shortName: 'Phi-4 (14B)',
    providerId: 'microsoft',
    providerName: 'Microsoft Azure AI',
    providerBadgeColor: '#0284C7',
    category: 'reasoning',
    categoryLabel: 'Small Language Model King',
    description: 'Microsoft’s 14B parameter reasoning model trained on synthetic textbook data. Beats GPT-4-0613 on math and logic benchmarks.',
    contextWindow: 16384,
    parameterSize: '14B Dense',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · High efficiency',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free on Ollama & Azure Free Tier.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 999999
    },
    bestFor: ['Edge devices', 'Math & logic queries', 'Local private execution'],
    recommendedFallbacks: ['qwen-2.5-coder-32b', 'groq-deepseek-r1-70b'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Microsoft', 'Phi-4', 'Reasoning', 'Local / Free'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== PERPLEXITY AI ====================
  {
    id: 'sonar-huge-online',
    name: 'Perplexity: Sonar Huge (Live Web Grounded)',
    shortName: 'Sonar Huge',
    providerId: 'perplexity',
    providerName: 'Perplexity AI',
    providerBadgeColor: '#22D3EE',
    category: 'search',
    categoryLabel: 'Online Web Search & Citations',
    description: 'Powered by Llama 3.1 405B with real-time Google/Bing web search, live citations, and fact verification.',
    contextWindow: 127072,
    parameterSize: '405B + Search Index',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · Live Web Grounding active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'Paid search API ($5.00 / $5.00 per 1M tokens + $5/1k searches).',
      inputPerMillion: 5.00,
      outputPerMillion: 5.00
    },
    rateLimits: {
      rpm: 50,
      tpm: 100000
    },
    bestFor: ['Real-time documentation lookups', 'Live news retrieval', 'Verified citations'],
    recommendedFallbacks: ['gemini-2.0-flash-free'],
    endpointUrl: 'https://api.perplexity.ai/chat/completions',
    apiFormat: 'openai',
    tags: ['Perplexity', 'Sonar', 'Web Search', 'Live Citations'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== AMAZON BEDROCK (NOVA) ====================
  {
    id: 'amazon-nova-pro',
    name: 'Amazon Bedrock: Nova Pro',
    shortName: 'Nova Pro',
    providerId: 'amazon',
    providerName: 'Amazon Bedrock (Nova)',
    providerBadgeColor: '#F59E0B',
    category: 'reasoning',
    categoryLabel: 'Enterprise Multimodal',
    description: 'Amazon’s most capable multimodal model for complex reasoning, document processing, and enterprise code.',
    contextWindow: 300000,
    parameterSize: 'Proprietary',
    freeTierType: 'Freemium / Paid',
    status: 'operational',
    statusMessage: 'Operational · AWS Global Infrastructure',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: false,
      freeTierDescription: 'AWS Free Tier credits applicable.',
      inputPerMillion: 0.80,
      outputPerMillion: 3.20
    },
    rateLimits: {
      rpm: 60,
      tpm: 120000
    },
    bestFor: ['Enterprise AWS workflows', 'Document processing', 'Multimodal analysis'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'claude-3-5-sonnet'],
    endpointUrl: 'https://bedrock-runtime.us-east-1.amazonaws.com',
    apiFormat: 'custom',
    tags: ['Amazon', 'Nova Pro', 'AWS', '300k Context'],
    openCodeCompatible: false,
    requiresCreditCard: true
  },

  // ==================== COHERE ====================
  {
    id: 'command-r-plus',
    name: 'Cohere: Command R+ (RAG Master)',
    shortName: 'Command R+',
    providerId: 'cohere',
    providerName: 'Cohere',
    providerBadgeColor: '#14B8A6',
    category: 'coding',
    categoryLabel: 'Enterprise RAG & Tool Use',
    description: 'Purpose-built for enterprise Retrieval-Augmented Generation (RAG) with built-in citation grounding and multi-step tool use.',
    contextWindow: 128000,
    parameterSize: '104B',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Low hallucination index',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free Trial API key for testing with 5 RPM and 1,000 calls/month.',
      inputPerMillion: 2.50,
      outputPerMillion: 10.00
    },
    rateLimits: {
      rpm: 5,
      rpd: 1000,
      tpm: 20000
    },
    bestFor: ['Retrieval Augmented Generation (RAG)', 'Citations', 'Multi-step tool calling'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'llama-3.3-70b-nim'],
    endpointUrl: 'https://api.cohere.com/v2/chat',
    apiFormat: 'custom',
    tags: ['Cohere', 'Command R+', 'RAG', 'Enterprise'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== MINIMAX ====================
  {
    id: 'minimax-m3',
    name: 'MiniMax M3 (Abab 6.5s Series)',
    shortName: 'MiniMax M3',
    providerId: 'minimax',
    providerName: 'MiniMax',
    providerBadgeColor: '#EC4899',
    category: 'reasoning',
    categoryLabel: 'Reasoning & Multilingual',
    description: 'High-capability foundational model by MiniMax. Features powerful Chinese-English bilingual understanding, structured logic, and character roleplay.',
    contextWindow: 245000,
    parameterSize: '230B-MoE',
    freeTierType: 'Free Daily Quota',
    status: 'operational',
    statusMessage: 'Operational · Fast international CDN endpoints',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Free developer tier upon signup with daily promotional tokens & low entry barrier.',
      creditsOnSignup: 'Free developer test credits ($5 equivalent)',
      inputPerMillion: 0.20,
      outputPerMillion: 0.60
    },
    rateLimits: {
      rpm: 20,
      rpd: 2000,
      tpm: 60000
    },
    bestFor: ['Large context summarization', 'Multilingual translation', 'Character dialogue', 'Creative writing'],
    recommendedFallbacks: ['gemini-2.0-flash-free', 'groq-llama-3.3-70b'],
    // The old `api.minimax.chat/v1/text/chatcompletion_v2` path is not OpenAI-compatible: it
    // answers a rejected key with HTTP 200 and an error object in the body, and does not allow
    // browser calls. The international endpoint below is OpenAI-shaped and sends CORS headers.
    endpointUrl: 'https://api.minimaxi.com/v1/chat/completions',
    upstreamModelId: 'MiniMax-M3',
    apiFormat: 'openai',
    tags: ['MiniMax', '245k Context', 'Bilingual', 'MoE'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'minimax-text-01',
    name: 'MiniMax Text-01 (1M Context)',
    shortName: 'MiniMax Text-01',
    providerId: 'minimax',
    providerName: 'MiniMax',
    providerBadgeColor: '#EC4899',
    category: 'reasoning',
    categoryLabel: 'Ultra Long Context',
    description: 'Frontier 1 Million+ context window model designed for digesting massive codebases, entire books, and deep multi-document reasoning.',
    contextWindow: 1000000,
    parameterSize: '456B-MoE',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Needle-in-haystack 99.9%',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: 'Promotional free quota for developer testing.',
      inputPerMillion: 0.50,
      outputPerMillion: 1.50
    },
    rateLimits: {
      rpm: 10,
      rpd: 1000,
      tpm: 100000
    },
    bestFor: ['Full repo analysis', 'Long documents', 'Legal & Financial analysis'],
    recommendedFallbacks: ['gemini-2.0-flash-free'],
    // See the note on minimax-m3: the old China-domain path is not OpenAI-compatible.
    endpointUrl: 'https://api.minimaxi.com/v1/chat/completions',
    upstreamModelId: 'MiniMax-Text-01',
    apiFormat: 'openai',
    tags: ['MiniMax', '1M Context', 'Needle in Haystack'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== OPENROUTER FREE TIER ====================
  {
    id: 'openrouter-deepseek-r1-free',
    // The `:free` variant is the whole point of this entry — the base id would bill the account.
    upstreamModelId: 'deepseek/deepseek-r1:free',
    name: 'OpenRouter: DeepSeek-R1 (Free Tier)',
    shortName: 'DeepSeek-R1:free',
    providerId: 'openrouter',
    providerName: 'OpenRouter',
    providerBadgeColor: '#8B5CF6',
    category: 'reasoning',
    categoryLabel: 'Community Free R1',
    description: 'Community-sponsored free tier for DeepSeek-R1 671B reasoning on OpenRouter. High demand often causes rate limits during peak hours.',
    contextWindow: 64000,
    parameterSize: '671B MoE',
    freeTierType: '100% Free',
    status: 'rate_limited',
    statusMessage: 'Rate-Limited · High global traffic (429 frequent during peak)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free (Model ID: deepseek/deepseek-r1:free). Zero balance required.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 20,
      rpd: 200,
      tpm: 20000
    },
    bestFor: ['Free experimental reasoning', 'Math queries', 'Prompt engineering'],
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra', 'gemini-2.0-flash-thinking'],
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenRouter', 'DeepSeek-R1', '100% Free', 'Crowd Favorite'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'openrouter-qwen-coder-free',
    upstreamModelId: 'qwen/qwen-2.5-coder-32b-instruct:free',
    name: 'OpenRouter: Qwen 2.5 Coder 32B (Free Tier)',
    shortName: 'Qwen 2.5 Coder:free',
    providerId: 'openrouter',
    providerName: 'OpenRouter',
    providerBadgeColor: '#8B5CF6',
    category: 'coding',
    categoryLabel: 'Open Source Coding',
    description: 'Alibaba’s premier coding model Qwen 2.5 Coder 32B hosted for free on OpenRouter. Excellent at Python, JS, C++, and tool calls.',
    contextWindow: 32000,
    parameterSize: '32B',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Low rate limit',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free (Model ID: qwen/qwen-2.5-coder-32b-instruct:free).',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 20,
      rpd: 200,
      tpm: 25000
    },
    bestFor: ['Free alternative to Ox Alpha', 'Code editing', 'Bug fixing'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'gemini-2.0-flash-free'],
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenRouter', 'Qwen 2.5', 'Free Coding', 'Drop-in Ready'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'openrouter-llama-3.3-70b-free',
    upstreamModelId: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'OpenRouter: Meta Llama 3.3 70B (Free Tier)',
    shortName: 'Llama 3.3 70B:free',
    providerId: 'openrouter',
    providerName: 'OpenRouter',
    providerBadgeColor: '#8B5CF6',
    category: 'coding',
    categoryLabel: 'General & Coding',
    description: 'Free access to Llama 3.3 70B on OpenRouter (meta-llama/llama-3.3-70b-instruct:free). Sponsored community router.',
    contextWindow: 128000,
    parameterSize: '70B',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Steady free tier throughput',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free via OpenRouter free model routing.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 20,
      rpd: 200,
      tpm: 30000
    },
    bestFor: ['Free agentic tool use', 'General assistance', 'Code review'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'llama-3.3-70b-nim'],
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['OpenRouter', 'Llama 3.3', 'Free Tier'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== TOGETHER AI ====================
  {
    id: 'together-llama-3.3-70b',
    name: 'Together: Meta Llama 3.3 70B Turbo',
    shortName: 'Llama 3.3 Turbo (Together)',
    providerId: 'together',
    providerName: 'Together AI',
    providerBadgeColor: '#8B5CF6',
    category: 'coding',
    categoryLabel: 'High Speed Cloud',
    description: 'Together AI’s hardware-accelerated turbo inference for Llama 3.3 with 128k context.',
    contextWindow: 128000,
    parameterSize: '70B',
    freeTierType: 'Free Trial Credits',
    status: 'operational',
    statusMessage: 'Operational · Dedicated throughput',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '$5 Free credit for developer testing on api.together.ai.',
      creditsOnSignup: '$5 Free Credit',
      inputPerMillion: 0.88,
      outputPerMillion: 0.88
    },
    rateLimits: {
      rpm: 60,
      tpm: 150000
    },
    bestFor: ['Fast tool calling', 'Batch tasks', 'Streaming chat'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'llama-3.3-70b-nim'],
    endpointUrl: 'https://api.together.xyz/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Together', 'Turbo', 'Llama 3.3'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },

  // ==================== LOCAL OLLAMA ====================
  {
    id: 'ollama-qwen-coder-7b',
    name: 'Ollama: Qwen 2.5 Coder 7B (Local Offline)',
    shortName: 'Qwen 2.5 Coder (Local)',
    providerId: 'ollama',
    providerName: 'Local Ollama / vLLM',
    providerBadgeColor: '#10B981',
    category: 'coding',
    categoryLabel: 'Local Offline Coding',
    description: 'Runs directly on your Mac or GPU via Ollama. 100% private, zero internet required, zero downtime, infinite requests.',
    contextWindow: 32000,
    parameterSize: '7B Quantized (Q4_K_M)',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Local Machine (localhost:11434)',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Forever. Runs on your hardware without subscriptions or cloud fees.',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 999999,
      rpd: 999999,
      tpm: 999999,
      notes: 'No rate limits. Bound only by your local CPU/GPU.'
    },
    bestFor: ['Offline airplane coding', 'Sensitive private enterprise repos', 'Infinite local scripting'],
    recommendedFallbacks: ['groq-llama-3.3-70b', 'qwen-2.5-coder-32b'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Local', 'Ollama', 'Private', 'Offline', '100% Free Forever'],
    openCodeCompatible: true,
    requiresCreditCard: false
  },
  {
    id: 'ollama-deepseek-r1-8b',
    name: 'Ollama: DeepSeek-R1 Distill 8B (Local)',
    shortName: 'DeepSeek-R1 8B (Local)',
    providerId: 'ollama',
    providerName: 'Local Ollama / vLLM',
    providerBadgeColor: '#10B981',
    category: 'reasoning',
    categoryLabel: 'Local Offline Reasoning',
    description: 'DeepSeek-R1 Distill 8B running locally on Mac Metal / CUDA. Instant private reasoning without sending code over the wire.',
    contextWindow: 32000,
    parameterSize: '8B Q4_K_M',
    freeTierType: '100% Free',
    status: 'operational',
    statusMessage: 'Operational · Local GPU/NPU',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: true,
      freeTierDescription: '100% Free Forever (Local hardware).',
      inputPerMillion: 0,
      outputPerMillion: 0
    },
    rateLimits: {
      rpm: 999999
    },
    bestFor: ['Local mathematical thinking', 'Offline debugging', 'Privacy'],
    recommendedFallbacks: ['groq-deepseek-r1-70b'],
    endpointUrl: 'http://localhost:11434/v1/chat/completions',
    apiFormat: 'openai',
    tags: ['Local', 'DeepSeek-R1', 'Private'],
    openCodeCompatible: true,
    requiresCreditCard: false
  }
];
