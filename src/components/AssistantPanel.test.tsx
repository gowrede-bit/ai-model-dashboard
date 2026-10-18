// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

/**
 * The assistant panel, with the network stubbed out.
 *
 * Written in the same hand-rolled style as `AuthModal.test.tsx` — `createRoot` plus `act`, no
 * testing library — because that is what this project renders with, and a test that renders the
 * component through different machinery than the app uses tests the machinery as much as the
 * component.
 *
 * The load-bearing assertion is the action one: a `show_model` action must reach `onAction` — the
 * app's single, narrow executor — exactly once, and only after the answer finishes streaming. That
 * is the whole preview-control contract in the browser, and a regression here is either a silent
 * page jump (fires too early) or a dead feature (never fires).
 */
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const askMock = vi.fn();
const statsMock = vi.fn(async () => ({
  ok: true,
  totals: { asks: 12, searches: 30 },
  daily: [],
  topTopics: [
    { topic: 'pricing & cost', count: 5 },
    { topic: 'status & incidents', count: 3 }
  ],
  topModels: [{ modelId: 'qwen-2.5-coder-32b', count: 4 }]
}));
const healthMock = vi.fn(async () => ({
  ok: true,
  configured: true,
  provider: 'groq',
  model: 'qwen/qwen3.8-27b'
}));

vi.mock('../services/assistantClient', () => ({
  // Thin delegators over the mocks. Typed as the real signatures rather than rest-argument
  // forwarders, so a change in the client's API fails here rather than silently passing through.
  askAssistant: (body: unknown, options: { onEvent: (event: unknown) => void }) =>
    askMock(body, options),
  fetchAssistantStats: () => statsMock(),
  fetchAssistantHealth: () => healthMock(),
  logAssistantEvent: async () => undefined,
  SEARCH_LOG_DEBOUNCE_MS: 1200
}));

import { AssistantPanel } from './AssistantPanel';

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: ReactNode): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

