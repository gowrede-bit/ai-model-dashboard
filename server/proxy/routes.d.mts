import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Types for the local fallback proxy's router, which `vite.config.ts` mounts.
 *
 * Same arrangement as `server/api.d.mts`: the implementation is plain `.mjs` so it runs under
 * bare `node server/index.mjs`, and this declaration exists only so the Vite config can import
 * it without `tsc -b` failing on an implicit `any`.
 *
 * The return contract is the one every route module here shares: `true` when the request was
 * answered, `false` when it was not this module's to answer and the caller should keep going.
 */
export declare function handleProxyRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean>;
