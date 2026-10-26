/**
 * Who is a crawler, and what should it be given?
 *
 * ## The problem this solves
 *
 * The landing page hands the reader to the dashboard after twelve seconds. That is the right
 * behaviour for a person: they came to use the product, and the dashboard is the product.
 *
 * It is the wrong behaviour for a crawler. A crawler that executes the redirect lands on
 * `/app`, which is `noindex` — so the crawler indexes nothing, and the page it wanted, the
 * one that explains what the product is, never reaches an index. The site would look empty.
 *
 * So a crawler gets the landing's **own content** and no redirect. The handoff is a courtesy to
 * a reader, and a courtesy is not owed to something that cannot read the result.
 *
 * ## Why the check is a user-agent test at all
 *
 * Because the alternative — a query parameter like `?crawler=1` — depends on the crawler
 * knowing to send it. None does. The user-agent is the only signal every crawler sends, and it
 * is the one the web has always used for this.
 *
 * ## Why this is not "cloaking"
 *
 * The two audiences get the same page. The landing is the landing; the only difference is that
 * a crawler is not redirected away from it. Serving a crawler *different content* would be
 * cloaking, and the day this site needs to do that, the honest thing is to stop.
 *
 * The list below is deliberately short and specific. A wide "contains bot" pattern catches
 * real readers — "Googlebot" inside a support-ticket title, a scraper that wants to be
 * polite — and a false positive here means a person loses the dashboard.
 */

/**
 * The user-agent substrings that identify a crawler.
 *
 * Each entry is a token that appears in the user-agent of a search engine's crawler and in
 * nobody's browser. `bot` alone is **not** on the list: it appears in too many legitimate
 * agents, and in "robot" spelled with an o, which some readers type into a support form.
 */
export const CRAWLER_USER_AGENTS = [
  'Googlebot',
  'Google-InspectionTool',
  'bingbot',
  'BingPreview',
  'DuckDuckBot',
  'YandexBot',
  'Slurp',
  'Baiduspider',
  'Applebot',
  'facebookexternalhit',
  'Twitterbot',
  'LinkedInBot',
  'Slackbot',
  'Discordbot',
  'WhatsApp',
  'TelegramBot',
  'PetalBot',
  'Bytespider',
  'GPTBot',
  'ClaudeBot',
  'PerplexityBot',
  'CCBot',
  'Claude-Web',
  'anthropic-ai',
  'Amazonbot',
  'Meta-ExternalAgent',
  'cohere-ai',
  'OAI-SearchBot'
];

/**
 * Is this request from a crawler?
 *
 * The check is case-insensitive because user-agent strings are not consistently cased, and it
 * matches a token rather than the whole string for the same reason.
 */
export function isCrawlerUserAgent(userAgent) {
  if (typeof userAgent !== 'string' || userAgent === '') return false;
  const haystack = userAgent.toLowerCase();
  return CRAWLER_USER_AGENTS.some((token) => haystack.includes(token.toLowerCase()));
}

/**
 * The query keys that ask for the landing rather than a view.
 *
 * `intro` forces the landing back for a reader who has already seen it, and `hold` stops the
 * countdown for an audit. Neither of them selects a *view*, so neither of them makes the URL a
 * different document — and a URL with a query string is `noindex`, which would take the
 * landing out of the index for the sake of a parameter nobody searches for.
 */
export const LANDING_CONTROL_PARAMS = ['intro', 'hold'];

/**
 * Does this query string select a view rather than adjust the landing?
 *
 * The distinction matters for the `x-robots-tag` header. A view URL is a different document
 * that must not be indexed separately; a landing-control URL is the same document with a
 * switch thrown.
 */
export function querySelectsAView(searchParams) {
  if (!searchParams) return false;
  for (const key of searchParams.keys()) {
    if (!LANDING_CONTROL_PARAMS.includes(key)) return true;
  }
  return false;
}
