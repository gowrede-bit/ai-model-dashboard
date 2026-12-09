import type { ModelFamily } from '../types/model';
import { servingProviderId, servingProviderName } from './apiProber';
import { familyLifecycle, isHealthIssue } from './modelLifecycle';
import { KNOWN_FREE_TIERS } from './metricSelectors';

/**
 * The catalogue's filter rules, in one place.
 *
 * ## Why this module exists
 *
 * The grid filtered its rows with a predicate written inline in `ModelCatalog`, and the finder
 * needed the same predicate to answer "how many models match?" before the reader had applied
 * anything. Two copies of one rule is how the site's oldest bug happened: the rail counted a
 * model one way and the grid filtered it another, so a chip said 153 and the click showed 151.
 *
 * So the predicate lives here, once, and **both** surfaces call it. The number the finder prints
 * is the number the grid will show, because it is the same function over the same rows — not
 * because the two were kept in step by hand.
 *
 * ## The rules, and why each one is the way it is
 *
 * - **Retired rows are hidden by default.** They are history, not candidates. The reader can
 *   bring them back with "Show retired".
 * - **A provider filter means "reachable through this provider"**, so a model on two gateways is
 *   in both counts. That is why the provider numbers do not sum to the catalogue total, and the
 *   rail says so.
 * - **A free-tier filter means "free on at least one gateway"**, and the model is counted once.
 *   Adding the per-tier counts together would count a model twice when it is free on two
 *   gateways, and would include the rows whose tier is *not published*.
 * - **The three status rows partition the visible catalogue.** "Operational" means an *observed*
 *   operational status with no known fault; "issues" means a health fault; "unknown" is
 *   everything else — including a row nobody has probed yet. A registry row arrives assuming it
 *   is operational, and that assumption is not evidence.
 */

/**
 * Whether a model should be surfaced as having problems.
 *
 * Only a health fault counts. `deprecated` is a publisher lifecycle fact, not an outage; treating
 * it as one is what put retired models under "Outages / degraded" and made the page's operational
 * percentage fall for a reason the reader could not see.
 *
 * True when **any** provider offering it has a health fault. Using the recommended provider alone
 * would hide a model whose best option is healthy but whose alternatives are down — and the
 * alternatives are exactly what the family view just made visible, so filtering them out of the
 * "outages" list would be a step backwards.
 */
export function familyHasIssues(family: ModelFamily): boolean {
  return family.offers.some((offer) => isHealthIssue(offer.status));
}

/** Whether a model has an *observed* status: a completed probe or a status-feed report. */
export function familyStatusObserved(family: ModelFamily): boolean {
  return family.offers.some((offer) => offer.metrics.probed || offer.metrics.statusFromFeed);
}

/**
 * Whether a model is **observed operational**: a real probe or feed reported the headline
 * provider operational, no offer has a health fault, and the publisher has not retired it.
 *
 * A registry-merged row arrives with an assumed `status: 'operational'` and
 * `metrics.probed: false` (see `toDiscoveredModel`). That assumption is not evidence, so it must
 * not be counted as operational — otherwise the rail claimed 653 operational models while the
 * status header said only 21 had ever been observed. Those rows are `unknown` below.
 *
 * ## Why an `unverified` row can still be operational
 *
 * The lifecycle answers "is this a current choice", and only the **publisher** can retire a
 * model. `unverified` says the row's *facts* have not been checked against the publisher's own
 * model list — which is true of every row the catalogue reads from a gateway rather than from
 * the publisher. It is not a statement about the status, and it must not veto one.
 *
 * It used to: the rail counted a model as operational only when its lifecycle was `active` or
 * `preview`, so a row whose card read **"Operational · reported by the official status feed"**
 * sat in **Status unknown** — the rail disagreeing with the card in the same screenshot. The
 * publisher's verdict (retired, deprecated) still wins; nothing else does.
 */
