import type { ModelFamily } from '../types/model';
import { parseCompareIds } from './compareSelection';
import { readPathView } from './pageSlugs';

/**
 * URL deep-linking: turning the current view into a link, and a link back into a view.
 *
 * Kept out of `App.tsx` for two reasons. It is pure string and lookup work with no React in it,
 * so it can be tested without a DOM; and `App.tsx` may only export the component, or React Fast
 * Refresh stops working — the same reason `recommendedOffer` lives in `modelIdentity` rather than
 * beside the card.
 */

/** The tabs, as they appear in `?tab=`. */
export const TAB_KEYS = ['catalog', 'fallbacks', 'playground', 'quota', 'compare', 'fastest', 'changelog', 'watchlist', 'stack'] as const;
export type TabKey = (typeof TAB_KEYS)[number];

/**
 * The tab a URL without `?tab=` means.
 *
 * Kept as a named constant because it is also the value *omitted* when writing a URL — a plain
 * visit to `/app` should stay at `/app` rather than redirecting to `/app?tab=catalog`.
 */
export const DEFAULT_TAB: TabKey = 'catalog';

export interface DeepLinkView {
  /** The tab named by the link, or null when it named none (or named an unknown one). */
  tab: TabKey | null;
  /** The model the link points at, or null. */
  model: string | null;
  /**
   * The models a `?compare=` link compares, in the order given.
   *
   * Empty when the link names none. Parsed here rather than in `App` so the URL's shape — the
   * comma list, the cap, the dedupe — is tested once, in the module that owns link grammar.
   */
  compare: string[];
}

export function isTabKey(value: string | null): value is TabKey {
  return value !== null && (TAB_KEYS as readonly string[]).includes(value);
}

/**
 * The current search string, or `''` where there is no DOM.
 *
 * The guard is not decoration: `App` reads the URL in a `useState` initialiser, and the component
 * tests render the real tree through `renderToString` in a node environment with no `window`.
 * Reading it directly there throws and takes the whole render test down with it.
 */
export function currentSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}

export function currentPathname(): string {
  return typeof window === 'undefined' ? '' : window.location.pathname;
}

/**
 * Parse the view out of a URL search string.
 *
 * Takes the search string rather than reading `window.location` so it stays pure. Anything
 * unrecognised is ignored rather than rejected: a stale link, a hand-edited one, or a typo should
 * land on the default view, not on an error.
 *
 * One exception to "unrecognised is ignored", and it is deliberate: a `?compare=` with no `?tab=`
 * lands on the compare tab. `compare` is the only parameter whose presence names its own view —
 * `?model=` deliberately does not, because it is equally at home on the catalogue and on the
 * fallback router — and a shared comparison that opened on the grid would make the reader hunt
 * for the tab the link was about.
 */
export function readViewFromUrl(search: string): DeepLinkView {
  const params = new URLSearchParams(search);
  const tab = params.get('tab');
  const model = params.get('model')?.trim();
  const compare = parseCompareIds(params.get('compare'));

  return {
    tab: isTabKey(tab) ? tab : compare.length > 0 ? 'compare' : null,
    model: model ? model : null,
    compare
  };
}

/**
 * Read the full location — search string and pathname — into a view.
 *
 * Path-based pages (`/models/<id>/`, `/compare/<a>-vs-<b>/`) take precedence over search params:
 * a prerendered page is the authoritative source, and the query string on it is decorative.
 * This is what `App` calls on mount; `readViewFromUrl` stays pure for tests that only care about
 * query strings.
 */
export function readViewFromLocation(
  search: string,
  pathname: string,
  knownIds: ReadonlySet<string>
): DeepLinkView {
  const pathView = readPathView(pathname, knownIds);
  if (pathView) {
    if (pathView.kind === 'model') {
      return { tab: 'catalog', model: pathView.id, compare: [] };
    }
    if (pathView.kind === 'compare') {
      return { tab: 'compare', model: null, compare: pathView.ids };
    }
  }
  return readViewFromUrl(search);
}

/**
 * Find the model a `?model=` value names — by family key, or by any of that family's listing ids.
 *
 * Both are accepted because a link is written by hand as often as it is copied, and someone
 * reading a URL should be able to guess a sensible value: `llama3370b` (the grouping key) and
 * `llama-3.3-70b-nim` (a real catalogue id) both resolve.
 */
export function resolveDeepLinkFamily(value: string, families: ModelFamily[]): ModelFamily | null {
  return (
    families.find((family) => family.key === value) ??
    families.find((family) => family.offers.some((offer) => offer.id === value)) ??
    null
  );
}

/**
 * The query string for a view, without the leading `?`.
 *
 * `tab` is omitted when it is the default, so a plain visit stays at `/app`. `model` is omitted
 * entirely when it is null — a link that names nothing should not carry an empty parameter.
 *
 * `compare` is written only for the compare tab. A selection that outlived the tab it was made
 * on would be a stale fact in the URL: the reader switched away from the comparison, so the URL
 * says so. It is also omitted when empty, and it is always re-parsed through `parseCompareIds`
 * before writing, so the URL can never carry more models than the table can show.
 */
export function buildViewQuery({
  tab,
  model,
  compare
}: {
  tab: TabKey;
  model: string | null;
  compare?: string[] | null;
}): string {
  const params = new URLSearchParams();
  if (tab !== DEFAULT_TAB) params.set('tab', tab);
  if (model) params.set('model', model);
  const compareIds = parseCompareIds((compare ?? []).join(','));
  if (tab === 'compare' && compareIds.length > 0) params.set('compare', compareIds.join(','));
  return params.toString();
}
