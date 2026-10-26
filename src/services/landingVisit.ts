import { isLandingPath } from './siteRoutes';

/**
 * First-visit memory for the landing page.
 *
 * The landing is an introduction, not the product. A visitor should see it once; on the next
 * visit the dashboard is where they left off. That is a local preference, not an account fact,
 * so it lives in `localStorage` and never reaches the server.
 *
 * `?intro=1` is the escape hatch. It forces the landing for someone who has already seen it,
 * which is also how the timer is tested after a first visit. The parameter is deliberately not
 * advertised in the UI: it exists for the reader who wants the tour again, not as a second
 * navigation system. The handoff timer starts immediately on that visit too; scrolled readers
 * can still pause it.
 *
 * `?hold=1` is not a reader-facing feature. It holds the countdown so automated audits and
 * screenshots can inspect the landing without it navigating away mid-run.
 *
 * Keep the key in sync with the early guard in `index.html`. That guard runs before the bundle
 * so a returning visitor does not see the static boot frame on the landing and then the app's
 * boot frame a moment later.
 */
export const LANDING_VISITED_KEY = 'modelpulse_landing_visited';
export const FORCE_INTRO_PARAM = 'intro';
export const HOLD_TIMER_PARAM = 'hold';

/** Whether this browser has already seen the landing. Storage failures mean "first visit". */
export function hasVisitedLanding(): boolean {
  try {
    return window.localStorage.getItem(LANDING_VISITED_KEY) === '1';
  } catch {
    // Storage can be disabled by browser settings or a sandboxed frame. A first visit is the
    // safe answer: it shows the explanation and never hides the product behind a missing key.
    return false;
  }
}

/** Remember that the landing was shown. Failing to persist is harmless. */
export function markLandingVisited(): void {
  try {
    window.localStorage.setItem(LANDING_VISITED_KEY, '1');
  } catch {
    // Ignore. The visitor sees the landing again next time, which is better than a broken page.
  }
}

/** Whether the URL explicitly asks for the landing again. */
export function isForcedIntro(search: string): boolean {
  return new URLSearchParams(search).has(FORCE_INTRO_PARAM);
}

/** Whether an automated audit explicitly asked to hold the handoff timer. */
export function isTimerHoldRequested(search: string): boolean {
  return new URLSearchParams(search).get(HOLD_TIMER_PARAM) === '1';
}

/**
 * The crawler tokens, in the browser's copy of the server's list.
 *
 * The list lives in `server/crawlerPolicy.mjs` because that is where the decision is made for
 * the response headers. It is repeated here because the browser has to make the same decision
 * for the timer, and a server module cannot be imported into the browser bundle.
 *
 * The two copies are kept in step by `crawlerPolicy.test.ts`, which reads this list and the
 * server's and fails if they disagree. A crawler that is redirected by one and not the other
 * would be indexed in one place and not the other, which is the kind of bug that only shows
 * up in a search console weeks later.
 */
const CRAWLER_USER_AGENTS = [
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
 * Whether this browser is a crawler.
 *
 * ## Why the browser needs to know
 *
 * The landing hands the reader to the dashboard after twelve seconds. A crawler that follows
 * that redirect lands on `/app`, which is `noindex` — so it indexes nothing at all, and the
 * page that explains what the site is never reaches an index.
 *
 * So a crawler is not handed off. It stays on the landing, reads it, and the response
 * headers (set by the server) point it at the canonical URL.
 *
 * ## Why this is safe
 *
 * A crawler gets the same page a reader gets. The only difference is that nobody is
 * redirected away from it. Serving a crawler *different content* would be cloaking, and the
 * day this site needs that, the honest thing is to stop.
 *
 * The list is deliberately narrow. A wide "contains bot" pattern catches real readers — the
 * word appears in forum post titles, in support tickets, in a scraper trying to be polite —
 * and a false positive here costs a person the dashboard.
 */
export function isCrawler(userAgent: string | undefined = typeof navigator === 'undefined' ? '' : navigator.userAgent): boolean {
  if (!userAgent) return false;
  const haystack = userAgent.toLowerCase();
  return CRAWLER_USER_AGENTS.some((token) => haystack.includes(token.toLowerCase()));
}

/**
 * Whether the landing should hand this visitor to the dashboard.
 *
 * A crawler is never handed off. A reader always is, unless the timer is being held for an
 * audit.
 */
export function shouldHandOffToDashboard(search: string): boolean {
  if (isTimerHoldRequested(search)) return false;
  if (isCrawler()) return false;
  return true;
}

/**
 * Whether the current root request should go straight to the dashboard.
 *
 * Only the landing is affected. Model, comparison, provider and legal paths are owned by their
 * own readers and must never be swallowed by this rule.
 */
export function shouldSkipLanding(pathname: string, search: string): boolean {
  return isLandingPath(pathname) && !isForcedIntro(search) && hasVisitedLanding();
}
