/**
 * Billing page — subscription management and plan upgrade.
 *
 * Tech-focused design: dark glass surfaces, monospace accents, acute angles, and
 * honest pricing with no dark patterns. Free tier is fully usable; Pro unlocks
 * the data API, exports, and one year of status history.
 *
 * Payments via Razorpay (UPI, cards, net banking) — invite-free in India.
 *
 * ## What the page refuses to do
 *
 * Draw a Subscribe button on a deployment that cannot take money. The server reports whether
 * checkout works (`billing.configured`), and when it does not the paid CTAs are inert and the
 * page says so in one plain sentence — instead of offering a button whose only outcome is an
 * error naming the operator's environment variables. See `services/billingReadiness.ts`.
 */
import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CreditCard, Lock, ShieldCheck, TrendingUp, Zap } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ApiKeysPanel } from './ApiKeysPanel';
import {
  checkPaymentConnection,
  createCheckout,
  fetchPlans,
  fetchSubscription,
  openBillingPortal,
  verifyPayment,
  DataApiError,
  type BillingStatus,
  type PaymentCheck,
  type Plan,
  type Subscription
} from '../services/dataApiClient';
import { billingNotice, planCta } from '../services/billingReadiness';
import { planFeatureBullets } from '../services/planFeatures';
import { startTrial } from '../services/stackClient';
import '../styles/billing.css';

interface BillingPageProps {
  onBack: () => void;
  /** Open the sign-in dialog. The pricing page is public, so a visitor may arrive signed out. */
  onSignIn?: () => void;
}

/** Razorpay's checkout script, loaded once and shared by every press of a Subscribe button. */
let checkoutScript: Promise<void> | null = null;

function loadCheckoutScript(): Promise<void> {
  if (typeof window !== 'undefined' && (window as any).Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      // Let a later attempt try again rather than caching the failure forever.
      checkoutScript = null;
      // Deliberately not "check your connection": the script is refused by this site's own
      // Content-Security-Policy when the payment origins are missing from it, and blaming the
      // visitor's network for a header we sent is the wrong answer to give them.
      reject(new Error('The payment window could not open. Reload the page and try again.'));
    };
    document.head.appendChild(script);
  });
  return checkoutScript;
}

