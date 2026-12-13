/**
 * The server-rendered public stack page.
 *
 * A shared stack is a document: it must be readable before JavaScript loads, and a teammate who
 * follows the link should not need an account. The page is generated from the same report the
 * dashboard and CLI use, so the link cannot show a friendlier number than the app.
 *
 * Inline CSS is deliberate. The page is one document with no build step and no client bundle; the
 * site's Content-Security-Policy already allows `style-src 'unsafe-inline'` for the generated
 * status page. No script is included.
 */
import { reportHeadline } from '../shared/stack.mjs';

const RISK_COLOUR = {
  down: '#ef4444',
  retired: '#f97316',
  deprecated: '#f59e0b',
  degraded: '#eab308',
  unverified: '#94a3b8',
  healthy: '#10b981',
  unknown: '#64748b'
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function money(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `$${value.toFixed(2)}` : '—';
}

function price(model) {
  const input = model.inputPerMillion;
  const output = model.outputPerMillion;
  if (input === null && output === null) return 'Not published';
  return `${money(input)} / ${money(output)}`;
}

function row(model) {
  const colour = RISK_COLOUR[model.risk] ?? RISK_COLOUR.unknown;
  const replacement = model.alternatives[0];
  return `<tr>
    <th scope="row">
      <span class="s-name">${esc(model.name)}</span>
      <span class="s-id">${esc(model.id)}</span>
      ${replacement ? `<span class="s-advice">→ ${esc(replacement.name)} — ${esc(replacement.reason)}</span>` : ''}
    </th>
    <td>${esc(model.provider)}</td>
    <td><span class="s-pill" style="--risk:${colour}">${esc(model.riskLabel)}</span></td>
    <td>${esc(model.priceSource ?? '—')}</td>
    <td>${esc(price(model))}</td>
    <td>${money(model.monthlyCost)}</td>
  </tr>`;
}

export function renderStackPage({ report, stack, origin, catalogueGeneratedAt, noindex = false }) {
  const risky = report.orderedModels.filter((model) =>
    ['down', 'retired', 'deprecated', 'degraded'].includes(model.risk)
  );
  const summary = report.summary;
  const title = `${stack.name} — AI stack status | ModelPulse`;
  const description = `${reportHeadline(report)}. ${summary.models} model${
    summary.models === 1 ? '' : 's'
  } tracked for lifecycle, provider status and cost.`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(`${origin}/s/${stack.slug}`)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(`${origin}/s/${stack.slug}`)}" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />'}
  <style>
    :root { color-scheme: dark; --bg:#070b12; --panel:#0d1420; --line:#1e2a3d; --text:#e8eef8; --muted:#94a3b8; --brand:#38bdf8; }
    * { box-sizing: border-box; }
    body { margin:0; background:radial-gradient(1200px 600px at 20% -10%,#0c2233 0,var(--bg) 55%); color:var(--text); font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    a { color:var(--brand); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .s-wrap { max-width:1040px; margin:0 auto; padding:28px 20px 64px; }
    .s-nav { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:44px; }
    .s-brand { display:flex; align-items:center; gap:10px; color:var(--text); font-weight:700; letter-spacing:-.02em; }
    .s-brand span { color:var(--brand); }
    .s-nav-cta { border:1px solid var(--line); border-radius:999px; padding:8px 14px; font-size:13px; font-weight:600; }
    .s-eyebrow { margin:0 0 10px; color:var(--brand); font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.16em; text-transform:uppercase; }
    h1 { margin:0 0 10px; font-size:clamp(30px,5vw,52px); line-height:1.05; letter-spacing:-.035em; }
    .s-lede { margin:0 0 8px; color:var(--muted); font-size:18px; max-width:65ch; }
    .s-meta { margin:0; color:#64748b; font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .s-cards { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin:30px 0 12px; }
    .s-card { background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:16px; }
    .s-card strong { display:block; font-size:26px; letter-spacing:-.03em; }
    .s-card span { color:var(--muted); font-size:12px; text-transform:uppercase; letter-spacing:.08em; }
    .s-panel { background:var(--panel); border:1px solid var(--line); border-radius:16px; overflow:hidden; margin-top:22px; }
    .s-panel h2 { margin:0; padding:18px 20px; border-bottom:1px solid var(--line); font-size:16px; letter-spacing:-.01em; }
    table { width:100%; border-collapse:collapse; }
    th,td { padding:13px 16px; text-align:left; border-bottom:1px solid var(--line); vertical-align:top; }
    tr:last-child th, tr:last-child td { border-bottom:0; }
    thead th { color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.08em; }
    tbody th { font-weight:500; }
    .s-name { display:block; }
    .s-id { display:block; color:#64748b; font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .s-advice { display:block; margin-top:6px; color:#93c5fd; font-size:12px; }
    .s-pill { display:inline-block; border:1px solid var(--risk); color:var(--risk); border-radius:999px; padding:2px 9px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; white-space:nowrap; }
    .s-warn { border-left:3px solid #f59e0b; background:#f59e0b12; border-radius:8px; padding:12px 16px; margin:18px 0; color:#fde68a; }
    .s-warn p { margin:6px 0; }
    .s-foot { margin-top:34px; color:var(--muted); font-size:13px; }
    .s-foot strong { color:var(--text); }
    .s-empty { padding:28px 20px; color:var(--muted); }
    @media (max-width:760px) { .s-cards { grid-template-columns:repeat(2,minmax(0,1fr)); } .s-hide { display:none; } table { font-size:14px; } th,td { padding:11px 12px; } }
  </style>
</head>
<body>
  <main class="s-wrap">
    <nav class="s-nav" aria-label="ModelPulse">
      <a class="s-brand" href="/">ModelPulse <span>·ai</span></a>
      <a class="s-nav-cta" href="/app?tab=stack">Check your own stack</a>
    </nav>

    <p class="s-eyebrow">Public stack</p>
    <h1>${esc(stack.name)}</h1>
    <p class="s-lede">${esc(reportHeadline(report))}. Lifecycle and published price come from the ModelPulse catalogue; provider state comes from the last recorded probe.</p>
    <p class="s-meta">Updated ${esc(report.generatedAt)} · catalogue ${esc(catalogueGeneratedAt ?? 'unknown')} · ${summary.models} model${summary.models === 1 ? '' : 's'}</p>

    <section class="s-cards" aria-label="Summary">
      <div class="s-card"><strong>${summary.models}</strong><span>Models</span></div>
      <div class="s-card"><strong>${summary.atRisk}</strong><span>Need attention</span></div>
      <div class="s-card"><strong>${summary.monthlyCost === null ? '—' : money(summary.monthlyCost)}</strong><span>Monthly estimate</span></div>
      <div class="s-card"><strong>${summary.healthy}</strong><span>Healthy</span></div>
    </section>

    ${
      report.warnings.length > 0
        ? `<div class="s-warn">${report.warnings.map((warning) => `<p>${esc(warning)}</p>`).join('')}</div>`
        : ''
    }

    <section class="s-panel" aria-labelledby="models-title">
      <h2 id="models-title">Models in this stack</h2>
      ${
        report.orderedModels.length === 0
          ? '<p class="s-empty">This stack has no models yet.</p>'
          : `<table>
        <thead><tr><th scope="col">Model</th><th scope="col">Provider</th><th scope="col">Risk</th><th scope="col" class="s-hide">Price source</th><th scope="col">USD / 1M in · out</th><th scope="col">Monthly</th></tr></thead>
        <tbody>${report.orderedModels.map(row).join('')}</tbody>
      </table>`
      }
    </section>

    ${
      risky.length > 0
        ? `<section class="s-panel" aria-labelledby="fallback-title">
      <h2 id="fallback-title">What to do next</h2>
      <table><tbody>${risky
        .map(
          (model) => `<tr><th scope="row">${esc(model.name)}<span class="s-id">${esc(model.riskLabel)}${
            model.deprecation?.date ? ` · ${esc(model.deprecation.date)}` : ''
          }</span></th><td>${
            model.alternatives[0]
              ? `→ ${esc(model.alternatives[0].name)}<span class="s-id">${esc(model.alternatives[0].reason)}</span>`
              : 'No published alternative'
          }</td></tr>`
        )
        .join('')}</tbody></table>
    </section>`
        : ''
    }

    <footer class="s-foot">
      <p><strong>Measured or explicitly unknown — never estimated.</strong> Prices are publisher or registry figures per million tokens; a model with no published price is shown as such. Provider state is a probe of the API host from the ModelPulse server, not a claim about your network.</p>
      <p><a href="/app?tab=stack">Build and share your own stack</a> · <a href="/stacks">Public stacks</a> · <a href="/status">All provider status</a> · <a href="/">ModelPulse AI</a></p>
    </footer>
  </main>
</body>
</html>`;
}
/**
 * The directory of public stacks.
 *
 * Only stacks their owner explicitly published appear here. An empty directory is shown as an
 * empty directory with a way to create one, not as a marketing page pretending there are users.
 */
export function renderStacksIndex({ entries, origin, noindex = false }) {
  const cards = entries
    .map(({ stack, summary, headline, risk }) => {
      const colour = RISK_COLOUR[risk] ?? RISK_COLOUR.unknown;
      return `<a class="s-card-link" href="/s/${esc(stack.slug)}">
        <span class="s-pill" style="--risk:${colour}">${esc(headline)}</span>
        <strong>${esc(stack.name)}</strong>
        <span>${summary.models} model${summary.models === 1 ? '' : 's'} · ${summary.atRisk} needing attention${
          summary.monthlyCost === null ? '' : ` · ${money(summary.monthlyCost)}/month`
        }</span>
        <small>Updated ${esc(stack.updatedAt)}</small>
      </a>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Public AI stacks — ModelPulse</title>
  <meta name="description" content="AI model stacks published by ModelPulse readers, with lifecycle risk, provider status and published prices." />
  <link rel="canonical" href="${esc(origin)}/stacks" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />'}
  <style>
    :root { color-scheme: dark; --bg:#070b12; --panel:#0d1420; --line:#1e2a3d; --text:#e8eef8; --muted:#94a3b8; --brand:#38bdf8; }
    * { box-sizing: border-box; }
    body { margin:0; background:radial-gradient(1200px 600px at 20% -10%,#0c2233 0,var(--bg) 55%); color:var(--text); font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    a { color:var(--brand); text-decoration:none; }
    .s-wrap { max-width:1040px; margin:0 auto; padding:28px 20px 64px; }
    .s-nav { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:44px; }
    .s-brand { color:var(--text); font-weight:700; letter-spacing:-.02em; }
    .s-brand span { color:var(--brand); }
    .s-nav-cta { border:1px solid var(--line); border-radius:999px; padding:8px 14px; font-size:13px; font-weight:600; }
    .s-eyebrow { margin:0 0 10px; color:var(--brand); font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.16em; text-transform:uppercase; }
    h1 { margin:0 0 10px; font-size:clamp(30px,5vw,52px); line-height:1.05; letter-spacing:-.035em; }
    .s-lede { margin:0 0 30px; color:var(--muted); font-size:18px; max-width:65ch; }
    .s-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:12px; }
    .s-card-link { display:flex; flex-direction:column; gap:7px; padding:18px; border:1px solid var(--line); border-radius:14px; background:var(--panel); color:var(--text); }
    .s-card-link:hover { border-color:var(--brand); }
    .s-card-link strong { font-size:18px; letter-spacing:-.02em; }
    .s-card-link span:not(.s-pill) { color:var(--muted); font-size:13px; }
    .s-card-link small { color:#64748b; font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .s-pill { align-self:flex-start; display:inline-block; border:1px solid var(--risk); color:var(--risk); border-radius:999px; padding:2px 9px; font:10px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; font-weight:700; text-transform:uppercase; letter-spacing:.06em; }
    .s-empty { border:1px dashed var(--line); border-radius:14px; padding:28px; color:var(--muted); }
    .s-empty a { font-weight:600; }
    .s-foot { margin-top:40px; color:var(--muted); font-size:13px; }
  </style>
</head>
<body>
  <main class="s-wrap">
    <nav class="s-nav" aria-label="ModelPulse">
      <a class="s-brand" href="/">ModelPulse <span>·ai</span></a>
      <a class="s-nav-cta" href="/app?tab=stack">Check your own stack</a>
    </nav>
    <p class="s-eyebrow">Public stacks</p>
    <h1>Stacks people have published.</h1>
    <p class="s-lede">Each page is generated from the same catalogue and status report as the dashboard. Private stacks are not listed.</p>
    ${
      entries.length === 0
        ? '<div class="s-empty">No public stacks yet. <a href="/app?tab=stack">Build and publish the first one.</a></div>'
        : `<div class="s-grid">${cards}</div>`
    }
    <footer class="s-foot">
      <p><a href="/status">All provider status</a> · <a href="/data/index.json">Open data</a> · <a href="/">ModelPulse AI</a></p>
    </footer>
  </main>
</body>
</html>`;
}
