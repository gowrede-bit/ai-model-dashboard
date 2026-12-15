import { useState, useEffect, useCallback, useRef, useMemo, lazy } from 'react';
import { AlertTriangle, X } from 'lucide-react';
// The dashboard's stylesheet. It is imported here rather than in `main.tsx` so the landing
// page and the content pages do not download a catalogue grid they never draw.
import './styles/dashboard.css'
import './styles/billing.css';
import { MODELS_DATA } from './data/modelsData';
import { DEFAULT_FALLBACK_TARGET_ID } from './data/uiDefaults';
import type { AIModel, Incident, ProviderId, ProbeResult } from './types/model';
import { Header } from './components/Header';
import { IncidentBanner } from './components/IncidentBanner';
import { ModelCatalog } from './components/ModelCatalog';
import { FastestModels } from './components/FastestModels';
import { CatalogFiltersProvider } from './hooks/CatalogFiltersProvider';
import { ApiKeyManagerModal } from './components/ApiKeyManagerModal';
import { AuthModal } from './components/AuthModal';
import { BillingPage } from './components/BillingPage';
import { SampleMeasurementModal } from './components/SampleMeasurementModal';
import {
  fetchSubscription
} from './services/dataApiClient';
import { DeferredPanel } from './components/PanelFallback';
import { useAuth } from './hooks/useAuth';
import { consumePendingAuthError } from './services/authStore';
import { OAUTH_ERROR_COPY } from './services/authClient';
import {
  pushMeasurements,
  restoreMeasurementsFromAccount
} from './services/userStateSync';
import { generateDropinConfig } from './services/fallbackRouter';
import { track } from './services/analytics';

/**
 * The panels that are loaded when they are first opened.
 *
 * ## Why these four and not the catalogue
 *
 * The catalogue is the first screen, so it stays in the main bundle: deferring it would make
 * the thing every reader came for arrive last. These four are different — the playground, the
 * quota calculator, the comparison table and the assistant are each opened deliberately, and
 * none of them is on screen when the reader arrives. Loading them with the shell meant every
 * visit paid for the playground, including the readers who never opened it.
 *
 * The assistant is the largest of the four and the least likely to be opened: it is a chat
 * panel that a reader has to ask for by name.
 */
const ModelCompare = lazy(() =>
  import('./components/ModelCompare').then((module) => ({ default: module.ModelCompare }))
);
const FallbackGenerator = lazy(() =>
  import('./components/FallbackGenerator').then((module) => ({ default: module.FallbackGenerator }))
);
const LivePlayground = lazy(() =>
  import('./components/LivePlayground').then((module) => ({ default: module.LivePlayground }))
);
const QuotaCalculator = lazy(() =>
  import('./components/QuotaCalculator').then((module) => ({ default: module.QuotaCalculator }))
);
const WatchlistPanel = lazy(() =>
  import('./components/WatchlistPanel').then((module) => ({ default: module.WatchlistPanel }))
);
const StackPanel = lazy(() =>
  import('./components/StackPanel').then((module) => ({ default: module.StackPanel }))
);
const AssistantPanel = lazy(() =>
  import('./components/AssistantPanel').then((module) => ({ default: module.AssistantPanel }))
);
// The detail drawer is opened by clicking a card, so it is deferred for the same reason: it is
// never on screen until the reader asks for it.
const ModelDetailModal = lazy(() =>
  import('./components/ModelDetailModal').then((module) => ({ default: module.ModelDetailModal }))
);
import { groupModelsIntoFamilies } from './services/modelIdentity';
import { enrichFromRegistry } from './services/registryEnrichment';
import { attachProviderSources } from './services/providerSources';
import { PROVIDERS } from './data/providersData';
import {
  INITIAL_BOOT_LINES,
  BOOT_TIMEOUT_MS,
  BOOT_MIN_MS,
  type BootLine,
  type BootLineState
} from './services/bootSequence';
import { BootScreen } from './components/BootScreen';
import { CatalogueChangelog } from './components/CatalogueChangelog';
import { CommunityDecisionWidget } from './components/CommunityDecisionWidget';
import { CommandDeck } from './components/CommandDeck';
import { AssistantFilterBridge, type AssistantFilterApi } from './components/AssistantFilterBridge';
import { logAssistantEvent, SEARCH_LOG_DEBOUNCE_MS } from './services/assistantClient';
import { buildSiteContext, type SiteContextFilters } from './services/siteContext';
import { sanitizeAssistantAction } from './services/assistantActions';
import {
  readViewFromLocation,
  resolveDeepLinkFamily,
  buildViewQuery,
  currentSearch,
  currentPathname,
  DEFAULT_TAB,
  isTabKey,
  type TabKey
} from './services/deepLink';
import { APP_PATH } from './services/siteRoutes';
import {
  LEGAL_PAGES,
  LEGAL_PAGE_SLUGS,
  legalPagePath,
  readLegalPage,
  type LegalPageSlug
} from './data/legalPages';
import { LegalPage } from './components/LegalPage';
import { fetchLiveGlobalModels, getUserApiKeys, servingProviderId } from './services/apiProber';
import {
  fetchRealProviderIncidents,
  fetchRealProviderStatuses,
  measureRealProviderLatency,
  TELEMETRY_SWEEP_IDLE_MS,
  PROVIDER_PING_TARGETS
} from './services/providerStatusService';
import type { ProviderProbe } from './services/providerStatusService';
import { applyProviderProbes, applyInferenceSample, appendRttSample, mayAdoptProviderStatus, applyGatewayStates } from './services/applyProbe';
import { applyGatewayHistory, fetchGatewayHistory, fetchGatewayStates } from './services/gatewayHistory';
import {
  applyServerInferenceHistory,
  fetchInferenceHistory,
  summariseServerMeasurements,
  type ServerMeasuredListing
} from './services/inferenceHistory';
import {
  countKeyedOnlyModels,
  discoverProviderModelsDetailed,
  discoverStaticModels
} from './services/providerModelCatalog';
import { describeCatalogueFileIssue, fetchCatalogueJson } from './services/catalogueJson';
import type { CatalogueFileStatus } from './services/catalogueJson';
import { measureModelWithKey, measurableTargets } from './services/inferenceProbe';
import type { MeasurementOutcome } from './services/inferenceProbe';
import { detectLocalService, streamProvidersViaService, measureModelViaService } from './services/localMeasureService';
import type { LocalServiceInfo } from './services/localMeasureService';
import { adoptVaultKeys, watchMachineKeys } from './services/keyVault';
import type { UserApiKeys } from './services/apiProber';
import {
  loadStoredSamples,
  saveStoredSamples,
  collectSamples,
  applyStoredSamples,
  countStoredSamples
} from './services/measurementStore';

/**
 * Where "Give feedback / report an outage" goes.
 *
 * Defaults to this project's own issue tracker rather than a placeholder, because a footer link
 * that 404s is worse than no link at all — the reader clicks it precisely when something is
 * already going wrong. Point it at a form or a `mailto:` if you would rather not route feedback
 * through GitHub.
 */
const FEEDBACK_URL = 'https://github.com/gowrede-bit/ai-model-dashboard/issues/new';

