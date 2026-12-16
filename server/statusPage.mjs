/**
 * The provider status page.
 *
 * ## What it shows, and what it does not
 *
 * It shows a bar per day per provider, drawn from rows this server wrote by measuring the
 * gateway. It does **not** show ninety days of bars on its first day, and it does not draw
 * a bar for a day that was not measured.
 *
 * That distinction is the whole point of the page. A status page that shows a smooth
 * ninety-day history on the morning it launched is showing a picture, and a reader who
 * trusts it is trusting a picture.
 *
 * So the page says, plainly, how long it has been recording, and shows only the days it
 * has. When the history is one day old, the page shows one day.
 *
 * ## Where the reading comes from
 *
 * The server probes each provider's API host **from the machine this site runs on**, every
 * six hours, one host at a time. That is stated on the page, because "OpenAI is operational"
 * means different things depending on where you are standing.
 *
 * The hosts are not all the same kind of URL — some list models, some are the publisher's
 * own health endpoint — so the page says "API host" rather than "model list". A page that
 * describes its own method inaccurately is worse than one that does not describe it.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** How many days the page shows. */
export const HISTORY_DAYS = 90;

/**
 * The state a day is drawn as.
 *
 * Four states, and the fourth is the important one: `unknown` is a day the gateway did not
 * answer, which is not the same as a day it was down.
 */
import { targetState } from './instrumentationReport.mjs';

const STATE_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  unknown: 'No answer'
};

/** The escape helper. Every string that reaches the page goes through it. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The pill class for a target's state.
 *
 * `measured` is green because a number exists. The rest are amber: they are reasons there is
 * not one, and each says something different - the provider refused, the provider failed, the
 * listing is no longer free, there is no key. None of them is a fault in the model.
 */
function targetStateClass(status) {
  if (status === 'measured') return 'operational';
  if (status === 'refused' || status === 'failed') return 'degraded';
  return 'unknown';
}

/**
 * The state of a provider, and its history.
 *
 * A day is judged by the **worst** state recorded during it, not by the last reading of the
 * day. Otherwise a provider that was down for two hours in the morning and healthy again
 * by evening counts as a good day, and the outage disappears from the page.
 */
function summarise(days) {
  const counted = days.length;
  if (counted === 0) {
    return {
      state: 'unknown',
      uptime: null,
      counted,
      measured: 0,
      label: 'Not measured yet'
    };
  }

  // A day it did not answer is not counted against the provider — the gateway being
  // unreachable from this machine is a fact about the reading, not about the provider.
  // So a day with no answer at all leaves the denominator instead of lowering the average.
  const measuredDays = days.filter((day) => stateOf(day) !== 'unknown');
  const measured = measuredDays.length;
  const good = measuredDays.filter((day) => stateOf(day) === 'operational').length;

  const worst = measuredDays.some((day) => stateOf(day) === 'down')
    ? 'down'
    : measuredDays.some((day) => stateOf(day) === 'degraded')
      ? 'degraded'
      : measuredDays.length > 0
        ? 'operational'
        : 'unknown';

  return {
    state: worst,
    uptime: measured === 0 ? null : Math.round((good / measured) * 1000) / 10,
    counted,
    measured,
    label: STATE_LABEL[worst]
  };
}

/** The worst state recorded during a day, falling back to its last reading. */
function stateOf(day) {
  return day.worstStatus ?? day.status;
}

/**
 * The ninety-day bar.
 *
 * One cell per day, oldest on the left. A day that was not measured is drawn as a gap rather
 * than as a colour, so a reader can see the difference between "it was down" and "nobody
 * looked".
 */
