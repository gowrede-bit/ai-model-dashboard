import type { AIModel, HealthStatus, ModelFamily, ProviderId } from '../types/model';
import { toUpstreamModelId, servingProviderId } from './apiProber';
import { documentationScore } from './metricSelectors';
import { rankOffers } from './offerRanking';
import { bestLifecycle, isRecommendable } from './modelLifecycle';

/**
 * Model identity: deciding when two catalogue listings are the same model.
 *
 * The catalogue is a list of *(model × serving provider)* pairs. Llama 3.3 70B appears on Groq,
 * NVIDIA NIM, Together and OpenRouter as four separate entries, and the decision the reader is
 * actually making — which gateway to send the request to — is invisible because the four entries
 * never reference each other.
 *
 * Grouping them requires answering "are these the same model?", which is a claim about identity
 * rather than a measurement. This module makes that claim in the narrowest way that is still
 * useful, and marks which claims were derived versus declared:
 *
 *   - **Derived.** Both listings' ids normalise to the same string once the parts that are not
 *     part of a model's identity are removed: the hosting namespace, the OpenRouter variant
 *     suffix, and qualifiers such as `instruct` / `latest` / `nim` / `turbo`. `groq-llama-3.3-70b`
 *     and `meta-llama/llama-3.3-70b-instruct` both reduce to `llama3370b`.
 *   - **Declared.** A curator set `AIModel.familyId`, for the cases the derivation gets wrong.
 *
 * What is deliberately **not** removed is anything that changes the weights: version, size and
 * architecture tokens. Llama 3.1 405B, Llama 3.3 70B and DeepSeek-R1 Distill 70B stay in separate
 * families, because merging them would compare two genuinely different models — and a wrong merge
 * is far worse than a missed one. A missed merge shows two cards; a wrong merge publishes one
 * card's price as another model's.
 */

/**
 * Tokens that describe how a model is packaged or hosted rather than what it is.
 *
 * Each of these appears in real catalogue ids and none of them distinguishes one set of weights
 * from another. `distill`, `mini`, `coder`, `vl` and every version/size token are deliberately
 * absent — those *do* change the model.
 */
const PACKAGING_TOKENS = new Set([
  'latest',
  'preview',
  'instruct',
  'it',
  'versatile',
  'turbo',
  'nim',
  'direct',
  'free',
  'online',
  // Quantisation and export formats: the same weights, packaged differently.
  'fp8',
  'fp16',
  'bf16',
  'awq',
  'gptq',
  'gguf',
  'int4',
  'int8'
]);

/**
 * OpenRouter's own endpoint variants, e.g. `deepseek/deepseek-r1:free`.
 *
 * Stripped as a suffix before anything else, because the colon is otherwise just a separator and
 * `deepseekr1free` would not match `deepseekr1`. `free` also sits in `PACKAGING_TOKENS` so the
 * `-free` spelling our own ids use is covered by the same idea.
 */
const OPENROUTER_VARIANT_SUFFIX = /:[a-z0-9-]+$/;

/**
 * Reduce an id to the part that identifies the model.
 *
 * Dots are kept while splitting so that `llama-3.3-70b` yields the token `3.3` rather than `3` and
 * `3`, which would make 3.3 and 3.1 collide. They are dropped at the end, so `3.3` and `33` are
 * the same string — as they must be, since `llama-3-3-70b` and `llama-3.3-70b` are the same model.
 *
 * Returns an empty string when nothing survives, which callers must treat as "no key from this
 * source" rather than as a key of `''` — an empty key would put every such model in one family.
 */
export function normaliseModelKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^models\//, '')
    .replace(OPENROUTER_VARIANT_SUFFIX, '')
    .split('/')
    .pop()!
    .split(/[^a-z0-9.]+/)
    .filter((token) => token !== '' && !PACKAGING_TOKENS.has(token))
    .join('')
    .replace(/\./g, '');
}

/**
 * Normalisation that keeps the packaging tokens.
 *
 * The fallback for ids made up entirely of packaging tokens, and for short names. Dropping a
 * token is only safe while something identifying is left; when nothing is, the token we would
 * have dropped is the only thing distinguishing this model from another.
 */
