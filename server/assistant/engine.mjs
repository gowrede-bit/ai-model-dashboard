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
import { runEvidenceTool } from './evidenceTool.mjs';
import { siteGuide } from './guide.mjs';
import { buildSystemPrompt, SERVER_TOOLS, TOOL_SPECS } from './prompt.mjs';
import { anthropicChat, openAiChat } from './providers.mjs';

/** A confused model gets five tool rounds, then answers with what it has. */
/**
 * How many tool rounds one turn may run.
 *
 * This is a spending cap, not a quality knob: every round re-sends the whole prompt and the tool
 * declarations, so on the free tier a round costs ~3,000 tokens against a minute that holds 8,000.
 * Five rounds is six requests — measured live, a chatty turn asked for ~18,000 tokens and spent
 * most of its wall-clock time waiting out two rate-limit windows. Three rounds still covers the
 * shapes that matter (search → read → answer; search → filter and open → answer) and keeps the
 * worst case to one wait. A model that has not answered in three rounds is not about to.
 */
const MAX_TOOL_ROUNDS = 3;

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

/**
 * The room a request may take, in characters.
 *
 * Measured on this machine, 2026-10-19: Groq's free tier for `qwen/qwen3.8-27b` caps *input* at
 * 7,000 tokens for a single request — a larger body answers HTTP 413 `rate_limit_exceeded` and
 * stays rejected however long the reader waits — and 8,000 tokens per minute across requests.
 * Every round of the loop below re-sends the whole conversation, so an unbounded history is not a
 * tidiness problem: it is a request the provider will never accept.
 *
 * This default is the *whole request*, not just its history: the prompt and the tool declarations
 * are counted into the same budget (see `overheadChars` below), because on the free tier they are
 * most of it — measured live at 2,973 input tokens for a two-round turn with no history at all.
 * The per-provider numbers in `index.mjs` are derived from that measurement.
 *
 * Four characters to the token is the same estimate the dashboard flags as an estimate — good
 * enough to decide *whether* to drop context, which is all it is used for.
 */
const DEFAULT_INPUT_BUDGET_TOKENS = 4000;
const CHARS_PER_TOKEN = 4;
/** Where a tool result is clipped to when there is no optional context left to drop. */
const TOOL_RESULT_CLIP_CHARS = 1200;

/**
 * Drop what this turn does not need until the body fits the provider's ceiling.
 *
 * History goes first, oldest first: it is the only optional part, because the question is about
 * the page in front of the reader rather than the conversation behind it. Dropping is prefix-only
 * and never splits the tool exchange — an assistant message carrying `toolCalls` must stay with
 * the results that answer it, or the provider rejects the body outright.
 *
 * If no history is left and the body is still too large, tool results are clipped instead, keeping
 * the head of each: a fetched page's opening paragraphs are what usually answers the question, and
 * 6,000 characters of page text is 1,500 tokens on its own.
 *
 * @param {{ messages: object[], overheadChars?: number, historyCount?: number, budgetChars: number }} input
 * @returns {number} how many leading history messages survived
 */
export function fitMessagesToBudget({ messages, overheadChars = 0, historyCount = 0, budgetChars }) {
  const size = () => overheadChars + JSON.stringify(messages).length;

  let kept = Math.max(0, Math.min(historyCount, messages.length));
  while (size() > budgetChars && kept > 0) {
    messages.splice(0, 1);
    kept -= 1;
  }

  let clip = TOOL_RESULT_CLIP_CHARS;
  while (size() > budgetChars && clip >= 200) {
    for (const message of messages) {
      if (message.role === 'tool' && message.content.length > clip) {
        message.content = `${message.content.slice(0, clip)}...[clipped to fit the provider's request limit]`;
      }
    }
    clip = Math.floor(clip / 2);
  }

  return kept;
}

/** Human-readable progress, so the panel can show what the assistant is doing. */
const STATUS_TEXT = {
  search_catalogue: 'Searching the catalogue…',
  evidence_graph: 'Reading recorded evidence…',
  web_search: 'Searching the web…',
  fetch_url: 'Reading a page…',
  how_to_use_site: 'Reading the site guide…',
  default: 'Thinking…'
};

