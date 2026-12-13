import { beforeEach, describe, expect, it, vi } from 'vitest';

const probeGateways = vi.fn();

vi.mock('../gatewayProbe.mjs', () => ({
  probeGateways: (...args) => probeGateways(...args)
}));

const { recordRound } = await import('./statusRecorder.mjs');

/**
 * The status recorder.
 *
 * One round now feeds two stores: the daily snapshot the status page draws, and the append-only
 * round-trip series the dashboard's chart loads. Both must come from the same probes — a history
 * assembled from somewhere else than the measurement would be a decoration.
 */
describe('one round of recording', () => {
  beforeEach(() => {
    probeGateways.mockReset();
  });

  it('feeds the same probes to the snapshot and to the RTT history', async () => {
    probeGateways.mockResolvedValue({
      openai: { latencyMs: 210, httpCode: 200, statusVerified: true, status: 'operational' },
      groq: { latencyMs: null, httpCode: null, statusVerified: false, status: 'unknown', errorMessage: 'timeout' }
    });

    const recorded = [];
    const snapshots = {
      today: () => '2026-11-28',
      record: (entry) => recorded.push(entry)
    };
    const appended = [];
    const rtt = {
      record: (probes) => {
        appended.push(probes);
        return 1;
      },
      prune: () => 0
    };

    const count = await recordRound({
      snapshots,
      rtt,
      targets: { openai: 'https://status.openai.com', groq: 'https://api.groq.com' }
    });

    expect(count).toBe(2);
    expect(recorded).toHaveLength(2);
    expect(appended).toHaveLength(1);
    expect(Object.keys(appended[0])).toEqual(['openai', 'groq']);
  });

  it('records the repeat request beside the first one', async () => {
    // The repeat over the connection the first request opened is the request time an application
    // in steady state sees, so it is stored beside the handshake-inclusive figure rather than
    // replacing it.
    probeGateways.mockResolvedValue({
      openai: {
        latencyMs: 480,
        warmLatencyMs: 198,
        httpCode: 200,
        statusVerified: true,
        status: 'operational'
      }
    });

    const recorded = [];
    const snapshots = {
      today: () => '2026-11-28',
      record: (entry) => recorded.push(entry)
    };

    await recordRound({ snapshots, targets: { openai: 'https://status.openai.com' } });

    expect(recorded).toHaveLength(1);
    expect(recorded[0].latencyMs).toBe(480);
    expect(recorded[0].warmLatencyMs).toBe(198);
  });

  it('does not fail the round when the history is not there', async () => {
    // The history is an addition to the status page, not a condition of it: a server without it
    // must still record the day's states.
    probeGateways.mockResolvedValue({
      openai: { latencyMs: 210, httpCode: 200, statusVerified: true, status: 'operational' }
    });

    const recorded = [];
    const snapshots = {
      today: () => '2026-11-28',
      record: (entry) => recorded.push(entry)
    };

    const count = await recordRound({ snapshots, targets: { openai: 'https://status.openai.com' } });
    expect(count).toBe(1);
    expect(recorded).toHaveLength(1);
  });
});
