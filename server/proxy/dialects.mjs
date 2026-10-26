/**
 * The translation layer: one OpenAI chat-completions world in, three wire dialects out.
 *
 * A developer points an OpenAI SDK at `http://127.0.0.1:4173/v1`, keeps sending exactly the JSON
 * they send today, and this module turns that JSON into what each upstream actually speaks:
 *
 *   - **OpenAI-compatible** (`openai` dialect) — the body passes through with unknown fields
 *     dropped. This covers most cloud gateways and *both local runtimes*.
 *   - **Anthropic Messages** — `system` becomes a parameter, message content becomes blocks,
 *     `tool_calls`/`tool` results become `tool_use`/`tool_result` blocks, `tools` lose their
 *     `function` wrapper, and auth moves from `Authorization: Bearer` to `x-api-key`.
 *   - **Gemini generateContent** — roles become `user`/`model`, `system` becomes a
 *     `systemInstruction`, images become `inlineData`/`fileData` parts, sampling moves under
 *     `generationConfig`, and functions nest inside `functionDeclarations`.
 *
 * The reverse direction — a provider's answer turned back into an OpenAI `chat.completion` (or
 * the SSE chunk stream of one) — lives in the same file by design. Translation is one problem
 * with two halves, and splitting them across files is how the halves drift apart.
 *
 * ## What is translated and what is not
 *
 * Translated: messages (text, images, tool calls and tool results), tools and tool_choice,
 * temperature, top_p, max_tokens, stop sequences, `response_format: json_object`, streaming.
 * Passed through untouched for `openai`: seed, frequency/presence penalty, logit_bias, user.
 *
 * Not translated, and that is a decision rather than an omission: `n` is dropped (only choice 0
 * is ever converted, so asking for three would silently bill for one), `logprobs` are dropped
 * (no dialect here maps them), and `stream_options.include_usage` is forwarded only on the
 * OpenAI dialect. Everything dropped is dropped *before* the upstream sees it, so a request
 * cannot arrive somewhere that would have answered differently with the field present.
 */
import { randomUUID } from 'node:crypto';
import { chatEndpoint, gatewayFor } from './gateways.mjs';

const ANTHROPIC_VERSION = '2023-06-01';

/** Anthropic requires `max_tokens`; this is the value used when the caller sent none. */
const DEFAULT_MAX_TOKENS = 4096;

/* ── OpenAI → upstream: content parts ─────────────────────────────────────────────
 *
 * An OpenAI message content is either a string or an array of parts. All three dialects accept
 * plain text, so the interesting cases are images (three different shapes) and the error when a
 * part type is not translatable. Those errors are thrown as plain Errors with a 400-shaped
 * message; `routes.mjs` maps them to the response without special-casing anything here. */

