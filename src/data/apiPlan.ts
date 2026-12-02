/**
 * The data API, as shipped.
 *
 * ## What this file replaced
 *
 * It used to be a dated plan for an API that did not exist — "There is no API yet. Here is
 * when there will be." That was true when it was written and it stopped being true on
 * 2026-10-25, when `server/dataApi.mjs` started serving the price index, the provider-status
 * history and CSV/JSON exports to Pro accounts. A page that keeps saying "not yet" while the
 * product sells access is worse than a missing page: it is a page that lies to the reader who
 * is about to pay.
 *
 * ## The rule it still obeys
 *
 * Every claim here is checkable against `server/dataApi.mjs`, including the limits and the
 * error codes. Nothing says "unlimited" or "99.9%". Where the data is shallower than a reader
 * might assume — the price index holds only the days it has observed — the page says so in the
 * endpoint's own entry rather than in a footnote.
 *
 * The "not planned" list keeps its job: a site that says what it will not build saves every
 * reader from asking. The first entry is a correction, not a deletion — see `API_KEY_NOTE`.
 */

/** One endpoint, described so a caller could use it without reading the source. */
export interface ApiEndpoint {
  /** `METHOD /path`, exactly as routed. */
  signature: string;
  /** What the query string accepts. */
  params: string;
  /** What comes back. */
  returns: string;
  /** The one thing that would otherwise mislead a caller. `null` when there is none. */
  caveat: string | null;
}

/** The day the endpoints below went live. */
export const API_SHIPPED_ON = '2026-10-25';

export const API_ENDPOINTS: ApiEndpoint[] = [
  {
    signature: 'GET /auth-api/data/price-history',
    params: 'days — optional, 1 to 365',
    returns:
      'The price-index headline — median input and output per 1M tokens, priced / free / unpriced counts, movement totals and the span — plus a day-by-day array of how many models moved up or down.',
    caveat:
      'The array holds the days the index has observed, not every day since launch, and it is shorter than 365 today. The response reports its own span instead of padding missing days with zeroes.'
  },
  {
    signature: 'GET /auth-api/data/status-history',
    params: "days — 1 to your plan's window; provider_id — optional",
    returns:
      'Per provider, one entry per day: the state, the worst state of that day, latency in milliseconds, the HTTP code, and a short detail line.',
    caveat:
      "It is one machine's view of each provider's API host, not a verdict on the provider. A timeout is recorded as `unknown`, never as `degraded`."
  },
  {
    signature: 'GET /auth-api/data/export',
    params: 'type=price-history|status-history|catalogue, format=csv|json',
    returns:
      'A downloadable file. The catalogue export is one row per model with price per 1M tokens, context window, lifecycle, release date and the official documentation URL — the columns a spreadsheet or a procurement review can use.',
    caveat:
      'Ten exports a minute, because the file is the whole table rather than a page of it.'
  }
];

/** How a caller proves they are allowed in. */
export const API_AUTH =
  'Create a key under API keys on the billing page, then send it as `Authorization: Bearer mp_…`. Only a SHA-256 hash is stored, and the key is shown once.';

/** The limits that apply to every call, stated as numbers rather than adjectives. */
export const API_LIMITS: Array<{ thing: string; value: string }> = [
  { thing: 'Entitlement', value: 'Every data endpoint requires the Pro plan. A free account gets 403, not an empty result.' },
  { thing: 'Reads', value: '60 requests per minute per key, on each of the two read endpoints independently.' },
  { thing: 'Exports', value: '10 requests per minute per key.' },
  { thing: 'History window', value: "Your plan's window, as it accrues. The response says how many days it actually returned." },
  {
    thing: 'Errors',
    value:
      '401 no key or an unknown key · 403 not on Pro · 429 over the limit · 400 a bad parameter · 503 the data file has not been generated yet.'
  }
];

/**
 * The correction a returning reader is owed.
 *
 * The old page promised, in as many words, that there would never be an endpoint that accepts
 * an API key. Silently deleting the sentence would make the site look like it forgot; keeping
 * it would be false. The distinction is real and worth writing down: the promise was about
 * custody of someone else's provider credential, not about a key to this site's own data.
 */
export const API_KEY_NOTE =
  'This page used to say the site would never run an endpoint that accepts an API key. That was a promise about provider keys — an OpenAI or Anthropic credential, which this site has never asked for and still never will. The key the data API takes is AI Model Pulse\'s own mp_ key: it authorises nothing but this site\'s published data, it is stored only as a hash, and it is shown once. The old sentence was about custody of someone else\'s credential. This is a key to our own front door.';

/** What will not be built, and why. */
export const API_NOT_PLANNED: Array<{ what: string; why: string }> = [
  {
    what: 'An endpoint that accepts your provider key',
    why:
      "The site's position is that a provider key stays in the reader's browser and this site never sees it. An API that took one would be a different product with a different custody story, and never holding the credential is the thing a bigger site cannot offer."
  },
  {
    what: 'A hosted MCP server',
    why:
      'A server over the catalogue would be a thin wrapper. The data API and llms.txt give an agent the same two things — the data, and a description of what the data means — without a second service to run, host and keep alive.'
  },
  {
    what: 'A real-time stream of provider status',
    why:
      'The status history is a daily record, and the live sweep is a measurement taken in the reader\'s own browser. A server-side stream would say what the operator\'s machine saw, continuously — a fact about one vantage point, not about a provider.'
  },
  {
    what: 'A resale of the upstream registry',
    why:
      'The catalogue export is the catalogue this site publishes, with the fields it can stand behind. Republishing the registry dump wholesale is not this site\'s to sell.'
  }
];

/**
 * When this page is next checked against the code.
 *
 * A page about limits is stale the moment a limit changes, so the check is dated. If a claim
 * here is no longer true by the review date, it is corrected or withdrawn.
 */
export const API_PLAN_REVIEWED_ON = '2027-01-15';

/** The dated line at the foot of the page. */
export function apiPlanReviewSentence(): string {
  return `Shipped ${API_SHIPPED_ON}. Checked against the code again on ${API_PLAN_REVIEWED_ON}: if a limit or an endpoint here has stopped being true, it is corrected or removed rather than left to age.`;
}
