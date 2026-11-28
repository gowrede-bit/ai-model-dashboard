/**
 * How a registry listing is named in the catalogue.
 *
 * ## Why this file is here and not in `src/`
 *
 * The OpenRouter registry names its models `author/model`. The app names the same listing
 * `or-author__model`, and that name is the **key** the whole catalogue is built on: the card,
 * the chart, the stored measurements and the deep link all use it.
 *
 * The server needs to name a registry listing the same way when it measures one — otherwise a
 * sample measured under `or-baidu__ernie-5.5-flash-preview:free` would never find the card
 * that shows it, and the history would be a table nobody can see.
 *
 * So the convention lives in one file that both sides import, the same way
 * `shared/providerPingTargets.mjs` keeps the gateway list in step.
 *
 * ## Why only the first slash is replaced
 *
 * `String.prototype.replace` with a string pattern replaces the **first** occurrence only, and
 * that is exactly what the client has always done. A registry id has one slash today; a second
 * one would change the name of the listing, and a listing that changes its name loses its
 * history. So the behaviour is preserved deliberately rather than "fixed".
 */

/**
 * The catalogue id for a registry listing.
 *
 * @param {string} registryId e.g. `baidu/ernie-5.5-flash-preview:free`
 * @returns {string} e.g. `or-baidu__ernie-5.5-flash-preview:free`
 */
export function registryListingId(registryId) {
  return `or-${String(registryId).replace('/', '__')}`;
}

/**
 * The registry id behind a catalogue id, when it is one of ours.
 *
 * The inverse of `registryListingId`, used by the server to turn a stored catalogue id back
 * into the id the provider's endpoint expects. Returns null for anything that is not an
 * `or-` listing.
 *
 * @param {string} listingId
 * @returns {string|null}
 */
export function registryModelId(listingId) {
  const value = String(listingId ?? '');
  if (!value.startsWith('or-')) return null;
  return value.slice(3).replace('__', '/');
}
