/**
 * Shared Model Finder logic. The implementation lives beside the CLI so the published binary is
 * self-contained; the server, the pages and the tests import it here.
 */
export * from '../packages/cli/lib/finder.mjs';