function textOfContent(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .filter((part) => part?.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('');
}

/** A data: or http(s): URL split into the pieces the image dialects want. */
function imageFromUrl(url) {
  if (typeof url !== 'string' || url === '') throw new Error('An image part carried no URL.');

  const dataUri = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(url);
  if (dataUri) {
    return { mimeType: dataUri[1], base64: dataUri[3] };
  }
  if (/^https?:\/\//.test(url)) {
    return { mimeType: null, remoteUrl: url };
  }
  throw new Error(`Cannot translate an image URL that is neither a data: URI nor http(s): ${url.slice(0, 60)}`);
}

/** OpenAI image part → Anthropic image block. */
function anthropicImageBlock(part) {
  const image = imageFromUrl(part?.image_url?.url);
  if (image.remoteUrl) {
    return { type: 'image', source: { type: 'url', url: image.remoteUrl } };
  }
  return { type: 'image', source: { type: 'base64', media_type: image.mimeType, data: image.base64 } };
}

/** OpenAI image part → Gemini part. */
function geminiImagePart(part) {
  const image = imageFromUrl(part?.image_url?.url);
  if (image.remoteUrl) {
    return { fileData: { mimeType: image.mimeType ?? 'application/octet-stream', fileUri: image.remoteUrl } };
  }
  return { inlineData: { mimeType: image.mimeType, data: image.base64 } };
}

/** OpenAI message content → a list of Anthropic content blocks. */
function anthropicContent(content) {
  if (typeof content === 'string') return [{ type: 'text', text: content }];
  if (!Array.isArray(content)) return [];

  const blocks = [];
  for (const part of content) {
    if (part?.type === 'text') blocks.push({ type: 'text', text: String(part.text ?? '') });
    else if (part?.type === 'image_url') blocks.push(anthropicImageBlock(part));
    else throw new Error(`Anthropic cannot translate a content part of type "${String(part?.type)}".`);
  }
  return blocks.length > 0 ? blocks : [{ type: 'text', text: '' }];
}

/** OpenAI message content → a list of Gemini parts. */
function geminiContent(content) {
  if (typeof content === 'string') return [{ text: content }];
  if (!Array.isArray(content)) return [];

  const parts = [];
  for (const part of content) {
    if (part?.type === 'text') parts.push({ text: String(part.text ?? '') });
    else if (part?.type === 'image_url') parts.push(geminiImagePart(part));
    else throw new Error(`Gemini cannot translate a content part of type "${String(part?.type)}".`);
  }
  return parts.length > 0 ? parts : [{ text: '' }];
}

/* ── OpenAI → upstream: messages, tools, sampling ───────────────────────────────── */

/**
 * The tool-call names declared earlier in an OpenAI conversation, by tool_call_id.
 *
 * Gemini's `functionResponse` part must name the function being answered, and OpenAI's `tool`
 * role message carries only the id. The name is always present on the assistant turn that
 * produced the call, so it is looked up rather than invented — a guessed name would be answered
 * as if it were the right one, which is worse than failing.
 */
function toolNamesById(messages) {
  const names = new Map();
  for (const message of messages) {
    for (const call of message?.tool_calls ?? []) {
      if (call?.id && call?.function?.name) names.set(call.id, call.function.name);
    }
  }
  return names;
}

/** OpenAI `tools` → Anthropic `tools` (the `function` wrapper disappears). */
function anthropicTools(tools) {
  if (!Array.isArray(tools) || tools.length === 0) return [];
  return tools
    .filter((tool) => tool?.type === 'function' && tool.function)
    .map((tool) => ({
      name: String(tool.function.name),
      description: tool.function.description ? String(tool.function.description) : '',
      input_schema: tool.function.parameters ?? { type: 'object', properties: {} }
    }));
}

/** OpenAI `tool_choice` → Anthropic `tool_choice`. */
function anthropicToolChoice(choice) {
  if (!choice || choice === 'auto') return { type: 'auto' };
  if (choice === 'none') return { type: 'none' };
  if (choice === 'required') return { type: 'any' };
  if (choice?.type === 'function' && choice.function?.name) {
    return { type: 'tool', name: String(choice.function.name) };
  }
  return { type: 'auto' };
}

/** OpenAI `tools` → Gemini `tools` (functions nest inside one declaration list). */
function geminiTools(tools) {
  if (!Array.isArray(tools) || tools.length === 0) return [];
  const declarations = tools
    .filter((tool) => tool?.type === 'function' && tool.function)
    .map((tool) => ({
      name: String(tool.function.name),
      description: tool.function.description ? String(tool.function.description) : '',
      parameters: tool.function.parameters ?? { type: 'object', properties: {} }
    }));
  return declarations.length > 0 ? [{ functionDeclarations: declarations }] : [];
}

/** OpenAI `tool_choice` → Gemini `toolConfig`. */
function geminiToolConfig(choice) {
  if (!choice || choice === 'auto') return { functionCallingConfig: { mode: 'AUTO' } };
  if (choice === 'none') return { functionCallingConfig: { mode: 'NONE' } };
  if (choice?.type === 'function' && choice.function?.name) {
    return {
      functionCallingConfig: { mode: 'ANY', allowedFunctionNames: [String(choice.function.name)] }
    };
  }
  return { functionCallingConfig: { mode: 'AUTO' } };
}

/** OpenAI messages → the Anthropic envelope (system is pulled out, tool turns restructured). */
export function toAnthropicRequest(body, modelId, { stream }) {
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const systems = [];
  const out = [];

  for (const message of messages) {
    if (message?.role === 'system' || message?.role === 'developer') {
      systems.push(textOfContent(message.content));
      continue;
    }

    if (message?.role === 'tool') {
      // Anthropic has no `tool` role: results go back as a *user* turn of tool_result blocks.
      const block = {
        type: 'tool_result',
        tool_use_id: String(message.tool_call_id ?? ''),
        content: textOfContent(message.content)
      };
      const last = out[out.length - 1];
      if (last && last.role === 'user' && Array.isArray(last.content) && last.content[0]?.type === 'tool_result') {
        last.content.push(block);
      } else {
        out.push({ role: 'user', content: [block] });
      }
      continue;
    }

    if (message?.role === 'assistant') {
      const content = [];
      const text = textOfContent(message.content);
      if (text !== '') content.push({ type: 'text', text });
      for (const call of message.tool_calls ?? []) {
        let input = {};
        try {
          input = call?.function?.arguments ? JSON.parse(call.function.arguments) : {};
        } catch {
          throw new Error(`Assistant tool_call "${String(call?.id)}" carried arguments that are not JSON.`);
        }
        content.push({
          type: 'tool_use',
          id: String(call?.id ?? ''),
          name: String(call?.function?.name ?? ''),
          input
        });
      }
      out.push({ role: 'assistant', content: content.length > 0 ? content : [{ type: 'text', text: '' }] });
      continue;
    }

    out.push({ role: 'user', content: anthropicContent(message?.content) });
  }

  if (out.length === 0) throw new Error('A conversation needs at least one non-system message.');

  const maxTokens = Number(body?.max_tokens ?? body?.max_completion_tokens) || DEFAULT_MAX_TOKENS;
  const payload = {
    model: modelId,
    max_tokens: maxTokens,
    stream: Boolean(stream),
    messages: out,
    ...(systems.filter((text) => text !== '').length > 0 ? { system: systems.join('\n\n') } : {})
  };

  if (typeof body?.temperature === 'number') payload.temperature = body.temperature;
  if (typeof body?.top_p === 'number') payload.top_p = body.top_p;
  if (Array.isArray(body?.stop) && body.stop.length > 0) payload.stop_sequences = body.stop;
  const tools = anthropicTools(body?.tools);
  if (tools.length > 0) {
    payload.tools = tools;
    payload.tool_choice = anthropicToolChoice(body?.tool_choice);
  }

  return payload;
}

/** OpenAI messages → the Gemini envelope. */
export function toGeminiRequest(body, modelId, { stream }) {
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const systemTexts = [];
  const contents = [];

  for (const message of messages) {
    if (message?.role === 'system' || message?.role === 'developer') {
      systemTexts.push(textOfContent(message.content));
      continue;
    }

    if (message?.role === 'tool') {
      // Gemini answers a call with a functionResponse part naming the function. The name is
      // recovered from the assistant turn that made the call (see `toolNamesById`).
      const name = toolNamesById(messages).get(String(message.tool_call_id ?? '')) ?? String(message.tool_call_id ?? '');
      contents.push({
        role: 'user',
        parts: [{ functionResponse: { name, response: { result: textOfContent(message.content) } } }]
      });
      continue;
    }

    if (message?.role === 'assistant') {
      const parts = [];
      const text = textOfContent(message.content);
      if (text !== '') parts.push({ text });
      for (const call of message.tool_calls ?? []) {
        let args = {};
        try {
          args = call?.function?.arguments ? JSON.parse(call.function.arguments) : {};
        } catch {
          throw new Error(`Assistant tool_call "${String(call?.id)}" carried arguments that are not JSON.`);
        }
        parts.push({ functionCall: { name: String(call?.function?.name ?? ''), args } });
      }
      contents.push({ role: 'model', parts: parts.length > 0 ? parts : [{ text: '' }] });
      continue;
    }

    contents.push({ role: 'user', parts: geminiContent(message?.content) });
  }

  if (contents.length === 0) throw new Error('A conversation needs at least one non-system message.');

  const generationConfig = {};
  if (typeof body?.temperature === 'number') generationConfig.temperature = body.temperature;
  if (typeof body?.top_p === 'number') generationConfig.topP = body.top_p;
  if (Array.isArray(body?.stop) && body.stop.length > 0) generationConfig.stopSequences = body.stop;
  const maxTokens = Number(body?.max_tokens ?? body?.max_completion_tokens);
  if (Number.isFinite(maxTokens) && maxTokens > 0) generationConfig.maxOutputTokens = maxTokens;
  if (body?.response_format?.type === 'json_object') generationConfig.responseMimeType = 'application/json';

  const payload = {
    contents,
    generationConfig: Object.keys(generationConfig).length > 0 ? generationConfig : undefined
  };
  if (systemTexts.filter((text) => text !== '').length > 0) {
    payload.systemInstruction = { parts: [{ text: systemTexts.join('\n\n') }] };
  }
  const tools = geminiTools(body?.tools);
  if (tools.length > 0) {
    payload.tools = tools;
    payload.toolConfig = geminiToolConfig(body?.tool_choice);
  }

  // `generationConfig: undefined` would serialize as an absent key — drop it instead.
  if (payload.generationConfig === undefined) delete payload.generationConfig;
  void stream; // Gemini's streaming switch is the `?alt=sse` query parameter on the URL.

  return payload;
}

/**
 * The OpenAI-dialect body, with fields the upstreams cannot be trusted to ignore removed.
 */
const OPENAI_PASSTHROUGH_FIELDS = [
  'messages',
  'temperature',
  'top_p',
  'max_tokens',
  'max_completion_tokens',
  'stop',
  'presence_penalty',
  'frequency_penalty',
  'seed',
  'user',
  'tools',
  'tool_choice',
  'response_format'
];

export function toOpenAiRequest(body, modelId, { stream }) {
  const payload = { model: modelId, stream: Boolean(stream) };

  for (const field of OPENAI_PASSTHROUGH_FIELDS) {
    if (body?.[field] !== undefined) payload[field] = body[field];
  }
  if (!Array.isArray(payload.messages)) payload.messages = [];
  if (stream && body?.stream_options?.include_usage) {
    payload.stream_options = { include_usage: true };
  }
  return payload;
}

/** The request build entry point: one call, per dialect, returning a ready-to-fetch init. */
export function buildUpstreamRequest({ gatewayId, modelId, body, apiKey, stream, spec }) {
  const gateway = gatewayFor(gatewayId);
  if (!gateway) throw new Error(`Unknown gateway "${gatewayId}".`);

  const payload =
    gateway.dialect === 'anthropic'
      ? toAnthropicRequest(body, modelId, { stream })
      : gateway.dialect === 'gemini'
        ? toGeminiRequest(body, modelId, { stream })
        : toOpenAiRequest(body, modelId, { stream });

  let url = chatEndpoint(gatewayId, modelId);
  const headers = { 'content-type': 'application/json' };

  if (gateway.dialect === 'anthropic') {
    headers['x-api-key'] = apiKey;
    headers['anthropic-version'] = ANTHROPIC_VERSION;
  } else if (gateway.dialect === 'gemini') {
    const joiner = url.includes('?') ? '&' : '?';
    url += `${joiner}key=${encodeURIComponent(apiKey)}`;
    if (stream) url += '&alt=sse';
  } else {
    headers.authorization = `Bearer ${apiKey}`;
  }

  return { url, headers, body: JSON.stringify(payload), spec };
}

/* ── upstream → OpenAI: non-streaming response ───────────────────────────────────── */

const GPT_STYLE_ID = () => `chatcmpl-proxy-${randomUUID()}`;

/** Anthropic stop_reason → OpenAI finish_reason. */
function openAiFinishReason(reason) {
  switch (reason) {
    case 'end_turn':
    case 'stop_sequence':
      return 'stop';
    case 'max_tokens':
      return 'length';
    case 'tool_use':
      return 'tool_calls';
    case 'refusal':
      return 'content_filter';
    default:
      return 'stop';
  }
}

/** Gemini finishReason → OpenAI finish_reason. */
function geminiFinishReason(reason) {
  switch (reason) {
    case 'STOP':
      return 'stop';
    case 'MAX_TOKENS':
      return 'length';
    default:
      return 'content_filter';
  }
}

/** One usage shape for all three dialects. Total is computed, never copied. */
function openAiUsage({ input = null, output = null, reasoning = null } = {}) {
  const usage = {
    prompt_tokens: input,
    completion_tokens: output,
    total_tokens: input !== null && output !== null ? input + output : null
  };
  if (reasoning !== null && reasoning !== undefined) {
    usage.completion_tokens_details = { reasoning_tokens: reasoning };
  }
  return usage;
}

/** Anthropic Messages response → OpenAI chat.completion. */
export function fromAnthropicResponse(json, modelSpec) {
  const content = [];
  const toolCalls = [];
  for (const block of json?.content ?? []) {
    if (block?.type === 'text') content.push(String(block.text ?? ''));
    else if (block?.type === 'tool_use') {
      toolCalls.push({
        id: String(block.id ?? `call_${randomUUID()}`),
        type: 'function',
        function: { name: String(block.name ?? ''), arguments: JSON.stringify(block.input ?? {}) }
      });
    }
  }

  return {
    id: String(json?.id ?? GPT_STYLE_ID()),
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: modelSpec,
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: content.join('') || null,
          ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {})
        },
        finish_reason: openAiFinishReason(json?.stop_reason)
      }
    ],
    usage: openAiUsage({ input: json?.usage?.input_tokens ?? null, output: json?.usage?.output_tokens ?? null })
  };
}

