/**
 * Types for the server-side inference measurement, which `measurementThresholds.test.ts` reads.
 *
 * Same arrangement as `server/api.d.mts` and `server/proxy/routes.d.mts`: the implementation is
 * plain `.mjs` so the service runs under bare `node server/index.mjs` with no build step, and this
 * declaration exists only so `tsc -b` does not fail on an implicit `any` when a TypeScript test
 * imports it to assert that the two decode-window floors agree.
 *
 * Only the surface the test touches is declared. Widening this is not free: every name added here
 * is a promise that the `.mjs` keeps exporting it.
 */
export declare const MIN_DECODE_WINDOW_MS: number;
