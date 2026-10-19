/**
 * The browser's half of the assistant.
 *
 * `POST /assistant-api/chat` answers with a **server-sent event stream**, not a single JSON body:
 * the assistant's answer arrives token by token the way a person types, and its actions arrive as
 * they are decided rather than at the end. A plain `fetch()` cannot read that incrementally in a
 * way React can render, so this module owns the one place the app speaks SSE — the stream is read
 * with a `ReadableStream` reader, split on event boundaries, and each frame handed to `onEvent`.
 *
 * ## What this module never does
 *
 * It never holds a provider key. Every credential lives on the server with the measurement
 * service's keys; the browser sends a question and receives events. That is the whole security
 * model, and it survives the browser being hostile.
 */
import { readToken } from './authClient';

/** One thing the web search or fetch tool actually read. */
export interface AssistantSource {
  title: string;
  url: string;
  snippet: string;
}

/** A UI action as it arrived — validated by `sanitizeAssistantAction` before use. */
export interface AssistantActionEvent {
  type: string;
  [key: string]: string | undefined;
}

/** Every event the SSE stream can carry, in the order they typically arrive. */
/** What the provider says a turn cost — summed across every round of the tool loop. */
export interface AssistantUsage {
  input: number | null;
  output: number | null;
}

export type AssistantEvent =
  | { type: 'status'; text: string }
  | { type: 'text'; text: string }
  | { type: 'action'; action: AssistantActionEvent }
  | { type: 'sources'; sources: AssistantSource[] }
  | { type: 'usage'; usage: AssistantUsage }
  | { type: 'done'; toolNames?: string[]; usage?: AssistantUsage | null; capped?: boolean }
  | { type: 'end'; ok: boolean }
  | { type: 'error'; message: string };

export interface AssistantHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantAskRequest {
  message: string;
  history?: AssistantHistoryMessage[];
  siteContext: unknown;
}

export interface AssistantHealth {
  ok: boolean;
  configured: boolean;
  provider?: string;
  model?: string;
  search?: { provider: string; keyless: boolean };
  catalogue?: { entries: number; generatedAt: string | null; note?: string };
  limits?: { perIpPerHour: number; dailyLimit: number };
}

export interface AssistantStats {
  ok: boolean;
  totals: { asks: number; searches: number };
  daily: { day: string; asks: number; searches: number }[];
  topTopics: { topic: string; count: number }[];
  topModels: { modelId: string; count: number }[];
}

/**
 * What the owner sees: the same aggregates as `/stats`, plus the text.
 *
 * Questions, search phrases and suggestions are the one thing the public shape deliberately
 * leaves out, and the server only answers this shape to a proven owner. The panel treats a
 * refusal as "no button", not as an error.
 */
export interface AssistantInsights {
  ok: boolean;
  days: number;
  totals: { asks: number; searches: number };
  daily: { day: string; asks: number; searches: number }[];
  topTopics: { topic: string; count: number }[];
  topModels: { modelId: string; count: number }[];
  topSearches: { query: string; count: number }[];
  opens: { modelId: string; count: number }[];
  recentSearches: { at: string; query: string }[];
  recentQuestions: { at: string; question: string; topic: string; models: string; actions: string }[];
  feedback: { at: string; text: string; contact: string | null }[];
}

/**
 * Parse one SSE buffer into its events, carrying the unfinished tail forward.
 *
 * SSE frames end with a blank line, and a `read()` can stop mid-frame — so the parser returns
 * the remainder and the caller feeds it back on the next chunk. Splitting each chunk
 * independently would drop every frame that straddled a boundary, which on a long answer is
 * most of them.
 */
function drainSseBuffer(
  buffer: string,
  onEvent: (event: AssistantEvent) => void
): string {
  const events = buffer.split('\n\n');
  const tail = events.pop() ?? '';

  for (const frame of events) {
    const line = frame.split('\n').find((entry) => entry.startsWith('data:'));
    if (!line) continue;
    const payload = line.slice(5).trim();
    if (payload === '') continue;
    try {
      onEvent(JSON.parse(payload) as AssistantEvent);
    } catch {
      // A malformed frame is skipped rather than thrown: one bad frame must not kill a stream
      // that is otherwise answering the question.
    }
  }

  return tail;
}

/**
 * Ask the assistant a question, delivering events as they arrive.
 *
 * Resolves when the stream closes — normally after the `end` event. Rejects only when the
 * request itself failed (network, 503 not-configured, 429 rate limit); those arrive as a thrown
 * `AssistantRequestError` so the panel can show the server's own message.
 */
