import type { AIModel, ProvenancedField } from '../types/model';
import { canonicalModelKey } from './modelIdentity';
import { documentationScore } from './metricSelectors';

/**
 * Copy the facts a registry publishes onto catalogue entries that lack them.
 *
 * The runtime merge has always been **append-only**: `App.tsx` adds registry listings whose ids it
 * has not seen and leaves every existing entry untouched. That is right for anything a curator
 * typed, because the app must never silently rewrite a hand-written claim. But it also means a
 * curated entry never learns the facts the registry publishes about the same model — so an entry
 * whose `modality`, `knowledgeCutoff` and `huggingFaceId` are simply absent stays absent for ever,
 * even while a registry listing of the same model carries all three.
 *
 * Those fields are **defined as registry-sourced** (see `AIModel` — "Facts sourced from the
 * provider registry, present only when the registry reported them"). Filling them in is therefore
 * not a new claim; it is the provenance the field already declares.
 *
 * Deliberately narrow, because a wrong merge is far worse than a missed one:
 *
 *   - **Absent only.** A field the curator typed is never overwritten. The pass can add facts, it
 *     cannot contradict a human.
 *   - **Model-level facts only.** `modality`, `knowledgeCutoff` and `huggingFaceId` describe the
 *     model. `maxOutputTokens` and `isModerated` are deliberately *excluded*: both describe the
 *     **listing**, and every registry entry is served by OpenRouter, so copying them would
 *     attribute OpenRouter's completion cap and moderation policy to a publisher that sets its
 *     own.
 *   - **Context window widens, never narrows.** A gateway advertising a smaller window does not
 *     shrink the model's — the same rule `widestContextWindow` applies at the family level.
 *   - **No match, no change.** An entry whose canonical key is not in the registry is returned
 *     exactly as it was.
 *
 * Matching is by `canonicalModelKey`, the same identity the catalogue already groups families on,
 * so this introduces no identity claim the app was not already making.
 */
export function enrichFromRegistry(models: AIModel[], registry: AIModel[]): AIModel[] {
  if (registry.length === 0) return models;

  // One listing per key, the best-documented one — the same tie-break `dedupeOffers` and
  // `referenceOffer` use, so the fact we copy comes from the listing the catalogue itself would
  // treat as the reference.
  const bestByKey = new Map<string, AIModel>();
  for (const listing of registry) {
    const key = canonicalModelKey(listing);
    if (key === '') continue;
    const current = bestByKey.get(key);
    if (!current || documentationScore(listing) > documentationScore(current)) {
      bestByKey.set(key, listing);
    }
  }

  return models.map((model) => {
    // A registry listing already carries these facts, so there is nothing to add to it.
    if (model.gatewayId === 'openrouter') return model;

    const source = bestByKey.get(canonicalModelKey(model));
    return source ? mergeRegistryFacts(model, source) : model;
  });
}

/**
 * Apply one registry listing's facts to a catalogue entry.
 *
 * Returns the original object unchanged when nothing was added, so a caller re-running this on
 * every load does not churn React state with a fresh object that holds the same values.
 *
 * A fact and its citation are copied together or not at all. The registry listing carries a
 * `provenance` entry for everything it published, so an entry that learns its modality from here
 * also learns that the registry is what said so — and on what date. Copying the value without the
 * citation would produce a fact that looks like it was always there.
 */
function mergeRegistryFacts(entry: AIModel, source: AIModel): AIModel {
  const next: AIModel = { ...entry };
  let changed = false;

  /** Record where the fact just copied came from. The value assignment stays explicit and typed. */
  const adopt = (field: ProvenancedField) => {
    const citation = source.provenance?.[field];
    if (citation) next.provenance = { ...next.provenance, [field]: citation };
    changed = true;
  };

  if (next.modality === undefined && source.modality !== undefined) {
    next.modality = source.modality;
    adopt('modality');
  }

  if (next.knowledgeCutoff === undefined && source.knowledgeCutoff !== undefined) {
    next.knowledgeCutoff = source.knowledgeCutoff;
    adopt('knowledgeCutoff');
  }

  if (next.huggingFaceId === undefined && source.huggingFaceId !== undefined) {
    next.huggingFaceId = source.huggingFaceId;
    adopt('huggingFaceId');
  }

  const published = source.contextWindow;
  if (
    typeof published === 'number' &&
    published > 0 &&
    (next.contextWindow === undefined || published > next.contextWindow)
  ) {
    next.contextWindow = published;
    adopt('contextWindow');
  }

  return changed ? next : entry;
}
