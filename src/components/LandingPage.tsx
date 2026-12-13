import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCheck2,
  GitBranch,
  KeyRound,
  Radio,
  ShieldCheck,
  Terminal
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { CommunityDecisionWidget } from './CommunityDecisionWidget';
import { LiveGatewayProof } from './LiveGatewayProof';
import {
  LANDING_AUTO_OPEN_MS,
  LANDING_HANDOFF_MS,
  LANDING_REDUCED_HANDOFF_MS,
  LandingAutoOpen
} from './LandingAutoOpen';
import './LandingPage.css';
import { MODELS_DATA } from '../data/modelsData';
import { groupModelsIntoFamilies } from '../services/modelIdentity';
import { formatMoney, contextWindowLabel, rateLimitLabel } from '../services/metricSelectors';
import { legalPagePath } from '../data/legalPages';
import { BEST_TOPICS, bestPagePath } from '../data/directoryPages';
import { isCrawler, isTimerHoldRequested, markLandingVisited } from '../services/landingVisit';
import { APP_PATH } from '../services/siteRoutes';
import { generateDropinConfig } from '../services/fallbackRouter';
import { catalogueFreshness } from '../services/catalogueFreshness';

/**
 * The worked failover example shown below the hero.
 *
 * It is deliberately fixed rather than "the cheapest three models": a landing page that reshuffles
 * its proof whenever the catalogue changes cannot be reviewed, and a chain chosen by the static
 * seed's frozen health would be a recommendation the page cannot stand behind. These three are
 * catalogue facts; the copy says the live router re-ranks against current health.
 *
 * The config itself is not written out here. It is rendered by `generateDropinConfig`, the same
 * function the app's copy button uses, so the example cannot drift from the real output.
 */
const FAILOVER_EXAMPLE = {
  primaryId: 'gemini-3.8-flash',
  fallbackIds: ['deepseek-flash', 'claude-haiku-5-5']
} as const;

const CONFIG_FORMAT_COUNT = 7;

interface LandingPageProps {
  /**
   * Test seam for the timed handoff. Production leaves this at `LANDING_AUTO_OPEN_MS`; the
   * component test shortens it so the whole transition can run under fake timers.
   */
  autoOpenMs?: number;
  /** Test seam for navigation. Production uses `window.location.replace`. */
  onNavigate?: (path: string) => void;
}

/**
 * The landing page at `/`.
 *
 * It exists because `/` used to be the app, and the app opens with a boot log, a status panel
 * and a ranked catalogue. That is the right first screen for someone who already knows what the
 * product does; it is the wrong first screen for everyone else. This page answers three
 * questions above the fold — what it is, why the numbers are credible, and where to start — and
 * then hands the reader to `/app`.
 *
 * The product preview is a live probe, not a bitmap screenshot. A static image of a dashboard
 * is stale the moment a provider changes; the same panel drawn from the real probe service is
 * true when it is read. Anything that has not answered is an em dash, including on this page.
 *
 * A first visit is also timed. The strip under the nav gives the reader a pauseable deadline,
 * then the page fades into the dashboard rather than leaving them on a marketing page when they
 * came to use the product. Returning visitors never see this page at all — `main.tsx` sends them
 * straight to `/app` before React mounts.
 */
