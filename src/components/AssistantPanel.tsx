/**
 * The assistant's dock: ask a question, watch the page answer.
 *
 * A fixed panel over the right edge of the app, opened from the header's "Ask" button. It renders
 * three things the rest of the app cannot: the live stream of an answer, the actions the assistant
 * decided to take (with the model it opened), and the aggregate of what other visitors ask.
 *
 * ## Why actions are chips, not magic
 *
 * The stream can carry a `show_model` action. Executing it silently — opening a drawer the user
 * never asked for — is the kind of "helpful" that feels like being handled. Instead, every action
 * arrives as a labelled chip and **executes when the answer finishes streaming**, so the page
 * moves to match the answer at the moment the user finishes reading it, not mid-sentence. The chip
 * stays, naming what happened, and can be dismissed.
 *
 * ## Provenance travels into the UI
 *
 * Sources arrive as links with the assistant's answer; a chip names the model it opened. An answer
 * with no sources that claims a fresh fact is a weaker answer, and the panel shows it as one.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X, Send, Loader2, BarChart3, Lightbulb } from 'lucide-react';
import {
  askAssistant,
  fetchAssistantHealth,
  fetchAssistantStats,
  fetchAssistantInsights,
  submitAssistantFeedback,
  type AssistantEvent,
  type AssistantHealth,
  type AssistantInsights,
  type AssistantSource,
  type AssistantStats,
  type AssistantUsage
} from '../services/assistantClient';
import {
  sanitizeAssistantAction,
  type AssistantAction
} from '../services/assistantActions';

/** One rendered turn. `streaming` marks the answer still arriving. */
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  streaming?: boolean;
  actions?: AssistantAction[];
  sources?: AssistantSource[];
  /** What the turn cost, read off the stream's own events — never estimated. */
  meta?: TurnMeta;
}

/**
 * The instrument line under an answer.
 *
 * `tools` is the call trace in order; `usage` is summed across every round of the tool loop;
 * `seconds` is measured in the browser from send to done. All three are things the stream
 * actually reported — this is the answer's provenance, made visible rather than hidden.
 */
interface TurnMeta {
  tools: string[];
  usage: AssistantUsage | null;
  seconds: number | null;
}

/** The four prompts shown before the first question. Short on purpose — they are examples. */
const SUGGESTED_PROMPTS = [
  'Which free model here is best for coding?',
  'Why is Claude down right now?',
  'Cheapest model with a 128k context?',
  'Claude vs GPT for everyday coding?'
];

/**
 * What the assistant can do, in the shape a `--help` screen would give it.
 *
 * This is the panel's first impression and its only documentation: a reader who has never opened
 * it learns the whole vocabulary in one glance — the tools it can call, the actions it can take,
 * the honesty rule it works under. Styled as a terminal manifest because that is the register
 * this audience reads fluently, and because it is true: those really are the function signatures.
 */
const CAPABILITIES: { name: string; args?: string; note: string }[] = [
  { name: 'search_catalogue', args: '--query', note: 'price, context, free tier' },
  { name: 'evidence_graph', args: '--model', note: 'dated price, latency and status records' },
  { name: 'web_search', args: '--query', note: 'current facts from the open web' },
  { name: 'fetch_url', args: '--url', note: 'read one page as text' },
  { name: 'how_to_use_site', args: '--topic', note: 'this site’s own guide, so it never guesses at the UI' },
  { name: 'show_model', args: '--id', note: 'open a model in your preview drawer' },
  { name: 'open_tab / set_search / set_filter', note: 'drive the page to match the answer' }
];

/**
 * Render the answer text with domain facts highlighted.
 *
 * `**bold**` and `` `code` `` stay markdown-ish; on top of that, the things an engineer scans for —
 * model ids (`qwen-2.5-coder-32b`), prices (`$3/$15`), token counts (`131k`, `1M`) — render in
 * monospace, the way every other tool presents them. The classifier is deliberately narrow: a
 * token needs separators *and* digits to read as an id, so "Claude" and "GPT" stay prose.
 */
