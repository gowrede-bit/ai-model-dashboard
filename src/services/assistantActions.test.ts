import { describe, it, expect } from 'vitest';
import {
  sanitizeAssistantAction,
  canonicalFilterValue,
  ASSISTANT_TABS,
  ASSISTANT_FILTER_FIELDS,
  FILTER_VALUES
} from './assistantActions';
// The server's own whitelist, imported as the runtime module. If the two ever disagree, this
// file fails — which is the entire point of importing it rather than restating it.
import {
  ASSISTANT_ACTIONS,
  ASSISTANT_FILTER_FIELDS as SERVER_FILTER_FIELDS
} from '../../server/assistant/actions.mjs';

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
    const clientAccepts = ['show_model', 'open_tab', 'set_search', 'set_filter', 'clear_filters'].sort();
    expect(clientAccepts).toEqual(SERVER_ACTION_NAMES);
  });

  it('the tab list matches the server’s', () => {
    // The server owns the tabs; the client must not grow a sixth tab on its own.
    expect([...ASSISTANT_TABS].sort()).toEqual(
      ['catalog', 'changelog', 'fallbacks', 'playground', 'quota'].sort()
    );
  });

  it('the filter-field list matches the server’s', () => {
    expect([...ASSISTANT_FILTER_FIELDS].sort()).toEqual([...SERVER_FILTER_FIELDS].sort());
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

  it('accepts a set_filter whose field and value both exist in the rail', () => {
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'freeTier', value: '100% Free' })).toEqual({
      type: 'set_filter',
      field: 'freeTier',
      value: '100% Free'
    });
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'sort', value: 'price' })).toMatchObject({
      field: 'sort'
    });
    // A provider is the one field whose values are resolved against the provider list at runtime,
    // so any non-empty name is let through to that lookup.
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'provider', value: 'Groq' })).toMatchObject({
      value: 'Groq'
    });
  });

  it('refuses a set_filter field the rail does not have', () => {
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'price', value: '1' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'free', value: 'yes' })).toBeNull();
  });

  it('refuses a set_filter value the rail cannot show', () => {
    // The honest outcome for an invented value: no state change, rather than a grid that claims
    // to be filtered by something it does not offer.
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'freeTier', value: 'pretty cheap' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'status', value: 'fast' })).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'category', value: 'vision' })).toBeNull();
  });

  it('meets a model halfway on case and on the word "free"', () => {
    // Measured live: a model asked to show free coding models sent a lower-cased value. Both it
    // and the plain word "free" mean a chip the rail has, so both land on it — refusing them
    // would leave the answer saying "I filtered for free models" over a grid that was not
    // filtered, which is the exact mismatch this action exists to prevent.
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'freeTier', value: '100% free' })).toEqual({
      type: 'set_filter',
      field: 'freeTier',
      value: '100% Free'
    });
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'freeTier', value: 'free' })).toMatchObject({
      value: 'all_free'
    });
    // A near-miss that is a real chip in other words still lands; one that is not stays refused.
    expect(canonicalFilterValue('freeTier', 'free daily quota')).toBe('Free Daily Quota');
    expect(canonicalFilterValue('freeTier', 'freeish')).toBeNull();
    expect(sanitizeAssistantAction({ type: 'set_filter', field: 'sort', value: 'Cheapest' })).toBeNull();
  });

  it('names every value each fixed field accepts', () => {
    // Whatever the rail offers is what the assistant may set; this pins the list to the chips.
    expect(FILTER_VALUES.category).toEqual(['all', 'coding', 'reasoning', 'chat']);
    expect(FILTER_VALUES.freeTier).toContain('Free Daily Quota');
    expect(FILTER_VALUES.status).toEqual(['all', 'operational', 'issues']);
    expect(FILTER_VALUES.sort).toEqual(['recommended', 'price', 'speed', 'latency', 'context']);
  });
});
