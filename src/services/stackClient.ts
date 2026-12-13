/**
 * The browser's side of saved stacks, trials and alert channels.
 *
 * All of it goes through the account service, with the session token the browser already holds.
 * The client does not decide what a plan allows; it sends the request and shows the server's
 * answer, so the limits are the same in the UI and in a script.
 */
import { apiFetch, readToken, AuthRequestError } from './authClient';

export type StackModel = { id: string; inputTokens: number; outputTokens: number };

export interface SavedStack {
  id: string;
  name: string;
  isPublic: boolean;
  publicSlug: string | null;
  models: StackModel[];
  createdAt: string;
  updatedAt: string;
}

export interface StackLimits {
  stacks: number;
  models: number;
}

export interface Trial {
  startedAt: string;
  endsAt: string;
  active: boolean;
}

export interface StackEntitlements {
  pro: boolean;
  planId: 'free' | 'pro';
  effectivePlanId: 'free' | 'pro';
  trial: Trial | null;
  limits: StackLimits;
}

export interface StackListResponse {
  stacks: SavedStack[];
  count: number;
  limits: StackLimits;
  plan: StackEntitlements;
}

export type ChannelKind = 'slack' | 'discord' | 'webhook';

export interface AlertChannel {
  id: string;
  kind: ChannelKind;
  label: string;
  hint: string;
  createdAt: string;
  lastSentAt: string | null;
  lastError: string | null;
  failures: number;
}

function requireToken(): string {
  const token = readToken();
  if (!token) throw new AuthRequestError('unauthenticated', 'Sign in to use saved stacks.', 401);
  return token;
}

export async function fetchStacks(): Promise<StackListResponse> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/stacks', { token });
  return {
    stacks: (payload.stacks as SavedStack[] | undefined) ?? [],
    count: Number(payload.count ?? 0),
    limits: (payload.limits as StackLimits | undefined) ?? { stacks: 1, models: 5 },
    plan: payload.plan as StackEntitlements
  };
}

export async function createStack(input: {
  name: string;
  models: StackModel[];
  isPublic?: boolean;
}): Promise<{ stack: SavedStack; limits: StackLimits }> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/stacks', {
    method: 'POST',
    token,
    body: input
  });
  return { stack: payload.stack as SavedStack, limits: payload.limits as StackLimits };
}

export async function updateStack(
  id: string,
  input: { name?: string; models?: StackModel[]; isPublic?: boolean }
): Promise<SavedStack> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>(`/auth-api/stacks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input
  });
  return payload.stack as SavedStack;
}

export async function deleteStack(id: string): Promise<void> {
  const token = requireToken();
  await apiFetch(`/auth-api/stacks/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}

export async function publishStack(id: string, isPublic: boolean): Promise<SavedStack> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>(
    `/auth-api/stacks/${encodeURIComponent(id)}/publish`,
    { method: 'POST', token, body: { isPublic } }
  );
  return payload.stack as SavedStack;
}

export async function startTrial(): Promise<{ trial: Trial; alreadyStarted: boolean }> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/trial', { method: 'POST', token });
  return {
    trial: payload.trial as Trial,
    alreadyStarted: payload.alreadyStarted === true
  };
}

export async function fetchChannels(): Promise<{ channels: AlertChannel[]; pro: boolean }> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/channels', { token });
  return {
    channels: (payload.channels as AlertChannel[] | undefined) ?? [],
    pro: payload.pro === true
  };
}

export async function createChannel(input: {
  kind: ChannelKind;
  label?: string;
  url: string;
}): Promise<AlertChannel> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>('/auth-api/channels', {
    method: 'POST',
    token,
    body: input
  });
  return payload.channel as AlertChannel;
}

export async function deleteChannel(id: string): Promise<void> {
  const token = requireToken();
  await apiFetch(`/auth-api/channels/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}

export async function testChannel(id: string): Promise<{ ok: boolean; status: number; error: string | null }> {
  const token = requireToken();
  const payload = await apiFetch<Record<string, unknown>>(
    `/auth-api/channels/${encodeURIComponent(id)}/test`,
    { method: 'POST', token, body: {} }
  );
  return {
    ok: payload.ok === true,
    status: Number(payload.status ?? 0),
    error: typeof payload.error === 'string' ? payload.error : null
  };
}

/** The public address of a published stack, or null when it is private. */
export function publicStackUrl(stack: SavedStack, origin: string): string | null {
  if (!stack.isPublic || !stack.publicSlug) return null;
  return `${origin.replace(/\/+$/, '')}/s/${stack.publicSlug}`;
}