function bar(days) {
  const cells = days
    .map((day) => {
      const state = stateOf(day);
      const worst = state !== day.status ? ' (worst that day)' : '';
      // The repeat request is the figure that compares with an application in steady state, so it
      // leads; the first request is beside it because the handshake is a real part of what a new
      // client pays.
      const first = day.worstLatencyMs ?? day.latencyMs;
      const warm = day.worstWarmLatencyMs ?? day.warmLatencyMs;
      const latency =
        typeof warm === 'number'
          ? ` · ${warm}ms repeat request${typeof first === 'number' ? ` (first request ${first}ms)` : ''}`
          : typeof first === 'number'
            ? ` · ${first}ms first request`
            : '';
      return `<i class="st-day st-day--${esc(state)}" title="${esc(day.day)}: ${esc(
        STATE_LABEL[state] ?? state
      )}${worst}${latency}"></i>`;
    })
    .join('');
  return `<span class="st-bar" role="img" aria-label="${esc(days.length)} recorded days">${cells}</span>`;
}

/**
 * The rows, grouped by state — the ones that are down first.
 *
 * A reader comes to this page because something is wrong, so the thing that is wrong is at
 * the top. A page that sorts alphabetically is a page that makes the reader read.
 */
function buildRows(entries) {
  const order = { down: 0, degraded: 1, unknown: 2, operational: 3 };
  return [...entries].sort((a, b) => {
    const byState = (order[a.summary.state] ?? 9) - (order[b.summary.state] ?? 9);
    if (byState !== 0) return byState;
    return a.name.localeCompare(b.name);
  });
}

/**
 * The provider-level real-call figures.
 *
 * The bars above are the provider's front door. This is the wait a developer feels: the time to
 * first token of a real streamed generation, the decode speed, the models each figure covers and
 * what the calls cost.
 *
 * The model list is not decoration. A provider's time to first token is a spread across its
 * models, and a median without the models it covers is the same mistake as a request time
 * without the server it hit.
 *
 * The **front door** column is the comparison, and it is computed live over the same window
 * rather than quoted from a study: the site's own first request to the same provider, which
 * opened its connection just as the call did. Two numbers of the same kind, so the difference
 * between them is the part a developer waits for that answering the door does not cover.
 *
 * @param {{ providers?: Array<object>, windowDays?: number }|null} callLatency
 * @returns {string}
 */
function callLatencySection(callLatency) {
  const providers = Array.isArray(callLatency?.providers) ? callLatency.providers : [];
  if (providers.length === 0) return '';

  const rows = providers
    .map((provider) => {
      const models = (provider.perModel ?? [])
        .map(
          (model) =>
            `<span class="st-model"><strong>${esc(model.shortName ?? model.modelId)}</strong> — ${
              model.medianTtftMs === null ? '—' : `${model.medianTtftMs}ms`
            } to first token · ${model.samples} call${model.samples === 1 ? '' : 's'}${
              model.costUsd > 0 ? ` · $${model.costUsd.toFixed(4)}` : ''
            }</span>`
        )
        .join('');
      const request = provider.request ?? {};
      const difference =
        typeof request.differenceMs === 'number'
          ? `<strong>${request.differenceMs >= 0 ? '+' : ''}${request.differenceMs}ms</strong> <span class="st-days">against a ${request.medianMs}ms request</span>`
          : '<span class="st-none">—</span>';
      return `<tr>
        <th scope="row" class="st-name">${esc(provider.providerId)}</th>
        <td class="st-uptime">${provider.medianTtftMs === null ? '<span class="st-none">—</span>' : `${provider.medianTtftMs}ms`}</td>
        <td class="st-uptime">${provider.p95TtftMs === null ? '<span class="st-none">—</span>' : `${provider.p95TtftMs}ms`}</td>
        <td class="st-uptime">${provider.medianTokensPerSec === null ? '<span class="st-none">—</span>' : `${provider.medianTokensPerSec} t/s`}</td>
        <td class="st-uptime">${difference}</td>
        <td>${models}</td>
        <td class="st-uptime">${provider.samples}</td>
        <td class="st-uptime">${provider.costUsd > 0 ? `$${provider.costUsd.toFixed(4)}` : '<span class="st-none">free allowance</span>'}</td>
      </tr>`;
    })
    .join('');

  const windowDays = callLatency?.windowDays ?? 7;

  return `
    <section class="st-section" id="call-latency">
      <h2 class="st-h2">What a real call feels like</h2>
      <p class="st-note">The bars above are the provider's <em>front door</em> — how long the API
        host took to answer. These are the site's own calls: a real streamed generation, timed to
        the first token. The <em>against the door</em> column is the site's own <strong>first</strong>
        request to the same provider over the same week — the one that opened the connection, like
        the call did. Both numbers are first requests, so the difference between them is the part
        a developer waits for that answering the door does not cover. A provider with no row has had
        no real call made to it, and says so rather than borrowing the request figure.</p>
      <table class="st-table">
        <thead><tr><th scope="col">Provider</th><th scope="col">Median TTFT</th><th scope="col">p95 TTFT</th><th scope="col">Decode</th><th scope="col">Against the door</th><th scope="col">Models measured</th><th scope="col">Calls</th><th scope="col">Cost</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="st-note">Computed over the last ${windowDays} days, from the site's own machine on its
        own network — a developer in another country sees another number. The cost is what the site's
        own calls spent in API charges; a call made on a provider's free allowance costs nothing and
        is shown as such.</p>
    </section>`;
}

