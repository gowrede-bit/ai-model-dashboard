import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { committedLedger } from './build-price-index.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const generatedIndex = join(ROOT, 'src', 'data', 'priceIndexData.ts');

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

  /**
   * The regression this guards is not in `committedLedger`; it is in how the module is loaded.
   * The builder used to run its whole build at import time, so this test's own import rewrote
   * `src/data/priceIndexData.ts` and `.json` — every `npm test` left the tree dirty, and a
   * collection commit could carry an index nobody had asked for.
   */
  it('does not rebuild the generated files just because it was imported', () => {
    const before = statSync(generatedIndex).mtimeMs;
    execFileSync(
      process.execPath,
      ['--input-type=module', '-e', "await import('./scripts/build-price-index.mjs');"],
      { cwd: ROOT, stdio: 'ignore' }
    );
    expect(statSync(generatedIndex).mtimeMs).toBe(before);
  });
});
