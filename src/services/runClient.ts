/**
 * The browser's side of saved playground runs.
 *
 * A run is private when saved. Publishing it creates a `/r/<slug>` page that shows the models and
 * the measured numbers and never the prompt.
 */
import { apiFetch, readToken, AuthRequestError } from './authClient';

export interface SavedRunResult {
  id: string;
  status: 'completed' | 'failed';
  ttftMs: number | null;
  latencyMs: number | null;
  totalTimeMs: number | null;
  tokensPerSec: number | null;
  tokenCount: number | null;
  cost: number | null;
  errorMessage: string | null;
}

export interface SavedRun {
  id: string;
  title: string;
  models: string[];
  results: SavedRunResult[];
  isPublic: boolean;
  publicSlug: string | null;
  createdAt: string;
  updatedAt: string;
  prompt?: string;
}

function requireToken(): string {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to save a run.', 401);
  return token;
}

export async function saveRun(input: {
  title: string;
  prompt: string;
  models: string[];
  results: SavedRunResult[];
  isPublic?: boolean;
}): Promise<SavedRun> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/runs', {
    method: 'POST',
    token,
    body: input
  });
  return payload.run as SavedRun;
}

export async function fetchRuns(): Promise<SavedRun[]> {
  const token = readToken();
  if (!token) return [];
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/runs', { token });
  return (payload.runs as SavedRun[] | undefined) ?? [];
}

export async function deleteRun(id: string): Promise<void> {
  const token = requireToken();
  await apiFetch(`/auth-api/runs/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}

export async function publishRun(id: string, isPublic: boolean): Promise<SavedRun> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>(`/auth-api/runs/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
    token,
    body: { isPublic }
  });
  return payload.run as SavedRun;
}

export function publicRunUrl(run: SavedRun, origin: string): string | null {
  if (!run.isPublic || !run.publicSlug) return null;
  return `${origin.replace(/\/+$/, '')}/r/${run.publicSlug}`;
}