/** Gemini generateContent response → OpenAI chat.completion. */
export function fromGeminiResponse(json, modelSpec) {
  const candidate = json?.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const content = parts
    .filter((part) => typeof part?.text === 'string')
    .map((part) => part.text)
    .join('');
  const toolCalls = parts
    .filter((part) => part?.functionCall)
    .map((part, index) => ({
      id: `call_${index}_${randomUUID()}`,
      type: 'function',
      function: {
        name: String(part.functionCall.name ?? ''),
        arguments: JSON.stringify(part.functionCall.args ?? {})
      }
    }));

  const metadata = json?.usageMetadata ?? {};
  return {
    id: GPT_STYLE_ID(),
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: modelSpec,
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: content || null,
          ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {})
        },
        finish_reason: geminiFinishReason(candidate?.finishReason)
      }
    ],
    usage: openAiUsage({
      input: metadata.promptTokenCount ?? null,
      output: metadata.candidatesTokenCount ?? null,
      reasoning: metadata.thoughtsTokenCount ?? null
    })
  };
}

/**
 * The non-streaming conversion, dispatched by dialect.
 *
 * OpenAI-shaped upstreams already answer in the client's format; the only change is the echoed
 * `model`, rewritten to the spec the caller asked for so a fallback is visible in the response
 * rather than invisible.
 */
