import type { AIModel, ModelFamily, OfferDimension, OfferRanking, OfferScore } from '../types/model';
import { documentationScore } from './metricSelectors';
import { isRecommendable, LIFECYCLE_RANK, lifecycleOf } from './modelLifecycle';

/**
 * Ranking a model's provider offers, and choosing which one to suggest.
 *
 * The rule, stated plainly because the UI repeats it:
 *
 *   **An offer is ranked on measured gateway round trip and published price. A dimension it does
 *   not carry is charged at the neutral 0.5, not at the best value.**
 *
 * That last clause is the whole point. The obvious implementation — treat a missing price as `0`
 * and a missing round trip as infinitely fast — makes the *least documented* provider win every
 * time: a discovered listing that publishes nothing would be "cheapest" by virtue of publishing
 * nothing, and a gateway nobody has probed would be "fastest". Charging the neutral value instead
 * means an offer only outranks another on evidence it actually has.
 *
 * What follows from that:
 *
 *   - With no prices and no measurements anywhere, nothing is comparable, and the ranking says so
 *     (`undecided`) rather than inventing an order. The card then falls back to documentation
 *     order and the drawer states that no comparison was possible.
 *   - Before the first telemetry sweep, no offer has a round trip, so `basis` is `['price']` and
 *     the recommendation is the cheapest *published* price. As readings land, the recommendation
 *     can move — and the drawer's basis line changes with it, so the reader can see why.
 *   - A genuinely free provider (price 0) does win on price. That is not a bug: local Ollama
 *     really is free, and the disclosure says the ranking is on price.
 *
 * Round trip is a property of the **gateway**, not of the model — every model on a provider shares
 * one series. Comparing offers within a family is therefore comparing gateways, which is exactly
 * the decision the reader is making, but it is worth being precise about: a faster gateway is not
 * evidence that a model generates faster. Decode speed comes only from a real inference call and
 * is not part of this ranking.
 */

/** Published input + output cost per 1M tokens, or null when neither was published. */
export function pricePerMillion(model: AIModel): number | null {
  const { inputPerMillion, outputPerMillion } = model.pricing;
  const hasInput = typeof inputPerMillion === 'number' && Number.isFinite(inputPerMillion);
  const hasOutput = typeof outputPerMillion === 'number' && Number.isFinite(outputPerMillion);

  // Absent is not zero. A provider that publishes no price has told us nothing, and treating that
  // as free is the failure this whole module is written to avoid.
  if (!hasInput && !hasOutput) return null;
  return (hasInput ? inputPerMillion : 0) + (hasOutput ? outputPerMillion : 0);
}

