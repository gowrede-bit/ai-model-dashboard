import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCommunityDecision, submitCommunityVote } from './communityDecisionClient';

/**
 * The vote widget's client.
 *
 * A vote is a public act, so the two things that must never drift are the shape a *successful*
 * answer has and the fact that a **refused** vote comes back as a result rather than a thrown
 * error. A reader whose vote was refused must be told, not handed a rejection that reads as a
 * broken page.
 *
 * The stub is scoped: `vi.stubGlobal` plus `vi.unstubAllGlobals`, because a `global.fetch`
 * assignment left behind would quietly rewrite every later test file's network calls.
 */
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body))
  } as Response;
}

const DECISION = {
  id: 'decision-1',
  question: 'Which piece comes next?',
  options: [{ id: 'opt-1', label: 'TTFT is not throughput' }],
  category: 'editorial',
  opensAt: '2026-12-01T00:00:00.000Z',
  closesAt: '2026-12-02T14:11:00.000Z',
  createdAt: '2026-12-01T00:00:00.000Z',
  closedAt: null,
  winnerOptionId: null,
  rationale: null,
  totalVotes: 0,
  results: [{ optionId: 'opt-1', label: 'TTFT is not throughput', votes: 0 }]
};

describe('fetchCommunityDecision', () => {
  it('returns the decision and whether this reader has already voted', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(200, { ok: true, decision: DECISION, hasVoted: false }))
    );

    await expect(fetchCommunityDecision()).resolves.toEqual({
      ok: true,
      decision: DECISION,
      hasVoted: false
    });
  });

  it('throws the service\'s own message when the decision is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(503, { ok: false, message: 'The decision service is unavailable.' }))
    );

    await expect(fetchCommunityDecision()).rejects.toThrow('The decision service is unavailable.');
  });

  it('says the answer was malformed rather than reading it as a decision', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(200, '<!doctype html>not json')));

    await expect(fetchCommunityDecision()).rejects.toThrow('returned malformed JSON');
  });
});

describe('submitCommunityVote', () => {
  it('returns a recorded vote with the new decision state', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(200, { ok: true, decision: DECISION, hasVoted: true }))
    );

    await expect(submitCommunityVote('opt-1')).resolves.toEqual({
      ok: true,
      decision: DECISION,
      hasVoted: true
    });
  });

  it('returns a refused vote as a result, not as a thrown error', async () => {
    // A vote the server refuses — already voted, a closed decision, an unknown option — is a
    // fact about the vote, and the panel renders it. Throwing here would turn a normal answer
    // into an error state.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(409, { ok: false, message: 'One vote per account.', code: 'already_voted' })
      )
    );

    await expect(submitCommunityVote('opt-1')).resolves.toMatchObject({
      ok: false,
      error: 'One vote per account.',
      code: 'already_voted',
      hasVoted: false
    });
  });

  it('posts only the option id, and only to the site\'s own endpoint', async () => {
    const spy = vi.fn(async () => jsonResponse(200, { ok: true, decision: DECISION, hasVoted: true }));
    vi.stubGlobal('fetch', spy);

    await submitCommunityVote('opt-1');

    const [url, init] = spy.mock.calls[0];
    expect(url).toBe('/community-api/vote');
    expect(init?.method).toBe('POST');
    expect(init?.credentials).toBe('same-origin');
    expect(JSON.parse(String(init?.body))).toEqual({ optionId: 'opt-1' });
  });
});
