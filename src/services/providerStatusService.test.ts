import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  isSlowForReader,
  measureProviderRoundTrips,
  measureRealProviderLatency,
  fetchRealProviderStatuses,
  fetchRealProviderIncidents,
  providerBaselineMs,
  resetProviderBaseline,
  STATUS_FEED_PROVIDERS
} from './providerStatusService';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

const rejectingFetch = (error: unknown = new Error('connection refused')) =>
  vi.fn(async () => {
    throw error;
  });

afterEach(() => {
  vi.unstubAllGlobals();
  // The reader's baseline is deliberately a session-wide window, so each test starts without one.
  resetProviderBaseline();
});

describe('measureRealProviderLatency', () => {
  it('reports the real HTTP status when the response is readable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({}, 200)));

    const probe = await measureRealProviderLatency('groq');

    expect(probe.httpCode).toBe(200);
    expect(probe.statusVerified).toBe(true);
    expect(probe.status).toBe('operational');
    expect(typeof probe.latencyMs).toBe('number');
  });

  it('treats a 401 as a healthy gateway rather than an outage', async () => {
    // An unauthenticated probe being refused is evidence the API is up.
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({}, 401)));

    const probe = await measureRealProviderLatency('groq');

    expect(probe.status).toBe('operational');
    expect(probe.httpCode).toBe(401);
  });

  it('maps 429 to rate_limited and 5xx to down', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({}, 429)));
    expect((await measureRealProviderLatency('groq')).status).toBe('rate_limited');

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({}, 503)));
    expect((await measureRealProviderLatency('groq')).status).toBe('down');
  });

  it('reports no latency at all when neither probe completes', async () => {
    // The regression guard for the fabricated-graph bug. This path used to return the elapsed
    // time to *failure* as a latency — a tidy 25ms for a refused connection — and that value was
    // appended to the sparkline history, so a gateway we could not reach drew a fast-looking
    // point on the chart.
    vi.stubGlobal('fetch', rejectingFetch());

    const probe = await measureRealProviderLatency('groq');

    expect(probe.latencyMs).toBeNull();
    expect(probe.status).toBe('degraded');
    expect(probe.statusVerified).toBe(false);
    expect(probe.httpCode).toBeNull();
  });

  it('reports no latency when the probe times out, and does not call it an outage', async () => {
    const timeout = Object.assign(new Error('timed out'), { name: 'TimeoutError' });
    vi.stubGlobal('fetch', rejectingFetch(timeout));

    const probe = await measureRealProviderLatency('groq');

    // A timeout is not a 4000ms round trip — nothing round-tripped. It is also not evidence of an
    // outage: `down` is reserved for a gateway that answered with a 5xx. A gateway that answered
    // slowly last sweep and not at all within the window this time has not been observed failing.
    expect(probe.latencyMs).toBeNull();
    expect(probe.status).toBe('degraded');
    expect(probe.errorMessage).toContain('4000ms');
  });
});

describe('fetchRealProviderStatuses', () => {
  it('maps the published indicator onto a health status', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ status: { indicator: 'minor' } })));

    const statuses = await fetchRealProviderStatuses();

    expect(statuses.openai).toBe('degraded');
    expect(statuses.anthropic).toBe('degraded');
  });

  it('omits a provider rather than guessing when the indicator is unrecognised', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ status: { indicator: 'weird' } })));

    // An indicator we do not understand is not evidence of health.
    expect(await fetchRealProviderStatuses()).toEqual({});
  });

  it('omits providers whose feed failed, and does not throw', async () => {
    vi.stubGlobal('fetch', rejectingFetch());

    await expect(fetchRealProviderStatuses()).resolves.toEqual({});
  });

  it('only covers the providers with a verified feed', () => {
    expect(STATUS_FEED_PROVIDERS).toEqual(['openai', 'anthropic', 'cohere', 'minimax']);
  });
});

