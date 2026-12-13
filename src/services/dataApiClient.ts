/**
 * The browser's side of the public data API.
 *
 * Endpoints live under `/auth-api/data/*` and are authenticated with an API key, not a session
 * token. Keys are created in the account UI and sent as `Authorization: Bearer <key>`.
 *
 * ## Authentication
 *
 * The key is stored in `localStorage` under `modelpulse_api_key`. Every call sends it; every
 * failure is an `AuthRequestError` carrying a stable `code`.
 */

import { readToken } from './authClient';

const API_KEY_STORAGE_KEY = 'modelpulse_api_key';

export type PlanId = 'free' | 'pro';

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: PlanId;
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: number;
  created_at: string;
  updated_at: string;
  plan_name: string;
  plan_description: string;
  price_monthly_inr: number;
  price_yearly_inr: number;
  currency: string;
  features: string;
  history_days: number;
  data_api_access: number;
  export_access: number;
  pro_alerts: number;
  /** Present on the subscription response: the one Pro trial, if it exists. */
  trial?: { startedAt: string; endsAt: string; active: boolean } | null;
  trialActive?: boolean;
  effectivePlanId?: PlanId;
}

export interface Plan {
  id: PlanId;
  name: string;
  description: string;
  price_monthly_inr: number;
  price_yearly_inr: number;
  currency: string;
  features: string;
  history_days: number;
  data_api_access: number;
  export_access: number;
  pro_alerts: number;
}

/**
 * Whether this deployment can take money, as the server reports it.
 *
 * Read from the plans response rather than inferred from a failed checkout: the page has to know
 * *before* drawing a Subscribe button, because a button that only fails after being pressed is
 * the same broken promise as a wrong number. `configured` defaults to false — the server has to
 * affirm it.
 */
export interface BillingStatus {
  provider: string;
  configured: boolean;
  currency: string;
}

export interface PriceHistory {
  generatedAt: string;
  firstRunAt: string;
  medianInput: number | null;
  medianOutput: number | null;
  priced: number;
  free: number;
  unpriced: number;
  changes: number;
  up: number;
  down: number;
  spanDays: number;
  history: Array<{ day: string; up: number; down: number }>;
}

export interface ProviderStatusDay {
  day: string;
  status: string;
  worstStatus: string;
  latencyMs: number | null;
  httpCode: number | null;
  detail: string | null;
  worstDetail: string | null;
  worstLatencyMs: number | null;
}

export interface StatusHistory {
  historyDays: number;
  providers: Record<string, ProviderStatusDay[]>;
}

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  revokedAt: string | null;
}

export interface CreateApiKeyResult {
  id: string;
  key: string; // shown once, never stored again
  keyPrefix: string;
  name: string;
  createdAt: string;
  expiresAt: string | null;
}

const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
export const DATA_API_BASE = (meta.env?.VITE_AUTH_BASE ?? '').replace(/\/+$/, '');

export class DataApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 0) {
    super(message);
    this.name = 'DataApiError';
    this.code = code;
    this.status = status;
  }
}

export function readApiKey(): string | null {
  try {
    const value = localStorage.getItem(API_KEY_STORAGE_KEY);
    return value && value.trim() !== '' ? value : null;
  } catch {
    return null;
  }
}

export function writeApiKey(key: string | null): void {
  try {
    if (key) localStorage.setItem(API_KEY_STORAGE_KEY, key);
    else localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // Nothing to do.
  }
}

