/**
 * The assistant's turn loop.
 *
 * One user question in, a stream of events out. The loop is the classic tool-calling cycle:
 *
 *   ask → the model either answers (done) or calls tools → run the tools → ask again
 *
 * with a hard iteration cap so a confused model cannot spend credit forever. Everything the
 * browser sees arrives through `onEvent`, so the engine knows nothing about HTTP:
 *
 *   { type: 'status', text }    — what is happening ("Searching the catalogue…")
 *   { type: 'text', text }      — a fragment of the answer, as it streams
 *   { type: 'action', action }  — a UI action for the browser to perform
 *   { type: 'sources', sources }— the web sources this turn used
 *   { type: 'done', usage }     — finished, with the provider's token accounting
 *
 * ## Provenance, again
 *
 * The tools hand the model *tool results*, and a tool result is data the server actually read:
 * a catalogue row, a search page, a fetched URL. The model cannot obtain a spec any other way,
 * so a number in an answer is a number that came from a result. The one exception is the site
 * context, which the browser measured — and it says so, per field.
 */
import { ASSISTANT_ACTIONS, sanitizeAction } from './actions.mjs';
import { buildSystemPrompt, SERVER_TOOLS, TOOL_SPECS } from './prompt.mjs';
import { anthropicChat, openAiChat } from './providers.mjs';

/** A confused model gets five tool rounds, then answers with what it has. */
const MAX_TOOL_ROUNDS = 5;

/** Prior turns kept, and the per-message clip. Older history is context the model rarely needs. */
const HISTORY_LIMIT = 12;
const HISTORY_CLIP = 1000;

/** Anthropic tools use `input_schema`; OpenAI speaks `parameters`. The bodies are identical. */
function toAnthropicTools(specs) {
  return specs.map((spec) => ({
    name: spec.function.name,
    description: spec.function.description,
    input_schema: spec.function.parameters
  }));
}

/** Trim a conversation to the recent window, clipping long messages. */
export function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (message) =>
        message &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string' &&
        message.content.trim() !== ''
    )
    .slice(-HISTORY_LIMIT)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, HISTORY_CLIP)
    }));
}

/** Human-readable progress, so the panel can show what the assistant is doing. */
const STATUS_TEXT = {
  search_catalogue: 'Searching the catalogue…',
  web_search: 'Searching the web…',
  fetch_url: 'Reading a page…',
  default: 'Thinking…'
};

/**
 * Run one assistant turn.
 *
 * @param {{
 *   config: { provider: 'openrouter'|'openai'|'anthropic', apiKey: string, model: string },
 *   catalog: { digest: object|null, search: Function, find: Function },
 *   web: { search: Function, fetchPage: Function },
 *   siteContext: object,
 *   history: Array<{role: string, content: string}>,
 *   message: string,
 *   onEvent: (event: object) => void,
 *   signal?: AbortSignal,
 *   log?: (...args: any[]) => void
 * }} options
 * @returns {Promise<{ text: string, actions: object[], sources: object[], toolNames: string[] }>}
 */
