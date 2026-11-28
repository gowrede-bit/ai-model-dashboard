/**
 * Types for `shared/registryListingId.mjs`.
 *
 * Plain `.mjs` because the server runs it under bare `node` with no build step, and the app
 * imports the same file so the two cannot drift apart about how a registry listing is named.
 */

/** The catalogue id for a registry listing, e.g. `or-baidu__ernie-5.5-flash-preview:free`. */
export declare function registryListingId(registryId: string): string;

/** The registry id behind an `or-` catalogue id, or null when it is not one. */
export declare function registryModelId(listingId: string): string | null;
