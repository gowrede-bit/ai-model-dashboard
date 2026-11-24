import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { PRICE_INDEX_DATA } from '../src/data/priceIndexData.ts';

/**
 * The two copies of the generated price index are one dataset, and this is where that is enforced.
 *
 * `scripts/build-price-index.mjs` writes `priceIndexData.ts` — the module the page and the
 * prerendered documents import — and `priceIndexData.json`, the file the server's data API reads,
 * from a single in-memory object in one run. They are equal by construction, so a difference
 * between them is never a rounding disagreement: it is one of them having been written by
 * something else, or by an older writer, and the site then publishing two stories about the same
 * catalogue.
 *
 * That is not hypothetical. A stale checkout of this repository regenerated the JSON with the
 * registry's level but without the catalogue-only list and without the ledger key, and nothing
 * objected: the page kept reading the `.ts` with its 442 catalogue-only rows while the data API
 * answered from the `.json` with none of them. The site's whole claim is that its numbers agree
 * with each other, so the guard belongs where a disagreement would otherwise survive — in the
 * suite, before a build, not on a published page nobody re-reads.
 */
describe('the generated price index', () => {
  const json = JSON.parse(
    readFileSync(new URL('../src/data/priceIndexData.json', import.meta.url), 'utf8')
  );

  it('is identical in the module the page imports and the file the API reads', () => {
    // Deep equality, not a field-by-field sample: an older writer drops whole keys, and the key it
    // drops is exactly the one nobody checks by hand.
    expect(json).toEqual(PRICE_INDEX_DATA);
  });

  it('keeps the catalogue-only list, which is published coverage and not decoration', () => {
    // A model a price book names but no provider endpoint serves. Roughly four hundred rows, and
    // they are how a reader sees what the catalogue never reached. Losing the key breaks nothing —
    // the page and the API just silently stop reporting the coverage, which is the worst way for a
    // number to disappear.
    expect(Object.keys(json)).toContain('unlisted');
    expect(PRICE_INDEX_DATA.unlisted).toBeDefined();
    expect(PRICE_INDEX_DATA.unlisted.length).toBeGreaterThan(0);
  });

  it('agrees on the ledger key, whether the build had the ledger or not', () => {
    // The ledger block is the five-year measurement. It is absent when the build runs where the
    // ledger does not exist — CI, a fresh clone — and present on the deploy box. Both are honest;
    // one file having it and the other not is not.
    expect('ledger' in json).toBe('ledger' in PRICE_INDEX_DATA);
    expect(json.ledger ?? null).toEqual(PRICE_INDEX_DATA.ledger ?? null);
  });

  it('keeps the committed ledger boundary for the SITE-02 static fallback', () => {
    // SITE-02 reads this committed JSON rather than rebuilding the index. It publishes only the
    // ledger's boundary date, never its movement/history series, and must not silently replace
    // that source date with the projection's build date.
    expect(json.ledger).toBeTruthy();
    expect(json.ledger.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PRICE_INDEX_DATA.ledger).toEqual(json.ledger);
  });
});