export async function askAssistant(
  body: AssistantAskRequest,
  { onEvent, signal }: { onEvent: (event: AssistantEvent) => void; signal?: AbortSignal }
): Promise<void> {
  const response = await fetch('/assistant-api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal
  });

  if (!response.ok) {
    let message = `The assistant answered HTTP ${response.status}.`;
    try {
      const json = await response.json();
      if (typeof json?.message === 'string' && json.message !== '') message = json.message;
    } catch {
      // A non-JSON error body keeps the generic line.
    }
    throw new AssistantRequestError(message, response.status);
  }

  if (!response.body) {
    throw new AssistantRequestError('The assistant returned an empty stream.', response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    buffer = drainSseBuffer(buffer, onEvent);
  }

  // The last frame can sit in the tail when the server closes without a trailing blank line.
  drainSseBuffer(`${buffer}\n\n`, onEvent);
}

/** An error the server answered with, carrying its own message through to the UI. */
export class AssistantRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AssistantRequestError';
    this.status = status;
  }
}

/** Is the assistant configured on this deployment? Called once when the panel opens. */
export async function fetchAssistantHealth(): Promise<AssistantHealth | null> {
  try {
    const response = await fetch('/assistant-api/health');
    if (!response.ok) return null;
    return (await response.json()) as AssistantHealth;
  } catch {
    return null;
  }
}

/**
 * Aggregates for the "what people are asking" strip.
 *
 * The server answers with counts only — never a question, never a person — which is the privacy
 * contract in `analytics.mjs`. A failure returns null and the strip simply does not render.
 */
export async function fetchAssistantStats(): Promise<AssistantStats | null> {
  try {
    const response = await fetch('/assistant-api/stats');
    if (!response.ok) return null;
    const json = (await response.json()) as AssistantStats;
    return json.ok ? json : null;
  } catch {
    return null;
  }
}

/** One client-side event, so "what visitors search for" includes the catalogue box itself. */
export async function logAssistantEvent(
  event: { type: 'search'; query: string } | { type: 'suggest_open'; modelId: string }
): Promise<void> {
  try {
    await fetch('/assistant-api/log', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(event)
    });
  } catch {
    // A lost event is a lost statistic, not a lost answer. Never surface this.
  }
}

/**
 * The signed-in reader's token, if there is one.
 *
 * The assistant has no sign-in of its own: it borrows the account session the browser already
 * holds, and only for the one thing that needs an identity — reading back what everyone asked.
 */
function authHeaders(): Record<string, string> {
  const token = readToken();
  return token ? { authorization: `Bearer ${token}` } : {};
}

/**
 * The owner's view of what visitors asked, searched and suggested.
 *
 * `null` is the normal answer for everyone else — a visitor, or a deployment with no owner named —
 * and the panel reads it as "no insights to show" rather than as a failure. Questions and
 * suggestions are text, so nothing here is called without that distinction being made first.
 */
export async function fetchAssistantInsights(): Promise<AssistantInsights | null> {
  try {
    const response = await fetch('/assistant-api/insights', { headers: authHeaders() });
    if (!response.ok) return null;
    const json = (await response.json()) as AssistantInsights;
    return json.ok ? json : null;
  } catch {
    return null;
  }
}

/**
 * Leave a suggestion for whoever runs this site.
 *
 * Resolves with a sentence rather than throwing, because this is a note to a person: "thank you"
 * and "that did not go through" are both outcomes the panel shows in place.
 */
export async function submitAssistantFeedback(
  text: string,
  contact = ''
): Promise<{ ok: boolean; message?: string }> {
  try {
    const response = await fetch('/assistant-api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...authHeaders() },
      body: JSON.stringify(contact.trim() === '' ? { text } : { text, contact: contact.trim() })
    });
    const json = (await response.json().catch(() => null)) as
      | { ok?: boolean; message?: string }
      | null;
    if (!response.ok) {
      return { ok: false, message: json?.message ?? 'That did not go through.' };
    }
    return { ok: true, ...(json?.message ? { message: json.message } : {}) };
  } catch {
    return { ok: false, message: 'Could not reach the server — your note was not sent.' };
  }
}

/**
 * How long the client waits after the last keystroke before logging a catalogue search.
 *
 * 1200ms: long enough that a query is finished being typed, short enough that most searches
 * reach the log within the same visit. The endpoint is rate-limited server-side regardless.
 */
export const SEARCH_LOG_DEBOUNCE_MS = 1200;
