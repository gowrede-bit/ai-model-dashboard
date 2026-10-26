import type { AIModel } from '../types/model';
import { comparableThroughput } from './metricSelectors';

/**
 * Ranking by measured output speed.
 *
 * The "fastest models" surface that competitors lead with: Vellum has a dedicated fastest
 * ranking, OpenRouter publishes per-provider throughput. The difference this implementation
 * insists on is coverage — a model enters this ranking only when a real stream has been
 * measured on this machine (`comparableThroughput` is null for everything else), so the list
 * grows as measurements arrive instead of starting full of numbers nobody took.
 *
 * A model with no reading is **absent**, not last-but-zero. Ranking an unmeasured model at
 * 0 tok/s would draw it as the slowest thing in the catalogue, which is a claim about the model
 * that no observation supports.
 */

export interface SpeedRankEntry {
  model: AIModel;
  /** Measured output tokens per second, from a real stream. */
  tokensPerSec: number;
  /** Position, 1 = fastest measured. */
  rank: number;
}

/**
 * Measured models, fastest first, each carrying its reading and position.
 *
 * The sort is on the reading, not on a derived score — there is no weighting by recency or
 * sample count yet, and inventing one would rank a single stale sample above five fresh ones.
 * Ties keep catalogue order, which is stable and arbitrary in the honest way.
 */
export function rankByThroughput(models: AIModel[]): SpeedRankEntry[] {
  return models
    .map((model) => ({ model, tokensPerSec: comparableThroughput(model) }))
    .filter(
      (entry): entry is { model: AIModel; tokensPerSec: number } =>
        entry.tokensPerSec !== null && Number.isFinite(entry.tokensPerSec) && entry.tokensPerSec > 0
    )
    .sort((a, b) => b.tokensPerSec - a.tokensPerSec)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
