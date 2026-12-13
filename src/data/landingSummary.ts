/**
 * The landing page's catalogue facts, frozen.
 *
 * ## Why this is not `MODELS_DATA`
 *
 * The landing used to import the whole catalogue (`MODELS_DATA`) just to show two counts and one
 * "catalogue record" card. That pulled 231 kB of model data (plus its lifecycle map) into the
 * first bundle a stranger downloads — the single largest thing on the mobile critical path.
 *
 * The landing needs three facts from the catalogue: how many families, how many gateways, and one
 * sourced record to show. Those are recorded here and validated against the live catalogue by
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

export interface LandingSummary {
  /** Distinct model families in the curated catalogue. */
  familyCount: number;
  /** Distinct providers (gateways) in the curated catalogue. */
  gatewayCount: number;
  /** The one record the landing shows, with its source date. */
  proofOffer: LandingProofOffer | null;
}

export const LANDING_SUMMARY: LandingSummary = {
  familyCount: 102,
  gatewayCount: 18,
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
  }
};