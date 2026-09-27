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
import { latencyOf, throughputOf, ttftOf, rateLimitLabel, contextWindowLabel } from '../services/metricSelectors';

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
      className="mp-card mp-card--hover"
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

      {/* Status + sparkline */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-canvas-alt)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-2) var(--space-3)',
          gap: 'var(--space-3)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0, flex: 1 }}>
          <span className={`mp-status-dot mp-status-dot--${statusKind}`} aria-hidden="true" />
          <div style={{ minWidth: 0 }}>
            <div
              className={`mp-pill mp-pill--${statusKind === 'unknown' ? '' : statusKind === 'rate' ? 'rate-limited' : statusKind === 'live' ? 'operational' : statusKind}`}
            >
              {model.metrics.probed ? model.status.replace('_', ' ') : 'Not probed'}
            </div>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
              <span>
                {model.metrics.probed ? 'Gateway RTT' : 'Gateway latency'}:{' '}
                <MetricValue
                  metric={latencyOf(model)}
                  unit="ms"
                  unavailableHint="No round trip measured — the last probe did not complete, so there is no latency to report"
                />
                {model.metrics.statusVerified && model.metrics.lastHttpCode !== null && (
                  <span style={{ color: 'var(--text-tertiary)' }}> · HTTP {model.metrics.lastHttpCode}</span>
                )}
                {model.metrics.probed && sharedSeriesCount > 1 && (
                  <span
                    title={`This is ${model.providerName}'s gateway series, not a measurement of ${model.shortName}. All ${sharedSeriesCount} catalogue models on this provider share it, so their charts are identical by construction.`}
                    style={{ color: 'var(--text-tertiary)', cursor: 'help' }}
                  >
                    {' '}· shared ×{sharedSeriesCount}
                  </span>
                )}
              </span>
              <span>·</span>
              <a
                href={officialStatusUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{ color: 'var(--accent-blue)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                title="View official live status feed"
              >
                Status <ExternalLink size={9} />
              </a>
            </div>
          </div>
        </div>

        <div
          title={
            sharedSeriesCount > 1
              ? `${model.providerName}'s gateway round-trip time. The probe targets the provider gateway, so all ${sharedSeriesCount} ${model.providerName} models in the catalogue share this exact series — it is not a per-model measurement. Every card shares one y-axis, so the line's height is comparable across the grid.`
              : `${model.providerName}'s gateway round-trip time, measured by this machine. Every card shares one y-axis, so the line's height is comparable across the grid.`
          }
        >
          <LiveSparkline
            data={model.metrics.rttHistory}
            status={model.status}
            width={125}
            height={30}
            domainMax={domainMax}
            label="Provider gateway round trip"
            unit="ms"
            emptyLabel="awaiting probe"
          />
        </div>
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

      {/* Metric tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 'var(--space-2)',
          fontSize: 'var(--fs-xs)'
        }}
      >
        <div className="mp-card" style={{ padding: 'var(--space-2) var(--space-3)' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)' }}>
            TTFT · Decode speed
            {model.metrics.inferenceSamples?.length
              ? ` · ${model.metrics.inferenceSamples.length} real`
              : ''}
          </div>
          <div style={{ fontWeight: 600, marginTop: 2, fontFamily: 'var(--font-mono)' }}>
            <MetricValue
              metric={ttftOf(model)}
              unit="ms"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
            <span style={{ color: 'var(--text-tertiary)' }}> · </span>
            <MetricValue
              metric={throughputOf(model)}
              unit=" t/s"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
          </div>
        </div>

        <div className="mp-card" style={{ padding: 'var(--space-2) var(--space-3)' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)' }}>Context</div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
            {contextWindowLabel(model, 'short', ' tokens')}
          </div>
        </div>

        <div className="mp-card" style={{ padding: 'var(--space-2) var(--space-3)' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)' }}>Rate limit</div>
          <div style={{ fontWeight: 600, color: 'var(--status-operational)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
            {rateLimitLabel(model)}
          </div>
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

      {/* Action footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 'var(--space-3)',
          borderTop: '1px solid var(--border-divider)',
          gap: 'var(--space-2)',
          flexWrap: 'wrap'
        }}
      >
        <button
          type="button"
          onClick={handlePing}
          disabled={isProbing}
          className="mp-btn mp-btn--sm"
          aria-label={`Probe ${model.name} endpoint`}
          style={{ flex: 1, minWidth: 70, justifyContent: 'center' }}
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
          className="mp-btn mp-btn--sm"
          style={{ flex: 1, minWidth: 85, justifyContent: 'center', textDecoration: 'none' }}
          title={`Open ${model.providerName} official documentation & pricing`}
        >
          <Globe size={12} />
          Official <ExternalLink size={10} />
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="mp-btn mp-btn--sm"
          aria-label={`Copy drop-in configuration for ${model.name}`}
          style={{ flex: 1, minWidth: 65, justifyContent: 'center' }}
          title="Copy drop-in configuration"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Config'}
        </button>

        <button
          type="button"
          onClick={() => onInspect(model.id)}
          className="mp-btn mp-btn--primary mp-btn--sm"
          aria-label={`Inspect ${model.name}`}
          style={{ flex: 1, minWidth: 70, justifyContent: 'center' }}
        >
          Inspect
          <ArrowUpRight size={12} />
        </button>
      </div>
    </div>
  );
};
