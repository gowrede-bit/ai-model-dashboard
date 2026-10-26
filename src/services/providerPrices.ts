import { PROVIDER_PRICE_SNAPSHOT } from '../data/providerPriceSnapshot';
import type {
  ProviderPriceEntry,
  ProviderPriceSnapshot,
  ProviderPriceSourceId,
  ProviderPriceSourceState
} from '../types/providerPrices';
import type { ProviderId } from '../types/model';

/**
 * Reading the provider price snapshot.
 *
 * The snapshot is written by `scripts/snapshot-provider-prices.mjs` from three providers' own
 * `/models` endpoints. This module is the only way the app reads it, so the matching rule and
 * the HF policy live in one place.
 *
 * ## What a price here means
 *
 * It is what the named provider published for the named model on the recorded day — USD per 1M
 * tokens, with the source and date attached. For DeepInfra and Novita that is the provider's
 * own rate (`priceSource: 'publisher'`). For the Hugging Face router it is the published rate
 * of the underlying provider HF names, passed through without markup (`priceSource:
 * 'gateway'`, which `priceLabel` renders as "gateway listing").
 */

/** Which catalogue provider maps to which recorded source. */
const PROVIDER_TO_SOURCE: Partial<Record<ProviderId, ProviderPriceSourceId>> = {
  deepinfra: 'deepinfra',
  novita: 'novita',
  huggingface: 'huggingface'
};

/** The snapshot under test, or the generated one in the app. */
type Snapshot = ProviderPriceSnapshot;

/** The source state for one source, so callers can cite where a figure came from. */
export function providerPriceSourceState(
  source: ProviderPriceSourceId,
  snapshot: Snapshot = PROVIDER_PRICE_SNAPSHOT
): ProviderPriceSourceState | null {
  return snapshot.sources?.[source] ?? null;
}

/**
 * The published price for one model at one provider, or null when none is recorded.
 *
 * The match is on the provider's own model id, exactly as its endpoint published it — the same
 * string discovery carries, so a price can only ever attach to the listing it belongs to.
 *
 * For the Hugging Face router the model is listed once per underlying provider, each at its own
 * published rate. The cheapest published entry is returned: HF offers `:cheapest` as a
 * documented routing policy, so "the lowest price HF publishes for this model" is a fact about
 * the published set rather than a choice made on the reader's behalf — and unlike the default
 * `:fastest` policy it does not change with the provider order in the response. The entry names
 * the provider the figure belongs to, so nothing is anonymous.
 */
export function providerPriceFor(
  providerId: ProviderId,
  upstreamModelId: string,
  snapshot: Snapshot = PROVIDER_PRICE_SNAPSHOT
): ProviderPriceEntry | null {
  const source = PROVIDER_TO_SOURCE[providerId];
  if (!source) return null;

  const prefix = `${source}:${upstreamModelId}`;
  const exact = snapshot.prices?.[prefix];
  // A reading with no price in it is not a price: the source listed the model and published no
  // figure, which is the "Not published" case, not a $0 one.
  if (exact && (exact.input !== null || exact.output !== null)) return exact;

  // Multi-provider source: pick the cheapest published entry, input price first.
  let cheapest: ProviderPriceEntry | null = null;
  for (const [key, entry] of Object.entries(snapshot.prices ?? {})) {
    if (!key.startsWith(`${prefix}:`)) continue;
    if (entry.input === null && entry.output === null) continue;
    if (!cheapest || isCheaper(entry, cheapest)) cheapest = entry;
  }
  return cheapest;
}

/** Order by the published input price, then output, so the choice is total and stable. */
function isCheaper(candidate: ProviderPriceEntry, incumbent: ProviderPriceEntry): boolean {
  const candidateInput = candidate.input ?? Number.POSITIVE_INFINITY;
  const incumbentInput = incumbent.input ?? Number.POSITIVE_INFINITY;
  if (candidateInput !== incumbentInput) return candidateInput < incumbentInput;
  return (candidate.output ?? Number.POSITIVE_INFINITY) < (incumbent.output ?? Number.POSITIVE_INFINITY);
}

/** Every recorded reading for one model at one source, for surfaces that show the range. */
export function providerPricesForModel(
  providerId: ProviderId,
  upstreamModelId: string,
  snapshot: Snapshot = PROVIDER_PRICE_SNAPSHOT
): ProviderPriceEntry[] {
  const source = PROVIDER_TO_SOURCE[providerId];
  if (!source) return [];
  const prefix = `${source}:${upstreamModelId}`;
  return Object.entries(snapshot.prices ?? {})
    .filter(([key]) => key === prefix || key.startsWith(`${prefix}:`))
    .map(([, entry]) => entry);
}

/** How many readings the snapshot holds in total — used by reports and tests. */
export function providerPriceCount(snapshot: Snapshot = PROVIDER_PRICE_SNAPSHOT): number {
  return Object.keys(snapshot.prices ?? {}).length;
}
