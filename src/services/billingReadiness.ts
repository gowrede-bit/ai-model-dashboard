/**
 * What a plan card may offer, and what the page must say when it can offer nothing.
 *
 * Kept apart from `BillingPage` because the rule is the part worth testing, and because the
 * mistake it exists to prevent is a UI one: a Subscribe button that cannot work. The page used to
 * find that out only after the click — the server answered 501 and the visitor read a sentence
 * about `RAZORPAY_KEY_ID`, which is the deployment's business, not theirs.
 *
 * Two facts decide it, and both come from the server: which plan the reader is on, and whether
 * this deployment can take money at all (`billing.configured`, from `GET /auth-api/plans`).
 * Anything the server did not affirmatively say is `false` — a missing flag must never be read as
 * "payments work".
 */
import type { BillingStatus, Plan } from './dataApiClient';

export type PlanCtaKind = 'current' | 'subscribe' | 'switch' | 'unavailable';

export interface PlanCta {
  kind: PlanCtaKind;
  /** The button is inert. `unavailable` is always disabled; nothing else is. */
  disabled: boolean;
}

export function planCta(
  plan: Pick<Plan, 'id' | 'price_monthly_inr'>,
  { currentPlanId, billingConfigured }: { currentPlanId: string; billingConfigured: boolean }
): PlanCta {
  if (plan.id === currentPlanId) return { kind: 'current', disabled: false };
  // A free plan is never bought — moving onto it from Pro is a cancellation, which happens in the
  // provider's portal. Calling that "Upgrade" was the old card's mistake.
  if (plan.price_monthly_inr <= 0) return { kind: 'switch', disabled: false };
  if (!billingConfigured) return { kind: 'unavailable', disabled: true };
  return { kind: 'subscribe', disabled: false };
}

/**
 * The one sentence the page shows when checkout is not available here.
 *
 * Deliberately says nothing about environment variables, servers, or who configured what: a
 * reader on the pricing page is being told what they can and cannot do, and "not configured" is
 * an accusation aimed at the wrong person. The operator's version of this sentence is in the
 * server log, where it is actionable.
 */
export const BILLING_UNAVAILABLE_NOTE =
  'Card payments are not switched on for this deployment yet. Everything in the free plan works today, and nothing has been charged.';

/** The note to show under the plans, or `null` when checkout works. */
export function billingNotice(billing: BillingStatus | null): string | null {
  return billing?.configured === true ? null : BILLING_UNAVAILABLE_NOTE;
}
