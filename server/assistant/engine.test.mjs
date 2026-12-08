import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeHistory, fitMessagesToBudget, runAssistantTurn } from './engine.mjs';

/**
 * The turn loop, driven by a stubbed `fetch`.
 *
 * The engine is the one piece that spends money and decides what the page does, so the tests pin
 * its contract rather than its provider: a tool round feeds the answer, a UI action reaches the
 * event stream exactly once, a malformed tool argument becomes an error result instead of a
 * crash, and the iteration cap closes the turn instead of looping forever.
 *
 * The stub speaks Anthropic's SSE dialect because that is the protocol with the most moving
 * parts (content blocks, partial_json accumulation); `providers.mjs` covers the wire parsing and
 * `routes.test.mjs` runs the whole HTTP surface.
 */

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.restoreAllMocks();
});

/** An Anthropic-shaped SSE body from a list of typed events. */
function sseBody(events) {
  const frames = events.map((event, index) => ({
    index,
    type: event.type,
    delta: event.delta ?? null,
    content_block: event.content_block ?? null,
    message: event.message ?? null
  }));
  return frames
    .map((frame) => `event: ${frame.type}\ndata: ${JSON.stringify(frame)}\n\n`)
    .join('');
}

function stubFetchOnce(...responses) {
  let call = 0;
  globalThis.fetch = vi.fn(async () => ({
    ok: true,
    status: 200,
    body: new Response(sseBody(responses[Math.min(call++, responses.length - 1)])).body
  }));
}

