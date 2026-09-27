import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Types for the server module that `vite.config.ts` imports.
 *
 * The implementation is plain `.mjs` on purpose — it has to run under bare `node server/index.mjs`
 * with no build step, so the app and the service can be started independently. This declaration
 * exists only so the Vite config can import it without the TypeScript build complaining.
 */
export declare function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean>;