async function dataApiFetch<T>(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}): Promise<T> {
  const key = readApiKey();
  const token = readToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (key) headers.authorization = `Bearer ${key}`;
  else if (token) headers.authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${DATA_API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new DataApiError('network', 'Cannot reach the data API. Is the server running?', 0);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const record = (payload ?? {}) as Record<string, unknown>;

  if (!response.ok) {
    const code = (typeof record.code === 'string' ? record.code : 'unknown') as string;
    const message =
      typeof record.message === 'string' && record.message !== ''
        ? record.message
        : `The data API refused that request (HTTP ${response.status}).`;
    throw new DataApiError(code, message, response.status);
  }

  return record as T;
}

/** All subscription plans with their entitlements, plus whether checkout works here. */
export async function fetchPlans(): Promise<{ plans: Plan[]; billing: BillingStatus }> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/plans');
  const raw = payload.plans as Array<Record<string, unknown>> | undefined;
  const billingRaw = payload.billing as Record<string, unknown> | undefined;
  const plans = Array.isArray(raw)
    ? (raw.map((p) => ({
        id: String(p.id) as PlanId,
        name: String(p.name),
        description: String(p.description),
        price_monthly_inr: typeof p.price_monthly_inr === 'number' ? p.price_monthly_inr : 0,
        price_yearly_inr: typeof p.price_yearly_inr === 'number' ? p.price_yearly_inr : 0,
        currency: String(p.currency),
        features: String(p.features),
        history_days: typeof p.history_days === 'number' ? p.history_days : 30,
        data_api_access: typeof p.data_api_access === 'number' ? p.data_api_access : 0,
        export_access: typeof p.export_access === 'number' ? p.export_access : 0,
        pro_alerts: typeof p.pro_alerts === 'number' ? p.pro_alerts : 0
      })) as Plan[])
    : [];

  return {
    plans,
    billing: {
      provider: typeof billingRaw?.provider === 'string' ? billingRaw.provider : 'razorpay',
      // Fail closed: a server that did not say "configured" is treated as unable to take money.
      configured: billingRaw?.configured === true,
      currency: typeof billingRaw?.currency === 'string' ? billingRaw.currency : 'INR'
    }
  };
}

/** The calling user's current subscription, joined with its plan. */
export async function fetchSubscription(): Promise<Subscription | null> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/subscription');
  const sub = payload.subscription;
  if (!sub) return null;
  // The trial is an entitlement window, not a subscription row. It travels beside the row so the
  // billing page can say "Pro until 27 Dec" without pretending a payment happened.
  return {
    ...(sub as Subscription),
    trial: (payload.trial as Subscription['trial']) ?? null,
    trialActive: payload.trialActive === true,
    effectivePlanId: (payload.effectivePlanId as PlanId | undefined) ?? (sub as Subscription).plan_id
  };
}

/** Start Stripe checkout for a plan. Returns the checkout URL to navigate to. */
export async function createCheckout(planId: PlanId, priceType: 'monthly' | 'yearly'): Promise<{
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/subscription/checkout', {
    method: 'POST',
    body: { planId, priceType }
  });
  return {
    orderId: typeof payload.orderId === 'string' ? payload.orderId : '',
    amount: typeof payload.amount === 'number' ? payload.amount : 0,
    currency: typeof payload.currency === 'string' ? payload.currency : 'INR',
    keyId: typeof payload.keyId === 'string' ? payload.keyId : ''
  };
}

/** Open the Stripe customer portal. Returns the portal URL. */
export async function openBillingPortal(): Promise<string> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/billing/portal', {
    method: 'GET'
  });
  const url = typeof payload.url === 'string' ? payload.url : 'https://dashboard.razorpay.com/';
  return url;
}

export interface PaymentCheck {
  /** Whether this server has credentials at all. */
  configured: boolean;
  /** Whether the payment provider accepted them, when it was asked. */
  accepted: boolean;
  /** The provider's HTTP status, or 0 when it could not be reached. */
  status: number;
  /** One sentence for the person who pressed the button. */
  detail: string;
}

/**
 * Ask the server whether its payment credentials actually work.
 *
 * Read-only on the provider's side — it lists one order rather than creating one. It exists
 * because "checkout does not open" looks the same whether the keys are wrong or something else
 * is, and guessing between those two costs a lot of clicking.
 */
export async function checkPaymentConnection(): Promise<PaymentCheck> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/billing/check');
  return {
    configured: payload.configured === true,
    accepted: payload.accepted === true,
    status: typeof payload.status === 'number' ? payload.status : 0,
    detail: typeof payload.detail === 'string' ? payload.detail : 'No answer from the payment provider.'
  };
}

