import type { Incident } from '../types/model';

export const INCIDENTS_DATA: Incident[] = [
  {
    id: 'inc-deepseek-latency',
    title: 'DeepSeek Direct API: Intermittent Gateway Timeout during peak hours',
    providerId: 'deepseek',
    affectedModelIds: ['deepseek-flash'],
    severity: 'minor',
    status: 'identified',
    startedAt: '1 hour ago',
    errorMessage: '504 Gateway Timeout / Server Overload',
    rootCause: 'High concurrency on DeepSeek primary data center.',
    workaroundSummary: 'Use Gemini 2.5 Flash or Claude Sonnet 5.5 while the gateway recovers.',
    recommendedFallbacks: ['gemini-2.5-flash', 'claude-sonnet-5-5'],
    // Hand-written example, not a real outage report. The UI labels it as such.
    source: 'seed'
  }
];
