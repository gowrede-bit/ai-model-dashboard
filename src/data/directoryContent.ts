import type { AIModel, Provider } from '../types/model';
import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { lifecycleOf } from '../services/modelLifecycle';
import { servingProviderId } from '../services/apiProber';
import { catalogueFreshness } from '../services/catalogueFreshness';
import { modelPagePath } from '../services/pageSlugs';
import { PROVIDER_PAGES, providerPagePath } from './directoryPages';

/**
 * The deprecation radar, the free-tier index, and the provider alternatives.
 *
 * ## Why this is one module
 *
 * These three pages answer the three questions a reader arrives with when a provider changes
 * something:
 *
 *   - "What is being taken away, and when?"  → the radar.
 *   - "What can I still use for free?"       → the free-tier index.
 *   - "What else serves this model?"         → the alternatives.
 *
 * All three are derived from the same two tables — the catalogue and the provider table — so
 * they cannot disagree with each other. A model that the radar calls deprecated is the same
 * object the drawer calls deprecated, because it is the same row.
 *
 * ## The rule every page here obeys
 *
 * Nothing on these pages is a *recommendation*. A radar entry says "this is going away on this
 * date and the publisher names this instead" — two facts. A free-tier row says "these are the
 * terms the provider publishes" — one fact. Neither says "this is the best choice", because
 * the catalogue holds no benchmark that would justify it.
 */

