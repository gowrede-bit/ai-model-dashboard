/**
 * Catalogue changelog types.
 *
 * A separate module from `types/model.ts` on purpose: nothing here describes a model, it
 * describes *what happened to the catalogue*. Keeping it apart also means this feature does not
 * have to edit the provenance types, which are the file most likely to be under active change.
 */
import type { AIModel } from './model';
import type { ResearchSource } from './research';

/** What happened to one catalogue entry. */
export type CatalogueChangeKind = 'added' | 'removed' | 'spec-changed';

/**
 * How a change is known to have happened.
 *
 * `commit` — a git commit records it, and `commit` cites the SHA. This is the strong evidence.
 * `observed` — the change was present in the working tree before it was committed, so it is
 * dated by the source file's mtime. That is a real observation, but it is coarse: several
 * changes made across one day share a timestamp, and it says nothing about *why*.
 *
 * There is deliberately no third value for "inferred" or "assumed". A change with no evidence is
 * not recorded rather than recorded with a guessed date.
 */
export type CatalogueChangeEvidence = 'commit' | 'observed';

export interface CatalogueChange {
  /** ISO timestamp. A commit's author date, or the source file's mtime when `observed`. */
  at: string;
  kind: CatalogueChangeKind;
  /** The catalogue id. Ids are stable across renames, so this is the key. */
  modelId: string;
  /** Display name as it stood at the time. Null when unknown (a removal keeps the last name). */
  name: string | null;
  providerId: string | null;
  evidence: CatalogueChangeEvidence;
  /** Short SHA, present only when `evidence` is `commit`. */
  commit?: string;
  /** Which spec fields moved. Names only — values are not recorded. Present for `spec-changed`. */
  fields?: string[];
}

export interface CatalogueLedger {
  /**
   * What the ledger covers, stated in the data itself.
   *
   * This is not decoration. The ledger only knows about the hand-curated catalogue file;
   * registry-sourced models are merged at runtime and never appear in git, so their churn is
   * invisible here. A reader must not mistake this for the whole catalogue's history.
   */
  scope: string;
  generatedAt: string;
  sourceFileMtime: string;
  counts: {
    entries: number;
    added: number;
    removed: number;
    /** The catalogue's current size, so the ledger can be sanity-checked at a glance. */
    net: number;
    byKind: Record<string, number>;
  };
  entries: CatalogueChange[];
}

// ── Observations ────────────────────────────────────────────────────────────────────────
//
// A changelog records what *we* decided. An observation records what the world told us. They are
// different claims and are kept apart deliberately: "we removed this model" is a decision with an
// author, while "this price was 0.22 on 2026-10-07" is a reading, and the reading may itself be
// wrong or belong to a different vendor.
//
// Only *changes* are appended. Recording all 45 models every day would produce a file that grows
// without telling anyone anything, and the interesting fact is when a value moved, not that it
// stayed still.

/**
 * A field whose observed value is worth tracking over time.
 *
 * `openrouterPrice*` is named after the vendor on purpose. It is OpenRouter's listing price, not
 * the publisher's — for a model served directly by NVIDIA or Groq those are different numbers,
 * and a field called `price` would invite exactly the conflation `servingProviderId` exists to
 * prevent.
 */
export type ObservedField =
  | 'contextWindow'
  | 'availability'
  | 'openrouterPriceInput'
  | 'openrouterPriceOutput';

export interface Observation {
  /** `YYYY-MM-DD` — the day the reading was taken. */
  at: string;
  modelId: string;
  field: ObservedField;
  /** The reading, as observed. Strings so a date and a number can share one column. */
  value: string;
  /** Which registry entry it was read from, so the reading can be checked or disputed. */
  source: string;
  /** The catalogue's own value at the time, so a drift is visible without a second lookup. */
  catalogue: string | null;
}

export interface ObservationLedger {
  scope: string;
  generatedAt: string;
  observations: Observation[];
}

// ── Intake ───────────────────────────────────────────────────────────────────────────────
//
// A registry listing the catalogue does not already cover, drafted into a catalogue-shaped row
// **from the fields the registry actually published**. The row is a reading, not a decision:
// every value it carries cites the registry, and every field the registry published nothing for
// is named in `missing` rather than filled in. That is the whole difference between this and a
// curator's row — no rate limit, no free-tier term and no parameter count is ever stated for a
// listing that did not publish one.
//
// Written by `scripts/draft-catalogue-intake.mjs`; see that file for the eligibility rules.

/**
 * A field the registry published nothing for, so the row states nothing for it.
 *
 * Named rather than zeroed. `rateLimits` and `parameterSize` are here because no registry
 * publishes them at all — they are per-provider facts that need vendor documentation — so their
 * absence is permanent, while the others are simply unpublished for this listing.
 */
export type IntakeMissingField =
  | 'contextWindow'
  | 'modality'
  | 'knowledgeCutoff'
  | 'huggingFaceId'
  | 'maxOutputTokens'
  | 'description'
  | 'parameterSize'
  | 'rateLimits';