/**
 * Run one assistant turn.
 *
 * @param {{
 *   config: { provider: 'openrouter'|'openai'|'anthropic', apiKey: string, model: string },
 *   catalog: { digest: object|null, search: Function, find: Function },
 *   web: { search: Function, fetchPage: Function },
 *   stores?: object,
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
  stores = null,
  siteContext,
  pulse = null,
  history,
  message,
  onEvent,
  signal,
  log = console.log
}) {
  const system = buildSystemPrompt(siteContext, pulse, catalog?.digest?.counts ?? null);
  const historyMessages = normalizeHistory(history);
  const messages = [
    ...historyMessages,
    { role: 'user', content: String(message ?? '').slice(0, 4000) }
  ];
  /** How much of `messages` is optional history; `fitMessagesToBudget` keeps this honest. */
  let historyCount = historyMessages.length;
  const budgetChars =
    Math.max(1000, Number(config.inputBudgetTokens) || DEFAULT_INPUT_BUDGET_TOKENS) * CHARS_PER_TOKEN;
  const overheadChars = system.length + JSON.stringify(TOOL_SPECS).length;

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
          limit: 6,
          // Retired/deprecated/unverified rows are history, not candidates. A question about
          // what happened must opt in explicitly.
          includeHistorical: args.includeHistorical === true
        });
        return JSON.stringify({ matchCount: matches.length, matches });
      }

      case 'evidence_graph': {
        return JSON.stringify(await runEvidenceTool(args, stores));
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
      case 'how_to_use_site': {
        // No network, no model, no judgement: the guide is a document, and the answer to "how do I
        // use this" must be the same words every time — including when the model would rather
        // describe a UI it has never seen.
        return JSON.stringify(siteGuide(args.topic));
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

    /**
     * An exact duplicate is dropped, and the model is told so.
     *
     * The original case was `show_model`: the model retries a call, and two drawers opening is a
     * visible bug. The comparison is over *every* field, which matters more than it looks — an
     * earlier version compared type plus `modelId` only, so a second `set_filter` in the same
     * answer looked identical to the first (same type, both without a `modelId`). It was swallowed
     * and the model was told "already done", so the answer promised two filters while the grid got
     * one. Measured live: "the grid now shows only 100% free coding models" over a grid filtered by
     * category alone.
     */
    const isSameAction = (a, b) => {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      return [...keys].every((key) => a[key] === b[key]);
    };

    if (actions.some((existing) => isSameAction(existing, action))) {
      return JSON.stringify({ ok: true, note: 'Already done in this answer.' });
    }

    actions.push(action);
    onEvent({ type: 'action', action });
    return JSON.stringify({ ok: true, action: action.type });
  }

  /** A rate-limited round waits out the provider's own window — say so, or the panel looks stuck. */
  const reportRateLimitWait = (waitMs, attempt) =>
    onEvent({
      type: 'status',
      text: `Rate-limited by the provider — waiting ${Math.max(1, Math.round(waitMs / 1000))}s before attempt ${attempt + 1}...`
    });

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    onEvent({ type: 'status', text: round === 0 ? STATUS_TEXT.default : STATUS_TEXT.default });

    // Re-fit every round: the round that appends a 6,000-character page is the round that would
    // otherwise be refused for being too large.
    const kept = fitMessagesToBudget({ messages, overheadChars, historyCount, budgetChars });
    if (kept !== historyCount) {
      log(
        `[assistant] dropped ${historyCount - kept} earlier turn(s) to fit the provider's request ceiling`
      );
      historyCount = kept;
    }

    const stream =
      config.provider === 'anthropic'
        ? anthropicChat({
            apiKey: config.apiKey,
            model: config.model,
            system,
            messages,
            tools: toAnthropicTools(TOOL_SPECS),
            signal,
            onWait: reportRateLimitWait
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
            signal,
            onWait: reportRateLimitWait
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