/** One row of the deprecation radar. */
export interface DeprecationEntry {
  model: AIModel;
  /** The state the publisher's own pages put the model in. */
  state: 'deprecated' | 'retired';
  /**
   * True when the publisher never offered the model.
   *
   * A different fact from a deprecation, and the radar keeps them apart: a deprecation says
   * "we served this and we are stopping", while this says "we never served it". There is no
   * announcement and no migration in the second case — only a catalogue row that was wrong
   * about what the provider offers.
   */
  neverOffered: boolean;
  /**
   * The date the change happens, ISO.
   *
   * For a deprecated model this is the announced removal date; for a retired one it is the
   * date the publisher stopped serving it. A row with no date is one the publisher has
   * announced without a schedule — which is a real state, and it is shown as "no date
   * published" rather than being dropped or given an invented one.
   */
  date: string | null;
  /** Whether the date is in the future. `null` when there is no date. */
  upcoming: boolean | null;
  /** What the reader should migrate to, when the catalogue knows. */
  successor: AIModel | null;
  /** The successor's name when the replacement is not a row in this catalogue. */
  successorLabel: string | null;
  /** The publisher's own words, which is the part a reader can check. */
  note: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Every deprecated and retired row, newest event first.
 *
 * The ordering is by the event date, so the rows a reader has to act on come first — and a row
 * with no published date sorts last, because there is no date to act on.
 */
export function deprecationRadar(models: AIModel[] = MODELS_DATA): DeprecationEntry[] {
  const entries: DeprecationEntry[] = [];

  for (const model of models) {
    const state = lifecycleOf(model);
    if (state !== 'deprecated' && state !== 'retired') continue;

    // A deprecated model's meaningful date is the removal date it will stop answering on;
    // a retired model's is the date it stopped. A deprecated row that has already passed its
    // removal date is, in effect, retired — the publisher said it would go and it went.
    const date = state === 'deprecated' ? (model.retiresAt ?? model.retiredAt) : model.retiredAt;

    // "Upcoming" is compared against the **start of today**, not against the current
    // instant.
    //
    // Comparing against `Date.now()` made the answer depend on the time of day: a model
    // whose removal date was today read as upcoming at 09:00 and as already gone at 23:00,
    // because midnight had passed but the date had not. A reader should get the same answer
    // whatever hour they read it, and "the date is today or later" is what the word means.
    const startOfToday = Date.parse(new Date().toISOString().slice(0, 10));
    const days = date ? Math.round((Date.parse(date) - startOfToday) / DAY_MS) : null;

    entries.push({
      model,
      state,
      neverOffered: model.neverOffered === true,
      date: date ?? null,
      upcoming: days === null ? null : days >= 0,
      successor: model.successorId ? (models.find((m) => m.id === model.successorId) ?? null) : null,
      successorLabel: model.successorLabel ?? null,
      note: model.statusMessage ?? null
    });
  }

  return entries.sort((a, b) => {
    // Rows with a date come before rows without one.
    if (a.date === null && b.date === null) return a.model.id.localeCompare(b.model.id);
    if (a.date === null) return 1;
    if (b.date === null) return -1;
    return a.date.localeCompare(b.date) || a.model.id.localeCompare(b.model.id);
  });
}

/** The rows a reader has to act on soon — removed within the next 90 days. */
export const UPCOMING_WINDOW_DAYS = 90;

/** Only the rows whose removal is inside the window, soonest first. */
export function upcomingDeprecations(
  models: AIModel[] = MODELS_DATA,
  now: Date = new Date()
): DeprecationEntry[] {
  // Both bounds are day-granular: the window is today through 90 days from today. Without the
  // lower bound, rows whose removal date has already passed (retired models and deprecated
  // rows the catalogue has not caught up with) were listed as "upcoming".
  const startOfToday = Date.parse(now.toISOString().slice(0, 10));
  const horizon = startOfToday + UPCOMING_WINDOW_DAYS * DAY_MS;
  return deprecationRadar(models).filter((entry) => {
    if (entry.date === null) return false;
    const at = Date.parse(entry.date);
    return at >= startOfToday && at <= horizon;
  });
}

/** One row of the free-tier index. */
export interface FreeTierEntry {
  provider: Provider;
  /**
   * The terms the provider publishes, in its own words.
   *
   * `freeTierSummary` is the sentence the provider table carries, and it was rewritten on
   * 2026-10-21 against each provider's own pages. Where the provider publishes no figure the
   * summary says so, which is why this is a sentence and not a number: a rate limit nobody
   * published is not a rate limit anybody can rely on.
   */
  summary: string;
  /**
   * What the provider's pages say about free access.
   *
   * Three states, and the middle one is the one that is easy to get wrong: `unknown` means
   * nobody read a free-tier page, which is **not** a claim that there is no free tier. A
   * page that collapses the two would tell a reader that DeepInfra has no free tier when the
   * truth is that this site has never checked.
   */
  status: 'published' | 'none' | 'unknown';
  /** Whether the provider's own pages say a payment method is needed. */
  creditCardRequired: boolean | null;
  /**
   * Whether this provider has a profile page to link to.
   *
   * A provider page is built only for providers with at least one catalogue row, so 32 of the
   * 49 providers have none. Linking anyway produced 32 dead links on this page — every one a
   * 404 for a reader who followed it. The name is rendered as plain text instead.
   */
  hasProviderPage: boolean;
  /** The date the provider's pages were read. */
  sourcesReadAt: string | null;
  /** The catalogue rows this provider serves, current ones first. */
  models: AIModel[];
  /** How many of those rows a reader can call today. */
  currentCount: number;
  /** True when the provider publishes a free tier. */
  hasFreeTier: boolean;
}

/**
 * Every provider, with its published free-tier terms.
 *
 * The list is not filtered to the providers that *have* a free tier. A reader asking "what is
 * free" needs to see the ones that are not free too — otherwise the absence of a row reads as
 * an absence of a provider, and the answer to "is this one free?" is never on the page.
 *
 * The `hasFreeTier` flag says which is which, and the free-tier section is what a reader
 * scanning for free access reads first.
 */
/** The providers that have a profile page, by id. */
const PROVIDER_PAGE_IDS: ReadonlySet<string> = new Set(
  PROVIDER_PAGES.map((page) => page.provider.id)
);

export function freeTierIndex(models: AIModel[] = MODELS_DATA): FreeTierEntry[] {
  const entries: FreeTierEntry[] = PROVIDERS.map((provider) => {
    const providerModels = models.filter((model) => model.providerId === provider.id);
    const current = providerModels.filter(
      (model) => lifecycleOf(model) === 'active' || lifecycleOf(model) === 'preview'
    );

    // The status is a field on the provider rather than a keyword scan of its prose: the
    // summary is written for a reader, and its wording is not a data format. A provider with
    // no recorded status is `unknown` — nobody checked, which is not the same as "none".
    const status = provider.freeTierStatus ?? 'unknown';

    return {
      provider,
      summary: provider.freeTierSummary,
      status,
      hasProviderPage: PROVIDER_PAGE_IDS.has(provider.id),
      creditCardRequired: provider.creditCardRequired ?? null,
      sourcesReadAt: provider.sourcesReadAt ?? null,
      models: providerModels,
      currentCount: current.length,
      hasFreeTier: status === 'published'
    };
  });

  // Providers that publish a free tier first, then by name. The unknown ones sit with the
  // ones that publish no free tier, because neither answers the question — but their rows
  // say which of the two it is.
  return entries.sort((a, b) => {
    if (a.hasFreeTier !== b.hasFreeTier) return a.hasFreeTier ? -1 : 1;
    return a.provider.name.localeCompare(b.provider.name);
  });
}

/** One row of the rate-limit index. */
export interface RateLimitEntry {
  provider: Provider;
  /** Models whose provider publishes at least one of RPM / RPD / TPM. */
  published: AIModel[];
  /** Models the catalogue carries for this provider with no published figure. */
  unpublished: AIModel[];
  /** The provider's own rate-limit documentation, when it has one on record. */
  docUrl: string | null;
  hasProviderPage: boolean;
}

/**
 * Every provider, with the rate limits it actually publishes.
 *
 * Rate limits are the most-asked question after price — "how many requests do I get"
 * decides whether a model is usable for an agent, and the answer is spread across 49
 * different documentation sites. This index is the same trick as the price table: one
 * page, every provider, each figure carrying the page it was read from.
 *
 * "Not published" is a claim here, not an absence. A provider that publishes no figure
 * is listed with a count of zero rather than dropped, because the reader's question is
 * "what does THIS provider give me", and silence is an answer to it.
 */
export function rateLimitIndex(models: AIModel[] = MODELS_DATA): RateLimitEntry[] {
  const entries: RateLimitEntry[] = PROVIDERS.map((provider) => {
    const mine = models.filter((model) => model.providerId === provider.id);
    const published: AIModel[] = [];
    const unpublished: AIModel[] = [];
    for (const model of mine) {
      const r = model.rateLimits || {};
      const has = [r.rpm, r.rpd, r.tpm, r.concurrent].some((v) => typeof v === 'number');
      (has ? published : unpublished).push(model);
    }
    return {
      provider,
      published,
      unpublished,
      docUrl: provider.rateLimitsUrl ?? null,
      hasProviderPage: PROVIDER_PAGE_IDS.has(provider.id)
    };
  });

  // Providers that publish figures first, then by how much they publish, then by name.
  // A reader scanning for "who will actually let me run this" should not open with a
  // page of zeros.
  return entries
    .filter((entry) => entry.published.length + entry.unpublished.length > 0)
    .sort((a, b) => {
      if (a.published.length !== b.published.length) {
        return b.published.length - a.published.length;
      }
      return a.provider.name.localeCompare(b.provider.name);
    });
}

/** One row of the consumer-subscription index. */
export interface SubscriptionEntry {
  provider: Provider;
  /**
   * What the provider publishes about consumer plans.
   *
   * Three states again, and `unknown` is load-bearing: 47 of the 49 providers have
   * never had their consumer pricing page read, and a page that rendered those as
   * "no subscription" would be asserting something nobody checked. The counts in the
   * page header exist so a reader can see how much of the table is actually known.
   */
  status: 'published' | 'none' | 'unknown';
  /** The tiers the provider names, in its own words. Never a price — see `Provider`. */
  summary: string;
  /** The page the tiers were read from. Not the API price table. */
  url: string | null;
  /** The date that page was read. */
  sourcesReadAt: string | null;
  /** Whether this provider has a profile page to link to. */
  hasProviderPage: boolean;
  /** Days since the plan page was read, or null when it was never read. */
  ageDays: number | null;
  /**
   * True when the reading is older than `SUBSCRIPTION_STALE_DAYS`.
   *
   * A plan page read a year ago is a claim about a year ago. Plans get renamed, tiers get
   * merged and prices change shape, so an old row is demoted to "re-check due" rather than
   * presented as current — but the old summary is kept, because "this is what it said when
   * we last looked" is still a true statement and deleting it loses the only evidence.
   */
  stale: boolean;
}

/**
 * How old a reading may be before it stops being presented as current.
 *
 * Ninety days is a judgement, not a measurement: the three-month mark is roughly when a
 * consumer plan page has usually had a promotion, a rename or a tier shuffle. It is a
 * constant so the number is visible and arguable rather than buried in a comparison.
 */
export const SUBSCRIPTION_STALE_DAYS = 90;

/** Whole days between an ISO date and today, or null when there is no date. */
function daysSince(iso: string | null): number | null {
  if (!iso) return null;
  const then = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(then)) return null;
  return Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
}

