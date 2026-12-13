/**
 * The shared stack engine lives in the CLI package so the published binary is self-contained.
 * The dashboard, server and tests import it here; there is still exactly one implementation.
 */
export * from '../packages/cli/lib/stack.mjs';
