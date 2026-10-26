import { REFERENCE_PRICE_SNAPSHOT } from '../data/referencePriceSnapshot';
import type {
  ReferencePriceEntry,
  ReferencePriceSnapshot,
  ReferencePriceSourceId,
  ReferencePriceSourceState
} from '../types/referencePrices';
import type { ProviderId } from '../types/model';

/**
 * Reading the reference price snapshot.
 *
 * A **reference** price is a third-party catalogue's transcription of a vendor's published
 * price — LiteLLM's or models.dev's, read out of Jarvis's price ledger. Neither is the
 * vendor's own endpoint and neither is this project's observation, which is why they are
 * stored apart from `providerPrices.ts` and displayed as "(litellm listing)" /
 * "(models.dev listing)" with read dates. This module is the only way the app reads them, so
 * the exact-match rule lives in one place.
 *
 * The snapshot is already keyed `${providerId}:${upstreamModelId}` by the import — the
 * provider maps that decided which rows became entries live in the import script, and a
 * provider it excluded simply has no entries here. The reader therefore needs no map of its
 * own to mirror and drift from.
 */

type Snapshot = ReferencePriceSnapshot;

/**
 * The reference price for one model at one provider, or null when no catalogue lists it.
 *
 * The match is on the provider's own model id, exactly as its endpoint publishes it — the same
 * string discovery carries. No fuzzy matching: two ids that differ by a date suffix are two
 * models until a source says otherwise, and a near-match is a different price.
 */
export function referencePriceFor(
  providerId: ProviderId,
  upstreamModelId: string,
  snapshot: Snapshot = REFERENCE_PRICE_SNAPSHOT
): ReferencePriceEntry | null {
  const entry = snapshot.entries?.[`${providerId}:${upstreamModelId}`];
  if (!entry) return null;
  // A reading with no price in it is not a price: the catalogue listed the model and published
  // no figure, which is the "Not published" case, not a $0 one.
  if (entry.input === null && entry.output === null) return null;
  return entry;
}

/** One catalogue's state, so a card can cite where its figure came from and when. */
export function referencePriceSourceState(
  source: ReferencePriceSourceId,
  snapshot: Snapshot = REFERENCE_PRICE_SNAPSHOT
): ReferencePriceSourceState | null {
  return snapshot.sources?.[source] ?? null;
}

/** How many reference readings the snapshot holds — used by reports and tests. */
export function referencePriceCount(snapshot: Snapshot = REFERENCE_PRICE_SNAPSHOT): number {
  return Object.keys(snapshot.entries ?? {}).length;
}
