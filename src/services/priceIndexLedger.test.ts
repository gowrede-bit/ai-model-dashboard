import { describe, expect, it } from 'vitest';

import type { LedgerChangeRow, LedgerTotals } from './priceIndexLedger';
import { ledgerPriceIndex } from './priceIndexLedger';

const TOTALS: LedgerTotals = {
  readings: 3_146_227,
  identities: 20_236,
  providers: 479,
  firstDay: '2021-11-20',
  lastDay: '2026-11-01'
};

function row(over: Partial<LedgerChangeRow> = {}): LedgerChangeRow {
  return {
    kind: 'input',
    source: 'litellm',
    detectedOn: '2026-03-01',
    modelKey: 'openai/gpt-4o',
    canonicalKey: 'gpt-4o',
    from: 5,
    to: 2.5,
    ...over
  };
}

describe('ledgerPriceIndex', () => {
  it('carries the ledger totals through unchanged', () => {
    const out = ledgerPriceIndex(TOTALS, []);
    expect(out.asOf).toBe('2026-11-01');
    expect(out.firstDay).toBe('2021-11-20');
    expect(out.readings).toBe(3_146_227);
    expect(out.identities).toBe(20_236);
    expect(out.providers).toBe(479);
    expect(out.spanDays).toBe(1807);
  });

  it('counts rises and falls, and no-ops do not count as either', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ from: 5, to: 2.5 }),
      row({ from: 2.5, to: 5 }),
      row({ from: 5, to: 5 })
    ]);
    expect(out.moves).toBe(2);
    expect(out.up).toBe(1);
    expect(out.down).toBe(1);
  });

  it('drops usage and cache_read moves — they price a different thing', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ kind: 'usage' }),
      row({ kind: 'cache_read' }),
      row({ kind: 'output' })
    ]);
    expect(out.moves).toBe(1);
    expect(out.largestFalls[0].kind).toBe('output');
  });

  it('drops rows the source published no price for', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ from: null }),
      row({ to: null }),
      row({ from: Number.NaN })
    ]);
    expect(out.moves).toBe(0);
  });

  it('counts a model once across sources, on its shared identity', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ source: 'litellm', modelKey: 'gpt-4o' }),
      row({ source: 'openrouter', modelKey: 'openai/gpt-4o', from: 2.5, to: 1.25 })
    ]);
    expect(out.modelsMoved).toBe(1);
    expect(out.moves).toBe(2);
  });

  it('has no percentage when the earlier price was zero, and never ranks that as a rise', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ canonicalKey: 'started-charging', from: 0, to: 0.075 }),
      row({ canonicalKey: 'doubled', from: 2, to: 4 })
    ]);
    expect(out.moves).toBe(2);
    expect(out.up).toBe(2);
    expect(out.largestRises).toHaveLength(1);
    expect(out.largestRises[0].id).toBe('doubled');
    expect(out.largestRises[0].percent).toBe(100);
  });

  it('ranks rises highest first and falls most negative first', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ canonicalKey: 'a', from: 10, to: 20 }), // +100
      row({ canonicalKey: 'b', from: 10, to: 15 }), // +50
      row({ canonicalKey: 'c', from: 10, to: 5 }), // -50
      row({ canonicalKey: 'd', from: 10, to: 1 }) // -90
    ]);
    expect(out.largestRises.map((m) => m.id)).toEqual(['a', 'b']);
    expect(out.largestFalls.map((m) => m.id)).toEqual(['d', 'c']);
  });

  it('groups moves by year, oldest first', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ detectedOn: '2025-06-01' }),
      row({ detectedOn: '2023-01-01' }),
      row({ detectedOn: '2025-12-31' })
    ]);
    expect(out.years).toEqual([
      { year: '2023', moves: 1 },
      { year: '2025', moves: 2 }
    ]);
  });

  it('names the catalogues, most moves first', () => {
    const out = ledgerPriceIndex(TOTALS, [
      row({ source: 'litellm' }),
      row({ source: 'litellm' }),
      row({ source: 'openrouter-archive' })
    ]);
    expect(out.sources).toEqual([
      { source: 'litellm', moves: 2 },
      { source: 'openrouter-archive', moves: 1 }
    ]);
  });

  it('returns zeros rather than NaN on an empty change list', () => {
    const out = ledgerPriceIndex(
      { readings: 0, identities: 0, providers: 0, firstDay: '', lastDay: '' },
      []
    );
    expect(out.moves).toBe(0);
    expect(out.up).toBe(0);
    expect(out.down).toBe(0);
    expect(out.spanDays).toBe(0);
    expect(Number.isNaN(out.moves)).toBe(false);
  });
});