export function LandingPage({
  autoOpenMs = LANDING_AUTO_OPEN_MS,
  onNavigate
}: LandingPageProps = {}) {
  // Every visit starts the handoff immediately, including a deliberate replay with `?intro=1`.
  // Requiring a Resume press just to begin the normal first-visit flow was the wrong default.
  // `?hold=1` remains as an explicit audit-only pause so Lighthouse and screenshots do not
  // navigate mid-run.
  const [startPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    // A crawler is not handed off at all. It would land on `/app`, which is `noindex`, and
    // index nothing — so the site would look empty to a search engine. It stays on the
    // landing, reads the same page a reader does, and the response headers point it at the
    // canonical URL. The page it gets is identical; only the redirect is withheld.
    if (isCrawler()) return true;
    return isTimerHoldRequested(window.location.search);
  });

  // The static boot frame in index.html exists to cover the app's startup. The landing does not
  // boot anything, so it removes the frame once it has painted. Until then the branded frame is
  // the first frame — the same handover the app performs, minus the startup log.
  useEffect(() => {
    document.getElementById('mp-boot-static')?.remove();
  }, []);

  // Mark the visit as soon as the landing is actually shown. A visitor who leaves without
  // waiting for the timer still does not need the same introduction next time.
  useEffect(() => {
    markLandingVisited();
  }, []);

  const [leaving, setLeaving] = useState(false);
  const leavingRef = useRef(false);
  const navigationTimerRef = useRef<number | null>(null);

  const beginHandoff = useCallback(() => {
    // The timer and an impatient click can both reach here. Navigation must happen once.
    if (leavingRef.current) return;
    leavingRef.current = true;
    markLandingVisited();
    setLeaving(true);

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduced ? LANDING_REDUCED_HANDOFF_MS : LANDING_HANDOFF_MS;

    navigationTimerRef.current = window.setTimeout(() => {
      // `replace`, not `assign`: the timed landing must not become a history entry that bounces
      // a returning visitor forward every time they press Back.
      if (onNavigate) onNavigate(APP_PATH);
      else window.location.replace(APP_PATH);
    }, delay);
  }, [onNavigate]);

  useEffect(
    () => () => {
      if (navigationTimerRef.current !== null) {
        window.clearTimeout(navigationTimerRef.current);
      }
    },
    []
  );

  const catalogue = useMemo(() => {
    const families = groupModelsIntoFamilies(MODELS_DATA);
    const gateways = new Set(MODELS_DATA.map((model) => model.providerId)).size;
    const proofFamily =
      families.find((family) => family.key === 'claudesonnet55') ??
      families.find((family) => family.lifecycle === 'active') ??
      families[0];

    // The failover example is built from the catalogue rows, not from a hard-coded snippet, so a
    // renamed model id fails the landing test rather than shipping a config that no longer exists.
    const primary = MODELS_DATA.find((model) => model.id === FAILOVER_EXAMPLE.primaryId);
    const fallbacks = FAILOVER_EXAMPLE.fallbackIds
      .map((id) => MODELS_DATA.find((model) => model.id === id))
      .filter((model): model is NonNullable<typeof model> => model !== undefined);

    return {
      familyCount: families.length,
      gatewayCount: gateways,
      proofOffer: proofFamily?.referenceOffer ?? null,
      newestCheck: catalogueFreshness(MODELS_DATA).newestChecked,
      failoverExample:
        primary && fallbacks.length === FAILOVER_EXAMPLE.fallbackIds.length
          ? {
              primary,
              fallbacks,
              config: generateDropinConfig(primary, 'openai', fallbacks)
            }
          : null
    };
  }, []);

  const offer = catalogue.proofOffer;
  const hasPublishedPrice =
    offer?.pricing.inputPerMillion !== undefined || offer?.pricing.outputPerMillion !== undefined;

  return (
    <div className={`mp-landing${leaving ? ' mp-landing--leaving' : ''}`}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <header className="mp-landing__nav">
        <div className="mp-landing__nav-inner">
          <a href="/" className="mp-landing__brand" aria-label="AI Model Pulse home">
            <BrandMark size={30} />
            <span className="mp-landing__brand-name">
              <strong>AI Model Pulse</strong>
            </span>
          </a>

          <nav className="mp-landing__nav-links" aria-label="Primary">
            <a href={APP_PATH}>Catalogue</a>
            <a href={`${APP_PATH}?tab=compare`}>Compare</a>
            <a href="#how-it-works">How it works</a>
            <a href={legalPagePath('methodology')}>Methodology</a>
          </nav>

          <a href={APP_PATH} className="mp-btn mp-btn--primary mp-landing__nav-cta">
            Open dashboard
            <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>

        <LandingAutoOpen
          durationMs={autoOpenMs}
          startPaused={startPaused}
          leaving={leaving}
          onExpire={beginHandoff}
        />
      </header>

      <main id="main-content">
        <section className="mp-landing__hero" aria-labelledby="landing-title">
          <div className="mp-landing__copy">
            <p className="mp-landing__eyebrow">
              <span className="mp-landing__eyebrow-dot" aria-hidden="true" />
              Personal AI model observability
            </p>

            <h1 id="landing-title" className="mp-landing__headline">
              <span>Your models.</span>
              <span>Your keys.</span>
              <em>Real numbers.</em>
            </h1>

            <p className="mp-landing__lede">
              Measure real latency, throughput and cost from your machine, with your own keys.
              Ship a fallback config before the next outage costs you.
            </p>

            <div className="mp-landing__actions">
              <a href={`${APP_PATH}?tab=playground`} className="mp-btn mp-btn--primary mp-landing__action">
                <KeyRound size={15} aria-hidden="true" />
                Measure a model
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href="#live-status" className="mp-btn mp-landing__action">
                <Radio size={15} aria-hidden="true" />
                See live status
              </a>
              <a href={APP_PATH} className="mp-landing__text-link">
                Explore the catalogue
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>

            <p className="mp-landing__fineprint">
              <ShieldCheck size={14} aria-hidden="true" />
              No account required. Keys stay on your machine, never through our proxy.
            </p>

            {/* The scale proof belongs above the fold. The same three numbers appear again in
                "How it works"; here they answer "is this thing real?" before the reader scrolls. */}
            <p className="mp-landing__proof">
              <strong>{catalogue.gatewayCount}</strong> provider gateways
              <span aria-hidden="true">·</span>
              <strong>{catalogue.familyCount}</strong> model families
              <span aria-hidden="true">·</span>
              <strong>{CONFIG_FORMAT_COUNT}</strong> config formats
              {catalogue.newestCheck && (
                <>
                  <span aria-hidden="true">·</span>
                  newest catalogue check{' '}
                  <time dateTime={catalogue.newestCheck}>{catalogue.newestCheck}</time>
                </>
              )}
            </p>
          </div>

          <div className="mp-landing__visual" id="live-status">
            <div className="mp-landing__window">
              <div className="mp-landing__window-bar">
                <span className="mp-landing__window-brand">
                  <BrandMark size={20} />
                  AI Model Pulse
                </span>
                <span className="mp-landing__window-live">
                  <span className="mp-status-dot mp-status-dot--pulse mp-status-dot--live" aria-hidden="true" />
                  Live probe
                </span>
              </div>

              <div className="mp-landing__window-body">
                <div className="mp-landing__probe-head">
                  <p className="mp-landing__probe-kicker">From this browser, right now</p>
                  <p className="mp-landing__probe-title">Which gateways are answering?</p>
                  <p className="mp-landing__probe-sub">
                    Real HTTP round trips, probed one at a time — the same measurement the dashboard
                    takes.
                  </p>
                </div>

                <LiveGatewayProof />

                {offer && (
                  <div className="mp-landing__record">
                    <div className="mp-landing__record-head">
                      <span className="mp-landing__record-label">Catalogue record</span>
                      <span className="mp-landing__record-verified">
                        Checked {offer.lastVerified ?? 'not dated'}
                      </span>
                    </div>
                    <div className="mp-landing__record-title">
                      <strong>{offer.shortName}</strong>
                      <span>{offer.providerName}</span>
                    </div>
                    <dl className="mp-landing__record-grid">
                      <div>
                        <dt>Input</dt>
                        <dd>
                          {offer.pricing.inputPerMillion === undefined
                            ? '—'
                            : formatMoney(offer.pricing.inputPerMillion)}
                          <span>/1M</span>
                        </dd>
                      </div>
                      <div>
                        <dt>Output</dt>
                        <dd>
                          {offer.pricing.outputPerMillion === undefined
                            ? '—'
                            : formatMoney(offer.pricing.outputPerMillion)}
                          <span>/1M</span>
                        </dd>
                      </div>
                      <div>
                        <dt>Context</dt>
                        <dd>{contextWindowLabel(offer, 'exact')}</dd>
                      </div>
                      <div>
                        <dt>Limits</dt>
                        <dd>{rateLimitLabel(offer)}</dd>
                      </div>
                    </dl>
                    <p className="mp-landing__record-note">
                      {hasPublishedPrice
                        ? 'A catalogue figure with its source, not a live quote. The app links to the publisher.'
                        : 'No published price is recorded, so the app shows an absence rather than a zero.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <p className="mp-landing__visual-caption">
              A live probe, not a static screenshot. Every reading is observed here or drawn as an
              em dash.
            </p>
          </div>
        </section>

        {/* The wedge, shown rather than described: an outage produces a config, not a chart.
            The link goes to the real router; the snippet is a labelled, catalogue-derived
            example so a reader can see the artefact before trusting it with a key. */}
        {catalogue.failoverExample && (
          <section className="mp-landing__config mp-reveal" aria-labelledby="config-title">
            <div className="mp-landing__section-head">
              <p className="mp-landing__eyebrow">Fallback routing</p>
              <h2 id="config-title">The outage answer is a config you can paste.</h2>
              <p>
                When a provider fails, the router ranks the alternatives and renders one file for
                the SDK, editor or proxy you already use. This worked example is generated by the
                same renderer: <strong>{catalogue.failoverExample.primary.shortName}</strong> first,
                with {catalogue.failoverExample.fallbacks.map((model) => model.shortName).join(' and ')}{' '}
                behind it. The live chain is re-ranked against current health, so read this as an
                illustration rather than a recommendation.
              </p>
            </div>

            <div className="mp-landing__window mp-landing__config-window">
              <div className="mp-landing__window-bar">
                <span className="mp-landing__config-file">
                  <Terminal size={14} aria-hidden="true" />
                  config.json
                </span>
                <span className="mp-landing__config-tag">Worked example</span>
              </div>

              <pre className="mp-landing__config-code">
                <code>{catalogue.failoverExample.config}</code>
              </pre>

              <div className="mp-landing__config-foot">
                <a
                  href={`${APP_PATH}?tab=fallbacks`}
                  className="mp-btn mp-btn--primary mp-landing__action"
                >
                  Open the fallback router
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
                <span>
                  Also emits litellm, Cursor, Continue, Cline, Python and curl — {CONFIG_FORMAT_COUNT}{' '}
                  formats in all.
                </span>
              </div>
            </div>
          </section>
        )}

        <section className="mp-landing__decision" aria-label="Choose the next AI Model Pulse topic">
          <CommunityDecisionWidget />
        </section>

        <section className="mp-landing__trust mp-reveal" aria-label="What the numbers mean">
          <ul>
            <li>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                <strong>Measured or explicitly unknown</strong>
                <small>No estimated latency, throughput or uptime.</small>
              </span>
            </li>
            <li>
              <KeyRound size={16} aria-hidden="true" />
              <span>
                <strong>Your keys stay yours</strong>
                <small>No proxy in the middle of your provider calls.</small>
              </span>
            </li>
            <li>
              <FileCheck2 size={16} aria-hidden="true" />
              <span>
                <strong>Every figure carries its source</strong>
                <small>Publisher links, or a visible absence.</small>
              </span>
            </li>
            <li>
              <GitBranch size={16} aria-hidden="true" />
              <span>
                <strong>Retired models are never recommended</strong>
                <small>Lifecycle status is part of the ranking, not a footnote.</small>
              </span>
            </li>
            <li>
              <Activity size={16} aria-hidden="true" />
              <span>
                <strong>What this build cannot measure, published</strong>
                <small>
                  The status page lists every instrument, its coverage, and each provider&rsquo;s
                  own words when it refused a call.{' '}
                  <a href="/status#instrumentation">Read it</a>.
                </small>
              </span>
            </li>
          </ul>
        </section>

        <section className="mp-landing__how mp-reveal" id="how-it-works" aria-labelledby="how-title">
          <div className="mp-landing__section-head">
            <p className="mp-landing__eyebrow">How it works</p>
            <h2 id="how-title">From a key to a routing decision.</h2>
            <p>
              No SDK to install and no traffic to route through us. The measurement happens where
              your calls happen.
            </p>
          </div>

          <ol className="mp-landing__steps">
            <li>
              <span className="mp-landing__step-number">01</span>
              <span className="mp-landing__step-icon">
                <KeyRound size={18} aria-hidden="true" />
              </span>
              <h3>Add your key</h3>
              <p>
                Paste a provider key once. It stays in this browser or the local vault — never
                through an AI Model Pulse proxy.
              </p>
            </li>
            <li>
              <span className="mp-landing__step-number">02</span>
              <span className="mp-landing__step-icon">
                <Radio size={18} aria-hidden="true" />
              </span>
              <h3>Measure what answers</h3>
              <p>
                Probe each gateway one at a time and run real inference calls. Latency, TTFT and
                throughput are observed; anything else is an em dash.
              </p>
            </li>
            <li>
              <span className="mp-landing__step-number">03</span>
              <span className="mp-landing__step-icon">
                <GitBranch size={18} aria-hidden="true" />
              </span>
              <h3>Route around failure</h3>
              <p>
                Pick a fallback chain and copy a drop-in config for the SDK, editor or gateway you
                already use.
              </p>
            </li>
          </ol>

          <ul className="mp-landing__counts" aria-label="Catalogue scope">
            <li>
              <strong>{catalogue.gatewayCount}</strong>
              <span>provider gateways in the curated catalogue</span>
            </li>
            <li>
              <strong>{catalogue.familyCount}</strong>
              <span>model families with lifecycle status</span>
            </li>
            <li>
              <strong>{CONFIG_FORMAT_COUNT}</strong>
              <span>drop-in config formats</span>
            </li>
          </ul>
        </section>

        <section className="mp-landing__closing mp-reveal" aria-labelledby="closing-title">
          <div>
            <p className="mp-landing__eyebrow">
              <Check size={13} aria-hidden="true" />
              No account required to start
            </p>
            <h2 id="closing-title">Stop guessing which model is up.</h2>
            <p>Measure yours, then route around the next outage.</p>
          </div>
          <a href={APP_PATH} className="mp-btn mp-btn--primary mp-landing__action">
            Open the dashboard
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </section>
      </main>

      <footer className="mp-landing__footer">
        <div className="mp-landing__footer-inner">
          <div className="mp-landing__footer-brand">
            <span className="mp-landing__brand">
              <BrandMark size={26} />
              <span className="mp-landing__brand-name">
                <strong>AI Model Pulse</strong>
              </span>
            </span>
            <p>Personal AI model observability. Measure yours, not someone else's test rig.</p>
          </div>

          <nav className="mp-landing__footer-nav" aria-label="Footer">
            <div>
              <span>Product</span>
              <a href={APP_PATH}>Catalogue</a>
              <a href={`${APP_PATH}?tab=compare`}>Compare</a>
              <a href={`${APP_PATH}?tab=fastest`}>Fastest models</a>
              <a href={`${APP_PATH}?tab=changelog`}>Changelog</a>
            </div>
            <div>
              <span>Best models</span>
              {BEST_TOPICS.map((topic) => (
                <a key={topic.slug} href={bestPagePath(topic.slug)}>
                  {topic.navLabel}
                </a>
              ))}
              <a href="/deprecations">Deprecation radar</a>
              <a href="/free-tiers">Free-tier index</a>
              <a href="/price-index">Price index</a>
              <a href="/audit">Publisher audit</a>
              <a href="/status">Provider status</a>
              <a href="/api">API plan</a>
            </div>
            <div>
              <span>Trust</span>
              <a href={legalPagePath('methodology')}>Methodology</a>
              <a href={legalPagePath('privacy')}>Privacy</a>
              <a href={legalPagePath('terms')}>Terms</a>
              <a href={legalPagePath('security')}>Security</a>
            </div>
          </nav>
        </div>

        <div className="mp-landing__footer-bottom">
          <span>© 2026 AI Model Pulse</span>
          <span>Measured or explicitly unknown — never estimated.</span>
        </div>
      </footer>

      {leaving && (
        <div className="mp-landing__handoff" role="status" aria-live="assertive">
          <div className="mp-landing__handoff-mark" aria-hidden="true">
            <BrandMark size={64} />
          </div>
          <p className="mp-landing__handoff-word">
            AI Model Pulse
          </p>
          <p className="mp-landing__handoff-copy">Opening your dashboard</p>
          <span className="mp-landing__handoff-track" aria-hidden="true">
            <span />
          </span>
        </div>
      )}
    </div>
  );
}
