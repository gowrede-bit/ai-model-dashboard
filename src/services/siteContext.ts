/**
 * What the assistant knows about the page it is answering from.
 *
 * This is the whole of the assistant's situational awareness, and it is built in the browser at
 * the moment a question is asked — the one place the live state actually lives. The server holds
 * no session, no view, no scroll position; it holds only what arrives in this object. So the
 * question "which model am I looking at?" has a real answer, and "this one" resolves.
 *
 * Kept as a pure function so the contract is testable without a DOM, and so the shape it sends
 * is a declared surface rather than "whatever the component happened to have handy".
 *
 * ## What is deliberately not sent
 *
 * No API keys, no measurements' raw history, no account details. The previewed model carries the
 * fields a reader can see on screen; live measurements carry the *summary counts* the header
 * shows, not the per-sample series. The assistant needs the summary to say "we measured 12 models
 * this session"; it has no use for the timestamps.
 */

export interface AssistantSiteContext {
  /** Which tab the user is on. */
  tab: string;
  /** What is in their search box right now, or `''`. */
  searchQuery: string;
  /** Active catalogue filters, as a compact record. Empty values mean "all". */
  filters: Record<string, string>;
  /**
   * The model being previewed, or null when no drawer is open.
   *
   * This is the one the assistant points at when the user says "this model", so it carries the
   * fields a reader can see: name, provider, price, context, status, and — when the site has
   * measured it — the measured latency and throughput.
   */
  previewedModel: {
    name: string;
    shortName: string;
    provider: string;
    categoryLabel: string;
    contextWindow: number | null;
    freeTierType: string;
    status: string;
    inputPerMillion: number | null;
    outputPerMillion: number | null;
    priceSource: string | null;
    /** Measured by this site from a real request this session, or null. */
    measuredLatencyMs: number | null;
    measuredTokensPerSec: number | null;
  } | null;
  /** How many model cards the current filter admits — "of N". */
  visibleModelCount: number;
  /** How many models have a measured sample this session. */
  measurementCount: number;
  /**
   * Real outages the dashboard is showing right now, from providers' own status pages.
   *
   * Only what the page is actually displaying, and only live ones: the hand-written seed incident
   * that ships with the app is filtered out here, because a model told "DeepSeek is down" would
   * repeat it as fact and it is an example, not an outage.
   */
  activeIncidents: Array<{
    provider: string;
    severity: string;
    status: string;
    title: string;
  }>;
  /** The catalogue's own health, counted from the cards the page is holding. */
  catalogueHealth: {
    operational: number;
    degraded: number;
    down: number;
    /** Rate-limited or deprecated — real states, but not outages. */
    other: number;
  };
}

/** The minimal model shape the builder reads, so any AIModel can be passed in. */
export interface SiteContextModel {
  name: string;
  shortName: string;
  providerName: string;
  categoryLabel: string;
  contextWindow?: number;
  freeTierType: string;
  status: string;
  pricing: {
    inputPerMillion?: number;
    outputPerMillion?: number;
    priceSource?: string;
  };
  metrics: {
    latencyMs: number | null;
    tokensPerSec: number | null;
  };
}

/** Filters, as the catalogue holds them. Absent/'all' entries are dropped, not sent as noise. */
export interface SiteContextFilters {
  selectedProvider?: string;
  selectedFreeTier?: string;
  selectedCategory?: string;
  selectedStatus?: string;
  sortBy?: string;
}

/**
 * Build the site context.
 *
 * `null` is used everywhere a figure does not exist — a missing context window, an unmeasured
 * latency — and the system prompt tells the assistant that null means "not published or not
 * measured". That is the same discipline the catalogue itself enforces, carried into the
 * assistant's world: an unknown must stay an unknown all the way to the answer.
 */
export function buildSiteContext({
  tab,
  searchQuery,
  filters,
  previewedModel,
  visibleModelCount,
  measurementCount,
  incidents = [],
  modelStatuses = []
}: {
  tab: string;
  searchQuery: string;
  filters: SiteContextFilters;
  previewedModel: SiteContextModel | null;
  visibleModelCount: number;
  measurementCount: number;
  /** The incidents the page holds, seed and live alike; only live ones are sent. */
  incidents?: Array<{
    providerId: string;
    severity: string;
    status: string;
    title: string;
    source?: string;
  }>;
  /** Every model's health status, in catalogue order. Counted here so the count is testable. */
  modelStatuses?: string[];
}): AssistantSiteContext {
  const activeFilters: Record<string, string> = {};
  if (filters.selectedProvider && filters.selectedProvider !== 'all') {
    activeFilters.provider = filters.selectedProvider;
  }
  if (filters.selectedFreeTier && filters.selectedFreeTier !== 'all') {
    activeFilters.freeTier = filters.selectedFreeTier;
  }
  if (filters.selectedCategory && filters.selectedCategory !== 'all') {
    activeFilters.category = filters.selectedCategory;
  }
  if (filters.selectedStatus && filters.selectedStatus !== 'all') {
    activeFilters.status = filters.selectedStatus;
  }

  return {
    tab,
    searchQuery: searchQuery.trim(),
    filters: activeFilters,
    previewedModel: previewedModel
      ? {
          name: previewedModel.name,
          shortName: previewedModel.shortName,
          provider: previewedModel.providerName,
          categoryLabel: previewedModel.categoryLabel,
          contextWindow: previewedModel.contextWindow ?? null,
          freeTierType: previewedModel.freeTierType,
          status: previewedModel.status,
          inputPerMillion: previewedModel.pricing?.inputPerMillion ?? null,
          outputPerMillion: previewedModel.pricing?.outputPerMillion ?? null,
          priceSource: previewedModel.pricing?.priceSource ?? null,
          measuredLatencyMs: previewedModel.metrics?.latencyMs ?? null,
          measuredTokensPerSec: previewedModel.metrics?.tokensPerSec ?? null
        }
      : null,
    visibleModelCount,
    measurementCount,
    activeIncidents: incidents
      // `live` only: the seed incident is a hand-written example, and the UI says so. An assistant
      // repeating it as today's news would be exactly the confident-but-wrong this site exists to
      // avoid. A resolved incident is history, not "what is happening".
      .filter((incident) => incident.source === 'live' && incident.status !== 'resolved')
      .slice(0, 3)
      .map((incident) => ({
        provider: incident.providerId,
        severity: incident.severity,
        status: incident.status,
        title: String(incident.title ?? '').slice(0, 120)
      })),
    catalogueHealth: modelStatuses.reduce(
      (counts, status) => {
        if (status === 'operational') counts.operational += 1;
        else if (status === 'degraded') counts.degraded += 1;
        else if (status === 'down') counts.down += 1;
        else counts.other += 1;
        return counts;
      },
      { operational: 0, degraded: 0, down: 0, other: 0 }
    )
  };
}