export function toOpenAiResponse(gatewayId, json, modelSpec) {
  const dialect = gatewayFor(gatewayId)?.dialect;
  if (dialect === 'anthropic') return fromAnthropicResponse(json, modelSpec);
  if (dialect === 'gemini') return fromGeminiResponse(json, modelSpec);
  if (json && typeof json === 'object') return { ...json, model: modelSpec };
  throw new Error(`Gateway "${gatewayId}" returned a body that is not a JSON object.`);
}

/* ── upstream → OpenAI: streaming ─────────────────────────────────────────────────── */

/** One chunk in the OpenAI SSE shape. */
function chunk(id, model, delta, finishReason = null, usage = null) {
  return {
    id,
    object: 'chat.completion.chunk',
    created: Math.floor(Date.now() / 1000),
    model,
    choices: [{ index: 0, delta, finish_reason: finishReason }],
    ...(usage ? { usage } : {})
  };
}

/** One SSE frame. The trailing blank line is part of the protocol, not decoration. */
export function sseFrame(payload) {
  return `data: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}\n\n`;
}

export const SSE_DONE = sseFrame('[DONE]');

/**
 * Split an SSE byte stream into parsed `data:` payloads.
 *
 * Chunks do not respect event boundaries — one read can end mid-JSON — so the trailing fragment
 * is held until its blank-line terminator arrives. Same walker `providers.mjs` and
 * `inferenceMeasure.mjs` use, for the same measured reason.
 */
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

