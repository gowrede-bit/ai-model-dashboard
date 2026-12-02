import type { AIModel, FreeTierType, Provider } from '../types/model';
import { MODELS_DATA } from './modelsData';
import { PROVIDERS } from './providersData';
import { isRecommendable } from '../services/modelLifecycle';

/**
 * The crawlable directory pages: provider profiles and ranked "best" lists.
 *
 * These are deliberately data-first. Both renderers — the React page and the prerender
 * script — read the same provider rows, the same lifecycle filter and the same sort order
 * from here, so a static page cannot rank a retired model that the app would hide, or
 * describe a provider with a model list the app no longer has.
 *
 * The lists are *not* quality rankings. There is no recorded benchmark score in the curated
 * catalogue yet, so calling a model "best" by an invented composite would be exactly the
 * kind of unsourced number this product exists to avoid. Each topic therefore names one
 * published dimension and one explicit formula: cheapest, largest context, free tier. The
 * page shows that formula beside the table.
 */

export const PROVIDER_PATH_PREFIX = '/providers/';
export const BEST_PATH_PREFIX = '/best/';

/** A URL-safe provider slug. Provider ids are stable; the slug only removes underscores. */
export function providerPageSlug(providerId: string): string {
  return providerId.replace(/_/g, '-');
}

/** The canonical provider profile path. No trailing slash. */
export function providerPagePath(providerId: string): string {
  return `${PROVIDER_PATH_PREFIX}${providerPageSlug(providerId)}`;
}

export interface ProviderPageData {
  provider: Provider;
  slug: string;
  path: string;
  /** Every curated listing from this provider, including retired and unverified rows. */
  models: AIModel[];
  /** Active or preview rows, in name order. These are the current choices. */
  currentModels: AIModel[];
  /** Deprecated, retired or unverified rows, kept for the history and migration links. */
  historicalModels: AIModel[];
  /** The newest check date on any of this provider's rows, or the provider source date. */
  lastVerified: string | null;
}

function newestDate(dates: Array<string | undefined>): string | null {
  const valid = dates
    .filter((date): date is string => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))
    .sort();
  return valid.at(-1) ?? null;
}

function byName(a: AIModel, b: AIModel): number {
  return a.name.localeCompare(b.name);
}

/** Provider pages exist only when the curated catalogue has at least one row for the provider. */
export const PROVIDER_PAGES: ProviderPageData[] = PROVIDERS.flatMap((provider) => {
  const models = MODELS_DATA.filter((model) => model.providerId === provider.id).sort(byName);
  if (models.length === 0) return [];

  const currentModels = models.filter(isRecommendable);
  const historicalModels = models.filter((model) => !isRecommendable(model));
  const lastVerified = newestDate([
    ...models.map((model) => model.lastVerified),
    provider.sourcesReadAt
  ]);

  return [
    {
      provider,
      slug: providerPageSlug(provider.id),
      path: providerPagePath(provider.id),
      models,
      currentModels,
      historicalModels,
      lastVerified
    }
  ];
});

const PROVIDER_PAGE_BY_SLUG: ReadonlyMap<string, ProviderPageData> = new Map(
  PROVIDER_PAGES.map((page) => [page.slug, page])
);

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/** Resolve `/providers/<slug>` to a page, or null for an unknown or malformed path. */
export function readProviderPage(pathname: string): ProviderPageData | null {
  if (typeof pathname !== 'string' || pathname === '') return null;
  const segments = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (segments.length !== 2 || segments[0] !== 'providers') return null;
  const slug = safeDecode(segments[1]);
  return slug ? PROVIDER_PAGE_BY_SLUG.get(slug) ?? null : null;
}

/** The dimensions a best-of page can rank on without inventing a quality score. */
export type BestTopicSlug =
  | 'cheap-models'
  | 'coding-models-under-10-dollars'
  | 'reasoning-models'
  | 'long-context-models'
  | 'free-models';

export interface BestTopic {
  slug: BestTopicSlug;
  /** The page heading and document title. */
  title: string;
  /** Short form for navigation. */
  navLabel: string;
  metaDescription: string;
  lede: string;
  /** The exact filter and ordering shown beside the list. */
  formula: string;
  /** What a reader must not infer from the ordering. */
  caveat: string;
  filter: (model: AIModel) => boolean;
  order: (a: AIModel, b: AIModel) => number;
}