export async function runAssistantTurn({
  config,
  catalog,
  web,
  siteContext,
  history,
  message,
  onEvent,
  signal,
  log = console.log
}) {
  const system = buildSystemPrompt(siteContext);
  const messages = [
    ...normalizeHistory(history),
    { role: 'user', content: String(message ?? '').slice(0, 4000) }
  ];

  const actions = [];
  const sources = [];
  const seenSourceUrls = new Set();
  const toolNames = [];
  let answerText = '';
  let usage = null;

  /** Execute one tool call and return its result as a JSON string for the model. */
  async function runTool(name, args) {
    switch (name) {
      case 'search_catalogue': {
        if (!catalog.digest) {
          return JSON.stringify({
            error: 'no_digest',
            message:
              'The catalogue digest is not built. General knowledge and web_search still work; say the catalogue is unavailable right now.'
          });
        }
        const matches = catalog.search(catalog.digest, {
          query: args.query ?? '',
          filters: {
            category: args.category,
            freeOnly: args.freeOnly === true,
            provider: args.provider,
            maxInputPerMillion: args.maxInputPerMillion,
            maxOutputPrice: args.maxOutputPrice,
            minContextWindow: args.minContextWindow
          },
          // Six, not eight: every row costs tokens on every round of the loop, and Groq's free
          // tier meters input tokens per minute (7k, measured 2026-10-18). Six is enough to
          // recommend from; eight is enough to get rate-limited mid-answer.
          limit: 6
        });
        return JSON.stringify({ matchCount: matches.length, matches });
      }

      case 'web_search': {
        const outcome = await web.search(String(args.query ?? ''));
        for (const item of outcome.results) {
          if (seenSourceUrls.has(item.url)) continue;
          seenSourceUrls.add(item.url);
          sources.push({ title: item.title, url: item.url, snippet: item.snippet });
        }
        if (outcome.results.length === 0) {
          return JSON.stringify({
            results: [],
            note: 'No results. Try a different query, or answer from the catalogue / say you could not confirm.'
          });
        }
        return JSON.stringify({ provider: outcome.provider, results: outcome.results });
      }

      case 'fetch_url': {
        const page = await web.fetchPage(String(args.url ?? ''));
        if (!page.ok) return JSON.stringify({ error: 'fetch_failed', message: page.reason });
        if (!seenSourceUrls.has(page.url)) {
          seenSourceUrls.add(page.url);
          sources.push({ title: page.url, url: page.url, snippet: '' });
        }
        return JSON.stringify({ url: page.url, text: page.text });
      }

      default:
        return JSON.stringify({ error: 'unknown_tool', message: `No tool named "${name}".` });
    }
  }

  /** A UI action tool: validate, record, emit. Nothing is executed here. */
  function emitAction(name, args) {
    const action = sanitizeAction({ type: name, ...args });
    if (!action) {
      log(`[assistant] refused malformed action ${name}: ${JSON.stringify(args)?.slice(0, 200)}`);
      return JSON.stringify({ error: 'invalid_action', message: 'That action was malformed and was not sent.' });
    }

    // show_model is the one action that can fire twice by accident (the model retries a call);
    // the prompt forbids it and this enforces it, because two drawers opening is a visible bug.
    if (actions.some((existing) => existing.type === action.type && existing.modelId === action.modelId)) {
      return JSON.stringify({ ok: true, note: 'Already shown in this answer.' });
    }

    actions.push(action);
    onEvent({ type: 'action', action });
    return JSON.stringify({ ok: true, action: action.type });
  }

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    onEvent({ type: 'status', text: round === 0 ? STATUS_TEXT.default : STATUS_TEXT.default });

    const stream =
      config.provider === 'anthropic'
        ? anthropicChat({
            apiKey: config.apiKey,
            model: config.model,
            system,
            messages,
            tools: toAnthropicTools(TOOL_SPECS),
            signal
          })
        : openAiChat({
            // Every OpenAI-compatible provider carries its own base URL in the resolved config —
            // OpenRouter, OpenAI and Groq differ in nothing else.
            baseUrl: config.baseUrl,
            apiKey: config.apiKey,
            model: config.model,
            messages,
            system,
            tools: TOOL_SPECS,
            signal
          });

  const toolCalls = [];
  let roundText = '';
  let roundUsage = null;

  for await (const event of stream) {
    if (event.type === 'text') {
      roundText += event.text;
      answerText += event.text;
      onEvent({ type: 'text', text: event.text });
    } else if (event.type === 'tool') {
      toolCalls.push(event.call);
    } else if (event.type === 'usage') {
      // Summed across rounds: a two-round answer (search, then answer) costs both calls, and the
      // meta line under an answer should say what the whole turn spent, not just its last call.
      roundUsage = {
        input: (roundUsage?.input ?? 0) + (event.usage?.input ?? 0),
        output: (roundUsage?.output ?? 0) + (event.usage?.output ?? 0)
      };
    }
  }

  usage = roundUsage;

  if (toolCalls.length === 0) {
    onEvent({ type: 'done', toolNames, usage });
    return { text: roundText, actions, sources, toolNames, usage };
  }

    // The assistant turn so far, with its tool calls, appended as one message.
    messages.push({ role: 'assistant', content: roundText, toolCalls });

    for (const call of toolCalls) {
      toolNames.push(call.name);
      const isServerTool = SERVER_TOOLS.has(call.name);
      const isUiTool = Object.prototype.hasOwnProperty.call(ASSISTANT_ACTIONS, call.name);
      if (!isServerTool && !isUiTool) {
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          name: call.name,
          content: JSON.stringify({ error: 'unknown_tool', message: `No tool named "${call.name}".` })
        });
        continue;
      }

      onEvent({ type: 'status', text: STATUS_TEXT[call.name] ?? STATUS_TEXT.default });

      const content = isUiTool
        ? emitAction(call.name, call.args)
        : await runTool(call.name, call.args);

      messages.push({ role: 'tool', toolCallId: call.id, name: call.name, content });
    }
  }

  // The cap was hit. Whatever text exists is the answer — synthesised into a closing line so the
  // user is not left staring at a truncated thought.
  const closing =
    answerText.trim() === ''
      ? 'I ran out of research steps before I could answer that properly. Try asking in a narrower way.'
      : '\n\n(I stopped researching there to keep this quick — ask a follow-up if you want me to go deeper.)';
  onEvent({ type: 'text', text: closing });
  onEvent({ type: 'done', toolNames, usage, capped: true });
  return { text: answerText + closing, actions, sources, toolNames, usage };
}