function normaliseKeepingAll(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^models\//, '')
    .replace(OPENROUTER_VARIANT_SUFFIX, '')
    .split('/')
    .pop()!
    .split(/[^a-z0-9.]+/)
    .filter((token) => token !== '')
    .join('')
    .replace(/\./g, '');
}

/**
 * The grouping key for one catalogue entry.
 *
 * Sources are tried in order of how much they can be trusted, and the first that yields a
 * non-empty key wins:
 *
 *   1. `familyId` — declared by a curator, so it is taken as given.
 *   2. The provider's own id (`upstreamModelId`, or the derived one). This is the strongest
 *      derivation: it is the string the provider itself uses.
 *   3. The display name. Used for entries whose id is opaque — some providers publish ids like
 *      `gpt-oss-20b` beside a perfectly clear name.
 *   4. The internal id, keeping packaging tokens, as a last resort so a model can never end up
 *      with an empty key.
 */
export function canonicalModelKey(model: AIModel): string {
  if (model.familyId) {
    const declared = normaliseModelKey(model.familyId);
    if (declared !== '') return declared;
  }

  const fromUpstream = normaliseModelKey(toUpstreamModelId(model));
  if (fromUpstream !== '') return fromUpstream;

  const fromName = normaliseModelKey(model.shortName);
  if (fromName !== '') return fromName;

  const fromNameAll = normaliseKeepingAll(model.shortName);
  if (fromNameAll !== '') return fromNameAll;

  const fromId = normaliseKeepingAll(model.id);
  return fromId !== '' ? fromId : model.id.toLowerCase();
}

/**
 * Collapse entries that are the same *offer* — same provider, same upstream id.
 *
 * Distinct from family grouping. Two entries for one provider can share a family (a `:free`
 * variant beside the paid one) and they are genuinely different offers, so they are kept. Only an
 * exact repeat of the same provider's same id is dropped, which happens when a curated entry and
 * a discovered entry describe one listing.
 */
function dedupeOffers(offers: AIModel[]): AIModel[] {
  const byOffer = new Map<string, AIModel>();
  for (const offer of offers) {
    const identity = `${servingProviderId(offer)}::${toUpstreamModelId(offer).toLowerCase()}`;
    const existing = byOffer.get(identity);
    if (!existing || documentationScore(offer) > documentationScore(existing)) {
      byOffer.set(identity, offer);
    }
  }
  return [...byOffer.values()];
}

/** Order two statuses from best to worst, for a family with no ranking to lean on. */
const STATUS_SEVERITY: Record<HealthStatus, number> = {
  operational: 0,
  degraded: 1,
  rate_limited: 2,
  deprecated: 3,
  down: 4
};

/**
 * The healthiest status among a family's offers, for a family with no ranking to lean on.
 *
 * Seeded from the first offer, not from `operational`. The loop takes a *minimum*, so seeding it
 * with the best possible status (severity 0) made the comparison unsatisfiable: the function was
 * a no-op that reported `operational` for every family, including one whose every provider was
 * down or retired. That is the same failure the provenance contract exists to prevent — a
 * healthier-sounding status than anything observed.
 */
function bestStatus(offers: AIModel[]): HealthStatus {
  if (offers.length === 0) return 'operational';
  let best: HealthStatus = offers[0].status;
  for (const offer of offers) {
    if (STATUS_SEVERITY[offer.status] < STATUS_SEVERITY[best]) best = offer.status;
  }
  return best;
}

/** The widest context window any provider advertises, or undefined when none does. */
function widestContextWindow(offers: AIModel[]): number | undefined {
  const published = offers
    .map((offer) => offer.contextWindow)
    .filter((value): value is number => typeof value === 'number' && value > 0);
  return published.length > 0 ? Math.max(...published) : undefined;
}

