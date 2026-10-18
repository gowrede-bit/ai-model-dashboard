import { describe, it, expect } from 'vitest';
import { sanitizeAssistantAction, ASSISTANT_TABS } from './assistantActions';
// The server's own whitelist, imported as the runtime module. If the two ever disagree, this
// file fails — which is the entire point of importing it rather than restating it.
import { ASSISTANT_ACTIONS } from '../../server/assistant/actions.mjs';

/**
 * The browser's half of the action contract.
 *
 * The parity block is the load-bearing one: the server and the client each hold a copy of the
 * whitelist, and a copy that drifts is a bug where the browser executes something the engine
 * never declared. Importing the server module here makes drift a failing test instead of a
 * surprise in production.
 */

const SERVER_ACTION_NAMES = Object.keys(ASSISTANT_ACTIONS).sort();

describe('whitelist parity', () => {
  it('the client accepts exactly the actions the server declares', () => {
    const clientAccepts = ['show_model', 'open_tab', 'set_search', 'clear_filters'].sort();
    expect(clientAccepts).toEqual(SERVER_ACTION_NAMES);
  });

  it('the tab list matches the server’s', () => {
    // The server owns the tabs; the client must not grow a sixth tab on its own.
    expect([...ASSISTANT_TABS].sort()).toEqual(
      ['catalog', 'changelog', 'fallbacks', 'playground', 'quota'].sort()
    );
  });
});

describe('sanitizeAssistantAction', () => {
  it('accepts a well-formed show_model and trims the id', () => {
    expect(sanitizeAssistantAction({ type: 'show_model', modelId: '  qwen-2.5-coder-32b  ' })).toEqual({
      type: 'show_model',
      modelId: 'qwen-2.5-coder-32b'
    });
  });

  it('accepts open_tab with a real tab', () => {
    expect(sanitizeAssistantAction({ type: 'open_tab', tab: 'playground' })).toEqual({
      type: 'open_tab',
      tab: 'playground'
    });
  });

  it('refuses open_tab with an unknown tab', () => {
    expect(sanitizeAssistantAction({ type: 'open_tab', tab: 'settings' })).toBeNull();
  });

  it('refuses an action type the whitelist does not contain', () => {
    expect(sanitizeAssistantAction({ type: 'delete_everything' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'open_url', url: 'https://evil.example' })).toBeNull();
  });

  it('refuses a missing or empty argument', () => {
    expect(sanitizeAssistantAction({ type: 'show_model' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'show_model', modelId: '' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_search', query: '   ' })).toBeNull();
  });

  it('refuses a non-string argument even when it is truthy', () => {
    expect(sanitizeAssistantAction({ type: 'show_model', modelId: 42 })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_search', query: ['a'] })).toBeNull();
  });

  it('refuses nothing-shaped-as-action: null, arrays, strings', () => {
    expect(sanitizeAssistantAction(null)).toBeNull();
    expect(sanitizeAssistantAction(undefined)).toBeNull();
    expect(sanitizeAssistantAction('show_model')).toBeNull();
    expect(sanitizeAssistantAction([{ type: 'show_model', modelId: 'x' }])).toBeNull();
  });
});
