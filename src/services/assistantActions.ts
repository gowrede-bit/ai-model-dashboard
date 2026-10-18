/**
 * The actions the assistant may take on the screen — the browser's half of the contract.
 *
 * The server declares the closed vocabulary in `server/assistant/actions.mjs`; this mirrors it so
 * the client can drop anything that is not on the list before touching state. An LLM's output is
 * untrusted input exactly like a request body: `assistantActions.test.ts` imports the server
 * module and asserts this mirror still matches, so the two halves cannot drift apart silently.
 *
 * Execute only after that check. An unknown action type is dropped, never guessed at.
 */
import { ASSISTANT_ACTIONS } from '../../server/assistant/actions.mjs';

/** Every action the assistant can emit, as a union the switch in `App` can exhaust. */
export type AssistantAction =
  | { type: 'show_model'; modelId: string }
  | { type: 'open_tab'; tab: string }
  | { type: 'set_search'; query: string }
  | { type: 'clear_filters' };

/** The tab ids `open_tab` accepts — the same list the server validates against. */
export const ASSISTANT_TABS = ['catalog', 'fallbacks', 'playground', 'quota', 'changelog'] as const;

/**
 * Validate one raw action against the server's whitelist.
 *
 * The server has already validated by the time an action reaches here — the engine refuses to
 * emit a malformed one. This is the second lock on the same door, because a bug in the engine
 * must not become a state change in someone's browser.
 */
export function sanitizeAssistantAction(raw: unknown): AssistantAction | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;

  const type = record.type;
  if (typeof type !== 'string') return null;

  const spec = (ASSISTANT_ACTIONS as Record<string, { args: string[] }>)[type];
  if (!spec) return null;

  const action: Record<string, string> = { type };
  for (const arg of spec.args) {
    const value = record[arg];
    if (typeof value !== 'string' || value.trim() === '') return null;
    action[arg] = value.trim();
  }

  if (type === 'open_tab' && !(ASSISTANT_TABS as readonly string[]).includes(action.tab)) {
    return null;
  }

  return action as unknown as AssistantAction;
}
