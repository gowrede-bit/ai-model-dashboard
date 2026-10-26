/**
 * Types for `shared/providerPingTargets.mjs`.
 *
 * The implementation is plain `.mjs` because the **server** runs it under bare `node` with
 * no build step, and the app imports the same file so the two cannot drift apart about which
 * gateway a provider is measured at.
 */
import type { ProviderId } from '../src/types/model';

export declare const PROVIDER_PING_TARGETS: Record<ProviderId, string>;

/**
 * The providers that are runtimes on the reader's own machine rather than hosted services.
 *
 * `ollama` and `lmstudio` answer on `localhost`, so their state is a fact about the
 * reader's machine rather than about a provider.
 */
export declare const LOCAL_RUNTIME_PROVIDERS: Set<string>;
