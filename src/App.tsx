import { useState, useEffect, useCallback, useRef } from 'react';
import { MODELS_DATA } from './data/modelsData';
import { INCIDENTS_DATA } from './data/incidentsData';
import type { AIModel, Incident, ProviderId, ProbeResult } from './types/model';
import { Header } from './components/Header';
import { IncidentBanner } from './components/IncidentBanner';
import { ModelCatalog } from './components/ModelCatalog';
import { CatalogFiltersProvider } from './hooks/CatalogFiltersProvider';
import { ModelDetailModal } from './components/ModelDetailModal';
import { FallbackGenerator } from './components/FallbackGenerator';
import { LivePlayground } from './components/LivePlayground';
import { QuotaCalculator } from './components/QuotaCalculator';
import { ApiKeyManagerModal } from './components/ApiKeyManagerModal';
import { generateDropinConfig } from './services/fallbackRouter';
import { fetchLiveGlobalModels, getUserApiKeys, servingProviderId } from './services/apiProber';
import {
  fetchRealProviderIncidents,
  fetchRealProviderStatuses,
  measureRealProviderLatency,
  TELEMETRY_SWEEP_IDLE_MS,
  PROVIDER_PING_TARGETS
} from './services/providerStatusService';
import type { ProviderProbe } from './services/providerStatusService';
import { applyProviderProbes, applyInferenceSample } from './services/applyProbe';
import { discoverProviderModels, discoverStaticModels } from './services/providerModelCatalog';
import { measureModelWithKey, isMeasurableFormat, isBrowserCallable } from './services/inferenceProbe';
import type { MeasurementOutcome } from './services/inferenceProbe';
import { detectLocalService, streamProvidersViaService, measureModelViaService } from './services/localMeasureService';
import type { LocalServiceInfo } from './services/localMeasureService';
import {
  loadStoredSamples,
  saveStoredSamples,
  collectSamples,
  applyStoredSamples,
  countStoredSamples
} from './services/measurementStore';

/** Bounded window of measured RTT samples kept per model for the sparkline. */
const RTT_HISTORY_LIMIT = 40;

