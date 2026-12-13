import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  Sparkles, 
  Clock,
  Info,
  AlertTriangle
} from 'lucide-react';
import { PROVIDERS } from '../data/providersData';
import { KNOWN_FREE_TIERS } from '../services/metricSelectors';
import type { AIModel, FreeTierType } from '../types/model';

interface QuotaCalculatorProps {
  models: AIModel[];
}

const FREE_BADGE_CLASS: Record<FreeTierType, string> = {
  '100% Free': 'free-100',
  'Free Daily Quota': 'free-quota',
  'Free Trial Credits': 'free-credits',
  'Freemium / Paid': 'freemium',
  // A discovered model whose provider states no terms. Same neutral badge as paid: we do not
  // know it is free, so it must not be dressed as free.
  'Not published': 'freemium'
};

/**
 * The estimator's rate table, in dollars per 1M tokens.
 *
 * Both baselines use the same 3:1 input:output mix. An earlier version did not: its GPT-4o
 * figure implied a 40% output share while its Claude figure implied 25%, so the two tiles
 * compared different workloads and neither matched the rates printed beneath them.
 */
const INPUT_SHARE = 0.75;
const GPT4O_INPUT_PER_MILLION = 2.5;
const GPT4O_OUTPUT_PER_MILLION = 10;
const CLAUDE_INPUT_PER_MILLION = 3;
const CLAUDE_OUTPUT_PER_MILLION = 15;
const GPT4O_BLENDED_PER_MILLION =
  GPT4O_INPUT_PER_MILLION * INPUT_SHARE + GPT4O_OUTPUT_PER_MILLION * (1 - INPUT_SHARE);
const CLAUDE_BLENDED_PER_MILLION =
  CLAUDE_INPUT_PER_MILLION * INPUT_SHARE + CLAUDE_OUTPUT_PER_MILLION * (1 - INPUT_SHARE);

/** Whole minutes from `now` to the next UTC midnight. */
function minutesUntilUtcMidnight(now: Date): number {
  return 24 * 60 - (now.getUTCHours() * 60 + now.getUTCMinutes());
}

