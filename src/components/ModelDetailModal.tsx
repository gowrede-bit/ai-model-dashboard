import React, { useEffect, useState } from 'react';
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
  CreditCard,
  Network,
  Crown,
  Scale,
  Info
} from 'lucide-react';
import { AlertSubscribeButton } from './AlertSubscribeButton';
import type { AIModel, KeyRateLimit, ModelFamily, ProbeResult } from '../types/model';
import { PROVIDERS } from '../data/providersData';
import { providerPagePath } from '../data/directoryPages';
import { probeModelEndpoint, servingProviderId, servingProviderName, toUpstreamModelId } from '../services/apiProber';
import type { UserApiKeys } from '../services/apiProber';
import { generateDropinConfig } from '../services/fallbackRouter';
import type { ConfigFormat } from '../services/fallbackRouter';
import { LiveSparkline } from './LiveSparkline';
import { MinMaxBarChart } from './MinMaxBarChart';
import { MetricValue } from './MetricValue';
import { BenchmarkQuality } from './BenchmarkQuality';
import { SourceLink } from './SourceLink';
import { PriceHistoryPanel } from './PriceHistoryPanel';
import {
  latencyOf,
  throughputOf,
  ttftOf,
  rateLimitDetail,
  rateLimitLabel,
  contextWindowLabel,
  contextWordsLabel,
  priceLabel,
  priceSummary,
  formatMoney,
  rttSummaryLabel,
  rttValuesOf,
  rttTimesOf,
  formatSpan
} from '../services/metricSelectors';
import { seriesSpanMs } from '../services/sparklineScale';
import { bucketByMinute, bucketMsForSpan } from '../services/bucketByMinute';
import { formatResetAt } from '../services/keyRateLimit';
import { recommendedOffer } from '../services/modelIdentity';
import { track } from '../services/analytics';
import { recommendationBasis, hasProviderChoice } from '../services/offerRanking';
import {
  daysSince,
  isRecommendable,
  isStale,
  lifecycleLabel,
  lifecycleOf
} from '../services/modelLifecycle';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { MeasurementOutcome } from '../services/inferenceProbe';
import type { ServerMeasuredListing } from '../services/inferenceHistory';

/** Which series the primary chart is showing. */
type ChartSeries = 'ttft' | 'throughput' | 'gateway';

interface ModelDetailModalProps {
  /** The model being inspected, with every provider that offers it. */
  family: ModelFamily | null;
  /** The whole catalogue, for resolving fallback targets and gateway-sharing counts. */
  families: ModelFamily[];
  onClose: () => void;
  onSelectFallback: (modelId: string) => void;
  /** Reports a manual probe so it can be merged into model state. */
  onProbeResult: (modelId: string, result: ProbeResult) => void;
  /** Runs a real inference call with the user's key and records the measurement. */
  onMeasureModel: (model: AIModel) => Promise<MeasurementOutcome>;
  isMeasuring: boolean;
  /**
   * Opens the assistant with a question about the model being viewed, prefilled.
   * Optional: the drawer renders (and tests render) without the assistant mounted.
   */
  onAskAboutModel?: () => void;
  /** Whether the local measurement service is doing the probing, so the caption can say which. */
  localServiceAvailable: boolean;
  /**
   * The key set App holds, including keys adopted from the machine vault.
   *
   * The drawer must not read storage itself: a vault key can be adopted into App's state before
   * this browser's copy is written, and the drawer would then warn about a key it already has.
   */
  userKeys: UserApiKeys;
  /**
   * What the server has measured, newest first.
   *
   * A listing with no measurements of its own is not the same as a site that has measured
   * nothing, and the empty chart has to be able to say which. This is the pointer: the listings
   * that *were* measured, and where their readings are published.
   */
  serverMeasured?: ServerMeasuredListing[];
  /**
   * Which series the chart opens on.
   *
   * Optional: the drawer opens on the series the listing actually has readings for, so the
   * panel leads with the data rather than with the probe. A caller can override it — a deep
   * link, or a test that needs one particular tab.
   */
  initialSeries?: ChartSeries;
}

/**
 * "0 of 50 left", or "0 of 5 requests left" when the provider's header names the budget.
 *
 * The scope is shown only when it is known — Groq's suffixed headers state it, OpenRouter's bare
 * one does not — because naming the wrong budget would be worse than naming none.
 */
function rateLimitAmount(reading: KeyRateLimit): string {
  const scope = reading.scope ? ` ${reading.scope}` : '';
  return `${reading.remaining} of ${reading.limit}${scope} left`;
}

/**
 * Right-side detail drawer.
 *
 * Slides in from the right and reserves space in the shell grid, so the catalogue and the drawer
 * are visible together on desktop; on mobile it goes full-screen.
 *
 * Its centre of gravity is the **providers table**. The catalogue is now organised by model, which
 * means the choice the reader is making — which gateway to send the request to — is no longer
 * visible in the grid. This is where it lives: every provider offering the model, its published
 * price, its measured round trip, its limits and its status side by side, with one of them
 * marked as the recommendation.
 */
