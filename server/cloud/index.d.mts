import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Types for `server/cloud/index.mjs`, which `vite.config.ts` imports so the dev server serves the
 * same account routes as the standalone one.
 *
 * The implementation is plain `.mjs` for the same reason as `api.mjs`: it must run under bare
 * `node server/index.mjs`, with no build step and no transpiler in the loop.
 */
export interface AuthStoreLike {
  countUsers(): number;
}

export interface MailerLike {
  delivery: 'smtp' | 'console';
  describe(): string;
}

export interface CloudServices {
  store: AuthStoreLike;
  mailer: MailerLike;
  handleAuthRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  dbPath: string;
  dataDir: string;
  runBackup(): Promise<string | null>;
  close(): void;
}

export declare function createCloudServices(options: {
  rootDir: string;
  env?: Record<string, string | undefined>;
  log?: (...args: unknown[]) => void;
}): Promise<CloudServices>;

export declare function requestIsLoopback(req: IncomingMessage): boolean;
