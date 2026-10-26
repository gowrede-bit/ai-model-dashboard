import { describe, it, expect } from 'vitest';

import { BILLING_UNAVAILABLE_NOTE, billingNotice, planCta } from './billingReadiness';
import type { BillingStatus } from './dataApiClient';

/**
 * What the pricing page may offer.
 *
 * The rule exists because the page used to offer a Subscribe button on a deployment that could not
 * take money: the visitor found out by pressing it and reading an error about environment
 * variables. These tests pin the two states a plan card can be in, and — more importantly — that
 * a missing billing flag is read as "cannot pay", never as "can".
 */
const free = { id: 'free' as const, price_monthly_inr: 0 };
const pro = { id: 'pro' as const, price_monthly_inr: 299 };

const configured: BillingStatus = { provider: 'razorpay', configured: true, currency: 'INR' };
const unconfigured: BillingStatus = { provider: 'razorpay', configured: false, currency: 'INR' };

describe('planCta', () => {
  it('marks the plan the reader is on, and offers nothing to buy', () => {
    expect(planCta(free, { currentPlanId: 'free', billingConfigured: true })).toEqual({
      kind: 'current',
      disabled: false
    });
    expect(planCta(pro, { currentPlanId: 'pro', billingConfigured: true })).toEqual({
      kind: 'current',
      disabled: false
    });
  });

  it('offers the paid plan when this deployment can take money', () => {
    expect(planCta(pro, { currentPlanId: 'free', billingConfigured: true })).toEqual({
      kind: 'subscribe',
      disabled: false
    });
  });

  it('offers nothing buyable when it cannot — and the button is inert, not merely sad', () => {
    expect(planCta(pro, { currentPlanId: 'free', billingConfigured: false })).toEqual({
      kind: 'unavailable',
      disabled: true
    });
  });

  it('treats moving onto the free plan as a cancellation, not an upgrade', () => {
    expect(planCta(free, { currentPlanId: 'pro', billingConfigured: true })).toEqual({
      kind: 'switch',
      disabled: false
    });
  });

  it('keeps that route open even when checkout is off, because it takes no payment', () => {
    expect(planCta(free, { currentPlanId: 'pro', billingConfigured: false })).toEqual({
      kind: 'switch',
      disabled: false
    });
  });
});

describe('billingNotice', () => {
  it('says nothing when checkout works', () => {
    expect(billingNotice(configured)).toBeNull();
  });

  it('explains the state without naming the deployment’s environment variables', () => {
    const note = billingNotice(unconfigured);
    expect(note).toBe(BILLING_UNAVAILABLE_NOTE);
    expect(note).not.toMatch(/RAZORPAY|process\.env|\.env|server|configured/i);
  });

  it('treats an unanswered status as unavailable, so a missing flag never draws a live button', () => {
    expect(billingNotice(null)).toBe(BILLING_UNAVAILABLE_NOTE);
  });
});
