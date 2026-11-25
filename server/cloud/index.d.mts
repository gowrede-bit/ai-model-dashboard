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
  /** The assistant's own surface, under `/assistant-api/*`. */
  handleAssistantRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** Public community decisions and one append-only vote per voter. */
  handleCommunityDecisionRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  assistant: AssistantServicesLike;
  dbPath: string;
  dataDir: string;
  runBackup(): Promise<string | null>;
  close(): void;
}

/** The part of the assistant the boot log reports. */
export interface AssistantServicesLike {
  config: { provider: string | null; model: string | null; configured: boolean };
  web: { describe(): { provider: string; keyless: boolean } };
}

export declare function createCloudServices(options: {
  rootDir: string;
  env?: Record<string, string | undefined>;
  log?: (...args: unknown[]) => void;
}): Promise<CloudServices>;

export declare function requestIsLoopback(req: IncomingMessage): boolean;
