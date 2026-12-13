/**
 * Server-rendered tools: Model Finder and the Cost Planner.
 *
 * These are the pages people search for — "cheapest model for coding", "what will 10k requests a
 * day cost" — and they must answer before JavaScript loads. They use the same shared finder and
 * cost modules as the CLI, so a reader cannot get one shortlist from the page and another from the
 * terminal.
 *
 * Every result states its reason. The finder never claims a quality ordering; the cost planner
 * never assumes a cache or batch discount the caller did not supply.
 */
import { createCatalogueIndex } from '../shared/stack.mjs';
import { findModels } from '../shared/finder.mjs';
import { estimateCost } from '../shared/cost.mjs';
import { loadCatalogueDigest } from './catalogue.mjs';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PAGE_STYLE = `
    :root { color-scheme: dark; --bg:#070b12; --panel:#0d1420; --line:#1e2a3d; --text:#e8eef8; --muted:#94a3b8; --brand:#38bdf8; }
    * { box-sizing: border-box; }
    body { margin:0; background:radial-gradient(1200px 600px at 20% -10%,#0c2233 0,var(--bg) 55%); color:var(--text); font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    a { color:var(--brand); text-decoration:none; }
    .s-wrap { max-width:980px; margin:0 auto; padding:28px 20px 64px; }
    .s-nav { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:40px; }
    .s-brand { color:var(--text); font-weight:700; letter-spacing:-.02em; }
    .s-brand span { color:var(--brand); }
    .s-nav-cta { border:1px solid var(--line); border-radius:999px; padding:8px 14px; font-size:13px; font-weight:600; }
    .s-eyebrow { margin:0 0 10px; color:var(--brand); font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.16em; text-transform:uppercase; }
    h1 { margin:0 0 10px; font-size:clamp(28px,4.5vw,46px); line-height:1.05; letter-spacing:-.035em; }
    .s-lede { margin:0 0 24px; color:var(--muted); font-size:17px; max-width:70ch; }
    form { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:10px; align-items:end; border:1px solid var(--line); border-radius:14px; background:var(--panel); padding:16px; }
    label { display:flex; flex-direction:column; gap:5px; font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
    input, select { border:1px solid var(--line); border-radius:8px; background:#0a101a; color:var(--text); padding:9px 10px; font:14px/1.4 ui-sans-serif,system-ui,sans-serif; }
    input[type=checkbox] { width:auto; align-self:start; }
    button { border:0; border-radius:8px; background:var(--brand); color:#04121c; padding:10px 16px; font-weight:700; cursor:pointer; }
    .s-results { margin-top:22px; display:grid; gap:10px; }
    .s-card { border:1px solid var(--line); border-radius:12px; background:var(--panel); padding:16px; }
    .s-card strong { display:block; font-size:17px; }
    .s-card small { display:block; color:var(--muted); font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; margin-top:3px; }
    .s-table { width:100%; border-collapse:collapse; margin-top:18px; border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--panel); }
    .s-table th,.s-table td { text-align:left; padding:10px 12px; border-bottom:1px solid var(--line); font-size:14px; }
    .s-table thead th { color:var(--muted); font:10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.08em; }
    .s-note { margin:18px 0 0; color:var(--muted); font-size:13px; max-width:78ch; }
`;