/** One drafted row: the registry listing it came from, the row, and what was not published. */
export interface CatalogueIntakeRow {
  /** The registry id the reading came from, e.g. `qwen/qwen3.6-27b`. */
  registryId: string;
  /** `YYYY-MM-DD` — the day the registry reading was taken. */
  seenAt: string;
  /** The catalogue-shaped row, built only from published fields. */
  model: AIModel;
  /**
   * Fields the REGISTRY published nothing for, as of the reading.
   *
   * Kept separately from `missing` because the two answer different questions and one of them
   * must not move: `registryMissing` is a fact about the registry reading (it never changes once
   * the row is drafted), while `missing` is the live list of fields nobody has established yet.
   * Research fills a field and removes it from `missing`; the field stays in `registryMissing`,
   * because "the registry did not publish this" remains true no matter what the research found.
   *
   * Without the split, a second research pass would read its own earlier work back as a
   * registry value and refuse to record the citation that produced it.
   */
  registryMissing: IntakeMissingField[];
  /** Fields nobody has established yet. Named, not zeroed. */
  missing: IntakeMissingField[];
}

export interface CatalogueIntake {
  /** What is and is not covered, stated in the data itself. */
  scope: string;
  generatedAt: string;
  /** How recently a listing must have been released to count as intake. */
  windowDays: number;
  /** How many listings are drafted at most per run. */
  maxPerRun: number;
  /** Registry listings not already covered by the catalogue. */
  considered: number;
  /** Why each discarded listing was discarded. Empty when every one was drafted. */
  rejected: Record<string, number>;
  /** Draftable listings held back by the per-run cap, oldest first. */
  deferred: number;
  /** Newest first. */
  rows: CatalogueIntakeRow[];
}

// ── Intake research ──────────────────────────────────────────────────────────────────────
//
// Research is a different claim from a registry reading, and the two are kept in separate files
// because they fail in different ways. A registry value can be re-read from the same endpoint
// tomorrow. A vendor page can change, move or disappear, so every researched fact carries the
// exact words it was read from and the day they were read — a reader must be able to click the
// URL and find that sentence for themselves.
//
// Research never overrules a registry reading. It fills only fields the registry left empty and
// that belong to the model itself (weights, training cutoff, documentation), never fields that
// describe the gateway offer. A vendor's direct rate limit or price is recorded in the dossier
// as the vendor's own offer and is never copied onto an OpenRouter listing: they are different
// offers, often with different numbers, and conflating them is exactly what `priceSource` exists
// to prevent.
//
// Written by `scripts/research-catalogue-intake.mjs`; validated by
// `scripts/check-intake-research.mjs`.

/**
 * A model-intrinsic field research may establish.
 *
 * `contextWindow`, `maxOutputTokens`, `modality`, `releaseDate`, `knowledgeCutoff` and
 * `huggingFaceId` are only applied when the registry published nothing — a research reading must
 * not silently overwrite a reading of the same claim. `parameterSize` and `officialDocUrl` are
 * never published by the registry, so research is the only source they can have.
 */
export type IntakeResearchField =
  | 'contextWindow'
  | 'maxOutputTokens'
  | 'modality'
  | 'parameterSize'
  | 'knowledgeCutoff'
  | 'huggingFaceId'
  | 'releaseDate'
  | 'officialDocUrl';

/** What a fetched page was, so a rate table cannot be mistaken for a model card. */
export type IntakeResearchSourceKind =
  | 'docs'
  | 'model-card'
  | 'rate-limits'
  | 'pricing'
  | 'hugging-face';

/**
 * A page that was actually fetched for a record.
 *
 * `pageHash` is the SHA-256 of the normalised text the quote was checked against. It does not
 * let an offline checker re-read the page, but it does let a later run tell whether the page has
 * changed since the quote was verified, and it makes the reading reproducible.
 */
export interface IntakeResearchSource extends ResearchSource {
  kind: IntakeResearchSourceKind;
  /**
   * Every role this page serves, when it serves more than one.
   *
   * A publisher's own model page may publish the model's parameters AND its prices; the page is
   * read as a docs page and as a pricing page at once. `kind` stays the primary role.
   */
  kinds?: IntakeResearchSourceKind[];
  /** SHA-256 of the normalised page text at read time. */
  pageHash: string;
  /** Characters of normalised text the quote was searched in. */
  pageChars: number;
}

/** A page that was planned but could not be read, and why. */
export interface IntakeResearchFailedPage {
  url: string;
  /** The fetch library's own words, kept so a 404 is distinguishable from a client-rendered page. */
  error: string;
}

/** One accepted fact, with the page's own words that state it. */
export interface IntakeResearchFact {
  field: IntakeResearchField;
  /** Number for token counts, string for every other field. */
  value: string | number;
  /** A contiguous substring of the source page, reproduced exactly. */
  quote: string;
  /** The fetched page the quote is from. */
  sourceUrl: string;
}

