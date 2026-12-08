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

  // A stream that closes without its final blank line still carries a frame. Dropping it would
  // lose the last text delta, or — worse — the provider's error frame.
  for (const line of buffer.split('\n')) {
    if (!line.startsWith('data:')) continue;
    const payload = line.slice(5).trim();
    if (payload === '' || payload === '[DONE]') continue;
    yield payload;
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

/* ── Rate limits ──────────────────────────────────────────────────────────────

   A provider's free tier meters tokens per minute, and Groq's also caps a single request's size
   outright. Measured on this machine, 2026-10-19, against `qwen/qwen3.8-27b`:

     - `x-ratelimit-limit-tokens: 8000` — 8,000 tokens per minute across every request, and
     - a hard ITPM of 7,000 input tokens: a request over it answers **HTTP 413**
       `code: rate_limit_exceeded`, "please reduce your message size", with `retry-after: 13`.

   Those two failures need opposite answers, so they are not folded together here. A request that
   is too large will *never* fit by waiting — `engine.mjs` fits it to `inputBudgetTokens` instead.
   A request that fits but lands in a minute already spent comes back **HTTP 429** with a
   `retry-after`, and that is the one case where waiting is the whole fix.

   So only 429 is retried, and the wait is the provider's own number rather than a backoff guess.
   The retry happens before a single token is yielded, so a reader never watches half an answer
   restart. */

const RATE_LIMIT_ATTEMPTS = 4;
/** A ceiling on one wait: a provider asking for an hour must not hold a request open. */
const MAX_RETRY_WAIT_MS = 20_000;
/**
 * A ceiling on the whole stay. A per-minute window can need most of a minute to refill, and Groq
 * sends a coarse `retry-after: 20` while its window is a fixed minute — measured 2026-10-19, two
 * 20s waits still landed inside the same spent window. Three waits, then the error is the honest
 * answer. A reader who closes the panel aborts the wait rather than leaving a timer behind.
 */
const MAX_TOTAL_RETRY_WAIT_MS = 60_000;

/** The wait the provider itself named, in ms — `retry-after` as seconds or as an HTTP-date. */
export function retryAfterMs(response) {
  const raw = response?.headers?.get?.('retry-after');
  if (!raw) return null;
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.round(seconds * 1000);
  const at = Date.parse(raw);
  return Number.isFinite(at) ? Math.max(0, at - Date.now()) : null;
}

/** An abortable wait — the reader closing the panel must not leave a timer holding the loop. */
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('The request was aborted while waiting out a rate limit.'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener?.('abort', onAbort);
      resolve();
    }, ms);
    if (signal?.aborted) onAbort();
    else signal?.addEventListener?.('abort', onAbort, { once: true });
  });
}

/**
 * An error the provider reported **inside** a 200 stream.
 *
 * Groq validates the tool call the model produced against the declared schema and, when it does
 * not match, emits one `data: {"error":…}` frame and closes with HTTP 200. Ignoring that frame
 * because it has no `choices` is how an answer became silence: the engine saw a stream with no
 * text and no tool call, and told the reader nothing at all. The frame is a refusal, so it is
 * raised as one.
 */
function streamError(label, payload) {
  const detail =
    typeof payload?.message === 'string'
      ? payload.message
      : typeof payload === 'string'
        ? payload
        : JSON.stringify(payload ?? {});
  const error = new Error(`${label} refused the request mid-stream: ${detail.slice(0, 300)}`);
  error.streamError = true;
  return error;
}

/** One HTTP failure, carrying what the route layer needs to explain it rather than guess. */
function providerError(label, response, detail) {
  const error = new Error(
    `${label} answered HTTP ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`
  );
  error.status = response.status;
  const wait = retryAfterMs(response);
  if (wait !== null) error.retryAfterMs = wait;
  return error;
}

/**
 * POST, and when the provider answers 429, wait the window it named and ask again.
 * `onWait(ms, attempt)` lets the caller tell the reader why the answer is taking a moment, and
 * `attempts`/`now` are seams for the tests rather than knobs for callers.
 */
async function fetchWithRetry(
  url,
  init,
  { onWait, attempts = RATE_LIMIT_ATTEMPTS, maxTotalWaitMs = MAX_TOTAL_RETRY_WAIT_MS } = {}
) {
  let waited = 0;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, init);
    if (response.status !== 429 || attempt >= attempts) return response;
    // The rejected body is never read, so release its connection rather than leaving it dangling.
    try {
      await response.body?.cancel?.();
    } catch {
      /* a socket not worth guarding */
    }
    const suggested = retryAfterMs(response) ?? 1000 * 2 ** (attempt - 1);
    const wait = Math.min(suggested, MAX_RETRY_WAIT_MS, maxTotalWaitMs - waited);
    if (wait <= 0) return response;
    onWait?.(wait, attempt);
    await sleep(wait, init?.signal);
    waited += wait;
  }
}

/* ── OpenAI protocol (OpenRouter, OpenAI, Groq) ─────────────────────────────── */

export async function* openAiChat({ baseUrl, apiKey, model, messages, tools, system, signal, onWait }) {
  const response = await fetchWithRetry(
    `${baseUrl}/chat/completions`,
    {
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
    },
    { onWait }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw providerError(baseUrl, response, detail);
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

    if (chunk.error) throw streamError(baseUrl, chunk.error);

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

export async function* anthropicChat({ apiKey, model, system, messages, tools, signal, onWait }) {
  const response = await fetchWithRetry(
    'https://api.anthropic.com/v1/messages',
    {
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
    },
    { onWait }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw providerError('Anthropic', response, detail);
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
