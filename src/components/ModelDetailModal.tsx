import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Zap,
  Copy,
  Check,
  Code2,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Gauge,
  Layers,
  Timer,
  Hash,
  CreditCard
} from 'lucide-react';
import type { AIModel, ProbeResult } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { probeModelEndpoint, getUserApiKeys, servingProviderId, servingProviderName } from '../services/apiProber';
import { generateDropinConfig } from '../services/fallbackRouter';
import type { ConfigFormat } from '../services/fallbackRouter';
import { LiveSparkline } from './LiveSparkline';
import { MinMaxBarChart } from './MinMaxBarChart';
import { MetricValue } from './MetricValue';
import {
  latencyOf,
  throughputOf,
  ttftOf,
  rateLimitDetail,
  contextWindowLabel,
  contextWordsLabel
} from '../services/metricSelectors';
import { bucketByMinute } from '../services/bucketByMinute';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { MeasurementOutcome } from '../services/inferenceProbe';

/** Which series the primary chart is showing. */
type ChartSeries = 'ttft' | 'throughput' | 'gateway';

interface ModelDetailModalProps {
  model: AIModel | null;
  models: AIModel[];
  onClose: () => void;
  onSelectFallback: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
  /** Runs a real inference call with the user's key and records the measurement. */
  onMeasureModel: (model: AIModel) => Promise<MeasurementOutcome>;
  isMeasuring: boolean;
  /** Whether the local measurement service is doing the probing, so the caption can say which. */
  localServiceAvailable: boolean;
}

/**
 * Right-side detail drawer.
 *
 * Slides in from the right, replaces the old centered modal. The shell grid
 * reserves space for it so the catalogue and the drawer are visible together
 * on desktop; on mobile the drawer goes full-screen.
 */