/** OpenAI-shaped upstream: pass frames through, rewriting only the echoed model. */
export async function* translateOpenAiStream(body, modelSpec) {
  for await (const payload of ssePayloads(body)) {
    let parsed;
    try {
      parsed = JSON.parse(payload);
    } catch {
      continue; // A malformed upstream frame is skipped, never forwarded as corruption.
    }
    if (typeof parsed?.model === 'string') parsed.model = modelSpec;
    yield parsed;
  }
}

/**
 * Anthropic Messages stream → OpenAI chunks.
 *
 * Tool calls are the reason this is not a line filter: Anthropic emits a `tool_use` block's
 * id and name on `content_block_start` and its arguments across arbitrarily many
 * `input_json_delta` frames, while OpenAI emits `{id, name}` on the first `tool_calls` delta
 * and bare argument fragments afterwards. So the first fragment carries the identity and the
 * rest carry only arguments.
 */
export async function* translateAnthropicStream(body, modelSpec) {
  let id = `chatcmpl-proxy-${randomUUID()}`;
  let usage = null;
  let stopReason = null;
  /** null | { kind: 'text' } | { kind: 'tool_use', slot } */
  let current = null;
  let toolSlot = 0;
  let opened = false;

  /** The role announcement OpenAI sends first; emitted once, before the first real content. */
  const open = function* () {
    if (!opened) {
      opened = true;
      yield chunk(id, modelSpec, { role: 'assistant', content: '' });
    }
  };

  for await (const payload of ssePayloads(body)) {
    let event;
    try {
      event = JSON.parse(payload);
    } catch {
      continue;
    }

    switch (event?.type) {
      case 'message_start':
        if (event.message?.id) id = String(event.message.id);
        usage = event.message?.usage ?? usage;
        break;

      case 'content_block_start': {
        const block = event.content_block ?? {};
        if (block.type === 'tool_use') {
          current = { kind: 'tool_use', slot: toolSlot };
          yield* open();
          // The identity goes out immediately: an Anthropic tool_use with empty input emits no
          // `input_json_delta` at all, and a call whose id/name never arrived would be lost.
          yield chunk(id, modelSpec, {
            tool_calls: [
              {
                index: toolSlot,
                id: String(block.id ?? `call_${randomUUID()}`),
                type: 'function',
                function: { name: String(block.name ?? '') }
              }
            ]
          });
        } else {
          current = { kind: 'text' };
        }
        break;
      }

      case 'content_block_delta': {
        const delta = event.delta ?? {};
        yield* open();
        if (delta.type === 'text_delta') {
          if (delta.text) yield chunk(id, modelSpec, { content: delta.text });
        } else if (delta.type === 'input_json_delta' && current?.kind === 'tool_use' && delta.partial_json) {
          yield chunk(id, modelSpec, {
            tool_calls: [{ index: current.slot, function: { arguments: delta.partial_json } }]
          });
        }
        break;
      }

      case 'content_block_stop':
        if (current?.kind === 'tool_use') toolSlot += 1;
        current = null;
        break;

      case 'message_delta':
        stopReason = event.delta?.stop_reason ?? stopReason;
        if (event.usage) usage = { ...(usage ?? {}), ...event.usage };
        break;

      case 'error':
        throw new Error(event.error?.message ?? 'Anthropic streamed an error event.');
    }
  }

  if (!opened) yield chunk(id, modelSpec, { role: 'assistant', content: '' });
  // One terminal chunk carrying both the finish reason and the usage. Both upstreams send
  // them together — Anthropic on `message_delta`, Gemini on the final candidate — and an
  // OpenAI client reads the finish off the last chunk it sees: a trailing usage-only chunk
  // would make that last chunk claim "no finish reason".
  yield chunk(
    id,
    modelSpec,
    {},
    openAiFinishReason(stopReason),
    usage
      ? openAiUsage({ input: usage.input_tokens ?? null, output: usage.output_tokens ?? null })
      : null
  );
}

