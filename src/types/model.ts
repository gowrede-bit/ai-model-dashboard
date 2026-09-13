export type FreeTierType = '100% Free' | 'Free Daily Quota' | 'Free Trial Credits' | 'Freemium / Paid';

export type HealthStatus = 'operational' | 'degraded' | 'down' | 'rate_limited' | 'deprecated';

export type ProviderId = 
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'nvidia_nim'
  | 'groq'
  | 'minimax'
  | 'openrouter'
  | 'deepseek'
  | 'mistral'
  | 'qwen'
  | 'xai'
  | 'microsoft'
  | 'cohere'
  | 'amazon'
  | 'together'
  | 'perplexity'
  | 'zhipu'
  | 'moonshot'
  | 'yi'
  | 'ollama';

export type ModelCategory = 'coding' | 'reasoning' | 'chat' | 'vision' | 'embedding' | 'audio' | 'search';

export interface RateLimits {
  rpm?: number; // requests per minute
  rpd?: number; // requests per day
  tpm?: number; // tokens per minute
  concurrent?: number;
  monthlyQuota?: string;
  notes?: string;
}

export interface Pricing {
  freeTier: boolean;
  freeTierDescription: string;
  inputPerMillion?: number; // USD per 1M input tokens
  outputPerMillion?: number; // USD per 1M output tokens
  creditsOnSignup?: string; // e.g. "1,000 free inference credits", "$5 free trial"
}

export interface EndpointMetric {
  latencyMs: number;
  ttftMs: number; // time to first token
  tokensPerSec: number;
  uptime24h: number; // percentage e.g. 99.8
  lastChecked: string;
  sparklineHistory: number[]; // live array of data points
}

export interface AIModel {
  id: string;
  name: string;
  shortName: string;
  providerId: ProviderId;
  providerName: string;
  providerBadgeColor: string;
  category: ModelCategory;
  categoryLabel: string;
  description: string;
  contextWindow: number; // in tokens
  parameterSize?: string; // e.g. "70B", "671B MoE", "236B"
  freeTierType: FreeTierType;
  status: HealthStatus;
  statusMessage?: string;
  metrics: EndpointMetric;
  pricing: Pricing;
  rateLimits: RateLimits;
  bestFor: string[];
  recommendedFallbacks: string[]; // model IDs
  endpointUrl: string;
  apiFormat: 'openai' | 'anthropic' | 'google' | 'custom';
  tags: string[];
  openCodeCompatible: boolean;
  requiresCreditCard: boolean;
  releaseDate?: string;
  officialDocUrl?: string;
}

export interface Provider {
  id: ProviderId;
  name: string;
  logo: string;
  website: string;
  dashboardUrl: string;
  apiKeyHelpUrl: string;
  statusPageUrl?: string;
  officialPricingUrl?: string;
  description: string;
  overallStatus: HealthStatus;
  freeTierSummary: string;
  creditCardRequired: boolean;
  color: string;
  badgeBg: string;
  sampleModels: string[];
}

export interface Incident {
  id: string;
  title: string;
  providerId: ProviderId;
  affectedModelIds: string[];
  severity: 'critical' | 'major' | 'minor' | 'resolved';
  status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
  startedAt: string;
  resolvedAt?: string;
  errorMessage: string;
  rootCause: string;
  workaroundSummary: string;
  recommendedFallbacks: string[];
}

export interface ProbeResult {
  modelId: string;
  timestamp: string;
  status: HealthStatus;
  httpCode: number;
  latencyMs: number;
  ttftMs: number;
  tokensPerSec: number;
  responseSnippet?: string;
  errorMessage?: string;
}

export interface PlayGroundMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface PlaygroundExecution {
  modelId: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  response: string;
  ttftMs: number;
  totalTimeMs: number;
  tokensPerSec: number;
  tokenCount: number;
  cost: number;
  errorMessage?: string;
  httpStatus?: number;
}