export const ModelDetailModal: React.FC<ModelDetailModalProps> = ({
  model,
  models,
  onClose,
  onSelectFallback,
  onProbeResult,
  onMeasureModel,
  isMeasuring,
  localServiceAvailable
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState<ConfigFormat>('openai');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [measureMessage, setMeasureMessage] = useState<string | null>(null);

  // Lead with real per-model data as soon as there is a single reading; otherwise show the
  // gateway series, which is the only thing we have.
  const [chartSeries, setChartSeries] = useState<ChartSeries>(() =>
    (model?.metrics.inferenceSamples?.length ?? 0) >= 1 ? 'ttft' : 'gateway'
  );

  // Keeps Tab inside the drawer while it is open, and restores focus to the triggering
  // row on close. Must run before the early return so hook order stays stable.
  const dialogRef = useFocusTrap<HTMLDivElement>(model !== null);

  if (!model) return null;

  const provider = PROVIDERS.find((p) => p.id === model.providerId);

  /**
   * How many catalogue models share this provider's gateway series.
   *
   * The gateway probe targets the provider's endpoint, so these models' charts are identical by
   * construction — not by accident and not because the data is invented. Saying the number out
   * loud is the difference between a shared measurement and what looks like a bug.
   */
  const siblingsOnProvider = models.filter((m) => m.providerId === model.providerId).length;

  /**
   * Which provider's key a measurement will actually use.
   *
   * The badge above the title names the publisher, which is not always who serves the model. A
   * listing from OpenRouter's registry is callable only at OpenRouter's endpoint, so it needs an
   * OpenRouter key even when it is badged "OpenAI". Without this stated, a missing or rejected key
   * reads as "my key is broken" when the truth is "this needs a different key".
   */
  const servingId = servingProviderId(model);
  const servedViaGateway = servingId !== model.providerId;
  const servingProviderLabel = servingProviderName(model);
  const hasServingKey = (getUserApiKeys()[servingId] ?? '').trim() !== '';

  const samples = model.metrics.inferenceSamples ?? [];
  const latestSample = samples.length > 0 ? samples[samples.length - 1] : null;

  /**
   * Whether a card is needed, and whether the model is genuinely free.
   *
   * "No (100% Free)" used to be shown for every model without a card requirement — including paid
   * ones such as Claude 3.5 Sonnet. An account with no balance then failed with "your credit
   * balance is too low", which the label had actively contradicted. A free tier and trial credit
   * are different things and are now labelled differently.
   */
  const cardLabel = model.requiresCreditCard
    ? 'Yes (Card needed)'
    : model.pricing.freeTier
      ? 'No (100% Free)'
      : 'No card — trial credit only';
  const cardLabelColor =
    model.requiresCreditCard || !model.pricing.freeTier ? 'var(--status-rate-limited)' : 'var(--status-operational)';

  /**
   * Chart configuration per series. Each carries its own axis step, because a 250ms step suits
   * latency and would flatten a throughput series measured in tens of tokens per second.
   *
   * TTFT and throughput are rendered as a min-max-per-minute bar chart (Apple Health-style)
   * because the sparkline flattened the range that an actual user cares about. The gateway
   * series stays a sparkline — each gateway probe is a single reading, and the series does
   * not carry per-reading timestamps, so per-minute bucketing would be made up.
   */
  const seriesConfig = {
    ttft: {
      label: 'Time to first token',
      unit: 'ms',
      emptyLabel: 'no measurements yet',
      data: samples.map((s) => Math.round(s.ttftMs)),
      // Per-minute buckets for the min/max bar chart. `samples` carry `at`
      // timestamps so this collapses a stream of measurements into one bar
      // per minute; samples that share a minute collapse to a dot.
      buckets: bucketByMinute(
        samples.map((s) => ({ at: s.at, value: s.ttftMs }))
      ),
      domainStep: 250,
      domainMin: 500,
      readout: latestSample ? `latest ${Math.round(latestSample.ttftMs)}ms` : 'no real calls yet',
      caption:
        `Time from request to the first streamed content token, measured against ${model.shortName} ` +
        `itself by a real request. A gateway probe cannot observe this, so it stays empty until an ` +
        `API key is configured and a call is run.` +
        (localServiceAvailable
          ? ' The local measurement service is running, so this call is made from it — which is why a provider that blocks browser requests can still be measured.'
          : ' No local measurement service is running, so the call is made from this browser and some providers will refuse it.')
    },
    throughput: {
      label: 'Decode speed',
      unit: ' t/s',
      emptyLabel: samples.length > 0 ? 'no decode window observed' : 'no measurements yet',
      data: samples
        .map((s) => s.tokensPerSec)
        .filter((value): value is number => value !== null)
        .map((value) => Math.round(value)),
      // Decode-speed samples also carry timestamps. Filter out the nulls before
      // bucketing — a sample with no measured rate is not a data point.
      buckets: bucketByMinute(
        samples
          .filter((s): s is typeof s & { tokensPerSec: number } => s.tokensPerSec !== null)
          .map((s) => ({ at: s.at, value: s.tokensPerSec }))
      ),
      domainStep: 25,
      domainMin: 50,
      readout: latestSample
        ? latestSample.tokensPerSec !== null
          ? `latest ${Math.round(latestSample.tokensPerSec)} t/s over ${latestSample.decodeWindowMs ?? 0}ms`
          : 'no decode window observed'
        : 'no real calls yet',
      caption:
        'Output tokens \u00f7 the decode window — last content token minus first content token — ' +
        'measured from the real stream. The whole request time is deliberately not the denominator: it ' +
        'also contains the closing frame and the connection teardown, which are not generation time, and ' +
        'on a short completion they are a large share of it. ' +
        (latestSample?.tokensEstimated
          ? 'The token count is estimated from content length, because the provider returned no usage block.'
          : 'The token count comes from the provider\u2019s own usage report.')
    },
    gateway: {
      label: 'Provider gateway round trip',
      unit: 'ms',
      emptyLabel: 'awaiting probe',
      data: model.metrics.rttHistory,
      // No buckets for gateway: probes are sequential and the series carries
      // numbers without timestamps, so per-minute min/max would be invented.
      buckets: [] as Array<{ t: number; min: number; max: number }>,
      domainStep: 250,
      domainMin: 500,
      readout:
        model.metrics.latencyMs !== null
          ? `latest ${model.metrics.latencyMs}ms`
          : 'no completed round trip',
      caption:
        `The round trip from ${
          localServiceAvailable ? 'the local measurement service on this machine' : 'this browser'
        } to ${provider?.name ?? model.providerName}'s gateway — not to ` +
        `${model.shortName} itself. ${
          siblingsOnProvider > 1
            ? `All ${siblingsOnProvider} catalogue models on ${provider?.name ?? model.providerName} share this one series, so their gateway charts are identical by construction — a real observation, but of the gateway.`
            : 'A real observation, but of the gateway.'
        }` +
        (model.metrics.probed && model.metrics.latencyMs === null && model.metrics.lastProbeError
          ? ` Last probe produced no reading: ${model.metrics.lastProbeError}`
          : '')
    }
  } as const;

  const activeSeries = seriesConfig[chartSeries];

  const handleMeasure = async () => {
    const outcome = await onMeasureModel(model);
    setMeasureMessage(outcome.kind === 'measured' ? null : outcome.reason);
  };
  const codeSnippet = generateDropinConfig(model, activeCodeTab);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePing = async () => {
    setIsProbing(true);
    try {
      const result = await probeModelEndpoint(model);
      setProbeResult(result);
      onProbeResult(model.id, result);
    } catch {
      // probeModelEndpoint resolves with a failure result rather than throwing.
    } finally {
      setIsProbing(false);
    }
  };

  return (
    <aside
      className="mp-drawer"
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="model-detail-title"
    >
      {/* Drawer hero header — provider-colour stripe, gradient title, subtitle row.
          Replaces the flat old `mp-drawer__header`. The CSS variable `--hero-accent`
          is set inline so the top stripe picks up the provider's brand colour. */}
      <div
        className="mp-hero"
        style={{ ['--hero-accent' as string]: model.providerBadgeColor }}
      >
        <div className="mp-hero__body">
          <div className="mp-hero__pills">
            <span
              className="mp-pill"
              style={{
                color: model.providerBadgeColor,
                borderColor: `${model.providerBadgeColor}55`,
                background: `${model.providerBadgeColor}14`
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: model.providerBadgeColor,
                  boxShadow: `0 0 8px ${model.providerBadgeColor}`,
                  marginRight: 2
                }}
              />
              {model.providerName}
            </span>
            <span className={`mp-pill mp-pill--${model.status === 'rate_limited' ? 'rate-limited' : model.status === 'down' ? 'down' : model.status === 'degraded' ? 'degraded' : 'operational'}`}>
              <span className={`mp-status-dot mp-status-dot--${model.status === 'rate_limited' ? 'rate' : model.status === 'down' ? 'down' : model.status === 'degraded' ? 'degraded' : 'live'}`} aria-hidden="true" />
              {model.status.replace('_', ' ')}
            </span>
            <span className="mp-pill mp-pill--free-100">
              <Sparkles size={11} />
              {model.freeTierType}
            </span>
          </div>
          <h2 id="model-detail-title" className="mp-hero__title">
            {model.name}
          </h2>
          <div className="mp-hero__subtitle">
            <Hash size={11} />
            <span>{model.shortName}</span>
            {model.parameterSize && (
              <>
                <span className="mp-hero__subtitle-sep">/</span>
                <span className="mp-hero__subtitle-accent">{model.parameterSize}</span>
              </>
            )}
            {model.apiFormat && (
              <>
                <span className="mp-hero__subtitle-sep">/</span>
                <span>api: {model.apiFormat}</span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mp-btn mp-btn--ghost mp-btn--icon mp-hero__close"
          aria-label="Close details"
        >
          <X size={16} />
        </button>
      </div>

      {/* Drawer body */}
      <div className="mp-drawer__body">
        {/* Outage banner */}
        {model.status === 'down' && (
          <div className="mp-callout mp-callout--err">
            <span className="mp-callout__icon"><ShieldAlert size={16} /></span>
            <div>
              <strong>Critical upstream outage</strong>
              <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)' }}>
                {model.statusMessage}
              </div>
              <div style={{ marginTop: 6, fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                Switch to an active fallback below.
              </div>
            </div>
          </div>
        )}

        {/* Description & Best For */}
        <section className="mp-section">
          <p className="mp-section__body">{model.description}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Best for
            </span>
            {model.bestFor.map((item, idx) => (
              <span key={idx} className="mp-pill mp-pill--sm">{item}</span>
            ))}
          </div>
        </section>

        {/* Key specifications — v2 stat tiles. Replaces the four opaque `.mp-card`
            instances that previously carried the metrics; each tile now carries a
            semantic colour and a hairline at the top so the four-tile block reads
            as four distinct signals instead of a row of mini-dashboards. */}
        <section className="mp-section">
          <div className="mp-section__heading">Specifications</div>
          <div className="mp-stat-grid">
            <div className="mp-stat-tile mp-stat-tile--context">
              <div className="mp-stat-tile__head">
                <Layers size={11} />
                <span>context window</span>
              </div>
              <div className="mp-stat-tile__value">
                {contextWindowLabel(model, 'exact')}
              </div>
              <div className="mp-stat-tile__sub">
                {contextWordsLabel(model) ?? 'Capacity not published by the provider'}
              </div>
            </div>

            <div className="mp-stat-tile mp-stat-tile--rate">
              <div className="mp-stat-tile__head">
                <Gauge size={11} />
                <span>rate limit</span>
              </div>
              <div className="mp-stat-tile__value">
                {model.rateLimits.rpm ? `${model.rateLimits.rpm} RPM` : <span className="mp-stat-tile__value--muted">Not published</span>}
              </div>
              <div className="mp-stat-tile__sub">{rateLimitDetail(model)}</div>
            </div>

            <div className="mp-stat-tile mp-stat-tile--perf">
              <div className="mp-stat-tile__head">
                <Timer size={11} />
                <span>throughput / ttft</span>
              </div>
              <div className="mp-stat-tile__value mp-stat-tile__value--sm">
                <MetricValue metric={throughputOf(model)} unit=" t/s" />
              </div>
              <div className="mp-stat-tile__sub">
                ttft <MetricValue metric={ttftOf(model)} unit=" ms" />
              </div>
            </div>

            <div className="mp-stat-tile mp-stat-tile--card">
              <div className="mp-stat-tile__head">
                <CreditCard size={11} />
                <span>card required</span>
              </div>
              <div className="mp-stat-tile__value mp-stat-tile__value--sm" style={{ color: cardLabelColor }}>
                {cardLabel}
              </div>
              <div className="mp-stat-tile__sub">
                {model.pricing.creditsOnSignup || model.pricing.freeTierDescription}
              </div>
            </div>
          </div>
        </section>

        {/* Performance chart */}
        <section className="mp-section">
          <div className="mp-section__heading">
            <span>Performance</span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
              {activeSeries.readout}
            </span>
          </div>

          {/* Series tabs */}
          <div className="mp-code-tabs" role="group" aria-label="Chart series">
            {(['ttft', 'throughput', 'gateway'] as ChartSeries[]).map((s) => (
              <button
                key={s}
                type="button"
                className="mp-code-tabs__btn"
                aria-pressed={chartSeries === s}
                onClick={() => setChartSeries(s)}
              >
                {s === 'ttft' ? 'TTFT' : s === 'throughput' ? 'Tokens/s' : 'Gateway RTT'}
              </button>
            ))}
          </div>

          {/* The badge names the publisher; the key has to belong to whoever serves the model.
              When those differ, say so before the user presses the button. */}
          {servedViaGateway && (
            <div className={`mp-callout ${hasServingKey ? '' : 'mp-callout--warn'}`}>
              <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
              <div>
                <strong>Served by {servingProviderLabel}</strong>, not {model.providerName}. A listing
                taken from OpenRouter&rsquo;s registry is callable only at OpenRouter&rsquo;s endpoint, so
                this measurement runs with your {servingProviderLabel} key
                {hasServingKey ? '.' : ' — none is configured yet.'}
              </div>
            </div>
          )}

          <div className="mp-perf">
            <div className="mp-perf__header">
              <span>{activeSeries.label}</span>
              <span>
                {chartSeries === 'gateway' && model.metrics.statusVerified && model.metrics.lastHttpCode !== null
                  ? `HTTP ${model.metrics.lastHttpCode} verified`
                  : chartSeries === 'gateway' && model.metrics.probed && model.metrics.latencyMs !== null
                    ? 'reachability only'
                    : ''}
              </span>
            </div>
            <div className="mp-perf__chart">
              {/* TTFT and throughput are rendered as Apple Health-style
                  min/max-per-minute range bars; gateway stays a line because
                  it carries numbers without per-reading timestamps and the
                  user can only see it as one reading per cycle. */}
              {chartSeries === 'gateway' ? (
                <LiveSparkline
                  data={activeSeries.data}
                  status={model.status}
                  width={420}
                  height={110}
                  isLive
                  responsive
                  domainStep={activeSeries.domainStep}
                  domainMin={activeSeries.domainMin}
                  label={activeSeries.label}
                  unit={activeSeries.unit}
                  emptyLabel={activeSeries.emptyLabel}
                />
              ) : (
                <MinMaxBarChart
                  data={activeSeries.buckets}
                  status={model.status}
                  width={420}
                  height={110}
                  responsive
                  domainFloor={activeSeries.domainMin}
                  domainStep={activeSeries.domainStep}
                  label={activeSeries.label}
                  unit={activeSeries.unit}
                  emptyLabel={activeSeries.emptyLabel}
                />
              )}
            </div>
            <div className="mp-perf__caption">
              {activeSeries.caption}
              {chartSeries === 'gateway' && siblingsOnProvider > 1 && (
                <>
                  {' '}shared with {siblingsOnProvider} {provider?.name ?? model.providerName} models on the same gateway.
                </>
              )}
            </div>
          </div>

          {/* Measure action */}
          <button
            type="button"
            onClick={handleMeasure}
            disabled={isMeasuring}
            className="mp-btn mp-btn--primary"
            style={{ width: '100%' }}
            title={`Run a real streaming inference call with your ${servingProviderLabel} key and record time-to-first-token and decode speed`}
          >
            <Gauge size={14} />
            {isMeasuring ? 'Measuring…' : 'Measure this model'}
          </button>

          {measureMessage && (
            <div className="mp-callout mp-callout--warn">
              <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
              <div>{measureMessage}</div>
            </div>
          )}

          {samples.length === 1 && (
            <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--fs-xs)', color: 'var(--accent-blue)' }}>
              One reading so far, shown as a point. Measure again to start a trend line.
            </p>
          )}

          {latestSample && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
              <span>
                {samples.length} real call{samples.length === 1 ? '' : 's'} recorded
              </span>
              <span>Last at {new Date(latestSample.at).toLocaleTimeString()}</span>
              <span>{latestSample.outputTokens} output tokens</span>
              {latestSample.decodeWindowMs !== undefined &&
                (latestSample.decodeWindowMs > 0 ? (
                  <span title="Last content token minus first content token">
                    decode window {latestSample.decodeWindowMs}ms
                  </span>
                ) : (
                  <span style={{ color: 'var(--status-rate-limited)' }} title="The provider sent the whole completion in one chunk">
                    whole completion in one burst — no rate
                  </span>
                ))}
              {latestSample.costUsd !== null && <span>Cost ${latestSample.costUsd.toFixed(6)}</span>}
              {latestSample.upstreamModelId && (
                <span title="The provider's own id for the model actually called">
                  sent as <code>{latestSample.upstreamModelId}</code>
                </span>
              )}
              {latestSample.tokensEstimated && (
                <span style={{ color: 'var(--status-rate-limited)' }}>
                  token count estimated
                </span>
              )}
            </div>
          )}
        </section>

        {/* Live endpoint probe */}
        <section className="mp-section">
          <div className="mp-section__heading">
            <Zap size={12} aria-hidden="true" />
            <span>Endpoint health probe</span>
            <button
              type="button"
              onClick={handlePing}
              disabled={isProbing}
              className="mp-btn mp-btn--sm"
              style={{ marginLeft: 'auto' }}
            >
              {isProbing ? 'Sending…' : 'Send live ping'}
            </button>
          </div>

          {probeResult ? (
            <div className="mp-code">
              <div className="mp-code__header">
                <span>{probeResult.httpCode !== null ? `HTTP ${probeResult.httpCode}` : 'Reachability'} · {probeResult.status.toUpperCase()}</span>
                <span>RTT {probeResult.latencyMs}ms</span>
              </div>
              <pre className="mp-code__pre">
{!probeResult.inferenceVerified && (
  <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--space-2)' }}>
    Reachability check only — no API key configured for this provider, so no inference was performed.
  </div>
)}
                {probeResult.responseSnippet}
                {probeResult.errorMessage && (
                  <div style={{ color: 'var(--status-down)', marginTop: 'var(--space-2)' }}>
                    {probeResult.errorMessage}
                  </div>
                )}
              </pre>
            </div>
          ) : (
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
              Click <strong>Send live ping</strong> to measure real client round-trip time to {model.endpointUrl}. Add
              an API key under <em>API Keys</em> to run a real inference call and measure TTFT.
            </p>
          )}
        </section>

        {/* Code configuration */}
        <section className="mp-section">
          <div className="mp-section__heading">
            <Code2 size={12} aria-hidden="true" />
            <span>Drop-in configuration</span>
            <button
              type="button"
              onClick={handleCopy}
              className={`mp-btn mp-btn--sm ${copiedCode ? 'mp-btn--ghost' : ''}`}
              style={{ marginLeft: 'auto' }}
            >
              {copiedCode ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>

          <div className="mp-code-tabs" role="group" aria-label="Configuration format">
            {(['openai', 'cursor', 'continue', 'cline', 'python', 'curl'] as ConfigFormat[]).map((fmt) => (
              <button
                key={fmt}
                type="button"
                className="mp-code-tabs__btn"
                aria-pressed={activeCodeTab === fmt}
                onClick={() => setActiveCodeTab(fmt)}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="mp-code">
            <pre className="mp-code__pre">{codeSnippet}</pre>
          </div>
        </section>

        {/* Recommended fallbacks */}
        {model.recommendedFallbacks.length > 0 && (
          <section className="mp-section">
            <div className="mp-section__heading">
              <span>Recommended fallbacks</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {model.recommendedFallbacks.map((fbId) => {
                const fb = models.find((m) => m.id === fbId);
                if (!fb) return null;
                return (
                  <button
                    key={fb.id}
                    type="button"
                    onClick={() => onSelectFallback(fb.id)}
                    className="mp-card mp-card--hover"
                    style={{
                      padding: 'var(--space-3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                      font: 'inherit',
                      color: 'inherit'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--fs-sm)' }}>
                        {fb.name}
                      </div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                        {fb.providerName} · <MetricValue metric={latencyOf(fb)} unit="ms" /> · {fb.freeTierType}
                      </div>
                    </div>
                    <ArrowRight size={14} color="var(--accent-blue)" />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Provider external links */}
        {provider && (
          <section className="mp-section">
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <span>
                Official source: <strong style={{ color: 'var(--text-primary)' }}>{provider.name}</strong>
              </span>
              <span style={{ color: model.metrics.probed ? 'var(--status-operational)' : 'var(--text-tertiary)' }}>
                {model.metrics.statusVerified && model.metrics.lastHttpCode !== null
                  ? `● HTTP ${model.metrics.lastHttpCode} verified this session`
                  : model.metrics.probed
                    ? '● Reachable — HTTP status not readable (CORS)'
                    : '○ Not probed this session'}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {provider.statusPageUrl && (
                <a href={provider.statusPageUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                  Status <ExternalLink size={11} />
                </a>
              )}
              {provider.officialPricingUrl && (
                <a href={provider.officialPricingUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                  Pricing <ExternalLink size={11} />
                </a>
              )}
              <a href={provider.dashboardUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                Console <ExternalLink size={11} />
              </a>
              <a href={provider.apiKeyHelpUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                Get API key <ExternalLink size={11} />
              </a>
            </div>
          </section>
        )}

        {/* Sponsored footer (ad placeholder, per the design brief) */}
        <div className="mp-ad" role="complementary" aria-label="Sponsored content">
          <strong style={{ color: 'var(--text-secondary)' }}>Sponsored · Developer Tools</strong>
          <div style={{ marginTop: 'var(--space-1)' }}>
            Recommended by ModelPulse · 300×250 placement
          </div>
        </div>
      </div>
    </aside>
  );
};