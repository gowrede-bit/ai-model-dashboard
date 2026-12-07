/**
 * Provider price snapshot types.
 *
 * Deliberately separate from `types/registry.ts` (OpenRouter's listings, read by the registry
 * snapshot) and from `Pricing` on a model (what the catalogue claims), because the three are
 * different kinds of claim: this one is *what a provider's own endpoint published on a given
 * day*, recorded the way the registry snapshot records its source — movement only, never a
 * fabricated history.
 */

/** The sources whose published prices are recorded. */
export type ProviderPriceSourceId = 'deepinfra' | 'novita' | 'huggingface';

/** One source's state at the moment the snapshot was written. */
export interface ProviderPriceSourceState {
  /** The endpoint the readings were read from. */
  url: string;
  /** How authoritative the endpoint is for its own figures. */
  authority: 'vendor';
  /** Display name. */
  label: string;
  /** What this source's figure actually is, in one sentence — travels with the data. */
  note: string;
  /** ISO timestamp of the last successful read. */
  readAt: string;
  /** Whether the last read succeeded. A failed read leaves prior readings untouched. */
  ok: boolean;
  /** Why the last read failed, when it did. */
  error?: string;
  /** How many models this source published a price for on the last successful read. */
  listings: number;
}

/** One provider's published price for one model, as of one day. */
export interface ProviderPriceEntry {
  source: ProviderPriceSourceId;
  /** The source's own model id, exactly as published. */
  modelId: string;
  /** The underlying provider, for the HF router; null for a direct source. */
  provider: string | null;
  /** USD per 1M input tokens, or null when not published. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** USD per 1M cached-read input tokens, or null. */
  cacheRead: number | null;
  /**
   * The context window the same endpoint published, in tokens, or null.
   *
   * Read from the same listing as the price, on the same day, because that is what makes it a
   * fact about the model rather than a fact about a different document. DeepInfra publishes
   * `metadata.context_length`, Novita `context_size`, and the HF router a per-provider
   * `context_length`. It is null when the endpoint published none — never a guess.
   */
  context?: number | null;
  /** The maximum output the endpoint published, in tokens, or null. */
  maxOutput?: number | null;
  /** The description the endpoint published, or null. */
  description?: string | null;
  /** The input/output modalities the endpoint published, e.g. `text+image->text`, or null. */
  modality?: string | null;
  /** The release date the endpoint published (`YYYY-MM-DD`), or null. */
  released?: string | null;
  /** `YYYY-MM-DD` of the reading that last confirmed this price. */
  at: string;
}

/** A published price that moved between two readings. */
export interface ProviderPriceChange {
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  at: string;
  /** The entry the change belongs to, as stored in `prices`. */
  key: string;
  source: ProviderPriceSourceId;
  modelId: string;
  provider: string | null;
  /** Which price moved. */
  field: 'input' | 'output' | 'cacheRead';
  /** The published value before, or null when the source published none. */
  from: number | null;
  /** The published value after, or null when it stopped publishing one. */
  to: number | null;
}

/**
 * The whole store: one current reading per (source, model[, provider]), plus the append-only
 * ledger of everything that moved.
 *
 * `prices` is the diff base for the next run and the lookup the app reads; `changes` is the
 * history. History begins at the first run and cannot be backfilled — a price nobody recorded
 * yesterday is not a price this file may invent today.
 */
export interface ProviderPriceSnapshot {
  /** What this file is, in the file itself — the same discipline as the registry snapshot. */
  scope: string;
  /** When the snapshot was written. */
  /** Written to the local mirror only — see the note in `referencePrices.ts`. */
  generatedAt?: string;
  /** When the first reading was taken — the hard left edge of the history. */
  firstRunAt: string;
  /** Per-source state: where each figure came from and when it was last read. */
  sources: Record<ProviderPriceSourceId, ProviderPriceSourceState>;
  /** One current reading per key. */
  prices: Record<string, ProviderPriceEntry>;
  /** Append-only: only values that MOVED. */
  changes: ProviderPriceChange[];
}
