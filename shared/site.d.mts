/**
 * Types for `shared/site.mjs`.
 *
 * The implementation is plain `.mjs` because the **build scripts** run it under bare `node`
 * with no build step, and `vite.config.ts` imports it while configuring the bundler.
 */

/** The origin used when nothing else is known. Reserved; never resolvable. */
export declare const PLACEHOLDER_ORIGIN: string;

/** The origin the local server answers on. */
export declare const LOCAL_ORIGIN: string;

/** The origin this build is for, without a trailing slash. */
export declare function resolveSiteOrigin(env?: Record<string, string | undefined>): string;

/** Is this the placeholder — a build that never learned where it lives? */
export declare function isPlaceholderOrigin(origin: string): boolean;

/** Is this the local server — a build that was never deployed? */
export declare function isLocalOrigin(origin: string): boolean;

/** The reason a build may not go live, or null when it may. */
export declare function deploymentBlocker(origin: string): string | null;
