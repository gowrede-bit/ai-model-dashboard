/**
 * A resolve hook for the build scripts, so they can import the app's own TypeScript modules.
 *
 * The app is written for a bundler: `import { seriesSpanMs } from './sparklineScale'` has no
 * extension, and Vite resolves that happily. Bare Node does not — it wants a real file name —
 * so a script that imports `src/services/metricSelectors.ts` (which it should, rather than
 * reimplementing `priceLabel` and drifting from the UI) fails on the first transitive import.
 *
 * This hook is only a fallback: it tries the plain specifier first and appends an extension
 * when that fails. It never guesses between two existing files, so it cannot silently resolve
 * to the wrong module — if `./x.ts` and `./x.js` both existed, the plain specifier would have
 * matched one of them already.
 *
 * Registered by `scripts/prerender-pages.mjs`; the running server never uses it.
 */
const EXTENSIONS = ['.ts', '.mjs', '.js', '.json'];

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    const isRelative = specifier.startsWith('./') || specifier.startsWith('../') || specifier.startsWith('/');
    if (!isRelative) throw error;

    for (const extension of EXTENSIONS) {
      try {
        return await nextResolve(specifier + extension, context);
      } catch {
        // try the next extension
      }
    }
    throw error;
  }
}
