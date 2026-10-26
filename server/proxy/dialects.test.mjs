import { describe, expect, it } from 'vitest';

import {
  buildUpstreamRequest,
  fromAnthropicResponse,
  fromGeminiResponse,
  toAnthropicRequest,
  toGeminiRequest,
  toOpenAiRequest,
  toOpenAiResponse,
  translateAnthropicStream,
  translateGeminiStream,
  translateOpenAiStream,
  translateUpstreamStream
} from './dialects.mjs';

/**
 * The translation layer, pinned event by event.
 *
 * These tests are the contract the fallback router relies on: every field an OpenAI developer
 * can send that Anthropic, Gemini or a local runtime understands must arrive under the right
 * name, and every upstream shape must come back as the OpenAI shape the client expects. A
 * translation bug here is invisible until a tool call silently loses its arguments.
 */

describe('OpenAI → Anthropic request', () => {
  it('pulls system messages out of the message list', () => {
    const payload = toAnthropicRequest({
      messages: [
        { role: 'system', content: 'Be terse.' },
        { role: 'developer', content: 'Second system prompt.' },
        { role: 'user', content: 'hi' }
      ]
    }, 'claude-sonnet-4-5', { stream: false });

    expect(payload.system).toBe('Be terse.\n\nSecond system prompt.');
    expect(payload.messages).toEqual([{ role: 'user', content: [{ type: 'text', text: 'hi' }] }]);
    expect(payload.max_tokens).toBe(4096); // Anthropic requires it; the default is explicit.
  });

  it('converts tool calls and tool results into tool_use / tool_result blocks', () => {
    const payload = toAnthropicRequest({
      messages: [
        { role: 'user', content: 'weather?' },
        {
          role: 'assistant',
          content: '',
          tool_calls: [
            { id: 'call_1', type: 'function', function: { name: 'get_weather', arguments: '{"city":"sf"}' } }
          ]
        },
        { role: 'tool', tool_call_id: 'call_1', content: 'Sunny' },
        { role: 'tool', tool_call_id: 'call_1', content: 'Second result' },
        { role: 'user', content: 'thanks' }
      ]
    }, 'claude-sonnet-4-5', { stream: false });

    expect(payload.messages[1]).toEqual({
      role: 'assistant',
      content: [{ type: 'tool_use', id: 'call_1', name: 'get_weather', input: { city: 'sf' } }]
    });
    // Consecutive tool results merge into ONE user turn — the shape the API documents.
    expect(payload.messages[2]).toEqual({
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'call_1', content: 'Sunny' },
        { type: 'tool_result', tool_use_id: 'call_1', content: 'Second result' }
      ]
    });
    expect(payload.messages[3]).toEqual({ role: 'user', content: [{ type: 'text', text: 'thanks' }] });
  });

  it('maps images: data URIs to base64, http URLs to url sources', () => {
    const payload = toAnthropicRequest({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: 'data:image/png;base64,AAA' } },
            { type: 'image_url', image_url: { url: 'https://example.com/cat.png' } }
          ]
        }
      ]
    }, 'claude-sonnet-4-5', { stream: false });

    expect(payload.messages[0].content).toEqual([
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAA' } },
      { type: 'image', source: { type: 'url', url: 'https://example.com/cat.png' } }
    ]);
  });

  it('rejects a content part it cannot translate instead of guessing', () => {
    expect(() =>
      toAnthropicRequest({ messages: [{ role: 'user', content: [{ type: 'input_audio', data: 'x' }] }] }, 'm', { stream: false })
    ).toThrow(/input_audio/);
  });

  it('maps tools and tool_choice, dropping the OpenAI function wrapper', () => {
    const payload = toAnthropicRequest({
      messages: [{ role: 'user', content: 'hi' }],
      tools: [{ type: 'function', function: { name: 'x', description: 'd', parameters: { type: 'object' } } }],
      tool_choice: { type: 'function', function: { name: 'x' } },
      temperature: 0.5,
      top_p: 0.9,
      stop: ['END'],
      max_tokens: 100
    }, 'claude-sonnet-4-5', { stream: false });

    expect(payload.tools).toEqual([{ name: 'x', description: 'd', input_schema: { type: 'object' } }]);
    expect(payload.tool_choice).toEqual({ type: 'tool', name: 'x' });
    expect(payload.temperature).toBe(0.5);
    expect(payload.top_p).toBe(0.9);
    expect(payload.stop_sequences).toEqual(['END']);
    expect(payload.max_tokens).toBe(100);
  });

  it('rejects tool arguments that are not JSON', () => {
    expect(() =>
      toAnthropicRequest({
        messages: [
          { role: 'user', content: 'hi' },
          { role: 'assistant', content: '', tool_calls: [{ id: 'c', function: { name: 'f', arguments: 'not json' } }] }
        ]
      }, 'm', { stream: false })
    ).toThrow(/not JSON/);
  });
});