export function App() {
  // Real measurements from the previous session are restored during the initial render rather
  // than in an effect. An effect would cascade a second render, and — more importantly — the
  // persistence effect below would otherwise fire on mount and save the empty initial state
  // straight over the stored data.
  const [models, setModels] = useState<AIModel[]>(() => {
    const stored = loadStoredSamples();
    return Object.keys(stored).length > 0 ? applyStoredSamples(MODELS_DATA, stored) : MODELS_DATA;
  });
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS_DATA);
  const [activeTab, setActiveTab] = useState<'catalog' | 'fallbacks' | 'playground' | 'quota'>('catalog');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedModelDetailId, setSelectedModelDetailId] = useState<string | null>(null);
  const selectedModelForDetail = models.find((m) => m.id === selectedModelDetailId) || null;
  const [selectedModelForFallbackId, setSelectedModelForFallbackId] = useState<string>('claude-3-5-sonnet');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isRefreshingTelemetry, setIsRefreshingTelemetry] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  /**
   * Whether any telemetry sweep has finished yet.
   *
   * The seed catalogue ships `rttHistory: []` on every model, so the grid genuinely opens with
   * zero measurements. This gates the first-sweep progress strip and nothing else — the cards
   * themselves are real static data (names, context windows, rate limits, free tiers) and are
   * shown immediately. Only the *measured* fields are legitimately empty at this point.
   */
  const [hasCompletedFirstSweep, setHasCompletedFirstSweep] = useState<boolean>(false);
  /**
   * Gateways probed so far in the sweep currently running, or `null` when none is.
   *
   * A sequential sweep of ~18 gateways takes 5–13s, and the header's `Probe` button gives no
   * indication that anything is happening during it. This is the honest progress signal: it
   * counts gateways that have actually answered, not ones merely queued.
   */
  const [sweepProgress, setSweepProgress] = useState<{ done: number; total: number } | null>(null);
  /**
   * Wall-clock time from the start of one sweep to the start of the next, measured after each
   * sweep, or `null` before the first one finishes.
   *
   * The cadence is `sweepDuration + idle`, and the sweep is network-bound, so no constant can
   * state it truthfully. The header shows this measured value rather than the configured idle.
   */
  const [sweepCadenceMs, setSweepCadenceMs] = useState<number | null>(null);
  /** Model ids with a real inference measurement currently in flight. */
  const [measuringModelIds, setMeasuringModelIds] = useState<string[]>([]);
  const [isMeasuringAll, setIsMeasuringAll] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  /** Bumped whenever a real measurement is recorded, to trigger persistence. */
  const [measurementRevision, setMeasurementRevision] = useState<number>(0);

  /**
   * The local measurement service, when one is running.
   *
   * Present under `npm run dev` and `npm run serve`, absent for a static build. Everything that
   * uses it falls back to the in-browser path, so the app behaves the same either way — it just
   * observes more when the service is there.
   */
  const [localService, setLocalService] = useState<LocalServiceInfo>({
    available: false,
    envKeyProviders: []
  });

  // Latest models, readable from inside the telemetry loop. Listing `models` as an effect
  // dependency meant every `setModels` tick tore down and rebuilt the interval, so the
  // timer restarted constantly and never fired twice from the same subscription.
  const modelsRef = useRef<AIModel[]>(models);
  useEffect(() => {
    modelsRef.current = models;
  }, [models]);

  /**
   * The sweep currently in flight, or `null`.
   *
   * Sweeps must never overlap — concurrent probes contend for one outbound path and every gateway
   * ends up reporting the same queued number. This is the lock that keeps a second caller (a
   * StrictMode double-invoked effect, or a Probe click landing mid-sweep) from starting one.
   */
  const sweepInFlightRef = useRef<Promise<void> | null>(null);

  // Diagnostics only — the state itself was restored in the initialiser above. Deliberately does
  // not call setState, so it cannot cascade a render.
  useEffect(() => {
    const count = countStoredSamples(loadStoredSamples());
    if (count > 0) {
      console.info(`[measurements] restored ${count} stored sample(s) from a previous session`);
    }
  }, []);

  // Is the local measurement service running? Asked once, on mount. Its answer decides whether
  // gateway probing and inference measurement go through Node or through the page.
  useEffect(() => {
    let cancelled = false;
    detectLocalService().then((info) => {
      if (cancelled) return;
      setLocalService(info);
      if (info.available) {
        console.info(
          `[measurements] local measurement service detected${
            info.envKeyProviders.length > 0
              ? ` — .env keys for: ${info.envKeyProviders.join(', ')}`
              : ' — no keys in .env'
          }`
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist after each measurement. These are the only expensive data the app produces — every
  // one spends API credit — so they must not be lost to a reload.
  useEffect(() => {
    if (measurementRevision === 0) return;
    saveStoredSamples(collectSamples(modelsRef.current));
  }, [measurementRevision]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // 1. Initial Load: Fetch live OpenRouter worldwide model registry, official incidents, and statuses
  useEffect(() => {
    async function loadRealData() {
      try {
        // A. Fetch Live Models from OpenRouter Public API
        const liveGlobalModels = await fetchLiveGlobalModels();
        if (liveGlobalModels && liveGlobalModels.length > 0) {
          setModels((prev) => {
            // Keep verified priority models and merge live OpenRouter models
            const existingIds = new Set(prev.map((m) => m.id));
            const newLiveModels = liveGlobalModels.filter((m) => !existingIds.has(m.id));
            return [...prev, ...newLiveModels];
          });
        }

        // B. Fill in the models each provider publishes beyond our curated entries. Network
        // discovery covers the providers a browser can read (Google AI Studio ~30, Groq ~15, and
        // the rest); the baked list covers NVIDIA, whose endpoint sends no CORS headers.
        const discovered = [
          ...discoverStaticModels(modelsRef.current),
          ...(await discoverProviderModels(getUserApiKeys(), modelsRef.current))
        ];
        if (discovered.length > 0) {
          console.info(`[discovery] ${discovered.length} additional model(s) listed by their providers`);
          setModels((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            return [...prev, ...discovered.filter((m) => !existingIds.has(m.id))];
          });
        }

        // C. Fetch real incidents from every provider that publishes a status feed.
        const liveIncidents = await fetchRealProviderIncidents();
        if (liveIncidents && liveIncidents.length > 0) {
          setIncidents(liveIncidents);
        }

        // C. Apply each provider's officially reported status.
        const providerStatuses = await fetchRealProviderStatuses();
        if (Object.keys(providerStatuses).length > 0) {
          setModels((prev) =>
            prev.map((m) => {
              const reported = providerStatuses[m.providerId];
              if (!reported) return m;
              return {
                ...m,
                status: reported,
                statusMessage:
                  reported === 'operational'
                    ? 'Operational · reported by the official status feed'
                    : 'Degraded · reported by the official status feed',
                metrics: {
                  ...m.metrics,
                  // A feed-reported status is a real observation, just from a different
                  // instrument than a gateway probe, so it counts towards observed status.
                  statusFromFeed: true
                }
              };
            })
          );
        }
      } catch (err) {
        console.info('Live data sync completed with baseline:', err);
      }
    }

    loadRealData();
  }, []);

  // 2. Continuous telemetry: sweep every provider gateway **one at a time**.
  //
  // This replaced a round-robin that probed one provider per tick. With 18 providers on a 2.5s
  // tick that was a 45s sweep, so a single gateway needed ~90s to gather the two samples a
  // sparkline needs to draw a line — every card sat on "awaiting probe" long enough to look
  // broken. The fix at the time was to fire every gateway at once, which finished in under a
  // second but measured the wrong thing: concurrent requests contend for one outbound path, so
  // every gateway waits in the same queue and every gateway reports the same number. Measured
  // over 15 gateways, two in flight was already enough to collapse the spread from 3122ms to
  // 415ms — and to publish a gateway that genuinely takes 2.8s as 390ms. That is what made every
  // provider's chart look identical.
  //
  // Sequential probing costs ~12.25s per sweep and keeps the readings real. That duration is the
  // floor — it is the sum of 18 real round trips, and the only ways below it are fewer gateways
  // or overlapping probes, and the second one is the bug this whole design exists to prevent.
  //
  // What *was* avoidable is the waiting. Readings used to be collected into a map and merged once,
  // after the last gateway answered, so a gateway that replied in 133ms was not on screen until
  // 12s later. Each reading is now merged the moment it resolves, so the grid fills in *across* a
  // sweep instead of updating all at once at the end. Same probes, same order, same numbers.
  const probeAllProviders = useCallback(async () => {
    // A sweep is already running: join it rather than starting a second.
    //
    // Without this guard the app opens with *two* overlapping sweeps. React StrictMode invokes
    // effects twice in development, and the telemetry effect starts a sweep — measured over CDP as
    // two `/api/telemetry` requests issued 0ms apart. Overlapping probes are precisely what this
    // design exists to prevent: two in flight collapsed a 3122ms spread to 415ms and published a
    // gateway that genuinely takes 2.8s as 390ms, so the first sweep of every dev session was
    // measuring the queue instead of the gateways. The manual Probe button gets the same
    // protection, so clicking it mid-sweep cannot start a competing one either.
    if (sweepInFlightRef.current) return sweepInFlightRef.current;

    const sweep = (async () => {
      // Recomputed each sweep so models merged from the live registry are included.
      const distinctProviders: ProviderId[] = Array.from(
        new Set(modelsRef.current.map((m) => m.providerId))
      );
      if (distinctProviders.length === 0) return;

      // Hand the service the same target map the browser would use, so the two paths cannot
      // disagree about where a provider is probed.
      const targets: Partial<Record<ProviderId, string>> = {};
      for (const providerId of distinctProviders) {
        const url = PROVIDER_PING_TARGETS[providerId];
        if (url) targets[providerId] = url;
      }

      const total = distinctProviders.length;
      setSweepProgress({ done: 0, total });

      /**
       * Merge one gateway's reading into model state immediately.
       *
       * `applyProviderProbes` is already the pure merge, so a one-entry map is the same operation
       * as a full sweep's — just applied earlier. The "a failed probe contributes no sample" rule
       * lives in that function, so it holds identically on this path.
       */
      let probed = 0;
      const publish = (providerId: ProviderId, probe: ProviderProbe) => {
        setModels((prevModels) =>
          applyProviderProbes(prevModels, { [providerId]: probe }, RTT_HISTORY_LIMIT)
        );
        // Counted after the await, so the progress strip reports gateways that have actually
        // answered rather than ones merely queued.
        probed += 1;
        setSweepProgress({ done: probed, total });
      };

      // Server-side first. There is no origin in Node, so no gateway can be made unreadable by a
      // missing CORS header, and a page-level CSP cannot block the sweep. It streams one line per
      // gateway, so the first reading lands as soon as the first gateway answers.
      if (await streamProvidersViaService(targets, publish)) {
        setSweepProgress(null);
        return;
      }

      // Browser fallback. Identical order and one-at-a-time rule, published as each probe resolves.
      // `measureRealProviderLatency` resolves with a failure verdict rather than throwing; the
      // try/catch keeps one unexpected rejection from cancelling the whole sweep, which
      // `allSettled` used to provide.
      for (const providerId of distinctProviders) {
        try {
          publish(providerId, await measureRealProviderLatency(providerId));
        } catch (err) {
          console.info(`[telemetry] ${providerId} probe threw unexpectedly`, err);
          probed += 1;
          setSweepProgress({ done: probed, total });
        }
      }

      setSweepProgress(null);
    })();

    sweepInFlightRef.current = sweep;
    try {
      await sweep;
    } finally {
      // Cleared by the initiator only — a caller that joined an in-flight sweep returned above.
      sweepInFlightRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isStreaming) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    /**
     * Sweep, then rest for the idle gap.
     *
     * A `setInterval` would fire again on schedule whether or not the previous sweep had finished.
     * With a sequential sweep taking ~12.25s and a gateway that times out adding up to 16s more,
     * two sweeps could overlap — and overlapping sweeps are exactly the concurrency this whole
     * design exists to remove. Chaining a timeout means a slow sweep delays the next one instead
     * of stacking on top of it.
     *
     * The period is therefore `sweepDuration + TELEMETRY_SWEEP_IDLE_MS`. The sweep is the floor;
     * the idle gap is the only part that was ever reclaimable, and it is now down to one second.
     */
    const runSweep = async () => {
      const startedAt = Date.now();
      try {
        await probeAllProviders();
      } catch (err) {
        console.info('Live telemetry sweep handled:', err);
      }
      if (cancelled) return;

      // Even a sweep that failed for every gateway has finished: the cards must stop
      // shimmering and show their real (empty) state rather than lying about progress.
      setHasCompletedFirstSweep(true);

      // Report the cadence actually achieved rather than the constant we hoped for. The sweep is
      // network-bound, so this is the only honest source for it — the header reads this value.
      setSweepCadenceMs(Date.now() - startedAt + TELEMETRY_SWEEP_IDLE_MS);

      timer = setTimeout(runSweep, TELEMETRY_SWEEP_IDLE_MS);
    };

    // Sweep immediately rather than waiting a full interval, so the catalogue shows real
    // readings straight away.
    void runSweep();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [isStreaming, probeAllProviders]);

  // Keyboard shortcut listener ('/' to search, 'Esc' to close modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      } else if (e.key === 'Escape') {
        setSelectedModelDetailId(null);
        setIsApiKeyModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Probe refresh handler: refresh incidents, then run a full concurrent sweep.
  const handleRefreshTelemetry = async () => {
    setIsRefreshingTelemetry(true);
    try {
      // Refresh incidents from official status pages
      const liveIncidents = await fetchRealProviderIncidents();
      if (liveIncidents.length > 0) {
        setIncidents(liveIncidents);
      }

      // Same routine the background interval uses, so the button and the timer cannot drift.
      await probeAllProviders();

      showToast('Reachability probes complete across all providers.');
    } catch (err) {
      console.error('Failed to refresh telemetry:', err);
      showToast('Probe run failed — showing last known telemetry.');
    } finally {
      setIsRefreshingTelemetry(false);
    }
  };

  // Inspect Model Handler
  const handleInspectModel = (modelId: string) => {
    setSelectedModelDetailId(modelId);
  };

  /**
   * Merge a manual probe result into the model it belongs to.
   *
   * Previously a "Ping" wrote only to the component that triggered it, so the reading vanished
   * as soon as the modal closed and never reached the sparkline. Folding it into model state
   * means a manual probe behaves the same as an automatic one.
   *
   * Only fields the probe could actually observe are written. TTFT and throughput are left
   * alone unless the probe performed a real inference call — a reachability ping cannot see
   * either, and the whole point of the provenance contract is that we never invent them.
   */
  const handleProbeResult = useCallback((modelId: string, result: ProbeResult) => {
    setModels((prevModels) =>
      prevModels.map((m) => {
        if (m.id !== modelId) return m;

        // Only a completed round trip contributes a sample.
        const rttHistory =
          result.latencyMs !== null
            ? [...m.metrics.rttHistory, result.latencyMs].slice(-RTT_HISTORY_LIMIT)
            : m.metrics.rttHistory;

        return {
          ...m,
          status: result.status,
          statusMessage: result.errorMessage ?? m.statusMessage,
          metrics: {
            ...m.metrics,
            latencyMs: result.latencyMs,
            ttftMs: result.ttftMs ?? m.metrics.ttftMs,
            tokensPerSec: result.tokensPerSec ?? m.metrics.tokensPerSec,
            rttHistory,
            lastHttpCode: result.httpCode,
            // An opaque no-cors response yields no status code, so a non-null code is the only
            // evidence that the status was genuinely read.
            statusVerified: result.httpCode !== null,
            probed: true,
            lastChecked: result.timestamp
          }
        };
      })
    );
  }, []);

  // 1-Click Copy Drop-in Config
  const handleCopyConfig = (model: AIModel) => {    const cfg = generateDropinConfig(model, 'openai');
    navigator.clipboard.writeText(cfg);
    showToast(`Copied ${model.shortName} API configuration!`);
  };

  // Navigate to Fallback Router with selected model
  const handleSelectFallback = (modelId: string) => {
    setSelectedModelForFallbackId(modelId);
    setActiveTab('fallbacks');
    setSelectedModelDetailId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Measure one model with a real inference call, using the user's own key.
   *
   * Returns the outcome so the caller can report *why* nothing was measured — "no key",
   * "unsupported format" and "the call failed" are different situations and deserve different
   * messages. A failed call records no sample, so it can never appear on the chart as a reading.
   */
  const handleMeasureModel = useCallback(async (model: AIModel): Promise<MeasurementOutcome> => {
    setMeasuringModelIds((prev) => (prev.includes(model.id) ? prev : [...prev, model.id]));
    try {
      // The serving gateway's key, not the publisher's — see `servingProviderId`.
      const apiKey = getUserApiKeys()[servingProviderId(model)] ?? '';

      // The service is tried first even with no browser key, because it may hold one in `.env`.
      // It also reaches providers the browser cannot read a response from.
      const viaService = await measureModelViaService(model, apiKey);
      const outcome = viaService ?? (await measureModelWithKey(model));

      if (outcome.kind === 'measured') {
        setModels((prev) => applyInferenceSample(prev, outcome.sample));
        setMeasurementRevision((n) => n + 1);
      }
      return outcome;
    } finally {
      setMeasuringModelIds((prev) => prev.filter((id) => id !== model.id));
    }
  }, []);

  /**
   * Measure every model that has both a usable format and a configured key.
   *
   * Deliberately sequential: these are free tiers, and firing eighteen concurrent inference calls
   * would trip rate limits and produce a wall of spurious failures.
   */
  const handleMeasureAll = useCallback(async () => {
    const keys = getUserApiKeys();
    const targets = modelsRef.current.filter((m) => {
      if (!isMeasurableFormat(m)) return false;

      // A key can come from the browser's own store or from `.env` on the service. Either is
      // enough to run a real call, so neither is treated as the only way. The key that counts
      // is the serving gateway's — a registry listing published by OpenAI is served by
      // OpenRouter and needs an OpenRouter key.
      const serving = servingProviderId(m);
      const hasKey =
        (keys[serving] ?? '').trim() !== '' || localService.envKeyProviders.includes(serving);
      if (!hasKey) return false;

      // A provider that refuses browser calls is still reachable from the service.
      return localService.available || isBrowserCallable(m);
    });

    if (targets.length === 0) {
      showToast(
        'No measurable model has a key configured yet — add one under "API Keys & Config", or put it in a .env file.'
      );
      return;
    }

    setIsMeasuringAll(true);
    let measured = 0;
    let failed = 0;
    // Reported when nothing could be measured. "0 measured, 7 failed" is not actionable on its
    // own — the reason usually names the fix, so it is carried through rather than discarded.
    let firstFailure: string | null = null;

    for (const model of targets) {
      setMeasuringModelIds((prev) => (prev.includes(model.id) ? prev : [...prev, model.id]));
      const apiKey = keys[servingProviderId(model)] ?? '';
      const viaService = await measureModelViaService(model, apiKey);
      const outcome = viaService ?? (await measureModelWithKey(model));

      if (outcome.kind === 'measured') {
        measured += 1;
        setModels((prev) => applyInferenceSample(prev, outcome.sample));
        // Persist as we go, so a mid-run reload does not discard what has already been measured.
        setMeasurementRevision((n) => n + 1);
      } else {
        failed += 1;
        if (firstFailure === null) firstFailure = `${model.shortName}: ${outcome.reason}`;
        console.warn(`[measurements] ${model.id} was not measured — ${outcome.reason}`);
      }
      setMeasuringModelIds((prev) => prev.filter((id) => id !== model.id));
    }

    setIsMeasuringAll(false);
    showToast(
      `Measured ${measured} model${measured === 1 ? '' : 's'} with real calls` +
        (failed > 0
          ? ` — ${failed} could not be measured${firstFailure ? `. First reason: ${firstFailure.slice(0, 160)}` : '.'}`
          : '.')
    );
  }, [showToast, localService]);

  /** Total real measurements held, so the header can show they are being kept. */
  const measurementCount = models.reduce(
    (total, model) => total + (model.metrics.inferenceSamples?.length ?? 0),
    0
  );

  /**
   * Progress of the very first sweep, or `null` when there is nothing to announce.
   *
   * Only the first sweep gets a progress strip. Later sweeps are a quiet background refresh
   * every few seconds, and announcing each one would make the page feel permanently busy — the
   * LIVE pill in the header already says the app is probing.
   */
  const firstSweepProgress =
    isStreaming && !hasCompletedFirstSweep && sweepProgress ? sweepProgress : null;

  return (
    <div className="mp-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Global Navigation Header (thin, flat) */}
      <Header
        models={models}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenApiKeys={() => setIsApiKeyModalOpen(true)}
        onRefreshTelemetry={handleRefreshTelemetry}
        isRefreshing={isRefreshingTelemetry}
        isStreaming={isStreaming}
        onToggleStreaming={() => setIsStreaming((prev) => !prev)}
        onMeasureAll={handleMeasureAll}
        isMeasuringAll={isMeasuringAll}
        measurementCount={measurementCount}
        localService={localService}
        sweepCadenceMs={sweepCadenceMs}
      />

      {/* Catalogue filter state.
          Must sit above BOTH catalogue surfaces. The rail and the grid are two sibling
          `<ModelCatalog>` instances, so state owned inside either one is invisible to the
          other — which is why the rail used to highlight a filter while the grid ignored it.
          A context provider renders no DOM, so the shell's grid layout is unaffected. */}
      <CatalogFiltersProvider searchQuery={searchQuery}>
        {/* Side rail — filters for the active tab. Only Catalog has filters today. */}
        <aside className="mp-shell__rail" aria-label="Filters">
          {activeTab === 'catalog' && (
            <ModelCatalog
              models={models}
              searchQuery={searchQuery}
              variant="rail"
              onInspectModel={handleInspectModel}
              onCopyConfig={handleCopyConfig}
              onFallbackClick={handleSelectFallback}
              onProbeResult={handleProbeResult}
            />
          )}
        </aside>

        {/* Main stage */}
        <main id="main-content" className="mp-shell__main" tabIndex={-1}>
          {/* Toast */}
          {toastMessage && (
            <div role="status" aria-live="polite" className="mp-toast">
              {toastMessage}
            </div>
          )}

          {/* Outage banner */}
          <IncidentBanner
            incidents={incidents}
            models={models}
            onSelectFallback={handleSelectFallback}
            onOpenModelDetail={handleInspectModel}
          />

          {activeTab === 'catalog' && (
            <ModelCatalog
              models={models}
              searchQuery={searchQuery}
              variant="main"
              firstSweepProgress={firstSweepProgress}
              sortFrozen={sweepProgress !== null}
              onInspectModel={handleInspectModel}
              onCopyConfig={handleCopyConfig}
              onFallbackClick={handleSelectFallback}
              onProbeResult={handleProbeResult}
            />
          )}

          {activeTab === 'fallbacks' && (
            <FallbackGenerator
              models={models}
              selectedModelId={selectedModelForFallbackId}
              onSelectModel={setSelectedModelForFallbackId}
              onInspectModel={handleInspectModel}
            />
          )}

          {activeTab === 'playground' && (
            <LivePlayground
              models={models}
              onOpenModelDetail={handleInspectModel}
            />
          )}

          {activeTab === 'quota' && (
            <QuotaCalculator models={models} />
          )}

          {/* App-level footer */}
          <footer className="mp-footer">
            <div className="mp-footer__meta">
              <span className="mp-footer__meta-dot" aria-hidden="true" />
              <strong style={{ color: 'var(--text-primary)' }}>ModelPulse AI</strong>
              <span>— Real-time AI model & provider health intelligence</span>
            </div>
            <div className="mp-footer__meta">
              <span>
                Gateway RTT probed: {new Set(models.map((m) => m.providerId)).size} providers
              </span>
              <span>·</span>
              <span>
                Probing from the {localService.available ? 'local service' : 'browser'}
              </span>
              <span>·</span>
              <span>Zero-Cost Free Tier Optimized</span>
            </div>
          </footer>
        </main>
      </CatalogFiltersProvider>

      {/* Model Detail Drawer (right side, replaces the modal) */}
      {selectedModelForDetail && (
        <ModelDetailModal
          key={selectedModelForDetail.id}
          model={selectedModelForDetail}
          models={models}
          onClose={() => setSelectedModelDetailId(null)}
          onSelectFallback={handleSelectFallback}
          onProbeResult={handleProbeResult}
          onMeasureModel={handleMeasureModel}
          isMeasuring={measuringModelIds.includes(selectedModelForDetail.id)}
          localServiceAvailable={localService.available}
        />
      )}

      {/* API Key Settings Modal (kept as centered modal — task-oriented) */}
      <ApiKeyManagerModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </div>
  );
}

export default App;
