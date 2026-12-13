import { useCallback, useEffect, useRef, useState } from 'react';
import {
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
import { LANDING_SUMMARY } from '../data/landingSummary';
import { formatMoney, contextWindowLabel, rateLimitLabel } from '../services/metricSelectors';
import { legalPagePath } from '../data/legalPages';
import { BEST_TOPIC_LINKS, bestPagePath } from '../data/bestLinks';
import { isCrawler, isTimerHoldRequested, markLandingVisited } from '../services/landingVisit';
import { APP_PATH } from '../services/siteRoutes';
import { track } from '../services/analytics';

/**
 * An ISO day as the reader writes it: `2027-01-14` becomes `14 Jan 2027`.
 *
 * The date is split rather than parsed, so a day is never moved across a timezone boundary and
 * never lands on the day before the one the publisher named.
 */
function formatDay(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[month - 1]} ${year}`;
}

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

  const catalogue = LANDING_SUMMARY;

  useEffect(() => {
    track('page_view', { surface: 'landing' });
  }, []);

  const offer = catalogue.proofOffer;
  const hasPublishedPrice =
    offer?.pricing.inputPerMillion !== undefined || offer?.pricing.outputPerMillion !== undefined;

  return (
    <div className={`mp-landing${leaving ? ' mp-landing--leaving' : ''}`}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <header className="mp-landing__nav">
        <div className="mp-landing__nav-inner">
          <a href="/" className="mp-landing__brand" aria-label="ModelPulse AI home">
            <BrandMark size={30} />
            <span className="mp-landing__brand-name">
              <strong>ModelPulse</strong>
              <span>·ai</span>
            </span>
          </a>

          <nav className="mp-landing__nav-links" aria-label="Primary">
            <a href={APP_PATH}>Catalogue</a>
            <a href={`${APP_PATH}?tab=stack`}>Your stack</a>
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
              Track the models you ship on, and get the warning before a retirement breaks them.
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
              <a href={`${APP_PATH}?tab=stack`} className="mp-landing__text-link">
                Check your stack
                <ArrowRight size={14} aria-hidden="true" />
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

            {/* The scale proof belongs above the fold. The same numbers appear again in
                "How it works"; here they answer "is this thing real?" before the reader
                scrolls. Every figure is a catalogue fact, frozen in `landingSummary.ts` and
                checked against the live catalogue by its test. */}
            <p className="mp-landing__proof">
              <strong>{catalogue.gatewayCount}</strong> provider gateways
              <span aria-hidden="true">·</span>
              <strong>{catalogue.familyCount}</strong> model families
              <span aria-hidden="true">·</span>
              <strong>{catalogue.configFormatCount}</strong> config formats
              {catalogue.newestChecked && (
                <>
                  <span aria-hidden="true">·</span>
                  newest catalogue check{' '}
                  <time dateTime={catalogue.newestChecked}>{catalogue.newestChecked}</time>
                </>
              )}
            </p>
          </div>

          <div className="mp-landing__visual" id="live-status">
            <div className="mp-landing__window">
              <div className="mp-landing__window-bar">
                <span className="mp-landing__window-brand">
                  <BrandMark size={20} />
                  ModelPulse<span>·ai</span>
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

        {/* The loss, stated with a number.
            A reader who has never had an outage does not feel "lifecycle tracking" as a need;
            a reader who has had one does. So this is the one place on the page that names a
            risk, and every figure in it is counted from the catalogue and dated — the count is
            frozen in `landingSummary.ts` and checked against the live catalogue by its test. */}
        {catalogue.recentlyLifecycleChanged.count > 0 && catalogue.nextRemoval && (
          <section className="mp-landing__risk mp-reveal" aria-labelledby="risk-title">
            <div className="mp-landing__section-head">
              <p className="mp-landing__eyebrow">What it catches</p>
              <h2 id="risk-title">Models stop being served on a date, not a warning.</h2>
              <p>
                Publishers announce a retirement and keep serving the model until the day. The
                catalogue records both dates: {catalogue.recentlyLifecycleChanged.count} models were
                deprecated or retired in the {catalogue.recentlyLifecycleChanged.windowDays} days to{' '}
                {formatDay(catalogue.recentlyLifecycleChanged.asOf)}, and the next removal it knows
                about is <strong>{catalogue.nextRemoval.shortName}</strong>, out of the API on{' '}
                {formatDay(catalogue.nextRemoval.date)}
                {catalogue.nextRemoval.replacement
                  ? ` — ${catalogue.nextRemoval.replacement} is the publisher's named replacement.`
                  : '.'}
              </p>
            </div>

            <ul className="mp-landing__risk-list">
              <li>
                <strong>A model that stops answering</strong>
                <span>
                  Retired models leave the recommendations the day the publisher says so, and your
                  stack is checked against the same list.
                </span>
              </li>
              <li>
                <strong>A provider that stops answering</strong>
                <span>
                  Measured from your own machine every six hours, with the history behind the
                  percentage rather than a badge.
                </span>
              </li>
              <li>
                <strong>Spend on a model you no longer need</strong>
                <span>
                  The price index keeps the movements, so the model that got expensive can be found
                  instead of remembered.
                </span>
              </li>
            </ul>
          </section>
        )}

        {/* The wedge, shown rather than described: an outage produces a config, not a chart.
            The link goes to the real router; the snippet is a labelled, catalogue-derived
            example so a reader can see the artefact before trusting it with a key. The config
            itself is frozen in `landingSummary.ts` and re-rendered from the catalogue by that
            module's test, so it cannot drift from what the app would actually copy. */}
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
                  Also emits litellm, Cursor, Continue, Cline, Python and curl —{' '}
                  {catalogue.configFormatCount} formats in all.
                </span>
              </div>
            </div>
          </section>
        )}

        {/* The community decision: one question, one widget, and it is the only place on the
            page that asks the reader to choose. It is rendered on the server, so the question is
            in the HTML for a crawler and for a reader without JavaScript. */}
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
                through a ModelPulse proxy.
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
              <strong>7</strong>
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
            <p>Measure yours, save the stack, then route around the next outage.</p>
            <p className="mp-landing__fineprint">
              In CI: <code>npx modelpulse check . --fail-on retired</code> — and the same report
              comes from the MCP server and <a href="/api/v1">the public API</a>.
            </p>
          </div>
          <div className="mp-landing__actions">
            <a href={`${APP_PATH}?tab=stack`} className="mp-btn mp-btn--primary mp-landing__action">
              Build your stack
              <ArrowRight size={15} aria-hidden="true" />
            </a>
            <a href={APP_PATH} className="mp-btn mp-landing__action">
              Open the dashboard
            </a>
          </div>
        </section>
      </main>

      <footer className="mp-landing__footer">
        <div className="mp-landing__footer-inner">
          <div className="mp-landing__footer-brand">
            <span className="mp-landing__brand">
              <BrandMark size={26} />
              <span className="mp-landing__brand-name">
                <strong>ModelPulse</strong>
                <span>·ai</span>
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
              <a href={`${APP_PATH}?tab=stack`}>Your stack</a>
              <a href="/stacks">Public stacks</a>
              <a href={`${APP_PATH}?tab=changelog`}>Changelog</a>
            </div>
            <div>
              <span>Best models</span>
              {BEST_TOPIC_LINKS.map((topic) => (
                <a key={topic.slug} href={bestPagePath(topic.slug)}>
                  {topic.navLabel}
                </a>
              ))}
              <a href="/deprecations">Deprecation radar</a>
              <a href="/free-tiers">Free-tier index</a>
              <a href="/price-index">Price index</a>
              <a href="/audit">Publisher audit</a>
              <a href="/find">Model Finder</a>
              <a href="/cost">Cost Planner</a>
              <a href="/scorecards">Provider scorecards</a>
              <a href="/status">Provider status</a>
              <a href="/api/v1">Public API</a>
              <a href="/data/index.json">Open data</a>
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
          <span>© 2026 ModelPulse AI</span>
          <span>Measured or explicitly unknown — never estimated.</span>
        </div>
      </footer>

      {leaving && (
        <div className="mp-landing__handoff" role="status" aria-live="assertive">
          <div className="mp-landing__handoff-mark" aria-hidden="true">
            <BrandMark size={64} />
          </div>
          <p className="mp-landing__handoff-word">
            ModelPulse<span>·ai</span>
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