/**
 * The family's display name, with a leading `<Something>: ` prefix removed.
 *
 * Catalogue names follow a `<Provider>: <Model>` convention — `Groq: DeepSeek-R1 Distill Llama
 * 70B`, `Together: Meta Llama 3.3 70B Turbo`. That prefix is right for a listing and wrong for a
 * family: the family is offered by several providers, so naming it after whichever one supplied
 * the reference offer attributes the model to a gateway. Stripping the prefix leaves the model's
 * own name, and the card names the recommended provider separately, where it is a fact the
 * ranking can support.
 *
 * Only a short leading segment followed by a colon is removed, so a name that legitimately
 * contains a colon later on is left alone.
 */
function familyDisplayName(name: string): string {
  const stripped = name.replace(/^[^:]{1,40}:\s+/, '').trim();
  return stripped !== '' ? stripped : name;
}

/**
 * Group catalogue entries into model families.
 *
 * Pure, and deliberately not memoised here — callers memoise on `models`, which changes on every
 * telemetry publish.
 */
export function groupModelsIntoFamilies(models: AIModel[]): ModelFamily[] {
  const buckets = new Map<string, AIModel[]>();
  for (const model of models) {
    const key = canonicalModelKey(model);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(model);
    else buckets.set(key, [model]);
  }

  const families: ModelFamily[] = [];

  for (const [key, bucket] of buckets) {
    const offers = dedupeOffers(bucket);

    // The reference offer supplies the family's documentation. Ties break on id so the choice is
    // stable across renders rather than depending on insertion order.
    const referenceOffer = [...offers].sort((a, b) => {
      const delta = documentationScore(b) - documentationScore(a);
      return delta !== 0 ? delta : a.id.localeCompare(b.id);
    })[0];

    const ranking = rankOffers(offers);

    // Offers arrive best-first so the card and the table agree without re-sorting. An undecided
    // ranking leaves `rankOffers` order untouched (documentation order), which is the best
    // available answer when nothing can be compared.
    const orderedOffers = ranking.scores.map((score) => score.model);

    const bestFor: string[] = [];
    for (const offer of offers) {
      for (const item of offer.bestFor) {
        if (!bestFor.includes(item)) bestFor.push(item);
      }
    }

    families.push({
      key,
      name: familyDisplayName(referenceOffer.name),
      shortName: referenceOffer.shortName,
      category: referenceOffer.category,
      categoryLabel: referenceOffer.categoryLabel,
      description: referenceOffer.description,
      contextWindow: widestContextWindow(offers),
      parameterSize: offers.map((offer) => offer.parameterSize).find((size) => size !== undefined),
      bestFor,
      offers: orderedOffers,
      referenceOffer,
      // A single-offer family asserts nothing about identity, so it is never "inferred" — there is
      // no second listing to be wrong about.
      groupedByInference: offers.length > 1 && offers.some((offer) => !offer.familyId),
      ranking,
      status: ranking.recommended?.status ?? bestStatus(offers),
      lifecycle: bestLifecycle(offers)
    });
  }

  return families;
}

/**
 * The provider a model's metrics and actions should describe.
 *
 * The recommendation when one exists; otherwise the best-documented listing. The fallback matters
 * — a family whose providers publish nothing comparable still needs *a* provider for the card to
 * show and the probe to target — and callers pair it with `ranking.undecided` so the UI can say
 * plainly that no comparison was possible rather than presenting the fallback as a verdict.
 *
 * Lives here rather than beside the card because both the catalogue and the drawer need it, and a
 * second export from a component module breaks React Fast Refresh.
 */
export function recommendedOffer(family: ModelFamily): AIModel {
  // `ranking.recommended` is already lifecycle-filtered. The second clause covers a family whose
  // active offer carries no price or measurement and therefore could not be scored: it is still a
  // better headline than a retired provider that happens to be the reference row.
  return (
    family.ranking.recommended ??
    family.offers.find(isRecommendable) ??
    family.referenceOffer
  );
}

/** Families that offer the model through the given provider. */
export function familiesServedBy(families: ModelFamily[], providerId: ProviderId | string): ModelFamily[] {
  return families.filter((family) =>
    family.offers.some((offer) => servingProviderId(offer) === providerId)
  );
}
