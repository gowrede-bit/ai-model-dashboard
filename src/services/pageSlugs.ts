/**
 * Path-based links: `/models/<id>` and `/compare/<a>-vs-<b>`.
 *
 * These are the crawlable forms of the two things the app already does in memory — open a
 * model, compare two. They exist as paths rather than query strings because a search engine
 * indexes a path, and because `?compare=a,b` is a view while `/compare/a-vs-b` is a *page*
 * that can be linked, cited and ranked.
 *
 * Shared by three consumers, which is why it lives here rather than in any of them: the
 * prerender script (which writes the static files), `App` (which opens the right view when a
 * browser lands on one), and the tests. One implementation means a generated page and a
 * hand-typed path cannot disagree about what a slug means.
 */

export const MODEL_PATH_PREFIX = '/models/';
export const COMPARE_PATH_PREFIX = '/compare/';

/**
 * The separator in an X-vs-Y slug.
 *
 * Chosen because no catalogue id contains it. That is checked by the resolver rather than
 * trusted: `readPathView` only accepts a split whose *both* sides resolve to real ids, so an
 * id that happened to contain the separator would be resolved by membership, not by string
 * position.
 */
export const VERSUS_SEPARATOR = '-vs-';

/**
 * The path for a model's page. Ids are already URL-safe (checked by the slug test).
 *
 * No trailing slash: a directory URL and a file URL spelling the same page are two URLs to a
 * crawler. `/models/x` is the canonical form; the server redirects `/models/x/` to it.
 */
export function modelPagePath(id: string): string {
  return `${MODEL_PATH_PREFIX}${encodeURIComponent(id)}`;
}

/**
 * The path for a comparison page.
 *
 * Ordered as given. Callers that want one canonical page per pair sort the two ids first —
 * `canonicalPair` does that — so `gpt-vs-claude` and `claude-vs-gpt` do not become two pages
 * competing for the same query.
 */
export function comparePagePath(a: string, b: string): string {
  return `${COMPARE_PATH_PREFIX}${encodeURIComponent(a)}${VERSUS_SEPARATOR}${encodeURIComponent(b)}`;
}

/** The pair in canonical order: lexicographic by id, which is stable and arbitrary. */
export function canonicalPair(a: string, b: string): [string, string] {
  return a <= b ? [a, b] : [b, a];
}

/** What a path names, if anything this app can render. */
export type PathView =
  | { kind: 'model'; id: string }
  | { kind: 'compare'; ids: [string, string] }
  | null;

/**
 * Read a pathname into a view, resolving ids against the catalogue.
 *
 * Returns null for anything that is not one of the two page shapes, and for a page shape whose
 * ids the catalogue does not hold — a stale link should land on the normal app, not on an empty
 * page that looks broken. `knownIds` is the catalogue's own id set, so this cannot resolve a
 * model that is not on the site.
 */
export function readPathView(pathname: string, knownIds: ReadonlySet<string>): PathView {
  if (typeof pathname !== 'string' || pathname === '') return null;

  // Trailing slash optional: `/models/x` and `/models/x/` are the same page.
  const clean = pathname.replace(/\/+$/, '');
  const segments = clean.split('/').filter(Boolean);

  if (segments.length === 2 && `/${segments[0]}/` === MODEL_PATH_PREFIX) {
    const id = safeDecode(segments[1]);
    return id && knownIds.has(id) ? { kind: 'model', id } : null;
  }

  if (segments.length === 2 && `/${segments[0]}/` === COMPARE_PATH_PREFIX) {
    return readCompareSlug(segments[1], knownIds);
  }

  return null;
}

/**
 * Resolve one X-vs-Y slug to a pair.
 *
 * Every occurrence of the separator is tried as a split point, and the first split whose two
 * halves are both catalogue ids wins. That is what makes an id containing `-vs-` (none exist
 * today, but nothing enforces that) resolve correctly instead of being cut in the wrong place.
 * A slug that resolves to fewer than two ids is not a comparison page.
 */
function readCompareSlug(slug: string, knownIds: ReadonlySet<string>): PathView {
  const decoded = safeDecode(slug);
  if (!decoded) return null;

  let from = 0;
  for (;;) {
    const at = decoded.indexOf(VERSUS_SEPARATOR, from);
    if (at === -1) return null;
    const left = decoded.slice(0, at);
    const right = decoded.slice(at + VERSUS_SEPARATOR.length);
    if (left && right && knownIds.has(left) && knownIds.has(right)) {
      return { kind: 'compare', ids: [left, right] };
    }
    from = at + 1;
  }
}

/** `decodeURIComponent` that returns null instead of throwing on malformed input. */
function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
