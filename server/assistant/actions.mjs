/**
 * The actions the assistant is allowed to take on the user's screen.
 *
 * The assistant answers *and* drives: it can open a model in the preview drawer, switch tabs, set
 * the catalogue search, or clear the active filters. Every one of those is a real state change in
 * someone else's browser, so the vocabulary is a closed, declared list — the model can only ever
 * name actions that exist here, and the client re-validates every action against this same list
 * before executing it. An unknown action type is dropped, not guessed at.
 *
 * This module is plain `.mjs` with no imports so both sides can share it: the server emits these,
 * and `src/services/assistantActions.ts` mirrors them for the browser. `assistantActions.test.ts`
 * imports *this file* and asserts the mirror still matches, so the two cannot drift apart silently.
 *
 * Actions that open a URL deliberately do **not** exist. The assistant hands links back as
 * `sources` and lets the reader choose — nothing navigates a window the user did not ask to move.
 */

export const ASSISTANT_ACTIONS = {
  /** Open a model in the preview drawer. `modelId` is a catalogue id or a family key. */
  show_model: {
    args: ['modelId'],
    description: 'Open this model in the preview drawer. Use the exact id from search_catalogue results.'
  },
  /** Switch the active tab. */
  open_tab: {
    args: ['tab'],
    description: 'Switch to one of: catalog, fallbacks, playground, quota, changelog.'
  },
  /** Put a query in the catalogue search box. */
  set_search: {
    args: ['query'],
    description: 'Type this query into the catalogue search box.'
  },
  /** Clear every active catalogue filter. */
  clear_filters: {
    args: [],
    description: 'Clear all active catalogue filters (provider, free tier, category, status).'
  }
};

/** The tab ids `open_tab` accepts — mirrors TAB_KEYS in src/services/deepLink.ts. */
export const ASSISTANT_TABS = ['catalog', 'fallbacks', 'playground', 'quota', 'changelog'];

/**
 * Validate one raw action object against the whitelist.
 *
 * Exported from here rather than the client so the *server* also refuses to emit a malformed
 * action — the LLM's tool call is untrusted input exactly like a request body.
 */
export function sanitizeAction(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type ?? raw.name;
  if (typeof type !== 'string') return null;

  const spec = ASSISTANT_ACTIONS[type];
  if (!spec) return null;

  const action = { type };
  for (const arg of spec.args) {
    const value = raw[arg];
    if (typeof value !== 'string' || value.trim() === '') return null;
    action[arg] = value.trim();
  }

  if (type === 'open_tab' && !ASSISTANT_TABS.includes(action.tab)) return null;

  return action;
}