/** Minimal catalogue and web stubs — the tools' real behaviour is tested in their own files. */
const catalog = {
  digest: { entries: [] },
  search: vi.fn(() => [{ id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder' }]),
  find: vi.fn(() => null)
};
const web = {
  search: vi.fn(async () => ({ provider: 'duckduckgo', results: [{ title: 'T', url: 'https://u', snippet: 's' }] })),
  fetchPage: vi.fn(async () => ({ ok: true, url: 'https://u', text: 'page' }))
};

function baseOptions(overrides = {}) {
  return {
    config: { provider: 'anthropic', apiKey: 'test', model: 'claude-test' },
    catalog,
    web,
    siteContext: { tab: 'catalog' },
    history: [],
    message: 'Which free model is best for coding?',
    onEvent: vi.fn(),
    signal: new AbortController().signal,
    ...overrides
  };
}

describe('normalizeHistory', () => {
  it('keeps only user/assistant text messages, newest last', () => {
    const history = normalizeHistory([
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: 'hello' },
      { role: 'tool', content: 'ignored' },
      { role: 'user', content: '' },
      { role: 'user', content: 'ok' }
    ]);
    expect(history).toEqual([
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: 'hello' },
      { role: 'user', content: 'ok' }
    ]);
  });

  it('clips a very long message', () => {
    const [message] = normalizeHistory([{ role: 'user', content: 'x'.repeat(5000) }]);
    expect(message.content).toHaveLength(1000);
  });
});

describe('runAssistantTurn', () => {
  it('runs a tool round, streams the answer, and emits the sources it used', async () => {
    stubFetchOnce(
      // Round 1: the model calls search_catalogue.
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'search_catalogue' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"query":"free coding"}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      // Round 2: the answer, with no further tool calls.
      [
        { type: 'content_block_start', content_block: { type: 'text' } },
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Qwen 2.5 Coder ' } },
        { type: 'content_block_delta', delta: { type: 'text_delta', text: '32B is the pick.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const events = [];
    const outcome = await runAssistantTurn(
      baseOptions({ onEvent: (event) => events.push(event) })
    );

    expect(catalog.search).toHaveBeenCalledTimes(1);
    expect(outcome.text).toBe('Qwen 2.5 Coder 32B is the pick.');
    expect(outcome.toolNames).toEqual(['search_catalogue']);

    // Text arrived as deltas, in order, not one lump at the end.
    const deltas = events.filter((event) => event.type === 'text').map((event) => event.text);
    expect(deltas).toEqual(['Qwen 2.5 Coder ', '32B is the pick.']);

    // The tool result carried the search's provenance through — no quote of an unread number.
    const secondRoundBody = JSON.parse(globalThis.fetch.mock.calls[1][1].body);
    const toolResult = secondRoundBody.messages.at(-1).content.find((block) => block.type === 'tool_result');
    expect(JSON.parse(toolResult.content)).toEqual({
      matchCount: 1,
      matches: [{ id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder' }]
    });
  });

  it('answers a history question from the evidence graph, with the stores it was given', async () => {
    const recordedAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recordedDay = recordedAt.slice(0, 10);
    const stores = {
      catalogue: async () => ({
        entries: [
          {
            id: 'qwen-2.5-coder-32b',
            name: 'Qwen 2.5 Coder 32B',
            shortName: 'qwen-coder',
            provider: 'Qwen',
            providerId: 'qwen',
            servingProvider: 'GroqCloud',
            gatewayId: 'groq',
            category: 'coding',
            lifecycle: 'active',
            contextWindow: 131072,
            inputPerMillion: 0,
            outputPerMillion: 0,
            priceSource: 'publisher',
            source: { url: 'https://groq.com/pricing', readAt: recordedAt }
          }
        ]
      }),
      queryHistory: vi.fn(() => ({ ok: false, reason: 'no_ledger_identity' })),
      rttHistory: vi.fn(() => ({
        gateways: { groq: [{ at: recordedAt, ms: 90 }] },
        sampleCount: 1,
        oldestAt: recordedAt,
        newestAt: recordedAt
      })),
      statusHistory: vi.fn(
        () =>
          new Map([
            ['groq', [{ day: recordedDay, status: 'operational', latencyMs: 90, httpCode: 200 }]]
          ])
      ),
      inferenceHistory: vi.fn(() => ({ samples: {} }))
    };
    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'evidence_graph' } },
        {
          type: 'content_block_delta',
          delta: { type: 'input_json_delta', partial_json: '{"modelId":"qwen-2.5-coder-32b","days":7}' }
        },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'It answered in 90 ms.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const outcome = await runAssistantTurn(baseOptions({ stores }));

    expect(outcome.text).toBe('It answered in 90 ms.');
    expect(outcome.toolNames).toEqual(['evidence_graph']);
    const secondRoundBody = JSON.parse(globalThis.fetch.mock.calls[1][1].body);
    const toolResult = secondRoundBody.messages.at(-1).content.find((block) => block.type === 'tool_result');
    const graph = JSON.parse(toolResult.content);
    expect(graph.ok).toBe(true);
    expect(graph.listings[0]).toMatchObject({
      gatewayId: 'groq',
      price: { input: 0, output: 0, sourceUrl: 'https://groq.com/pricing', readAt: recordedAt }
    });
    expect(graph.latency).toMatchObject({ count: 1, latestMs: 90 });
    expect(graph.statuses).toEqual([
      { gatewayId: 'groq', day: recordedDay, status: 'operational', latencyMs: 90, httpCode: 200 }
    ]);
    expect(stores.queryHistory).toHaveBeenCalledWith('qwen-2.5-coder-32b', { days: 7 });
  });

  it('emits a validated UI action exactly once, and never executes it', async () => {
    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'show_model' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"modelId":"qwen-2.5-coder-32b"}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Opened it.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const events = [];
    const outcome = await runAssistantTurn(baseOptions({ onEvent: (event) => events.push(event) }));

    const actions = events.filter((event) => event.type === 'action');
    expect(actions).toHaveLength(1);
    expect(actions[0].action).toEqual({ type: 'show_model', modelId: 'qwen-2.5-coder-32b' });
    expect(outcome.actions).toEqual([{ type: 'show_model', modelId: 'qwen-2.5-coder-32b' }]);
  });

  it('lets two different filters through, and drops only an exact repeat', async () => {
    // The regression this pins, found live: a second `set_filter` in the same answer looked
    // identical to the first to a guard that compared type plus `modelId` — both absent for a
    // filter — so it was swallowed while the model was told "already done". The answer then
    // promised a grid it had not actually filtered.
    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 't1', name: 'set_filter' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"field":"category","value":"coding"}' } },
        { type: 'content_block_stop' },
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 't2', name: 'set_filter' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"field":"freeTier","value":"100% Free"}' } },
        { type: 'content_block_stop' },
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 't3', name: 'set_filter' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"field":"freeTier","value":"100% Free"}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Filtered to those.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const events = [];
    const outcome = await runAssistantTurn(baseOptions({ onEvent: (event) => events.push(event) }));

    // Both distinct filters reach the browser, in the order the model asked for them; the third
    // call is the same filter again and is dropped, which is the guard's real job.
    expect(events.filter((event) => event.type === 'action').map((event) => event.action)).toEqual([
      { type: 'set_filter', field: 'category', value: 'coding' },
      { type: 'set_filter', field: 'freeTier', value: '100% Free' }
    ]);
    expect(outcome.actions).toHaveLength(2);
  });

  it('drops a malformed action and tells the model why', async () => {
    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'show_model' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"modelId":""}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'That id was not usable.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const events = [];
    const outcome = await runAssistantTurn(baseOptions({ onEvent: (event) => events.push(event) }));

    expect(events.filter((event) => event.type === 'action')).toHaveLength(0);
    expect(outcome.actions).toEqual([]);

    // The model was told its action was refused, not silently ignored.
    const secondRoundBody = JSON.parse(globalThis.fetch.mock.calls[1][1].body);
    const toolResult = secondRoundBody.messages.at(-1).content.find((block) => block.type === 'tool_result');
    expect(JSON.parse(toolResult.content).error).toBe('invalid_action');
  });

  it('caps the tool rounds instead of spending forever', async () => {
    // Every round calls search_catalogue again — a model that never stops researching.
    stubFetchOnce([
      { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'search_catalogue' } },
      { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"query":"again"}' } },
      { type: 'content_block_stop' },
      { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
      { type: 'message_stop' }
    ]);

    const outcome = await runAssistantTurn(baseOptions());
    // One assistant turn plus MAX_TOOL_ROUNDS tool rounds.
    expect(globalThis.fetch).toHaveBeenCalledTimes(4);
    expect(outcome.text).toMatch(/ran out of research steps/);
  });

  it('reports a missing digest to the model as an error result, not an empty answer', async () => {    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_1', name: 'search_catalogue' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"query":"x"}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'The catalogue is unavailable.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const outcome = await runAssistantTurn(
      baseOptions({ catalog: { digest: null, search: catalog.search, find: catalog.find } })
    );
    expect(outcome.text).toBe('The catalogue is unavailable.');
    expect(catalog.search).not.toHaveBeenCalled();
  });

  it('sends the system prompt — with the site context — on the OpenAI-compatible path too', async () => {
    // Regression, measured 2026-10-18: the OpenAI path built its request without the system
    // message, so the honesty rules and the entire site context never reached the model on that
    // rail. The Anthropic path had it; this asserts the other one does.
    stubFetchOnce([
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'ok' } },
      { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
      { type: 'message_stop' }
    ]);

    await runAssistantTurn(
      baseOptions({
        config: { provider: 'groq', apiKey: 'test', model: 'qwen/qwen3.8-27b', baseUrl: 'https://api.groq.com/openai/v1' },
        siteContext: { tab: 'playground', previewedModel: { name: 'Some Model' } }
      })
    );

    const body = JSON.parse(globalThis.fetch.mock.calls[0][1].body);
    expect(body.messages[0].role).toBe('system');
    expect(body.messages[0].content).toContain('Some Model');
    expect(body.messages[0].content).toContain('AI Model Pulse Assistant');
    // And the user question is still the last message.
    expect(body.messages.at(-1)).toEqual({
      role: 'user',
      content: 'Which free model is best for coding?'
    });
  });

  it('drops earlier turns before sending, so the provider never sees a body it refuses', async () => {
    // Six turns of history against a 1,200-token budget: with the prompt and the tool
    // declarations already over it, every earlier turn has to go. What must survive is the
    // question — and the request must actually go out, not be refused as too large.
    const history = Array.from({ length: 6 }, (_, index) => ({
      role: index % 2 === 0 ? 'user' : 'assistant',
      content: 'x'.repeat(300)
    }));

    stubFetchOnce([
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'ok' } },
      { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
      { type: 'message_stop' }
    ]);

    const log = vi.fn();
    const outcome = await runAssistantTurn(
      baseOptions({
        history,
        log,
        config: {
          provider: 'anthropic',
          apiKey: 'test',
          model: 'claude-test',
          inputBudgetTokens: 1200
        }
      })
    );

    expect(outcome.text).toBe('ok');
    const body = JSON.parse(globalThis.fetch.mock.calls[0][1].body);
    expect(body.messages).toHaveLength(1);
    expect(body.messages[0].content[0].text).toBe('Which free model is best for coding?');
    expect(log.mock.calls.some(([line]) => String(line).includes('dropped'))).toBe(true);
  });

  it('carries the fortnight of visitor counts into the prompt', async () => {
    stubFetchOnce([
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'ok' } },
      { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
      { type: 'message_stop' }
    ]);

    await runAssistantTurn(
      baseOptions({
        pulse: {
          days: 14,
          topics: [
            { topic: 'pricing & cost', count: 4 },
            { topic: 'speed & latency', count: 3 }
          ],
          models: [{ modelId: 'qwen-2.5-coder-32b', count: 3 }]
        }
      })
    );

    const system = JSON.parse(globalThis.fetch.mock.calls[0][1].body).system;
    expect(system).toContain('WHAT VISITORS CARE ABOUT (counts from the last 14 days)');
    expect(system).toContain('pricing & cost (4), speed & latency (3)');
    expect(system).toContain('qwen-2.5-coder-32b (3)');
    // The rule that stops a busy topic from becoming a recommendation.
    expect(system).toMatch(/never evidence about a model/);
  });

  it('sends no pulse section at all when there is nothing to report', async () => {
    stubFetchOnce([
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'ok' } },
      { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
      { type: 'message_stop' }
    ]);

    await runAssistantTurn(baseOptions({ pulse: { days: 14, topics: [], models: [] } }));

    const system = JSON.parse(globalThis.fetch.mock.calls[0][1].body).system;
    expect(system).not.toContain('WHAT VISITORS CARE ABOUT');
  });

  it('answers "how do I use this?" from the guide, without researching anything', async () => {
    // A model asked about its own UI will happily describe buttons that do not exist. The guide
    // tool is the fix: a fixed document, so the answer is the same words every time.
    web.search.mockClear();
    web.fetchPage.mockClear();

    stubFetchOnce(
      [
        { type: 'content_block_start', content_block: { type: 'tool_use', id: 'tu_g', name: 'how_to_use_site' } },
        { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"topic":"ping"}' } },
        { type: 'content_block_stop' },
        { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
        { type: 'message_stop' }
      ],
      [
        { type: 'content_block_start', content_block: { type: 'text' } },
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Ping is a real request.' } },
        { type: 'message_delta', delta: { stop_reason: 'end_turn' } },
        { type: 'message_stop' }
      ]
    );

    const outcome = await runAssistantTurn(baseOptions({ message: 'what does the ping button do?' }));

    const secondRound = JSON.parse(globalThis.fetch.mock.calls[1][1].body);
    const toolResult = secondRound.messages.at(-1).content.find((block) => block.type === 'tool_result');
    const guide = JSON.parse(toolResult.content);
    expect(guide.topic).toBe('ping');
    expect(guide.text).toMatch(/real request from your browser/);

    expect(outcome.toolNames).toEqual(['how_to_use_site']);
    expect(web.search).not.toHaveBeenCalled();
    expect(web.fetchPage).not.toHaveBeenCalled();
  });
});