describe('OpenAI → Gemini request', () => {
  it('maps roles, system instruction and generationConfig', () => {
    const payload = toGeminiRequest({
      messages: [
        { role: 'system', content: 'Rules.' },
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'more' }
      ],
      temperature: 0.2,
      top_p: 0.8,
      stop: ['STOP'],
      max_tokens: 64,
      response_format: { type: 'json_object' }
    }, 'gemini-2.5-flash', { stream: true });

    expect(payload.systemInstruction).toEqual({ parts: [{ text: 'Rules.' }] });
    expect(payload.contents.map((entry) => entry.role)).toEqual(['user', 'model', 'user']);
    expect(payload.generationConfig).toEqual({
      temperature: 0.2,
      topP: 0.8,
      stopSequences: ['STOP'],
      maxOutputTokens: 64,
      responseMimeType: 'application/json'
    });
  });

  it('recovers the function name for a tool response from the assistant turn', () => {
    const payload = toGeminiRequest({
      messages: [
        { role: 'user', content: 'look it up' },
        {
          role: 'assistant',
          content: '',
          tool_calls: [{ id: 'call_1', function: { name: 'lookup', arguments: '{"q":"x"}' } }]
        },
        { role: 'tool', tool_call_id: 'call_1', content: 'found' }
      ]
    }, 'gemini-2.5-flash', { stream: false });

    expect(payload.contents[1]).toEqual({
      role: 'model',
      parts: [{ functionCall: { name: 'lookup', args: { q: 'x' } } }]
    });
    expect(payload.contents[2]).toEqual({
      role: 'user',
      parts: [{ functionResponse: { name: 'lookup', response: { result: 'found' } } }]
    });
  });

  it('nests tools inside functionDeclarations and maps tool_choice', () => {
    const payload = toGeminiRequest({
      messages: [{ role: 'user', content: 'hi' }],
      tools: [{ type: 'function', function: { name: 'x', parameters: { type: 'object' } } }]
    }, 'gemini-2.5-flash', { stream: false });

    expect(payload.tools).toEqual([{ functionDeclarations: [{ name: 'x', description: '', parameters: { type: 'object' } }] }]);
    expect(payload.toolConfig).toEqual({ functionCallingConfig: { mode: 'AUTO' } });
  });
});

describe('OpenAI dialect passthrough', () => {
  it('whitelists fields and drops the ones no gateway should be trusted with', () => {
    const payload = toOpenAiRequest({
      messages: [{ role: 'user', content: 'hi' }],
      temperature: 1,
      n: 3,
      logprobs: true,
      stream_options: { include_usage: true }
    }, 'gpt-4o', { stream: true });

    expect(payload).toMatchObject({ model: 'gpt-4o', stream: true, temperature: 1 });
    expect(payload.n).toBeUndefined();
    expect(payload.logprobs).toBeUndefined();
    expect(payload.stream_options).toEqual({ include_usage: true });
  });

  it('does not forward stream_options when not streaming', () => {
    const payload = toOpenAiRequest({ messages: [], stream_options: { include_usage: true } }, 'm', { stream: false });
    expect(payload.stream_options).toBeUndefined();
  });
});

