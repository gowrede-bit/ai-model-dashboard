import { describe, it, expect } from 'vitest';
import {
  latencyOf,
  throughputOf,
  ttftOf,
  comparableThroughput,
  priceLabel,
  rateLimitLabel,
  rateLimitDetail,
  rttSummaryOf,
  rttSummaryLabel,
  rttSeriesOf,
  rttValuesOf,
  rttTimesOf,
  formatSpan,
  isFreeToCall,
  MIN_RTT_SAMPLES_FOR_SUMMARY
} from './metricSelectors';
import { makeModel, makeProbedModel, makeRegistryModel, makeRttSamples } from '../test/makeModel';

describe('metricSelectors', () => {
  describe('before any probe', () => {
    const fresh = makeModel();

    it('reports latency as unavailable rather than a ballpark figure', () => {
      // The catalogue used to carry hand-written latency numbers that rendered with the same
      // weight as a measurement. Nothing has been observed here, so the honest answer is null.
      expect(latencyOf(fresh)).toEqual({ value: null, source: 'unavailable' });
    });

    it('reports throughput as unavailable', () => {
      expect(throughputOf(fresh)).toEqual({ value: null, source: 'unavailable' });
    });

    it('reports TTFT as unavailable rather than inventing a figure', () => {
      expect(ttftOf(fresh)).toEqual({ value: null, source: 'unavailable' });
    });
  });

  describe('after a reachability probe', () => {
    const probed = makeProbedModel(143);

    it('promotes latency to a live measurement', () => {
      expect(latencyOf(probed)).toEqual({ value: 143, source: 'live' });
    });

    it('still reports TTFT as unavailable', () => {
      // A gateway ping cannot observe time-to-first-token. This is the regression guard for
      // the original bug, where TTFT was fabricated as `RTT × 0.72` and displayed as measured.
      expect(ttftOf(probed)).toEqual({ value: null, source: 'unavailable' });
    });

    it('still reports throughput as unavailable', () => {
      // Reachability says nothing about generation speed, and there is no longer a ballpark
      // figure to fall back to. Unmeasured means unmeasured.
      expect(throughputOf(probed)).toEqual({ value: null, source: 'unavailable' });
    });
  });

  describe('after a real inference call', () => {
    const measured = makeModel(
      { id: 'measured' },
      { latencyMs: 210, ttftMs: 118, tokensPerSec: 96, probed: true }
    );

    it('reports TTFT as live once it has actually been observed', () => {
      expect(ttftOf(measured)).toEqual({ value: 118, source: 'live' });
    });

    it('reports measured throughput as live', () => {
      expect(throughputOf(measured)).toEqual({ value: 96, source: 'live' });
    });
  });

  describe('comparableThroughput', () => {
    it('returns the measured value when there is one', () => {
      expect(comparableThroughput(makeModel({}, { tokensPerSec: 240 }))).toBe(240);
    });

    it('returns null when nothing has been measured', () => {
      // Returning null rather than a stand-in keeps unprobed models out of throughput
      // comparisons entirely, instead of ranking them on a number nobody took.
      expect(comparableThroughput(makeModel())).toBeNull();
    });

    it('does not treat a measured zero as missing', () => {
      // ?? rather than || — a genuinely measured 0 must not silently become null.
      expect(comparableThroughput(makeModel({}, { tokensPerSec: 0 }))).toBe(0);
    });
  });

  describe('priceLabel', () => {
    const priced = (
      input?: number,
      output?: number,
      source: 'publisher' | 'gateway' = 'publisher'
    ) =>
      makeModel({
        pricing: {
          freeTier: false,
          freeTierDescription: '',
          inputPerMillion: input,
          outputPerMillion: output,
          priceSource: source
        }
      });

    it('renders both halves when the publisher states them', () => {
      expect(priceLabel(priced(0.15, 0.6))).toBe('$0.15 in / $0.6 out per 1M');
    });

    it('does not qualify a publisher price', () => {
      expect(priceLabel(priced(3, 15))).not.toContain('gateway');
    });

    it('qualifies a gateway listing so it cannot read as the publisher rate', () => {
      // An aggregator sets its own margin. Before this, both provenances rendered with
      // identical wording, so a gateway figure looked like the vendor's published price.
      expect(priceLabel(priced(0.15, 0.6, 'gateway'))).toBe(
        '$0.15 in / $0.6 out per 1M (gateway listing)'
      );
    });

    it('reports Not published when neither half is stated, whatever the source', () => {
      expect(priceLabel(priced(undefined, undefined))).toBe('Not published');
      // Nothing was published, so there is nothing to qualify. "Not published (gateway
      // listing)" would imply a price exists and merely came from elsewhere.
      expect(priceLabel(priced(undefined, undefined, 'gateway'))).toBe('Not published');
    });

    it('states which half is missing rather than implying a zero', () => {
      expect(priceLabel(priced(0.5, undefined))).toBe('$0.5 in per 1M · output not published');
      expect(priceLabel(priced(undefined, 2))).toBe('input not published · $2 out per 1M');
    });

    it('qualifies a partial gateway listing too', () => {
      expect(priceLabel(priced(0.5, undefined, 'gateway'))).toBe(
        '$0.5 in per 1M · output not published (gateway listing)'
      );
    });

    it('labels a registry-discovered model as a gateway listing', () => {
      // The end-to-end case: a model merged in from OpenRouter's registry.
      expect(priceLabel(makeRegistryModel())).toContain('(gateway listing)');
    });

    it('labels a curated catalogue entry as a publisher price', () => {
      expect(priceLabel(makeModel())).not.toContain('gateway listing');
    });
  });

  describe('rateLimitLabel', () => {
    it('says the limit is not published rather than claiming it is unlimited', () => {
      // Registry-sourced models carry no rate limits at all, and the UI used to render that
      // absence as "Unlimited" — a claim the data does not support.
      expect(rateLimitLabel(makeModel())).toBe('Not published');
    });

    it('formats the limits that are actually present', () => {
      const model = makeModel({ rateLimits: { rpm: 30, tpm: 6000 } });
      expect(rateLimitLabel(model)).toBe('30 RPM · 6,000 TPM');
    });

    it('includes a daily limit when one is present', () => {
      const model = makeModel({ rateLimits: { rpm: 20, rpd: 14400 } });
      expect(rateLimitLabel(model)).toBe('20 RPM · 14,400 RPD');
    });

    it('never claims unlimited, whatever the shape of the data', () => {
      for (const rateLimits of [{}, { rpm: 0 }, { notes: 'unmetered' }]) {
        expect(rateLimitLabel(makeModel({ rateLimits }))).not.toMatch(/unlimited/i);
      }
    });
  });

  describe('rateLimitDetail', () => {
    it('omits RPM, which the headline above it already shows', () => {
      // Otherwise the same figure appears twice and reads as two separate limits.
      const model = makeModel({ rateLimits: { rpm: 50, tpm: 160000 } });
      expect(rateLimitDetail(model)).toBe('160,000 TPM');
      expect(rateLimitDetail(model)).not.toContain('RPM');
    });

    it('includes a daily limit when there is one', () => {
      const model = makeModel({ rateLimits: { rpm: 20, rpd: 14400, tpm: 6000 } });
      expect(rateLimitDetail(model)).toBe('14,400 RPD · 6,000 TPM');
    });

    it('says so plainly when nothing else is published', () => {
      expect(rateLimitDetail(makeModel({ rateLimits: { rpm: 50 } }))).toBe(
        'No other limit published'
      );
    });

    it('prefers a published note when there is one', () => {
      const model = makeModel({ rateLimits: { rpm: 50, notes: 'Unmetered during beta' } });
      expect(rateLimitDetail(model)).toBe('Unmetered during beta');
    });
  });

  /**
   * The client holds `RTT_HISTORY_LIMIT` samples per provider and used to show only the newest
   * one — a single draw from a distribution already in memory. These pin the distribution, and
   * the floor below which there is no distribution to describe.
   */
  describe('rttSummaryOf', () => {
    const withSamples = (values: number[]) =>
      makeModel({}, { rttHistory: makeRttSamples(values), probed: true });

    it('refuses to summarise fewer than three readings', () => {
      // One reading summarised as a median and a p95 would be the same number printed twice, and
      // would read as a stable gateway. It is not a distribution and must not be dressed as one.
      expect(rttSummaryOf(withSamples([]))).toBeNull();
      expect(rttSummaryOf(withSamples([210]))).toBeNull();
      expect(rttSummaryOf(withSamples([210, 240]))).toBeNull();
      expect(MIN_RTT_SAMPLES_FOR_SUMMARY).toBe(3);
    });

    it('summarises at exactly the floor', () => {
      const summary = rttSummaryOf(withSamples([100, 200, 300]));
      expect(summary).toMatchObject({ median: 200, p95: 300, count: 3 });
    });

    it('takes the middle of an odd sample rather than an average', () => {
      expect(rttSummaryOf(withSamples([500, 100, 300, 200, 400]))?.median).toBe(300);
    });

    it('averages the two middles of an even sample', () => {
      expect(rttSummaryOf(withSamples([100, 200, 300, 400]))?.median).toBe(250);
    });

    it('rounds a fractional median to a whole millisecond', () => {
      // A round trip is a whole number of milliseconds; a median of 201.5ms is not a reading
      // anyone took.
      expect(rttSummaryOf(withSamples([100, 200, 201, 400]))?.median).toBe(201);
    });

    it('reports p95 by nearest rank, never by interpolating between two readings', () => {
      // With 20 samples the 95th percentile is the 19th value. Interpolation would invent a round
      // trip nobody observed, which is the failure this whole module exists to prevent.
      const samples = Array.from({ length: 20 }, (_, index) => (index + 1) * 10);
      const summary = rttSummaryOf(withSamples(samples));
      expect(summary?.p95).toBe(190);
      expect(samples).toContain(summary?.p95);
    });

    it('equals the maximum on a small sample, and says how small', () => {
      // True rather than convenient: on three readings the 95th percentile *is* the largest. The
      // count is what stops that being read as a robust outlier figure.
      const summary = rttSummaryOf(withSamples([80, 120, 900]));
      expect(summary?.p95).toBe(900);
      expect(summary?.count).toBe(3);
    });

    it('states the real elapsed span, because a sparkline cannot be read to the minute', () => {
      // The axis is proportional to time, so the shape itself now tells a burst from a sweep —
      // but it carries no tick labels. The span is the number that says how much time it covers.
      const burst = makeModel({}, {
        rttHistory: makeRttSamples([100, 200, 300], 'manual', 200),
        probed: true
      });
      const swept = withSamples([100, 200, 300]);

      expect(rttSummaryOf(burst)?.spanMs).toBe(400);
      expect(rttSummaryOf(swept)?.spanMs).toBe(26_500);
    });

    it('reports no span when every reading shares one timestamp', () => {
      const together = makeModel({}, {
        rttHistory: makeRttSamples([100, 200, 300], 'sweep', 0),
        probed: true
      });
      expect(rttSummaryOf(together)?.spanMs).toBeNull();
    });

    it('drops non-finite samples instead of letting one poison the summary', () => {
      const summary = rttSummaryOf(withSamples([100, Number.NaN, 200, 300, Number.POSITIVE_INFINITY]));
      expect(summary).toMatchObject({ median: 200, p95: 300, count: 3 });
    });

    it('does not reorder the samples it was given', () => {
      const history = makeRttSamples([300, 100, 200]);
      rttSummaryOf(makeModel({}, { rttHistory: history }));
      expect(history.map((entry) => entry.value)).toEqual([300, 100, 200]);
    });

    it('words the summary with its count and span, so both can be judged', () => {
      expect(rttSummaryLabel(withSamples([100, 200, 300]))).toBe(
        'median 200ms · p95 300ms · n=3 · over 27s'
      );
    });

    it('gives no label when there is nothing to summarise', () => {
      expect(rttSummaryLabel(withSamples([210]))).toBeNull();
      expect(rttSummaryLabel(makeModel())).toBeNull();
    });
  });

  /**
   * The chart's inputs. Values and times must describe the same readings — a value plotted
   * against another reading's timestamp moves the point without changing what the shape means,
   * and the error is invisible because the picture still looks plausible.
   */
  describe('rttSeriesOf', () => {
    it('exposes the readings as values and times that line up index for index', () => {
      const history = makeRttSamples([100, 200, 300]);
      const model = makeModel({}, { rttHistory: history, probed: true });

      expect(rttValuesOf(model)).toEqual([100, 200, 300]);
      expect(rttTimesOf(model)).toEqual(history.map((sample) => sample.at));
      expect(rttSeriesOf(model)).toEqual(
        history.map((sample) => ({ at: sample.at, value: sample.value }))
      );
    });

    it('drops an unplottable reading from the values and the times together', () => {
      const model = makeModel({}, {
        rttHistory: [
          { at: 1000, value: 100, source: 'sweep' },
          { at: Number.NaN, value: 200, source: 'sweep' },
          { at: 3000, value: Number.NaN, source: 'sweep' },
          { at: 4000, value: 400, source: 'sweep' }
        ],
        probed: true
      });

      expect(rttValuesOf(model)).toEqual([100, 400]);
      expect(rttTimesOf(model)).toEqual([1000, 4000]);
    });

    it('gives an empty series rather than a partly-plotted one when nothing was measured', () => {
      expect(rttSeriesOf(makeModel())).toEqual([]);
      expect(rttTimesOf(makeModel())).toEqual([]);
    });
  });

  describe('formatSpan', () => {
    it('reads in the unit a person would use', () => {
      expect(formatSpan(400)).toBe('400ms');
      expect(formatSpan(600)).toBe('600ms');
      expect(formatSpan(1500)).toBe('1.5s');
      expect(formatSpan(26_500)).toBe('27s');
      expect(formatSpan(120_000)).toBe('2.0 min');
      expect(formatSpan(600_000)).toBe('10 min');
      expect(formatSpan(7_200_000)).toBe('2.0 h');
    });
  });

  /**
   * The gate on the batch measurement action, which runs one real call per model. Anything that
   * slips through here spends the user's money without them choosing which model to spend it on.
   */
  describe('isFreeToCall', () => {
    const priced = (inputPerMillion: number | undefined, outputPerMillion: number | undefined) =>
      makeModel({
        pricing: {
          freeTier: false,
          freeTierDescription: 'test',
          inputPerMillion,
          outputPerMillion,
          priceSource: 'publisher'
        }
      });

    it('is true only when both published prices are exactly zero', () => {
      expect(isFreeToCall(priced(0, 0))).toBe(true);
      expect(isFreeToCall(priced(0, 0.6))).toBe(false);
      expect(isFreeToCall(priced(0.15, 0))).toBe(false);
      expect(isFreeToCall(priced(0.15, 0.6))).toBe(false);
    });

    it('does not treat an unpublished price as free', () => {
      // The rule this module exists for: "we do not know what this costs" must never be read as
      // "it costs nothing". A batch of real calls is exactly where that mistake costs money.
      expect(isFreeToCall(priced(undefined, undefined))).toBe(false);
      expect(isFreeToCall(priced(0, undefined))).toBe(false);
      expect(isFreeToCall(priced(undefined, 0))).toBe(false);
    });

    it('does not treat a free tier as a free call', () => {
      // A free *tier* is a plan, not a per-call price — calls beyond the allowance bill.
      const freemium = makeModel({
        freeTierType: 'Free Daily Quota',
        pricing: {
          freeTier: true,
          freeTierDescription: 'Free daily quota',
          inputPerMillion: 0.5,
          outputPerMillion: 1.5,
          priceSource: 'publisher'
        }
      });
      expect(isFreeToCall(freemium)).toBe(false);
    });
  });
});
