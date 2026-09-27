import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  Sparkles, 
  Clock 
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

  // Rate Limit Reset Countdowns
  const [minuteResetSec, setMinuteResetSec] = useState<number>(60);
  const [dayResetHours, setDayResetHours] = useState<number>(14);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setMinuteResetSec(60 - now.getSeconds());
      setDayResetHours(23 - now.getUTCHours());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Cost estimates:
  // GPT-4o baseline: $2.50 input / $10.00 output per 1M tokens (~$5.00 blended avg)
  // Claude 3.5 Sonnet: $3.00 input / $15.00 output (~$6.00 blended avg)
  const gpt4oCost = monthlyTokensMillions * 5.5;
  const claudeCost = monthlyTokensMillions * 6.0;
  
  // ModelPulse Free Tier Optimized Cost:
  // Using Google Gemini 2.0 Flash (Free 1M TPM) + Groq (30 RPM free) + NVIDIA NIM (1,000 free credits)
  const freeTierCost = 0.0;
  const totalSaved = gpt4oCost - freeTierCost;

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
        Understand exact rate limits (RPM, TPM, RPD), live reset windows, and how much money you save by routing requests
        through free tiers from Google, Groq, NVIDIA NIM, and OpenRouter.
      </p>

      {/* Live reset clocks.
          Full width with the two meters side by side. Previously this sat in a
          two-column split opposite the 18-row provider list, which left ~600px of
          dead space under it — the columns could never balance. */}
      <div className="mp-card" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="mp-section__heading">
          <Clock size={14} />
          <span>Live quota reset windows</span>
        </div>

        <div className="mp-quota-resets">
          <div className="mp-card mp-quota-reset">
            <div className="mp-quota-reset__row">
              <span className="mp-quota-reset__label">Per-minute reset</span>
              <span className="mp-metric__value mp-metric__value--ok">{minuteResetSec}s</span>
            </div>
            <div className="mp-quota-reset__track">
              <div
                className="mp-quota-reset__fill"
                style={{ width: `${(minuteResetSec / 60) * 100}%`, background: 'var(--accent-blue)' }}
              />
            </div>
            <div className="mp-quota-reset__note">
              Refreshes 30 RPM on Groq and 20 RPM on OpenRouter Free models.
            </div>
          </div>

          <div className="mp-card mp-quota-reset">
            <div className="mp-quota-reset__row">
              <span className="mp-quota-reset__label">Daily midnight UTC reset</span>
              <span className="mp-metric__value mp-metric__value--ok">{dayResetHours}h</span>
            </div>
            <div className="mp-quota-reset__track">
              <div
                className="mp-quota-reset__fill"
                style={{ width: `${(dayResetHours / 24) * 100}%`, background: 'var(--status-operational)' }}
              />
            </div>
            <div className="mp-quota-reset__note">
              Refreshes 1,500 daily requests &amp; 1M TPM on Google Gemini 2.0 Flash.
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
          the ModelPulse free model router.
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
              Based on $2.50 / $10.00 standard rate
            </div>
          </div>

          <div className="mp-card">
            <div className="mp-metric__label">Proprietary API (Claude 3.5)</div>
            <div className="mp-metric__value mp-metric__value--err">
              ${claudeCost.toFixed(2)}<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / mo</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              Based on $3.00 / $15.00 standard rate
            </div>
          </div>

          <div className="mp-card" style={{ borderColor: 'var(--status-operational-border)' }}>
            <div className="mp-metric__label" style={{ color: 'var(--status-operational)' }}>
              ModelPulse free router
            </div>
            <div className="mp-metric__value mp-metric__value--ok">
              $0.00<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / mo</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              100% free via NIM, Groq &amp; Gemini quotas
            </div>
          </div>

          <div className="mp-card" style={{ borderColor: 'var(--accent-blue-border)' }}>
            <div className="mp-metric__label" style={{ color: 'var(--accent-blue)' }}>
              Your annual savings
            </div>
            <div className="mp-metric__value" style={{ color: 'var(--accent-blue)' }}>
              +${(totalSaved * 12).toFixed(2)}<span style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-tertiary)' }}> / yr</span>
            </div>
            <div className="mp-metric__label" style={{ marginTop: 'var(--space-1)' }}>
              Saved in API inference costs
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
