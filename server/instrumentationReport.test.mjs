import { describe, expect, it } from 'vitest';

import { buildInstrumentationReport, targetState } from './instrumentationReport.mjs';

/**
 * The report of what this deployment can and cannot measure.
 *
 * The thing it must never do is say less than the truth: a target that was refused and a target
 * that was never called are different facts, and a reader is owed the provider's own words.
 */
describe('the instrumentation report', () => {
  it('counts what each instrument has measured', () => {
    const report = buildInstrumentationReport({
      rtt: {
        gateways: {
          openrouter: [{ at: '2026-11-28T06:00:00.000Z', ms: 412 }],
          groq: [{ at: '2026-11-28T06:00:00.000Z', ms: 120 }]
        },
        oldestAt: '2026-10-29T21:58:14.293Z',
        newestAt: '2026-11-28T06:00:00.000Z'
      },
      inference: {
        samples: {
          'groq-gpt-oss-120b': [
            { at: '2026-11-28T06:00:00.000Z', ttftMs: 531, tokensPerSec: 607 },
            { at: '2026-11-28T06:30:00.000Z', ttftMs: 730, tokensPerSec: 608 }
          ]
        },
        oldestAt: '2026-11-28T06:00:00.000Z',
        newestAt: '2026-11-28T06:30:00.000Z'
      },
      outcomes: {
        'groq-gpt-oss-120b': { status: 'measured', reason: 'ttft 730ms, 608 t/s', at: '2026-11-28T06:30:00.000Z' }
      }
    });

    expect(report.gateway.gateways).toBe(2);
    expect(report.gateway.readings).toBe(2);
    expect(report.generation.models).toBe(1);
    expect(report.generation.readings).toBe(2);
    expect(report.generation.measured[0]).toEqual({
      id: 'groq-gpt-oss-120b',
      readings: 2,
      latestAt: '2026-11-28T06:30:00.000Z',
      ttftMs: 730,
      tokensPerSec: 608
    });
    expect(report.counts.measured).toBe(1);
  });

  it('keeps a null speed null rather than inventing one', () => {
    const report = buildInstrumentationReport({
      inference: {
        samples: {
          'a-model': [{ at: '2026-11-28T06:00:00.000Z', ttftMs: 531, tokensPerSec: null }]
        }
      }
    });

    expect(report.generation.measured[0].tokensPerSec).toBeNull();
    expect(report.generation.measured[0].ttftMs).toBe(531);
  });

  it('reports every target, including the ones with no number', () => {
    const report = buildInstrumentationReport({
      outcomes: {
        'or-a:free': { status: 'refused', reason: 'HTTP 429: free-models-per-day', at: '2026-11-28T06:00:00.000Z' },
        'or-b:free': { status: 'no_key', reason: 'no key for zhipu on this machine' },
        'or-c:free': { status: 'retired', reason: 'This model is unavailable for free' }
      }
    });

    expect(report.targets).toHaveLength(3);
    expect(report.counts).toEqual({ refused: 1, no_key: 1, retired: 1 });
    // The provider's own words, not a summary of them.
    expect(report.targets[0].reason).toContain('free-models-per-day');
  });

  it('is empty, not broken, when nothing has been measured', () => {
    const report = buildInstrumentationReport();

    expect(report.gateway.gateways).toBe(0);
    expect(report.generation.models).toBe(0);
    expect(report.targets).toEqual([]);
    expect(report.counts).toEqual({});
  });

  it('names each state in one word', () => {
    expect(targetState('measured')).toBe('measured');
    expect(targetState('refused')).toBe('refused');
    expect(targetState('no_key')).toBe('no key');
    expect(targetState('retired')).toBe('retired');
    expect(targetState('skipped')).toBe('skipped');
    expect(targetState('something-new')).toBe('unknown');
  });
});