function renderRich(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // bold | `code` | model-id-like | price | token count
  const pattern =
    /(\*\*[^*]+\*\*|`[^`]+`|\$?\d+(?:\.\d+)?(?:\s*\/\s*\$?\d+(?:\.\d+)?)|\b\d+(?:\.\d+)?[kKmM]\b|\b[a-z][a-z0-9]*(?:[-.][a-z0-9.]+){2,}\b)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];

    if (token.startsWith('**')) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      nodes.push(
        <code key={key++} className="mp-assistant__code">
          {token.slice(1, -1)}
        </code>
      );
    } else {
      // A fact worth scanning: ids, prices, token counts. One class, one meaning.
      nodes.push(
        <span key={key++} className="mp-assistant__fact">
          {token}
        </span>
      );
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

/** Human label for an action chip — what actually happened to the page. */
function actionLabel(action: AssistantAction): string {
  switch (action.type) {
    case 'show_model':
      return `opened ${action.modelId} in the drawer`;
    case 'open_tab':
      return `switched to the ${action.tab} tab`;
    case 'set_search':
      return `searched the catalogue for “${action.query}”`;
    case 'set_filter':
      // The filter's own name and value, so the chip says which switch moved — "filtered
      // freeTier to 100% Free" is checkable against the rail at a glance.
      return `set the ${action.field} filter to “${action.value}”`;
    case 'clear_filters':
      return 'cleared the catalogue filters';
    default:
      return 'changed the page';
  }
}

/** 1234 → "1.2k". Above ten thousand the first decimal is dropped — it stops carrying meaning. */
function formatCount(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return '—';
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1)}k`;
  return `${Math.round(n / 1000)}k`;
}

/** "1.4k in / 310 out", with an em dash for whatever the provider did not report. */
function formatUsage(usage: AssistantUsage | null): string {
  if (!usage) return '';
  return `${formatCount(usage.input)} in · ${formatCount(usage.output)} out`;
}

/** The trace line: tool names in call order, arrow-separated, deduplicated adjacent repeats. */
function formatTrace(tools: string[]): string {
  return tools
    .filter((tool, index) => tool !== tools[index - 1])
    .join(' → ');
}

/**
 * One ranked list in the owner's insights sheet.
 *
 * Renders nothing when it has no rows, so a fresh deployment does not show five empty headings —
 * "nothing yet" is said once, at the top, rather than five times.
 */