describe('fitMessagesToBudget', () => {
  it('drops the oldest turns first, and keeps the question with its tool exchange', () => {
    const messages = [
      { role: 'user', content: 'a'.repeat(400) },
      { role: 'assistant', content: 'b'.repeat(400) },
      { role: 'user', content: 'the question' },
      { role: 'assistant', content: '', toolCalls: [{ id: 't1', name: 'fetch_url', args: {} }] },
      { role: 'tool', toolCallId: 't1', name: 'fetch_url', content: 'p'.repeat(400) }
    ];

    const kept = fitMessagesToBudget({ messages, historyCount: 2, budgetChars: 900 });

    expect(kept).toBe(0);
    // A prefix drop only: an assistant message carrying toolCalls must stay with its results.
    expect(messages.map((message) => message.role)).toEqual(['user', 'assistant', 'tool']);
    expect(messages[0].content).toBe('the question');
  });

  it('leaves a body that already fits completely untouched', () => {
    const messages = [{ role: 'user', content: 'hi' }];
    expect(fitMessagesToBudget({ messages, historyCount: 0, budgetChars: 10_000 })).toBe(0);
    expect(messages).toEqual([{ role: 'user', content: 'hi' }]);
  });

  it('counts the prompt and the tool declarations against the same budget', () => {
    const messages = [
      { role: 'tool', toolCallId: 't1', name: 'fetch_url', content: `HEAD${'y'.repeat(5000)}` }
    ];

    // The question is tiny; the body the provider measures is not. With no history to drop, the
    // fetched page is what gets clipped — and its head is the part that survives.
    fitMessagesToBudget({ messages, overheadChars: 4000, budgetChars: 6000 });

    expect(messages[0].content.startsWith('HEAD')).toBe(true);
    expect(messages[0].content).toMatch(/clipped to fit the provider's request limit/);
    expect(messages[0].content.length).toBeLessThan(5000);
  });
});
