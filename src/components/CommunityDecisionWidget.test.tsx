// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../services/communityDecisionClient', () => ({
  fetchCommunityDecision: vi.fn(),
  submitCommunityVote: vi.fn()
}));

import { CommunityDecisionWidget } from './CommunityDecisionWidget';
import {
  fetchCommunityDecision,
  submitCommunityVote
} from '../services/communityDecisionClient';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const fetchDecision = vi.mocked(fetchCommunityDecision);
const submitVote = vi.mocked(submitCommunityVote);

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(node));
}

function text() {
  return container?.textContent ?? '';
}

async function settle() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe('CommunityDecisionWidget', () => {
  it('renders the persistent topic and its truth boundary', async () => {
    fetchDecision.mockResolvedValue({
      ok: true,
      hasVoted: false,
      decision: {
        id: 'decision-1',
        question: 'Which technical guide should AI Model Pulse publish next?',
        options: [
          { id: 'evals', label: 'Evaluation engineering' },
          { id: 'routing', label: 'Reliable model routing' }
        ],
        category: 'editorial',
        opensAt: '2026-11-25T12:00:00.000Z',
        closesAt: '2026-12-02T12:00:00.000Z',
        createdAt: '2026-11-25T12:00:00.000Z',
        closedAt: null,
        winnerOptionId: null,
        rationale: null,
        totalVotes: 3,
        results: [
          { optionId: 'evals', label: 'Evaluation engineering', votes: 2 },
          { optionId: 'routing', label: 'Reliable model routing', votes: 1 }
        ]
      }
    });
    mount(<CommunityDecisionWidget />);
    await settle();
    expect(text()).toContain('Help AI Model Pulse choose what to publish next');
    expect(text()).toContain('Which technical guide should AI Model Pulse publish next?');
    expect(text()).toContain('It never proves a fact, price, security property');
    expect(container?.querySelectorAll('input[type="radio"]')).toHaveLength(2);
  });

  it('names the radio group after the brand, not a retired working name', async () => {
    // The radio group's `name` is in the HTML a reader can read, and it used to carry a
    // working name the site retired. A radio group is only a group while the name is
    // the same on every option, so the check is that they agree — and that the name is
    // the current one.
    const decision = {
      id: 'decision-1',
      question: 'Which format?',
      options: [{ id: 'tutorial', label: 'Tutorial' }, { id: 'reference', label: 'Reference' }],
      category: 'format' as const,
      opensAt: '2026-11-25T12:00:00.000Z',
      closesAt: '2026-12-02T12:00:00.000Z',
      createdAt: '2026-11-25T12:00:00.000Z',
      closedAt: null,
      winnerOptionId: null,
      rationale: null,
      totalVotes: 0,
      results: []
    };
    fetchDecision.mockResolvedValue({ ok: true, hasVoted: false, decision });
    mount(<CommunityDecisionWidget />);
    await settle();
    const names = Array.from(container?.querySelectorAll('input[type="radio"]') ?? []).map(
      (input) => (input as HTMLInputElement).name
    );
    expect(names).toHaveLength(2);
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBe('modelpulse-community-decision');
  });

  it('submits the selected option once', async () => {
    const decision = {
      id: 'decision-1',
      question: 'Which format?',
      options: [{ id: 'tutorial', label: 'Tutorial' }, { id: 'reference', label: 'Reference' }],
      category: 'format' as const,
      opensAt: '2026-11-25T12:00:00.000Z',
      closesAt: '2026-12-02T12:00:00.000Z',
      createdAt: '2026-11-25T12:00:00.000Z',
      closedAt: null,
      winnerOptionId: null,
      rationale: null,
      totalVotes: 0,
      results: []
    };
    fetchDecision.mockResolvedValue({ ok: true, hasVoted: false, decision });
    submitVote.mockResolvedValue({ ok: true, hasVoted: true, decision });
    mount(<CommunityDecisionWidget />);
    await settle();
    const radio = container?.querySelector('input[value="tutorial"]') as HTMLInputElement;
    act(() => {
      radio.click();
    });
    const button = container?.querySelector('button') as HTMLButtonElement;
    await act(async () => {
      button.click();
      await Promise.resolve();
    });
    expect(submitVote).toHaveBeenCalledWith('tutorial');
    expect(text()).toContain('Your vote was recorded');
  });

  it('stays visible when no decision is open', async () => {
    fetchDecision.mockResolvedValue({ ok: true, hasVoted: false, decision: null });
    mount(<CommunityDecisionWidget />);
    await settle();
    expect(text()).toContain('Help AI Model Pulse choose what to publish next');
    expect(text()).toContain('No question is open right now');
  });
});