const hasInputPrice = (model: AIModel): boolean =>
  typeof model.pricing.inputPerMillion === 'number' &&
  Number.isFinite(model.pricing.inputPerMillion);

const hasOutputPrice = (model: AIModel): boolean =>
  typeof model.pricing.outputPerMillion === 'number' &&
  Number.isFinite(model.pricing.outputPerMillion);

function numberAsc(a: number | undefined, b: number | undefined): number {
  if (a === undefined && b === undefined) return 0;
  if (a === undefined) return 1;
  if (b === undefined) return -1;
  return a - b;
}

function numberDesc(a: number | undefined, b: number | undefined): number {
  return numberAsc(b, a);
}

const FREE_TIER_ORDER: Record<FreeTierType, number> = {
  '100% Free': 0,
  'Free Daily Quota': 1,
  'Free Trial Credits': 2,
  'Freemium / Paid': 3,
  'Not published': 4
};

export const BEST_TOPICS: BestTopic[] = [
  {
    slug: 'cheap-models',
    title: 'Cheapest AI models by published input price',
    navLabel: 'Cheapest models',
    metaDescription:
      'The cheapest AI models in the curated AI Model Pulse catalogue, ranked by published input price per million tokens, with output price, context window and free-tier terms beside every row.',
    lede:
      'Every row has a published input price. The ordering is the price itself, not a score: this is a cost shortlist, not a claim that the cheapest model is the best one for your workload.',
    formula:
      'Active or preview rows with a published input price, sorted by input price ascending, then output price ascending, then context window descending. Models with no published price are excluded rather than treated as free.',
    caveat:
      'A gateway listing is an aggregator’s rate, not the publisher’s. The price column says which one it is. Verify the current rate with the provider before committing a production budget.',
    filter: (model) => hasInputPrice(model),
    order: (a, b) =>
      numberAsc(a.pricing.inputPerMillion, b.pricing.inputPerMillion) ||
      numberAsc(a.pricing.outputPerMillion, b.pricing.outputPerMillion) ||
      numberDesc(a.contextWindow, b.contextWindow) ||
      a.name.localeCompare(b.name)
  },
  {
    slug: 'coding-models-under-10-dollars',
    title: 'Coding models under $10 per 1M output tokens',
    navLabel: 'Coding under $10',
    metaDescription:
      'Coding models in the curated catalogue whose published output price is under $10 per million tokens, ordered by price with context window and free-tier terms shown.',
    lede:
      'A price-filtered shortlist for coding work. The catalogue does not record a coding benchmark for every model, so this page does not pretend to rank quality — it filters by category and published price, and shows both figures.',
    formula:
      'Active or preview rows in the coding category with a published output price below $10 per 1M tokens, sorted by output price ascending, then input price ascending, then context window descending.',
    caveat:
      'A cheap coding model is not automatically a good coding model. Benchmark coverage is still incomplete; the live dashboard is where you can measure latency and throughput with your own key.',
    filter: (model) =>
      model.category === 'coding' &&
      hasOutputPrice(model) &&
      (model.pricing.outputPerMillion as number) < 10,
    order: (a, b) =>
      numberAsc(a.pricing.outputPerMillion, b.pricing.outputPerMillion) ||
      numberAsc(a.pricing.inputPerMillion, b.pricing.inputPerMillion) ||
      numberDesc(a.contextWindow, b.contextWindow) ||
      a.name.localeCompare(b.name)
  },
  {
    slug: 'reasoning-models',
    title: 'Reasoning models by published output price',
    navLabel: 'Reasoning models',
    metaDescription:
      'Reasoning models in the curated catalogue with a published output price, ordered by price and shown with context and free-tier terms.',
    lede:
      'Every active reasoning row with a published output price, ordered by that price. This answers “what does the reasoning category cost?”, not “which model reasons best?”.',
    formula:
      'Active or preview rows in the reasoning category with a published output price, sorted by output price ascending, then input price ascending, then context window descending. A row with no published output price is excluded.',
    caveat:
      'Reasoning quality is workload-specific and the catalogue does not carry a complete, comparable benchmark set. Use the live playground to measure the models you can actually call.',
    filter: (model) => model.category === 'reasoning' && hasOutputPrice(model),
    order: (a, b) =>
      numberAsc(a.pricing.outputPerMillion, b.pricing.outputPerMillion) ||
      numberAsc(a.pricing.inputPerMillion, b.pricing.inputPerMillion) ||
      numberDesc(a.contextWindow, b.contextWindow) ||
      a.name.localeCompare(b.name)
  },
  {
    slug: 'long-context-models',
    title: 'AI models with the largest context windows',
    navLabel: 'Long context',
    metaDescription:
      'AI models in the curated catalogue with context windows of at least 200,000 tokens, ordered by window size with price and free-tier terms shown.',
    lede:
      'A shortlist for long documents, repositories and agent transcripts. The context window is the ordering; the price is beside it so a large window does not look free.',
    formula:
      'Active or preview rows with a context window of at least 200,000 tokens, sorted by context window descending, then input price ascending, then name. An unrecorded window is excluded, not guessed.',
    caveat:
      'A model’s maximum context is not a promise of usable context at that length, and providers can bill long prompts differently. Check the provider’s current limits before relying on the edge of the window.',
    filter: (model) =>
      typeof model.contextWindow === 'number' &&
      Number.isFinite(model.contextWindow) &&
      model.contextWindow >= 200_000,
    order: (a, b) =>
      numberDesc(a.contextWindow, b.contextWindow) ||
      numberAsc(a.pricing.inputPerMillion, b.pricing.inputPerMillion) ||
      a.name.localeCompare(b.name)
  },
  {
    slug: 'free-models',
    title: 'AI models with a free tier',
    navLabel: 'Free tier',
    metaDescription:
      'AI models in the curated catalogue with a recorded free tier, with the exact tier, price and context window shown so a trial credit is not mistaken for a permanent free plan.',
    lede:
      'Models whose catalogue entry records a free tier. “Free” is not one thing: a daily quota, a one-time credit grant and a permanently free model are different offers, and the table keeps them apart.',
    formula:
      'Active or preview rows whose free-tier type is 100% Free, Free Daily Quota or Free Trial Credits, sorted by tier (permanent first), then published input price ascending, then context window descending. Freemium/paid and not-published rows are excluded.',
    caveat:
      'Free trial credits are finite and can expire. A daily quota can change without notice. The provider’s current terms are the authority, and the catalogue records the date its figures were read.',
    filter: (model) =>
      model.freeTierType !== 'Freemium / Paid' && model.freeTierType !== 'Not published',
    order: (a, b) =>
      FREE_TIER_ORDER[a.freeTierType] - FREE_TIER_ORDER[b.freeTierType] ||
      numberAsc(a.pricing.inputPerMillion, b.pricing.inputPerMillion) ||
      numberDesc(a.contextWindow, b.contextWindow) ||
      a.name.localeCompare(b.name)
  }
];