export function familyIsOperational(family: ModelFamily): boolean {
  const lifecycle = familyLifecycle(family);
  if (lifecycle === 'retired' || lifecycle === 'deprecated') return false;
  if (!familyStatusObserved(family)) return false;
  if (familyHasIssues(family)) return false;
  return family.status === 'operational';
}

/** The filter inputs, as the rail and the finder both hold them. */
export interface CatalogCriteria {
  /** The reader's search text. */
  searchQuery: string;
  /** A provider id, or `all`. */
  selectedProvider: string;
  /** A free tier, `all_free`, or `all`. */
  selectedFreeTier: string;
  /** A capability, or `all`. */
  selectedCategory: string;
  /** `operational`, `issues`, `unknown`, or `all`. */
  selectedStatus: string;
  /** Whether retired rows are in scope. */
  showRetired: boolean;
}

/** The criteria the catalogue starts with: everything, nothing narrowed. */
export const DEFAULT_CRITERIA: CatalogCriteria = {
  searchQuery: '',
  selectedProvider: 'all',
  selectedFreeTier: 'all',
  selectedCategory: 'all',
  selectedStatus: 'all',
  showRetired: false
};

/**
 * Whether one model is in scope under these criteria.
 *
 * The whole rule set, in the order the rail lists them.
 */
export function matchesCatalogCriteria(family: ModelFamily, criteria: CatalogCriteria): boolean {
  const {
    searchQuery,
    selectedProvider,
    selectedFreeTier,
    selectedCategory,
    selectedStatus,
    showRetired
  } = criteria;

  // Retired rows are history. They remain reachable through "Show retired" and through a
  // direct model page, but they do not sit in the default catalogue pretending to be choices.
  if (!showRetired && family.lifecycle === 'retired') return false;

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    const matchesName =
      family.name.toLowerCase().includes(q) || family.shortName.toLowerCase().includes(q);
    // Searching a provider finds the models it offers — which is the useful behaviour now
    // that providers live inside the card rather than beside it.
    const matchesProvider = family.offers.some(
      (offer) =>
        offer.providerName.toLowerCase().includes(q) ||
        servingProviderName(offer).toLowerCase().includes(q)
    );
    const matchesTags = family.offers.some((offer) =>
      offer.tags.some((tag) => tag.toLowerCase().includes(q))
    );
    const matchesDesc = family.description.toLowerCase().includes(q);
    if (!matchesName && !matchesProvider && !matchesTags && !matchesDesc) {
      return false;
    }
  }

  // Provider filter: the model is reachable through this provider.
  if (
    selectedProvider !== 'all' &&
    !family.offers.some((offer) => servingProviderId(offer) === selectedProvider)
  ) {
    return false;
  }

  // Free-tier filter: any provider offers this tier.
  if (selectedFreeTier !== 'all') {
    const tiers = family.offers.map((offer) => offer.freeTierType);
    if (selectedFreeTier === 'all_free') {
      if (!tiers.some((tier) => KNOWN_FREE_TIERS.includes(tier))) return false;
    } else if (!tiers.includes(selectedFreeTier as (typeof tiers)[number])) {
      return false;
    }
  }

  if (selectedCategory !== 'all' && family.category !== selectedCategory) return false;

  if (selectedStatus === 'operational' && !familyIsOperational(family)) return false;
  if (selectedStatus === 'issues' && !familyHasIssues(family)) return false;
  // The complement of the two above: no observed operational evidence and no known fault.
  // `familyIsOperational` already excludes faults, so the pair is exhaustive.
  if (
    selectedStatus === 'unknown' &&
    (familyIsOperational(family) || familyHasIssues(family))
  ) {
    return false;
  }

  return true;
}

/**
 * How many models are in scope under these criteria.
 *
 * This is the number the grid's toolbar prints, the number the rail's chips print, and the
 * number the finder prints before the reader applies anything. One function, so they cannot
 * disagree.
 */
export function countMatchingCatalog(
  families: ModelFamily[],
  criteria: CatalogCriteria
): number {
  let count = 0;
  for (const family of families) {
    if (matchesCatalogCriteria(family, criteria)) count += 1;
  }
  return count;
}