function shell({ title, description, canonical, body, noindex }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />'}
  <style>${PAGE_STYLE}</style>
</head>
<body>
  <main class="s-wrap">
    <nav class="s-nav" aria-label="ModelPulse">
      <a class="s-brand" href="/">ModelPulse <span>·ai</span></a>
      <a class="s-nav-cta" href="/app?tab=stack">Check your own stack</a>
    </nav>
    ${body}
  </main>
</body>
</html>`;
}

export function renderFindPage({ origin, results = null, query = {}, noindex = false }) {
  const form = `<form method="get" action="/find">
    <label>Task<input name="task" value="${esc(query.task ?? '')}" placeholder="coding, chat, reasoning…" /></label>
    <label>Max input $/1M<input name="budget" type="number" step="0.01" min="0" value="${esc(query.budget ?? '')}" /></label>
    <label>Min context<input name="context" type="number" step="1000" min="0" value="${esc(query.context ?? '')}" /></label>
    <label>Provider<input name="provider" value="${esc(query.provider ?? '')}" placeholder="openai" /></label>
    <label>Free tier only<input name="free" type="checkbox" value="true" ${query.free ? 'checked' : ''} /></label>
    <button type="submit">Find models</button>
  </form>`;

  const resultsHtml = results
    ? `<div class="s-results">${
        results.length === 0
          ? '<div class="s-card">No model matches those constraints. Widen the budget, lower the context, or drop the free-tier filter.</div>'
          : results
              .map(
                (row) => `<div class="s-card">
        <strong>${esc(row.name)}</strong>
        <small>${esc(row.id)} · ${esc(row.provider)} · ${esc(row.lifecycle)}</small>
        <small>${esc(row.reason)}</small>
      </div>`
              )
              .join('')
      }</div>`
    : '';

  return shell({
    title: 'Model Finder — ModelPulse',
    description:
      'Shortlist AI models by task, published price, context window and free tier. Every reason comes from a published fact, never a quality score.',
    canonical: `${origin}/find`,
    noindex,
    body: `<p class="s-eyebrow">Model Finder</p>
    <h1>Shortlist models by what they publish.</h1>
    <p class="s-lede">Filter by the work, a budget, a context requirement or a free tier. The result states why each model is there — category, price, context, free tier — and never claims one model is simply better.</p>
    ${form}
    ${resultsHtml}
    <p class="s-note">A model with no published price cannot be shown to fit a budget, so it is excluded rather than assumed cheap. Retired and unverified rows are excluded. The same finder is available as <code>modelpulse find</code> and over <a href="/api/v1/models">the public API</a>.</p>`
  });
}

export function renderCostPage({ origin, estimate = null, model = null, query = {}, noindex = false }) {
  const form = `<form method="get" action="/cost">
    <label>Model id<input name="model" value="${esc(query.model ?? '')}" placeholder="claude-sonnet-4-5" required /></label>
    <label>Requests / day<input name="requests" type="number" min="0" step="100" value="${esc(query.requests ?? '10000')}" /></label>
    <label>Input tokens<input name="input" type="number" min="0" step="100" value="${esc(query.input ?? '500')}" /></label>
    <label>Output tokens<input name="output" type="number" min="0" step="100" value="${esc(query.output ?? '300')}" /></label>
    <label>Days<input name="days" type="number" min="1" max="366" value="${esc(query.days ?? '30')}" /></label>
    <label>Cache hit 0–1<input name="cacheHit" type="number" min="0" max="1" step="0.05" value="${esc(query.cacheHit ?? '0')}" /></label>
    <button type="submit">Estimate</button>
  </form>`;

  const resultsHtml =
    estimate && model
      ? `<table class="s-table">
    <tbody>
      <tr><th scope="row">Model</th><td>${esc(model.name)} <small>${esc(model.id)}</small></td></tr>
      <tr><th scope="row">Price / 1M</th><td>${estimate ? `$${model.inputPerMillion ?? '—'} in · $${model.outputPerMillion ?? '—'} out` : 'not published'}</td></tr>
      <tr><th scope="row">Requests</th><td>${estimate.requests.toLocaleString('en-US')}</td></tr>
      <tr><th scope="row">Input tokens</th><td>${estimate.inputTokens.toLocaleString('en-US')} → $${(estimate.inputCost ?? 0).toFixed(2)}</td></tr>
      <tr><th scope="row">Output tokens</th><td>${estimate.outputTokens.toLocaleString('en-US')} → $${(estimate.outputCost ?? 0).toFixed(2)}</td></tr>
      <tr><th scope="row">Total</th><td><strong>$${(estimate.total ?? 0).toFixed(2)}</strong></td></tr>
    </tbody>
  </table>
  <p class="s-note">Cached input is priced at ${esc(estimate.assumptions.cachedInputPricedAt)}. Growth is averaged, not compounded. A model with no published price returns no estimate.</p>`
      : model
        ? '<p class="s-note">That model has no published price, so there is no estimate.</p>'
        : '';

  return shell({
    title: 'Cost Planner — ModelPulse',
    description:
      'Estimate monthly AI model cost from published input and output rates and a stated workload. No hidden discount assumptions.',
    canonical: `${origin}/cost`,
    noindex,
    body: `<p class="s-eyebrow">Cost Planner</p>
    <h1>What the workload costs, at the published rate.</h1>
    <p class="s-lede">Enter a model and a workload. The estimate uses the catalogue's published rates and says which assumptions it did <em>not</em> make.</p>
    ${form}
    ${resultsHtml}
    <p class="s-note">The same calculator is available as <code>modelpulse cost</code>. The catalogue carries no cached-input, batch or committed-use rate, so none is applied unless it is supplied explicitly.</p>`
  });
}

/**
 * @param {{ rootDir: string, noindex?: boolean }} options
 */
export function createToolRoutes({ rootDir, noindex = false }) {
  return async function handleToolRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (!['/find', '/cost', '/find.json', '/cost.json'].includes(path)) return false;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('These tools are read-only.');
      return true;
    }

    const digest = await loadCatalogueDigest(rootDir);
    if (!digest) {
      res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('The catalogue digest has not been built.');
      return true;
    }
    const index = createCatalogueIndex(digest.entries);
    const origin = `${req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'}://${req.headers.host ?? 'localhost'}`;

    const send = (html, status = 200) => {
      res.writeHead(status, {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=60',
        'content-length': Buffer.byteLength(html)
      });
      res.end(req.method === 'HEAD' ? undefined : html);
    };
    const sendJson = (payload, status = 200) => {
      const body = JSON.stringify(payload);
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=60',
        'access-control-allow-origin': '*',
        'content-length': Buffer.byteLength(body)
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    };

    if (path === '/find' || path === '/find.json') {
      const query = {
        task: url.searchParams.get('task') ?? '',
        budget: url.searchParams.get('budget') ?? '',
        context: url.searchParams.get('context') ?? '',
        provider: url.searchParams.get('provider') ?? '',
        free: url.searchParams.get('free') === 'true'
      };
      const asked = ['task', 'budget', 'context', 'provider', 'free'].some((key) => url.searchParams.has(key));
      const results = asked
        ? findModels(index, {
            task: query.task || null,
            budget: query.budget,
            context: query.context,
            freeOnly: query.free,
            provider: query.provider || null,
            limit: 3
          })
        : null;
      if (path === '/find.json') {
        sendJson({ ok: true, generatedAt: digest.generatedAt, query, results });
        return true;
      }
      send(renderFindPage({ origin, results, query, noindex }));
      return true;
    }

    const query = {
      model: url.searchParams.get('model') ?? '',
      requests: url.searchParams.get('requests') ?? '10000',
      input: url.searchParams.get('input') ?? '500',
      output: url.searchParams.get('output') ?? '300',
      days: url.searchParams.get('days') ?? '30',
      cacheHit: url.searchParams.get('cacheHit') ?? '0'
    };
    const entry = query.model ? index.get(query.model) : null;
    const estimate = entry
      ? estimateCost(entry, {
          requestsPerDay: query.requests,
          inputTokens: query.input,
          outputTokens: query.output,
          days: query.days,
          cacheHitRate: query.cacheHit
        })
      : null;
    if (path === '/cost.json') {
      sendJson({
        ok: true,
        query,
        resolved: entry?.id ?? null,
        pricePerMillion: entry ? { input: entry.inputPerMillion, output: entry.outputPerMillion } : null,
        estimate
      });
      return true;
    }
    send(renderCostPage({ origin, model: entry, estimate, query, noindex }));
    return true;
  };
}