export function App() {
  // Real measurements from the previous session are restored during the initial render rather
  // than in an effect. An effect would cascade a second render, and — more importantly — the
  // persistence effect below would otherwise fire on mount and save the empty initial state
  // straight over the stored data.
  const [models, setModels] = useState<AIModel[]>(() => {
    const stored = loadStoredSamples();
    return Object.keys(stored).length > 0 ? applyStoredSamples(MODELS_DATA, stored) : MODELS_DATA;
  });
  /**
   * The listings that were read because this reader holds a key for their gateway.
   *
   * The catalogue is reader-specific: with a key for OpenAI, Google, Groq or Anthropic the
   * browser can read that gateway's own model list, so it ends up with more models than a
   * browser without keys. Measured live on 2026-12-05: **611 models with no keys, 688 with
   * them**. Two browsers showing two totals is correct — but it has to be *said*, or it reads
   * as a broken count.
   */
  const [keyedListingIds, setKeyedListingIds] = useState<string[]>([]);
  const [keyedProviders, setKeyedProviders] = useState<ProviderId[]>([]);
  // Empty until a live feed answers. The hand-written seed incident used to render here on every
  // first paint, directly under the product claim, which made an example read as an outage.
  // Examples now live behind the sample measurement; the live banner only speaks for live feeds.
  const [incidents, setIncidents] = useState<Incident[]>([]);

  /**
   * The view the URL asked for, read once during the first render.
   *
   * A lazy `useState` initialiser, matching how `models` and the key-storage mode are read — and
   * for the same reason: it runs exactly once, and an effect would render the default view first
   * and then jump, which for a shared link looks like the app ignored it and then corrected
   * itself.
   */
  const [initialView] = useState(() => {
    const knownIds = new Set(MODELS_DATA.map((m) => m.id));
    return readViewFromLocation(currentSearch(), currentPathname(), knownIds);
  });
  /**
   * The legal or trust page this URL names, or null when it names the app.
   *
   * These pages live at top-level paths (`/privacy`, `/methodology`, …) rather than as
   * query-string views, the same reason the model and compare pages do: a policy is a
   * page that can be linked, cited and crawled. The prerender script writes them as
   * static documents; this gate is what a browser that *does* run JavaScript sees
   * instead, so the two renderers cannot drift. Back/forward re-reads the path, because
   * a legal link is a navigation like any other.
   */
  const [legalSlug, setLegalSlug] = useState<LegalPageSlug | null>(() =>
    readLegalPage(currentPathname())
  );
  const [isBilling, setIsBilling] = useState<boolean>(() =>
    currentPathname().replace(/\/+$/, '') === '/billing'
  );
  useEffect(() => {
    const onPopState = () => {
      setLegalSlug(readLegalPage(currentPathname()));
      setIsBilling(currentPathname().replace(/\/+$/, '') === '/billing');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const [activeTab, setActiveTab] = useState<TabKey>(initialView.tab ?? DEFAULT_TAB);

  // One event per tab change, no identifier beyond the tab. The landing page has its own
  // `page_view`; this is what answers "which dashboard surfaces earn their bundle".
  useEffect(() => {
    track('tab_view', { tab: activeTab });
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  /**
   * The models the compare tab shows, as listing ids in column order.
   *
   * Seeded from `?compare=` so a shared link opens on the comparison it names — the URL is the
   * second source of this state, not a mirror of it written after the fact. Held as ids rather
   * than models because the catalogue is a living thing: the registry merges in after boot, so
   * a selection has to survive the catalogue changing underneath it, and an id does that where a
   * denormalised `AIModel` copy would quietly drift.
   */
  const [compareIds, setCompareIds] = useState<string[]>(initialView.compare);

  /**
   * Startup progress, as the boot screen draws it.
   *
   * `restore` is resolved in this initialiser: the samples were read by the `models` initialiser
   * above, so the count is known before anything paints. Every other line resolves from the
   * startup effects below, from the real call it names — see `services/bootSequence.ts` for why
   * none of them advance on a timer.
   */
  const [bootLines, setBootLines] = useState<BootLine[]>(() => {
    const restored = countStoredSamples(loadStoredSamples());
    return INITIAL_BOOT_LINES.map((line) =>
      line.id === 'restore'
        ? {
            ...line,
            state: (restored > 0 ? 'done' : 'unavailable') satisfies BootLineState,
            detail: restored > 0 ? `${restored} sample${restored === 1 ? '' : 's'}` : 'none stored'
          }
        : line
    );
  });

  const markBootLine = useCallback((id: string, state: BootLineState, detail: string) => {
    setBootLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, state, detail } : line))
    );
  }, []);

  /**
   * Whether the catalogue sync has finished — answered or failed.
   *
   * This is the line that ends the boot screen, and it is deliberately *not* "everything is
   * loaded": the telemetry sweep takes ~12s of real round trips, so waiting for it would mean a
   * 12-second splash. The sweep runs on afterwards, exactly as it already did, and the grid fills
   * in as readings land.
   */
  const [catalogueSynced, setCatalogueSynced] = useState(false);
  const [bootSkipped, setBootSkipped] = useState(false);
  const [bootTimedOut, setBootTimedOut] = useState(false);
  const [bootMinElapsed, setBootMinElapsed] = useState(false);

  /**
   * How the catalogue file itself loaded.
   *
   * The bulk rows arrive as a file, and the file is generated at build time — so a server that
   * does not have it serves a page that still works but lists only the models the browser could
   * reach: a few hundred instead of ~1,200. That used to be silent, and a reader saw a catalogue
   * that had "lost" most of its models. The status is kept so the page can say what happened.
   */
  const [catalogueFileStatus, setCatalogueFileStatus] = useState<CatalogueFileStatus | 'pending'>(
    'pending'
  );
  const [catalogueFileDetail, setCatalogueFileDetail] = useState<string | null>(null);

  // A hard ceiling on the boot screen. A slow or offline network must not hold the app — measured
  // with 3s of added latency, the screen still cleared 1.8s after it appeared.
  useEffect(() => {
    const timer = window.setTimeout(() => setBootTimedOut(true), BOOT_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // The anti-flicker floor. See BOOT_MIN_MS.
  useEffect(() => {
    const timer = window.setTimeout(() => setBootMinElapsed(true), BOOT_MIN_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const booting = !((catalogueSynced && bootMinElapsed) || bootSkipped || bootTimedOut);

  /**
   * The catalogue, viewed as **models** rather than as provider listings.
   *
   * `models` remains the source of truth — it is what every probe, measurement and persistence
   * path writes to, and it is the shape the playground, fallback router and quota calculator all
   * expect. The families are a derived view over it: one entry per model, each holding every
   * provider that offers it. Derived here, once, rather than inside `ModelCatalog`, because `App`
   * mounts that component twice and the drawer needs to resolve a family key back to a family.
   *
   * The provider's own documentation is attached in the same step, rather than typed onto 45
   * entries in `modelsData.ts` — see `attachProviderSources`. It is applied to this derived view
   * and **not** to `models` itself, because a source is a presentation fact: it must not be
   * written into the state that probes and persistence own, and deriving it on every load keeps
   * one provider URL in one place instead of copied 45 times where it can silently drift.
   */
  const families = useMemo(
    () => groupModelsIntoFamilies(attachProviderSources(models, PROVIDERS)),
    [models]
  );

  /**
   * How many models this reader can see only because of their own keys.
   *
   * Counted in **models**, not listings: several listings can be one model, and a keyed listing
   * that joins a model the public catalogue already lists adds nothing to the total. The rail
   * shows this beside the catalogue total so a second browser's smaller number is explained
   * rather than disputed.
   */
  const keyedCatalogue = useMemo(
    () => ({
      models: countKeyedOnlyModels(families, keyedListingIds),
      providers: keyedProviders.map((id) => PROVIDERS.find((p) => p.id === id)?.name ?? id)
    }),
    [families, keyedListingIds, keyedProviders]
  );

  /**
   * The same population the default catalogue shows.
   *
   * `families` also contains retired rows so direct model links can still resolve. Counting all
   * of them in the deck while the grid's toolbar counted its visible rows produced two different
   * totals on the same screen — 770 in the deck, 763 under the grid. The deck names the current
   * catalogue, and retired history stays behind "Show retired".
   */
  const currentModelCount = useMemo(
    () => families.filter((family) => family.lifecycle !== 'retired').length,
    [families]
  );

  /**
   * What to say when the catalogue file did not load.
   *
   * The page still works without it, but the number on the deck and the number in the toolbar
   * both shrink with it — and a count that silently halves reads as "the catalogue lost models",
   * which is not what happened and cannot be undone from the page. The wording lives in the
   * service so it can be tested without a DOM.
   */
  const catalogueFileNotice = useMemo(
    () => describeCatalogueFileIssue(catalogueFileStatus, catalogueFileDetail, currentModelCount),
    [catalogueFileStatus, catalogueFileDetail, currentModelCount]
  );

  /**
   * Which model the drawer is showing, by family key.
   *
   * A key rather than a listing id, because the drawer now opens a *model* — its job is to compare
   * the providers that offer it, so opening it on one provider's listing would beg the question.
   */
  const [selectedFamilyKey, setSelectedFamilyKey] = useState<string | null>(null);
  const selectedFamily = families.find((family) => family.key === selectedFamilyKey) ?? null;
  const [selectedModelForFallbackId, setSelectedModelForFallbackId] = useState<string>(
    initialView.model ?? DEFAULT_FALLBACK_TARGET_ID
  );

  /**
   * A `?model=` that has not been resolved against the catalogue yet.
   *
   * Resolution is deferred because the catalogue is not complete on the first render: the
   * OpenRouter registry merges in asynchronously, so a shared link to a registry-only model would
   * find nothing if it were resolved once on mount and then forgotten. It is retried as `families`
   * changes, and cleared the moment it resolves.
   */
  const [pendingDeepLinkModel, setPendingDeepLinkModel] = useState<string | null>(initialView.model);

  /**
   * Apply a `?model=` deep link the moment the catalogue can answer it.
   *
   * Adjusting state during render is React's sanctioned way to derive from props without an
   * effect — the same pattern `ModelCatalog` uses to hold grid order during a sweep. It re-renders
   * before the browser paints, so a shared link opens its drawer on the first frame that can show
   * one, and it avoids the effect→render→effect cycle an effect would add.
   *
   * It has to be re-attempted rather than resolved once, because the catalogue is incomplete on
   * the first render: the OpenRouter registry merges in asynchronously, so a link to a
   * registry-only model finds nothing until it lands. While the value stays unresolvable it stays
   * pending and this block is a cheap lookup on each render.
   *
   * Whether the drawer opens is decided by the tab the *link* named, captured at read time, so a
   * `?tab=fallbacks&model=X` link does not pop the drawer open the first time the reader clicks
   * through to the catalogue.
   */
  if (pendingDeepLinkModel !== null) {
    const linkedFamily = resolveDeepLinkFamily(pendingDeepLinkModel, families);
    if (linkedFamily) {
      const listing =
        linkedFamily.offers.find((offer) => offer.id === pendingDeepLinkModel) ??
        linkedFamily.referenceOffer;

      setSelectedModelForFallbackId(listing.id);
      if (initialView.tab === null || initialView.tab === 'catalog') {
        setSelectedFamilyKey(linkedFamily.key);
      }
      setPendingDeepLinkModel(null);
    }
  }
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  // `?sample=1` opens the preview directly, so it can be shared or used in a walkthrough without
  // asking the reader to find the button first. It is read once, like every other URL view state.
  const [isSampleOpen, setIsSampleOpen] = useState<boolean>(
    () => new URLSearchParams(currentSearch()).get('sample') === '1'
  );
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
   * The account.
   *
   * The app is fully usable signed out — the account exists for one job, which is keeping the
   * readings when the browser that produced them goes away. So nothing below gates the page on
   * `auth.status`; the header renders one button and the sync effects no-op until there is a user.
   */
  const auth = useAuth();

  /**
   * The calling user's subscription, fetched once when signed in.
   * Displayed in the account menu so the reader can see their tier at a glance.
   */
  const [subscription, setSubscription] = useState<{ plan_name: string | null; plan_id: string | null; status: string | null } | null>(null);
  const [subscriptionLoaded, setSubscriptionLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (auth.status === 'signed-in' && !subscriptionLoaded) {
      void fetchSubscription()
        .then((sub) => {
          if (!cancelled) {
            setSubscription(sub ?? null);
            setSubscriptionLoaded(true);
          }
        })
        .catch(() => {
          if (!cancelled) setSubscriptionLoaded(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [auth.status, subscriptionLoaded]);

  /**
   * A Google round trip that failed comes back as `#auth_error=…`, consumed once at boot.
   *
   * Read in a lazy initialiser rather than an effect so the dialog can open on the *first* render:
   * an effect would paint the page, then pop the dialog a frame later, and the reader would see
   * the app flash before being told what went wrong.
   */
  const [authEntry] = useState(() => {
    const code = consumePendingAuthError();
    return {
      error: code ? OAUTH_ERROR_COPY[code] ?? 'That sign-in did not complete. Try again.' : null
    };
  });
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(() => authEntry.error !== null);
  /**
   * Whether the catalogue's filter rail is open as a full-screen sheet on a phone.
   *
   * The rail is `display: none` below 960px — it is a 248px sidebar and a phone has no room
   * for it — which used to make every catalogue filter unreachable on a phone: status,
   * free-tier, provider, all of it. `.mp-rail--mobile-open` has existed in the stylesheet
   * since the rail did, but nothing ever added the class, so the phone layout silently had
   * no filtering at all. This state is that missing switch.
   */
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);

  /**
   * The assistant dock's open state.
   *
   * `assistantFilterApi` — the filter state the assistant reads — arrives from
   * `AssistantFilterBridge`, a child of the filters provider, because a context provider cannot
   * consume its own context and `App` renders the provider. `null` until the bridge's first
   * effect, which both the site context and the `clear_filters` action tolerate.
   */
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);
  const [assistantFilterApi, setAssistantFilterApi] = useState<AssistantFilterApi | null>(null);

  /**
   * A question drafted for the reader, sent to the panel when it opens.
   *
   * Set by "Ask about this model" in the drawer, which knows which family is being viewed. The
   * panel consumes it once and calls back here to clear it, so the next open starts empty.
   */
  const [assistantPrefill, setAssistantPrefill] = useState<string | null>(null);

  /** Draft a question about the open model and open the panel. */
  const handleAskAboutModel = useCallback(() => {
    const family = families.find((entry) => entry.key === selectedFamilyKey);
    if (!family) return;
    setAssistantPrefill(`Is ${family.shortName} the right choice for my use case?`);
    setAssistantOpen(true);
  }, [families, selectedFamilyKey]);

  /**
   * Change tab, and take the phone's filter sheet with it.
   *
   * The sheet is the catalogue's surface: leaving the catalogue is the one moment it must
   * go away, and it goes in the same event that changed the tab rather than in an effect
   * that runs after — a state change caused by the reader is not something to be
   * synchronised with an external system.
   */
  const changeTab = useCallback((tab: TabKey) => {
    setIsFilterSheetOpen(false);
    setActiveTab(tab);
  }, []);

  // The sheet covers the page while open, so Escape is the way out.
  useEffect(() => {
    if (!isFilterSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFilterSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFilterSheetOpen]);
  /** Readings the account holds, for the account popover. `null` until the first answer. */
  const [syncedReadings, setSyncedReadings] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  /**
   * The local measurement service, when one is running.
   *
   * Present under `npm run dev` and `npm run serve`, absent for a static build. Everything that
   * uses it falls back to the in-browser path, so the app behaves the same either way — it just
   * observes more when the service is there.
   */
  const [localService, setLocalService] = useState<LocalServiceInfo>({
    available: false,
    envKeyProviders: [],
    vaultKeyProviders: []
  });

  /**
   * What the server has measured, newest first.
   *
   * Held separately from the catalogue because the two answer different questions. The
   * catalogue carries each listing's own readings; this carries the listings the server measured
   * **at all**, so a listing with no readings of its own can say so and still point at the ones
   * that exist. Without it, an empty chart reads as "nothing has ever been measured".
   */
  const [serverMeasured, setServerMeasured] = useState<ServerMeasuredListing[]>([]);

  /**
   * The keys the header and the batch action render from.
   *
   * Held in state rather than read from storage during render, because the machine vault can now
   * change *underneath* an open page: another browser saves a key, or another tab does. A plain
   * `getUserApiKeys()` in `Header` would be correct on the next render and there would be no
   * reason for one to happen, so the panel would keep reporting "no key" over working keys.
   */
  const [userKeys, setUserKeys] = useState<UserApiKeys>(() => getUserApiKeys());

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
  //
  // The machine key vault is adopted *before* `setLocalService`, not after, and that ordering is
  // load-bearing: `Header`, the playground and `onMeasureAll` render from `userKeys`, so the keys
  // have to be in place by the time the render that follows this state change happens. Adopting
  // afterwards would leave the header reporting "no key" over keys that are already usable, until
  // some unrelated state change happened to re-render it.
  useEffect(() => {
    let cancelled = false;
    detectLocalService().then(async (info) => {
      if (cancelled) return;

      // Reported either way — "absent" is a real answer this app is designed to work with, not a
      // failure the boot screen should hide.
      const keySummary = [
        info.vaultKeyProviders.length > 0 ? `${info.vaultKeyProviders.length} on this machine` : null,
        info.envKeyProviders.length > 0 ? `${info.envKeyProviders.length} in .env` : null
      ]
        .filter(Boolean)
        .join(' · ');

      markBootLine(
        'service',
        info.available ? 'done' : 'unavailable',
        info.available
          ? `online${keySummary ? ` · ${keySummary}` : ' · no keys yet'}`
          : 'not running · probing from the browser'
      );

      if (!info.available) {
        setLocalService(info);
        return;
      }

      console.info(
        `[measurements] local measurement service detected — ${
          info.vaultKeyProviders.length > 0
            ? `${info.vaultKeyProviders.length} machine vault key(s): ${info.vaultKeyProviders.join(', ')}`
            : 'machine vault empty'
        }${info.envKeyProviders.length > 0 ? ` · .env keys for: ${info.envKeyProviders.join(', ')}` : ''}`
      );

      const adopted = await adoptVaultKeys();
      if (cancelled) return;

      if (adopted) {
        setUserKeys(adopted);
        const count = Object.keys(adopted).length;
        console.info(
          `[keys] ${count} key(s) adopted from the machine vault — every browser on this machine shares them`
        );
      }

      setLocalService(info);
    });
    return () => {
      cancelled = true;
    };
  }, [markBootLine]);

  /**
   * Keep this open page in step with the machine vault.
   *
   * Without this, "every browser on this machine has the keys" only held after a reload — save a
   * key in Chrome, switch to the Firefox window that is already open, and it still showed nothing.
   * Cross-tab changes arrive as `storage` events for free; changes made by a *different browser*
   * have no shared channel, so those are polled. See `watchMachineKeys`.
   *
   * The poll is only wired up when the service is actually running — there is nothing to ask
   * otherwise — but the cross-tab listener is always attached, because it works regardless.
   */
  useEffect(
    () => watchMachineKeys(setUserKeys, { pollVault: localService.available }),
    [localService.available]
  );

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

  /**
   * Pull the account's readings into this browser.
   *
   * Merged, never replaced — see `mergeSamples`. `applyStoredSamples` is the same function the
   * boot path uses, so a reading that arrives from the account lands in exactly the same shape as
   * one that survived a reload, and nothing downstream can tell them apart.
   */
  const syncInFlight = useRef(false);
  const syncFromAccount = useCallback(
    async (announce: boolean) => {
      syncInFlight.current = true;
      setIsSyncing(true);
      try {
        const outcome = await restoreMeasurementsFromAccount();
        if (outcome) {
          setModels((prev) => applyStoredSamples(prev, outcome.restored));
          setSyncedReadings(countStoredSamples(outcome.restored));
          if (announce && outcome.addedFromRemote > 0) {
            showToast(
              `Restored ${outcome.addedFromRemote} reading${
                outcome.addedFromRemote === 1 ? '' : 's'
              } from your account.`
            );
          }
        } else {
          setSyncedReadings(countStoredSamples(loadStoredSamples()));
        }
      } catch {
        // The account is optional infrastructure. A failure here must not interrupt measuring,
        // probing or reading the catalogue — so it is reported in the popover and nowhere else.
        setSyncedReadings(null);
      } finally {
        syncInFlight.current = false;
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  const signedInUserId = auth.status === 'signed-in' ? auth.user?.id ?? null : null;

  // Sign-in is the moment the account's readings become this browser's. There is nothing to
  // reset on sign-out: `syncedReadings` is only ever shown for a signed-in user (see the header
  // prop below), so clearing it would be a second source of truth for the same fact.
  useEffect(() => {
    if (!signedInUserId) return;
    // The lint rule below is aimed at effects that set state synchronously and could have derived
    // it during render. This one cannot: the account's readings live on a server, and the only
    // trigger for fetching them is "the identity resolved", which has no render-time equivalent.
    // oxlint-disable-next-line react/set-state-in-effect
    void syncFromAccount(true);
  }, [signedInUserId, syncFromAccount]);

  /**
   * Push after each measurement, debounced.
   *
   * Debounced because a batch run records one reading per model in quick succession, and each
   * one would otherwise rewrite the whole document. Four seconds is longer than a batch takes to
   * settle and shorter than anyone would notice.
   *
   * The `syncInFlight` guard closes a narrow race: a measurement finishing *during* the sign-in
   * restore would push this browser's local-only copy over the account's before the merge has
   * read it, and the merge would then find nothing to restore. The steady-state version of that
   * race is closed inside `pushMeasurements`, which reads the account's copy and writes the
   * union — so an open page can never delete a reading another machine added while it sat there.
   */
  useEffect(() => {
    if (!signedInUserId || measurementRevision === 0) return;

    const timer = window.setTimeout(() => {
      if (syncInFlight.current) return;
      const samples = collectSamples(modelsRef.current);
      void pushMeasurements(samples)
        // The union, not `samples`: the read-back can learn of readings this browser does not
        // hold yet, and the counter is about what the *account* has.
        .then((outcome) => setSyncedReadings(countStoredSamples(outcome.merged)))
        .catch(() => {
          /* best effort — the local copy is still the source of truth */
        });
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [measurementRevision, signedInUserId]);

  // 1. Initial Load: Fetch live OpenRouter worldwide model registry, official incidents, and statuses
  useEffect(() => {
      async function loadRealData() {
        // The gateway round-trip history the server keeps, asked for in parallel with the
        // catalogue so it does not add to the boot time.
        //
        // Without it the chart opens on the single point the browser has just measured — "1
        // reading · too few to summarise" — which reads like the measurement never worked. The
        // server has been probing the same gateways on a schedule for the status page; this is
        // that record, loaded before the live sweep starts adding to it.
        const gatewayHistoryPromise = fetchGatewayHistory();
        // The server's latest verdict on each gateway, asked for in parallel with the history.
        const gatewayStatesPromise = fetchGatewayStates();

        // The catalogue's bulk rows, fetched as a file rather than bundled.
        //
        // These are the rows drafted from the project's own cited snapshots — the OpenRouter
        // registry, the prices DeepInfra, Novita and the Hugging Face router publish on their own
        // endpoints, and the third-party transcriptions LiteLLM and models.dev carry. They come
        // first, so the live registry and the live provider lists that follow can enrich them
        // with facts only a live reading has.
        const catalogueRows = await fetchCatalogueJson();
        setCatalogueFileStatus(catalogueRows.status);
        setCatalogueFileDetail(catalogueRows.detail);
        if (catalogueRows.rows.length > 0) {
          setModels((prev) => {
            const known = new Set(prev.map((m) => m.id));
            return [...prev, ...catalogueRows.rows.filter((m) => !known.has(m.id))];
          });
          markBootLine(
            'catalogue',
            'done',
            `${catalogueRows.rows.length} row(s) · ${catalogueRows.payload?.counts?.models ?? 0} model(s)`
          );
        } else {
          markBootLine(
            'catalogue',
            'unavailable',
            catalogueRows.status === 'ok'
              ? 'the file carried no usable rows'
              : `the file did not load (${catalogueRows.detail ?? catalogueRows.status})`
          );
        }

        // The measured generations the server keeps: time-to-first-token and tokens per second.
        //
        // These cannot come from a ping — they are properties of a generation, so the only way
        // to observe one is to make one. The server makes them on a schedule, for models that
        // are free to call, and the page loads that record next to the reader's own samples.
        const inferenceHistoryPromise = fetchInferenceHistory();

        try {
          // A. Fetch Live Models from OpenRouter Public API
          const liveGlobalModels = await fetchLiveGlobalModels();
          if (liveGlobalModels && liveGlobalModels.length > 0) {
            // Counted against the current catalogue rather than inside the updater: a setState
            // updater must stay pure, because StrictMode invokes it twice.
            const known = new Set(modelsRef.current.map((m) => m.id));
            const added = liveGlobalModels.filter((m) => !known.has(m.id)).length;

            setModels((prev) => {
              // Existing entries are enriched from the registry first, then the unseen listings
              // are appended. The append alone leaves a curated entry's own facts intact but never
              // lets it learn what the registry publishes about the same model; the enrichment
              // fills exactly those registry-sourced fields and nothing a curator typed. Both
              // steps are pure, so StrictMode's double-invoke is harmless.
              const enriched = enrichFromRegistry(prev, liveGlobalModels);
              const existingIds = new Set(enriched.map((m) => m.id));
              const newLiveModels = liveGlobalModels.filter((m) => !existingIds.has(m.id));
              return [...enriched, ...newLiveModels];
            });
            markBootLine('registry', 'done', `${liveGlobalModels.length} listed · ${added} new`);
          } else {
            markBootLine('registry', 'unavailable', 'no response');
          }

        // B. Fill in the models each provider publishes beyond our curated entries. Network
        // discovery covers the providers a browser can read (Google AI Studio ~30, Groq ~15, and
        // the rest); the baked list covers NVIDIA, whose endpoint sends no CORS headers.
        //
        // The discovery is asked *who* unlocked each list as well as what it found, because the
        // catalogue is reader-specific: with a key for a gateway the browser can read that
        // gateway's own `/models` list, so two browsers on the same page legitimately hold
        // different numbers of models. The attribution is what lets the rail say so.
        const discovery = await discoverProviderModelsDetailed(getUserApiKeys(), modelsRef.current);
        const discovered = [...discoverStaticModels(modelsRef.current), ...discovery.models];
        if (discovered.length > 0) {
          console.info(`[discovery] ${discovered.length} additional model(s) listed by their providers`);
          setModels((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            return [...prev, ...discovered.filter((m) => !existingIds.has(m.id))];
          });
          markBootLine(
            'discovery',
            'done',
            discovery.keyedProviders.length > 0
              ? `${discovery.keyedListingIds.length} listed by the providers your keys unlock`
              : `${discovered.length} listed by providers`
          );
        } else {
          // Reachable only with no curated fallback and no reachable provider list. Absence is
          // still the app's normal state for most providers — a browser cannot read most of them.
          markBootLine('discovery', 'unavailable', 'none reachable from here');
        }
        setKeyedListingIds(discovery.keyedListingIds);
        setKeyedProviders(discovery.keyedProviders);

        // The model list is complete here, which is what the grid draws — so this is the point
        // the boot screen has been waiting for. Incidents and status feeds land after it and are
        // allowed to: they are an enrichment that arrives a moment later and changes a status
        // pill, not something the grid is blank without.
        setCatalogueSynced(true);

        // The server's recorded round trips, folded into every listing that uses each gateway.
        //
        // After the appends above, so the registry's hundreds of listings are on the chart too
        // and not only the curated ones.
        const gatewayHistory = await gatewayHistoryPromise;
        if (Object.keys(gatewayHistory).length > 0) {
          setModels((prev) => applyGatewayHistory(prev, gatewayHistory));
        }

        // The server's own verdict on each gateway, folded into every listing it serves.
        //
        // A reader's browser cannot always reach a gateway — some providers block a cross-origin
        // read — and the models on those gateways sat in **Status unknown** while the site had
        // measured them. The verdict names the server and the day, so it is read as what it is:
        // the site's measurement, not a live one from the reader's own machine.
        const gatewayStates = await gatewayStatesPromise;
        if (Object.keys(gatewayStates).length > 0) {
          setModels((prev) => applyGatewayStates(prev, gatewayStates));
        }

        const inferenceHistory = await inferenceHistoryPromise;
        if (Object.keys(inferenceHistory).length > 0) {
          setServerMeasured(summariseServerMeasurements(inferenceHistory));
          setModels((prev) => applyServerInferenceHistory(prev, inferenceHistory));
        }

        // C. Fetch real incidents from every provider that publishes a status feed.
        const liveIncidents = await fetchRealProviderIncidents();
        if (liveIncidents && liveIncidents.length > 0) {
          setIncidents(liveIncidents);
        }

        // C. Apply each provider's officially reported status.
        const providerStatuses = await fetchRealProviderStatuses();
        markBootLine(
          'status',
          Object.keys(providerStatuses).length > 0 ? 'done' : 'unavailable',
          Object.keys(providerStatuses).length > 0
            ? `${Object.keys(providerStatuses).length} provider(s) reporting`
            : 'no feed answered'
        );
        if (Object.keys(providerStatuses).length > 0) {
          setModels((prev) =>
            prev.map((m) => {
              // The feed speaks for the gateway that would serve the request. Looking up the
              // publisher's status here would let Anthropic's feed mark an OpenRouter listing
              // healthy even when OpenRouter itself is unreachable.
              const reported = providerStatuses[servingProviderId(m)];
              if (!reported) return m;
              // The feed reports on the *provider*. It cannot speak for a model the publisher has
              // retired, so it may not overwrite that verdict — the same rule the probe follows.
              if (!mayAdoptProviderStatus(m)) return m;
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
        // A failed sync is not a broken app — the curated catalogue is already on screen. Say so
        // rather than leaving the lines pending, which would read as still loading.
        console.info('Live data sync completed with baseline:', err);
        setBootLines((prev) =>
          prev.map((line) =>
            line.state === 'pending' && line.id !== 'sweep'
              ? { ...line, state: 'unavailable', detail: 'no response' }
              : line
          )
        );
      } finally {
        // Ends the boot screen whether the sync answered or not. The sweep continues afterwards.
        setCatalogueSynced(true);
      }
    }

    loadRealData();
  }, [markBootLine]);

  // 2. Continuous telemetry: sweep every provider gateway **one at a time**.
  //
  // This replaced a round-robin that probed one provider per tick. With 18 providers on a 2.5s
  // tick that was a 45s sweep, so a single gateway needed ~90s to gather the two samples a
  // useful series needs — every card sat on "Not probed" long enough to look broken. The fix at
  // the time was to fire every gateway at once, which finished in under a
  // second but measured the wrong thing: concurrent requests contend for one outbound path, so
  // every gateway waits in the same queue and every gateway reports the same number. Measured
  // over 15 gateways, two in flight was already enough to collapse the spread from 3122ms to
  // 415ms — and to publish a gateway that genuinely takes 2.8s as 390ms. That is what made every
  // provider's reading look identical.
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
        new Set(modelsRef.current.map(servingProviderId))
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
        // Read the clock once, outside the updater: StrictMode invokes an updater twice, and a
        // timestamp taken inside would give the same probe two different positions in the series.
        const at = Date.now();
        setModels((prevModels) => applyProviderProbes(prevModels, { [providerId]: probe }, at));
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
    // Wait for discovery before the first sweep. Starting at mount probed the curated 17
    // gateways, then the registry appended seven more while the progress strip still said
    // "6 of 17" and the deck said 24 — two totals on one screen, neither wrong at the moment it
    // was computed. The list is settled before probing now, so the first sweep has one denominator.
    if (!catalogueSynced) return;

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
  }, [isStreaming, probeAllProviders, catalogueSynced]);

  // Keyboard shortcut listener ('/' to search, 'Esc' to close modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      } else if (e.key === 'Escape') {
        setSelectedFamilyKey(null);
        setIsApiKeyModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /**
   * Keep the URL in step with the view, so anything worth sharing is already a link.
   *
   * `replaceState`, not `pushState`: the URL mirrors what is on screen rather than recording a
   * trail. Pushing would make the back button step through every tab click and every model
   * opened, which is not what a reader expects of a back button on a dashboard.
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Written only when it names something the reader is actually looking at: the open drawer on
    // the catalogue, the model the fallback router is pointed at, or the comparison on the
    // compare tab.
    const model =
      activeTab === 'catalog'
        ? selectedFamily?.referenceOffer.id ?? null
        : activeTab === 'fallbacks'
          ? selectedModelForFallbackId
          : null;

    const query = buildViewQuery({ tab: activeTab, model, compare: compareIds });
    const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    // Compared before writing: `families` is rebuilt on every telemetry publish, so this effect
    // runs far more often than the URL actually changes and an unconditional call would be one
    // history write per probe reading.
    if (next !== current) window.history.replaceState(null, '', next);
  }, [activeTab, selectedFamily, selectedModelForFallbackId, compareIds]);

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

  // Inspect Model Handler — the catalogue opens a model, by family key.
  const handleInspectModel = (familyKey: string) => {
    setSelectedFamilyKey(familyKey);
  };

  /**
   * Open the drawer for whichever model contains a given listing.
   *
   * The fallback router, the playground and the incident banner all name a *listing* — a
   * (model × provider) pair — because that is what they operate on. The drawer opens a model, so
   * the listing has to be resolved to its family first. Returns silently when nothing matches,
   * which happens if the listing was dropped by a catalogue refresh while its card was on screen.
   */
  const handleInspectModelById = useCallback(
    (modelId: string) => {
      const family = families.find((entry) => entry.offers.some((offer) => offer.id === modelId));
      if (family) setSelectedFamilyKey(family.key);
    },
    [families]
  );

  /**
   * Execute one action the assistant took.
   *
   * Every action has already passed the whitelist twice — in the engine, and again in
   * `sanitizeAssistantAction` at the edge of the panel — and this switch is the last, narrowest
   * door: only these four things can happen to the page. Nothing here trusts an id to exist; a
   * stale one resolves to nothing and the drawer simply does not open, which is the honest
   * outcome for "open a model that is not in the catalogue".
   */
  const executeAssistantAction = useCallback(
    (rawAction: unknown) => {
      const action = sanitizeAssistantAction(rawAction);
      if (!action) return;

      switch (action.type) {
        case 'show_model': {
          // A family key and a listing id both resolve, exactly like a deep link does.
          const family =
            families.find((entry) => entry.key === action.modelId) ??
            resolveDeepLinkFamily(action.modelId, families);
          if (family) {
            changeTab('catalog');
            handleInspectModel(family.key);
            void logAssistantEvent({ type: 'suggest_open', modelId: action.modelId });
          }
          break;
        }
        case 'open_tab': {
          if (isTabKey(action.tab)) changeTab(action.tab);
          break;
        }        case 'set_search': {
          changeTab('catalog');
          setSearchQuery(action.query);
          break;
        }
        case 'set_filter': {
          changeTab('catalog');
          assistantFilterApi?.setFilter(action.field, action.value);
          break;
        }
        case 'clear_filters': {
          assistantFilterApi?.clearAllFilters();
          break;
        }
      }
    },
    [families, changeTab, assistantFilterApi]
  );

  /**
   * Log what visitors type into the catalogue search, debounced.
   *
   * Without this, "what users are searching for" would only cover questions asked *inside* the
   * assistant — and most searches on the site never touch it. The debounce keeps a half-typed
   * query from logging four partial strings, and the server rate-limits the endpoint regardless.
   */
  useEffect(() => {
    const query = searchQuery.trim();
    if (query === '') return;
    const timer = window.setTimeout(() => {
      void logAssistantEvent({ type: 'search', query });
    }, SEARCH_LOG_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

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
    // Hoisted for the same reason as the sweep's: a clock read inside a state updater is impure
    // and StrictMode would invoke it twice.
    const at = Date.now();
    setModels((prevModels) =>
      prevModels.map((m) => {
        if (m.id !== modelId) return m;

        // Only a completed round trip contributes a sample, and it is filed as `manual` so it
        // cannot evict the sweep history the chart is mostly about.
        const rttHistory =
          result.latencyMs !== null
            ? appendRttSample(m.metrics.rttHistory, { at, value: result.latencyMs, source: 'manual' })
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
    changeTab('fallbacks');
    setSelectedFamilyKey(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * How many free models are measurable right now, for the Fastest tab's empty state.
   *
   * The same predicate `handleMeasureAll` runs and the same one `Header` puts on its button, so
   * the number beside "Measure N free models" is the set that call would actually measure. It is
   * derived rather than stored: a key added in another tab or a service key appearing mid-session
   * changes it on the next render with no invalidation to remember.
   */
  const measurableFreeCount = useMemo(() => {
    const serviceKeyProviders = [...localService.vaultKeyProviders, ...localService.envKeyProviders];
    const keyedProviders = new Set<ProviderId>([
      ...(Object.keys(userKeys) as ProviderId[]).filter((id) => (userKeys[id] ?? '').trim() !== ''),
      ...serviceKeyProviders
    ]);
    return measurableTargets(models, {
      keyedProviders,
      serviceAvailable: localService.available,
      freeOnly: true
    }).length;
  }, [models, userKeys, localService]);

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
      const apiKey = userKeys[servingProviderId(model)] ?? '';

      // The service is tried first even with no browser key, because it may hold one in `.env`.
      // It also reaches providers the browser cannot read a response from.
      const viaService = await measureModelViaService(model, apiKey);
      const outcome = viaService ?? (await measureModelWithKey(model, userKeys));

      if (outcome.kind === 'measured') {
        setModels((prev) => applyInferenceSample(prev, outcome.sample));
        setMeasurementRevision((n) => n + 1);
      }
      return outcome;
    } finally {
      setMeasuringModelIds((prev) => prev.filter((id) => id !== model.id));
    }
  }, [userKeys]);

  /**
   * Measure every **free** model that has both a usable format and a configured key.
   *
   * Deliberately sequential: these are free tiers, and firing eighteen concurrent inference calls
   * would trip rate limits and produce a wall of spurious failures.
   *
   * Deliberately free-only: the batch runs one real call per model, so sweeping the whole
   * catalogue would spend money on whichever models happen to be paid without the user choosing
   * which. `isFreeToCall` is the gate — an exact published price of zero. The per-model button in
   * the drawer remains for a deliberate paid measurement, where the cost is the user's decision
   * rather than a side effect.
   */
  const handleMeasureAll = useCallback(async () => {
    const keys = userKeys;
    const keyedProviders = new Set<ProviderId>([
      ...(Object.keys(keys) as ProviderId[]).filter((id) => (keys[id] ?? '').trim() !== ''),
      // Both server-side stores count, because the service will spend a key from either. This is
      // also what keeps the count honest in "Session only" mode, where this browser deliberately
      // holds no keys but the machine's vault still makes the model measurable.
      ...localService.envKeyProviders,
      ...localService.vaultKeyProviders
    ]);

    const targets = measurableTargets(modelsRef.current, {
      keyedProviders,
      serviceAvailable: localService.available,
      freeOnly: true
    });

    if (targets.length === 0) {
      showToast(
        'No free model is measurable right now. A model counts as free only when its published price is exactly zero, and it also needs a supported format and a key for the gateway that serves it.'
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
      const outcome = viaService ?? (await measureModelWithKey(model, keys));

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
      `Measured ${measured} free model${measured === 1 ? '' : 's'} with real calls` +
        (failed > 0
          ? ` — ${failed} could not be measured${firstFailure ? `. First reason: ${firstFailure.slice(0, 160)}` : '.'}`
          : '.')
    );
  }, [showToast, localService, userKeys]);

  /** Total real measurements held, so the header can show they are being kept. */
  const measurementCount = models.reduce(
    (total, model) => total + (model.metrics.inferenceSamples?.length ?? 0),
    0
  );

  /**
   * What the assistant can see of the page, built at render and sent at ask time.
   *
   * Declared here, after its last dependency (`measurementCount`), because a `useMemo`'s
   * dependency array is evaluated during the render it runs in — referencing a `const` declared
   * further down the component is a TDZ error on the *first* render, not merely a lint warning.
   * The filters arrive from the bridge; everything else is state `App` already owns. The previewed
   * model is the family's recommended offer — the same card the reader is looking at, so "this
   * model" resolves to the same thing for both of them.
   */
  const assistantSiteContext = useMemo(
    () =>
      buildSiteContext({
        tab: activeTab,
        searchQuery,
        filters: (assistantFilterApi?.snapshot ?? {}) as SiteContextFilters,
        previewedModel: selectedFamily?.referenceOffer ?? null,
        visibleModelCount: families.length,
        measurementCount,
        incidents,
        modelStatuses: models.map((model) => model.status)
      }),
    [
      activeTab,
      searchQuery,
      assistantFilterApi,
      selectedFamily,
      families.length,
      measurementCount,
      incidents,
      models
    ]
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

  // A legal or trust page replaces the whole shell — see the `legalSlug` declaration.
  // Placed after the last hook so hook order is untouched, and before the main return
  // so the app does not mount a catalog sweep behind a policy page.
  if (legalSlug) {
    return <LegalPage slug={legalSlug} />;
  }

  // The billing page replaces the dashboard shell when the path is /billing.
  if (isBilling) {
    return (
      <div className="mp-shell mp-shell--no-rail">
        <Header
          models={models}
          activeTab={activeTab}
          setActiveTab={changeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenApiKeys={() => setIsApiKeyModalOpen(true)}
          onOpenAssistant={() => setAssistantOpen(true)}
          onRefreshTelemetry={handleRefreshTelemetry}
          isRefreshing={isRefreshingTelemetry}
          isStreaming={isStreaming}
          onToggleStreaming={() => setIsStreaming((prev) => !prev)}
          onMeasureAll={handleMeasureAll}
          isMeasuringAll={isMeasuringAll}
          measurementCount={measurementCount}
          keys={userKeys}
          localService={localService}
          sweepCadenceMs={sweepCadenceMs}
          catalogueReady={catalogueSynced}
          account={{
            status: auth.status,
            user: auth.user,
            syncedCount: signedInUserId ? syncedReadings : null,
            syncing: isSyncing,
            onSignIn: () => setIsAuthOpen(true),
            onSignOut: () => {
              void auth.signOut();
              showToast('Signed out. Readings stay on this machine.');
            },
            onSyncNow: () => void syncFromAccount(true),
            onAccountDeleted: () => {
              void auth.signOut();
              setSyncedReadings(null);
              showToast('Account deleted. Everything in it has been erased.');
            }
          }}
        />
        <main id="main-content" className="mp-shell__main" tabIndex={-1}>
          <BillingPage
            onSignIn={() => setIsAuthOpen(true)}
            onBack={() => {
              // Navigate back to /app without a full reload
              window.history.pushState(null, '', APP_PATH);
              setIsBilling(false);
            }}
          />
        </main>
        <BootScreen
          visible={booting}
          lines={bootLines}
          onSkip={() => setBootSkipped(true)}
        />
      </div>
    );
  }

  return (
    <>
    <div
      className={`mp-shell ${booting ? 'mp-shell--booting' : ''} ${
        activeTab === 'catalog' ? '' : 'mp-shell--no-rail'
      }`}
    >
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Global Navigation Header (thin, flat) */}
      <Header
        models={models}
        activeTab={activeTab}
        setActiveTab={changeTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenApiKeys={() => setIsApiKeyModalOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onRefreshTelemetry={handleRefreshTelemetry}
        isRefreshing={isRefreshingTelemetry}
        isStreaming={isStreaming}
        onToggleStreaming={() => setIsStreaming((prev) => !prev)}
        onMeasureAll={handleMeasureAll}
        isMeasuringAll={isMeasuringAll}
        measurementCount={measurementCount}
        keys={userKeys}
        localService={localService}
        sweepCadenceMs={sweepCadenceMs}
        catalogueReady={catalogueSynced}
        account={{
          status: auth.status,
          user: auth.user,
          syncedCount: signedInUserId ? syncedReadings : null,
          syncing: isSyncing,
          onSignIn: () => setIsAuthOpen(true),
          onSignOut: () => {
            void auth.signOut();
            setSubscription(null);
            setSubscriptionLoaded(false);
            // Said out loud, because signing out does not delete anything — a reader who thinks
            // it does will hesitate to press it.
            showToast('Signed out. Readings stay on this machine.');
          },
          onSyncNow: () => void syncFromAccount(true),
          onAccountDeleted: () => {
            // The server erased the account, so the session is gone with it. Signing out
            // locally is what clears the app's signed-in state; the readings themselves live
            // in this browser and were never on the server, so they are left alone.
            void auth.signOut();
            setSubscription(null);
            setSubscriptionLoaded(false);
            setSyncedReadings(null);
            showToast('Account deleted. Everything in it has been erased.');
          },
          planName: subscription?.plan_name ?? null,
          isPro: subscription?.plan_id === 'pro' && subscription?.status === 'active',
          onOpenBilling: () => {
            // Navigate to /billing without a full reload
            window.history.pushState(null, '', '/billing');
            setIsBilling(true);
          }
        }}
      />

      {/* Catalogue filter state.
          Must sit above BOTH catalogue surfaces. The rail and the grid are two sibling
          `<ModelCatalog>` instances, so state owned inside either one is invisible to the
          other — which is why the rail used to highlight a filter while the grid ignored it.
          A context provider renders no DOM, so the shell's grid layout is unaffected. */}
      <CatalogFiltersProvider searchQuery={searchQuery}>
        {/* Side rail — filters for the active tab. Only Catalog has filters today.
            On a phone the same markup is a full-screen sheet, opened by the toolbar's
            Filters button and closed by its own button or the Escape key — see the
            `.mp-rail--mobile-open` rules in dashboard.css. */}
        <aside
          className={`mp-shell__rail${isFilterSheetOpen ? ' mp-rail--mobile-open' : ''}`}
          aria-label="Filters"
        >
          {/* Hidden on desktop by rule, so it never appears beside the static rail. */}
          <button
            type="button"
            className="mp-rail__close"
            onClick={() => setIsFilterSheetOpen(false)}
            aria-label="Close filters"
          >
            <X size={13} />
            Close
          </button>
          {activeTab === 'catalog' && (
            <ModelCatalog
              families={families}
              searchQuery={searchQuery}
              variant="rail"
              keyedCatalogue={keyedCatalogue}
              cataloguePending={!catalogueSynced}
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

          {/*
            The command deck — claim, four counters, and one entry per gateway.

            It sits above the outage banner on purpose. The banner is 344px when expanded and it
            used to be the first thing on screen on every tab, so a visitor arriving during an
            incident met a red alert before they met the product. The deck states what the app is
            and shows the live readings that justify believing it; the outage is still one line
            below it, and still one click from its full diagnostic.

            Skipped on the changelog, which is a document rather than a live surface.
          */}
          {activeTab !== 'changelog' && (
            <CommandDeck
              models={models}
              modelCount={currentModelCount}
              measurementCount={measurementCount}
              sweepCadenceMs={sweepCadenceMs}
              isStreaming={isStreaming}
              localService={localService}
              catalogueReady={catalogueSynced}
              onOpenSample={() => setIsSampleOpen(true)}
            />
          )}

          {/* Outage banner */}
          <IncidentBanner
            incidents={incidents}
            models={models}
            onSelectFallback={handleSelectFallback}
            onOpenModelDetail={handleInspectModelById}
          />

          {/*
            The catalogue file did not load.

            It sits directly under the deck because the deck is where the count is: a reader who
            sees "676 models" there has to be told that the catalogue was not served, or the
            number reads as a catalogue that lost half its models.
          */}
          {catalogueFileNotice && activeTab !== 'changelog' && (
            <div role="status" className="mp-catalogue-warning">
              <AlertTriangle size={14} aria-hidden="true" />
              <span>{catalogueFileNotice}</span>
            </div>
          )}

          {/* Keyed on the tab so every switch mounts a fresh panel and plays the entry
              animation — Apple's tab change is a cross-fade, not an instant swap. The key is
              what makes it run: without it React reuses the node and nothing plays. */}
          <div className="mp-tab-panel" key={activeTab}>
          {activeTab === 'catalog' && (
            <ModelCatalog
              families={families}
              searchQuery={searchQuery}
              variant="main"
              firstSweepProgress={firstSweepProgress}
              sortFrozen={sweepProgress !== null}
              keyedCatalogue={keyedCatalogue}
              cataloguePending={!catalogueSynced}
              onOpenFilters={() => setIsFilterSheetOpen(true)}
              onInspectModel={handleInspectModel}
              onCopyConfig={handleCopyConfig}
              onFallbackClick={handleSelectFallback}
              onProbeResult={handleProbeResult}
            />
          )}

          {activeTab === 'fallbacks' && (
            <DeferredPanel label="the fallback generator">
              <FallbackGenerator
                models={models}
                selectedModelId={selectedModelForFallbackId}
                onSelectModel={setSelectedModelForFallbackId}
                onInspectModel={handleInspectModelById}
              />
            </DeferredPanel>
          )}

          {activeTab === 'playground' && (
            <DeferredPanel label="the playground">
              <LivePlayground
                models={models}
                userKeys={userKeys}
                onOpenModelDetail={handleInspectModelById}
                onOpenApiKeys={() => setIsApiKeyModalOpen(true)}
              />
            </DeferredPanel>
          )}

          {activeTab === 'quota' && (
            <DeferredPanel label="the quota calculator">
              <QuotaCalculator models={models} />
            </DeferredPanel>
          )}

          {activeTab === 'watchlist' && (
            <DeferredPanel label="your watchlist">
              <WatchlistPanel
                signedIn={Boolean(auth.user)}
                onSignIn={() => setIsAuthOpen(true)}
              />
            </DeferredPanel>
          )}

          {activeTab === 'stack' && (
            <DeferredPanel label="your stack">
              <StackPanel
                signedIn={Boolean(auth.user)}
                onSignIn={() => setIsAuthOpen(true)}
              />
            </DeferredPanel>
          )}

          {activeTab === 'compare' && (
            <DeferredPanel label="the comparison table">
              <ModelCompare
                models={models}
                compareIds={compareIds}
                onChange={setCompareIds}
                onInspectModel={handleInspectModelById}
              />
            </DeferredPanel>
          )}

          {activeTab === 'fastest' && (
            <FastestModels
              models={models}
              onInspectModel={handleInspectModelById}
              onMeasureAll={handleMeasureAll}
              isMeasuringAll={isMeasuringAll}
              measurableCount={measurableFreeCount}
            />
          )}

          {activeTab === 'changelog' && (
            <CatalogueChangelog />
          )}
          </div>

          <div className="mp-app__community-decision">
            <CommunityDecisionWidget />
          </div>

          {/* App-level footer */}
          <footer className="mp-footer">
            <div className="mp-footer__meta">
              <span className="mp-footer__meta-dot" aria-hidden="true" />
              <strong style={{ color: 'var(--text-primary)' }}>AI Model Pulse</strong>
              <span>— Real-time AI model & provider health intelligence</span>
            </div>
            <div className="mp-footer__meta">
              <span>
                Provider gateways monitored: {new Set(models.map(servingProviderId)).size}
              </span>
              <span>·</span>
              <span>
                Probing from the {localService.available ? 'local service' : 'browser'}
              </span>
              <span>·</span>
              <a
                href={FEEDBACK_URL}
                target="_blank"
                rel="noreferrer"
                className="mp-footer__link"
                title="Open an issue — a wrong measurement or a provider outage you spotted is exactly what this is for"
              >
                Give feedback / report an outage
              </a>
              <span>·</span>
              <span>Zero-Cost Free Tier Optimized</span>
            </div>
            {/* The legal and trust pages. Same paths the prerender script writes as
                static documents, so a crawler and a browser read the same policy. */}
            <div className="mp-footer__meta mp-footer__legal">
              {LEGAL_PAGE_SLUGS.map((slug) => (
                <a key={slug} href={legalPagePath(slug)} className="mp-footer__link">
                  {LEGAL_PAGES[slug].navLabel}
                </a>
              ))}
            </div>
          </footer>
        </main>

        {/* The assistant's two mounts, both inside the filters provider.

            The bridge is how `App` sees (and clears) the provider-owned filters — a context
            provider cannot consume its own context. The panel is inside for the same reason it is
            fixed-position: it must be able to read the same filter state the grid filters on.
            Together they are the only reason the assistant can say "provider: Groq, free tier
            only" and mean exactly what the reader sees. */}
        <AssistantFilterBridge onApi={setAssistantFilterApi} />
        <DeferredPanel label="the assistant">
          <AssistantPanel
            open={assistantOpen}
            onClose={() => {
              setAssistantOpen(false);
              // Clearing the prefill on close is what makes "ask about this model" repeatable: the
              // panel adopts a prefill once per distinct string, and without this the second ask
              // about the same model would arrive as an empty box.
              setAssistantPrefill(null);
            }}
            siteContext={assistantSiteContext}
            onAction={executeAssistantAction}
            prefill={assistantPrefill}
          />
        </DeferredPanel>
      </CatalogFiltersProvider>

      {/* Model Detail Drawer (right side, replaces the modal) */}
      {selectedFamily && (
        <DeferredPanel label="the model detail">
          <ModelDetailModal
            key={selectedFamily.key}
            family={selectedFamily}
            families={families}
            onClose={() => setSelectedFamilyKey(null)}
            onSelectFallback={handleSelectFallback}
            onProbeResult={handleProbeResult}
            onMeasureModel={handleMeasureModel}
            isMeasuring={measuringModelIds.some((id) =>
              selectedFamily.offers.some((offer) => offer.id === id)
            )}
            localServiceAvailable={localService.available}
            userKeys={userKeys}
            serverMeasured={serverMeasured}
            onAskAboutModel={handleAskAboutModel}
          />
        </DeferredPanel>
      )}

      {/* A sealed, clearly labelled preview for first-time readers. It never writes into
          `models`, the measurement store or the catalogue. */}
      <SampleMeasurementModal
        isOpen={isSampleOpen}
        models={models}
        onClose={() => setIsSampleOpen(false)}
        onOpenApiKeys={() => {
          setIsSampleOpen(false);
          setIsApiKeyModalOpen(true);
        }}
      />

      {/* API Key Settings Modal (kept as centered modal — task-oriented) */}
      <ApiKeyManagerModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        serviceAvailable={localService.available}
        // A `storage` event does not fire in the tab that wrote, so this tab's own save has to
        // report back or the header would keep showing the previous key set until a reload.
        onSaved={() => setUserKeys(getUserApiKeys())}
      />

      {/* Account dialog. Mounted only while open: it owns a form, a countdown and a focus trap,
          and none of that should exist behind a closed dialog. */}
      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onSignedIn={(session) => {
            auth.signIn(session);
            setIsAuthOpen(false);
          }}
          googleEnabled={auth.googleEnabled}
          githubEnabled={auth.githubEnabled}
          microsoftEnabled={auth.microsoftEnabled}
          initialError={authEntry.error}
        />
      )}
    </div>

    {/*
      The boot screen, rendered last so it sits above everything it is covering.

      It stays mounted through its own exit animation — `visible` going false starts the
      transformation rather than unmounting it — and then removes itself. The shell underneath is
      real and fully rendered the entire time; only its opacity is held back, so the header's brand
      mark exists to be measured and flown into.
    */}
    <BootScreen
      visible={booting}
      lines={bootLines}
      onSkip={() => setBootSkipped(true)}
    />
    </>
  );
}

export default App;
