/**
 * Catalogue changelog types.
 *
 * A separate module from `types/model.ts` on purpose: nothing here describes a model, it
 * describes *what happened to the catalogue*. Keeping it apart also means this feature does not
 * have to edit the provenance types, which are the file most likely to be under active change.
 */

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

