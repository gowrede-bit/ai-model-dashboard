import type { ModelFamily } from '../types/model';

/**
 * URL deep-linking: turning the current view into a link, and a link back into a view.
 *
 * Kept out of `App.tsx` for two reasons. It is pure string and lookup work with no React in it,
 * so it can be tested without a DOM; and `App.tsx` may only export the component, or React Fast
 * Refresh stops working — the same reason `recommendedOffer` lives in `modelIdentity` rather than
 * beside the card.
 */

/** The tabs, as they appear in `?tab=`. */
export const TAB_KEYS = ['catalog', 'fallbacks', 'playground', 'quota', 'changelog'] as const;
export type TabKey = (typeof TAB_KEYS)[number];

/**
 * The tab a URL without `?tab=` means.
 *
 * Kept as a named constant because it is also the value *omitted* when writing a URL — a plain
 * visit should stay at a clean `/` rather than redirecting to `/?tab=catalog`.
 */
export const DEFAULT_TAB: TabKey = 'catalog';

export interface DeepLinkView {
  /** The tab named by the link, or null when it named none (or named an unknown one). */
  tab: TabKey | null;
  /** The model the link points at, or null. */
  model: string | null;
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

/**
 * Parse the view out of a URL search string.
 *
 * Takes the search string rather than reading `window.location` so it stays pure. Anything
 * unrecognised is ignored rather than rejected: a stale link, a hand-edited one, or a typo should
 * land on the default view, not on an error.
 */
export function readViewFromUrl(search: string): DeepLinkView {
  const params = new URLSearchParams(search);
  const tab = params.get('tab');
  const model = params.get('model')?.trim();

  return {
    tab: isTabKey(tab) ? tab : null,
    model: model ? model : null
  };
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
 * `tab` is omitted when it is the default, so a plain visit stays at `/`. `model` is omitted
 * entirely when it is null — a link that names nothing should not carry an empty parameter.
 */
export function buildViewQuery({ tab, model }: { tab: TabKey; model: string | null }): string {
  const params = new URLSearchParams();
  if (tab !== DEFAULT_TAB) params.set('tab', tab);
  if (model) params.set('model', model);
  return params.toString();
}