/** Fire an event inside `act`, then let the async chain it started resolve. */
async function run(fn: () => void, ms = 40) {
  await act(async () => {
    fn();
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

const text = (needle: string) =>
  [...(container?.querySelectorAll('.mp-assistant *') ?? [])]
    .map((node) => node.textContent ?? '')
    .join('\n')
    .includes(needle) || (container?.textContent ?? '').includes(needle);

const $$ = (selector: string) => container!.querySelector(selector);

/** Set a React-controlled input/textarea the way React sees it. */
function setValue(selector: string, value: string) {
  const el = $$(selector) as HTMLTextAreaElement;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')!.set!;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function submit() {
  $$('.mp-assistant__composer button[type="submit"]')!.dispatchEvent(
    new MouseEvent('click', { bubbles: true })
  );
}

beforeEach(() => {
  askMock.mockReset();
  statsMock.mockClear();
  healthMock.mockClear();
  healthMock.mockResolvedValue({ ok: true, configured: true, provider: 'groq', model: 'm' });
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  container = null;
  root = null;
});

describe('AssistantPanel', () => {
  it('renders nothing at all when closed', () => {
    mount(<AssistantPanel open={false} onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    expect(container!.firstChild).toBeNull();
  });

  it('offers the starter prompts before the first question', () => {
    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    expect(text('Which free model here is best for coding?')).toBe(true);
    expect(text('Cheapest model with a 128k context?')).toBe(true);
  });

  it('opens on a capabilities manifest — the vocabulary, before a word is typed', () => {
    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    // The whole point of the first look: a reader who has never opened the panel learns what it
    // can call and what it promises, in one glance, in the register this audience reads.
    expect(text('modelpulse --ask --help')).toBe(true);
    expect(text('search_catalogue')).toBe(true);
    expect(text('web_search')).toBe(true);
    expect(text('show_model')).toBe(true);
    expect(text('never invented')).toBe(true);
  });

  it('shows the trending strip once stats arrive', async () => {
    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    await run(() => {}, 30);
    expect(text('topics')).toBe(true);
    expect(text('pricing & cost')).toBe(true);
    expect(text('5')).toBe(true);
  });

  it('streams an answer, and executes the action exactly once when it lands', async () => {
    askMock.mockImplementation(
      async (_body: unknown, { onEvent }: { onEvent: (event: unknown) => void }) => {
        onEvent({ type: 'text', text: 'Qwen 2.5 Coder 32B ' });
        onEvent({ type: 'text', text: 'is the pick.' });
        onEvent({ type: 'action', action: { type: 'show_model', modelId: 'qwen-2.5-coder-32b' } });
        onEvent({ type: 'sources', sources: [{ title: 'Pricing', url: 'https://u.example', snippet: '' }] });
        onEvent({
          type: 'done',
          toolNames: ['search_catalogue', 'show_model'],
          usage: { input: 1400, output: 310 }
        });
        onEvent({ type: 'end', ok: true });
      }
    );
    const onAction = vi.fn();

    mount(
      <AssistantPanel open onClose={() => {}} siteContext={{ tab: 'catalog' }} onAction={onAction} />
    );

    await run(() => setValue('.mp-assistant__composer textarea', 'best free coding model?'));
    await run(() => submit());

    // The action chip names what happened, the executor was called once — sanitized, after the
    // answer finished — and the source is a link out the reader chooses, never a navigation.
    expect(text('opened qwen-2.5-coder-32b in the drawer')).toBe(true);
    expect(text('is the pick.')).toBe(true);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith({ type: 'show_model', modelId: 'qwen-2.5-coder-32b' });
    const link = $$('.mp-assistant__source') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://u.example');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('highlights the domain facts an engineer scans for', async () => {
    askMock.mockImplementation(
      async (_body: unknown, { onEvent }: { onEvent: (event: unknown) => void }) => {
        onEvent({
          type: 'text',
          text: '**Qwen 2.5 Coder 32B** costs $0.20/$0.40 with 131k context; llama-3.3-70b-instruct is the open-weight runner-up and Claude stays prose.'
        });
        onEvent({ type: 'end', ok: true });
      }
    );

    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    await run(() => setValue('.mp-assistant__composer textarea', 'go'));
    await run(() => submit());
    await run(() => {}, 60);

    // A bare id in prose becomes a fact; the same id in backticks is a code span (already mono),
    // and plain words — "Claude", "frontier" — stay prose. The classifier needs separators AND
    // digits, which is what keeps a brand name out of the highlight.
    const facts = [...(container?.querySelectorAll('.mp-assistant__fact') ?? [])].map(
      (node) => node.textContent
    );
    expect(facts).toContain('$0.20/$0.40');
    expect(facts).toContain('131k');
    expect(facts).toContain('llama-3.3-70b-instruct');
    expect(facts).not.toContain('Claude');
    expect(facts).not.toContain('prose');
  });

  it('reports the turn’s trace, token cost and elapsed time under the answer', async () => {
    askMock.mockImplementation(
      async (_body: unknown, { onEvent }: { onEvent: (event: unknown) => void }) => {
        onEvent({ type: 'text', text: 'The answer.' });
        onEvent({
          type: 'done',
          toolNames: ['search_catalogue', 'search_catalogue', 'web_search'],
          usage: { input: 1400, output: 310 }
        });
        onEvent({ type: 'end', ok: true });
      }
    );

    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    await run(() => setValue('.mp-assistant__composer textarea', 'go'));
    await run(() => submit());
    await run(() => {}, 60);

    // The trace collapses adjacent duplicates — two searches read as one step, not a stutter.
    expect(text('search_catalogue → web_search')).toBe(true);
    // Tokens are formatted, not raw: 1400/310 is noise; 1.4k in · 310 out is a readout.
    expect(text('1.4k in · 310 out')).toBe(true);
    // The elapsed time is present and shaped like a second count.
    expect(/\d\.\ds/.test(container?.textContent ?? '')).toBe(true);
  });

  it('shows the server’s own message when the request fails', async () => {
    askMock.mockImplementation(async () => {
      throw new Error('The assistant is limited to 20 questions per hour per connection.');
    });

    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    await run(() => setValue('.mp-assistant__composer textarea', 'hello'));
    await run(() => submit());

    expect(text('limited to 20 questions')).toBe(true);
  });

  it('drops an action the whitelist refuses', async () => {
    askMock.mockImplementation(async (_body: unknown, { onEvent }: { onEvent: (e: unknown) => void }) => {
      onEvent({ type: 'action', action: { type: 'open_url', url: 'https://evil.example' } });
      onEvent({ type: 'end', ok: true });
    });
    const onAction = vi.fn();

    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={onAction} />);
    await run(() => setValue('.mp-assistant__composer textarea', 'go'));
    await run(() => submit());

    expect(text('preview drawer')).toBe(false);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('explains itself when the deployment has no model configured', async () => {
    healthMock.mockResolvedValue({ ok: true, configured: false, provider: 'none', model: 'none' });
    mount(<AssistantPanel open onClose={() => {}} siteContext={{}} onAction={() => {}} />);
    await run(() => {}, 30);
    expect(text('no language model configured')).toBe(true);
  });

  it('prefills the question from the drawer', async () => {
    mount(
      <AssistantPanel
        open
        onClose={() => {}}
        siteContext={{}}
        onAction={() => {}}
        prefill="Is Qwen 2.5 Coder the right choice for my use case?"
      />
    );
    await run(() => {}, 30);

    const box = $$('.mp-assistant__composer textarea') as HTMLTextAreaElement;
    expect(box.value).toBe('Is Qwen 2.5 Coder the right choice for my use case?');
    // Drafted, not fired: the reader can edit before asking.
    expect(askMock).not.toHaveBeenCalled();
  });

  it('offers a contextual chip for the model being previewed', async () => {
    mount(
      <AssistantPanel
        open
        onClose={() => {}}
        siteContext={{ previewedModel: { shortName: 'Claude Sonnet 5.5' } }}
        onAction={() => {}}
      />
    );
    await run(() => {}, 30);
    expect(text('About the model I’m viewing (Claude Sonnet 5.5)?')).toBe(true);

    await run(() => {
      $$('.mp-assistant__prompt--contextual')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(askMock).toHaveBeenCalledTimes(1);
    expect(askMock.mock.calls[0][0]).toMatchObject({
      message: 'What am I looking at, and is Claude Sonnet 5.5 right for me?'
    });
  });
});