/** Measured gateway round trip, or null when no probe has completed. */
export function measuredRtt(model: AIModel): number | null {
  const value = model.metrics.latencyMs;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Position within a set of values, 0 = lowest, 1 = highest.
 *
 * A single value, or a set with no spread, maps to 0 — there is nothing to separate them, and
 * saying "the only measured offer is also the fastest" is true without being a claim that it beat
 * anything. `null` entries are excluded by the caller rather than defaulted, so they cannot
 * influence the range.
 */
function normalise(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return (value - min) / (max - min);
}

/** The weight each of the two dimensions carries in the composite. */
const DIMENSION_WEIGHT = 0.5;

/** The neutral value charged for a dimension an offer does not carry. See the module comment. */
const MISSING_DIMENSION_COST = 0.5;

export function rankOffers(offers: AIModel[]): OfferRanking {
  if (offers.length === 0) {
    return {
      scores: [],
      recommended: null,
      cheapest: null,
      fastest: null,
      basis: [],
      pricedCount: 0,
      measuredCount: 0,
      undecided: true
    };
  }

  /**
   * Only offers a reader can actually call are ranked.
   *
   * A retired listing must not become "cheapest" merely because its last published price is still
   * sitting in the row. It also must not stretch the normalisation range for the live offers: a
   * dead provider's 2024 price would make every current offer look expensive. So the ranges are
   * computed from recommendable offers, and lifecycle-ineligible rows get no index and no score.
   */
  const eligible = offers.filter(isRecommendable);
  const prices = offers.map(pricePerMillion);
  const rtts = offers.map(measuredRtt);

  const pricedValues = eligible
    .map(pricePerMillion)
    .filter((value): value is number => value !== null);
  const measuredValues = eligible
    .map(measuredRtt)
    .filter((value): value is number => value !== null);

  const priceMin = pricedValues.length > 0 ? Math.min(...pricedValues) : 0;
  const priceMax = pricedValues.length > 0 ? Math.max(...pricedValues) : 0;
  const rttMin = measuredValues.length > 0 ? Math.min(...measuredValues) : 0;
  const rttMax = measuredValues.length > 0 ? Math.max(...measuredValues) : 0;

  const scores: OfferScore[] = offers.map((model, index) => {
    const price = prices[index];
    const rtt = rtts[index];

    if (!isRecommendable(model)) {
      return {
        model,
        pricePerMillion: price,
        rttMs: rtt,
        priceIndex: null,
        rttIndex: null,
        score: null,
        basis: [],
        isRecommended: false,
        isCheapest: false,
        isFastest: false
      };
    }

    const priceIndex = price === null ? null : normalise(price, priceMin, priceMax);
    const rttIndex = rtt === null ? null : normalise(rtt, rttMin, rttMax);

    const basis: OfferDimension[] = [];
    if (priceIndex !== null) basis.push('price');
    if (rttIndex !== null) basis.push('rtt');

    let score: number | null = null;
    if (priceIndex !== null && rttIndex !== null) {
      score = DIMENSION_WEIGHT * priceIndex + DIMENSION_WEIGHT * rttIndex;
    } else if (priceIndex !== null) {
      // The missing dimension contributes its neutral value times its weight (0.5 × 0.5 = 0.25),
      // not the whole weight. Charging the whole weight would price the absent reading at 1.0 —
      // the worst value in the pool — which is the opposite of the documented rule.
      score = DIMENSION_WEIGHT * MISSING_DIMENSION_COST + DIMENSION_WEIGHT * priceIndex;
    } else if (rttIndex !== null) {
      score = DIMENSION_WEIGHT * MISSING_DIMENSION_COST + DIMENSION_WEIGHT * rttIndex;
    }

    return {
      model,
      pricePerMillion: price,
      rttMs: rtt,
      priceIndex,
      rttIndex,
      score,
      basis,
      isRecommended: false,
      isCheapest: false,
      isFastest: false
    };
  });

  const rankable = scores.filter((entry) => entry.score !== null);

  let recommended: AIModel | null = null;
  if (rankable.length > 0) {
    const best = [...rankable].sort((a, b) => {
      // Lower composite wins.
      const delta = (a.score as number) - (b.score as number);
      if (delta !== 0) return delta;
      // Then the offer that was ranked on more evidence — a tie on one dimension is weaker than a
      // tie on two.
      if (a.basis.length !== b.basis.length) return b.basis.length - a.basis.length;
      // Then cheaper, then faster, then id, so the outcome is deterministic rather than
      // dependent on catalogue order.
      if (a.pricePerMillion !== null && b.pricePerMillion !== null && a.pricePerMillion !== b.pricePerMillion) {
        return a.pricePerMillion - b.pricePerMillion;
      }
      if (a.rttMs !== null && b.rttMs !== null && a.rttMs !== b.rttMs) return a.rttMs - b.rttMs;
      return a.model.id.localeCompare(b.model.id);
    })[0];
    recommended = best.model;
    best.isRecommended = true;
  }

  /**
   * Cheapest and fastest badges.
   *
   * Only awarded when at least two eligible offers carry the dimension, so the badge means "beat
   * something" rather than "is the only one that said". With a single priced offer, calling it
   * cheapest is a statement about the catalogue's coverage dressed up as a comparison.
   */
  let cheapest: AIModel | null = null;
  if (pricedValues.length >= 2) {
    const winner = scores
      .filter((entry) => entry.pricePerMillion !== null && isRecommendable(entry.model))
      .sort((a, b) => (a.pricePerMillion as number) - (b.pricePerMillion as number))[0];
    winner.isCheapest = true;
    cheapest = winner.model;
  }

  let fastest: AIModel | null = null;
  if (measuredValues.length >= 2) {
    const winner = scores
      .filter((entry) => entry.rttMs !== null && isRecommendable(entry.model))
      .sort((a, b) => (a.rttMs as number) - (b.rttMs as number))[0];
    winner.isFastest = true;
    fastest = winner.model;
  }

  const basis: OfferDimension[] = [];
  if (pricedValues.length > 0) basis.push('price');
  if (measuredValues.length > 0) basis.push('rtt');

  // Order for display: rankable offers best-first, then the rest by lifecycle (active/unmeasured,
  // then unverified, deprecated, retired) so a dead listing never sits above a live one. Within a
  // lifecycle band, documentation order keeps the list stable across renders.
  const ordered = [
    ...scores.filter((entry) => entry.score !== null).sort((a, b) => {
      const delta = (a.score as number) - (b.score as number);
      return delta !== 0 ? delta : a.model.id.localeCompare(b.model.id);
    }),
    ...scores
      .filter((entry) => entry.score === null)
      .sort((a, b) => {
        const lifecycleDelta = LIFECYCLE_RANK[lifecycleOf(a.model)] - LIFECYCLE_RANK[lifecycleOf(b.model)];
        if (lifecycleDelta !== 0) return lifecycleDelta;
        const delta = documentationScore(b.model) - documentationScore(a.model);
        return delta !== 0 ? delta : a.model.id.localeCompare(b.model.id);
      })
  ];

  return {
    scores: ordered,
    recommended,
    cheapest,
    fastest,
    basis,
    pricedCount: pricedValues.length,
    measuredCount: measuredValues.length,
    undecided: recommended === null
  };
}

/** The noun form for a count: `1 provider` / `2 providers`. */
function noun(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

/**
 * Verb agreement for a count.
 *
 * `noun()` fixes the noun but not the verb, and "1 gateway have been measured" is exactly the kind
 * of thing that reads as machine-generated output. Every count in the sentences below goes through
 * this.
 */
function verb(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm;
}

/**
 * Why the recommended provider was picked, in one sentence.
 *
 * The recommendation is a derived opinion, so it ships with its evidence. Two things this gets
 * right that a naive version does not:
 *
 *   - **A one-provider model is not a recommendation.** Most of the catalogue is reachable through
 *     a single provider, and "best balance of 1 published price and 1 measured gateway" dresses up
 *     an absence of choice as a comparison. It says there is nothing to compare instead.
 *   - **The counts are the point.** "Cheapest of 4" and "cheapest of the one provider that
 *     published a price" read very differently, and only one is worth acting on.
 *
 * Shared by the card and the drawer so the two cannot describe the same ranking differently.
 */
export function recommendationBasis(family: ModelFamily): string {
  const { ranking } = family;
  const current = family.offers.filter(isRecommendable);
  const total = current.length;

  if (total === 0) {
    return (
      'No current, verified provider is available to recommend: every listing is retired, ' +
      'deprecated, or unverified.'
    );
  }

  if (ranking.undecided) {
    return (
      'No current provider here publishes a price or has a measured gateway, so none could be ' +
      'ranked. The listing shown is the best documented, not a recommendation.'
    );
  }

  if (total === 1) {
    return 'Only one current provider in the catalogue offers this model, so there is nothing to compare.';
  }

  // "N of M providers" — the noun agrees with M, the verb with N, which is why they are separate.
  const priced = `${ranking.pricedCount} of ${total} ${noun(total, 'provider')}`;
  const measured = `${ranking.measuredCount} of ${total} ${noun(total, 'gateway')}`;

  const hasPrice = ranking.basis.includes('price');
  const hasRtt = ranking.basis.includes('rtt');

  if (hasPrice && hasRtt) {
    return (
      `Ranked on measured gateway round trip and published price — ` +
      `${priced} ${verb(ranking.pricedCount, 'publishes', 'publish')} a price, and ` +
      `${measured} ${verb(ranking.measuredCount, 'has', 'have')} been measured.`
    );
  }
  if (hasPrice) {
    return (
      `Ranked on published price alone — no gateway here has been measured yet. ` +
      `${priced} ${verb(ranking.pricedCount, 'publishes', 'publish')} a price.`
    );
  }
  return (
    `Ranked on measured gateway round trip alone — no provider here publishes a price. ` +
    `${measured} ${verb(ranking.measuredCount, 'has', 'have')} been measured.`
  );
}

/**
 * Whether the ranking is a genuine choice, or just the only listing there is.
 *
 * Drives the wording everywhere: a single-provider model gets "Sole provider" rather than
 * "Recommended", and no "Best" badge, because a badge that every card can win states nothing.
 */
export function hasProviderChoice(family: ModelFamily): boolean {
  return family.offers.filter(isRecommendable).length > 1 && !family.ranking.undecided;
}

/**
 * A one-line version of `recommendationBasis`, for the card.
 *
 * The full sentence wraps to two lines on most multi-provider cards, which made exactly the cards
 * that have something to say taller than the sole-provider cards beside them. This says the same
 * thing in a phrase.
 *
 * It reads the same `OfferRanking` fields as the long form, so the two can differ in how much
 * they say but never in what they claim — the card cannot credit the ranking to a dimension the
 * drawer does not list. The full sentence travels with the card as its tooltip, and is the
 * drawer's own headline.
 */
export function recommendationBasisShort(family: ModelFamily): string {
  const { ranking } = family;
  const total = family.offers.filter(isRecommendable).length;

  if (total === 0) return 'No current provider';
  if (ranking.undecided) return 'Nothing comparable to rank on';
  if (total === 1) return 'Sole current provider';

  const hasPrice = ranking.basis.includes('price');
  const hasRtt = ranking.basis.includes('rtt');

  if (hasPrice && hasRtt) {
    return `Best of ${total} on price + measured RTT`;
  }
  if (hasPrice) {
    return `Cheapest of ${ranking.pricedCount} publishing a price`;
  }
  return `Fastest of ${ranking.measuredCount} measured`;
}
