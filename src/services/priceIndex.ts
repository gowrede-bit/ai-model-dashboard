import type { RegistryChange, RegistrySnapshot } from '../types/registry';
import type { PriceIndexLedger } from './priceIndexLedger';

/**
 * The price index.
 *
 * ## What this is, and what it deliberately is not
 *
 * It is a count of **recorded price movements** plus the current median. It is not a line
 * drawn back through time, and the omission is the point.
 *
 * The snapshot records one reading per model and then records only the values that *moved*.
 * It never stores a full copy of the catalogue per day. So a historical median is not in the
 * data — it would have to be reconstructed by walking the changes backwards from today's
 * prices, and the reconstruction cannot know which models were listed on the earlier day.
 * A model added last week would appear in the first reading's basket at its price today.
 *
 * That is an inference dressed as a measurement. This project does not publish those.
 *
 * So the page shows the two things the file genuinely contains:
 *
 *   - **The level now** — the median price of the models listed today, with the count it was
 *     taken over, so a reader can see how thin or thick the basket is.
 *   - **The movements** — every change, dated, with the value before and after. Each one is a
 *     recorded fact: the script read $0.108 on the 9th and $0.162 on the 11th.
 *
 * ## Why the median and not an average
 *
 * A single model moving from $0.002 to $0.09 is a 4,400% change and adds almost nothing to an
 * average, while a model moving from $10 to $12 adds a great deal. The average would answer
 * "what happened to the expensive models" and call it "the market". The median answers the
 * question a reader actually has — what does a typical listing cost — and one model cannot
 * move it.
 *
 * ## Why zero-price models are excluded from the median
 *
 * A $0 listing is not a cheap price; it is a different offer, usually a preview endpoint or a
 * local-weight listing. Folding those into a median would drag the typical price toward zero
 * without any model having become cheaper. They are counted separately, and both numbers are
 * shown.
 */
export interface PriceDay {
  /** `YYYY-MM-DD` — the day the reading saw the new value. */
  day: string;
  /** How many models' input price rose that day. */
  up: number;
  /** How many fell. */
  down: number;
}

export interface PriceMove {
  /** The registry's model id. */
  id: string;
  /** The registry's display name, or the id when the model is no longer listed. */
  name: string;
  /** `YYYY-MM-DD` of the reading that first saw the new value. */
  day: string;
  /** USD per 1M tokens before. */
  from: number;
  /** USD per 1M tokens after. */
  to: number;
  /**
   * Percent change, or null when the model was free before.
   *
   * Null is not zero: `$0 → $0.075` is a model that started charging, and printing "0%"
   * would be a different and false claim.
   */
  percent: number | null;
  /** Absolute change in dollars per 1M tokens. */
  delta: number;
}

export interface PriceIndex {
  /** When the snapshot was taken. */
  generatedAt: string;
  /** When the first reading was taken — the hard left edge of the history. */
  firstRunAt: string;
  /** Models the registry lists. */
  tracked: number;
  /** Models with a positive input price — the base the median is taken over. */
  priced: number;
  /** Models listed at exactly zero. */
  free: number;
  /** Models with no published input price. */
  unpriced: number;
  /** Median positive input price per 1M tokens, or null when nothing is priced. */
  medianInput: number | null;
  /** Median positive output price per 1M tokens, or null. */
  medianOutput: number | null;
  /** Input-price changes recorded. */
  changes: number;
  /** How many of those raised the price. */
  up: number;
  /** How many lowered it. */
  down: number;
  /** Distinct models whose input price moved. */
  modelsChanged: number;
  /** One entry per day a price moved, oldest first. */
  days: PriceDay[];
  /** The largest increases, by percent. */
  rises: PriceMove[];
  /** The largest decreases, by percent. */
  falls: PriceMove[];
  /** The single largest move by dollars per 1M tokens, in either direction. */
  largestAbsolute: PriceMove | null;
  /**
   * The largest rise that has a percentage.
   *
   * Separate from `rises[0]`, which may be a model that started charging and therefore has
   * no percentage at all. A sentence that said "up to {rises[0].percent}" would read
   * "up to was free".
   */
  largestPercentRise: PriceMove | null;
  /** Days between the first reading and the last, rounded. Zero on a single-day history. */
  spanDays: number;
  /**
   * Models a price catalogue lists but no provider endpoint hands us.
   *
   * Published on the price page, never as catalogue cards: a price-book row means "someone
   * wrote this down", not "the provider serves it today". Absent when the projection has not
   * been regenerated.
   */
  unlisted?: PriceIndexUnlisted[];
  /**
   * The ledger's own movements, five years deep — a different measurement from the registry
   * figures above, and deliberately kept in its own field so the two can never be read as one
   * series. Absent when the build ran without the ledger available.
   *
   * See `src/services/priceIndexLedger.ts`.
   */
  ledger?: PriceIndexLedger | null;
}

/**
 * One row of the catalogue-only list: `[providerId, modelId, input, output, source]`.
 *
 * A tuple rather than an object because this is ~420 rows in a page chunk, and the field names
 * cost more than the values. Prices are USD per 1M tokens; `null` means the catalogue published
 * none, never zero.
 */