/**
 * A candidate that did not survive verification, and why.
 *
 * Rejections are kept rather than discarded: "the page says 128K but the quote was a paraphrase"
 * is a fact about the research, and deleting it would make the dossier look cleaner than the
 * evidence allows.
 */
export interface IntakeResearchRejection {
  field: string;
  value?: string;
  quote?: string;
  reason: string;
  sourceUrl?: string;
}

/**
 * One tier of the vendor's own rate limits, for display only.
 *
 * NEVER copied into `AIModel.rateLimits` on a gateway row. The vendor sells its own API; the
 * catalogue row is an OpenRouter listing, and its limits are OpenRouter's. A vendor that
 * publishes Start/Build/Scale tiers gets one entry per tier — collapsing them into one number
 * would invent a limit the vendor never offered.
 */
export interface IntakeVendorRateLimit {
  /** The tier the figures apply to, when the vendor publishes more than one. */
  tier?: string;
  rpm?: number;
  rpd?: number;
  tpm?: number;
  inputTpm?: number;
  outputTpm?: number;
  concurrent?: number;
  monthlyQuota?: string;
  notes?: string;
  quote: string;
  sourceUrl: string;
}

/**
 * One condition of the vendor's own direct price, for display only.
 *
 * Never copied into `AIModel.pricing` on a gateway row; that figure is the gateway's listing
 * price and carries `priceSource: 'gateway'`. Batch, cached and long-context prices are separate
 * conditions and get separate entries; picking one and calling it "the price" would be a guess.
 */
export interface IntakeVendorPrice {
  inputPerMillion?: number;
  outputPerMillion?: number;
  /**
   * Cache-specific rates are not input/output prices. A page that charges $10/MTok for a 5-minute
   * cache write and $0.20/MTok for a cache hit is publishing two separate rates; storing either
   * as `inputPerMillion` would tell a reader the model costs that per input token, which is false.
   */
  cacheReadPerMillion?: number;
  cacheWritePerMillion?: number;
  currency?: string;
  condition?: string;
  /**
   * A discount the publisher states for this price.
   *
   * A cell that prints two figures ("¥2.00 ¥0.50") is a list price and the price on sale, and
   * only the publisher's own sentence says which is which. The percentage and that sentence are
   * kept with the entry, so a reader can check the pair instead of taking it on trust.
   */
  discount?: {
    /** The percentage the publisher states, as a number ("75% off" → 75). */
    percent: number;
    /** The publisher's own sentence that states the discount. */
    quote: string;
  };
  quote: string;
  sourceUrl: string;
}

/** Why an intrinsic field is still unknown after research. */
export type IntakeResearchGap = IntakeResearchField | 'vendorRateLimits' | 'vendorPricing';

/** What one run established about one intake row. */
export interface CatalogueIntakeResearchRecord {
  /** The registry id whose row this research belongs to. */
  registryId: string;
  /** The family key, so research survives a `:free`/paid variant swap like the row does. */
  familyKey: string;
  /** The catalogue id the research was applied to. */
  modelId: string;
  name: string;
  /** `YYYY-MM-DD` — the day the pages were read. */
  researchedAt: string;
  /**
   * `researched` — at least one fact survived verification.
   * `partial` — pages were read but no applicable fact survived.
   * `not-found` — no authoritative page could be fetched.
   * `extraction-failed` — pages were fetched but the extractor returned nothing usable.
   */
  status: 'researched' | 'partial' | 'not-found' | 'extraction-failed';
  sources: IntakeResearchSource[];
  /** Verified facts that were applied to the row. */
  facts: IntakeResearchFact[];
  /** Fields still unknown after this reading. */
  gaps: IntakeResearchGap[];
  /** The vendor's own limits, one entry per published tier. Display only. */
  vendorRateLimits?: IntakeVendorRateLimit[];
  /** The vendor's own direct prices, one entry per published condition. Display only. */
  vendorPricing?: IntakeVendorPrice[];
  /**
   * Pages that were tried and could not be read, in the order they were tried.
   *
   * A guessed model URL can legitimately be a 404, and some documentation sites are rendered by a
   * client that this script does not run. Recording the attempt means the next run can tell "no
   * page exists" from "the page exists but the tooling cannot read it", and a reader can see what
   * was ruled out instead of trusting a silent gap.
   */
  failedPages?: IntakeResearchFailedPage[];
  rejected: IntakeResearchRejection[];
  /** A short account of what happened, for a reader and for the next run. */
  note?: string;
}

export interface CatalogueIntakeResearch {
  /** What was researched, how, and what the dossier deliberately does not cover. */
  scope: string;
  generatedAt: string;
  /** How many models one run will research at most. */
  modelBudget: number;
  /** How long a record is trusted before it is read again. */
  refreshDays: number;
  /** How soon a record that is still missing something is offered another reading. */
  gapRetryDays?: number;
  /** How many intake rows existed when the dossier was last written. */
  considered: number;
  /** Research is kept only for rows still in the intake. Newest first, like the rows. */
  records: CatalogueIntakeResearchRecord[];
}

