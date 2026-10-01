import { useState } from 'react';
import { 
  Zap, 
  Copy, 
  Check, 
  ArrowUpRight, 
  Sparkles, 
  Terminal, 
  ShieldAlert,
  ExternalLink,
  Globe
} from 'lucide-react';
import type { AIModel, ProbeResult } from '../types/model';
import { probeModelEndpoint } from '../services/apiProber';
import { PROVIDERS } from '../data/providersData';
import { LiveSparkline } from './LiveSparkline';
import { MetricValue } from './MetricValue';
import { latencyOf, throughputOf, ttftOf, rateLimitDetail, contextWindowLabel } from '../services/metricSelectors';

interface ModelCardProps {
  model: AIModel;
  /**
   * How many catalogue models sit on this model's provider.
   *
   * The gateway probe targets the provider's endpoint, so every model on a provider shares one
   * latency series. Surfacing the count is what keeps the repetition from reading as invented
   * data — a card is not claiming a per-model measurement, and now it says so.
   */
  sharedSeriesCount: number;
  /**
   * The axis maximum shared by every card's gateway chart.
   *
   * A per-card axis would scale each chart to its own peak, so the same reading would sit at a
   * different height on every card and a slow gateway could draw below a fast one. One shared
   * axis makes vertical position comparable across the whole grid.
   */
  domainMax?: number;
  onInspect: (modelId: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state and the sparkline updated. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  model,
  sharedSeriesCount,
  domainMax,
  onInspect,
  onCopyConfig,
  onFallbackClick,
  onProbeResult
}) => {
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const provider = PROVIDERS.find((p) => p.id === model.providerId);
  const officialSourceUrl = provider?.officialPricingUrl || provider?.website || provider?.dashboardUrl || 'https://openrouter.ai';
  const officialStatusUrl = provider?.statusPageUrl || provider?.website || 'https://openrouter.ai/activity';

  const handlePing = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsProbing(true);
    try {
      const result = await probeModelEndpoint(model);
      setProbeResult(result);
      // Fold the reading into model state too, so it survives closing the card and feeds the
      // sparkline rather than living only in this component.
      onProbeResult(model.id, result);
    } catch {
      // probeModelEndpoint resolves with a failure result rather than throwing, so this is
      // only reached on an unexpected error. Leave the previous state intact.
    } finally {
      setIsProbing(false);
    }
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopyConfig(model);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFreeBadgeClass = () => {
    switch (model.freeTierType) {
      case '100% Free':
        return 'mp-pill--free-100';
      case 'Free Daily Quota':
        return 'mp-pill--free-quota';
      case 'Free Trial Credits':
        return 'mp-pill--free-credits';
      default:
        return 'mp-pill--freemium';
    }
  };

  const statusKind =
    model.status === 'down' ? 'down'
    : model.status === 'rate_limited' ? 'rate'
    : model.status === 'degraded' ? 'degraded'
    : model.metrics.probed ? 'live'
    : 'unknown';

  return (
    <div
      className="mp-card mp-card--hover mp-model-card"
      onClick={() => onInspect(model.id)}
      style={{
        cursor: 'pointer',
        position: 'relative',
        borderLeft: `3px solid ${model.status === 'down' ? 'var(--status-down)' : model.providerBadgeColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)'
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        <a
          href={provider?.website || officialSourceUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          title={`Open official ${model.providerName} website`}
          className="mp-pill"
          style={{
            color: model.providerBadgeColor,
            borderColor: `${model.providerBadgeColor}55`,
            background: `${model.providerBadgeColor}12`,
            textDecoration: 'none'
          }}
        >
          {model.providerName}
          <ExternalLink size={10} />
        </a>

        <span className={`mp-pill ${getFreeBadgeClass()}`}>
          <Sparkles size={11} />
          {model.freeTierType}
        </span>
      </div>

      {/* Title */}
      <div>
        <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
          {model.name}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
          <span>{model.categoryLabel}</span>
          {model.parameterSize && (
            <>
              <span>·</span>
              <span style={{ color: 'var(--text-secondary)' }}>{model.parameterSize}</span>
            </>
          )}
          {model.openCodeCompatible && (
            <>
              <span>·</span>
              <span style={{ color: 'var(--accent-blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Terminal size={11} /> OpenCode Ready
              </span>
            </>
          )}
        </div>
      </div>

      {/* Status + sparkline — stacked so the gateway text and the live status link
          have the panel's full width to sit on one line. The old horizontal layout
          (text left, sparkline right) left only ~120px for "Gateway RTT: 491ms · HTTP
          200 · shared ×178 · Status ↗", which wrapped onto five lines. Stacking trades
          a few extra pixels of height for a single readable line. The shared-series
          disclosure moves to its own row at the bottom. */}
      <div className="mp-model-card__status">
        <div className="mp-model-card__status-head">
          <span className={`mp-status-dot mp-status-dot--${statusKind}`} aria-hidden="true" />
          <div
            className={`mp-pill mp-pill--${statusKind === 'unknown' ? '' : statusKind === 'rate' ? 'rate-limited' : statusKind === 'live' ? 'operational' : statusKind}`}
            title={
              model.metrics.statusVerified && model.metrics.lastHttpCode !== null
                ? `${model.metrics.probed ? 'Gateway RTT' : 'Gateway latency'} · HTTP ${model.metrics.lastHttpCode} verified`
                : undefined
            }
          >
            {model.metrics.probed ? model.status.replace('_', ' ') : 'Not probed'}
          </div>
          <span className="mp-model-card__status-mono">
            {/* The "Gateway RTT" / "Gateway latency" prefix stays here on purpose:
                ModelCard.test.tsx and App.test.tsx both pin this substring, and
                dropping it silently turns a measured fact into an unlabelled
                number — the same provenance bug this app exists to prevent. */}
            <span className="mp-model-card__status-label">
              {model.metrics.probed ? 'Gateway RTT' : 'Gateway latency'}
            </span>
            <MetricValue
              metric={latencyOf(model)}
              unit="ms"
              unavailableHint="No round trip measured — the last probe did not complete, so there is no latency to report"
            />
          </span>
          <a
            href={officialStatusUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mp-model-card__status-link"
            title="View official live status feed"
          >
            Status <ExternalLink size={9} />
          </a>
        </div>

        <div
          className="mp-model-card__status-spark"
          title={
            sharedSeriesCount > 1
              ? `${model.providerName}'s gateway round-trip time. The probe targets the provider gateway, so all ${sharedSeriesCount} ${model.providerName} models in the catalogue share this exact series — it is not a per-model measurement. Every card shares one y-axis, so the line's height is comparable across the grid.`
              : `${model.providerName}'s gateway round-trip time, measured by this machine. Every card shares one y-axis, so the line's height is comparable across the grid.`
          }
        >
          <LiveSparkline
            data={model.metrics.rttHistory}
            status={model.status}
            width={280}
            height={42}
            responsive
            domainMax={domainMax}
            label="Provider gateway round trip"
            unit="ms"
            emptyLabel="awaiting probe"
          />
        </div>

        {model.metrics.probed && sharedSeriesCount > 1 && (
          <div
            className="mp-model-card__status-shared"
            title={`This is ${model.providerName}'s gateway series, not a measurement of ${model.shortName}. All ${sharedSeriesCount} catalogue models on this provider share it, so their charts are identical by construction.`}
          >
            <span className="mp-model-card__status-shared-dot" />
            <span>
              <strong>shared ×{sharedSeriesCount}</strong>
              {' · '}
              {sharedSeriesCount} {model.providerName} models on this gateway
            </span>
          </div>
        )}
      </div>

      {/* Outage notice */}
      {model.status === 'down' && (
        <div className="mp-callout mp-callout--err" style={{ padding: 'var(--space-3)' }}>
          <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
          <div>
            <strong>Upstream outage detected</strong>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {model.statusMessage?.slice(0, 100)}…
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFallbackClick(model.id);
              }}
              className="mp-btn mp-btn--sm mp-btn--danger"
              style={{ marginTop: 'var(--space-2)' }}
            >
              Get fallback
            </button>
          </div>
        </div>
      )}

      {/* Metrics — vertical line-by-line list. The rate_limit row is split into a
          primary line (RPM, the most-asked number) and a sub-line (RPD / TPM) so the
          long string "20 RPM · 200 RPD · 20,000 TPM" stops wrapping onto three rows. */}
      <div className="mp-model-card__metrics">
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">ttft</span>
          <span className="mp-model-card__metric-val">
            <MetricValue
              metric={ttftOf(model)}
              unit="ms"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
          </span>
        </div>
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">decode</span>
          <span className="mp-model-card__metric-val">
            <MetricValue
              metric={throughputOf(model)}
              unit=" t/s"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
          </span>
        </div>
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">context</span>
          <span className="mp-model-card__metric-val">{contextWindowLabel(model, 'short', ' tokens')}</span>
        </div>
        <div className="mp-model-card__metric mp-model-card__metric--rate">
          <span className="mp-model-card__metric-lbl">rate_limit</span>
          <span className="mp-model-card__metric-val mp-model-card__metric-val--warn">
            {typeof model.rateLimits.rpm === 'number' ? `${model.rateLimits.rpm} RPM` : 'Not published'}
            {rateLimitDetail(model) !== 'No other limit published' && typeof model.rateLimits.rpm === 'number' && (
              <span className="mp-model-card__metric-sub"> · {rateLimitDetail(model)}</span>
            )}
          </span>
        </div>
      </div>

      {/* Probe result */}
      {probeResult && (
        <div
          style={{
            background: probeResult.status === 'operational' ? 'var(--status-operational-bg)' : 'var(--status-down-bg)',
            border: `1px solid ${probeResult.status === 'operational' ? 'var(--status-operational-border)' : 'var(--status-down-border)'}`,
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-2) var(--space-3)',
            fontSize: 'var(--fs-xs)',
            fontFamily: 'var(--font-mono)',
            color: probeResult.status === 'operational' ? 'var(--status-operational)' : 'var(--status-down)'
          }}
        >
          <div>
            {probeResult.httpCode !== null ? `HTTP ${probeResult.httpCode}` : 'Reachable'} · {probeResult.latencyMs}ms ({probeResult.timestamp})
          </div>
          {!probeResult.inferenceVerified && (
            <div style={{ marginTop: 2, color: 'var(--text-tertiary)' }}>
              Reachability check only — no API key set for this provider
            </div>
          )}
          {probeResult.errorMessage && (
            <div style={{ marginTop: 2 }}>
              {probeResult.errorMessage.slice(0, 90)}…
            </div>
          )}
        </div>
      )}

      {/* Action footer — compact by design so the four buttons fit in one row even at
         the narrowest desktop card (≈317px at 1280px viewport, three columns). The old
         minWidths added up to 290px before the gaps and pushed the footer to wrap. */}
      <div className="mp-model-card__footer">
        <button
          type="button"
          onClick={handlePing}
          disabled={isProbing}
          className="mp-btn mp-btn--sm mp-model-card__action"
          aria-label={`Probe ${model.name} endpoint`}
          title="Run live client network probe"
        >
          <Zap size={12} />
          {isProbing ? 'Pinging…' : 'Ping'}
        </button>

        <a
          href={officialSourceUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mp-btn mp-btn--sm mp-model-card__action"
          title={`Open ${model.providerName} official documentation & pricing`}
        >
          <Globe size={12} />
          Official
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="mp-btn mp-btn--sm mp-model-card__action"
          aria-label={`Copy drop-in configuration for ${model.name}`}
          title="Copy drop-in configuration"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Config'}
        </button>

        <button
          type="button"
          onClick={() => onInspect(model.id)}
          className="mp-btn mp-btn--primary mp-btn--sm mp-model-card__action"
          aria-label={`Inspect ${model.name}`}
          title="Inspect details"
        >
          Inspect
          <ArrowUpRight size={12} />
        </button>
      </div>
    </div>
  );
};