/**
 * Render the status page.
 *
 * @param {object} options
 * @param {ReturnType<import('./cloud/statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {{ providers: Array<object>, runtimes: Array<object> }} options.index
 * @param {string} options.origin
 * @param {boolean} [options.noindex] Write `noindex,nofollow` into the document's head. This page
 *   builds its own document instead of going through the shell the rest of the site is prerendered
 *   from, so it is the one page that has to be told the launch is private — otherwise a
 *   `SITE_NOINDEX=true` build ships 47 provider rows that a crawler is free to index, and the
 *   private launch is private everywhere except the page nobody remembered.
 */
/**
 * The status page.
 *
 * @param {object} options
 * @param {ReturnType<import('./statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {object} options.index The status index: the providers that are tracked.
 * @param {string} options.origin
 * @param {boolean} [options.noindex]
 * @param {import('./instrumentationReport.mjs').InstrumentationReport} [options.instrumentation]
 *   What this deployment can and cannot measure. The state of the site's own instruments,
 *   published so a reader can tell "nothing measured" from "the provider refused it".
 * @param {{ providers?: Array<object>, windowDays?: number }|null} [options.callLatency]
 *   The provider-level figures from the site's own real calls. Absent when the deployment has
 *   made no real calls, which leaves the section out rather than borrowing the request time.
 */