export function BillingPage({ onBack, onSignIn }: BillingPageProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [razorpayLoading, setRazorpayLoading] = useState(false);
  const [paymentCheck, setPaymentCheck] = useState<PaymentCheck | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<{ orderId: string; amount: number } | null>(null);
  const [trialBusy, setTrialBusy] = useState(false);
  const [trialError, setTrialError] = useState<string | null>(null);

  const load = useCallback(async () => {
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    setError(null);
    setNeedsSignIn(false);
    // Plans are public; the subscription is per-account. Asking for both with `Promise.all`
    // made a signed-out visitor see "Could not load plans" — an error page for what is simply
    // "you have not signed in yet", and no prices at all.
    const [plansResult, subResult] = await Promise.allSettled([fetchPlans(), fetchSubscription()]);

    if (plansResult.status === 'rejected') {
      const err = plansResult.reason;
      setError(err instanceof Error ? err.message : 'Could not load plans. Try again.');
      setLoading(false);
      return;
    }
    setPlans(plansResult.value.plans);
    setBilling(plansResult.value.billing);

    if (subResult.status === 'fulfilled') {
      setSubscription(subResult.value);
    } else if (subResult.reason instanceof DataApiError && subResult.reason.code === 'unauthenticated') {
      // Not an error: the price list is the whole point of the page for a visitor.
      setNeedsSignIn(true);
      setSubscription(null);
    } else {
      const err = subResult.reason;
      setError(err instanceof Error ? err.message : 'Could not read your subscription.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  const currentPlan = plans.find((p) => p.id === (subscription?.plan_id ?? 'free'));
  const isPro = (subscription?.plan_id === 'pro' && subscription?.status === 'active') || subscription?.trialActive === true;
  const trialActive = subscription?.trialActive === true;
  const trialUsed = Boolean(subscription?.trial) && !trialActive;
  const canPay = billing?.configured === true;
  const unavailableNote = billingNotice(billing);

  // The prices on the primary card are read from the plan rather than typed into the label: the
  // same figure is printed again in the comparison grid below, and two spellings of one price is
  // how a page ends up advertising ₹299 while charging something else.
  const proPlan = plans.find((p) => p.id === 'pro');
  const proMonthly = proPlan?.price_monthly_inr ?? 0;
  const proYearly = proPlan?.price_yearly_inr ?? 0;
  const yearlySavingPct =
    proMonthly > 0 && proYearly > 0 ? Math.round((1 - proYearly / (proMonthly * 12)) * 100) : 0;
  const currentIsPaid = (currentPlan?.price_monthly_inr ?? 0) > 0;

  const handleUpgrade = async (planId: Plan['id'], priceType: 'monthly' | 'yearly') => {
    setCheckoutError(null);
    if (!canPay) return;
    try {
      const order = await createCheckout(planId, priceType);
      if (!order.orderId || !order.keyId) {
        setCheckoutError('Could not create payment order. Try again.');
        return;
      }

      setRazorpayLoading(true);

      // The checkout window needs the script that is still loading on a cold page; awaiting it is
      // what stops the first press of Subscribe from failing on a `Razorpay is not a constructor`.
      try {
        await loadCheckoutScript();
      } catch (err) {
        setRazorpayLoading(false);
        setCheckoutError(err instanceof Error ? err.message : 'The payment window could not load.');
        return;
      }

      const options = {
        key: order.keyId,
        amount: order.amount, // in paise
        currency: order.currency,
        name: 'AI Model Pulse',
        description: 'Pro subscription',
        order_id: order.orderId,
        handler: async (response: any) => {
          try {
            const verified = await verifyPayment({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature
            });
            if (verified.ok) {
              setRazorpayLoading(false);
              setPaymentSuccess({ orderId: response.razorpay_order_id, amount: order.amount });
              // Refresh subscription status after a short delay.
              setTimeout(() => {
                void load();
                setPaymentSuccess(null);
              }, 1500);
            } else {
              setRazorpayLoading(false);
              setCheckoutError('Payment verification failed. Contact support.');
            }
          } catch (err) {
            setRazorpayLoading(false);
            setCheckoutError(err instanceof Error ? err.message : 'Payment verification failed.');
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: () => {
            setRazorpayLoading(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      setRazorpayLoading(false);
      setCheckoutError(
        err instanceof Error ? err.message : 'Could not start checkout. Try again.'
      );
    }
  };

  const handleTrial = async () => {
    setTrialBusy(true);
    setTrialError(null);
    try {
      await startTrial();
      await load();
    } catch (err) {
      setTrialError(err instanceof Error ? err.message : 'Could not start the trial.');
    } finally {
      setTrialBusy(false);
    }
  };

  const handleOpenPortal = async () => {
    setCheckoutError(null);
    try {
      const url = await openBillingPortal();
      window.location.href = url;
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Could not open billing portal. Try again.'
      );
    }
  };

  /**
   * Ask the server whether its keys actually work.
   *
   * A wrong key pair and a broken checkout look identical from here — both end with "nothing
   * opened" — so this asks the provider directly instead of leaving the reader to guess. It is
   * a manual button, not an automatic probe: every press costs one request to Razorpay.
   */
  const runPaymentCheck = async () => {
    setCheckingPayment(true);
    try {
      setPaymentCheck(await checkPaymentConnection());
    } catch (err) {
      setPaymentCheck({
        configured: true,
        accepted: false,
        status: 0,
        detail: err instanceof Error ? err.message : 'Could not check the payment connection.'
      });
    } finally {
      setCheckingPayment(false);
    }
  };

  // Pinned to `en-US` like every other number on the site: the pages are prerendered on the
  // server, so an unpinned `toLocaleString()` would print one grouping in the HTML a crawler
  // reads and another in the browser of whoever is looking. A price that reads ₹2,990 either
  // way does not have that problem — a limit of 160,000 does, because an en-IN runtime prints
  // 1,60,000 and the two documents then disagree about the same figure.
  const inr = (amount: number) => `₹${amount.toLocaleString('en-US')}`;

  // What Pro buys is static copy, so it renders while the plan table is still loading. The
  // argument should not wait on a fetch: the reader decides what the money is for before they
  // read the price, and the argument is the same whichever plan is on sale.
  const whyPro = (
    <section className="mp-billing__section">
      <div className="mp-billing__section-head">
        <h2 className="mp-billing__section-title">What Pro buys</h2>
        <p className="mp-billing__section-sub">
          Free is for reading, and it stays free — no card, no expiry. Pro is for the three things
          that cost us to keep fresh.
        </p>
      </div>
      <ul className="mp-billing__why-list">
        <li>
          <strong>The warning before the date.</strong>
          <span>
            Alerts for the models you follow, so a publisher&rsquo;s removal date reaches you before
            your code finds out.
          </span>
        </li>
        <li>
          <strong>The history after it.</strong>
          <span>
            A year of provider status and price movements, so the next question is a lookup instead
            of a rebuild.
          </span>
        </li>
        <li>
          <strong>Today&rsquo;s numbers, not yesterday&rsquo;s.</strong>
          <span>
            The public API publishes the previous build; the Pro API is the live one, with the same
            provenance and the same citations.
          </span>
        </li>
      </ul>
    </section>
  );

  if (loading) {
    return (
      <div className="mp-billing-page">
        {whyPro}
        <div className="mp-billing__skeleton" />
        <div className="mp-billing__skeleton" />
        <div className="mp-billing__skeleton" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mp-billing-page mp-billing--error">
        <div className="mp-billing__card">
          <div className="mp-billing__card-body">
            <ShieldCheck size={24} className="mp-billing__icon mp-billing__icon--warn" />
            <h1 className="mp-billing__title">Could not load plans</h1>
            <p className="mp-billing__subtitle">{error}</p>
            <button
              type="button"
              className="mp-btn mp-btn--primary"
              onClick={() => {
                setError(null);
                void load();
              }}
            >
              Try again
            </button>
            <button
              type="button"
              className="mp-btn mp-btn--ghost"
              onClick={onBack}
            >
              Back to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render the CTA for a plan card based on its state. `planCta` owns the rule; this owns the
  // markup, so "which plans can be bought here" is testable without a DOM.
  function planCtaNode(plan: Plan): React.ReactNode {
    if (needsSignIn) {
      // No "You're on this plan" for a visitor we have never met, and no Subscribe button that
      // would fail with 401. The price is the information; signing in is the action.
      return (
        <button
          type="button"
          className={`mp-btn ${isPaid(plan) ? 'mp-btn--primary' : 'mp-btn--outline'} mp-btn--full`}
          onClick={() => onSignIn?.()}
          disabled={!onSignIn}
        >
          {isPaid(plan) ? <CreditCard size={14} /> : <ArrowRight size={14} />}
          {isPaid(plan) ? 'Sign in to subscribe' : 'Create a free account'}
        </button>
      );
    }

    const cta = planCta(plan, {
      currentPlanId: subscription?.plan_id ?? 'free',
      billingConfigured: canPay
    });

    if (cta.kind === 'current') {
      return <span className="mp-plan__cta-label">You're on this plan</span>;
    }
    if (cta.kind === 'unavailable') {
      return (
        <button type="button" className="mp-btn mp-btn--outline mp-btn--full" disabled>
          <Lock size={14} /> Not available yet
        </button>
      );
    }
    if (cta.kind === 'switch') {
      return (
        <button
          type="button"
          className="mp-btn mp-btn--outline mp-btn--full"
          onClick={handleOpenPortal}
        >
          <ArrowRight size={14} /> Switch to {plan.name}
        </button>
      );
    }
    if (isPaid(plan)) {
      return (
        <button
          type="button"
          className="mp-btn mp-btn--primary mp-btn--full"
          onClick={() => void handleUpgrade(plan.id, 'monthly')}
          disabled={razorpayLoading}
        >
          <CreditCard size={14} /> Subscribe
        </button>
      );
    }
    return (
      <button
        type="button"
        className="mp-btn mp-btn--outline mp-btn--full"
        onClick={() => void handleUpgrade(plan.id, 'monthly')}
        disabled={razorpayLoading}
      >
        <TrendingUp size={14} /> Upgrade
      </button>
    );
  }

  function isCurrent(plan: Plan): boolean {
    return plan.id === (subscription?.plan_id ?? 'free');
  }

  function isPaid(plan: Plan): boolean {
    return plan.price_monthly_inr > 0;
  }

  function planFeatures(plan: Plan): React.ReactNode {
    // The plan row stores entitlement ids, not copy. Printing them straight into the list made
    // this page read like a debug view — see `services/planFeatures.ts`.
    const bullets = planFeatureBullets(plan);
    if (bullets.length === 0) return null;
    return (
      <ul className="mp-plan__features">
        {bullets.map((label) => (
          <li key={label} className="mp-plan__feature">
            <span className="mp-plan__feature-mark">✓</span>
            {label}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="mp-billing-page">
      {/* Header */}
      <header className="mp-billing__header">
        <div className="mp-billing__brand">
          <BrandMark size={28} className="mp-billing__brand-mark" />
          <div>
            <div className="mp-billing__brand-name">
              <strong>AI Model Pulse</strong>
            </div>
            <div className="mp-billing__brand-sub">Subscription &amp; billing</div>
          </div>
        </div>
        <button
          type="button"
          className="mp-btn mp-btn--ghost mp-billing__back"
          onClick={onBack}
        >
          <ArrowRight size={12} className="mp-billing__back-icon" style={{ transform: 'rotate(180deg)' }} />
          Back to dashboard
        </button>
      </header>

      <main className="mp-billing__main">
        {/* The page is reachable without a session, so say why nothing is "yours" yet. */}
        {needsSignIn && (
          <div className="mp-billing__notice">
            <Lock size={16} className="mp-billing__notice-icon" />
            <span>
              You're signed out. Prices are public — sign in to subscribe or manage billing.
            </span>
            {onSignIn && (
              <button type="button" className="mp-btn mp-btn--ghost mp-btn--sm" onClick={onSignIn}>
                Sign in
              </button>
            )}
          </div>
        )}

        {!needsSignIn && trialActive && subscription?.trial && (
          <div className="mp-billing__notice">
            <Zap size={16} className="mp-billing__notice-icon" />
            <span>
              <strong>Pro trial active.</strong> Every Pro feature is unlocked until{' '}
              {new Date(subscription.trial.endsAt).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
              . No card was taken, and nothing renews automatically.
            </span>
          </div>
        )}
        {!needsSignIn && !isPro && !trialUsed && (
          <div className="mp-billing__notice">
            <Zap size={16} className="mp-billing__notice-icon" />
            <span>
              <strong>Try Pro free for 14 days.</strong> Saved stacks, Slack and webhook alerts, the
              data API and exports. No card, one trial per account.
            </span>
            <button type="button" className="mp-btn mp-btn--ghost mp-btn--sm" onClick={() => void handleTrial()} disabled={trialBusy}>
              {trialBusy ? 'Starting…' : 'Start trial'}
            </button>
          </div>
        )}
        {trialError && (
          <div className="mp-callout mp-callout--error" role="alert">
            <span className="mp-callout__icon">
              <ShieldCheck size={14} className="mp-callout__icon--warn" />
            </span>
            <div>{trialError}</div>
          </div>
        )}

        {whyPro}

        {/*
          Both of these belong at the top. The checkout error used to render at the very bottom of
          the page, below the plan grid and the API-key section — so pressing Subscribe and having
          the order refused looked like *nothing happened at all*, because the only explanation was
          two screens below the button that was pressed.
        */}
        {checkoutError && (
          <div className="mp-callout mp-callout--error" role="alert">
            <span className="mp-callout__icon">
              <ShieldCheck size={14} className="mp-callout__icon--warn" />
            </span>
            <div>{checkoutError}</div>
          </div>
        )}

        {/* Said once, at the top: it applies to every CTA on the page. */}
        {unavailableNote && (
          <div className="mp-billing__notice">
            <Lock size={16} className="mp-billing__notice-icon" />
            <span>{unavailableNote}</span>
          </div>
        )}

        {/* Payment success banner */}
        {paymentSuccess && (
          <div className="mp-callout mp-callout--success">
            <span className="mp-callout__icon">✓</span>
            <div>
              <strong>Payment successful.</strong> Your Pro subscription is now active.
            </div>
          </div>
        )}

        {/* Current plan — only meaningful when we know who is asking. Signed out, the "All plans"
            grid below is the honest view: a price list, not a claim about the reader. */}
        {!needsSignIn && (
        <section className="mp-billing__section">
          <div className="mp-billing__section-head">
            <h2 className="mp-billing__section-title">Your plan</h2>
            {isPro && (
              <span className="mp-badge mp-badge--pro">Active</span>
            )}
          </div>
          <div className="mp-billing__plan-row">
            <div className="mp-card mp-card--plan mp-card--selected">
              <div className="mp-card__body">
                <div className="mp-plan__header">
                  <h3 className="mp-plan__name">{currentPlan?.name ?? 'Free'}</h3>
                  <span className="mp-plan__badge">
                    {isPro ? 'Pro · active' : 'Free · forever'}
                  </span>
                </div>
                <p className="mp-plan__desc">{currentPlan?.description ?? ''}</p>
                <div className="mp-plan__price">
                  <span className="mp-plan__amount">
                    {currentIsPaid ? inr(currentPlan?.price_monthly_inr ?? 0) : 'Free'}
                  </span>
                  {currentIsPaid && <span className="mp-plan__period">/month</span>}
                </div>
                {currentPlan ? planFeatures(currentPlan) : null}
                {!isPro && (
                  <>
                    <div className="mp-divider" />
                    <p className="mp-plan__note">
                      Want programmatic data access, CSV/JSON exports, and one year of
                      status history? Upgrade to Pro.
                    </p>
                  </>
                )}
                {isPro ? (
                  <button
                    type="button"
                    className="mp-btn mp-btn--primary mp-btn--full"
                    onClick={handleOpenPortal}
                  >
                    <Lock size={14} /> Manage subscription
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="mp-btn mp-btn--primary mp-btn--full"
                      onClick={() => void handleUpgrade('pro', 'monthly')}
                      disabled={razorpayLoading || !canPay}
                    >
                      <TrendingUp size={14} /> Upgrade to Pro — {inr(proMonthly)}/month
                    </button>
                    <button
                      type="button"
                      className="mp-btn mp-btn--ghost mp-btn--full"
                      onClick={() => void handleUpgrade('pro', 'yearly')}
                      disabled={razorpayLoading || !canPay}
                    >
                      <Zap size={14} /> Pro yearly — {inr(proYearly)}/year
                      {yearlySavingPct > 0 ? ` (save ~${yearlySavingPct}%)` : ''}
                    </button>
                    <div className="mp-plan__check">
                      <button
                        type="button"
                        className="mp-btn mp-btn--ghost"
                        onClick={() => void runPaymentCheck()}
                        disabled={checkingPayment}
                      >
                        {checkingPayment ? 'Testing…' : 'Test payment connection'}
                      </button>
                      {paymentCheck && (
                        <span
                          className={`mp-plan__check-result ${paymentCheck.accepted ? 'is-ok' : 'is-bad'}`}
                          role="status"
                        >
                          {paymentCheck.detail}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* All plans comparison */}
        <section className="mp-billing__section">
          <div className="mp-billing__section-head">
            <h2 className="mp-billing__section-title">All plans</h2>
            <p className="mp-billing__section-sub">
              Start free. Upgrade when you need programmatic access to your data.
            </p>
          </div>
          <div className="mp-billing__plans-grid">
            {plans.map((plan) => (
              <div key={plan.id} className="mp-card mp-card--plan">
                <div className="mp-card__body">
                  <div className="mp-plan__header">
                    <h3 className="mp-plan__name">{plan.name}</h3>
                    {isCurrent(plan) && (
                      <span className="mp-badge mp-badge--current">Current</span>
                    )}
                  </div>
                  <p className="mp-plan__desc">{plan.description}</p>
                  <div className="mp-plan__price">
                    {isPaid(plan) ? (
                      <>
                        <span className="mp-plan__amount">{inr(plan.price_monthly_inr)}</span>
                        <span className="mp-plan__period">/month</span>
                      </>
                    ) : (
                      <span className="mp-plan__amount mp-plan__amount--free">Free</span>
                    )}
                  </div>
                  {planFeatures(plan)}
                  <div className="mp-divider" />
                  <div className="mp-plan__cta">{planCtaNode(plan)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* API keys */}
        <section className="mp-billing__section">
          <div className="mp-billing__section-head">
            <h2 className="mp-billing__section-title">API keys</h2>
            <p className="mp-billing__section-sub">
              Programmatic access to price and status history. Pro feature.
            </p>
          </div>
          {isPro ? (
            <div className="mp-billing__api-note">
              <ShieldCheck size={16} className="mp-billing__api-icon" />
              <span>
                Your plan includes data API access. Create a key below and call the
                <code>/auth-api/data/*</code> endpoints with it.
              </span>
            </div>
          ) : (
            <div className="mp-billing__api-locked">
              <Lock size={16} className="mp-billing__api-lock-icon" />
              <span>
                API keys require Pro. Upgrade to generate keys and access your data
                programmatically.
              </span>
            </div>
          )}
          {isPro && <ApiKeysPanel />}
        </section>
      </main>
    </div>
  );
}
