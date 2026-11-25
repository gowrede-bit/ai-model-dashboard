export interface CommunityDecisionOption {
  optionId: string;
  label: string;
  votes: number;
}

export interface CommunityDecision {
  id: string;
  question: string;
  options: Array<{ id: string; label: string }>;
  category: 'editorial' | 'format' | 'low_risk_product';
  opensAt: string;
  closesAt: string;
  createdAt: string;
  closedAt: string | null;
  winnerOptionId: string | null;
  rationale: string | null;
  totalVotes: number;
  results: CommunityDecisionOption[];
}

export interface CommunityDecisionState {
  ok: boolean;
  decision: CommunityDecision | null;
  hasVoted: boolean;
}

export interface CommunityVoteResult {
  ok: boolean;
  decision: CommunityDecision | null;
  hasVoted: boolean;
  error?: string;
  code?: string;
}

async function readJson(response: Response): Promise<any> {
  const text = await response.text();
  if (text.trim() === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('The decision service returned malformed JSON.');
  }
}

export async function fetchCommunityDecision(
  signal?: AbortSignal
): Promise<CommunityDecisionState> {
  const response = await fetch('/community-api/decision', {
    credentials: 'same-origin',
    headers: { accept: 'application/json' },
    signal
  });
  const payload = await readJson(response);
  if (!response.ok || payload?.ok !== true) {
    throw new Error(payload?.message ?? 'The decision service is unavailable.');
  }
  return {
    ok: true,
    decision: payload.decision ?? null,
    hasVoted: payload.hasVoted === true
  };
}

export async function submitCommunityVote(optionId: string): Promise<CommunityVoteResult> {
  const response = await fetch('/community-api/vote', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ optionId })
  });
  const payload = await readJson(response);
  if (!response.ok || payload?.ok !== true) {
    return {
      ok: false,
      decision: payload?.decision ?? null,
      hasVoted: payload?.hasVoted === true,
      error: payload?.message ?? 'The vote could not be recorded.',
      code: payload?.code
    };
  }
  return {
    ok: true,
    decision: payload.decision ?? null,
    hasVoted: payload.hasVoted === true
  };
}
