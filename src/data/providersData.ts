import type { Provider } from '../types/model';

/**
 * The provider table.
 *
 * Every URL here was read on `sourcesReadAt` below. `officialPricingUrl` and `rateLimitsUrl` are
 * kept as **separate fields on purpose**: they are different pages and their existence does not
 * track. Anthropic, Groq, Cohere, xAI, Azure, Alibaba and OpenRouter publish a full per-model
 * rate-limit table; Google publishes a rate-limits page that declines to state any figure
 * ("view your active rate limits in AI Studio"), DeepSeek publishes concurrency rather than
 * RPM/TPM, and Together states there is no numeric limit at all.
 *
 * Where `rateLimitsUrl` is absent, no page could be found — Mistral's and NVIDIA's rate-limit
 * URLs both 404'd on the 2026-10-10 pass, and Zhipu's and MiniMax's docs did not render. That
 * absence is recorded rather than papered over, because it is the difference between
 * `rateLimitLabel`'s "Not published" meaning *the vendor publishes none* and it meaning
 * *nobody looked*.
 */
export const PROVIDERS: Provider[] = [
  {
    id: 'google',
    name: 'Google AI Studio',
    logo: '🔷',
    website: 'https://aistudio.google.com',
    dashboardUrl: 'https://aistudio.google.com/app/prompts/new_chat',
    apiKeyHelpUrl: 'https://aistudio.google.com/app/apikey',
    statusPageUrl: 'https://status.cloud.google.com',
    officialPricingUrl: 'https://ai.google.dev/pricing',
    // The page exists and is authoritative for the *negative*: it defines RPM/TPM/RPD, then says
    // the figures are only visible per-project in AI Studio. Cited so "Not published" is sourced.
    rateLimitsUrl: 'https://ai.google.dev/gemini-api/docs/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Gemini 2.0 Flash, Flash Thinking, and Gemini 1.5 Pro. Industry-leading 1M–2M context window and free daily developer quotas.',
    overallStatus: 'operational',
    freeTierSummary: '15 RPM, 1,000,000 TPM, and 1,500 Requests/Day 100% Free Forever (No credit card needed).',
    creditCardRequired: false,
    color: '#3B82F6',
    badgeBg: 'rgba(59, 130, 246, 0.14)'
  },
  {
    id: 'groq',
    name: 'GroqCloud',
    logo: '⚡',
    website: 'https://groq.com',
    dashboardUrl: 'https://console.groq.com',
    apiKeyHelpUrl: 'https://console.groq.com/keys',
    statusPageUrl: 'https://status.groq.com',
    officialPricingUrl: 'https://groq.com/pricing',
    rateLimitsUrl: 'https://console.groq.com/docs/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'LPU Inference Engine serving open-weight models at low latency. Groq has since shut down both Llama 3.3 70B and the DeepSeek-R1 distills; the free plan now covers GPT-OSS and Qwen models.',
    overallStatus: 'operational',
    freeTierSummary: 'Free plan on chat models: 30 RPM / 1,000 requests per day / 8,000 TPM. (The 14,400 RPD figure quoted here previously belongs to the llama-prompt-guard-2 classifiers, not to any chat model.)',
    creditCardRequired: false,
    color: '#F97316',
    badgeBg: 'rgba(249, 115, 22, 0.14)'
  },
  {
    id: 'nvidia_nim',
    name: 'NVIDIA NIM',
    logo: '🟢',
    website: 'https://build.nvidia.com',
    dashboardUrl: 'https://build.nvidia.com/explore/discover',
    apiKeyHelpUrl: 'https://build.nvidia.com/settings/api-keys',
    statusPageUrl: 'https://build.nvidia.com/explore/discover',
    officialPricingUrl: 'https://build.nvidia.com/nim',
    sourcesReadAt: '2026-10-10',
    description: 'NVIDIA Inference Microservices running on H100 clusters for NeMo, Nemotron, Llama 3.3, and DeepSeek-R1.',
    overallStatus: 'operational',
    freeTierSummary: '1,000 Free Inference Credits upon sign-up on build.nvidia.com without credit card.',
    creditCardRequired: false,
    color: '#76B900',
    badgeBg: 'rgba(118, 185, 0, 0.14)'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    logo: '🔀',
    website: 'https://openrouter.ai',
    dashboardUrl: 'https://openrouter.ai/models',
    apiKeyHelpUrl: 'https://openrouter.ai/settings/keys',
    statusPageUrl: 'https://openrouter.ai/activity',
    officialPricingUrl: 'https://openrouter.ai/models',
    rateLimitsUrl: 'https://openrouter.ai/docs/api-reference/limits',
    sourcesReadAt: '2026-10-10',
    description: 'Unified gateway routing to 200+ models with dedicated `:free` community tier endpoints.',
    overallStatus: 'operational',
    freeTierSummary: 'Dedicated `:free` models (DeepSeek-R1, Llama 3.3, Qwen 2.5 Coder) at 20 RPM with zero balance.',
    creditCardRequired: false,
    color: '#8B5CF6',
    badgeBg: 'rgba(139, 92, 246, 0.14)'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    logo: '🟢',
    website: 'https://openai.com',
    dashboardUrl: 'https://platform.openai.com',
    apiKeyHelpUrl: 'https://platform.openai.com/api-keys',
    statusPageUrl: 'https://status.openai.com',
    // Was openai.com/pricing — the marketing page. The API price table lives here.
    officialPricingUrl: 'https://platform.openai.com/docs/pricing',
    // Publishes per-tier RPM/TPM; the exact per-model figures sit behind sign-in.
    rateLimitsUrl: 'https://platform.openai.com/docs/guides/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Industry benchmark models: GPT-4o, GPT-4o mini, o1 reasoning, and o3-mini. World-class tool calling and multimodal support.',
    overallStatus: 'operational',
    freeTierSummary: '$5 initial signup credits for new accounts. Free tier available on chatgpt.com.',
    creditCardRequired: false,
    color: '#10A37F',
    badgeBg: 'rgba(16, 163, 127, 0.14)'
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    logo: '🧠',
    website: 'https://anthropic.com',
    dashboardUrl: 'https://console.anthropic.com',
    apiKeyHelpUrl: 'https://console.anthropic.com/settings/keys',
    statusPageUrl: 'https://status.claude.com',
    officialPricingUrl: 'https://www.anthropic.com/pricing',
    rateLimitsUrl: 'https://docs.anthropic.com/en/api/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Creators of Claude 3.5 Sonnet, Claude 3.5 Haiku, and Claude 3 Opus. Gold standard for software engineering, nuance, and agentic workflows.',
    overallStatus: 'operational',
    freeTierSummary: '$5 free trial credit on initial developer registration. Paid pay-as-you-go thereafter.',
    creditCardRequired: false,
    color: '#D97706',
    badgeBg: 'rgba(217, 119, 6, 0.14)'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek Direct',
    logo: '🐋',
    website: 'https://deepseek.com',
    dashboardUrl: 'https://platform.deepseek.com',
    apiKeyHelpUrl: 'https://platform.deepseek.com/api_keys',
    statusPageUrl: 'https://status.deepseek.com',
    officialPricingUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    // Publishes per-account *concurrency*, not RPM/TPM. Cited so the unit difference is checkable.
    rateLimitsUrl: 'https://api-docs.deepseek.com/quick_start/rate_limit',
    sourcesReadAt: '2026-10-10',
    description: 'Creators of DeepSeek-V3 & DeepSeek-R1 frontier reasoning models. Ultra low-cost with free trial token grants.',
    overallStatus: 'operational',
    freeTierSummary: '5 Million free tokens for all new developer accounts. Subject to server load.',
    creditCardRequired: false,
    color: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.14)'
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    logo: '🌪️',
    website: 'https://mistral.ai',
    dashboardUrl: 'https://console.mistral.ai',
    apiKeyHelpUrl: 'https://console.mistral.ai/api-keys',
    statusPageUrl: 'https://status.mistral.ai',
    officialPricingUrl: 'https://mistral.ai/technology/#pricing',
    // No rateLimitsUrl: docs.mistral.ai/deployment/laplateforme/{tier,limits} both 404 after the
    // docs restructure, and the help-centre article 404s too. Not guessed at.
    sourcesReadAt: '2026-10-10',
    description: 'European AI champion: Codestral 25.01, Mistral Large 2, Pixtral 12B, and Ministral.',
    overallStatus: 'operational',
    freeTierSummary: 'Free Researcher / Experimentation tier on La Plateforme with free Codestral endpoint.',
    creditCardRequired: false,
    color: '#EF4444',
    badgeBg: 'rgba(239, 68, 68, 0.14)'
  },
  {
    id: 'qwen',
    name: 'Alibaba Cloud (Qwen)',
    logo: '☁️',
    website: 'https://www.alibabacloud.com/help/en/model-studio',
    dashboardUrl: 'https://dashscope.console.aliyun.com',
    apiKeyHelpUrl: 'https://dashscope.console.aliyun.com/apiKey',
    statusPageUrl: 'https://status.alibabacloud.com',
    officialPricingUrl: 'https://www.alibabacloud.com/help/en/model-studio/getting-started/billing-description',
    rateLimitsUrl: 'https://www.alibabacloud.com/help/en/model-studio/rate-limit',
    sourcesReadAt: '2026-10-10',
    description: 'Premier open-weight and commercial models: Qwen 2.5 Coder 32B, Qwen 2.5 72B, QwQ-32B Preview reasoning.',
    overallStatus: 'operational',
    freeTierSummary: '1 Million free tokens upon sign-up on Alibaba Model Studio (DashScope). Free tier on OpenRouter.',
    creditCardRequired: false,
    color: '#6366F1',
    badgeBg: 'rgba(99, 102, 241, 0.14)'
  },
  {
    id: 'zhipu',
    name: 'Zhipu AI (GLM)',
    logo: '🧩',
    website: 'https://open.bigmodel.cn',
    dashboardUrl: 'https://open.bigmodel.cn/console/overview',
    apiKeyHelpUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    officialPricingUrl: 'https://open.bigmodel.cn/pricing',
    // No rateLimitsUrl: the docs are JS-rendered and the rate-limit path redirects to the platform
    // intro. The model-overview page carries prices and context length, not limits.
    sourcesReadAt: '2026-10-10',
    description: 'Zhipu AI (Tsinghua-linked) BigModel platform. GLM-4-Flash is offered on a free tier with strong bilingual English/Chinese performance.',
    overallStatus: 'operational',
    freeTierSummary: 'GLM-4-Flash is free with no token charge. 60 RPM / 120,000 TPM on the free tier (No credit card needed).',
    creditCardRequired: false,
    color: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.14)'
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    logo: '✨',
    website: 'https://minimax.io',
    dashboardUrl: 'https://platform.minimaxi.com',
    apiKeyHelpUrl: 'https://platform.minimaxi.com/user-center/basic-information/interface-key',
    statusPageUrl: 'https://platform.minimaxi.com',
    officialPricingUrl: 'https://platform.minimaxi.com/document/pricing',
    // No rateLimitsUrl: platform.minimaxi.com/document/rate-limit did not render a document body.
    sourcesReadAt: '2026-10-10',
    description: 'Foundational frontier models: MiniMax M3 (Abab 6.5s), MiniMax Text-01 (1M Context), and Realtime Speech.',
    overallStatus: 'operational',
    freeTierSummary: 'Free developer test credits ($5 equivalent) and daily promotional tokens.',
    creditCardRequired: false,
    color: '#EC4899',
    badgeBg: 'rgba(236, 72, 153, 0.14)'
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    logo: '⚡',
    website: 'https://x.ai',
    dashboardUrl: 'https://console.x.ai',
    apiKeyHelpUrl: 'https://console.x.ai/keys',
    statusPageUrl: 'https://status.x.ai',
    officialPricingUrl: 'https://docs.x.ai/developers/models',
    rateLimitsUrl: 'https://docs.x.ai/developers/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Elon Musk’s xAI models: Grok-2 and Grok-2 Vision with real-time X platform knowledge and high reasoning.',
    overallStatus: 'operational',
    freeTierSummary: '$25 monthly free credits during public API developer beta.',
    creditCardRequired: false,
    color: '#A855F7',
    badgeBg: 'rgba(168, 85, 247, 0.14)'
  },
  {
    id: 'microsoft',
    name: 'Microsoft Azure AI',
    logo: '🪟',
    website: 'https://azure.microsoft.com/en-us/solutions/ai',
    dashboardUrl: 'https://ai.azure.com',
    apiKeyHelpUrl: 'https://ai.azure.com',
    statusPageUrl: 'https://www.githubstatus.com',
    officialPricingUrl: 'https://azure.microsoft.com/pricing/details/cognitive-services',
    rateLimitsUrl: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/quotas-limits',
    sourcesReadAt: '2026-10-10',
    description: 'State-of-the-art small language models: Phi-4 (14B Reasoning), Phi-3.5 MoE, and WizardLM-2.',
    overallStatus: 'operational',
    freeTierSummary: 'Azure free tier ($200 credits for 30 days) and open-weight models on Ollama/HuggingFace.',
    creditCardRequired: false,
    color: '#0284C7',
    badgeBg: 'rgba(2, 132, 199, 0.14)'
  },
  {
    id: 'cohere',
    name: 'Cohere',
    logo: '🌊',
    website: 'https://cohere.com',
    dashboardUrl: 'https://dashboard.cohere.com',
    apiKeyHelpUrl: 'https://dashboard.cohere.com/api-keys',
    statusPageUrl: 'https://status.cohere.com',
    officialPricingUrl: 'https://cohere.com/pricing',
    rateLimitsUrl: 'https://docs.cohere.com/docs/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Enterprise RAG champions: Command R+, Command R, and Cohere Embed v3.',
    overallStatus: 'operational',
    freeTierSummary: 'Free Trial key: 1,000 API calls per month. Trial Chat models (Command R, Command R+, Command R7B, Command A) allow 20 requests/min; the 5-per-minute limit applies to Audio Transcriptions, Embed (Images) and EmbedJob.',
    creditCardRequired: false,
    color: '#14B8A6',
    badgeBg: 'rgba(20, 184, 166, 0.14)'
  },
  {
    id: 'amazon',
    name: 'Amazon Bedrock (Nova)',
    logo: '📦',
    website: 'https://aws.amazon.com/bedrock',
    dashboardUrl: 'https://console.aws.amazon.com/bedrock',
    apiKeyHelpUrl: 'https://docs.aws.amazon.com/bedrock',
    statusPageUrl: 'https://health.aws.amazon.com',
    officialPricingUrl: 'https://aws.amazon.com/bedrock/pricing',
    // The docs page lists quota *names*; the per-model values live in the Service Quotas console,
    // per account and region. Cited because that is the only authoritative place to read them.
    rateLimitsUrl: 'https://docs.aws.amazon.com/bedrock/latest/userguide/quotas.html',
    sourcesReadAt: '2026-10-10',
    description: 'Amazon’s brand-new foundational model family: Nova Pro, Nova Lite, and Nova Micro.',
    overallStatus: 'operational',
    freeTierSummary: 'AWS Free Tier credits and promotional inference sandbox.',
    creditCardRequired: true,
    color: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.14)'
  },
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    logo: '🔍',
    website: 'https://perplexity.ai',
    dashboardUrl: 'https://www.perplexity.ai/settings/api',
    apiKeyHelpUrl: 'https://docs.perplexity.ai',
    statusPageUrl: 'https://status.perplexity.ai',
    officialPricingUrl: 'https://docs.perplexity.ai/guides/pricing',
    // Publishes QPS per usage tier, not RPM/TPM — a different unit for the same idea.
    rateLimitsUrl: 'https://docs.perplexity.ai/docs/admin/rate-limits-usage-tiers',
    sourcesReadAt: '2026-10-10',
    description: 'Online Search LLMs: Sonar Huge, Sonar Large, and Sonar Small with real-time web grounding and citations.',
    overallStatus: 'operational',
    freeTierSummary: '$5 free credit for Perplexity Pro subscribers each month.',
    creditCardRequired: false,
    color: '#22D3EE',
    badgeBg: 'rgba(34, 211, 238, 0.14)'
  },
  {
    id: 'together',
    name: 'Together AI',
    logo: '🤝',
    website: 'https://together.ai',
    dashboardUrl: 'https://api.together.ai',
    apiKeyHelpUrl: 'https://api.together.ai/settings/api-keys',
    statusPageUrl: 'https://status.together.ai',
    officialPricingUrl: 'https://together.ai/pricing',
    // Cited for the negative: the page states serverless inference is best-effort and publishes
    // no numeric limit, offering provisioned throughput instead.
    rateLimitsUrl: 'https://docs.together.ai/docs/serverless/rate-limits',
    sourcesReadAt: '2026-10-10',
    description: 'Cloud infrastructure hosting Llama 3.3 Turbo, DeepSeek-V3, Qwen 2.5, and Flux.1 Image models.',
    overallStatus: 'operational',
    freeTierSummary: '$5 free credit on registration (No credit card needed).',
    creditCardRequired: false,
    color: '#8B5CF6',
    badgeBg: 'rgba(139, 92, 246, 0.14)'
  },
  {
    id: 'ollama',
    name: 'Local Ollama / vLLM',
    logo: '🦙',
    website: 'https://ollama.com',
    dashboardUrl: 'http://localhost:11434',
    apiKeyHelpUrl: 'https://ollama.com/download',
    statusPageUrl: 'https://github.com/ollama/ollama',
    officialPricingUrl: 'https://ollama.com',
    // No rateLimitsUrl by definition: the limit is the machine it runs on. Not a gap.
    sourcesReadAt: '2026-10-10',
    description: 'Run models locally on your Mac / GPU (Qwen 2.5 Coder, Llama 3.3, DeepSeek-R1, Phi-4). 100% private, free, infinite quota.',
    overallStatus: 'operational',
    freeTierSummary: '100% Free Forever (Runs locally on hardware, zero internet required).',
    creditCardRequired: false,
    color: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.14)'
  }
];
