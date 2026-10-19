import { describe, expect, it } from 'vitest';
import {
  ASSISTANT_ACTIONS,
  ASSISTANT_FILTER_FIELDS,
  canonicalFilterField,
  sanitizeAction
} from './actions.mjs';
import { SERVER_TOOLS, TOOL_SPECS } from './prompt.mjs';

/**
 * The action whitelist is the assistant's only way to touch someone else's screen, so what is
 * pinned here is the boundary: an unknown action is dropped, a filter field the rail does not have
 * is dropped, and a runaway argument is capped instead of being typed into a real input box.
 *
 * The last block is the parity that makes the list real: an action the engine would happily emit
 * but the model was never told how to call is dead code, and a tool the model can call but the
 * whitelist does not hold is a state change nobody validated.
 */

describe('sanitizeAction', () => {
  it('keeps the declared arguments and nothing else', () => {
    expect(sanitizeAction({ type: 'show_model', modelId: 'qwen-2.5-coder-32b', extra: 'ignored' })).toEqual({
      type: 'show_model',
      modelId: 'qwen-2.5-coder-32b'
    });
  });

  it('accepts a tool-call name in place of a type', () => {
    // The engine passes the LLM's tool call through, and a call names itself `name`.
    expect(sanitizeAction({ name: 'clear_filters' })).toEqual({ type: 'clear_filters' });
  });

  it('drops an action type that is not on the list', () => {
    expect(sanitizeAction({ type: 'open_url', url: 'https://example.com' })).toBeNull();
    expect(sanitizeAction({ type: 'show_model', modelId: '' })).toBeNull();
  });

  it('caps an argument at 200 characters rather than trusting a paragraph', () => {
    const action = sanitizeAction({ type: 'set_search', query: `x${'y'.repeat(500)}` });
    expect(action.query).toHaveLength(200);
    expect(action.query.startsWith('x')).toBe(true);
  });

  it('accepts a set_filter the rail can show', () => {
    expect(sanitizeAction({ type: 'set_filter', field: 'freeTier', value: 'all_free' })).toEqual({
      type: 'set_filter',
      field: 'freeTier',
      value: 'all_free'
    });
  });

  it('normalises the field spellings a model writes, and refuses the rest', () => {
    // The field is normalised to the name the client switches on, so a turn that said `free_tier`
    // moves the free-tier chip instead of silently doing nothing.
    expect(sanitizeAction({ type: 'set_filter', field: 'free_tier', value: 'all_free' })).toMatchObject({
      field: 'freeTier'
    });
    expect(sanitizeAction({ type: 'set_filter', field: 'FREE TIER', value: 'all_free' })).toMatchObject({
      field: 'freeTier'
    });
    expect(sanitizeAction({ type: 'set_filter', field: 'sortBy', value: 'price' })).toMatchObject({
      field: 'sort'
    });

    expect(canonicalFilterField('free trial')).toBeNull();
    expect(canonicalFilterField('cheapness')).toBeNull();
    expect(canonicalFilterField('')).toBeNull();
  });

  it('drops a set_filter field the rail does not have', () => {
    expect(sanitizeAction({ type: 'set_filter', field: 'price', value: '1' })).toBeNull();
    expect(sanitizeAction({ type: 'set_filter', field: '', value: '1' })).toBeNull();
    expect(sanitizeAction({ type: 'set_filter', field: 'freeTier' })).toBeNull();
  });
});

describe('action and tool parity', () => {
  const toolNames = TOOL_SPECS.map((spec) => spec.function.name);

  it('every action is a tool the model was told how to call', () => {
    for (const name of Object.keys(ASSISTANT_ACTIONS)) {
      expect(toolNames, `${name} is declared as an action but not as a tool`).toContain(name);
    }
  });

  it('every UI tool is an action the whitelist holds', () => {
    for (const name of toolNames) {
      if (SERVER_TOOLS.has(name)) continue;
      expect(Object.keys(ASSISTANT_ACTIONS), `${name} is callable but not on the whitelist`).toContain(name);
    }
  });

  it('the filter fields the sanitizer accepts are the ones the tool offers', () => {
    const tool = TOOL_SPECS.find((spec) => spec.function.name === 'set_filter');
    expect(tool.function.parameters.properties.field.enum).toEqual(ASSISTANT_FILTER_FIELDS);
  });
});