describe('buildUpstreamRequest', () => {
  const body = { messages: [{ role: 'user', content: 'hi' }] };

  it('speaks Anthropic: x-api-key, versioned, /v1/messages', () => {
    const init = buildUpstreamRequest({ gatewayId: 'anthropic', modelId: 'claude-sonnet-4-5', body, apiKey: 'k', stream: false });
    expect(init.url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers['x-api-key']).toBe('k');
    expect(init.headers['anthropic-version']).toBe('2023-06-01');
    expect(init.headers.authorization).toBeUndefined();
  });

  it('speaks Gemini: key in the query, alt=sse only when streaming', () => {
    const plain = buildUpstreamRequest({ gatewayId: 'google', modelId: 'gemini-2.5-flash', body, apiKey: 'k', stream: false });
    expect(plain.url).toContain('generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent');
    expect(plain.url).toContain('key=k');
    expect(plain.url).not.toContain('alt=sse');

    const streamed = buildUpstreamRequest({ gatewayId: 'google', modelId: 'gemini-2.5-flash', body, apiKey: 'k', stream: true });
    expect(streamed.url).toContain('alt=sse');
  });

  it('speaks OpenAI: bearer, /chat/completions', () => {
    const init = buildUpstreamRequest({ gatewayId: 'openai', modelId: 'gpt-4o', body, apiKey: 'k', stream: false });
    expect(init.url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.authorization).toBe('Bearer k');
  });

  it('refuses an unknown gateway', () => {
    expect(() => buildUpstreamRequest({ gatewayId: 'nope', modelId: 'm', body, apiKey: 'k', stream: false })).toThrow(/Unknown gateway/);
  });
});

/* ── Non-streaming responses ─────────────────────────────────────────────────────── */

describe('upstream response → OpenAI chat.completion', () => {
  it('converts an Anthropic response, including tool_use and usage', () => {
    const out = fromAnthropicResponse(
      {
        id: 'msg_1',
        content: [
          { type: 'text', text: 'Let me check.' },
          { type: 'tool_use', id: 'toolu_1', name: 'get_weather', input: { city: 'sf' } }
        ],
        stop_reason: 'tool_use',
        usage: { input_tokens: 10, output_tokens: 25 }
      },
      'anthropic/claude-sonnet-4-5'
    );

    expect(out).toMatchObject({
      id: 'msg_1',
      object: 'chat.completion',
      model: 'anthropic/claude-sonnet-4-5'
    });
    const { message, finish_reason } = out.choices[0];
    expect(message.content).toBe('Let me check.');
    expect(message.tool_calls).toEqual([
      { id: 'toolu_1', type: 'function', function: { name: 'get_weather', arguments: '{"city":"sf"}' } }
    ]);
    expect(finish_reason).toBe('tool_calls');
    expect(out.usage).toMatchObject({ prompt_tokens: 10, completion_tokens: 25, total_tokens: 35 });
  });

  it('converts a Gemini response, counting reasoning tokens separately', () => {
    const out = fromGeminiResponse(
      {
        candidates: [
          {
            content: { parts: [{ text: 'yo' }, { functionCall: { name: 'f', args: { b: 2 } } }] },
            finishReason: 'MAX_TOKENS'
          }
        ],
        usageMetadata: { promptTokenCount: 7, candidatesTokenCount: 3, thoughtsTokenCount: 4 }
      },
      'google/gemini-2.5-flash'
    );

    expect(out.choices[0].message).toMatchObject({ role: 'assistant', content: 'yo' });
    expect(out.choices[0].message.tool_calls[0].function).toEqual({ name: 'f', arguments: '{"b":2}' });
    expect(out.choices[0].finish_reason).toBe('length');
    expect(out.usage).toMatchObject({
      prompt_tokens: 7,
      completion_tokens: 3,
      total_tokens: 10,
      completion_tokens_details: { reasoning_tokens: 4 }
    });
  });

  it('leaves an OpenAI-shaped answer alone but rewrites the echoed model', () => {
    const out = toOpenAiResponse('openai', { id: 'x', choices: [], model: 'gpt-4o-2026' }, 'openai/gpt-4o');
    expect(out.model).toBe('openai/gpt-4o');
  });
});

