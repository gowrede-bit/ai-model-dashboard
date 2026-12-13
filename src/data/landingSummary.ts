/**
 * The landing page's catalogue facts, frozen.
 *
 * ## Why this is not `MODELS_DATA`
 *
 * The landing used to import the whole catalogue (`MODELS_DATA`) just to show two counts and one
 * "catalogue record" card. That pulled 231 kB of model data (plus its lifecycle map) into the
 * first bundle a stranger downloads — the single largest thing on the mobile critical path.
 *
 * The landing needs a handful of facts from the catalogue: how many families, how many gateways,
 * when the catalogue was last read, how many config formats the router emits, and one worked
 * failover example. Those are recorded here and validated against the live catalogue by
 * `landingSummary.test.ts`, so this cannot silently drift from the data it summarises. When the
 * catalogue changes enough to move a count or the proof offer, the test fails and this file is
 * updated deliberately.
 *
 * Everything below is a catalogue fact, not a claim about live performance; the live numbers in
 * the panel still come from the probe.
 */

export interface LandingProofOffer {
  shortName: string;
  providerName: string;
  lastVerified?: string;
  pricing: {
    inputPerMillion?: number;
    outputPerMillion?: number;
  };
  contextWindow?: number;
  rateLimits: {
    rpm?: number;
    rpd?: number;
    tpm?: number;
  };
}

/** One model in the worked failover example: the id is what a config carries. */
export interface LandingFailoverModel {
  id: string;
  shortName: string;
}

/**
 * The worked failover example the landing shows.
 *
 * The config is the renderer's own output, frozen here so the landing does not have to import
 * the catalogue or the router to show it. The test re-renders it with `generateDropinConfig` and
 * fails when the two disagree, so a stale snippet cannot reach the page.
 */
export interface LandingFailoverExample {
  primary: LandingFailoverModel;
  fallbacks: LandingFailoverModel[];
  config: string;
}

/**
 * A removal the publisher has dated and has not yet carried out.
 *
 * The date is the fact; the days are not stored, because a stored count goes stale the day
 * after it is written and a stale count is worse than none.
 */
export interface LandingNextRemoval {
  id: string;
  shortName: string;
  /** The date the publisher said the model stops being served. */
  date: string;
  /** The replacement the publisher names, when the catalogue knows one. */
  replacement: string | null;
}

export interface LandingSummary {
  /** Distinct model families in the curated catalogue. */
  familyCount: number;
  /** Distinct providers (gateways) in the curated catalogue. */
  gatewayCount: number;
  /** The one record the landing shows, with its source date. */
  proofOffer: LandingProofOffer | null;
  /** The day the catalogue was last read, or null when nothing carries a date. */
  newestChecked: string | null;
  /** How many drop-in config formats the fallback router can emit. */
  configFormatCount: number;
  /** The worked failover example, shown as an illustration rather than a recommendation. */
  failoverExample: LandingFailoverExample | null;
  /**
   * How many models the publishers deprecated or retired in a stated window.
   *
   * This is the loss frame, and it is a counted fact rather than an adjective: "four models were
   * retired in the 90 days to 13 Dec 2026" is a reason to look, where "we track lifecycle status"
   * is a feature list. The window is stated and dated, because a frozen count described as "the
   * last 90 days" would quietly become false the day after it was written.
   */
  recentlyLifecycleChanged: {
    count: number;
    windowDays: number;
    asOf: string;
  };
  /** The next dated removal the catalogue knows about, if one is still ahead of us. */
  nextRemoval: LandingNextRemoval | null;
}

export const LANDING_SUMMARY: LandingSummary = {
  familyCount: 125,
  gatewayCount: 18,
  newestChecked: '2026-12-12',
  configFormatCount: 7,
  recentlyLifecycleChanged: {
    count: 5,
    windowDays: 90,
    asOf: '2026-12-13'
  },
  nextRemoval: {
    id: 'gpt-4o',
    shortName: 'GPT-4o',
    date: '2027-01-14',
    replacement: 'gpt-6-luna'
  },
  proofOffer: {
    shortName: 'Claude Sonnet 5.5',
    providerName: 'Anthropic',
    lastVerified: '2026-10-17',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 10
    },
    contextWindow: 1000000,
    rateLimits: {
      rpm: 1000,
      tpm: 2000000
    }
  },
  failoverExample: {
    primary: { id: 'gemini-3.8-flash', shortName: 'Gemini 3.8 Flash' },
    fallbacks: [
      { id: 'deepseek-flash', shortName: 'DeepSeek Flash' },
      { id: 'claude-haiku-5-5', shortName: 'Claude Haiku 5.5' }
    ],
    config: `{
  "//": "Generated via AI Model Pulse (https://aimodeldashboard.com) — Multi-Provider Fallback Router",
  "model": "gemini-3.8-flash",
  "provider": "google",
  "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
  "api_key": "YOUR_GOOGLE_API_KEY",
  "temperature": 0.2,
  "max_tokens": 4096,
  "stream": true,
  "fallbacks": ["deepseek-flash", "claude-haiku-5-5"]
}`
  }
};
