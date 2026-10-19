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
  | { type: 'set_filter'; field: string; value: string }
  | { type: 'clear_filters' };

/** The tab ids `open_tab` accepts — the same list the server validates against. */
export const ASSISTANT_TABS = ['catalog', 'fallbacks', 'playground', 'quota', 'changelog'] as const;

/** The filter names `set_filter` accepts — the same list the server validates against. */
export const ASSISTANT_FILTER_FIELDS = ['provider', 'category', 'freeTier', 'status', 'sort'] as const;

/**
 * The values each filter accepts, copied from the rail's own chips and sort menu.
 *
 * This is client-side knowledge on purpose: the rail is the authority on what its controls offer,
 * and a value that is not here is a value the UI cannot show. A model naming one of these gets the
 * grid it described; a model inventing `freeTier: "pretty cheap"` gets nothing at all, which is
 * the honest outcome.
 */
export const FILTER_VALUES: Record<string, readonly string[]> = {
  category: ['all', 'coding', 'reasoning', 'chat'],
  freeTier: ['all', '100% Free', 'Free Daily Quota', 'Free Trial Credits', 'all_free'],
  status: ['all', 'operational', 'issues'],
  sort: ['recommended', 'price', 'speed', 'latency', 'context']
  // `provider` is not here: it is resolved against the catalogue's own provider list, which the
  // app already holds, rather than a copy that would go stale.
};

/**
 * The value a filter field will accept, canonicalised, or `null`.
 *
 * Compared case-insensitively — a model writing `100% free` means the rail's `100% Free` chip —
 * and with the one synonym models actually reach for: "free" on its own is the rail's `all_free`
 * ("any free tier") chip. Everything else must be a value the rail can show. Mapping a *meaning*
 * the UI has is the job here; inventing one is not.
 */
export function canonicalFilterValue(field: string, value: string): string | null {
  const allowed = FILTER_VALUES[field];
  // `provider` has no fixed list: it is resolved against the providers the catalogue serves.
  if (!allowed) return value.trim();

  const wanted = value.trim().toLowerCase();
  const exact = allowed.find((entry) => entry.toLowerCase() === wanted);
  if (exact) return exact;
  if (field === 'freeTier' && /^(free|free only|all free|any free)$/.test(wanted)) return 'all_free';
  return null;
}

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

  if (type === 'set_filter') {
    if (!(ASSISTANT_FILTER_FIELDS as readonly string[]).includes(action.field)) return null;
    const value = canonicalFilterValue(action.field, action.value);
    // A field with a fixed vocabulary must use it; the server cannot know these values, so this is
    // the only place the check can live. A value the rail cannot show moves nothing at all.
    if (value === null) return null;
    action.value = value;
  }

  return action as unknown as AssistantAction;
}
