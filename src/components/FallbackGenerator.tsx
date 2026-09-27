import React, { useState } from 'react';
import {
  Flame,
  Copy,
  Check,
  Terminal,
  Zap,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { AIModel } from '../types/model';
import { getFallbackChain, generateDropinConfig } from '../services/fallbackRouter';
import type { ConfigFormat } from '../services/fallbackRouter';
import { MetricValue } from './MetricValue';
import { latencyOf, throughputOf, ttftOf, rateLimitLabel, contextWindowLabel } from '../services/metricSelectors';

interface FallbackGeneratorProps {
  models: AIModel[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  onInspectModel: (modelId: string) => void;
}

export const FallbackGenerator: React.FC<FallbackGeneratorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
  onInspectModel
}) => {
  const targetId = selectedModelId || 'claude-3-5-sonnet';
  const fallbackInfo = getFallbackChain(targetId, models);
  const [selectedReplacementId, setSelectedReplacementId] = useState<string>('');
  const [activeFormat, setActiveFormat] = useState<ConfigFormat>('openai');
  const [copied, setCopied] = useState<boolean>(false);
  const [activatedSuccess, setActivatedSuccess] = useState<boolean>(false);

  const activeReplacement = models.find(
    (m) => m.id === (selectedReplacementId || fallbackInfo?.primaryFallback.id)
  ) || fallbackInfo?.primaryFallback;

  const currentTarget = models.find((m) => m.id === targetId);

  const handleCopy = () => {
    if (!activeReplacement) return;
    const cfg = generateDropinConfig(activeReplacement, activeFormat);
    navigator.clipboard.writeText(cfg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleActivateFallback = () => {
    setActivatedSuccess(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setActivatedSuccess(false), 3500);
  };

  if (!currentTarget) return null;

  // Either every other provider is unhealthy, or the catalogue has not loaded yet.
  // Rendering nothing here made the whole tab look broken, so say what is happening.
  if (!fallbackInfo) {
    return (
      <div className="mp-state mp-state--error">
        <span className="mp-state__icon"><Flame size={20} /></span>
        <h3 className="mp-state__title">No healthy fallback available</h3>
        <p className="mp-state__body">
          Every other monitored provider is currently reporting degraded or down status.
          There is nothing safe to route <strong>{currentTarget.shortName}</strong> traffic to.
          Check the Model Catalog for live status before retrying.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="mp-toolbar">
        <div className="mp-toolbar__heading">
          <h2 className="mp-toolbar__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Flame size={18} color="var(--status-down)" />
            Outage &amp; Smart Fallback Router
          </h2>
        </div>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--space-4)' }}>
        When an upstream provider experiences outages or rate limits (e.g. OpenRouter <code>HTTP 429 Too Many Requests</code> or OpenAI gateway timeouts), ModelPulse computes high-uptime, drop-in replacement models with zero downtime.
      </p>

      {/* Model selector */}
      <div className="mp-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Affected model
        </span>
        <select
          className="mp-rail-select"
          style={{ width: 'auto', minWidth: 260, flex: 1 }}
          value={targetId}
          onChange={(e) => onSelectModel(e.target.value)}
          aria-label="Select affected model"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.status === 'down' ? '● ' : m.status === 'rate_limited' ? '● ' : '● '}
              {m.name} ({m.providerName})
            </option>
          ))}
        </select>
        <span className={`mp-pill mp-pill--${currentTarget.status === 'down' ? 'down' : currentTarget.status === 'rate_limited' ? 'rate-limited' : currentTarget.status === 'degraded' ? 'degraded' : 'operational'}`}>
          <span className={`mp-status-dot mp-status-dot--${currentTarget.status === 'down' ? 'down' : currentTarget.status === 'rate_limited' ? 'rate' : currentTarget.status === 'degraded' ? 'degraded' : 'live'}`} aria-hidden="true" />
          Current: {currentTarget.status.replace('_', ' ')}
        </span>
      </div>

      {/* Problem / replacement panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
        {/* Current problem */}
        <div className="mp-card" style={{ borderLeft: '3px solid var(--status-down)' }}>
          <div className="mp-section__heading" style={{ color: 'var(--status-down)' }}>
            <span>Current model experiencing issues</span>
          </div>
          <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
            {currentTarget.name}
          </h3>
          <div style={{ fontSize: 'var(--fs-sm)', color: currentTarget.providerBadgeColor, marginBottom: 'var(--space-3)' }}>
            {currentTarget.providerName} · {currentTarget.categoryLabel}
          </div>

          {currentTarget.statusMessage && (
            <div className="mp-code">
              <pre className="mp-code__pre" style={{ color: 'var(--status-down)', fontSize: 'var(--fs-xs)' }}>
                {currentTarget.statusMessage}
              </pre>
            </div>
          )}

          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 'var(--space-3)' }}>
            <strong>Recommendation rationale:</strong> {fallbackInfo.reason}
          </p>
        </div>

        {/* Replacement summary */}
        {activeReplacement && (
          <div className="mp-card" style={{ borderLeft: '3px solid var(--status-operational)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <div className="mp-section__heading" style={{ color: 'var(--status-operational)' }}>
                Active recommended replacement
              </div>
              <span className="mp-pill">
                <span className="mp-status-dot mp-status-dot--live" aria-hidden="true" />
                {activeReplacement.metrics.statusVerified && activeReplacement.metrics.lastHttpCode !== null
                  ? `HTTP ${activeReplacement.metrics.lastHttpCode} verified`
                  : activeReplacement.metrics.probed
                    ? 'reachable'
                    : 'not probed'}
              </span>
            </div>

            <h3 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
              {activeReplacement.name}
            </h3>
            <div style={{ fontSize: 'var(--fs-sm)', color: activeReplacement.providerBadgeColor, marginBottom: 'var(--space-3)' }}>
              {activeReplacement.providerName} · {activeReplacement.freeTierType}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 'var(--space-3)',
                background: 'var(--bg-canvas-alt)',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'var(--space-3)',
                textAlign: 'center',
                fontSize: 'var(--fs-xs)'
              }}
            >
              <div>
                <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Throughput</div>
                <div className="mp-metric__value mp-metric__value--ok" style={{ fontSize: 'var(--fs-md)' }}>
                  <MetricValue metric={throughputOf(activeReplacement)} unit=" t/s" />
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TTFT</div>
                <div className="mp-metric__value" style={{ fontSize: 'var(--fs-md)' }}>
                  <MetricValue metric={ttftOf(activeReplacement)} unit="ms" />
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Context</div>
                <div className="mp-metric__value mp-metric__value--ok" style={{ fontSize: 'var(--fs-md)' }}>
                  {contextWindowLabel(activeReplacement)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button
                type="button"
                onClick={handleActivateFallback}
                className="mp-btn mp-btn--primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Zap size={14} />
                {activatedSuccess ? 'Fallback Activated' : 'Test Activate Fallback'}
              </button>
              <button
                type="button"
                onClick={() => onInspectModel(activeReplacement.id)}
                className="mp-btn"
              >
                Inspect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top 3 alternatives */}
      <div style={{ marginTop: 'var(--space-6)' }}>
        <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
          Top 3 drop-in replacements for {currentTarget.shortName}
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-3)' }}>
          {[fallbackInfo.primaryFallback, fallbackInfo.secondaryFallback, fallbackInfo.tertiaryFallback].map((fb, idx) => {
            const isSelected = activeReplacement?.id === fb.id;
            return (
              <button
                key={fb.id}
                type="button"
                role="button"
                aria-pressed={isSelected}
                aria-label={`Select ${fb.name} as the replacement for ${currentTarget.shortName}`}
                onClick={() => setSelectedReplacementId(fb.id)}
                className="mp-card"
                style={{
                  cursor: 'pointer',
                  padding: 'var(--space-4)',
                  textAlign: 'left',
                  font: 'inherit',
                  color: 'inherit',
                  borderColor: isSelected ? 'var(--accent-blue)' : 'var(--border-default)',
                  background: isSelected ? 'var(--accent-blue-soft)' : 'var(--bg-surface)',
                  width: '100%'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                  <span
                    className={`mp-pill ${idx === 0 ? 'mp-pill--operational' : ''}`}
                    style={idx === 0 ? {} : { background: 'var(--bg-surface-2)' }}
                  >
                    {idx === 0 ? '★ Top choice' : `#${idx + 1}`}
                  </span>
                  {isSelected && <ArrowRight size={14} color="var(--accent-blue)" />}
                </div>

                <div style={{ fontSize: 'var(--fs-xs)', fontWeight: 600, color: fb.providerBadgeColor, marginBottom: 'var(--space-1)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {fb.providerName}
                </div>
                <h4 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                  {fb.name}
                </h4>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', flexWrap: 'wrap' }}>
                  <span className="mp-pill mp-pill--sm mp-pill--free-100">{fb.freeTierType}</span>
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                    {rateLimitLabel(fb)}
                  </span>
                </div>

                <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-3)', lineHeight: 1.5 }}>
                  {fb.description.slice(0, 95)}…
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                  <span>Throughput: <strong><MetricValue metric={throughputOf(fb)} unit=" t/s" /></strong></span>
                  <span>RTT: <strong><MetricValue metric={latencyOf(fb)} unit="ms" /></strong></span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Configuration generator */}
      {activeReplacement && (
        <div className="mp-card" style={{ marginTop: 'var(--space-6)' }}>
          <div className="mp-code-head">
            <div className="mp-code-head__title">
              <Terminal size={16} color="var(--accent-blue)" />
              <h3 className="mp-code-head__heading">
                Drop-in configuration for {activeReplacement.name}
              </h3>
            </div>

            <div className="mp-code-actions">
              <div className="mp-code-tabs" role="group" aria-label="Configuration format">
                {(['openai', 'cursor', 'continue', 'cline', 'python', 'curl'] as ConfigFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className="mp-code-tabs__btn"
                    aria-pressed={activeFormat === fmt}
                    onClick={() => setActiveFormat(fmt)}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <button type="button" onClick={handleCopy} className="mp-btn mp-btn--primary">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy config'}
              </button>
            </div>
          </div>

          <div className="mp-code">
            <pre className="mp-code__pre">{generateDropinConfig(activeReplacement, activeFormat)}</pre>
          </div>

          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 'var(--space-3)' }}>
            <strong>Tip:</strong> Paste this directly into your IDE/CLI configuration to bypass the <code>{currentTarget.shortName}</code> upstream outage without changing application code.
          </p>
        </div>
      )}
    </div>
  );
};