function InsightRows({
  title,
  rows
}: {
  title: string;
  rows: Array<{ label: string; count?: number | string }>;
}) {
  if (rows.length === 0) return null;
  return (
    <section className="mp-assistant__insight-group">
      <h4 className="mp-assistant__insight-title">{title}</h4>
      <ul className="mp-assistant__insight-list">
        {rows.slice(0, 8).map((row, index) => (
          <li key={`${row.label}-${index}`}>
            <span className="mp-assistant__insight-label">{row.label}</span>
            {row.count !== undefined && (
              <span className="mp-assistant__insight-count">{row.count}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface AssistantPanelProps {
  open: boolean;
  onClose: () => void;
  /** The live page state, built by `buildSiteContext` in `App`. */
  siteContext: unknown;
  /** Execute a validated action against the app's real state. */
  onAction: (action: AssistantAction) => void;
  /**
   * A question to prefill when the panel opens — set by "Ask about this model" in the drawer,
   * which knows which model the reader is viewing. Adopted once during render; `App` clears it
   * when the panel closes, so asking about the same model again still arrives again.
   */
  prefill?: string | null;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({
  open,
  onClose,
  siteContext,
  onAction,
  prefill
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [health, setHealth] = useState<AssistantHealth | null>(null);
  const [stats, setStats] = useState<AssistantStats | null>(null);
  /**
   * The owner's view of what visitors asked. `null` is the normal case — every visitor, and every
   * deployment with no owner named, gets a refusal from the server — and it is what decides
   * whether the Insights button exists at all.
   */
  const [insights, setInsights] = useState<AssistantInsights | null>(null);
  const [showInsights, setShowInsights] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [sendingSuggestion, setSendingSuggestion] = useState(false);
  const [suggestResult, setSuggestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  /**
   * The latest status event of the stream in flight — "Searching the catalogue…", "Reading a
   * page…". The wait is most of the perceived experience of a tool-using assistant, so it names
   * what is happening rather than showing a generic spinner and hoping.
   */
  const [status, setStatus] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const messageId = useRef(0);

  /** Load health once, and the stats strip on every open. */
  useEffect(() => {
    if (!open) return;
    void fetchAssistantHealth().then(setHealth);
    void fetchAssistantStats().then(setStats);
    // Asked by everyone and answered only to an owner: a refusal is the ordinary outcome here, so
    // a `null` is not an error state to render — it is the absence of one button.
    void fetchAssistantInsights().then(setInsights);
  }, [open]);

  // Keep the newest turn in view as it streams. `scrollTo` is optional-called because jsdom does
  // not implement it, and a missing scroll is a cosmetic issue, not a reason to fail a render.
  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  /**
   * A prefill arrives once and is adopted once.
   *
   * "Ask about this model" in the drawer sets the question and opens the panel in the same click;
   * putting it in the box (rather than sending it immediately) means the reader can edit before
   * asking — the question is drafted *for* them, not fired at the model on their behalf.
   *
   * Adopting during render is React's documented "adjust state when a prop changes" pattern:
   * comparing against the last adopted value makes a repeat of the same string a no-op, and the
   * render-time `setState` re-runs immediately without a second commit. The tracker starts `null`
   * rather than at `prefill`, so a prefill that is already set when the panel mounts is adopted
   * too — initialising it to the prop would compare equal and never copy. `App` clears the
   * prefill when the panel closes, so asking about the same model twice still arrives twice.
   */
  const [adoptedPrefill, setAdoptedPrefill] = useState<string | null>(null);
  // Normalise the prop to `string | null` before comparing — an absent (`undefined`) prefill must
  // converge with the `null` initial state, or the render-phase update below fires on every
  // render forever. Measured: without the normalisation React throws "Too many re-renders".
  const prefillValue = prefill ?? null;
  if (prefillValue !== adoptedPrefill) {
    setAdoptedPrefill(prefillValue);
    if (prefillValue) setInput(prefillValue);
  }

  // Focus once per adopted prefill — the only part that needs the DOM, so it is the only part
  // that lives in an effect.
  useEffect(() => {
    if (!adoptedPrefill) return;
    document
      .querySelector<HTMLTextAreaElement>('.mp-assistant__composer textarea')
      ?.focus();
  }, [adoptedPrefill]);

  // Escape closes the panel — the same contract every other surface here has.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const ask = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (trimmed === '' || isStreaming) return;

      setError(null);
      setStatus('Thinking…');
      setInput('');
      const userMessage: ChatMessage = { id: `m${messageId.current++}`, role: 'user', text: trimmed };
      const assistantId = `m${messageId.current++}`;
      setMessages((prev) => [
        ...prev,
        userMessage,
        { id: assistantId, role: 'assistant', text: '', streaming: true }
      ]);
      setIsStreaming(true);

      // History is the prior turns, not this one.
      const history = messages
        .filter((message) => !message.streaming && message.text.trim() !== '')
        .map((message) => ({ role: message.role, content: message.text }))
        .slice(-10);

      const abort = new AbortController();
      abortRef.current = abort;

      const patch = (updater: (message: ChatMessage) => ChatMessage) => {
        setMessages((prev) =>
          prev.map((message) => (message.id === assistantId ? updater(message) : message))
        );
      };

      // Actions collected during this stream, executed once the answer lands.
      const pendingActions: AssistantAction[] = [];
      // The turn's own measurements: tools used, tokens spent, wall-clock seconds. All of it comes
      // from the stream's events, so the meta line reports what happened rather than estimating.
      let trace: string[] = [];
      let usage: AssistantUsage | null = null;
      const startedAt = performance.now();
      // The stream ends with `done` (the engine's last word) followed by `end` (the route's).
      // Settling once is the point: an earlier version ran the actions on either event, which
      // fired every action twice on every real answer — invisible for a drawer that opens the
      // same way twice, and visible in the suggest-open log.
      let settled = false;

      const settle = () => {
        if (settled) return;
        settled = true;
        const seconds = Math.max(0, (performance.now() - startedAt) / 1000);
        patch((message) => ({
          ...message,
          streaming: false,
          meta: message.text.trim() === '' ? undefined : { tools: trace, usage, seconds }
        }));
        if (!abort.signal.aborted) {
          for (const action of pendingActions) onAction(action);
        }
      };

      try {
        await askAssistant(
          { message: trimmed, history, siteContext },
          {
            signal: abort.signal,
            onEvent: (event: AssistantEvent) => {
              if (event.type === 'status') {
                setStatus(event.text);
              } else if (event.type === 'text') {
                patch((message) => ({ ...message, text: message.text + event.text }));
              } else if (event.type === 'action') {
                const action = sanitizeAssistantAction(event.action);
                if (action) {
                  pendingActions.push(action);
                  patch((message) => ({ ...message, actions: [...(message.actions ?? []), action] }));
                }
              } else if (event.type === 'sources') {
                patch((message) => ({ ...message, sources: event.sources }));
              } else if (event.type === 'usage') {
                usage = event.usage;
              } else if (event.type === 'error') {
                setError(event.message);
                settle();
              } else if (event.type === 'done') {
                // The engine's final word: the trace of the whole turn, and usage summed across
                // every round. Both belong to the answer, so they land together.
                trace = event.toolNames ?? [];
                usage = event.usage ?? usage;
                settle();
              } else if (event.type === 'end') {
                settle();
              }
            }
          }
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'The assistant could not be reached.';
        setError(message);
        patch((current) => ({ ...current, streaming: false, text: current.text || message }));
      } finally {
        setIsStreaming(false);
        setStatus(null);
        abortRef.current = null;
      }
    },
    [isStreaming, messages, onAction, siteContext]
  );

  /**
   * Send a suggestion to whoever runs this site.
   *
   * Deliberately not part of the conversation: this is a note to a person, so it has its own box,
   * its own rate limit on the server, and its own outcome line. A failure keeps the text in the
   * box — losing somebody's typed paragraph to a dropped connection would be the worst version of
   * this feature.
   */
  const sendSuggestion = useCallback(async () => {
    const note = suggestion.trim();
    if (note.length < 4 || sendingSuggestion) return;

    setSendingSuggestion(true);
    const outcome = await submitAssistantFeedback(note);
    setSendingSuggestion(false);
    setSuggestResult({
      ok: outcome.ok,
      message:
        outcome.message ?? (outcome.ok ? 'Thank you — it is on the owner’s list.' : 'That did not go through.')
    });
    if (outcome.ok) setSuggestion('');
  }, [suggestion, sendingSuggestion]);

  if (!open) return null;

  // The previewed model's short name, when one is open. Read from the same site context every
  // answer carries — no second source of truth for "what is the reader looking at".
  const previewed = (siteContext as { previewedModel?: { shortName?: string } | null } | undefined)
    ?.previewedModel;
  const previewedName = typeof previewed?.shortName === 'string' ? previewed.shortName : null;

  const busy = isStreaming;

  return (
    <aside className="mp-assistant" aria-label="AI Model Pulse Assistant">
      <header className="mp-assistant__head">
        <div className="mp-assistant__title">
          <Sparkles size={16} aria-hidden />
          <span>Ask the catalogue</span>
        </div>
        {/* Rendered only when the server actually answered with insights. A visitor — or a
            deployment with no owner named — simply never sees the button, rather than seeing one
            that refuses. */}
        {insights && (
          <button
            type="button"
            className="mp-assistant__head-button"
            onClick={() => setShowInsights((value) => !value)}
            aria-pressed={showInsights}
            title="What visitors asked, searched and suggested"
          >
            <BarChart3 size={14} aria-hidden />
            {showInsights ? 'Back' : 'Insights'}
          </button>
        )}
        <button type="button" className="mp-assistant__close" onClick={onClose} aria-label="Close the assistant">
          <X size={16} />
        </button>
      </header>

      {/* The instrument line: which brain answers, and which search it reaches for. Engineers
          read this the way a status line reads — it is the same fact the health endpoint
          reports, put where a reader can see it before asking. */}
      {health?.configured && (
        <p className="mp-assistant__instrument">
          <span className="mp-assistant__instrument-key">model</span>{' '}
          <span className="mp-assistant__instrument-value">
            {health.provider}/{health.model}
          </span>
          {health.search && (
            <>
              {' '}
              <span className="mp-assistant__instrument-key">web</span>{' '}
              <span className="mp-assistant__instrument-value">
                {health.search.provider}
                {health.search.keyless ? ' (keyless)' : ''}
              </span>
            </>
          )}
        </p>
      )}

      {showInsights && insights ? (
        <div className="mp-assistant__insights">
          <p className="mp-assistant__insights-intro">
            What visitors asked, searched and suggested in the last {insights.days} days. Only the
            site&rsquo;s owner can read this: the text is kept in this site&rsquo;s own database,
            addresses are hashed, and no names are stored with it.
          </p>
          <div className="mp-assistant__insights-totals">
            <span>
              <strong>{insights.totals.asks}</strong> questions
            </span>
            <span>
              <strong>{insights.totals.searches}</strong> searches
            </span>
            <span>
              <strong>{insights.feedback.length}</strong> suggestions
            </span>
          </div>

          <InsightRows
            title="Most asked topics"
            rows={insights.topTopics.map((row) => ({ label: row.topic, count: row.count }))}
          />
          <InsightRows
            title="Most searched phrases"
            rows={insights.topSearches.map((row) => ({ label: row.query, count: row.count }))}
          />
          <InsightRows
            title="Models people asked about"
            rows={insights.topModels.map((row) => ({ label: row.modelId, count: row.count }))}
          />
          <InsightRows
            title="Suggestions people opened"
            rows={insights.opens.map((row) => ({ label: row.modelId, count: row.count }))}
          />
          <InsightRows
            title="Latest questions"
            rows={insights.recentQuestions.map((row) => ({ label: row.question, count: row.topic }))}
          />

          <InsightRows
            title="Latest searches"
            rows={insights.recentSearches.map((row) => ({ label: row.query, count: row.at.slice(5, 10) }))}
          />

          {insights.feedback.length > 0 && (
            <section className="mp-assistant__insight-group">
              <h4 className="mp-assistant__insight-title">Suggestions for the site</h4>
              <ul className="mp-assistant__insight-list mp-assistant__insight-list--notes">
                {insights.feedback.slice(0, 8).map((row, index) => (
                  <li key={`${row.at}-${index}`}>
                    <span className="mp-assistant__insight-note">{row.text}</span>
                    <span className="mp-assistant__insight-when">
                      {row.contact ? `${row.contact} · ` : ''}
                      {row.at.slice(0, 10)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {insights.totals.asks === 0 && insights.feedback.length === 0 && (
            <p className="mp-assistant__insight-empty">
              Nothing has been asked yet — this fills in as visitors use the assistant.
            </p>
          )}
        </div>
      ) : (
        <>
            <p className="mp-assistant__awareness">
              It can see what you&rsquo;re viewing, search the catalogue and the web, and open the model
              it recommends.
            </p>

        <div className="mp-assistant__stream" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="mp-assistant__empty">
              {/* The capabilities manifest — the panel's first impression and its only docs. A
                  `--help` screen, because that is the register this audience reads fluently and
                  because it is literally what the assistant can call. */}
              <div className="mp-assistant__manifest">
                <p className="mp-assistant__manifest-head">
                  <span className="mp-assistant__prompt-sign">$</span> modelpulse --ask --help
                </p>
                <ul className="mp-assistant__manifest-list">
                  {CAPABILITIES.map((capability) => (
                    <li key={capability.name}>
                      <span className="mp-assistant__manifest-name">{capability.name}</span>
                      {capability.args && (
                        <span className="mp-assistant__manifest-args">{capability.args}</span>
                      )}
                      <span className="mp-assistant__manifest-note">{capability.note}</span>
                    </li>
                  ))}
                </ul>
                <p className="mp-assistant__manifest-foot">
                    # every number is measured, published or gateway-labelled — never invented
                </p>
              </div>

              <div className="mp-assistant__prompts">
                {/* The first chip is contextual: a model is being previewed, so the most likely
                    question is about it. This is the same site context every answer carries, made
                    visible as an affordance rather than a hidden mechanism. */}
                {previewedName && (
                  <button
                    type="button"
                    className="mp-assistant__prompt mp-assistant__prompt--contextual"
                    onClick={() => void ask(`What am I looking at, and is ${previewedName} right for me?`)}
                    disabled={busy}
                  >
                    <span className="mp-assistant__prompt-sign">›</span> About the model I&rsquo;m
                    viewing ({previewedName})?
                  </button>
                )}
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="mp-assistant__prompt"
                    onClick={() => void ask(prompt)}
                    disabled={busy}
                  >
                    <span className="mp-assistant__prompt-sign">›</span> {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="mp-assistant__msg mp-assistant__msg--user">
                <span className="mp-assistant__glyph" aria-hidden>
                  ›
                </span>
                <span className="mp-assistant__body">{message.text}</span>
              </div>
            ) : (
              <div key={message.id} className="mp-assistant__msg mp-assistant__msg--assistant">
                <span className="mp-assistant__glyph" aria-hidden>
                  ✦
                </span>
                <div className="mp-assistant__body">
                  {message.text === '' && message.streaming ? (
                    <span className="mp-assistant__status">
                      <Loader2 size={12} className="mp-assistant__spin" aria-hidden />
                      {status ?? 'Thinking…'}
                    </span>
                  ) : (
                    <div className="mp-assistant__prose">{renderRich(message.text)}</div>
                  )}

                  {/* The instrument line under an answer: what ran, what it cost, how long it took.
                      Everything here is reported by the stream or measured in this tab. */}
                  {message.meta && (message.meta.tools.length > 0 || message.meta.usage) && (
                    <div className="mp-assistant__meta">
                      {message.meta.tools.length > 0 && (
                        <span className="mp-assistant__trace">{formatTrace(message.meta.tools)}</span>
                      )}
                      {message.meta.usage && (
                        <span className="mp-assistant__tokens">{formatUsage(message.meta.usage)}</span>
                      )}
                      {message.meta.seconds !== null && (
                        <span className="mp-assistant__elapsed">{message.meta.seconds.toFixed(1)}s</span>
                      )}
                    </div>
                  )}

                  {(message.actions ?? []).map((action, index) => (
                    <div key={`${action.type}-${index}`} className="mp-assistant__action">
                      <span className="mp-assistant__action-verb">action</span>
                      {actionLabel(action)}
                    </div>
                  ))}

                  {(message.sources ?? []).length > 0 && (
                    <div className="mp-assistant__sources">
                      {(message.sources ?? []).map((source, index) => (
                        <a
                          key={source.url}
                          className="mp-assistant__source"
                          href={source.url}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <span className="mp-assistant__ref">[{index + 1}]</span>
                          {source.title || source.url}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {error && <div className="mp-assistant__error">{error}</div>}

          {health && !health.configured && (
            <div className="mp-assistant__note">
              The assistant has no language model configured on this deployment. Add a provider key
              (OpenRouter, OpenAI or Anthropic) and it switches on by itself.
            </div>
          )}
        </div>

        {stats && stats.topTopics.length > 0 && (
          <div className="mp-assistant__trending">
            <span className="mp-assistant__trending-label">topics</span>
            {stats.topTopics.slice(0, 4).map((topic) => (
              <span key={topic.topic} className="mp-assistant__chip">
                {topic.topic} <span className="mp-assistant__chip-count">{topic.count}</span>
              </span>
            ))}
          </div>
        )}

        {/* A note to the person who runs this site, not a message to the model. Collapsed until
            asked for, because it is a rare act and the composer is the common one. */}
        {suggestOpen ? (
          <div className="mp-assistant__suggest">
            <label className="mp-assistant__suggest-label" htmlFor="mp-assistant-suggestion">
              What would make this site better?
            </label>
            <textarea
              id="mp-assistant-suggestion"
              className="mp-assistant__suggest-box"
              value={suggestion}
              onChange={(event) => setSuggestion(event.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="A missing model, a filter you wanted, a rough edge…"
            />
            <div className="mp-assistant__suggest-actions">
              <span
                className={
                  suggestResult
                    ? `mp-assistant__suggest-note mp-assistant__suggest-note--${suggestResult.ok ? 'ok' : 'error'}`
                    : 'mp-assistant__suggest-note'
                }
              >
                {suggestResult
                  ? suggestResult.message
                  : 'Goes to whoever runs this site. No account needed.'}
              </span>
              <button
                type="button"
                onClick={() => void sendSuggestion()}
                disabled={sendingSuggestion || suggestion.trim().length < 4}
              >
                {sendingSuggestion ? 'Sending…' : 'Send'}
              </button>
              <button
                type="button"
                className="mp-assistant__suggest-cancel"
                onClick={() => setSuggestOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="mp-assistant__suggest-open"
            onClick={() => setSuggestOpen(true)}
          >
            <Lightbulb size={13} aria-hidden /> Suggest an improvement
          </button>
        )}

        <form
          className="mp-assistant__composer"
          onSubmit={(event) => {
            event.preventDefault();
            void ask(input);
          }}
        >
          {/* The prompt line: a terminal's `›` marks where input goes, and it costs nothing. */}
          <span className="mp-assistant__prompt-line" aria-hidden>
            ›
          </span>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends; Shift+Enter is a newline, the convention every chat surface has.
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void ask(input);
              }
            }}
            placeholder={busy ? 'The assistant is answering…' : 'Ask about a model, a price, a status…'}
            rows={2}
            disabled={busy}
            aria-label="Your question"
          />
          <button type="submit" disabled={busy || input.trim() === ''} aria-label="Send the question">
            <Send size={15} />
          </button>
          <span className="mp-assistant__hint" aria-hidden>
            <kbd>⏎</kbd> send · <kbd>⇧⏎</kbd> newline
          </span>
        </form>
        </>
      )}
    </aside>
  );
};