/** List the calling user's API keys. */
export async function listApiKeys(): Promise<ApiKey[]> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/api-keys');
  const raw = payload.keys as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(raw)) return [];
  return raw.map((k) => ({
    id: String(k.id),
    name: String(k.name),
    keyPrefix: String(k.keyPrefix ?? ''),
    // The list endpoint aliases this one column to camelCase (`key_prefix AS keyPrefix`) while
    // leaving the timestamps snake_case, so the wire is mixed. Reading `key_prefix` here is what
    // printed "undefined…" in every row's prefix badge.
    // `=== null` was not enough either: a key with no expiry is absent from the JSON rather than
    // null, and `String(undefined)` is the string "undefined" — which a panel would have rendered
    // as an expiry date that says nothing. Anything that is not a string is null.
    lastUsedAt: typeof k.last_used_at === 'string' ? k.last_used_at : null,
    expiresAt: typeof k.expires_at === 'string' ? k.expires_at : null,
    createdAt: String(k.created_at),
    revokedAt: typeof k.revoked_at === 'string' ? k.revoked_at : null
  })) as ApiKey[];
}

/** Create a new API key. Returns the plaintext key exactly once. */
export async function createApiKey({ name, expiresAt }: { name: string; expiresAt?: string }): Promise<CreateApiKeyResult> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/api-keys', {
    method: 'POST',
    body: { name, expiresAt: expiresAt ?? null }
  });

  // The row is nested under `key` — the same envelope every other endpoint on this service uses.
  // Returning the envelope instead of the row made `result.key` an object, which the panel then
  // rendered as a React child and blanked the whole app with "Objects are not valid as a React
  // child". Found in a browser, not in the unit test, because the unit test mocked the shape I
  // had assumed rather than the shape the server sends.
  const key = payload.key as CreateApiKeyResult | undefined;
  if (!key || typeof key.key !== 'string') {
    throw new DataApiError('create_failed', 'The server created the key but did not return it.');
  }
  return key;
}

/** Verify a Razorpay payment with the backend. */
export async function verifyPayment({
  paymentId,
  orderId,
  signature
}: {
  paymentId: string;
  orderId: string;
  signature: string;
}): Promise<{ ok: boolean }> {
  const payload = await dataApiFetch<Record<string, unknown>>('/auth-api/billing/webhook', {
    method: 'POST',
    body: {
      razorpay_payment_id: paymentId,
      razorpay_order_id: orderId,
      razorpay_signature: signature
    }
  });
  return { ok: payload.ok === true };
}

/** Revoke an API key. */
export async function revokeApiKey(keyId: string): Promise<void> {
  await dataApiFetch(`/auth-api/api-keys/${encodeURIComponent(keyId)}`, { method: 'DELETE' });
}

/** The price index level and its recorded movements. */
export async function fetchPriceHistory({ days }: { days?: number }): Promise<PriceHistory> {
  const search = days !== undefined ? `?days=${days}` : '';
  const payload = await dataApiFetch<Record<string, unknown>>(`/auth-api/data/price-history${search}`);
  return payload as unknown as PriceHistory;
}

/** Per-provider uptime / state history. */
export async function fetchStatusHistory({ days, providerId }: { days?: number; providerId?: string }): Promise<StatusHistory> {
  const params = new URLSearchParams();
  if (days !== undefined) params.set('days', String(days));
  if (providerId) params.set('provider_id', providerId);
  const search = params.toString() ? `?${params.toString()}` : '';
  const payload = await dataApiFetch<Record<string, unknown>>(`/auth-api/data/status-history${search}`);
  return payload as unknown as StatusHistory;
}

/** Export price, status or catalogue data as CSV or JSON. Returns a downloadable blob URL. */
export async function exportData({
  type,
  format
}: {
  type: 'price-history' | 'status-history' | 'catalogue';
  format: 'csv' | 'json';
}): Promise<string> {
  await dataApiFetch<Record<string, unknown>>(`/auth-api/data/export?type=${type}&format=${format}`, {
    method: 'GET'
  });
  // The endpoint returns a file attachment directly; we re-fetch as a blob for download.
  const key = readApiKey();
  const resp = await fetch(`${DATA_API_BASE}/auth-api/data/export?type=${type}&format=${format}`, {
    headers: key ? { authorization: `Bearer ${key}` } : {}
  });
  if (!resp.ok) throw new DataApiError('export_failed', 'Export failed.', resp.status);
  const blob = await resp.blob();
  return URL.createObjectURL(blob);
}