/** "0h 30m", "23h", "45m" — minutes kept so the countdown does not jump an hour at :59. */
function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export const QuotaCalculator: React.FC<QuotaCalculatorProps> = ({ models }) => {
  const [monthlyTokensMillions, setMonthlyTokensMillions] = useState<number>(10);

  // Derive each provider's real best free tier from the live model list. The previous
  // version hard-coded a "100% Free" badge onto the first five providers, which labelled
  // OpenAI — a paid API with a $5 trial credit — as free.
  const providerFreeTiers = useMemo(() => {
    return PROVIDERS.map((provider) => {
      const providerModels = models.filter((m) => m.providerId === provider.id);
      const freeModels = providerModels.filter((m) => KNOWN_FREE_TIERS.includes(m.freeTierType));
      const best = freeModels.find((m) => m.freeTierType === '100% Free') || freeModels[0];
      return { provider, modelCount: providerModels.length, best };
    })
      .filter((row) => row.modelCount > 0)
      .sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0));
  }, [models]);

  // Rate Limit Reset Countdowns.
  //
  // These are local wall-clock countdowns — to the next minute and the next UTC midnight — not
  // readings from any vendor's quota meter. That distinction is the whole point: most providers
  // refill on a sliding token bucket and report the true reset in response headers
  // (`x-ratelimit-reset-requests`), which a browser cannot read cross-origin. A wall-clock
  // boundary is an estimate of when a per-minute or per-day limit typically clears, and the UI
  // says so rather than dressing it up as live vendor telemetry.
  const [minuteResetSec, setMinuteResetSec] = useState<number>(60);
  const [dayResetMinutes, setDayResetMinutes] = useState<number>(() =>
    minutesUntilUtcMidnight(new Date())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setMinuteResetSec(60 - now.getSeconds());
      setDayResetMinutes(minutesUntilUtcMidnight(now));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Cost estimates at each vendor's published rates, with the same 3:1 input:output blend:
  // GPT-4o: $2.50 input / $10.00 output → $4.375 blended per 1M.
  // Claude 3.5 Sonnet: $3.00 input / $15.00 output → $6.00 blended per 1M.
  const gpt4oCost = monthlyTokensMillions * GPT4O_BLENDED_PER_MILLION;
  const claudeCost = monthlyTokensMillions * CLAUDE_BLENDED_PER_MILLION;
  const gpt4oAnnual = gpt4oCost * 12;
  const claudeAnnual = claudeCost * 12;
  const lowerAnnual = Math.min(gpt4oAnnual, claudeAnnual);
  const upperAnnual = Math.max(gpt4oAnnual, claudeAnnual);

  return (
    <div>
      {/* Page header */}
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Calculator size={18} color="var(--status-operational)" />
            Free Quotas &amp; Developer Savings Calculator
          </h2>
        </div>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
        See the published rate limits (RPM, TPM, RPD) and free-tier allowances, the wall-clock boundaries
        providers commonly reset on, and what routing through free tiers would save — within those limits.
      </p>

      {/* Reset clocks.
          Full width with the two meters side by side. Previously this sat in a
          two-column split opposite the 18-row provider list, which left ~600px of
          dead space under it — the columns could never balance. */}
      <div className="mp-card" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="mp-section__heading">
          <Clock size={14} />
          <span>Estimated reset boundaries</span>
        </div>

        <div className="mp-callout" style={{ marginBottom: 'var(--space-3)' }}>
          <span className="mp-callout__icon"><Info size={14} /></span>
          <div>
            Local wall-clock countdowns to the next minute and the next UTC midnight — <strong>not</strong> readings
            from a vendor's quota meter. Most providers refill on a sliding token bucket and report the real reset in
            response headers (e.g. <code>x-ratelimit-reset-requests</code>), which a browser cannot read cross-origin.
          </div>
        </div>

        <div className="mp-quota-resets">
          <div className="mp-card mp-quota-reset">
            <div className="mp-quota-reset__row">
              <span className="mp-quota-reset__label">Next minute boundary</span>
              <span className="mp-metric__value mp-metric__value--ok">{minuteResetSec}s</span>
            </div>
            <div className="mp-quota-reset__track">
              <div
                className="mp-quota-reset__fill"
                style={{ width: `${(minuteResetSec / 60) * 100}%`, background: 'var(--accent-blue)' }}
              />
            </div>
            <div className="mp-quota-reset__note">
              Nominal per-minute window (e.g. Groq 30 RPM, OpenRouter free 20 RPM). Vendor limits are
              sliding and do not refill on this boundary.
            </div>
          </div>

          <div className="mp-card mp-quota-reset">
            <div className="mp-quota-reset__row">
              <span className="mp-quota-reset__label">Next UTC midnight</span>
              <span className="mp-metric__value mp-metric__value--ok">{formatMinutes(dayResetMinutes)}</span>
            </div>
            <div className="mp-quota-reset__track">
              <div
                className="mp-quota-reset__fill"
                style={{ width: `${(dayResetMinutes / (24 * 60)) * 100}%`, background: 'var(--status-operational)' }}
              />
            </div>
            <div className="mp-quota-reset__note">
              Providers that grant a daily quota reset here (e.g. Google AI Studio, 1,500 req/day).
              Providers on a rolling 24-hour window do not.
            </div>
          </div>
        </div>
      </div>

      {/* Free tier breakdown.
          A responsive tile grid rather than one 18-row column — at 1130px this is
          four columns of compact tiles, so the whole list is scannable without
          scrolling past a single narrow stack. */}
      <div className="mp-card" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="mp-section__heading">
          <Sparkles size={14} />
          <span>Verified free tier allowances</span>
        </div>

        <div className="mp-quota-tiers">
          {providerFreeTiers.map(({ provider, modelCount, best }) => (
            <div key={provider.id} className="mp-quota-tier">
              <span className="mp-quota-tier__logo" aria-hidden="true">{provider.logo}</span>
              <div className="mp-quota-tier__meta">
                <div className="mp-quota-tier__name" title={provider.name}>{provider.name}</div>
                <div className="mp-quota-tier__count">
                  {modelCount} model{modelCount === 1 ? '' : 's'} tracked
                </div>
              </div>
              {best ? (
                <span className={`mp-pill mp-pill--sm mp-pill--${FREE_BADGE_CLASS[best.freeTierType]}`}>
                  {best.freeTierType}
                </span>
              ) : (
                <span className="mp-pill mp-pill--sm mp-pill--freemium">Paid only</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Savings estimator */}
      <div className="mp-card">
        <div className="mp-section__heading">
          <span>Interactive developer savings estimator</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
          Drag the slider to set your estimated monthly token workload (coding + prompts) and see how much you save by using
          the AI Model Pulse free router.
        </p>

        <div style={{ marginBottom: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
            <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
              Estimated monthly usage
            </span>
            <span className="mp-metric__value mp-metric__value--ok">
              {monthlyTokensMillions}M tokens / month
            </span>
          </div>
          <input
            type="range"
            className="mp-range"
            min={1}
            max={50}
            step={1}
            value={monthlyTokensMillions}
            onChange={(e) => setMonthlyTokensMillions(Number(e.target.value))}
            aria-label="Monthly token workload in millions"
          />
          <div className="mp-estimator-scale">
            <span>1M (light hobbyist)</span>
            <span>10M (daily engineer)</span>
            <span>25M (active team)</span>
            <span>50M+ (heavy automation)</span>
          </div>
        </div>

        {/* Results */}
        <div className="mp-estimator-results">
          <div className="mp-card">
            <div className="mp-metric__label">Proprietary API (GPT-4o)</div>
            <div className="mp-metric__value mp-metric__value--err">
              ${gpt4oCost.toFixed(2)}<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / mo</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              Based on $2.50 / $10.00 per 1M · 3:1 input:output
            </div>
          </div>

          <div className="mp-card">
            <div className="mp-metric__label">Proprietary API (Claude 3.5)</div>
            <div className="mp-metric__value mp-metric__value--err">
              ${claudeCost.toFixed(2)}<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / mo</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              Based on $3.00 / $15.00 per 1M · 3:1 input:output
            </div>
          </div>

          <div className="mp-card" style={{ borderColor: 'var(--status-operational-border)' }}>
            <div className="mp-metric__label" style={{ color: 'var(--status-operational)' }}>
              AI Model Pulse free router
            </div>
            <div className="mp-metric__value mp-metric__value--ok">
              $0.00<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / mo</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              Within published free-tier rate limits
            </div>
          </div>

          <div className="mp-card" style={{ borderColor: 'var(--accent-blue-border)' }}>
            <div className="mp-metric__label" style={{ color: 'var(--accent-blue)' }}>
              Your annual savings
            </div>
            <div className="mp-metric__value" style={{ color: 'var(--accent-blue)' }}>
              +${lowerAnnual.toFixed(2)}–${upperAnnual.toFixed(2)}<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / yr</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              vs GPT-4o and Claude list prices
            </div>
          </div>
        </div>

        {/* The saving is only real inside the free tiers' rate limits. Stating $0 with no caveat is
            the claim an engineer will (correctly) push back on, so the assumption is explicit. */}
        <div className="mp-callout mp-callout--warn" style={{ marginTop: 'var(--space-4)' }}>
          <span className="mp-callout__icon"><AlertTriangle size={14} /></span>
          <div>
            <strong>Assumes distributed routing within free-tier rate limits.</strong> A single free endpoint
            cannot absorb {monthlyTokensMillions}M tokens/month — Groq's free tier is roughly 30 requests/min and
            1,000/day, and Google AI Studio around 1,500/day. Sustained traffic past those caps returns
            <code> HTTP 429</code>. The saving above holds only while requests are spread across providers and
            kept inside their published limits; a single-endpoint workload of this size needs a paid tier.
          </div>
        </div>
      </div>
    </div>
  );
};
