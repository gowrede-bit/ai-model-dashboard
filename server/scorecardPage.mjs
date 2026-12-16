/**
 * The provider scorecards page.
 *
 * One row per provider, every component visible: measured days, uptime over those days, p50/p95
 * latency, bad days, catalogue size, free-to-start count and recent retirements. There is no
 * column for a composite score, because there is no composite score.
 *
 * The page is server-rendered from the same recorded history `/status` draws, so it is current
 * when it is read and says how long recording has been running.
 *
 * ## The request time and the call are two different measurements
 *
 * The request columns are the **provider's front door**: how long the API host took to answer.
 * The real-call columns are what a developer waits for — the time to first token, the decode
 * speed — measured by calls this site actually made. The two are never merged, and the second
 * table names the models each figure covers, because a time to first token belongs to a model.
 */
import { buildScorecards } from './scorecards.mjs';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STATE_COLOUR = {
  operational: '#10b981',
  degraded: '#eab308',
  down: '#ef4444',
  unknown: '#64748b'
};

export function renderScorecardsPage({ scorecards, origin, recordingSince = null, noindex = false }) {
  const rows = scorecards
    .map((card) => {
      const state = card.current?.state ?? 'unknown';
      const colour = STATE_COLOUR[state] ?? STATE_COLOUR.unknown;
      const reliability = card.reliability;
      const uptime =
        reliability.uptimePct === null
          ? '<span class="s-none">not measured</span>'
          : `${reliability.uptimePct}% <span class="s-small">(${reliability.measuredDays} day${
              reliability.measuredDays === 1 ? '' : 's'
            }, ${reliability.badDays} bad)</span>`;
      /**
       * The real call, beside the request.
       *
       * Two numbers that measure different things, so they sit in two columns: the request is
       * the provider's front door, the call is what a developer waits for.
       */
      const call = card.callLatency;
      const callCell = !call
        ? '<span class="s-none">not measured</span>'
        : call.medianTtftMs === null
          ? `<span class="s-none">${call.samples} call${call.samples === 1 ? '' : 's'} — too few to summarise</span>`
          : `${call.medianTtftMs}ms <span class="s-small">(${call.samples} real call${
              call.samples === 1 ? '' : 's'
            })</span>`;
      return `<tr>
        <th scope="row"><a href="/providers/${esc(card.id)}">${esc(card.name)}</a></th>
        <td><span class="s-pill" style="--risk:${colour}">${esc(state)}</span></td>
        <td>${uptime}</td>
        <td>${reliability.medianLatencyMs === null ? '—' : `${reliability.medianLatencyMs}ms`}</td>
        <td>${reliability.p95LatencyMs === null ? '—' : `${reliability.p95LatencyMs}ms`}</td>
        <td>${callCell}</td>
        <td>${card.models.total} <span class="s-small">(${card.models.freeToStart} free, ${card.models.retired} retired)</span></td>
        <td>${card.models.deprecatedInWindow}</td>
      </tr>`;
    })
    .join('');

  /**
   * The second table: what a real call to each provider feels like.
   *
   * The model list is the point. A provider's time to first token is a spread across its models,
   * and publishing the spread's median without saying which models it covers would be the same
   * mistake as publishing a request time without saying which server it hit.
   */
  const callRows = scorecards
    .filter((card) => card.callLatency)
    .map((card) => {
      const call = card.callLatency;
      const models = (call.perModel ?? [])
        .map(
          (model) =>
            `<span class="s-model"><strong>${esc(model.shortName ?? model.modelId)}</strong> — ${
              model.medianTtftMs === null ? '—' : `${model.medianTtftMs}ms`
            } to first token · ${model.samples} call${model.samples === 1 ? '' : 's'}${
              model.costUsd > 0 ? ` · $${model.costUsd.toFixed(4)}` : ''
            }</span>`
        )
        .join('');
      const request = call.request ?? {};
      const difference =
        typeof request.differenceMs === 'number'
          ? `<strong>${request.differenceMs >= 0 ? '+' : ''}${request.differenceMs}ms</strong> <span class="s-small">against a ${request.medianMs}ms request</span>`
          : '<span class="s-none">—</span>';
      return `<tr>
        <th scope="row"><a href="/providers/${esc(card.id)}">${esc(card.name)}</a></th>
        <td>${call.medianTtftMs === null ? '—' : `${call.medianTtftMs}ms`}</td>
        <td>${call.p95TtftMs === null ? '—' : `${call.p95TtftMs}ms`}</td>
        <td>${call.medianTokensPerSec === null ? '—' : `${call.medianTokensPerSec} t/s`}</td>
        <td>${difference}</td>
        <td>${models}</td>
        <td>${call.samples}</td>
        <td>${call.costUsd > 0 ? `$${call.costUsd.toFixed(4)}` : '<span class="s-none">free allowance</span>'}</td>
      </tr>`;
    })
    .join('');

  const callTable = callRows
    ? `<h2 class="s-h2">What a real call feels like</h2>
      <p class="s-note">These are the site's own calls — a real streamed generation, not a ping.
        The request columns above are the provider's front door; this is the wait a developer
        feels. The <em>against the door</em> column is the site's own <strong>first</strong> request
        to the same provider over the same week — the one that opened the connection, like the call
        did — so the two are the same kind of measurement and the difference between them is the
        part a developer waits for that answering the door does not cover. A provider with no row
        has had no real call made to it, and says so rather than borrowing the request figure.</p>
      <div class="s-panel">
        <table>
          <thead><tr><th scope="col">Provider</th><th scope="col">Median TTFT</th><th scope="col">p95 TTFT</th><th scope="col">Decode</th><th scope="col">Against the door</th><th scope="col">Models measured</th><th scope="col">Calls</th><th scope="col">Cost</th></tr></thead>
          <tbody>${callRows}</tbody>
        </table>
      </div>`
    : '';

  // The vantage travels with the numbers. A p50 from one collector, printed without saying so,
  // reads like a population median — and then a reader compares it with a benchmark from another
  // continent and concludes one of them is wrong.
  const vantageNote = scorecards[0]?.vantage
    ? `<p class="s-note"><strong>Where these readings come from.</strong> ${
        scorecards[0].vantage.vantage
      } — ${esc(scorecards[0].vantage.source)}, ${esc(scorecards[0].vantage.cadence)}. The latency
      columns are the ${esc(scorecards[0].vantage.latency ?? 'request time')}. They are
      comparable with the same provider over time and with other providers measured by the same
      collector. They are <em>not</em> comparable with a benchmark from another network or region,
      or with the latency you see from your own machine.</p>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Provider scorecards — ModelPulse</title>
  <meta name="description" content="Raw provider reliability and catalogue components: measured days, uptime, p50/p95 latency, bad days, model count and recent retirements. No composite score." />
  <link rel="canonical" href="${esc(origin)}/scorecards" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />'}
  <style>
    :root { color-scheme: dark; --bg:#070b12; --panel:#0d1420; --line:#1e2a3d; --text:#e8eef8; --muted:#94a3b8; --brand:#38bdf8; }
    * { box-sizing: border-box; }
    body { margin:0; background:radial-gradient(1200px 600px at 20% -10%,#0c2233 0,var(--bg) 55%); color:var(--text); font:15px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    a { color:var(--brand); text-decoration:none; }
    .s-wrap { max-width:1120px; margin:0 auto; padding:28px 20px 64px; }
    .s-nav { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:40px; }
    .s-brand { color:var(--text); font-weight:700; letter-spacing:-.02em; }
    .s-brand span { color:var(--brand); }
    .s-nav-cta { border:1px solid var(--line); border-radius:999px; padding:8px 14px; font-size:13px; font-weight:600; }
    .s-eyebrow { margin:0 0 10px; color:var(--brand); font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.16em; text-transform:uppercase; }
    h1 { margin:0 0 10px; font-size:clamp(28px,4.5vw,46px); line-height:1.05; letter-spacing:-.035em; }
    .s-lede { margin:0 0 24px; color:var(--muted); font-size:17px; max-width:70ch; }
    .s-panel { border:1px solid var(--line); border-radius:14px; background:var(--panel); overflow:auto; }
    table { width:100%; border-collapse:collapse; min-width:760px; }
    th,td { padding:11px 14px; text-align:left; border-bottom:1px solid var(--line); vertical-align:top; }
    thead th { color:var(--muted); font:10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.08em; text-transform:uppercase; font-weight:500; background:#0a101a; }
    tbody th { font-weight:600; }
    tbody tr:last-child th, tbody tr:last-child td { border-bottom:0; }
    .s-pill { display:inline-block; border:1px solid var(--risk); color:var(--risk); border-radius:999px; padding:1px 8px; font:10px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; }
    .s-small, .s-none { color:var(--muted); font-size:12px; }
    .s-h2 { font-size:15px; font-weight:600; margin:28px 0 10px; letter-spacing:.01em; }
    .s-model { display:block; color:var(--muted); font-size:12px; }
    .s-model strong { color:var(--text); font-weight:600; }
    .s-note { margin:18px 0 0; color:var(--muted); font-size:13px; line-height:1.6; max-width:78ch; }
    .s-note strong { color:var(--text); }
  </style>
</head>
<body>
  <main class="s-wrap">
    <nav class="s-nav" aria-label="ModelPulse">
      <a class="s-brand" href="/">ModelPulse <span>·ai</span></a>
      <a class="s-nav-cta" href="/api/v1">Public API</a>
    </nav>
    <p class="s-eyebrow">Provider scorecards</p>
    <h1>Every component, no composite score.</h1>
    <p class="s-lede">Uptime and latency come from probes of each provider's API host recorded by this server. Catalogue counts come from the published catalogue. A provider with three measured days is not described as if it had ninety.</p>
    <div class="s-panel">
      <table>
        <thead><tr><th scope="col">Provider</th><th scope="col">Last state</th><th scope="col">Uptime</th><th scope="col">p50 request</th><th scope="col">p95 request</th><th scope="col">Real call TTFT</th><th scope="col">Models</th><th scope="col">Retired/deprecated in 90d</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      ${vantageNote}
    </div>
    ${callTable}
    <p class="s-note">Recording began ${esc(recordingSince ?? 'not yet')}. A day with no answer is excluded from uptime rather than counted against the provider: an unreachable probe is a fact about the probe. Price-change counts are not shown because the recorded price index does not attribute changes to a provider. <a href="/status">See the daily bars</a> · <a href="/api/v1/providers">The same data as JSON</a></p>
  </main>
</body>
</html>`;
}