export function renderStatusPage({
  snapshots,
  index,
  origin,
  noindex = false,
  instrumentation = null,
  callLatency = null
}) {
  const history = snapshots.history({ days: HISTORY_DAYS });
  const since = snapshots.recordingSince();

  const entries = [];
  for (const provider of index.providers ?? []) {
    const days = history.get(provider.id) ?? [];
    entries.push({
      id: provider.id,
      name: provider.name,
      statusPageUrl: provider.statusPageUrl,
      days,
      summary: summarise(days)
    });
  }
  const runtimes = [];
  for (const runtime of index.runtimes ?? []) {
    const days = history.get(runtime.id) ?? [];
    runtimes.push({
      id: runtime.id,
      name: runtime.name,
      days,
      summary: summarise(days)
    });
  }

  const ordered = buildRows(entries);
  const counts = ordered.reduce((acc, entry) => {
    acc[entry.summary.state] = (acc[entry.summary.state] ?? 0) + 1;
    return acc;
  }, {});

  const down = counts.down ?? 0;
  const degraded = counts.degraded ?? 0;
  const operational = counts.operational ?? 0;

  const headline = down
    ? `${down} provider${down === 1 ? '' : 's'} not answering`
    : degraded
      ? `${degraded} provider${degraded === 1 ? '' : 's'} degraded`
      : operational
        ? `All ${operational} providers answered`
        : 'Nothing has been measured yet';

  // The title and description are shared by the document and its social card. A link to this page
  // is most likely to be opened *during* an outage, so a preview with no image or no description
  // is the one case where the card matters more than the page.
  const pageTitle = 'AI API uptime and status — measured every six hours';
  const description = `Uptime for every AI model provider, measured from this site's own server every six hours: the share of measured days each gateway answered, with the history behind the percentage. ${operational} of ${ordered.length} answered on the last recorded day.`;

  const rowHtml = (entry) => `
        <tr class="st-row st-row--${esc(entry.summary.state)}">
          <th scope="row" class="st-name">
            ${entry.statusPageUrl
              ? `<a href="${esc(entry.statusPageUrl)}" rel="noreferrer noopener" target="_blank">${esc(entry.name)}</a>`
              : esc(entry.name)}
            ${entry.statusPageUrl ? '<span class="st-ext" aria-hidden="true">↗</span>' : ''}
          </th>
          <td class="st-state"><span class="st-pill st-pill--${esc(entry.summary.state)}">${esc(entry.summary.label)}</span></td>
          <td class="st-uptime">${
            entry.summary.uptime === null
              ? '<span class="st-none">—</span>'
              : `${entry.summary.uptime}% <span class="st-days">(${entry.summary.measured} of ${
                  entry.summary.counted
                } day${entry.summary.counted === 1 ? '' : 's'} measured)</span>`
          }</td>
          <td class="st-history">${bar(entry.days)}</td>
        </tr>`;

  const runtimeHtml = runtimes.length
    ? `
      <section class="st-section">
        <h2 class="st-h2">Runtimes on your own machine</h2>
        <p class="st-note">These are not providers. They are software that runs on the reader's own
        computer, so their state is a fact about that computer rather than about a company —
        and the reading below was taken from the machine this site runs on, not from yours.</p>
        <table class="st-table">
          <thead><tr><th scope="col">Runtime</th><th scope="col">State</th><th scope="col">Last answer</th><th scope="col">History</th></tr></thead>
          <tbody>${runtimes.map(rowHtml).join('')}</tbody>
        </table>
      </section>`
    : '';

  const daysRecorded = since
    ? Math.max(1, Math.round((Date.now() - Date.parse(`${since}T00:00:00Z`)) / DAY_MS) + 1)
    : 0;

  /**
   * What this deployment can and cannot measure.
   *
   * The section a technical reader checks first: which instruments are running, how much each
   * has measured, and — for every target the schedule calls — what the provider said when it
   * last answered. A card with no number on it is not a mystery: it is one row in this table.
   */
  const instrumentationHtml = instrumentation
    ? `
    <section class="st-section" id="instrumentation">
      <h2 class="st-h2">What is measured here, and what is not</h2>
      <p class="st-note">Two instruments, and they can see different things. A gateway round
        trip is a ping — free, and the same for everyone. A time to first token and a decode
        speed can only come from a <em>real generation</em>, which costs a call on someone's plan,
        so the schedule only makes calls to models a provider publishes as free to call.</p>
      <table class="st-table">
        <thead><tr><th scope="col">Instrument</th><th scope="col">What it measures</th><th scope="col">Coverage</th><th scope="col">Latest</th></tr></thead>
        <tbody>
          <tr>
            <th scope="row" class="st-name">Gateway round trip</th>
            <td>Whether the provider's API host answers, and how long the reply takes</td>
            <td>${instrumentation.gateway.gateways} gateway${instrumentation.gateway.gateways === 1 ? '' : 's'} · ${instrumentation.gateway.readings} reading${instrumentation.gateway.readings === 1 ? '' : 's'}</td>
            <td class="st-uptime">${instrumentation.gateway.latest ? esc(instrumentation.gateway.latest.replace('T', ' ').replace('Z', ' UTC')) : '<span class="st-none">—</span>'}</td>
          </tr>
          <tr>
            <th scope="row" class="st-name">Time to first token & decode speed</th>
            <td>A real streamed generation: first token, total time, token count, decode window</td>
            <td>${instrumentation.generation.models} model${instrumentation.generation.models === 1 ? '' : 's'} · ${instrumentation.generation.readings} reading${instrumentation.generation.readings === 1 ? '' : 's'}</td>
            <td class="st-uptime">${instrumentation.generation.latest ? esc(instrumentation.generation.latest.replace('T', ' ').replace('Z', ' UTC')) : '<span class="st-none">—</span>'}</td>
          </tr>
        </tbody>
      </table>
      ${
        instrumentation.generation.measured.length > 0
          ? `<p class="st-note">Models with a real measurement on record:
            ${instrumentation.generation.measured
              .map(
                (model) =>
                  `<code>${esc(model.id)}</code> — ${model.readings} reading${model.readings === 1 ? '' : 's'}` +
                  `${model.ttftMs !== null ? `, ${model.ttftMs}ms to first token` : ''}` +
                  `${model.tokensPerSec !== null ? `, ${model.tokensPerSec} t/s` : ''}`
              )
              .join(' · ')}.</p>`
          : `<p class="st-note">No model has a real measurement on record yet.</p>`
      }
      ${
        instrumentation.targets.length > 0
          ? `<p class="st-note">And every target the schedule calls, with the provider's own words
             from the last attempt. A card with no number is one of these rows.</p>
            <table class="st-table">
              <thead><tr><th scope="col">Target</th><th scope="col">State</th><th scope="col">What the provider said</th></tr></thead>
              <tbody>${instrumentation.targets
                .map(
                  (target) => `
                <tr>
                  <th scope="row" class="st-name"><code>${esc(target.id)}</code></th>
                  <td><span class="st-pill st-pill--${esc(targetStateClass(target.status))}">${esc(targetState(target.status))}</span></td>
                  <td class="st-note">${esc(target.reason.slice(0, 220))}${target.reason.length > 220 ? '…' : ''}</td>
                </tr>`
                )
                .join('')}</tbody>
            </table>`
          : ''
      }
      <p class="st-note">Why most cards have no time to first token: measuring one costs a call
        on the reader's own plan, so the server only calls models a provider publishes as free,
        and even those run out — OpenRouter's free allowance is a number of requests <em>per day</em>,
        and Google's is a quota per day. A reader with a key can measure any model on this site
        themselves, from the model's own drawer, in one click.</p>
    </section>

    <section class="st-section">
      <h2 class="st-h2">Check it yourself</h2>
      <p class="st-note">Every figure on this page comes from an endpoint you can call. They are
        public, they take no key, and they return the same numbers this page renders.</p>
      <ul class="st-claims">
        <li><strong>Gateway round trips</strong> —
          <code>GET ${esc(origin)}/api/telemetry/history?hours=168&limit=40</code><br />
          <code>{ gateways: { openrouter: [{ at, ms }] }, sampleCount, oldestAt, newestAt }</code></li>
        <li><strong>Real generations</strong> —
          <code>GET ${esc(origin)}/api/inference/history?hours=168&limit=30</code><br />
          <code>{ samples: { modelId: [{ at, ttftMs, totalMs, outputTokens, tokensPerSec }] }, outcomes }</code></li>
        <li><strong>Provider uptime</strong> —
          <code>GET ${esc(origin)}/api/status?days=30</code> and the feed at
          <a href="/status/rss.xml">/status/rss.xml</a>.</li>
      </ul>
    </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(pageTitle)} | AI Model Pulse</title>
  ${noindex ? '<meta name="robots" content="noindex,nofollow" />' : ''}
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(origin)}/status" />
  <link rel="alternate" type="application/rss+xml" title="Provider status changes" href="${esc(origin)}/status/rss.xml" />
  <meta property="og:title" content="${esc(pageTitle)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(origin)}/status" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="AI Model Pulse" />
  <meta property="og:image" content="${esc(origin)}/og-image.png" />
  <meta property="og:image:width" content="2400" />
  <meta property="og:image:height" content="1260" />
  <meta property="og:image:alt" content="AI Model Pulse — AI model and provider status, measured every six hours" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(pageTitle)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(origin)}/og-image.png" />
  <style>
    :root { color-scheme: dark; --bg: #07090e; --panel: #0d111a; --line: rgba(255,255,255,.09);
      --text: #e8ebf2; --dim: #9ba3b4; --faint: #767e90; --ok: #10b981; --warn: #f59e0b; --bad: #ef4444; --none: #4b5364; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text);
      font: 15px/1.6 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .st-wrap { max-width: 1040px; margin: 0 auto; padding: 40px 22px 72px; }
    .st-eyebrow { color: var(--faint); font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: .16em; text-transform: uppercase; }
    h1 { font-size: clamp(28px, 4vw, 40px); line-height: 1.15; margin: 10px 0 8px; letter-spacing: -.02em; }
    .st-lede { color: var(--dim); max-width: 62ch; margin: 0 0 22px; }
    .st-headline { display: inline-flex; align-items: center; gap: 9px; padding: 7px 14px; border-radius: 999px;
      border: 1px solid var(--line); background: var(--panel); font-weight: 600; }
    .st-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--none); }
    .st-dot--ok { background: var(--ok); } .st-dot--warn { background: var(--warn); } .st-dot--bad { background: var(--bad); }
    .st-section { margin-top: 38px; }
    .st-h2 { font-size: 15px; font-weight: 600; margin: 0 0 10px; letter-spacing: .01em; }
    .st-note { color: var(--faint); font-size: 13px; max-width: 68ch; margin: 0 0 14px; }
    .st-table { width: 100%; border-collapse: collapse; background: var(--panel);
      border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
    .st-table th, .st-table td { text-align: left; padding: 10px 14px; border-bottom: 1px solid var(--line); }
    .st-table thead th { font: 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .12em;
      text-transform: uppercase; color: var(--faint); font-weight: 500; }
    .st-table tbody tr:last-child th, .st-table tbody tr:last-child td { border-bottom: 0; }
    .st-name { font-weight: 600; } .st-name a { color: var(--text); text-decoration: none; }
    .st-name a:hover { text-decoration: underline; } .st-ext { color: var(--faint); font-size: 11px; margin-left: 4px; }
    .st-pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font: 11px/1.6 ui-monospace, monospace;
      letter-spacing: .05em; text-transform: uppercase; border: 1px solid var(--line); }
    .st-pill--operational { color: var(--ok); border-color: rgba(16,185,129,.35); background: rgba(16,185,129,.1); }
    .st-pill--degraded { color: var(--warn); border-color: rgba(245,158,11,.35); background: rgba(245,158,11,.1); }
    .st-pill--down { color: var(--bad); border-color: rgba(239,68,68,.4); background: rgba(239,68,68,.12); }
    .st-pill--unknown { color: var(--none); }
    .st-uptime { color: var(--dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .st-days { color: var(--faint); font-size: 12px; }
    .st-none { color: var(--faint); }
    .st-model { display: block; color: var(--faint); font-size: 12px; }
    .st-model strong { color: var(--dim); font-weight: 600; }
    .st-bar { display: flex; gap: 2px; align-items: center; min-height: 22px; }
    .st-day { width: 7px; height: 18px; border-radius: 2px; display: inline-block; background: var(--none); }
    .st-day--operational { background: var(--ok); }
    .st-day--degraded { background: var(--warn); }
    .st-day--down { background: var(--bad); }
    .st-day--unknown { background: #263041; }
    .st-claims { margin: 0; padding-left: 18px; color: var(--dim); font-size: 13px; max-width: 78ch; }
    .st-claims li { margin: 0 0 8px; }
    .st-claims strong { color: var(--text); font-weight: 600; }
    .st-claims a { color: #7fb2ff; }
    .st-meta { margin-top: 26px; color: var(--faint); font-size: 13px; max-width: 72ch;
      border-top: 1px solid var(--line); padding-top: 16px; }
    .st-meta a { color: #7fb2ff; }
    .st-method { margin-top: 10px; color: var(--faint); font-size: 13px; max-width: 72ch; }
    .st-method code { color: var(--dim); }
    @media (max-width: 720px) {
      .st-table thead { display: none; }
      .st-table, .st-table tbody, .st-table tr, .st-table th, .st-table td { display: block; width: 100%; }
      .st-table tr { border-bottom: 1px solid var(--line); padding: 10px 0; }
      .st-table th, .st-table td { border: 0; padding: 3px 14px; }
      .st-history { overflow-x: auto; }
    }
  </style>
</head>
<body>
  <main class="st-wrap">
    <p class="st-eyebrow">Provider status</p>
    <h1>${esc(headline)}</h1>
    <p class="st-lede">Measured from the machine this site runs on, by asking each provider's
      API host whether it answers and timing the reply. One host at a time, every six hours.
      Each host is asked twice — once to open the connection, once over the connection that is
      already open — so the time shown is the request time, not the cost of a handshake.</p>
    <p class="st-headline"><span class="st-dot ${
      down ? 'st-dot--bad' : degraded ? 'st-dot--warn' : operational ? 'st-dot--ok' : ''
    }"></span>${esc(headline)}</p>
    <p class="st-note">There is a feed at <a href="/status/rss.xml">/status/rss.xml</a>. It
      publishes an item when a provider's measured state changes — not one per reading, and
      not one per day.</p>

    ${
      since
        ? `<p class="st-note">Recording since <strong>${esc(since)}</strong> — ${daysRecorded} day${
            daysRecorded === 1 ? '' : 's'
          } so far. A day with no bar was not measured, which is different from a day the provider was down.</p>`
        : `<p class="st-note">Nothing has been recorded yet. The first reading is taken a few seconds after the server starts, and the history begins there — it is not backfilled, because a backfilled history would be a drawing rather than a record.</p>`
    }

    <section class="st-section">
      <h2 class="st-h2">Providers</h2>
      <table class="st-table">
        <thead><tr><th scope="col">Provider</th><th scope="col">State</th><th scope="col">Days answered</th><th scope="col">History</th></tr></thead>
        <tbody>${ordered.map(rowHtml).join('')}</tbody>
      </table>
    </section>

    ${runtimeHtml}

    ${callLatencySection(callLatency)}

    ${instrumentationHtml}

    <section class="st-section">
      <h2 class="st-h2">What this does not claim</h2>
      <ul class="st-claims">
        <li><strong>This is not a publisher's own status page.</strong> It is one machine's
          view of a provider's API host, taken every six hours. A provider can be down for
          the readers of a region and perfectly reachable from here, and the reverse is true
          too. Where a provider publishes its own status page, it is linked from its name.</li>
        <li><strong>A day with no bar was not measured.</strong> It is not a day the provider
          was down, and it is not counted against the provider. The history begins on the
          day this site started recording and is not backfilled.</li>
        <li><strong>A bar is the worst state recorded that day.</strong> The server probes
          every six hours, so a provider that was unreachable at 09:00 and healthy again by
          evening still shows a bar for that day. It is the worst moment, not the last
          reading — otherwise a morning outage would be erased by the evening's healthy
          probe.</li>
        <li><strong>The time on a bar is the repeat request.</strong> Each probe asks twice: the
          first request opens the connection and pays for DNS, TCP and TLS, and the repeat goes
          over the connection that is already open. The bar shows the repeat — the request time
          an application in steady state sees — and its tooltip carries the first request's
          figure beside it, because the handshake is a real part of what a new client pays.
          Measured on this machine, that difference was 480ms to 198ms for OpenAI and 2555ms to
          316ms for Qwen.</li>
        <li><strong>"No answer" is not "down".</strong> A gateway that did not reply within
          the window is recorded as not having replied. Only a gateway that answered with a
          server error is recorded as down. A day with no answer at all leaves the uptime
          average rather than lowering it.</li>
        <li><strong>Nothing here is a quality claim.</strong> A provider that answered
          quickly is not a better provider; it is a reachable one. The
          <a href="/deprecations">deprecation radar</a> and the
          <a href="/free-tiers">free-tier index</a> are the other two things worth knowing
          about a provider changing.</li>
      </ul>
    </section>
  </main>
</body>
</html>
`;
}
