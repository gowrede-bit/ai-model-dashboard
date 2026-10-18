/**
 * The two wire protocols the assistant speaks.
 *
 * The assistant runs against whatever key the machine has, through whatever provider serves it,
 * so the loop in `engine.mjs` talks to *this* module and never to a URL directly. Two protocols:
 *
 *  - **OpenAI chat completions** — spoken by OpenRouter and OpenAI alike. Same shape, different
 *    base URL and key, which is why one implementation covers both.
 *  - **Anthropic messages** — a different envelope (system as a parameter, content blocks,
 *    tool_use as block types rather than `tool_calls`).
 *
 * Both are streamed. Text arrives as deltas the loop forwards to the browser immediately; tool
 * calls are accumulated until their block closes, because OpenAI splits a call's arguments across
 * arbitrarily many chunks and Anthropic splits them across `input_json_delta` events.
 *
 * ## The internal message format
 *
 * Both converters read and write the same neutral shape:
 *
 *   { role: 'user', content: string }
 *   { role: 'assistant', content: string, toolCalls?: [{ id, name, args }] }
 *   { role: 'tool', toolCallId, name, content: string }
 *
 * Keeping it neutral is what stops protocol details leaking into the tool loop — and it makes
 * the loop testable without either provider.
 */

/** Consume an SSE body, yielding each `data:` payload in order. */
async function* ssePayloads(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const event of events) {
      for (const line of event.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '' || payload === '[DONE]') continue;
        yield payload;
      }
    }
  }
}

/** One finished tool call, as the loop sees it. */
function toolCall(id, name, args) {
  let parsed = {};
  try {
    parsed = args.trim() === '' ? {} : JSON.parse(args);
  } catch {
    // A truncated or malformed argument string is dropped, not repaired: the loop reports the
    // failure to the model as the tool result, which is the honest answer.
    parsed = { __parseError: true, raw: args.slice(0, 500) };
  }
  return { id, name, args: parsed };
}

/* ── OpenAI protocol (OpenRouter, OpenAI) ─────────────────────────────────────── */

export async function* openAiChat({ baseUrl, apiKey, model, messages, tools, system, signal }) {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      stream: true,
      stream_options: { include_usage: true },
      messages: toOpenAiMessages(messages, system),
      ...(tools.length > 0 ? { tools, tool_choice: 'auto' } : {})
    }),
    signal
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`${baseUrl} answered HTTP ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`);
  }
  if (!response.body) throw new Error('The provider returned no stream body.');

  const pending = new Map(); // tool_call index → { id, name, args }
  let usage = null;

  for await (const payload of ssePayloads(response.body)) {
    let chunk;
    try {
      chunk = JSON.parse(payload);
    } catch {
      continue;
    }

    if (chunk.usage) usage = chunk.usage;

    const choice = chunk.choices?.[0];
    const delta = choice?.delta;
    if (!delta) continue;

    if (typeof delta.content === 'string' && delta.content !== '') {
      yield { type: 'text', text: delta.content };
    }

    for (const call of delta.tool_calls ?? []) {
      const slot = pending.get(call.index) ?? { id: call.id ?? '', name: '', args: '' };
      if (call.id) slot.id = call.id;
      if (call.function?.name) slot.name += call.function.name;
      if (call.function?.arguments) slot.args += call.function.arguments;
      pending.set(call.index, slot);
    }
  }

  for (const slot of pending.values()) {
    yield { type: 'tool', call: toolCall(slot.id, slot.name, slot.args) };
  }

  // A generator's `return` value is invisible to a `for await` loop, so usage is yielded as a
  // final event instead of returned. Without it the panel cannot show what a turn cost.
  if (usage) yield { type: 'usage', usage: normalizeUsage(usage) };
}

/** One usage shape for both dialects: OpenAI counts prompt/completion, Anthropic input/output. */
function normalizeUsage(usage) {
  const input = usage.input_tokens ?? usage.prompt_tokens ?? null;
  const output = usage.output_tokens ?? usage.completion_tokens ?? null;
  return { input, output };
}

