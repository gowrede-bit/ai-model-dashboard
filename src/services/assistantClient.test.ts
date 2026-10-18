import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  AssistantRequestError,
  askAssistant,
  fetchAssistantHealth,
  fetchAssistantStats,
  logAssistantEvent,
  SEARCH_LOG_DEBOUNCE_MS
} from './assistantClient';

/**
 * The SSE client.
 *
 * The interesting failure is the one that looks like success: frames that straddle `read()`
 * boundaries. A parser that splits each chunk independently drops those frames and the answer
 * arrives with holes in it — the worst possible bug for a streaming answer. The tests feed the
 * same frames split at hostile boundaries and assert the answer comes out whole.
 */

afterEach(() => {
  // `stubGlobal` rather than assigning `globalThis.fetch` directly: `fetch` has the real type,
  // and a partial fake must not have to impersonate a whole Response to satisfy it.
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** A stream body that yields the given string in the given chunk sizes. */
function chunkedBody(text: string, chunkSize: number): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  let offset = 0;
  return new ReadableStream({
    pull(controller) {
      if (offset >= bytes.length) {
        controller.close();
        return;
      }
      controller.enqueue(bytes.slice(offset, offset + chunkSize));
      offset += chunkSize;
    }
  });
}

function sse(events: unknown[]): string {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');
}

function okResponse(text: string, chunkSize = 4096) {
  return {
    ok: true,
    status: 200,
    body: chunkedBody(text, chunkSize)
  };
}

function stubFetch(implementation: () => Promise<unknown>) {
  vi.stubGlobal('fetch', vi.fn(implementation));
}

describe('askAssistant', () => {
  it('delivers every event from a well-framed stream', async () => {
    const events: unknown[] = [];
    stubFetch(async () =>
      okResponse(
        sse([
          { type: 'status', text: 'Thinking…' },
          { type: 'text', text: 'Hello ' },
          { type: 'text', text: 'world.' },
          { type: 'sources', sources: [{ title: 'T', url: 'https://u', snippet: '' }] },
          { type: 'done', toolNames: ['search_catalogue'] },
          { type: 'end', ok: true }
        ])
      )
    );

    await askAssistant(
      { message: 'hi', siteContext: {} },
      { onEvent: (event) => events.push(event) }
    );

    expect(events.map((event) => (event as { type: string }).type)).toEqual([
      'status',
      'text',
      'text',
      'sources',
      'done',
      'end'
    ]);
  });

  it('survives frames split across chunk boundaries', async () => {
    const events: unknown[] = [];
    const body = sse([
      { type: 'text', text: 'The ' },
      { type: 'text', text: 'whole ' },
      { type: 'text', text: 'answer.' },
      { type: 'end', ok: true }
    ]);
    // One byte at a time: every frame boundary is hostile.
    stubFetch(async () => okResponse(body, 1));

    await askAssistant({ message: 'hi', siteContext: {} }, { onEvent: (event) => events.push(event) });

    const text = events
      .filter((event): event is { type: 'text'; text: string } => (event as { type: string }).type === 'text')
      .map((event) => event.text)
      .join('');
    expect(text).toBe('The whole answer.');
  });

  it('keeps the trailing frame when the stream closes without a blank line', async () => {
    const events: unknown[] = [];
    // No trailing \n\n on the last frame.
    const body = `data: ${JSON.stringify({ type: 'text', text: 'tail' })}`;
    stubFetch(async () => okResponse(body));

    await askAssistant({ message: 'hi', siteContext: {} }, { onEvent: (event) => events.push(event) });
    expect(events).toEqual([{ type: 'text', text: 'tail' }]);
  });

  it('skips a malformed frame instead of throwing away the stream', async () => {
    const events: unknown[] = [];
    const body = `data: {not json}\n\ndata: ${JSON.stringify({ type: 'end', ok: true })}\n\n`;
    stubFetch(async () => okResponse(body));

    await askAssistant({ message: 'hi', siteContext: {} }, { onEvent: (event) => events.push(event) });
    expect(events).toEqual([{ type: 'end', ok: true }]);
  });

  it('carries the server’s own message through on an error status', async () => {
    stubFetch(async () => ({
      ok: false,
      status: 429,
      json: async () => ({ message: 'The assistant is limited to 20 questions per hour per connection.' })
    }));

    await expect(
      askAssistant({ message: 'hi', siteContext: {} }, { onEvent: () => {} })
    ).rejects.toThrow('limited to 20 questions');
  });

  it('falls back to a generic line when the error body is not JSON', async () => {
    stubFetch(async () => ({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('not json');
      }
    }));

    const error = await askAssistant({ message: 'hi', siteContext: {} }, { onEvent: () => {} }).catch(
      (err) => err
    );
    expect(error).toBeInstanceOf(AssistantRequestError);
    expect((error as Error).message).toContain('HTTP 500');
  });
});

describe('the small GETs', () => {
  it('fetchAssistantHealth returns the parsed body, or null on failure', async () => {
    stubFetch(async () => ({ ok: true, json: async () => ({ ok: true, configured: true }) }));
    expect(await fetchAssistantHealth()).toEqual({ ok: true, configured: true });

    stubFetch(async () => ({ ok: false }));
    expect(await fetchAssistantHealth()).toBeNull();

    stubFetch(async () => {
      throw new Error('down');
    });
    expect(await fetchAssistantHealth()).toBeNull();
  });

  it('fetchAssistantStats ignores an unsuccessful payload', async () => {
    stubFetch(async () => ({ ok: true, json: async () => ({ ok: false }) }));
    expect(await fetchAssistantStats()).toBeNull();

    stubFetch(async () => ({
      ok: true,
      json: async () => ({ ok: true, totals: { asks: 3, searches: 1 } })
    }));
    expect(await fetchAssistantStats()).toMatchObject({ totals: { asks: 3, searches: 1 } });
  });

  it('logAssistantEvent swallows a network failure — a lost statistic is not a lost answer', async () => {
    stubFetch(async () => {
      throw new Error('down');
    });
    await expect(logAssistantEvent({ type: 'search', query: 'qwen' })).resolves.toBeUndefined();
  });

  it('exports the debounce the App wires into its search box', () => {
    expect(SEARCH_LOG_DEBOUNCE_MS).toBe(1200);
  });
});
