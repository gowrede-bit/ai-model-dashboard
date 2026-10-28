/**
 * Registry snapshot types.
 *
 * One reading per model, of everything a public registry publishes about it. Deliberately
 * separate from `types/research.ts` (what a person read from vendor docs) and
 * `types/catalogue.ts` (what we decided to list), because the three are different kinds of
 * claim and merging them is how one gets mistaken for another.
 */

/** One model, as a registry published it on a given day. */
export interface RegistryModel {
  /** `YYYY-MM-DD` — the day the reading was taken. */
  at: string;
  /**
   * Which registry this came from.
   *
   * Not decoration. For an OpenRouter entry this is **OpenRouter's own listing price**, which is
   * not the publisher's price for the same weights — they differ for every model OpenRouter
   * re-hosts. A field named just `price` would invite reading one as the other.
   */
  source: string;
  name: string;
  /** Context window in tokens. */
  context: number | null;
  /** Maximum output tokens the registry advertises. */
  maxOutput: number | null;
  /** USD per 1M input tokens, or null when not published. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** USD per 1M cached-read input tokens, or null. */
  cacheRead: number | null;
  /** Modality as published, e.g. `text+image->text`. */
  modality: string | null;
  /** Training-data cutoff the registry reports, or null. */
  knowledgeCutoff: string | null;
  /** Upstream Hugging Face repository, or null. */
  huggingFaceId: string | null;
  /** Whether the registry states requests to this model are moderated. */
  moderated: boolean | null;
  /** ISO date derived from the registry's `created` field. */
  released: string | null;
  /** ISO date the registry says this listing expires, or null. */
  expires: string | null;
  /** Whether the registry reports reasoning support. */
  reasoning: boolean;
  /** The registry's own description. */
  description: string | null;
}

/** A value that moved between two readings. */
export interface RegistryChange {
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  at: string;
  /** The registry's model id. */
  id: string;
  /**
   * Which field moved.
   *
   * Only fields where a change is meaningful and quiet are tracked. `description` and `name` are
   * deliberately excluded: they are reworded constantly, and a change log full of copy edits
   * would bury a price rise.
   */
  field: 'input' | 'output' | 'cacheRead' | 'context' | 'maxOutput' | 'moderated' | 'expires';
  from: string | number | boolean | null;
  to: string | number | boolean | null;
  source: string;
}

export interface RegistrySnapshot {
  /** What is and is not covered, stated in the data itself. */
  scope: string;
  /** Written to the local mirror only — the committed file omits it (see referencePrices.ts). */
  generatedAt?: string;
  /**
   * When the first reading was taken.
   *
   * Present because the history has a hard left edge. There is no data before it and there
   * cannot be — nobody recorded it — so anything drawn from this must not imply otherwise.
   */
  firstRunAt: string;
  /** How many models are currently tracked. */
  tracked: number;
  /** The most recent reading per model id. The diff base for the next run. */
  latest: Record<string, RegistryModel>;
  /** Append-only. Only values that MOVED, so the file records history not state. */
  changes: RegistryChange[];
}