/**
 * Every provider, with what it publishes about consumer subscriptions.
 *
 * This exists because the site could answer "what does a token cost" and could not
 * answer the question a reader actually arrives with: "I already pay for one of
 * these — is there a plan, and where is it stated?" The gap was named directly in
 * community feedback ("analytics sites only show API pricing, not subscription
 * value"), and the honest way to close it is to record what each provider publishes,
 * not to compute a "value" nobody can verify.
 */
export function subscriptionIndex(): SubscriptionEntry[] {
  const entries: SubscriptionEntry[] = PROVIDERS.map((provider) => {
    const sourcesReadAt = provider.subscriptionReadAt ?? null;
    const ageDays = daysSince(sourcesReadAt);
    return {
      provider,
      status: provider.subscriptionStatus ?? 'unknown',
      summary: provider.subscriptionSummary ?? '',
      url: provider.subscriptionUrl ?? null,
      sourcesReadAt,
      hasProviderPage: PROVIDER_PAGE_IDS.has(provider.id),
      ageDays,
      stale: ageDays !== null && ageDays > SUBSCRIPTION_STALE_DAYS
    };
  });

  // Published first, then unknown, then none: a reader looking for "who has a plan"
  // should not have to scroll past 40 rows that were never checked.
  const rank = (status: SubscriptionEntry['status']) =>
    status === 'published' ? 0 : status === 'unknown' ? 1 : 2;
  return entries.sort((a, b) => {
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);
    return a.provider.name.localeCompare(b.provider.name);
  });
}