/* ── Streaming ───────────────────────────────────────────────────────────────────── */

/** An SSE body the translators can consume, as the upstream would send it. */
function sseBody(events) {
  const text = events
    .map((event) => {
      const data = typeof event === 'string' ? event : JSON.stringify(event);
      return `event: message\ndata: ${data}\n\n`;
    })
    .join('');
  return new Response(text, { status: 200, headers: { 'content-type': 'text/event-stream' } }).body;
}

async function collect(generator) {
  const out = [];
  for await (const piece of generator) out.push(piece);
  return out;
}

function joinedContent(chunks) {
  return chunks
    .flatMap((chunk) => chunk.choices ?? [])
    .map((choice) => choice.delta?.content ?? '')
    .join('');
}

function joinedArguments(chunks) {
  return chunks
    .flatMap((chunk) => chunk.choices ?? [])
    .flatMap((choice) => choice.delta?.tool_calls ?? [])
    .map((call) => call.function?.arguments ?? '')
    .join('');
}

describe('Anthropic stream → OpenAI chunks', () => {
  it('translates text and announces the role first', async () => {
    const body = sseBody([
      { type: 'message_start', message: { id: 'msg_1', usage: { input_tokens: 5 } } },
      { type: 'content_block_start', content_block: { type: 'text', text: '' } },
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hello' } },
      { type: 'content_block_delta', delta: { type: 'text_delta', text: ' world' } },
      { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 2 } }
    ]);

    const chunks = await collect(translateAnthropicStream(body, 'anthropic/claude-sonnet-4-5'));

    expect(joinedContent(chunks)).toBe('Hello world');
    expect(chunks[0].choices[0].delta).toEqual({ role: 'assistant', content: '' });
    const last = chunks[chunks.length - 1];
    expect(last.choices[0].finish_reason).toBe('stop');
    expect(last.usage).toMatchObject({ prompt_tokens: 5, completion_tokens: 2, total_tokens: 7 });
  });

  it('emits tool call identity even when the call has empty arguments', async () => {
    const body = sseBody([
      { type: 'message_start', message: { id: 'msg_2' } },
      { type: 'content_block_start', content_block: { type: 'tool_use', id: 'toolu_9', name: 'now' } },
      { type: 'content_block_stop' },
      { type: 'message_delta', delta: { stop_reason: 'tool_use' } }
    ]);

    const chunks = await collect(translateAnthropicStream(body, 'anthropic/claude-sonnet-4-5'));
    const identities = chunks
      .flatMap((chunk) => chunk.choices ?? [])
      .flatMap((choice) => choice.delta?.tool_calls ?? [])
      .filter((call) => call.id && call.function?.name);

    expect(identities).toEqual([
      { index: 0, id: 'toolu_9', type: 'function', function: { name: 'now' } }
    ]);
    expect(joinedArguments(chunks)).toBe('');
    const finish = chunks.find((chunk) => chunk.choices[0].finish_reason);
    expect(finish.choices[0].finish_reason).toBe('tool_calls');
  });

  it('accumulates tool arguments across input_json_delta frames', async () => {
    const body = sseBody([
      { type: 'message_start', message: { id: 'msg_3' } },
      { type: 'content_block_start', content_block: { type: 'tool_use', id: 'toolu_1', name: 'get_weather' } },
      { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"city":' } },
      { type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '"sf"}' } },
      { type: 'content_block_stop' },
      { type: 'message_delta', delta: { stop_reason: 'tool_use' } }
    ]);

    const chunks = await collect(translateAnthropicStream(body, 'anthropic/claude-sonnet-4-5'));
    expect(joinedArguments(chunks)).toBe('{"city":"sf"}');
  });

  it('surfaces a streamed error event', async () => {
    const body = sseBody([{ type: 'error', error: { message: 'overloaded' } }]);
    await expect(collect(translateAnthropicStream(body, 'anthropic/claude-sonnet-4-5'))).rejects.toThrow(/overloaded/);
  });
});