export function createScorecardRoutes({
  snapshots,
  statusIndex,
  loadCatalogue,
  readCallLatency = null,
  noindex = false
}) {
  let cache = null;

  async function scorecards() {
    const digest = await loadCatalogue();
    if (!digest) return null;
    // The provider-level real-call figures. Absent when the deployment has made no real calls,
    // which leaves the cards without a call figure rather than giving them a borrowed one.
    const calls = typeof readCallLatency === 'function' ? await readCallLatency() : null;
    const built = buildScorecards({
      statusIndex,
      snapshots,
      catalogue: digest.entries,
      callLatency: calls?.byProvider ?? null
    });
    return { built, generatedAt: digest.generatedAt };
  }

  return async function handleScorecardRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path !== '/scorecards' && path !== '/scorecards.json') return false;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Scorecards are read-only.');
      return true;
    }
    if (!cache || Date.now() - cache.at > 60_000) {
      const built = await scorecards();
      cache = built ? { at: Date.now(), ...built } : null;
    }
    if (!cache) {
      res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('The catalogue digest has not been built.');
      return true;
    }
    if (path === '/scorecards.json') {
      const body = JSON.stringify({ ok: true, generatedAt: cache.generatedAt, providers: cache.built });
      res.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=60',
        'access-control-allow-origin': '*',
        'content-length': Buffer.byteLength(body)
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return true;
    }
    const origin = `${req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'}://${req.headers.host ?? 'localhost'}`;
    const html = renderScorecardsPage({
      scorecards: cache.built,
      origin,
      recordingSince: snapshots?.recordingSince?.() ?? null,
      noindex
    });
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=60',
      'content-length': Buffer.byteLength(html)
    });
    res.end(html);
    return true;
  };
}