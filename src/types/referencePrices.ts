/**
 * Reference price snapshot types.
 *
 * A **reference** price is a third-party catalogue's transcription of a provider's published
 * price — LiteLLM's `model_prices_and_context_window.json` and models.dev's catalogue, both
 * read out of Jarvis's price ledger. Neither is the provider's own endpoint and neither is
 * this project's observation, so each is stored and displayed as exactly what it is:
 * `priceSource: 'reference'`, rendered "(litellm listing)" / "(models.dev listing)".
 *
 * Deliberately separate from `types/providerPrices.ts` (what a provider's own endpoint
 * published) and from `types/registry.ts` (OpenRouter's listings). Three kinds of claim, three
 * files — merging them is how one gets mistaken for another.
 */

/** The third-party catalogues whose transcriptions are recorded. */
export type ReferencePriceSourceId = 'litellm' | 'modelsdev';

/** One third-party catalogue's price for one model, as of one day. */
export interface ReferencePriceEntry {
  source: ReferencePriceSourceId;
  /**
   * The catalogue's own model key, kept verbatim for traceability — `openai/gpt-4o`,
   * `gemini/gemini-2.5-pro`, or a bare `gpt-4o` where the catalogue uses bare keys.
   */
  modelKey: string;
  /** The catalogue's provider slug for the row, e.g. `openai`, `dashscope`. */
  catalogueProvider: string;
  /** USD per 1M input tokens, or null when the catalogue published none. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** USD per 1M cached-read input tokens, or null. */
  cacheRead: number | null;
  /**
   * The context window the same catalogue published, in tokens, or null.
   *
   * LiteLLM publishes `max_input_tokens` and models.dev publishes `limit.context` for most of
   * the models they price, and both were being thrown away — a catalogue entry that knew the
   * price and not the window was half a fact. Null when the catalogue published none.
   */
  contextWindow?: number | null;
  /** The maximum output the catalogue published, in tokens, or null. */
  maxOutput?: number | null;
  /** `YYYY-MM-DD` — the day the catalogue reading was taken. */
  observedOn: string;
}

/** Where one catalogue's readings came from, and the day they are true for. */
export interface ReferencePriceSourceState {
  /** The day the catalogue was last read. */
  sourceDay: string;
  /** The catalogue itself, for citation. */
  sourceUrl: string;
}

/**
 * The whole store: one current reading per (provider, model), keyed for exact lookup.
 *
 * The key is `${providerId}:${upstreamModelId}` — the provider's own id, exactly as its
 * endpoint publishes it, which is what discovery carries. A model absent from this snapshot
 * has no reference price; nothing is fuzzy-matched, because a near-match is a different price.
 *
 * Where both catalogues list the same model, LiteLLM's transcription wins and the models.dev
 * figure is not stored over it — the wider catalogue is the one to trust first, and a
 * disagreement between two third parties is not something a third opinion would settle.
 */
export interface ReferencePriceSnapshot {
  /** What this file is, in the file itself. */
  scope: string;
  /**
   * When the snapshot was written. **Not written into the committed file**: a timestamp that
   * changes on every run makes every run a commit, even when no price moved. It lives in the
   * local JSON mirror instead; the file's git commit date says when it was written.
   */
  generatedAt?: string;
  /** Per catalogue: the day its readings were taken and where they were read from. */
  sources: Record<ReferencePriceSourceId, ReferencePriceSourceState>;
  /** One current reading per key. */
  entries: Record<string, ReferencePriceEntry>;
}

/**
 * One model on a rail ModelPulse cannot call.
 *
 * These are the rows the reference import used to drop: the catalogue priced them, and the app
 * has no rail to call them on. They are kept here — with the catalogue's own key, the price it
 * published and the day it was read — because a reader who finds a model here deserves to know
 * it exists and what it costs, even though this site cannot measure it, copy it into a
 * configuration or route to it.
 *
 * The file this lives in is **not** part of the reader's bundle. It is read by the build, and
 * the page it feeds fetches its rows at runtime; a bulk catalogue of other people's price
 * tables has no business inside the JavaScript every reader downloads.
 */
export interface KnownModelRow {
  /** Which catalogue published the row. */
  source: ReferencePriceSourceId;
  /** The catalogue's own key, verbatim — `bedrock/us.anthropic.claude-3-5-haiku-20241022-v1:0`. */
  modelKey: string;
  /** The catalogue's provider slug for the row — `bedrock`, `azure`, `replicate`. */
  catalogueProvider: string;
  /** USD per 1M input tokens, or null when the catalogue published none. */
  input: number | null;
  /** USD per 1M output tokens, or null. */
  output: number | null;
  /** The context window the catalogue published, in tokens, or null. */
  contextWindow?: number | null;
  /** The maximum output the catalogue published, in tokens, or null. */
  maxOutput?: number | null;
  /** `YYYY-MM-DD` — the day the catalogue was read. */
  observedOn: string;
}

/**
 * The whole store of models on rails the app cannot call.
 *
 * One row per catalogue listing. The *rail* a row belongs to is decided by the site's own
 * `knownModels.ts`, not here: this file records what the catalogue published, and that file
 * records what each rail is and why it is not callable.
 */
export interface KnownModelSnapshot {
  /** What this file is, in the file itself. */
  scope: string;
  /**
   * When the snapshot was written. **Not written into the committed file**: a timestamp that
   * changes on every run makes every run a commit, even when nothing moved.
   */
  generatedAt?: string;
  /** Per catalogue: the day its readings were taken and where they were read from. */
  sources: Record<ReferencePriceSourceId, ReferencePriceSourceState>;
  /** One row per catalogue listing on a rail the app cannot call. */
  rows: KnownModelRow[];
}
