import { useRef, useState } from 'react';
import {
  Zap,
  Copy,
  Check,
  ArrowUpRight,
  Sparkles,
  Terminal,
  ShieldAlert,
  ExternalLink,
  Globe,
  Network,
  Crown,
  Info
} from 'lucide-react';
import type { AIModel, ModelFamily, ProbeResult } from '../types/model';
import { probeModelEndpoint, servingProviderName, servingProviderId } from '../services/apiProber';
import { PROVIDERS } from '../data/providersData';
import { recommendationBasis, recommendationBasisShort, hasProviderChoice } from '../services/offerRanking';
import { recommendedOffer } from '../services/modelIdentity';
import { isRecommendable, lifecycleLabel } from '../services/modelLifecycle';
import { MetricValue } from './MetricValue';
import {
  throughputOf,
  ttftOf,
  rateLimitDetail,
  contextWindowLabel,
  priceSummary
} from '../services/metricSelectors';

interface ModelCardProps {
  /**
   * One model, with every provider in the catalogue that offers it.
   *
   * The card is deliberately about the *model*, not a listing. It previously took a single
   * `AIModel`, which is a (model × provider) pair — so Llama 3.3 70B appeared three times and the
   * choice between its gateways, which is the actual decision, was spread across cards that never
   * referenced each other.
   */
  family: ModelFamily;
  /**
   * Position in the current sort, or `null` when the grid is not showing a ranked subset.
   *
   * Rendered as a small ordinal on the card's header row. It is `null` rather than absent so the
   * call site has to state whether ranking is in play, instead of the card deciding for itself.
   */
  rank?: number | null;
  /** Receives the family key — the drawer opens a model, not a listing. */
  onInspect: (familyKey: string) => void;
  onCopyConfig: (model: AIModel) => void;
  onFallbackClick: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  family,
  rank = null,
  onInspect,
  onCopyConfig,
  onFallbackClick,
  onProbeResult
}) => {
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  /**
   * Every metric on this card describes the **recommended** offer.
   *
   * That is the one the reader would actually call, so showing a different provider's numbers
   * beside the recommendation would be misleading. The drawer is where the offers are compared.
   */
  const offer = recommendedOffer(family);
  const lifecycle = family.lifecycle;
  const retired = lifecycle === 'retired';
  const deprecated = lifecycle === 'deprecated';
  const unverified = lifecycle === 'unverified';
  const hasCurrentProvider = family.offers.some(isRecommendable);
  const provider = PROVIDERS.find((p) => p.id === servingProviderId(offer));
  const officialSourceUrl = provider?.officialPricingUrl || provider?.website || provider?.dashboardUrl || 'https://openrouter.ai';
  const officialStatusUrl = provider?.statusPageUrl || provider?.website || 'https://openrouter.ai/activity';

  const providerCount = family.offers.length;
  const hasChoice = hasProviderChoice(family);
  const successor = offer.successorLabel ?? offer.successorId ?? null;
  const bestPrice = priceSummary(
    family.ranking.scores.find((score) => score.model.id === offer.id)?.pricePerMillion ?? null
  );

  /**
   * A listing of this model that has been measured, when the recommended one has not.
   *
   * The recommendation is made on price and gateway round trip, so it is often not the listing
   * anybody has called. The measurement is per provider — a Groq round trip is not an OpenRouter
   * one — so the card shows the sibling's figure **with the provider named** rather than
   * pretending the recommended provider produced it.
   */
  const measuredSibling =
    (offer.metrics.inferenceSamples ?? []).length > 0
      ? null
      : family.offers.find((candidate) => (candidate.metrics.inferenceSamples ?? []).length > 0);
  const measuredVia = measuredSibling ? servingProviderName(measuredSibling) : null;
  const ttftMetric = measuredSibling ? ttftOf(measuredSibling) : ttftOf(offer);
  const throughputMetric = measuredSibling ? throughputOf(measuredSibling) : throughputOf(offer);

  const handlePing = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsProbing(true);
    try {
      const result = await probeModelEndpoint(offer);
      setProbeResult(result);
      // Fold the reading into model state too, so it survives closing the card rather than
      // living only in this component.
      onProbeResult(offer.id, result);
    } catch {
      // probeModelEndpoint resolves with a failure result rather than throwing, so this is
      // only reached on an unexpected error. Leave the previous state intact.
    } finally {
      setIsProbing(false);
    }
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopyConfig(offer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFreeBadgeClass = () => {
    switch (offer.freeTierType) {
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

  /**
   * The title button, so the card can hand the focus to it.
   *
   * The drawer is a focus trap, and a trap gives the focus back to whatever was focused when
   * it opened. When the drawer is opened by clicking the card's *body*, nothing was focused —
   * a card is a `<div>`, and a `<div>` does not take focus — so the trap had nothing to give
   * back to and the focus landed on `<body>`, which sends a keyboard user back to the top of
   * a 400-row catalogue.
   *
   * So the card moves the focus to its own title before the drawer opens. The title is a real
   * button, so the focus has somewhere real to go, and the drawer returns the reader to the
   * exact card they were looking at.
   */
  const titleRef = useRef<HTMLButtonElement>(null);

  const openDetails = (event?: { stopPropagation: () => void }) => {
    event?.stopPropagation();
    onInspect(family.key);
    titleRef.current?.focus({ preventScroll: true });
  };

  const statusKind =
    retired || deprecated ? 'deprecated'
    : unverified ? 'unknown'
    : family.status === 'down' ? 'down'
    : family.status === 'rate_limited' ? 'rate'
    : family.status === 'degraded' ? 'degraded'
    // A retired model is a catalogue fact, not a probe result. Without this branch it fell
    // through to `live` the moment the model was probed, putting a green pill on a dead model.
    : family.status === 'deprecated' ? 'deprecated'
    : offer.metrics.probed ? 'live'
    : 'unknown';

  return (
    <div
      className="mp-card mp-card--hover mp-model-card"
      onClick={openDetails}
      style={{
        cursor: 'pointer',
        position: 'relative',
        borderLeft: `3px solid ${
          retired || deprecated
            ? 'var(--status-deprecated)'
            : family.status === 'down'
              ? 'var(--status-down)'
              : offer.providerBadgeColor
        }`,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)'
      }}
    >
      {/* Top row — how many providers offer this model, and what the recommended one costs.
          The provider count is the card's headline fact: it is what tells the reader there is a
          choice here at all, and it is the reason the card is one card and not three. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        {/*
          The rank, when the grid is showing a ranked subset. It sits at the head of the row so
          the ordinal is the first thing read on the card — the whole point of scoping the grid
          is that position 1 means something, and a rank buried at the end of the header says
          nothing. Mono and tabular because it is a column: 9 and 10 must occupy the same width.
        */}
        {rank !== null && (
          <span
            className="mp-model-card__rank"
            title={`Rank ${rank} of the current sort`}
          >
            {rank}
          </span>
        )}

        <span
          className="mp-pill mp-provider-count"
          title={
            providerCount > 1
              ? `${providerCount} providers in the catalogue offer this model: ${family.offers
                  .map((o) => servingProviderName(o))
                  .join(', ')}`
              : `Only ${servingProviderName(offer)} offers this model in the catalogue`
          }
        >
          <Network size={11} />
          {providerCount} {providerCount === 1 ? 'provider' : 'providers'}
        </span>

        {lifecycle !== 'active' && (
          <span
            className={`mp-pill ${retired || deprecated ? 'mp-pill--deprecated' : 'mp-pill--unverified'}`}
            title={offer.lifecycleNote ?? offer.statusMessage}
          >
            <ShieldAlert size={11} />
            {lifecycleLabel(lifecycle)}
          </span>
        )}

        <span className={`mp-pill ${getFreeBadgeClass()}`}>
          <Sparkles size={11} />
          {offer.freeTierType}
        </span>
      </div>

      {/* Title */}
      <div>
        <h3 className="mp-model-card__heading">
          {/*
            The title is a button, and that is the whole point of it.

            The card body is clickable for a mouse — the whole tile opens the drawer, because
            that is the fastest thing to aim at on a grid. But a `<div onClick>` is not a
            control: it cannot be focused, it is not announced, and a keyboard user could not
            open the drawer at all. The data grid beside it already uses real `<button>` rows;
            this one did not.

            So the name is a button. It is the same action, and now it is reachable. The event
            is stopped so the card's own handler does not run a second time for the same click.
          */}
          <button
            ref={titleRef}
            type="button"
            className="mp-model-card__title"
            onClick={openDetails}
            aria-label={`View ${family.name} and compare its ${family.offers.length} providers`}
          >
            {family.name}
          </button>
        </h3>
        {/* Category · size · OpenCode-ready. Kept to one line: `Hybrid Reasoning & Multimodal`
            plus `Proprietary` plus `OpenCode Ready` overflows a 400px card, and letting it wrap
            made some cards one line taller than their neighbours — in a grid read as columns,
            inconsistent card heights are worse than a truncated label. The full string is the
            tooltip, and the drawer spells it out.

            The line is a flex row with exactly one truncating child — the label span — and the
            OpenCode chip pinned at the end with `flex: 0 0 auto`. So when the card is narrow
            the ellipsis eats the LABEL and the chip stays whole; before this it was one inline
            flow and the ellipsis landed inside the badge, cutting it mid-icon (measured: 20 of
            the top 24 cards at 1280px, by up to 95px). */}
        <div
          className="mp-model-card__subtitle"
          title={[family.categoryLabel, family.parameterSize, offer.openCodeCompatible ? 'OpenCode Ready' : null]
            .filter(Boolean)
            .join(' · ')}
        >
          <span className="mp-model-card__subtitle-text">
            {family.categoryLabel}
            {family.parameterSize && (
              <>
                {' · '}
                <span style={{ color: 'var(--text-secondary)' }}>{family.parameterSize}</span>
              </>
            )}
          </span>
          {offer.openCodeCompatible && (
            <span className="mp-model-card__subtitle-chip">
              {/* The separator travels with the chip, so it can never orphan onto its own
                  line the way it did when the whole value wrapped. */}
              <span className="mp-model-card__subtitle-sep" aria-hidden="true">
                ·
              </span>
              <Terminal size={11} /> OpenCode Ready
            </span>
          )}
        </div>
      </div>

      {/* Lifecycle notice. A retired row must not read as a live choice with a green dot; a
          deprecated row is still callable but needs its retirement date in view; an unverified row
          needs the reader to know why it is not in the ranking. */}
      {(retired || deprecated || unverified) && (
        <div className={`mp-callout ${retired ? 'mp-callout--err' : 'mp-callout--warn'}`} style={{ padding: 'var(--space-3)' }}>
          <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
          <div>
            <strong>
              {retired ? 'Retired — do not build on this' : deprecated ? 'Deprecated' : 'Unverified'}
            </strong>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {offer.statusMessage ?? offer.lifecycleNote}
            </div>
            {successor && (
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                Replacement: <strong>{successor}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recommendation strip — the always-present suggestion.
          It names the provider, its combined published price and its measured round trip, and it
          says which of those the pick actually rests on. When nothing is comparable the strip says
          so rather than promoting an arbitrary provider; when only one provider exists it says
          that instead, because "recommended" is a claim about a choice. Retired rows skip it
          entirely: there is no provider to recommend. */}
      {!retired && (
        <div className={`mp-reco ${hasChoice ? '' : 'mp-reco--plain'}`} title={recommendationBasis(family)}>
          <div className="mp-reco__head">
            <span className="mp-reco__crown">
              {family.ranking.undecided ? <Info size={11} /> : hasChoice ? <Crown size={11} /> : <Network size={11} />}
            </span>
            <span className="mp-reco__label">
              {!hasCurrentProvider
                ? unverified ? 'Unverified listing' : 'No current provider'
                : family.ranking.undecided
                  ? 'No comparison possible'
                  : hasChoice
                    ? 'Recommended provider'
                    : 'Sole provider'}
            </span>
          </div>

          <div className="mp-reco__body">
            <a
              href={provider?.website || officialSourceUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mp-reco__provider mp-reco__provider--link"
              title={`Open ${servingProviderName(offer)}`}
            >
              {servingProviderName(offer)}
              <ExternalLink size={10} />
            </a>
            {hasCurrentProvider && !family.ranking.undecided && (
              <span className="mp-reco__price">{bestPrice ?? 'price not published'}</span>
            )}
          </div>

          {/* The provider header owns one gateway fact: is this provider's endpoint answering?
              The round trip itself is provider-level telemetry and lives in the deck's gateway
              strip, the filtered provider header and the model drawer — not here. Repeating the
              same 37 ms on every Anthropic card was the reported "all models have the same
              numbers" problem; labelling it more carefully would not have removed the repetition. */}
          <div className="mp-model-card__status-head mp-reco__gateway">
            <span className={`mp-status-dot mp-status-dot--${statusKind}`} aria-hidden="true" />
            <div
              className={`mp-pill mp-pill--${statusKind === 'unknown' ? '' : statusKind === 'rate' ? 'rate-limited' : statusKind === 'live' ? 'operational' : statusKind}`}
              title={
                offer.metrics.statusVerified && offer.metrics.lastHttpCode !== null
                  ? `Provider gateway status · HTTP ${offer.metrics.lastHttpCode} verified`
                  : undefined
              }
            >
              {retired
                ? 'Retired'
                : deprecated
                  ? 'Deprecated'
                  : unverified
                    ? 'Unverified'
                    : offer.metrics.probed
                      ? family.status.replace('_', ' ')
                      : 'Not probed'}
            </div>
            <span className="mp-model-card__status-label">provider gateway</span>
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

          {/* The short basis is worth a line when it explains a real comparison. With one provider
              there is nothing to explain — "only one provider offers this model" is self-evident
              from the chip in the header — and 354 cards repeating it cost a line each for no
              information. The full sentence travels as the strip's tooltip either way. */}
          {(hasChoice || family.ranking.undecided) && (
            <div className="mp-reco__basis">{recommendationBasisShort(family)}</div>
          )}
        </div>
      )}

      {/* Outage notice */}
      {family.status === 'down' && (
        <div className="mp-callout mp-callout--err" style={{ padding: 'var(--space-3)' }}>
          <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
          <div>
            <strong>Upstream outage detected</strong>
            <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {offer.statusMessage?.slice(0, 100)}…
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFallbackClick(offer.id);
              }}
              className="mp-btn mp-btn--sm mp-btn--danger"
              style={{ marginTop: 'var(--space-2)' }}
            >
              Get fallback
            </button>
          </div>
        </div>
      )}

      {/* Metrics — for the recommended provider, since that is the one being called.
          The rate_limit row is split into a primary line (RPM) and a sub-line (RPD / TPM).

          A generation is measured per provider, so when the recommended listing has none and a
          sibling listing does, the sibling's figure is shown **with the provider named**. The
          alternative — an empty metric on a card whose model has been measured many times —
          reads as "never measured", which is the wrong fact. */}
      <div className="mp-model-card__metrics">
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">ttft</span>
          <span className="mp-model-card__metric-val">
            <MetricValue
              metric={ttftMetric}
              unit="ms"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
            {measuredVia && (
              <span className="mp-model-card__metric-sub">via {measuredVia}</span>
            )}
          </span>
        </div>
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">decode</span>
          <span className="mp-model-card__metric-val">
            <MetricValue
              metric={throughputMetric}
              unit=" t/s"
              unavailableHint="Requires a real inference call — open this model and press “Measure this model” with an API key configured"
            />
          </span>
        </div>
        <div className="mp-model-card__metric">
          <span className="mp-model-card__metric-lbl">context</span>
          <span className="mp-model-card__metric-val">{contextWindowLabel(family, 'short', ' tokens')}</span>
        </div>
        <div className="mp-model-card__metric mp-model-card__metric--rate">
          <span className="mp-model-card__metric-lbl">rate_limit</span>
          {/* The card stays one line per row, so the citation goes in the tooltip rather than
              beside the figure. The drawer is where it becomes a link. */}
          <span
            className="mp-model-card__metric-val mp-model-card__metric-val--warn"
            title={
              offer.rateLimits.source
                ? `Source: ${offer.rateLimits.source.url} · read ${offer.rateLimits.source.readAt}`
                : undefined
            }
          >
            {typeof offer.rateLimits.rpm === 'number' ? `${offer.rateLimits.rpm} RPM` : 'Not published'}
            {rateLimitDetail(offer) !== 'No other limit published' && typeof offer.rateLimits.rpm === 'number' && (
              <span className="mp-model-card__metric-sub"> · {rateLimitDetail(offer)}</span>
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

      {/* Action footer — Ping, Official and Config all act on the recommended offer, so the
          card cannot probe one provider while showing another's price. */}
      <div className="mp-model-card__footer">
        <button
          type="button"
          onClick={handlePing}
          disabled={retired || isProbing}
          className="mp-btn mp-btn--sm mp-model-card__action"
          aria-label={`Probe ${family.name} on ${servingProviderName(offer)}`}
          title={retired ? 'This model is retired — probing the old endpoint would measure a route the publisher no longer promises' : `Run live client network probe against ${servingProviderName(offer)}`}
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
          title={`Open ${servingProviderName(offer)} official documentation & pricing`}
        >
          <Globe size={12} />
          Official
        </a>

        <button
          type="button"
          onClick={handleCopy}
          disabled={retired}
          className="mp-btn mp-btn--sm mp-model-card__action"
          aria-label={`Copy drop-in configuration for ${family.name} via ${servingProviderName(offer)}`}
          title={retired ? 'This model is retired — copying a config would produce a request that fails' : `Copy drop-in configuration for the recommended provider`}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Config'}
        </button>

        <button
          type="button"
          onClick={openDetails}
          className="mp-btn mp-btn--primary mp-btn--sm mp-model-card__action"
          aria-label={`Inspect ${family.name} and compare its ${providerCount} providers`}
          title="Compare providers"
        >
          Compare
          <ArrowUpRight size={12} />
        </button>
      </div>
    </div>
  );
};
