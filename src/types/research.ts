/**
 * Research findings — what a human or agent read, where, and how much it is worth.
 *
 * WHY AUTHORITY IS A REQUIRED FIELD
 * The catalogue's contract is *observed vs unknown*. A Reddit thread, a YouTube video or a
 * benchmark blog is not an observation of a specification — it is a secondary report of one, and
 * treating it as confirmation is how a fabrication gets a citation and stops looking like one.
 * So every source declares its authority, and the validator enforces the consequence:
 *
 *   vendor    the provider's own documentation. Authoritative for its own service.
 *   registry  a machine-readable catalogue (OpenRouter, Groq's /models). Authoritative for what
 *             that service serves — not for a different vendor's numbers.
 *   secondary press, blogs, Reddit, YouTube, community. SIGNAL ONLY. Can never on its own
 *             produce a `contradicted` verdict; it can only raise `unconfirmed`.
 *
 * That rule is checked in `scripts/check-research.mjs`, not merely documented here, because a
 * convention that is only written down is a convention that erodes.
 */

export type SourceAuthority = 'vendor' | 'registry' | 'secondary';

export type ResearchVerdict =
  /** An authoritative source agrees with the catalogue. */
  | 'confirmed'
  /** An authoritative source disagrees. Requires at least one vendor or registry source. */
  | 'contradicted'
  /** Only secondary sources were found, or none. NOT a finding — a lead worth chasing. */
  | 'unconfirmed';

/** What the finding is about. Providers are researched too, not only models. */
export type ResearchSubject = 'model' | 'provider';

export interface ResearchSource {
  url: string;
  authority: SourceAuthority;
  title?: string;
  /** The date the source was READ, ISO. A source without a read date cannot be re-checked. */
  readAt: string;
  /** What this source actually said, in the reader's words. Kept short. */
  quote?: string;
}

export interface ResearchFinding {
  subject: ResearchSubject;
  /** A catalogue model id, or a provider id when `subject` is 'provider'. */
  id: string;
  /** Dotted field path: 'contextWindow', 'freeTierType', 'rateLimits.rpd', 'availability'. */
  field: string;
  /** What the catalogue claims, as text. Null when the catalogue is silent. */
  catalogueValue: string | null;
  /** What the research says. Null when nothing could be established. */
  researchedValue: string | null;
  verdict: ResearchVerdict;
  sources: ResearchSource[];
  /** Anything a reader needs to judge the finding — a caveat, a scope limit, a conflict. */
  note?: string;
}

export interface ResearchDossier {
  /** What was researched and what was not. A dossier that looks complete but is not is worse
   *  than one that admits its gaps. */
  scope: string;
  generatedAt: string;
  /** Catalogue size at the time, so coverage can be read as a fraction. */
  catalogueSize: number;
  findings: ResearchFinding[];
}
