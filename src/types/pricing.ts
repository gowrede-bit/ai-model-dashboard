/**
 * Price and context history types.
 *
 * A record of what a registry published on a given day. Deliberately separate from
 * `types/research.ts` (what a person read) and `types/catalogue.ts` (what we decided), because
 * the three are different kinds of claim and merging them is how one gets mistaken for another.
 */

/** One reading of a model, as published by a registry on a given day. */
export interface PriceReading {
  /** `YYYY-MM-DD` — the day the reading was taken. */
  at: string;
  /** USD per 1M input tokens, or null when the registry published none. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** Context window in tokens, or null. */
  context: number | null;
  /**
   * Which registry this came from.
   *
   * Not decoration. For an OpenRouter entry this is **OpenRouter's own listing price**, which is
   * not the publisher's price for the same weights — they differ for every model OpenRouter
   * re-hosts. A field named just `price` would invite reading one as the other.
   */
  source: string;
}

/** A value that moved between two readings. */
export interface PriceChange {
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  at: string;
  /** The registry's model id. */
  id: string;
  field: 'input' | 'output' | 'context';
  from: number | null;
  to: number | null;
  source: string;
}

export interface PriceHistory {
  /** What is and is not covered, stated in the data itself. */
  scope: string;
  generatedAt: string;
  /**
   * When the first reading was taken.
   *
   * Present because the history has a hard left edge. There is no data before it and there
   * cannot be — nobody recorded it — so a chart drawn from this must not imply otherwise.
   */
  firstRunAt: string;
  /** How many models are currently tracked. */
  tracked: number;
  /** The most recent reading per model id. The diff base for the next run. */
  latest: Record<string, PriceReading>;
  /** Append-only. Only values that MOVED, so the file records history not state. */
  changes: PriceChange[];
}