describe('fetchRealProviderIncidents', () => {
  const incidentPayload = {
    incidents: [
      {
        id: 'abc',
        name: 'Elevated error rates',
        status: 'investigating',
        impact: 'major',
        created_at: '2026-09-26T10:00:00Z',
        incident_updates: [
          { body: '<p>We are investigating.</p>' },
          { body: '<p>Initial report.</p>' }
        ]
      }
    ]
  };

  it('maps a real feed incident and marks it live', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(incidentPayload)));

    const incidents = await fetchRealProviderIncidents();
    const first = incidents.find((i) => i.id === 'openai-abc');

    expect(first).toBeDefined();
    expect(first?.source).toBe('live');
    expect(first?.severity).toBe('major');
    expect(first?.status).toBe('investigating');
    // Update bodies are HTML on the wire; the tags must not reach the UI.
    expect(first?.errorMessage).toBe('We are investigating.');
    expect(first?.title).toBe('OpenAI: Elevated error rates');
  });

  it('never hardcodes affected model ids', async () => {
    // The old implementation shipped ids like `o1-mini` and `zen-coder-v2`, which no longer
    // exist. The banner resolves the affected model from providerId instead.
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(incidentPayload)));

    for (const incident of await fetchRealProviderIncidents()) {
      expect(incident.affectedModelIds, incident.id).toEqual([]);
    }
  });

  it('returns a resolved all-clear placeholder when no feed reports anything', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ incidents: [] })));

    const incidents = await fetchRealProviderIncidents();

    expect(incidents).toHaveLength(1);
    expect(incidents[0].id).toBe('live-all-systems-operational');
    expect(incidents[0].status).toBe('resolved');
  });
});

/**
 * Feed the reader's baseline the way a sweep would: through the probe itself.
 */
async function recordSample(providerId: Parameters<typeof measureRealProviderLatency>[0], latencyMs: number) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, latencyMs));
      return jsonResponse({}, 200);
    })
  );
  await measureRealProviderLatency(providerId);
}

describe('the reader\u2019s own baseline', () => {
  it('has no opinion until there is enough history', () => {
    expect(providerBaselineMs('groq')).toBeNull();
    // With no baseline the old constant stands in, so nothing changes for a first-time reader.
    expect(isSlowForReader('groq', 1500)).toBe(true);
    expect(isSlowForReader('groq', 300)).toBe(false);
  });

  it('judges a reading against this reader\u2019s own normal, not a constant', async () => {
    // Eight readings of 100 ms is a normal path of 100 ms. A fixed 1200 ms threshold would call
    // this gateway healthy at 900 ms; the reader\u2019s own history says that is nine times slower
    // than normal for them.
    for (let i = 0; i < 8; i += 1) {
      await recordSample('groq', 100);
    }
    const baseline = providerBaselineMs('groq');
    expect(baseline).not.toBeNull();
    expect(baseline as number).toBeGreaterThanOrEqual(100);
    expect(baseline as number).toBeLessThan(200);
    expect(isSlowForReader('groq', 900)).toBe(true);
    expect(isSlowForReader('groq', 120)).toBe(false);
  });
});

describe('measureProviderRoundTrips', () => {
  it('reports the first request and a repeat over the open connection', async () => {
    const calls: number[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls.push(Date.now());
        return jsonResponse({}, 200);
      })
    );

    const probe = await measureProviderRoundTrips('groq');

    expect(calls.length).toBe(2);
    expect(typeof probe.latencyMs).toBe('number');
    expect(typeof probe.warmLatencyMs).toBe('number');
  });

  it('repeats the same kind of request it made first', async () => {
    // The repeat has to go down the same path as the first request. A first request that could
    // read the status code followed by an opaque repeat would be measuring two different things
    // and calling the second one "the same request, warmer".
    const modes: Array<string | undefined> = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: unknown, init?: RequestInit) => {
        modes.push(init?.mode);
        return jsonResponse({}, 200);
      })
    );

    await measureProviderRoundTrips('groq');

    expect(modes.length).toBe(2);
    expect(modes[0]).toBe(modes[1]);
  });

  it('finishes the first response, so the repeat can use the connection', async () => {
    // A response whose body is cancelled mid-stream cannot go back into the connection pool, so
    // the next request would open a new connection and pay the handshake again — a warm figure
    // that was not warm.
    const responses: Response[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        const response = jsonResponse({}, 200);
        responses.push(response);
        return response;
      })
    );

    await measureProviderRoundTrips('groq');

    // The first response is read to the end by the probe itself; the second is cancelled, which
    // is fine because it is the last request of the measurement.
    expect(responses[0].bodyUsed).toBe(true);
  });

  it('keeps the first reading when the repeat does not complete', async () => {
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        call += 1;
        if (call === 2) throw new Error('connection reset');
        return jsonResponse({}, 200);
      })
    );

    const probe = await measureProviderRoundTrips('groq');

    expect(typeof probe.latencyMs).toBe('number');
    expect(probe.warmLatencyMs).toBeNull();
  });
});