/**
 * Gemini streamGenerateContent → OpenAI chunks.
 *
 * The trap here is accumulation: each Gemini chunk replays the candidate's text **in full**, not
 * the increment since the last chunk. Naively forwarding would print every prefix twice. So the
 * emitted length is tracked and only the suffix is yielded — the transcript is therefore written
 * exactly once, in order.
 */
export async function* translateGeminiStream(body, modelSpec) {
  const id = `chatcmpl-proxy-${randomUUID()}`;
  let emitted = 0;
  let toolSlot = 0;
  let opened = false;
  let finishReason = null;
  let usage = null;

  for await (const payload of ssePayloads(body)) {
    let event;
    try {
      event = JSON.parse(payload);
    } catch {
      continue;
    }

    if (event?.usageMetadata) {
      usage = {
        input: event.usageMetadata.promptTokenCount ?? null,
        output: event.usageMetadata.candidatesTokenCount ?? null,
        reasoning: event.usageMetadata.thoughtsTokenCount ?? null
      };
    }

    const candidate = event?.candidates?.[0];
    if (candidate?.finishReason) finishReason = candidate.finishReason;
    const parts = candidate?.content?.parts ?? [];

    for (const part of parts) {
      if (typeof part?.text === 'string' && part.text !== '') {
        if (!opened) {
          opened = true;
          yield chunk(id, modelSpec, { role: 'assistant', content: '' });
        }
        const fresh = part.text.slice(emitted);
        emitted += fresh.length;
        if (fresh !== '') yield chunk(id, modelSpec, { content: fresh });
      } else if (part?.functionCall) {
        if (!opened) {
          opened = true;
          yield chunk(id, modelSpec, { role: 'assistant', content: '' });
        }
        const slot = toolSlot;
        toolSlot += 1;
        yield chunk(id, modelSpec, {
          tool_calls: [
            {
              index: slot,
              id: `call_${slot}_${randomUUID()}`,
              type: 'function',
              function: {
                name: String(part.functionCall.name ?? ''),
                arguments: JSON.stringify(part.functionCall.args ?? {})
              }
            }
          ]
        });
      }
    }
  }

  if (!opened) yield chunk(id, modelSpec, { role: 'assistant', content: '' });
  // The terminal chunk, same shape as the Anthropic translator's — see the note there.
  yield chunk(id, modelSpec, {}, geminiFinishReason(finishReason), usage ? openAiUsage(usage) : null);
}

/** The stream conversion, dispatched by dialect. */
export async function* translateUpstreamStream(gatewayId, body, modelSpec) {
  const dialect = gatewayFor(gatewayId)?.dialect;
  if (dialect === 'anthropic') {
    yield* translateAnthropicStream(body, modelSpec);
  } else if (dialect === 'gemini') {
    yield* translateGeminiStream(body, modelSpec);
  } else {
    yield* translateOpenAiStream(body, modelSpec);
  }
}
