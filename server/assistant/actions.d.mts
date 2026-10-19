import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Types for `server/assistant/actions.mjs`.
 *
 * The implementation stays plain `.mjs` — it must run under bare `node server/index.mjs`, with no
 * build step and no transpiler in the loop — and the browser imports the same file so the action
 * whitelist has exactly one definition. This declaration is what lets TypeScript check both sides
 * without a bundler step of its own.
 *
 * The parity test (`src/services/assistantActions.test.ts`) imports *both* this module's runtime
 * and the TypeScript mirror, so the two cannot drift apart silently.
 */
export interface AssistantActionSpec {
  args: string[];
  description: string;
}

export declare const ASSISTANT_ACTIONS: Record<string, AssistantActionSpec>;
export declare const ASSISTANT_TABS: string[];
export declare const ASSISTANT_FILTER_FIELDS: string[];

/** The filter name a loose spelling refers to, or `null` when it is not one of the five. */
export declare function canonicalFilterField(field: unknown): string | null;

/** Validate one raw action object against the whitelist; `null` when it is not one. */
export declare function sanitizeAction(raw: unknown): Record<string, string> | null;
