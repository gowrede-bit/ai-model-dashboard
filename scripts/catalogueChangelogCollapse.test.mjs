import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { collapse } from './catalogue-changelog.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const CHECK = join(ROOT, 'src', 'data', 'catalogueCheck.ts');

/**
 * The ledger's duplicate rule.
 *
 * The changelog is generated from two sources and from the working tree, so the same fact can be
 * seen twice — once in a commit and once as an observation of an uncommitted file. Folding those
 * together is what keeps the counts honest.
 *
 * The rule that was wrong: *any* committed entry beat *any* observed one, even when the
 * observation was **later**. A model removed by a commit and present again in the working tree is
 * a different event, and dropping the observation left the ledger saying the model was gone while
 * the catalogue had it. The site's own test caught it: 127 models, 126 accounted for.
 */
const entry = (over) => ({
  at: '2026-12-03T20:16:16.000Z',
  kind: 'added',
  modelId: 'm1',
  name: 'Model One',
  providerId: 'groq',
  evidence: 'commit',
  commit: 'abc1234',
  ...over
});

describe('collapsing duplicate entries', () => {
  it('keeps one committed entry per commit', () => {
    const out = collapse([
      entry({ at: '2026-11-14T00:00:00.000Z', commit: 'aaa1111' }),
      entry({ at: '2026-11-15T00:00:00.000Z', commit: 'aaa1111' })
    ]);

    expect(out).toHaveLength(1);
    expect(out[0].commit).toBe('aaa1111');
  });

  it('keeps a model that was added, removed and added again', () => {
    const out = collapse([
      entry({ at: '2026-11-14T03:00:00.000Z', commit: 'aaa1111' }),
      entry({ at: '2026-11-14T16:00:00.000Z', kind: 'removed', commit: 'bbb2222' }),
      entry({ at: '2026-11-14T17:00:00.000Z', commit: 'ccc3333' })
    ]);

    expect(out).toHaveLength(3);
  });

  it('drops an observation that repeats a fact a later commit already records', () => {
    // The change was seen in the working tree first (the file's mtime), and then committed. The
    // commit cites the SHA the reader can check, and the observation of the same change adds
    // nothing — and it is *older* than the commit, which is what makes it the same event.
    const out = collapse([
      entry({ at: '2026-12-03T20:16:16.000Z', commit: 'aaa1111' }),
      entry({ at: '2026-12-03T08:00:00.000Z', evidence: 'observed', commit: undefined })
    ]);

    expect(out).toHaveLength(1);
    expect(out[0].evidence).toBe('commit');
  });

  it('keeps an observation that is newer than the commit — a later event, not a duplicate', () => {
    // The model was removed by a commit on the 3rd and is present again in the working tree on
    // the 9th. The observation is the only record that it is back.
    const out = collapse([
      entry({ at: '2026-12-03T20:16:16.000Z', kind: 'removed', commit: 'aaa1111' }),
      entry({ at: '2026-12-09T05:00:00.000Z', kind: 'added', evidence: 'observed', commit: undefined })
    ]);

    expect(out.map((e) => e.kind).sort()).toEqual(['added', 'removed']);
  });

  it('keeps the earliest observation when there is no commit at all', () => {
    const out = collapse([
      entry({ at: '2026-12-05T00:00:00.000Z', evidence: 'observed', commit: undefined }),
      entry({ at: '2026-12-06T00:00:00.000Z', evidence: 'observed', commit: undefined })
    ]);

    expect(out).toHaveLength(1);
    expect(out[0].at).toBe('2026-12-05T00:00:00.000Z');
  });
});

/**
 * The generator used to call `main()` at import time. These tests import it for one pure
 * function, so every `npm test` moved the freshness stamp (`src/data/catalogueCheck.ts`) and
 * left the tree dirty — the same landmine the price-index builder had.
 */
describe('importing the generator', () => {
  it('does not rewrite the freshness stamp', () => {
    const before = statSync(CHECK).mtimeMs;
    execFileSync(
      process.execPath,
      ['--input-type=module', '-e', "await import('./scripts/catalogue-changelog.mjs');"],
      { cwd: ROOT, stdio: 'ignore' }
    );
    expect(statSync(CHECK).mtimeMs).toBe(before);
  });
});
