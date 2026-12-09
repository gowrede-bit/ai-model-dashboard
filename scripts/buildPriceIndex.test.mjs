import { describe, expect, it } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { committedLedger } from './build-price-index.mjs';

/**
 * A build on a machine that has no ledger must not erase the one that is committed.
 *
 * The block is the five-year measurement, and the committed file is the source the SITE-02
 * static fallback reads for its boundary date. A rebuild that replaced it with `null` would
 * publish **less** than the build before it — and it is also what kept the keeper's daily
 * catalogue pass from ever being published: the pass runs in a worktree with no ledger, it
 * rebuilt the index without one, the site's own drift check failed, and the keeper discarded
 * the whole pass. On 2026-11-27, and every day since.
 */
describe('the committed ledger block', () => {
  function tempIndex(contents) {
    const dir = mkdtempSync(join(tmpdir(), 'modelpulse-price-index-'));
    const path = join(dir, 'priceIndexData.json');
    writeFileSync(path, typeof contents === 'string' ? contents : JSON.stringify(contents));
    return path;
  }

  it('is read from the committed file', () => {
    const path = tempIndex({ ledger: { asOf: '2026-12-08', moves: 27425 } });

    expect(committedLedger(path)).toMatchObject({ asOf: '2026-12-08', moves: 27425 });
  });

  it('is null when the committed file has no ledger block', () => {
    expect(committedLedger(tempIndex({ changes: 10 }))).toBeNull();
  });

  it('is null when there is no committed file at all', () => {
    expect(committedLedger(join(tmpdir(), 'modelpulse-price-index-missing.json'))).toBeNull();
  });

  it('is null when the committed file cannot be read', () => {
    expect(committedLedger(tempIndex('not json at all'))).toBeNull();
  });
});
