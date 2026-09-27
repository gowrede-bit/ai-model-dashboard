import type { Incident } from '../types/model';

export const INCIDENTS_DATA: Incident[] = [
  {
    id: 'inc-openrouter-429',
    title: 'OpenRouter DeepSeek-R1:free experiencing high queue throttling (429)',
    providerId: 'openrouter',
    affectedModelIds: ['openrouter-deepseek-r1-free'],
    severity: 'major',
    status: 'monitoring',
    startedAt: '35 minutes ago',
    errorMessage: 'HTTP 429 Too Many Requests: Free model quota rate limit exceeded during global peak.',
    rootCause: 'Global demand for DeepSeek-R1 free reasoning exceeded current community host capacity on OpenRouter gateway.',
    workaroundSummary: 'Use Groq DeepSeek-R1 Distill (280 tokens/sec free) or NVIDIA NIM DeepSeek-R1 credits.',
    recommendedFallbacks: ['groq-deepseek-r1-70b', 'nemo-3-ultra', 'gemini-2.0-flash-thinking'],
    // Hand-written example, not a real outage report. The UI labels it as such.
    source: 'seed'
  },
  {
    id: 'inc-deepseek-latency',
    title: 'DeepSeek Direct API: Intermittent Gateway Timeout during peak hours',
    providerId: 'deepseek',
    affectedModelIds: ['deepseek-v3-direct'],
    severity: 'minor',
    status: 'identified',
    startedAt: '1 hour ago',
    errorMessage: '504 Gateway Timeout / Server Overload',
    rootCause: 'High concurrency on DeepSeek primary data center.',
    workaroundSummary: 'Use NVIDIA NIM or Groq hosts for zero-downtime DeepSeek inference.',
    recommendedFallbacks: ['nemo-3-ultra', 'groq-llama-3.3-70b'],
    // Hand-written example, not a real outage report. The UI labels it as such.
    source: 'seed'
  }
];
