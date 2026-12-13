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
  /** Saved stacks and their public `/s/*` pages. */
  handleStackRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** The public read-only data surface for the open dataset. */
  handleOpenDataRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** First-party, cookieless event collection, under `/events-api/*`. */
  handleAnalyticsRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** The versioned, keyless public API under `/api/v1/*`. */
  handlePublicApiRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** Embeddable model and provider badges under `/badge/*`. */
  handleBadgeRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** The provider scorecard page and its JSON at `/scorecards`. */
  handleScorecardRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** The Model Finder and Cost Planner pages at `/find` and `/cost`. */
  handleToolRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** Saved playground runs: `/r/*` and `/auth-api/runs*`. */
  handleRunRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
  /** Opt-in community samples at `/measurements-api/sample` and their aggregate. */
  handleCommunityRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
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
  /** Write noindex into server-rendered documents for a private launch build. */
  noindex?: boolean;
  log?: (...args: unknown[]) => void;
}): Promise<CloudServices>;

export declare function requestIsLoopback(req: IncomingMessage): boolean;