/**
 * Convert internal messages to OpenAI's envelope.
 *
 * `system` is prepended as the leading `system` message. It is a *parameter* here rather than a
 * member of the internal message list on purpose: Anthropic takes it out of band, OpenAI takes it
 * inline, and the loop should not have to care. Omitting it was a real bug — measured on
 * 2026-10-18, the OpenAI-compatible path sent no system prompt at all, so the honesty rules and
 * the entire site context never reached the model on that rail.
 */
function toOpenAiMessages(messages, system) {
  const out = [];
  if (typeof system === 'string' && system !== '') {
    out.push({ role: 'system', content: system });
  }
  for (const message of messages) {
    if (message.role === 'tool') {
      out.push({ role: 'tool', tool_call_id: message.toolCallId, content: message.content });
      continue;
    }
    if (message.role === 'assistant') {
      out.push({
        role: 'assistant',
        content: message.content === '' ? null : message.content,
        ...(message.toolCalls?.length
          ? {
              tool_calls: message.toolCalls.map((call) => ({
                id: call.id,
                type: 'function',
                function: { name: call.name, arguments: JSON.stringify(call.args) }
              }))
            }
          : {})
      });
      continue;
    }
    out.push({ role: message.role, content: message.content });
  }
  return out;
}

/* ── Anthropic protocol ───────────────────────────────────────────────────────── */

/**
 * Convert internal messages to Anthropic's envelope.
 *
 * Tool results become `tool_result` blocks inside a **user** turn — Anthropic has no `tool` role.
 * Consecutive tool results are merged into one user turn with several blocks, which is the shape
 * the API documents and accepts.
 */
export function toAnthropicMessages(messages) {
  const out = [];

  for (const message of messages) {
    if (message.role === 'tool') {
      const block = { type: 'tool_result', tool_use_id: message.toolCallId, content: message.content };
      const last = out[out.length - 1];
      if (last && last.role === 'user' && Array.isArray(last.content)) {
        last.content.push(block);
      } else {
        out.push({ role: 'user', content: [block] });
      }
      continue;
    }

    if (message.role === 'assistant') {
      const content = [];
      if (message.content !== '') content.push({ type: 'text', text: message.content });
      for (const call of message.toolCalls ?? []) {
        content.push({ type: 'tool_use', id: call.id, name: call.name, input: call.args });
      }
      out.push({ role: 'assistant', content });
      continue;
    }

    out.push({ role: 'user', content: [{ type: 'text', text: message.content }] });
  }

  return out;
}

export async function* anthropicChat({ apiKey, model, system, messages, tools, signal }) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      stream: true,
      system,
      messages: toAnthropicMessages(messages),
      ...(tools.length > 0 ? { tools } : {})
    }),
    signal
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Anthropic answered HTTP ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`);
  }
  if (!response.body) throw new Error('The provider returned no stream body.');

  let usage = null;
  /** The content block currently streaming: { kind: 'text' | 'tool_use', ... } */
  let current = null;

  for await (const payload of ssePayloads(response.body)) {
    let event;
    try {
      event = JSON.parse(payload);
    } catch {
      continue;
    }

    switch (event.type) {
      case 'message_start':
        usage = event.message?.usage ?? usage;
        break;

      case 'content_block_start': {
        const block = event.content_block ?? {};
        current = block.type === 'tool_use'
          ? { kind: 'tool_use', id: block.id ?? '', name: block.name ?? '', args: '' }
          : { kind: 'text' };
        break;
      }

      case 'content_block_delta': {
        const delta = event.delta ?? {};
        if (delta.type === 'text_delta' && typeof delta.text === 'string') {
          yield { type: 'text', text: delta.text };
        } else if (delta.type === 'input_json_delta' && current?.kind === 'tool_use') {
          current.args += delta.partial_json ?? '';
        }
        break;
      }

      case 'content_block_stop': {
        if (current?.kind === 'tool_use') {
          yield { type: 'tool', call: toolCall(current.id, current.name, current.args) };
        }
        current = null;
        break;
      }

      case 'message_delta':
        usage = event.usage ? { ...(usage ?? {}), ...event.usage } : usage;
        break;

      case 'error':
        throw new Error(event.error?.message ?? 'Anthropic streamed an error event.');
    }
  }

  if (usage) yield { type: 'usage', usage: normalizeUsage(usage) };
}