/** One alternative provider for a given provider. */
export interface ProviderAlternative {
  provider: Provider;
  /** The catalogue rows that make this provider a real alternative. */
  models: AIModel[];
  /**
   * Why this is offered as an alternative, in words.
   *
   * The reason is a **published dimension** — a price, a context window, a free tier, or the
   * same model served from a different gateway. It is never a quality claim, because the
   * catalogue holds no benchmark that would support one.
   */
  reason: string;
}

/**
 * The providers that could serve a reader who came for this one.
 *
 * A provider is an alternative when it serves a model in the same category, or the same model
 * from a different gateway. The reason names the published dimension that differs — cheaper
 * input price, a larger context window, a free tier, or the same weights on another gateway.
 *
 * **The identity is the serving gateway, not the publisher.** A model published by Mistral and
 * listed on OpenRouter's registry is served by OpenRouter — calling it a Mistral alternative
 * would send the reader looking for a Mistral key for a listing Mistral does not serve, and
 * would price it with OpenRouter's rate. The filter rail's chips have always counted by the
 * serving gateway; this brings the directory pages onto the same footing.
 */
export function providerAlternatives(
  providerId: string,
  models: AIModel[] = MODELS_DATA
): ProviderAlternative[] {
  const source = models.filter(
    (model) =>
      servingProviderId(model) === providerId &&
      (lifecycleOf(model) === 'active' || lifecycleOf(model) === 'preview')
  );
  if (source.length === 0) return [];

  const sourceCategories = new Set(source.map((model) => model.category));
  const sourceModelKeys = new Set(source.map((model) => model.id));

  const candidates = new Map<string, AIModel[]>();
  for (const model of models) {
    const serving = servingProviderId(model);
    if (serving === providerId) continue;
    if (lifecycleOf(model) !== 'active' && lifecycleOf(model) !== 'preview') continue;
    if (!sourceCategories.has(model.category)) continue;

    const list = candidates.get(serving) ?? [];
    list.push(model);
    candidates.set(serving, list);
  }

  const alternatives: ProviderAlternative[] = [];

  for (const [candidateId, candidateModels] of candidates) {
    const provider = PROVIDERS.find((p) => p.id === candidateId);
    if (!provider) continue;

    const sourcePrice = cheapestInput(source);
    const candidatePrice = cheapestInput(candidateModels);

    // The same model served from a different gateway is the strongest reason there is, and it
    // is a fact about the catalogue rather than a comparison of quality.
    const sameModel = candidateModels.find((model) => sourceModelKeys.has(model.id));
    if (sameModel) {
      alternatives.push({
        provider,
        models: candidateModels,
        reason: `Serves the same model from a different gateway — ${sameModel.shortName} on ${provider.name}.`
      });
      continue;
    }

    const reasons: string[] = [];
    if (sourcePrice !== null && candidatePrice !== null && candidatePrice < sourcePrice) {
      reasons.push(
        `Lower published input price — ${formatUsd(candidatePrice)} against ${formatUsd(sourcePrice)} per 1M tokens.`
      );
    }
    const sourceContext = widestContext(source);
    const candidateContext = widestContext(candidateModels);
    if (sourceContext !== null && candidateContext !== null && candidateContext > sourceContext) {
      reasons.push(
        `Larger published context window — ${candidateContext.toLocaleString('en-US')} against ${sourceContext.toLocaleString('en-US')} tokens.`
      );
    }
    if (candidateModels.some((model) => model.freeTierType === '100% Free')) {
      reasons.push('Publishes a free tier with no token charge.');
    } else if (candidateModels.some((model) => model.pricing.freeTier)) {
      reasons.push('Publishes a free tier or signup credit.');
    }

    if (reasons.length === 0) {
      // The fallback still has to carry a published figure. "Covers the same work" is true of
      // every provider on the page and tells the reader nothing to act on; the rate and the
      // window are the two things they can compare.
      const figures: string[] = [];
      if (candidatePrice !== null) {
        figures.push(`published input rate ${formatUsd(candidatePrice)} per 1M tokens`);
      }
      if (candidateContext !== null) {
        figures.push(`${candidateContext.toLocaleString('en-US')}-token context window`);
      }
      reasons.push(
        figures.length > 0
          ? `Serves the same work from a different provider — ${figures.join(', ')}.`
          : 'Serves the same work from a different provider.'
      );
    }

    alternatives.push({ provider, models: candidateModels, reason: reasons.join(' ') });
  }

  // Strongest reason first: the same model, then a free tier, then price, then context.
  return alternatives.sort((a, b) => {
    const aSame = a.reason.startsWith('Serves the same model') ? 0 : 1;
    const bSame = b.reason.startsWith('Serves the same model') ? 0 : 1;
    if (aSame !== bSame) return aSame - bSame;
    const aFree = /free tier/i.test(a.reason) ? 0 : 1;
    const bFree = /free tier/i.test(b.reason) ? 0 : 1;
    if (aFree !== bFree) return aFree - bFree;
    return a.provider.name.localeCompare(b.provider.name);
  });
}

function cheapestInput(models: AIModel[]): number | null {
  const values = models
    .map((model) => model.pricing.inputPerMillion)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  return values.length > 0 ? Math.min(...values) : null;
}

function widestContext(models: AIModel[]): number | null {
  const values = models
    .map((model) => model.contextWindow)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  return values.length > 0 ? Math.max(...values) : null;
}

function formatUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** The freshness count, for the pages that state it. */
export function catalogueFreshnessSummary(models: AIModel[] = MODELS_DATA): {
  counts: ReturnType<typeof catalogueFreshness>;
  models: AIModel[];
} {
  return { counts: catalogueFreshness(models), models };
}

export { modelPagePath, providerPagePath };