describe('Gemini stream → OpenAI chunks', () => {
  it('does not re-emit text that each cumulative chunk replays', async () => {
    const body = sseBody([
      { candidates: [{ content: { parts: [{ text: 'Hello' }] } }] },
      { candidates: [{ content: { parts: [{ text: 'Hello world' }] } }] },
      {
        candidates: [{ content: { parts: [{ text: 'Hello world' }] }, finishReason: 'STOP' }],
        usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 }
      }
    ]);

    const chunks = await collect(translateGeminiStream(body, 'google/gemini-2.5-flash'));

    expect(joinedContent(chunks)).toBe('Hello world');
    const last = chunks[chunks.length - 1];
    expect(last.choices[0].finish_reason).toBe('stop');
    expect(last.usage).toMatchObject({ prompt_tokens: 3, completion_tokens: 2, total_tokens: 5 });
  });

  it('translates functionCall parts', async () => {
    const body = sseBody([
      { candidates: [{ content: { parts: [{ functionCall: { name: 'f', args: { a: 1 } } }] }, finishReason: 'STOP' }] }
    ]);

    const chunks = await collect(translateGeminiStream(body, 'google/gemini-2.5-flash'));
    const call = chunks
      .flatMap((chunk) => chunk.choices ?? [])
      .flatMap((choice) => choice.delta?.tool_calls ?? [])
      .find((entry) => entry.function?.name);

    expect(call.function.name).toBe('f');
    expect(JSON.parse(joinedArguments(chunks))).toEqual({ a: 1 });
  });
});

describe('OpenAI stream passthrough', () => {
  it('passes frames through and rewrites only the echoed model', async () => {
    const body = sseBody([
      { id: 'chatcmpl-1', model: 'gpt-4o-2026', choices: [{ index: 0, delta: { content: 'hi' }, finish_reason: null }] },
      { id: 'chatcmpl-1', model: 'gpt-4o-2026', choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }
    ]);

    const chunks = await collect(translateOpenAiStream(body, 'openai/gpt-4o'));

    expect(chunks).toHaveLength(2);
    expect(chunks.every((chunk) => chunk.model === 'openai/gpt-4o')).toBe(true);
    expect(chunks[0].choices[0].delta.content).toBe('hi');
  });

  it('skips unparseable frames instead of forwarding corruption', async () => {
    const text = 'event: message\ndata: {broken json\n\nevent: message\ndata: {"ok":true}\n\n';
    const body = new Response(text, { status: 200 }).body;

    const chunks = await collect(translateOpenAiStream(body, 'openai/gpt-4o'));
    expect(chunks).toEqual([{ ok: true }]);
  });
});

describe('dispatch', () => {
  it('routes each dialect to its translator', async () => {
    const anthropicBody = sseBody([
      { type: 'message_start', message: { id: 'msg_d' } },
      { type: 'content_block_start', content_block: { type: 'text' } },
      { type: 'content_block_delta', delta: { type: 'text_delta', text: 'A' } }
    ]);
    const chunks = await collect(translateUpstreamStream('anthropic', anthropicBody, 'anthropic/claude-sonnet-4-5'));
    expect(joinedContent(chunks)).toBe('A');
  });
});
