/**
 * Model ids the UI selects before the reader has chosen anything.
 *
 * These live here so `validateSeedData` can check them against the catalogue. A default is a
 * recommendation whether or not the screen calls it one: opening the fallback generator on a
 * retired model tells the reader to build on something the publisher has already switched off.
 */

/** Where the fallback generator and the `?model=` deep link land when nothing else is chosen. */
export const DEFAULT_FALLBACK_TARGET_ID = 'claude-sonnet-5-5';

/**
 * The models pre-selected in the playground. Every one must be callable today.
 *
 * `gpt-4o` and `together-llama-3.3-70b` were here until OpenAI deprecated the GPT-4 series
 * (2026-10-14, removal 2027-01-14) and Together removed Llama 3.3 70B Turbo from serverless
 * inference (2026-10-22). Both were replaced by the models their publishers name in the same
 * notice, so the default set points at live rows rather than at ones with a removal date.
 */
export const PLAYGROUND_DEFAULT_MODEL_IDS = [
  'claude-sonnet-5-5',
  'gemini-3.8-flash',
  'gpt-6-luna',
  'together-muse-glimmer-30b'
] as const;