const BEST_TOPIC_BY_SLUG: ReadonlyMap<string, BestTopic> = new Map(
  BEST_TOPICS.map((topic) => [topic.slug, topic])
);

/** The canonical best-list path. No trailing slash. */
export function bestPagePath(slug: string): string {
  return `${BEST_PATH_PREFIX}${slug}`;
}

/** Resolve `/best/<slug>` to a topic, or null for an unknown or malformed path. */
export function readBestPage(pathname: string): BestTopic | null {
  if (typeof pathname !== 'string' || pathname === '') return null;
  const segments = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (segments.length !== 2 || segments[0] !== 'best') return null;
  const slug = safeDecode(segments[1]);
  return slug ? BEST_TOPIC_BY_SLUG.get(slug) ?? null : null;
}

/**
 * Rank the catalogue for one topic.
 *
 * Only active and preview rows are candidates. A retired model can still be cheap, but putting
 * it on a "best" list would recommend something the publisher no longer serves.
 */
export function rankBestModels(topic: BestTopic, models: AIModel[] = MODELS_DATA): AIModel[] {
  return models.filter((model) => isRecommendable(model) && topic.filter(model)).sort(topic.order);
}

/** The newest check date among the ranked rows, for the sitemap and the page footer. */
export function bestTopicLastVerified(
  topic: BestTopic,
  models: AIModel[] = MODELS_DATA
): string | null {
  return newestDate(rankBestModels(topic, models).map((model) => model.lastVerified));
}
