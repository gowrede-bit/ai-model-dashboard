import type { Incident } from '../types/model';

export const INCIDENTS_DATA: Incident[] = [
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