export type PriceIndexUnlisted = [
  providerId: string,
  modelId: string,
  input: number | null,
  output: number | null,
  source: string
];

/** The median of a list of numbers, or null when there is nothing to take it over. */
export function median(values: number[]): number | null {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

/** The registry's name for a model, or a readable fallback when it has left the listing. */
function displayName(snapshot: RegistrySnapshot, id: string): string {
  const listed = snapshot.latest[id];
  if (!listed?.name) return id.replace(/^~/, '').replace(/^[^/]+\//, '');
  // "DeepSeek: DeepSeek Flash Latest" repeats the vendor inside its own name. Keep the
  // vendor when it carries information ("Z.AI: GLM 5.2"), drop it when it does not.
  const prefixed = listed.name.match(/^([^:]{1,24}):\s+(.+)$/);
  if (prefixed && prefixed[2].toLowerCase().startsWith(prefixed[1].toLowerCase())) {
    return prefixed[2];
  }
  return listed.name;
}

/** One recorded change, as a move a page can print. */
function toMove(snapshot: RegistrySnapshot, change: RegistryChange): PriceMove | null {
  if (typeof change.from !== 'number' || typeof change.to !== 'number') return null;
  if (!Number.isFinite(change.from) || !Number.isFinite(change.to)) return null;
  return {
    id: change.id,
    name: displayName(snapshot, change.id),
    day: change.at,
    from: change.from,
    to: change.to,
    // A move away from zero has no percentage: division by zero is not a 4,000% rise.
    percent: change.from > 0 ? ((change.to - change.from) / change.from) * 100 : null,
    delta: change.to - change.from
  };
}

/**
 * Compute the index from a snapshot.
 *
 * @param snapshot The generated registry snapshot.
 * @param options.limit How many rises and falls to keep. The page shows the largest; the
 *   full set stays in the snapshot. Defaults to 10 so the generated data file stays small
 *   enough to import into the browser bundle.
 */
export function priceIndex(
  snapshot: RegistrySnapshot,
  { limit = 10 }: { limit?: number } = {}
): PriceIndex {
  const models = Object.values(snapshot.latest);
  const inputs = models
    .map((model) => model.input)
    .filter((value): value is number => typeof value === 'number');
  const outputs = models
    .map((model) => model.output)
    .filter((value): value is number => typeof value === 'number');

  const positiveInputs = inputs.filter((value) => value > 0);
  const positiveOutputs = outputs.filter((value) => value > 0);

  const inputMoves = snapshot.changes
    .filter((change) => change.field === 'input')
    .map((change) => toMove(snapshot, change))
    .filter((move): move is PriceMove => move !== null);

  const byDay = new Map<string, PriceDay>();
  for (const move of inputMoves) {
    const entry = byDay.get(move.day) ?? { day: move.day, up: 0, down: 0 };
    if (move.delta > 0) entry.up += 1;
    else if (move.delta < 0) entry.down += 1;
    byDay.set(move.day, entry);
  }

  /**
   * A rise is sorted by percentage, and a model that was free sorts first.
   *
   * `null` percent means "started charging", which is the largest possible increase and has
   * no number to compare. Sorting it by an imaginary infinity is how it belongs at the top.
   */
  const rises = [...inputMoves]
    .filter((move) => move.delta > 0)
    .sort((a, b) => {
      if (a.percent === null && b.percent === null) return b.to - a.to;
      if (a.percent === null) return -1;
      if (b.percent === null) return 1;
      return b.percent - a.percent;
    })
    .slice(0, limit);

  const falls = [...inputMoves]
    .filter((move) => move.delta < 0)
    .sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0))
    .slice(0, limit);

  const largestAbsolute =
    [...inputMoves].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0] ?? null;

  const largestPercentRise =
    [...inputMoves]
      .filter((move) => move.delta > 0 && move.percent !== null)
      .sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0] ?? null;

  // The span runs from the first run to the **last reading actually recorded**, not to the
  // moment the file was generated: the snapshot no longer carries a generation timestamp (it
  // made every run a commit), and the readings are the honest end of the span anyway.
  const lastReading =
    Object.values(snapshot.latest ?? {})
      .map((model) => model.at)
      .filter((at): at is string => typeof at === 'string' && at !== '')
      .sort()
      .at(-1) ?? snapshot.firstRunAt;

  const spanDays = Math.max(
    0,
    Math.round((Date.parse(lastReading) - Date.parse(snapshot.firstRunAt)) / 86_400_000)
  );

  return {
    generatedAt: snapshot.generatedAt ?? lastReading,
    firstRunAt: snapshot.firstRunAt,
    tracked: models.length,
    priced: positiveInputs.length,
    free: inputs.filter((value) => value === 0).length,
    unpriced: models.length - inputs.length,
    medianInput: median(positiveInputs),
    medianOutput: median(positiveOutputs),
    changes: inputMoves.length,
    up: inputMoves.filter((move) => move.delta > 0).length,
    down: inputMoves.filter((move) => move.delta < 0).length,
    modelsChanged: new Set(inputMoves.map((move) => move.id)).size,
    days: [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day)),
    rises,
    falls,
    largestAbsolute,
    largestPercentRise,
    spanDays
  };
}
