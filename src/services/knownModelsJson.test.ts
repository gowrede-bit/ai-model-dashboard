import { describe, it, expect } from 'vitest';

import { usableKnownRails } from './knownModelsJson';

/**
 * The known-models payload, read from the built file.
 *
 * The rule the guard exists for: a section with no count would put a number on the page that
 * nothing backs. Such a section is dropped rather than half-rendered, and a rail without a
 * reason is dropped too — a rail the reader cannot check is an assertion, not an index.
 */

describe('usableKnownRails', () => {
  it('keeps a section that names its rail, its count and its rows', () => {
    const rails = usableKnownRails([
      {
        id: 'bedrock',
        label: 'Amazon Bedrock',
        kind: 'region-qualified',
        why: 'The ids are region-qualified.',
        count: 1113,
        listings: 1439,
        priced: 1439,
        rows: [{ modelKey: 'bedrock/x', modelId: 'x', input: 1, output: 2, observedOn: '2026-12-10', source: 'litellm' }],
        complete: false
      }
    ]);

    expect(rails).toHaveLength(1);
    expect(rails[0].count).toBe(1113);
    expect(rails[0].rows).toHaveLength(1);
  });

  it('drops a section with no count, no label or no reason', () => {
    const rails = usableKnownRails([
      { id: 'a', label: 'A', why: 'Because.', count: 1, rows: [] },
      { id: 'b', label: '', why: 'Because.', count: 1, rows: [] },
      { id: 'c', label: 'C', why: '', count: 1, rows: [] },
      { id: 'd', label: 'D', why: 'Because.', rows: [] },
      { id: 'e', label: 'E', why: 'Because.', count: Number.NaN, rows: [] }
    ]);
    expect(rails).toHaveLength(1);
    expect(rails[0].id).toBe('a');
  });

  it('drops a row with no key', () => {
    const rails = usableKnownRails([
      {
        id: 'a',
        label: 'A',
        why: 'Because.',
        count: 2,
        rows: [{ modelKey: 'a/x', modelId: 'x' }, { modelId: 'no key' }]
      }
    ]);
    expect(rails[0].rows).toHaveLength(1);
  });

  it('returns nothing for anything that is not a list', () => {
    expect(usableKnownRails(null)).toEqual([]);
    expect(usableKnownRails({ rails: [] })).toEqual([]);
    expect(usableKnownRails('nope')).toEqual([]);
  });
});