export const ModelDetailModal: React.FC<ModelDetailModalProps> = ({
  family,
  families,
  onClose,
  onSelectFallback,
  onProbeResult,
  onMeasureModel,
  isMeasuring,
  localServiceAvailable,
  userKeys,
  onAskAboutModel,
  serverMeasured = [],
  initialSeries = null
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState<ConfigFormat>('openai');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [isProbing, setIsProbing] = useState<boolean>(false);
  /**
   * The last probe result, tagged with the offer it came from.
   *
   * Tagged rather than cleared because the reader can switch providers while a result is on
   * screen: an untagged result would sit under the new provider's heading and read as that
   * provider's reading, which is exactly the misattribution this app exists to prevent.
   */
  const [probeResult, setProbeResult] = useState<{ offerId: string; result: ProbeResult } | null>(null);
  const [measureMessage, setMeasureMessage] = useState<string | null>(null);
  /**
   * The key's remaining quota when a refused call carried the headers anyway.
   *
   * A 429 is exactly when the reset time is worth knowing — the request was rejected for lack of
   * quota, and the response still says when the window rolls over. Kept separate from
   * `measureMessage` because it is a reading, not a diagnostic string.
   */
  const [measureRateLimit, setMeasureRateLimit] = useState<KeyRateLimit | null>(null);

  /**
   * Which provider's offer the drawer is currently showing.
   *
   * `null` means "follow the recommendation". Storing the choice rather than deriving it lets the
   * reader compare a specific provider without losing the recommendation, which stays marked in
   * the table and in the note below it.
   */
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);

  /**
   * Which series the chart is showing.
   *
   * The reader's choice is kept as an **override**, and the default is derived from the listing
   * on screen: the panel leads with the series that listing actually has readings for, so it
   * opens on the generation latency when there is one and on the gateway probe when there is
   * not. Deriving it rather than storing it also means that switching to another listing moves
   * the panel to that listing's data instead of leaving it on an empty series.
   */
  const [seriesOverride, setSeriesOverride] = useState<ChartSeries | null>(initialSeries);

  // Keeps Tab inside the drawer while it is open, and restores focus to the triggering
  // row on close. Must run before the early return so hook order stays stable.
  const dialogRef = useFocusTrap<HTMLDivElement>(family !== null);

  // The clock is read once per mount, through a lazy `useState` initialiser.
  //
  // `new Date()` during render is an impure read: it makes the component's output depend on
  // *when* React happened to render it, so two renders a second apart disagree and React has
  // no way to know why. The value is a countdown, so a reading that is a few seconds stale is
  // the same reading. Declared before the early return, for the same reason as the trap above.
  const [mountedAt] = useState(() => new Date());

  // One view per family, recorded when the drawer opens. The key is the unit the reader opened;
  // the offer count says whether it was a family or a single listing. Derived to primitives so
  // the effect depends on what it uses: the family object is rebuilt when telemetry publishes,
  // and keying on the object would record a new view on every probe.
  const viewedFamilyKey = family?.key;
  const viewedOfferCount = family?.offers.length ?? 0;
  useEffect(() => {
    if (!viewedFamilyKey) return;
    track('model_view', { family: viewedFamilyKey, offers: viewedOfferCount });
  }, [viewedFamilyKey, viewedOfferCount]);

  if (!family) return null;

  const offer = family.offers.find((candidate) => candidate.id === selectedOfferId) ?? recommendedOffer(family);
  const recommended = family.ranking.recommended;
  const isViewingRecommendation = recommended === null || recommended.id === offer.id;
  const familyLifecycleValue = family.lifecycle;
  const offerLifecycle = lifecycleOf(offer);
  const retiredOffer = offerLifecycle === 'retired';
  const hasCurrentProvider = family.offers.some(isRecommendable);
  const successor = offer.successorLabel ?? offer.successorId ?? null;

  const provider = PROVIDERS.find((p) => p.id === servingProviderId(offer));
  const providerCount = family.offers.length;
  /** Whether the ranking reflects a real choice — see `hasProviderChoice`. */
  const hasChoice = hasProviderChoice(family);

  /**
   * How many catalogue listings share this provider's probed gateway series.
   *
   * Keyed on the **serving gateway**, which is what `applyProviderProbes` writes under. A registry
   * listing's `providerId` names the publisher, so keying on it would count an OpenRouter listing
   * as sharing Anthropic's direct endpoint. The telemetry sweep probes one endpoint per gateway,
   * so these listings' charts are identical by construction, not by accident and not because the
   * data is invented. Saying the number out loud is the difference between a shared measurement
   * and what looks like a bug.
   */
  const offerGateway = servingProviderId(offer);
  const siblingsOnGateway = families
    .flatMap((entry) => entry.offers)
    .filter((candidate) => servingProviderId(candidate) === offerGateway).length;

  /**
   * The gateway series described by its distribution, not by its newest point.
   *
   * Below `MIN_RTT_SAMPLES_FOR_SUMMARY` there is no summary to give, and saying so is better than
   * showing nothing — a blank where a figure was expected reads as a defect, while "1 reading"
   * explains why there is no median yet.
   */
  const rttSummary = rttSummaryLabel(offer);
  const rttSampleCount = offer.metrics.rttHistory.length;
  const rttNote =
    rttSummary ??
    (rttSampleCount > 0
      ? `${rttSampleCount} reading${rttSampleCount === 1 ? '' : 's'} · too few to summarise`
      : null);

  /**
   * Which provider's key a measurement will actually use.
   *
   * The badge above the title names the provider, which is not always who serves the model. A
   * listing taken from OpenRouter's registry is callable only at OpenRouter's endpoint, so it
   * needs an OpenRouter key even when it is badged "OpenAI".
   */
  const servingId = servingProviderId(offer);
  const servedViaGateway = servingId !== offer.providerId;
  const servingProviderLabel = servingProviderName(offer);
  const hasServingKey = (userKeys[servingId] ?? '').trim() !== '';

  const samples = offer.metrics.inferenceSamples ?? [];
  const latestSample = samples.length > 0 ? samples[samples.length - 1] : null;

  /**
   * A sibling listing that *has* been measured, when the one on screen has not.
   *
   * The drawer opens on the recommended listing, and the recommendation is made on price and
   * gateway round trip — not on whether anybody has measured a generation. So the listing with
   * the readings is often one click away, and nothing said so: the chart was empty, the reason
   * was not on screen, and a reader concluded that nothing had ever been measured.
   *
   * The measurement belongs to the listing that produced it — a Groq round trip is not an
   * OpenRouter round trip — so it is never copied across. It is pointed at.
   */
  const measuredSibling = family.offers.find(
    (candidate) =>
      candidate.id !== offer.id && (candidate.metrics.inferenceSamples ?? []).length > 0
  );
  const siblingSampleCount = (measuredSibling?.metrics.inferenceSamples ?? []).length;
  const siblingLatest = measuredSibling
    ? (measuredSibling.metrics.inferenceSamples ?? []).slice(-1)[0]
    : null;

  /**
   * The samples that actually observed a decode window, with their times.
   *
   * Derived once so the chart's values, its timestamps and its buckets are three views of one
   * list. Built separately they could disagree about which readings exist, and the bars would
   * then be plotted against times that belonged to different samples.
   */
  const throughputSamples = samples.filter(
    (sample): sample is typeof sample & { tokensPerSec: number } => sample.tokensPerSec !== null
  );

  /**
   * `InferenceSample.at` is an ISO string; the chart's axis wants epoch ms. A timestamp that
   * cannot be parsed becomes `NaN` and is dropped by the plotter rather than drawn at x=NaN.
   */
  const atEpochMs = (at: string): number => new Date(at).getTime();

  /**
   * The inference samples' times, oldest-first as recorded, and the bucket size each series
   * needs.
   *
   * The span decides the bucket size, so a session measured five times inside forty seconds draws
   * five bars rather than one — one bar cannot show a range, which is the only reason this chart
   * exists. Derived here so the values, the times and the bars are three views of one list.
   */
  const sampleTimes = samples.map((s) => atEpochMs(s.at));
  const sampleBucketMs = bucketMsForSpan(seriesSpanMs(sampleTimes));
  const throughputTimes = throughputSamples.map((s) => atEpochMs(s.at));
  const throughputBucketMs = bucketMsForSpan(seriesSpanMs(throughputTimes));

  // The calling key's remaining quota, when the provider published it on the last call.
  //
  // Absent for most providers, and nothing is rendered in that case: the catalogue's own "Not
  // published" already answers the general question, and a second empty row would add noise
  // without adding a fact. Crucially this is never defaulted to a full bar — a provider that
  // sends no headers has told us nothing, and "nothing" must not look like "unlimited".
  const rateLimit = latestSample?.rateLimit ?? null;
  const rateLimitReset = rateLimit ? formatResetAt(rateLimit.resetAt, mountedAt) : null;
  const measureReset = measureRateLimit ? formatResetAt(measureRateLimit.resetAt, mountedAt) : null;

  /**
   * Whether a card is needed, and whether the model is genuinely free.
   *
   * "No (100% Free)" used to be shown for every model without a card requirement — including paid
   * ones such as Claude 3.5 Sonnet. An account with no balance then failed with "your credit
   * balance is too low", which the label had actively contradicted.
   */
  const cardLabel = offer.requiresCreditCard
    ? 'Yes (Card needed)'
    : offer.pricing.freeTier
      ? 'No (100% Free)'
      : 'No card — trial credit only';
  const cardLabelColor =
    offer.requiresCreditCard || !offer.pricing.freeTier ? 'var(--status-rate-limited)' : 'var(--status-operational)';

  /**
   * Chart configuration per series. Each carries its own axis step, because a 250ms step suits
   * latency and would flatten a throughput series measured in tens of tokens per second.
   *
   * TTFT and throughput are rendered as a min-max range bar chart (Apple Health-style) because
   * the sparkline flattened the range that an actual user cares about. The bucket size is chosen
   * from each series' own span — see `bucketMsForSpan` — so a session measured a few times inside
   * a minute still draws a bar per measurement rather than one bar for all of them. The gateway
   * series stays a sparkline: it *does* carry per-reading timestamps, but every reading is
   * already on the chart, so bucketing it would throw readings away to redraw the same shape.
   *
   * All three series now plot against elapsed time — `times` for the sparkline, the bucket's own
   * `t` for the bars — so a gap between measurements draws as a gap.
   */
  const seriesConfig = {
    ttft: {
      label: 'Time to first token',
      unit: 'ms',
      emptyLabel: 'no measurements yet',
      data: samples.map((s) => Math.round(s.ttftMs)),
      times: sampleTimes,
      bucketMs: sampleBucketMs,
      buckets: bucketByMinute(
        samples.map((s) => ({ at: s.at, value: s.ttftMs })),
        sampleBucketMs
      ),
      domainStep: 250,
      domainMin: 500,
      readout: latestSample
        ? `latest ${Math.round(latestSample.ttftMs)}ms`
        : measuredSibling
          ? 'no calls on this listing'
          : 'no real calls yet',
      caption:
        `Time from request to the first streamed content token, measured against ${family.shortName} ` +
        `itself by a real request. A gateway probe cannot observe this, so it comes only from real calls — ` +
        `the server's scheduled measurements of free-allowance models, and your own when you press Measure.` +
        (localServiceAvailable
          ? ' The local measurement service is running, so your call is made from it — which is why a provider that blocks browser requests can still be measured.'
          : ' No local measurement service is running, so your call is made from this browser and some providers will refuse it.')
    },
    throughput: {
      label: 'Decode speed',
      unit: ' t/s',
      // A sample exists but its decode window was too narrow to time (a buffered stream). That is
      // not "no measurements" — the TTFT tab has a reading from the same call — so it says which
      // of the two it is.
      emptyLabel: samples.length > 0 ? 'stream arrived buffered — too short to time' : 'no measurements yet',
      data: throughputSamples.map((s) => Math.round(s.tokensPerSec)),
      times: throughputTimes,
      bucketMs: throughputBucketMs,
      buckets: bucketByMinute(
        throughputSamples.map((s) => ({ at: s.at, value: s.tokensPerSec })),
        throughputBucketMs
      ),
      domainStep: 25,
      domainMin: 50,
      readout: latestSample
        ? latestSample.tokensPerSec !== null
          ? `latest ${Math.round(latestSample.tokensPerSec)} t/s over ${latestSample.decodeWindowMs ?? 0}ms`
          : 'too short to time'
        : measuredSibling
          ? 'no calls on this listing'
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
      data: rttValuesOf(offer),
      times: rttTimesOf(offer),
      // No bars for gateway: every reading is already plotted on the line, so bucketing it would
      // discard readings to redraw the same shape. Hence no bucket size either.
      bucketMs: null,
      buckets: [] as Array<{ t: number; min: number; max: number }>,
      domainStep: 250,
      domainMin: 500,
      readout:
        offer.metrics.latencyMs !== null
          ? `latest ${offer.metrics.latencyMs}ms`
          : 'no completed round trip',
      caption:
        `The round trip to ${provider?.name ?? servingProviderLabel}'s gateway — not to ` +
        `${family.shortName} itself. The series mixes the rounds the server recorded on its own ` +
        `schedule with the live readings from ${
          localServiceAvailable ? 'the local measurement service on this machine' : 'this browser'
        }. ${
          siblingsOnGateway > 1
            ? `All ${siblingsOnGateway} catalogue listings probed under this provider share this one series, so their gateway charts are identical by construction — a real observation, but of the gateway.`
            : 'A real observation, but of the gateway.'
        }` +
        (offer.metrics.probed && offer.metrics.latencyMs === null && offer.metrics.lastProbeError
          ? ` Last probe produced no reading: ${offer.metrics.lastProbeError}`
          : '')
    }
  } as const;

  /**
   * Which series the chart is showing: the reader's choice, or the default for this listing.
   *
   * The default is the generation latency when the listing has a reading and the gateway probe
   * when it does not — the panel leads with the data that exists rather than with an empty
   * series.
   */
  const defaultSeries: ChartSeries = samples.length > 0 ? 'ttft' : 'gateway';
  const chartSeries = seriesOverride ?? defaultSeries;

  const activeSeries = seriesConfig[chartSeries];

  /**
   * Why this listing has no generation measurements, when it has none.
   *
   * "no measurements yet" on its own says nothing a reader can act on, and it reads two ways:
   * this listing was not measured, or nothing anywhere was measured. Both are true at once on a
   * listing the server's zero-cost schedule never calls, and the reader is left with the wrong
   * one. So the empty state says which listings *were* measured, how many readings each holds,
   * and where every reading is published.
   *
   * Two reasons are distinguished, because they are different facts:
   *
   *   - the listing is **metered**, so the server's schedule does not call it at all — measuring
   *     it would spend money, and the site does not spend money on measurements; and
   *   - the listing is on a **free allowance**, so the schedule does call it, and this listing
   *     simply has no reading yet.
   *
   * Another listing's numbers are never drawn on this listing's chart. This is a pointer, not a
   * substitute.
   */
  const hasNoGenerationSamples = samples.length === 0;
  const measuredElsewhere = serverMeasured.filter((listing) => listing.id !== offer.id);
  const serverReadingTotal = serverMeasured.reduce((total, listing) => total + listing.readings, 0);
  const meteredListing = offer.pricing?.freeTier !== true;
  const emptyReason = hasNoGenerationSamples
    ? meteredListing
      ? 'This listing is metered rather than on a free allowance, so the server’s zero-cost schedule does not call it — measuring it would spend money, and this site does not spend money on measurements.'
      : 'This listing is on a free allowance, so the server’s schedule does call it — it has no reading yet.'
    : '';

  /**
   * The listings the server has measured, newest first, named with their own figures.
   *
   * The ids are the ones the public endpoint and the status page use, so a reader can look the
   * same listing up and see the same number. Three is the cap: enough to show that the series
   * is real, short enough to read.
   */
  const measuredListingsLine = measuredElsewhere
    .slice(0, 3)
    .map((listing) => {
      const parts = [`${listing.readings} reading${listing.readings === 1 ? '' : 's'}`];
      if (listing.latestTtftMs !== null) parts.push(`ttft ${Math.round(listing.latestTtftMs)}ms`);
      if (listing.latestTokensPerSec !== null) {
        parts.push(`${Math.round(listing.latestTokensPerSec)} tokens/s`);
      }
      return `${listing.id} (${parts.join(', ')})`;
    })
    .join('; ');

  /**
   * Elapsed time the active series covers, or null when it covers none.
   *
   * Stated under the chart because the axis is proportional to time but carries no tick labels:
   * a 420px-wide plot makes uneven spacing visible without making the interval readable. Read
   * from the same `times` the plotter uses, so the caption cannot describe a different span from
   * the one drawn.
   */
  const activeSpanMs = seriesSpanMs(activeSeries.times);

  const handleMeasure = async () => {
    if (retiredOffer) return;
    const outcome = await onMeasureModel(offer);
    if (outcome.kind === 'measured') {
      setMeasureMessage(null);
      setMeasureRateLimit(null);
      return;
    }
    setMeasureMessage(outcome.reason);
    // A failed call produces no *sample* — that rule is untouched — but a refusal still carries
    // the rate-limit headers, and this is the moment they matter most.
    setMeasureRateLimit(outcome.kind === 'failed' ? outcome.rateLimit ?? null : null);
  };

  const codeSnippet = generateDropinConfig(offer, activeCodeTab);

  const handleCopy = () => {
    if (retiredOffer) return;
    navigator.clipboard.writeText(codeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePing = async () => {
    if (retiredOffer) return;
    setIsProbing(true);
    try {
      const result = await probeModelEndpoint(offer);
      setProbeResult({ offerId: offer.id, result });
      onProbeResult(offer.id, result);
    } catch {
      // probeModelEndpoint resolves with a failure result rather than throwing.
    } finally {
      setIsProbing(false);
    }
  };

  /** Switch which provider the drawer's detail sections describe. */
  const selectOffer = (offerId: string) => {
    setSelectedOfferId(offerId);
    // Diagnostics belong to the offer that produced them; carrying them across would misattribute
    // one provider's numbers to another.
    setMeasureMessage(null);
    setMeasureRateLimit(null);
    setProbeResult(null);
  };

  const visibleProbeResult = probeResult?.offerId === offer.id ? probeResult.result : null;

  /**
   * Fallbacks that are still callable.
   *
   * The curated lists used to point at retired or enterprise-only models, which made the most
   * prominent "move here" suggestion on a dead model another dead model. Lifecycle filtering is
   * the last line of defence; `validateSeedData` also refuses to let such a reference into the
   * catalogue in the first place.
   */
  const recommendedFallbacks = offer.recommendedFallbacks
    .map((fallbackId) =>
      families.flatMap((entry) => entry.offers).find((candidate) => candidate.id === fallbackId)
    )
    .filter((candidate): candidate is AIModel => candidate !== undefined && isRecommendable(candidate));

  return (
    <aside
      className="mp-drawer"
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="model-detail-title"
    >
      {/* Drawer hero header — provider-colour stripe, gradient title, subtitle row. The accent
          follows the offer being viewed, so switching provider is visible at a glance. */}
      <div className="mp-hero" style={{ ['--hero-accent' as string]: offer.providerBadgeColor }}>
        <div className="mp-hero__body">
          <div className="mp-hero__pills">
            <span className="mp-pill mp-provider-count" title={`${providerCount} providers offer this model`}>
              <Network size={11} />
              {providerCount} {providerCount === 1 ? 'provider' : 'providers'}
            </span>
            <span className={`mp-pill ${
              familyLifecycleValue === 'retired' || familyLifecycleValue === 'deprecated'
                ? 'mp-pill--deprecated'
                : familyLifecycleValue === 'unverified'
                  ? 'mp-pill--unverified'
                  : family.status === 'deprecated'
                    ? 'mp-pill--deprecated'
                    : family.status === 'rate_limited'
                      ? 'mp-pill--rate-limited'
                      : family.status === 'down'
                        ? 'mp-pill--down'
                        : family.status === 'degraded'
                          ? 'mp-pill--degraded'
                          : 'mp-pill--operational'
            }`}>
              <span className={`mp-status-dot ${
                familyLifecycleValue === 'retired' || familyLifecycleValue === 'deprecated' || family.status === 'deprecated'
                  ? 'mp-status-dot--deprecated'
                  : familyLifecycleValue === 'unverified'
                    ? 'mp-status-dot--unknown'
                    : family.status === 'rate_limited'
                      ? 'mp-status-dot--rate'
                      : family.status === 'down'
                        ? 'mp-status-dot--down'
                        : family.status === 'degraded'
                          ? 'mp-status-dot--degraded'
                          : 'mp-status-dot--live'
              }`} aria-hidden="true" />
              {familyLifecycleValue === 'active'
                ? family.status.replace('_', ' ')
                : lifecycleLabel(familyLifecycleValue)}
            </span>
            <span className="mp-pill mp-pill--free-100">
              <Sparkles size={11} />
              {offer.freeTierType}
            </span>
            <AlertSubscribeButton modelId={offer.id} />
          </div>
          <h2 id="model-detail-title" className="mp-hero__title">
            {family.name}
          </h2>
          <div className="mp-hero__subtitle">
            <Hash size={11} />
            <span>{family.shortName}</span>
            {family.parameterSize && (
              <>
                <span className="mp-hero__subtitle-sep">/</span>
                <span className="mp-hero__subtitle-accent">{family.parameterSize}</span>
              </>
            )}
            {offer.apiFormat && (
              <>
                <span className="mp-hero__subtitle-sep">/</span>
                <span>api: {offer.apiFormat}</span>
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

        {/* Ask the assistant about *this* model.
            The assistant already knows which model is open — the site context carries the previewed
            model on every question — so this button is a prefill and an entry point, not a context
            hand-off. It sits beside Close because both act on the whole drawer. */}
        {onAskAboutModel && (
          <button
            type="button"
            onClick={onAskAboutModel}
            className="mp-btn mp-btn--ghost mp-btn--icon mp-hero__close mp-hero__ask"
            aria-label="Ask the assistant about this model"
            title="Ask the assistant about this model — it can see what you're viewing"
          >
            <Sparkles size={16} />
          </button>
        )}
      </div>

      {/* Drawer body */}
      <div className="mp-drawer__body">
        {/* Lifecycle banner — separate from the outage banner on purpose. A retirement is a
            catalogue fact, not a fault, and the reader should never see it described as one. */}
        {(offerLifecycle === 'retired' || offerLifecycle === 'deprecated' || offerLifecycle === 'unverified') && (
          <div className={`mp-callout ${offerLifecycle === 'retired' ? 'mp-callout--err' : 'mp-callout--warn'}`}>
            <span className="mp-callout__icon"><ShieldAlert size={16} /></span>
            <div>
              <strong>
                {offerLifecycle === 'retired'
                  ? 'Retired by the publisher'
                  : offerLifecycle === 'deprecated'
                    ? 'Deprecated by the publisher'
                    : 'Unverified catalogue entry'}
              </strong>
              <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)' }}>
                {offer.statusMessage ?? offer.lifecycleNote}
              </div>
              {successor && (
                <div style={{ marginTop: 6, fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                  Replacement: <strong>{successor}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Freshness is a provenance fact, like a price source. Showing the date is the only way
            a reader can tell a figure read last week from one copied two years ago. */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 'var(--space-3)',
            fontSize: 'var(--fs-xs)',
            color: isStale(offer) ? 'var(--status-degraded)' : 'var(--text-tertiary)'
          }}
        >
          <Info size={12} aria-hidden="true" />
          <span>
            {offer.lastVerified
              ? `Catalogue facts last checked ${offer.lastVerified}` +
                (isStale(offer) ? ` — ${daysSince(offer.lastVerified)} days ago` : '')
              : 'This entry has not been checked against a current source.'}
          </span>
        </div>

        {/* Outage banner */}
        {family.status === 'down' && (
          <div className="mp-callout mp-callout--err">
            <span className="mp-callout__icon"><ShieldAlert size={16} /></span>
            <div>
              <strong>Critical upstream outage</strong>
              <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)' }}>
                {offer.statusMessage}
              </div>
              <div style={{ marginTop: 6, fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>
                Switch to an active fallback below.
              </div>
            </div>
          </div>
        )}

        {/* ── Providers ──────────────────────────────────────────────────────────────
            The reason this drawer exists. Every provider offering the model, its published
            price, its measured gateway round trip, its limits and its status in one table,
            with the recommendation marked. */}

        {/* Published benchmark scores: a figure with a citation, or an explicit absence.
            Model-level rather than offer-level, so it reads from the reference offer the same
            way the family's other specification fields do. */}
        <BenchmarkQuality model={family.referenceOffer} />

        <section className="mp-section">
          <div className="mp-section__heading">
            <Network size={12} aria-hidden="true" />
            <span>
              Providers offering this model
            </span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
              {providerCount}
            </span>
          </div>

          {/* The recommendation, restated above the table so it is not just a badge on a row. */}
          <div className={`mp-reco mp-reco--drawer ${hasChoice ? '' : 'mp-reco--plain'}`}>
            <div className="mp-reco__head">
              <span className="mp-reco__crown">
                {family.ranking.undecided ? <Info size={11} /> : hasChoice ? <Crown size={11} /> : <Network size={11} />}
              </span>
              <span className="mp-reco__label">
                {!hasCurrentProvider
                  ? 'No current provider'
                  : family.ranking.undecided
                    ? 'No provider could be ranked'
                    : hasChoice
                      ? 'Recommended provider'
                      : 'Sole provider'}
              </span>
            </div>
            <div className="mp-reco__body">
              <span className="mp-reco__provider">{servingProviderName(recommendedOffer(family))}</span>
              {hasCurrentProvider && !family.ranking.undecided && (
                <span className="mp-reco__price">
                  {priceLabel(recommendedOffer(family))}
                  <SourceLink source={recommendedOffer(family).pricing.source} label="price" />
                </span>
              )}
            </div>
            <div className="mp-reco__basis">{recommendationBasis(family)}</div>
          </div>

          <div className="mp-offers">
            <table className="mp-offers__table">
              <thead>
                <tr>
                  <th scope="col">Provider</th>
                  <th scope="col" className="mp-offers__num">Price per 1M</th>
                  <th scope="col" className="mp-offers__num">Gateway RTT</th>
                  <th scope="col"><span className="sr-only">Show this provider</span></th>
                </tr>
              </thead>
              <tbody>
                {family.ranking.scores.map((score) => {
                  const candidate = score.model;
                  const isActive = candidate.id === offer.id;
                  const candidateLifecycle = lifecycleOf(candidate);
                  const statusKind =
                    candidateLifecycle === 'unverified' ? 'unverified'
                    : candidate.status === 'operational' ? 'operational'
                    : candidate.status === 'rate_limited' ? 'rate-limited'
                    : candidate.status === 'degraded' ? 'degraded'
                    : candidate.status === 'deprecated' ? 'deprecated'
                    : 'down';

                  return (
                    <tr
                      key={candidate.id}
                      className={`mp-offers__row ${isActive ? 'mp-offers__row--active' : ''} ${score.isRecommended ? 'mp-offers__row--best' : ''}`}
                    >
                      <td>
                        <div className="mp-offers__provider">
                          <span
                            className="mp-offers__swatch"
                            style={{ background: candidate.providerBadgeColor }}
                            aria-hidden="true"
                          />
                          <span className="mp-offers__provider-name">
                            {servingProviderName(candidate)}
                          </span>
                          {score.isRecommended && hasChoice && (
                            <span className="mp-pill mp-pill--best" title="Ranked best on the evidence below">
                              <Crown size={9} /> Best
                            </span>
                          )}
                          {score.isCheapest && (
                            <span className="mp-pill mp-pill--cheap" title={`Lowest combined published price of the ${family.ranking.pricedCount} providers that publish one`}>
                              Cheapest
                            </span>
                          )}
                          {score.isFastest && (
                            <span className="mp-pill mp-pill--fast" title={`Lowest measured gateway round trip of the ${family.ranking.measuredCount} measured gateways`}>
                              Fastest
                            </span>
                          )}
                        </div>

                        {/* The model id this app would actually send to this provider.
                            Deliberately `toUpstreamModelId` rather than `upstreamModelId ?? id`:
                            only *some* catalogue entries carry the provider's own id, and for the
                            rest the fallback would be our internal label — which is not a string
                            any provider recognises. Claiming otherwise would be the same class of
                            overclaim this app exists to avoid. */}
                        <div
                          className="mp-offers__upstream"
                          title="The model id this app would send to this provider. Entries whose provider publishes a model list are matched against it at call time."
                        >
                          {toUpstreamModelId(candidate)}
                        </div>

                        {/* What has actually been measured on this listing.
                            A generation is measured per provider, so this is the only place the
                            figure can honestly appear: the numbers belong to the listing that
                            produced them. */}
                        {(() => {
                          const candidateSamples = candidate.metrics.inferenceSamples ?? [];
                          if (candidateSamples.length === 0) return null;
                          const newest = candidateSamples[candidateSamples.length - 1];
                          return (
                            <div
                              className="mp-offers__sub"
                              title={`${candidateSamples.length} real call${candidateSamples.length === 1 ? '' : 's'} measured on this listing`}
                            >
                              measured: {Math.round(newest.ttftMs)}ms to first token
                              {newest.tokensPerSec !== null
                                ? `, ${Math.round(newest.tokensPerSec)} tokens/s`
                                : ''}{' '}
                              ({candidateSamples.length} reading
                              {candidateSamples.length === 1 ? '' : 's'})
                            </div>
                          );
                        })()}

                        {/* Free tier, limits and status live under the provider rather than in
                            columns of their own: the drawer is ~390px wide, and seven columns of
                            this data pushed limits and status off the right edge, so the two
                            figures the reader most needs — price and round trip — came at the cost
                            of having to scroll for everything else. */}
                        <div className="mp-offers__meta">
                          <span className="mp-pill mp-pill--sm">{candidate.freeTierType}</span>
                          <span className="mp-offers__limits" title={rateLimitLabel(candidate)}>
                            {rateLimitLabel(candidate)}
                          </span>
                          <SourceLink source={candidate.rateLimits.source} label="limits" />
                          <span className={`mp-pill mp-pill--sm mp-pill--${statusKind}`}>
                            <span className={`mp-status-dot mp-status-dot--${
                              candidateLifecycle === 'retired' || candidateLifecycle === 'deprecated'
                                ? 'deprecated'
                                : candidateLifecycle === 'unverified'
                                  ? 'unknown'
                                  : candidate.status === 'rate_limited'
                                    ? 'rate'
                                    : candidate.status === 'operational'
                                      ? 'live'
                                      : candidate.status === 'degraded'
                                        ? 'degraded'
                                        : 'down'
                            }`} aria-hidden="true" />
                            {candidateLifecycle === 'active'
                              ? candidate.status.replace('_', ' ')
                              : lifecycleLabel(candidateLifecycle)}
                          </span>
                        </div>

                        {servingProviderId(candidate) !== candidate.providerId && (
                          <div className="mp-offers__note">
                            Listed by {candidate.providerName}, served by {servingProviderName(candidate)}
                          </div>
                        )}
                      </td>

                      <td className="mp-offers__num">
                        <span className="mp-offers__price">
                          {typeof candidate.pricing.inputPerMillion === 'number' && typeof candidate.pricing.outputPerMillion === 'number'
                            ? `${formatMoney(candidate.pricing.inputPerMillion)} / ${formatMoney(candidate.pricing.outputPerMillion)}`
                            : priceLabel(candidate)}
                        </span>
                        {score.pricePerMillion !== null && (
                          <div className="mp-offers__sub">{priceSummary(score.pricePerMillion)}</div>
                        )}
                        <SourceLink source={candidate.pricing.source} label="price" />
                      </td>

                      <td className="mp-offers__num">
                        <MetricValue metric={latencyOf(candidate)} unit="ms" />
                        {candidate.metrics.probed && (
                          <div className="mp-offers__sub">
                            {candidate.metrics.statusVerified && candidate.metrics.lastHttpCode !== null
                              ? `HTTP ${candidate.metrics.lastHttpCode}`
                              : 'reachability only'}
                          </div>
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`mp-btn mp-btn--sm ${isActive ? 'mp-btn--ghost' : 'mp-btn--primary'}`}
                          onClick={() => selectOffer(candidate.id)}
                          aria-pressed={isActive}
                          title={
                            isActive
                              ? 'This provider is shown below'
                              : `Show ${servingProviderName(candidate)}'s price, latency and configuration below`
                          }
                        >
                          {isActive ? 'Viewing' : 'Use'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Dated price history from the local ledger. The offers table above is today's
              price per provider; this is what a reading on each earlier day actually held,
              with the days that hold no reading counted rather than bridged. */}
          <PriceHistoryPanel modelId={offer.id} />

          {/* How the grouping was arrived at. Two listings are asserted to be the same model on
              the strength of their ids, which is an inference, and the reader is told so. */}
          <p className="mp-offers__disclosure">
            <Scale size={11} aria-hidden="true" />
            {providerCount > 1 ? (
              family.groupedByInference ? (
                <>
                  These {providerCount} listings were grouped as one model by matching their ids
                  ({family.key}), which is inferred rather than stated by any provider. The id this
                  app would send to each provider is shown above, so the grouping can be checked.
                </>
              ) : (
                <>
                  These {providerCount} listings are declared to be the same model, not inferred
                  from their names.
                </>
              )
            ) : (
              <>Only one provider in the catalogue lists this model, so there is nothing to compare yet.</>
            )}
          </p>

          <p className="mp-offers__disclosure">
            <Info size={11} aria-hidden="true" />
            Gateway RTT is measured to each provider&rsquo;s endpoint, not to the model, and every
            listing on a provider shares one series{siblingsOnGateway > 1 ? ` (${siblingsOnGateway} here)` : ''}.
            It says how fast the gateway answers, not how fast the model generates.
          </p>
        </section>

        {/* Description & Best For */}
        <section className="mp-section">
          <p className="mp-section__body">{family.description}</p>
          {family.bestFor.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Best for
              </span>
              {family.bestFor.map((item, idx) => (
                <span key={idx} className="mp-pill mp-pill--sm">{item}</span>
              ))}
            </div>
          )}
        </section>

        {/* Key specifications for the offer being viewed. */}
        <section className="mp-section">
          <div className="mp-section__heading">
            <span>Specifications</span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)' }}>
              {servingProviderLabel}
            </span>
          </div>
          <div className="mp-stat-grid">
            <div className="mp-stat-tile mp-stat-tile--context">
              <div className="mp-stat-tile__head">
                <Layers size={11} />
                <span>context window</span>
              </div>
              <div className="mp-stat-tile__value">
                {contextWindowLabel(family, 'exact')}
              </div>
              <div className="mp-stat-tile__sub">
                {contextWordsLabel(family) ?? 'Capacity not published by the provider'}
              </div>
            </div>

            <div className="mp-stat-tile mp-stat-tile--rate">
              <div className="mp-stat-tile__head">
                <Gauge size={11} />
                <span>rate limit</span>
              </div>
              <div className="mp-stat-tile__value">
                {offer.rateLimits.rpm ? `${offer.rateLimits.rpm} RPM` : <span className="mp-stat-tile__value--muted">Not published</span>}
              </div>
              <div className="mp-stat-tile__sub">{rateLimitDetail(offer)}</div>
              <SourceLink source={offer.rateLimits.source} label="source" />
            </div>

            <div className="mp-stat-tile mp-stat-tile--perf">
              <div className="mp-stat-tile__head">
                <Timer size={11} />
                <span>throughput / ttft</span>
              </div>
              <div className="mp-stat-tile__value mp-stat-tile__value--sm">
                <MetricValue metric={throughputOf(offer)} unit=" t/s" />
              </div>
              <div className="mp-stat-tile__sub">
                ttft <MetricValue metric={ttftOf(offer)} unit=" ms" />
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
                {offer.pricing.creditsOnSignup || offer.pricing.freeTierDescription}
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
                onClick={() => setSeriesOverride(s)}
              >
                {s === 'ttft' ? 'TTFT' : s === 'throughput' ? 'Tokens/s' : 'Gateway RTT'}
              </button>
            ))}
          </div>

          {/* The heading names the provider, because the measurement belongs to the gateway. */}
          {servedViaGateway && (
            <div className={`mp-callout ${hasServingKey ? '' : 'mp-callout--warn'}`}>
              <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
              <div>
                <strong>Served by {servingProviderLabel}</strong>, not {offer.providerName}. A listing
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
                {chartSeries === 'gateway' && offer.metrics.statusVerified && offer.metrics.lastHttpCode !== null
                  ? `HTTP ${offer.metrics.lastHttpCode} verified`
                  : chartSeries === 'gateway' && offer.metrics.probed && offer.metrics.latencyMs !== null
                    ? 'reachability only'
                    : ''}
              </span>
            </div>
            <div className="mp-perf__chart">
              {/* TTFT and throughput are rendered as Apple Health-style
                  min/max range bars, one bar per bucket; gateway stays a line
                  because every one of its readings is already a point on the
                  chart, so bucketing it would only discard readings. */}
              {chartSeries === 'gateway' ? (
                <LiveSparkline
                  data={activeSeries.data}
                  times={activeSeries.times}
                  status={offer.status}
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
                  status={offer.status}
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
            {activeSpanMs !== null && (
              <div
                className="mp-perf__axis"
                title="The horizontal axis is proportional to elapsed time, so a gap between readings is drawn as a gap. It carries no tick labels, so the interval is stated here."
              >
                x axis: elapsed time · {formatSpan(activeSpanMs)} from first reading to last
                {activeSeries.bucketMs !== null && ` · bars are ${formatSpan(activeSeries.bucketMs)}`}
              </div>
            )}
            {chartSeries === 'gateway' && rttNote && (
              <div
                className="mp-perf__summary"
                title="Computed from every gateway round trip on record — the server's recorded rounds and this session's live readings — not from the newest one alone. A single reading is a draw from a distribution, not a value."
              >
                {rttNote}
              </div>
            )}
            <div className="mp-perf__caption">
              {activeSeries.caption}
              {chartSeries === 'gateway' && siblingsOnGateway > 1 && (
                <>
                  {' '}shared with {siblingsOnGateway} {servingProviderLabel} listings on the same gateway.
                </>
              )}
            </div>

            {/* The chart is empty. Say why, and say where the readings that do exist are —
                "no measurements yet" on its own reads as "nothing has ever been measured". */}
            {hasNoGenerationSamples && chartSeries !== 'gateway' && (
              <div className="mp-perf__elsewhere-note">
                <p>{emptyReason}</p>
                {measuredElsewhere.length > 0 && (
                  <p>
                    The site has measured {measuredElsewhere.length} listing
                    {measuredElsewhere.length === 1 ? '' : 's'} — {serverReadingTotal} reading
                    {serverReadingTotal === 1 ? '' : 's'} in all: {measuredListingsLine}. Every
                    reading is published, with the instrument that took it and what the provider
                    said when it refused:{' '}
                    <a href="/status#instrumentation">/status#instrumentation</a>.
                  </p>
                )}
              </div>
            )}

            {/* A measurement exists, but on another listing of this model.
                The numbers are that listing's — a Groq round trip is not an OpenRouter one — so
                they are not shown here. Where they are, is. */}
            {measuredSibling && siblingLatest && (
              <button
                type="button"
                className="mp-btn mp-btn--ghost mp-perf__elsewhere"
                onClick={() => selectOffer(measuredSibling.id)}
                title={`Switch to the ${servingProviderName(measuredSibling)} listing, which carries ${siblingSampleCount} measured reading${siblingSampleCount === 1 ? '' : 's'}`}
              >
                {siblingSampleCount} reading{siblingSampleCount === 1 ? '' : 's'} were measured on{' '}
                {servingProviderName(measuredSibling)} — time to first token{' '}
                {Math.round(siblingLatest.ttftMs)}ms
                {siblingLatest.tokensPerSec !== null
                  ? `, ${Math.round(siblingLatest.tokensPerSec)} tokens/s`
                  : ''}
                . Switch to that listing to see them.
              </button>
            )}
          </div>

          {/* Measure action — targets the offer on screen, not the recommendation. */}
          <button
            type="button"
            onClick={handleMeasure}
            disabled={isMeasuring || retiredOffer}
            className="mp-btn mp-btn--primary"
            style={{ width: '100%' }}
            title={retiredOffer
              ? 'This model is retired — a real call would fail, so no measurement is offered'
              : `Run a real streaming inference call with your ${servingProviderLabel} key and record time-to-first-token and decode speed`}
          >
            <Gauge size={14} />
            {isMeasuring ? 'Measuring…' : `Measure this model on ${servingProviderLabel}`}
          </button>

          {/* If the reader has moved off the recommendation, say so — the suggestion must never
              quietly disappear just because a different row was clicked. */}
          {!isViewingRecommendation && recommended && (
            <div className="mp-callout">
              <span className="mp-callout__icon"><Crown size={14} /></span>
              <div>
                You are viewing <strong>{servingProviderLabel}</strong>. The recommended provider is{' '}
                <strong>{servingProviderName(recommended)}</strong>.
                <button
                  type="button"
                  className="mp-btn mp-btn--sm"
                  style={{ marginLeft: 'var(--space-2)', marginTop: 'var(--space-1)' }}
                  onClick={() => selectOffer(recommended.id)}
                >
                  Switch to {servingProviderName(recommended)}
                </button>
              </div>
            </div>
          )}

          {measureMessage && (
            <div className="mp-callout mp-callout--warn">
              <span className="mp-callout__icon"><ShieldAlert size={14} /></span>
              <div>
                {measureMessage}
                {measureRateLimit && (
                  <div style={{ marginTop: '4px' }}>
                    your key: {rateLimitAmount(measureRateLimit)}
                    {measureReset ? ` · resets ${measureReset}` : ''}
                  </div>
                )}
              </div>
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
              {rateLimit && (
                <span
                  title={`Reported by ${servingProviderLabel} on the last call. This is the quota left on the key you used — not a property of the model, and a different key would read differently.`}
                >
                  your key: {rateLimitAmount(rateLimit)}
                  {rateLimitReset ? ` · resets ${rateLimitReset}` : ''}
                </span>
              )}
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
              disabled={isProbing || retiredOffer}
              className="mp-btn mp-btn--sm"
              style={{ marginLeft: 'auto' }}
              title={retiredOffer ? 'This model is retired — the old endpoint is no longer a supported route' : undefined}
            >
              {isProbing ? 'Sending…' : 'Send live ping'}
            </button>
          </div>

          {visibleProbeResult ? (
            <div className="mp-code">
              <div className="mp-code__header">
                <span>{visibleProbeResult.httpCode !== null ? `HTTP ${visibleProbeResult.httpCode}` : 'Reachability'} · {visibleProbeResult.status.toUpperCase()}</span>
                <span>RTT {visibleProbeResult.latencyMs}ms</span>
              </div>
              <pre className="mp-code__pre">
{!visibleProbeResult.inferenceVerified && (
  <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)', marginBottom: 'var(--space-2)' }}>
    Reachability check only — no API key configured for this provider, so no inference was performed.
  </div>
)}
                {visibleProbeResult.responseSnippet}
                {visibleProbeResult.errorMessage && (
                  <div style={{ color: 'var(--status-down)', marginTop: 'var(--space-2)' }}>
                    {visibleProbeResult.errorMessage}
                  </div>
                )}
              </pre>
            </div>
          ) : (
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
              Click <strong>Send live ping</strong> to measure real client round-trip time to {offer.endpointUrl}. Add
              an API key under <em>API Keys</em> to run a real inference call and measure TTFT.
            </p>
          )}
        </section>

        {/* Code configuration — for the offer on screen. */}
        <section className="mp-section">
          <div className="mp-section__heading">
            <Code2 size={12} aria-hidden="true" />
            <span>Drop-in configuration</span>
            <span style={{ marginLeft: 'auto', fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
              via {servingProviderLabel}
            </span>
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
          <button
            type="button"
            onClick={handleCopy}
            disabled={retiredOffer}
            className={`mp-btn mp-btn--sm ${copiedCode ? 'mp-btn--ghost' : ''}`}
            style={{ marginTop: 'var(--space-2)' }}
            title={retiredOffer ? 'This model is retired — this configuration would produce a failing request' : undefined}
          >
            {copiedCode ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy configuration</>}
          </button>
        </section>

        {/* Recommended fallbacks — other *models* to move to, not other providers of this one. */}
        {recommendedFallbacks.length > 0 && (
          <section className="mp-section">
            <div className="mp-section__heading">
              <span>Recommended fallbacks</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {recommendedFallbacks.map((fallback) => {
                return (
                  <button
                    key={fallback.id}
                    type="button"
                    onClick={() => onSelectFallback(fallback.id)}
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
                        {fallback.name}
                      </div>
                      <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                        {servingProviderName(fallback)} · <MetricValue metric={latencyOf(fallback)} unit="ms" /> · {fallback.freeTierType}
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
              <span style={{ color: offer.metrics.probed ? 'var(--status-operational)' : 'var(--text-tertiary)' }}>
                {offer.metrics.statusVerified && offer.metrics.lastHttpCode !== null
                  ? `● HTTP ${offer.metrics.lastHttpCode} verified this session`
                  : offer.metrics.probed
                    ? '● Reachable — HTTP status not readable (CORS)'
                    : '○ Not probed this session'}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <a href={providerPagePath(provider.id)} className="mp-btn mp-btn--sm">
                Provider profile
                <ArrowRight size={11} />
              </a>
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
              {provider.dashboardUrl && (
                <a href={provider.dashboardUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                  Console <ExternalLink size={11} />
                </a>
              )}
              {provider.apiKeyHelpUrl && (
                <a href={provider.apiKeyHelpUrl} target="_blank" rel="noreferrer" className="mp-btn mp-btn--sm">
                  Get API key <ExternalLink size={11} />
                </a>
              )}
            </div>
          </section>
        )}

        {/* Sponsored footer (ad placeholder, per the design brief) */}
        <div className="mp-ad" role="complementary" aria-label="Sponsored content">
          <strong style={{ color: 'var(--text-secondary)' }}>Sponsored · Developer Tools</strong>
          <div style={{ marginTop: 'var(--space-1)' }}>
            Recommended by AI Model Pulse · 300×250 placement
          </div>
        </div>
      </div>
    </aside>
  );
};
