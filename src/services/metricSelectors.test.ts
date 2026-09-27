import { describe, it, expect } from 'vitest';
import {
  latencyOf,
  throughputOf,
  ttftOf,
  comparableThroughput,
  rateLimitLabel,
  rateLimitDetail
} from './metricSelectors';
import { makeModel, makeProbedModel } from '../test/makeModel';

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
});
