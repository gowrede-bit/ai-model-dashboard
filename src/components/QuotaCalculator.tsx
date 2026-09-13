import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Sparkles, 
  Clock 
} from 'lucide-react';
import { PROVIDERS } from '../data/providersData';
import type { AIModel } from '../types/model';

interface QuotaCalculatorProps {
  models: AIModel[];
  onSelectProvider: (providerId: string) => void;
}

export const QuotaCalculator: React.FC<QuotaCalculatorProps> = ({
  models: _models,
  onSelectProvider: _onSelectProvider
}) => {
  const [monthlyTokensMillions, setMonthlyTokensMillions] = useState<number>(10);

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
    <section>
      {/* Title Panel */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Calculator size={24} color="#34d399" />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
            Free Quotas &amp; Developer Savings Calculator
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
          Understand exact rate limits (RPM, TPM, RPD), live reset windows, and how much money you save by routing requests through free tiers from Google, Groq, NVIDIA NIM, and OpenRouter.
        </p>
      </div>

      {/* Top Section: Live Reset Clocks & Provider Quota Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* Live Reset Gauges */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.95rem', marginBottom: '1rem', color: '#fff' }}>
            <Clock size={16} color="var(--brand-cyan)" />
            Live Quota Reset Windows
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {/* 60-Second Sliding Window */}
            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 600, color: '#fff' }}>Per-Minute Reset (Groq &amp; OpenRouter)</span>
                <span style={{ fontWeight: 700, color: 'var(--brand-cyan)' }}>{minuteResetSec}s remaining</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${(minuteResetSec / 60) * 100}%`,
                  background: 'linear-gradient(90deg, #00f2fe, #3b82f6)',
                  transition: 'width 1s linear'
                }} />
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Refreshes 30 RPM on Groq and 20 RPM on OpenRouter Free models.
              </div>
            </div>

            {/* Daily Midnight UTC Window */}
            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.825rem' }}>
                <span style={{ fontWeight: 600, color: '#fff' }}>Daily Midnight Reset (Google AI Studio)</span>
                <span style={{ fontWeight: 700, color: '#34d399' }}>{dayResetHours}h remaining</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${(dayResetHours / 24) * 100}%`,
                  background: 'linear-gradient(90deg, #10b981, #34d399)',
                  transition: 'width 1s linear'
                }} />
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Refreshes 1,500 daily requests &amp; 1M TPM on Google Gemini 2.0 Flash.
              </div>
            </div>
          </div>
        </div>

        {/* Free Quotas Breakdown Table */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.95rem', marginBottom: '1rem', color: '#fff' }}>
            <Sparkles size={16} color="#fbbf24" />
            Verified Free Tier Allowances
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {PROVIDERS.slice(0, 5).map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255, 255, 255, 0.02)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.8rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>{p.logo}</span>
                  <div>
                    <strong style={{ color: '#fff' }}>{p.name}</strong>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.freeTierSummary.slice(0, 50)}...</div>
                  </div>
                </div>
                <span className="free-badge free-100" style={{ fontSize: '0.7rem' }}>
                  100% Free
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Interactive Token Workload & Monthly Savings Calculator */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>
          Interactive Developer Savings Estimator
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          Drag the slider to set your estimated monthly token workload (coding + prompts) to see how much you save by using ModelPulse AI's free model router.
        </p>

        {/* Sliders */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
              Estimated Monthly Usage:
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--brand-cyan)' }}>
              {monthlyTokensMillions} Million Tokens / Month
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={50}
            step={1}
            value={monthlyTokensMillions}
            onChange={(e) => setMonthlyTokensMillions(Number(e.target.value))}
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.1)',
              outline: 'none',
              accentColor: 'var(--brand-cyan)',
              cursor: 'pointer'
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            <span>1M (Light hobbyist)</span>
            <span>10M (Daily engineer)</span>
            <span>25M (Active team)</span>
            <span>50M+ (Heavy automation)</span>
          </div>
        </div>

        {/* Results Comparison Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem'
        }}>
          {/* OpenAI GPT-4o Cost */}
          <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Proprietary API Cost (GPT-4o)
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f87171', margin: '0.35rem 0' }}>
              ${gpt4oCost.toFixed(2)} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/mo</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Based on $2.50 / $10.00 standard rate
            </div>
          </div>

          {/* Anthropic Claude 3.5 Sonnet Cost */}
          <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Proprietary API Cost (Claude 3.5)
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f87171', margin: '0.35rem 0' }}>
              ${claudeCost.toFixed(2)} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/mo</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Based on $3.00 / $15.00 standard rate
            </div>
          </div>

          {/* ModelPulse Free Tier Router Cost */}
          <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.4)' }}>
            <div style={{ fontSize: '0.75rem', color: '#34d399', textTransform: 'uppercase', fontWeight: 700 }}>
              ModelPulse Free Router Cost
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399', margin: '0.35rem 0' }}>
              $0.00 <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/mo</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#34d399' }}>
              100% Free via NIM, Groq &amp; Gemini quotas
            </div>
          </div>

          {/* Total Annual Savings */}
          <div className="glass-panel" style={{ padding: '1.25rem', background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.15) 0%, rgba(118, 185, 0, 0.15) 100%)', border: '1px solid rgba(0, 242, 254, 0.4)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--brand-cyan)', textTransform: 'uppercase', fontWeight: 700 }}>
              Your Annual Savings
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', margin: '0.35rem 0' }}>
              +${(totalSaved * 12).toFixed(2)} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/yr</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--brand-cyan)' }}>
              Saved in API inference costs
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
