import { describe, it, expect } from 'vitest';
import { drifts, latestPerField, observationDays, FIELD_LABELS, observationLedger } from './catalogueObservations';
import type { Observation } from '../types/catalogue';

const obs = (over: Partial<Observation> = {}): Observation => ({
  at: '2026-10-07',
  modelId: 'm1',
  field: 'contextWindow',
  value: '131072',
  source: 'openrouter:x/y',
  catalogue: '128000',
  ...over
});

describe('the generated observation ledger', () => {
  it('states that it records movement, not state', () => {
    // The scope note is load-bearing: a reader who thinks this is a complete daily record will
    // draw the wrong conclusion from a quiet ledger.
    expect(observationLedger.scope).toContain('changes are appended');
  });

  it('names the vendor in the price fields rather than implying a generic price', () => {
    // A field called `price` would invite reading OpenRouter's listing price as the publisher's.
    expect(Object.keys(FIELD_LABELS)).toContain('openrouterPriceInput');
    expect(Object.keys(FIELD_LABELS)).not.toContain('price');
  });

  it('gives every reading a source and a date', () => {
    for (const o of observationLedger.observations) {
      expect(o.source).toBeTruthy();
      expect(o.at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('drifts', () => {
  it('reports a reading that differs from the catalogue', () => {
    expect(drifts([obs()])).toHaveLength(1);
  });

  it('ignores a reading that agrees with the catalogue', () => {
    expect(drifts([obs({ catalogue: '131072' })])).toEqual([]);
  });

  it('ignores a reading with nothing to compare against', () => {
    // No catalogue value means there is no disagreement to report, only a value we learned.
    expect(drifts([obs({ catalogue: null })])).toEqual([]);
  });

  it('does not report a context window the registry advertises as SMALLER', () => {
    // `contextWindow` is documented as the widest any provider advertises, so a registry
    // advertising less is consistent with that rule rather than a contradiction. Flagging it
    // produced a false row in the browser against a 32K listing beside a 128K claim.
    expect(drifts([obs({ value: '32768', catalogue: '131072' })])).toEqual([]);
  });

  it('does report a context window the registry advertises as WIDER', () => {
    // The site under-reporting the widest advertised window is the real finding.
    const result = drifts([obs({ value: '1048576', catalogue: '245000' })]);
    expect(result).toHaveLength(1);
  });

  it('does not treat a present-and-expected availability as drift', () => {
    // "availability: present" agreeing with a listed model is the normal case. Reporting it would
    // bury the real drifts in noise, which is how a signal gets ignored.
    expect(drifts([obs({ field: 'availability', value: 'present', catalogue: 'listed as current' })]))
      .toEqual([]);
  });

  it('does report an availability that has moved to an expiry', () => {
    const result = drifts([obs({ field: 'availability', value: 'expires 2026-11-01' })]);
    expect(result).toHaveLength(1);
    expect(result[0].observed).toBe('expires 2026-11-01');
  });
});

describe('latestPerField', () => {
  it('keeps only the newest reading per model and field', () => {
    const result = latestPerField([
      obs({ at: '2026-10-06', value: '1' }),
      obs({ at: '2026-10-07', value: '2' }),
      obs({ at: '2026-10-07', field: 'availability', value: 'present' })
    ]);
    expect(result).toHaveLength(2);
    expect(result.find((o) => o.field === 'contextWindow')?.value).toBe('2');
  });
});

describe('observationDays', () => {
  it('lists distinct days newest first', () => {
    expect(observationDays([
      obs({ at: '2026-10-05' }),
      obs({ at: '2026-10-07' }),
      obs({ at: '2026-10-05', modelId: 'm2' })
    ])).toEqual(['2026-10-07', '2026-10-05']);
  });
});
