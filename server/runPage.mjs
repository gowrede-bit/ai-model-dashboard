/**
 * The public saved-run page.
 *
 * It shows what was measured — model, time to first token, throughput, cost, outcome — and which
 * models were compared. It does **not** show the prompt. A public link is evidence about models,
 * not a publication of the prompt someone wrote.
 */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function metric(value, unit) {
  return typeof value === 'number' && Number.isFinite(value) ? `${value}${unit}` : '—';
}

export function renderRunPage({ run, origin, noindex = false }) {
  const rows = run.results
    .map((result) => {
      const stateColour = result.status === 'completed' ? '#10b981' : '#ef4444';
      return `<tr>
        <th scope="row">${esc(result.id)}<span class="s-small">${esc(result.status)}</span></th>
        <td>${metric(result.ttftMs, 'ms')}</td>
        <td>${metric(result.tokensPerSec, ' t/s')}</td>
        <td>${metric(result.totalTimeMs, 'ms')}</td>
        <td>${typeof result.cost === 'number' ? `$${result.cost.toFixed(4)}` : '—'}</td>
        <td><span class="s-pill" style="--risk:${stateColour}">${esc(result.status)}</span></td>
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(run.title)} — ModelPulse playground run</title>
  <meta name="description" content="A saved ModelPulse playground run: measured time to first token, streaming throughput and cost for ${esc(
    run.models.join(', ')
  )}. The prompt is withheld." />
  <link rel="canonical" href="${esc(origin)}/r/${esc(run.publicSlug)}" />
  ${noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />'}
  <style>
    :root { color-scheme: dark; --bg:#070b12; --panel:#0d1420; --line:#1e2a3d; --text:#e8eef8; --muted:#94a3b8; --brand:#38bdf8; }
    * { box-sizing:border-box; }
    body { margin:0; background:radial-gradient(1200px 600px at 20% -10%,#0c2233 0,var(--bg) 55%); color:var(--text); font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    a { color:var(--brand); text-decoration:none; }
    .s-wrap { max-width:900px; margin:0 auto; padding:28px 20px 64px; }
    .s-nav { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:40px; }
    .s-brand { color:var(--text); font-weight:700; letter-spacing:-.02em; }
    .s-brand span { color:var(--brand); }
    .s-nav-cta { border:1px solid var(--line); border-radius:999px; padding:8px 14px; font-size:13px; font-weight:600; }
    .s-eyebrow { margin:0 0 10px; color:var(--brand); font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.16em; text-transform:uppercase; }
    h1 { margin:0 0 10px; font-size:clamp(28px,4.5vw,44px); line-height:1.05; letter-spacing:-.035em; }
    .s-lede { margin:0 0 22px; color:var(--muted); font-size:17px; max-width:70ch; }
    .s-note { border-left:3px solid #f59e0b; background:#f59e0b12; border-radius:8px; padding:12px 16px; color:#fde68a; font-size:14px; }
    table { width:100%; border-collapse:collapse; margin-top:20px; border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--panel); }
    th,td { text-align:left; padding:11px 14px; border-bottom:1px solid var(--line); font-size:14px; }
    thead th { color:var(--muted); font:10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:.08em; text-transform:uppercase; }
    tbody tr:last-child th, tbody tr:last-child td { border-bottom:0; }
    .s-small { display:block; color:var(--muted); font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .s-pill { display:inline-block; border:1px solid var(--risk); color:var(--risk); border-radius:999px; padding:1px 8px; font:10px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; text-transform:uppercase; letter-spacing:.06em; }
  </style>
</head>
<body>
  <main class="s-wrap">
    <nav class="s-nav" aria-label="ModelPulse">
      <a class="s-brand" href="/">ModelPulse <span>·ai</span></a>
      <a class="s-nav-cta" href="/app?tab=playground">Run your own</a>
    </nav>
    <p class="s-eyebrow">Saved playground run</p>
    <h1>${esc(run.title)}</h1>
    <p class="s-lede">One prompt, ${run.models.length} model${run.models.length === 1 ? '' : 's'}, measured when the run was taken. The numbers are a reading from the machine that ran it, not a provider-wide claim.</p>
    <p class="s-note"><strong>The prompt is withheld.</strong> A public link is evidence about models, not a publication of what someone asked them.</p>
    <table>
      <thead><tr><th scope="col">Model</th><th scope="col">TTFT</th><th scope="col">Throughput</th><th scope="col">Total</th><th scope="col">Cost</th><th scope="col">Outcome</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="s-small" style="margin-top:14px">Run saved ${esc(run.createdAt)} · <a href="/app?tab=playground">take your own measurement</a> · <a href="/api/v1">public API</a></p>
  </main>
</body>
</html>`;
}