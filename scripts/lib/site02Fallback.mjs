/**
 * SITE-02's static, read-only fallback.
 *
 * This module is deliberately independent of the React application and the Node server. It turns
 * committed catalogue and price evidence into a small set of static files and nothing else. There
 * is no client script, no request handler and no live-service state in the result.
 *
 * The source dates are the important part of this file. A build time says when this artifact was
 * assembled; it says nothing about when a catalogue row or a price was read. Those dates stay in
 * their own fields and are rendered in their own columns.
 */

import { createHash } from 'node:crypto';

export const SITE02_CANONICAL_URL = 'https://aimodeldashboard.com/price-index';
export const SITE02_PUBLIC_ROUTE = '/';
export const SITE02_NOT_FOUND_ROUTE = '/*';
export const SITE02_NOT_PUBLISHED = 'Not published';
export const SITE02_UNVERIFIED = 'Unverified';
export const SITE02_NO_RECORDED_CHECK = 'No recorded check';
export const SITE02_ARTIFACT_FILES = Object.freeze([
  'index.html',
  '404.html',
  'robots.txt',
  '_headers',
  'manifest.json'
]);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Affirmative claims that a read-only catalogue-and-price fallback cannot make. */
export const SITE02_FORBIDDEN_CLAIMS = Object.freeze([
  'live status is available',
  'real-time status',
  'measured latency',
  'measured throughput',
  'status history is available',
  'accounts are available',
  'assistant is available',
  'data api is available',
  'healthz is available',
  'status: operational',
  'all providers are operational',
  'provider status is',
  'requests per second',
  'tokens per second',
  'healthz is healthy'
]);

function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

const PRICE_SOURCE_LABELS = Object.freeze({
  publisher: 'Publisher price',
  gateway: 'Gateway price',
  reference: 'Reference-catalogue price'
});

const PRICE_PAGE_LABELS = Object.freeze({
  publisher: 'Publisher pricing page',
  gateway: 'Gateway listing page',
  reference: 'Reference-catalogue listing'
});

/** Escape text for HTML text nodes and quoted attributes. */
export function escapeHtml(value) {
  const entities = {
    '\u0026': '\u0026amp;',
    '<': '\u0026lt;',
    '>': '\u0026gt;',
    '"': '\u0026quot;',
    "'": '\u0026#39;'
  };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

/** True for a plain calendar date such as 2026-11-22. */
export function isIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const parsed = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

/**
 * Render one published price.
 *
 * `null` and `undefined` mean that no source published the figure. They render as
 * "Not published"; they never become zero. An actual published zero remains zero because that is
 * a different, evidenced offer.
 */
export function formatPrice(value) {
  if (value === null || value === undefined) return SITE02_NOT_PUBLISHED;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid published price: ${String(value)}`);
  }
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6
  })}`;
}

function requireObject(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
  return value;
}

function requireArray(value, name) {
  if (!Array.isArray(value)) throw new Error(`${name} must be an array`);
  return value;
}

function requireIsoDate(value, name) {
  if (!isIsoDate(value)) throw new Error(`${name} must be an ISO calendar date`);
  return value;
}

function requireTimestamp(value, name) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) {
    throw new Error(`${name} must be an ISO timestamp`);
  }
  return value;
}

function newestDate(values) {
  return values
    .filter((value) => isIsoDate(value))
    .sort((a, b) => b.localeCompare(a))[0] ?? null;
}

function sourceOrNull(source) {
  if (!source) return null;
  return {
    url: source.url,
    readAt: source.readAt,
    authority: source.authority,
    title: source.title
  };
}

function assertPricedRowEvidence(row) {
  const priced = row.price.input !== null || row.price.output !== null;
  if (!priced) return;

  const source = row.price.source;
  if (!source) {
    throw new Error(`Priced catalogue row "${row.id}" has no source`);
  }
  if (typeof source.url !== 'string' || !source.url.startsWith('https://')) {
    throw new Error(`Priced catalogue row "${row.id}" needs an HTTPS source URL`);
  }
  if (!isIsoDate(source.readAt)) {
    throw new Error(`Priced catalogue row "${row.id}" needs a source read date`);
  }
}

/**
 * Build the audit evidence used by both the page and the audit manifest.
 *
 * The caller must pass `MODELS_DATA` after `attachProviderSources(MODELS_DATA, PROVIDERS)`. That
 * ordering matters: provider-owned pricing pages fill a missing row source, but they do not turn
 * a price-source read date into a row-level verification date.
 */
export function buildSite02Evidence({
  models,
  providers,
  catalogueCheck,
  catalogueIntake,
  priceIndex,
  registrySnapshot,
  providerPriceSnapshot,
  referencePriceSnapshot,
  artifactBuiltAt,
  sourceRevision = 'local-unversioned',
  sourceDirty = false
}) {
  requireArray(models, 'models');
  requireArray(providers, 'providers');
  requireObject(catalogueCheck, 'catalogueCheck');
  requireObject(catalogueIntake, 'catalogueIntake');
  requireObject(priceIndex, 'priceIndex');
  requireObject(registrySnapshot, 'registrySnapshot');
  requireObject(providerPriceSnapshot, 'providerPriceSnapshot');
  requireObject(referencePriceSnapshot, 'referencePriceSnapshot');
  requireTimestamp(artifactBuiltAt, 'artifactBuiltAt');

  if (!priceIndex.ledger || typeof priceIndex.ledger !== 'object') {
    throw new Error('The committed price index must include its ledger block');
  }

  const intakeByModelId = new Map(
    (catalogueIntake.rows ?? []).map((row) => [row.model.id, row])
  );

  const rows = models
    .map((model) => {
      const input = typeof model.pricing?.inputPerMillion === 'number'
        ? model.pricing.inputPerMillion
        : null;
      const output = typeof model.pricing?.outputPerMillion === 'number'
        ? model.pricing.outputPerMillion
        : null;
      const lastVerified = model.lastVerified
        ? requireIsoDate(model.lastVerified, `model ${model.id} lastVerified`)
        : null;
      const intake = intakeByModelId.get(model.id);
      const intakeSeenAt = intake
        ? requireIsoDate(intake.seenAt, `intake ${model.id} seenAt`)
        : null;
      const source = sourceOrNull(model.pricing?.source);
      const priced = input !== null || output !== null;
      const priceKind = model.pricing?.priceSource ?? 'publisher';

      const row = {
        id: model.id,
        name: model.name,
        provider: model.providerName,
        origin: intake ? 'intake' : 'curated',
        catalogue: {
          lastVerified,
          verification: lastVerified ? 'Verified' : SITE02_UNVERIFIED,
          verificationDetail: lastVerified ?? SITE02_NO_RECORDED_CHECK,
          intakeSeenAt
        },
        price: {
          input,
          output,
          inputLabel: formatPrice(input),
          outputLabel: formatPrice(output),
          kind: priceKind,
          kindLabel: priced
            ? (PRICE_SOURCE_LABELS[priceKind] ?? 'Published price')
            : (PRICE_PAGE_LABELS[priceKind] ?? 'Source page'),
          source
        }
      };

      assertPricedRowEvidence(row);
      return row;
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

  const registryDates = Object.values(registrySnapshot.latest ?? {})
    .map((model) => model.at)
    .filter(Boolean);

  const providerSources = Object.entries(providerPriceSnapshot.sources ?? {})
    .map(([id, source]) => ({
      id,
      url: source.url,
      readAt: requireIsoDate(source.readAt, `provider price source ${id} readAt`)
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const referenceSources = Object.entries(referencePriceSnapshot.sources ?? {})
    .map(([id, source]) => ({
      id,
      url: source.sourceUrl,
      readAt: requireIsoDate(source.sourceDay, `reference price source ${id} sourceDay`)
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const pricedRows = rows.filter(
    (row) => row.price.input !== null || row.price.output !== null
  ).length;

  const result = {
    canonicalUrl: SITE02_CANONICAL_URL,
    publicRoute: SITE02_PUBLIC_ROUTE,
    notFoundRoute: SITE02_NOT_FOUND_ROUTE,
    artifactBuiltAt,
    sources: {
      catalogue: {
        check: {
          checkedAt: requireTimestamp(catalogueCheck.checkedAt, 'catalogueCheck.checkedAt')
        },
        intake: {
          generatedAt: requireTimestamp(catalogueIntake.generatedAt, 'catalogueIntake.generatedAt')
        }
      },
      priceIndex: {
        generatedAt: requireIsoDate(priceIndex.generatedAt, 'priceIndex.generatedAt'),
        ledger: {
          asOf: requireIsoDate(priceIndex.ledger.asOf, 'priceIndex.ledger.asOf')
        }
      },
      registry: {
        firstRunAt: requireTimestamp(registrySnapshot.firstRunAt, 'registrySnapshot.firstRunAt'),
        latestReadAt: newestDate(registryDates)
      },
      providerPrices: providerSources,
      referencePrices: referenceSources
    },
    counts: {
      catalogueRows: rows.length,
      curatedRows: rows.filter((row) => row.origin === 'curated').length,
      intakeRows: rows.filter((row) => row.origin === 'intake').length,
      pricedRows,
      unpricedRows: rows.length - pricedRows,
      verifiedRows: rows.filter((row) => row.catalogue.lastVerified !== null).length,
      unverifiedRows: rows.filter((row) => row.catalogue.lastVerified === null).length
    },
    rows,
    sourceRevision: String(sourceRevision || 'local-unversioned'),
    sourceDirty: Boolean(sourceDirty)
  };
  const sourceEvidence = { ...result };
  delete sourceEvidence.artifactBuiltAt;
  result.sourceFingerprint = createHash('sha256')
    .update(stableJson(sourceEvidence), 'utf8')
    .digest('hex');
  return result;
}

function dateTag(value) {
  if (!value) return '<span class="muted">No recorded read date</span>';
  return `<time datetime="${escapeHtml(value)}">${escapeHtml(value)}</time>`;
}

function priceSourceCell(row) {
  const source = row.price.source;
  if (!source) return '<span class="muted">No source recorded</span>';

  const authority = source.authority ? ` · ${escapeHtml(source.authority)}` : '';
  return [
    `<a href="${escapeHtml(source.url)}" rel="external noopener noreferrer">`,
    `${escapeHtml(row.price.kindLabel)}${authority}</a>`,
    `<span class="source-read">read ${dateTag(source.readAt)}</span>`
  ].join('');
}

function modelCell(row) {
  const intake = row.catalogue.intakeSeenAt
    ? `<span class="row-note">Registry intake read ${dateTag(row.catalogue.intakeSeenAt)}</span>`
    : '<span class="row-note">Curated catalogue row</span>';
  return `<strong>${escapeHtml(row.name)}</strong>${intake}`;
}

function catalogueCheckCell(row) {
  const verified = row.catalogue.lastVerified !== null;
  const detail = verified
    ? dateTag(row.catalogue.verificationDetail)
    : `<span class="verification-detail">${escapeHtml(SITE02_NO_RECORDED_CHECK)}</span>`;
  return [
    `<span class="verification ${verified ? 'verified' : 'unverified'}">`,
    `${escapeHtml(row.catalogue.verification)}</span>`,
    `<span class="verification-detail">${detail}</span>`
  ].join('');
}

function sourceEvidenceCards(evidence) {
  const catalogue = evidence.sources.catalogue;
  const price = evidence.sources.priceIndex;
  const registry = evidence.sources.registry;
  const provider = evidence.sources.providerPrices;
  const reference = evidence.sources.referencePrices;

  return [
    '<div class="evidence-grid">',
    '<div><dt>Catalogue maintenance reading</dt><dd>',
    dateTag(catalogue.check.checkedAt),
    '</dd></div>',
    '<div><dt>Registry intake</dt><dd>',
    dateTag(catalogue.intake.generatedAt),
    '</dd></div>',
    '<div><dt>Price-index projection</dt><dd>',
    dateTag(price.generatedAt),
    '</dd></div>',
    '<div><dt>Committed ledger boundary</dt><dd>',
    dateTag(price.ledger.asOf),
    '</dd></div>',
    '<div><dt>Registry snapshot</dt><dd>',
    dateTag(registry.latestReadAt),
    ` · first run ${dateTag(registry.firstRunAt)}</dd></div>`,
    '<div><dt>Provider endpoint prices</dt><dd>',
    provider.map((source) => `${escapeHtml(source.id)}: ${dateTag(source.readAt)}`).join(' · '),
    '</dd></div>',
    '<div><dt>Reference catalogues</dt><dd>',
    reference.map((source) => `${escapeHtml(source.id)}: ${dateTag(source.readAt)}`).join(' · '),
    '</dd></div>',
    '</div>'
  ].join('');
}

const BASE_STYLE = `
:root{color-scheme:light dark;--bg:#0b1020;--panel:#121a2e;--panel2:#17213a;--text:#e8edf7;--muted:#a9b4c8;--line:#2a3858;--link:#7dd3fc;--good:#86efac;--warn:#fde68a;--accent:#a78bfa}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:var(--link)}main{width:min(1180px,calc(100% - 32px));margin:0 auto;padding:56px 0 80px}header h1{font-size:clamp(2rem,5vw,4.4rem);line-height:1.03;margin:12px 0 18px;max-width:900px}h2{font-size:clamp(1.45rem,3vw,2.2rem);margin:54px 0 14px}h3{font-size:1.05rem;margin:0 0 12px}.eyebrow{color:var(--accent);font-weight:750;letter-spacing:.12em;text-transform:uppercase;font-size:.78rem}.lede{max-width:850px;color:var(--muted);font-size:1.08rem}.notice{border:1px solid var(--line);border-left:4px solid var(--accent);background:var(--panel);padding:16px 18px;border-radius:10px;margin:28px 0}.evidence-grid,.stat-grid,.ledger-grid{display:grid;gap:12px}.evidence-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.evidence-grid>div,.stat-grid>div,.ledger-grid>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px}.evidence-grid dt,.ledger-grid dt{color:var(--muted);font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.evidence-grid dd,.ledger-grid dd{margin:6px 0 0}.stat-grid{grid-template-columns:repeat(auto-fit,minmax(155px,1fr))}.stat-grid span{display:block;color:var(--muted);font-size:.82rem}.stat-grid strong{display:block;font-size:1.45rem;margin-top:5px}.ledger-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.ledger-grid dl{display:grid;grid-template-columns:1fr auto;gap:7px 16px;margin:0}.ledger-grid dd{text-align:right}.compact-list{list-style:none;padding:0;margin:0}.compact-list li{display:flex;justify-content:space-between;gap:20px;padding:7px 0;border-bottom:1px solid var(--line)}.table-wrap{overflow:auto;border:1px solid var(--line);border-radius:12px;background:var(--panel)}table{width:100%;border-collapse:collapse;min-width:920px}th,td{text-align:left;padding:12px 14px;border-bottom:1px solid var(--line);vertical-align:top}th{position:sticky;top:0;background:var(--panel2);font-size:.78rem;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}tbody tr:last-child td{border-bottom:0}.number{font-variant-numeric:tabular-nums}.source-read,.row-note,.verification-detail,.muted{display:block;color:var(--muted);font-size:.78rem;margin-top:3px}.verification{display:inline-block;font-size:.75rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;border-radius:999px;padding:3px 8px}.verification.verified{color:var(--good);background:rgba(134,239,172,.12)}.verification.unverified{color:var(--warn);background:rgba(253,230,138,.12)}.note{color:var(--muted);font-size:.9rem}.footer{margin-top:60px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:.88rem}@media (prefers-color-scheme:light){:root{--bg:#f7f9fc;--panel:#fff;--panel2:#eef3fa;--text:#162036;--muted:#5e6b80;--line:#d8e0ec;--link:#075985;--good:#166534;--warn:#854d0e;--accent:#6d28d9}}`;

/** Render the root fallback document. The result contains no client-side script. */
export function renderSite02Index(evidence) {
  const rows = evidence.rows.map((row) => [
    '<tr>',
    `<td>${modelCell(row)}</td>`,
    `<td>${escapeHtml(row.provider)}</td>`,
    `<td>${catalogueCheckCell(row)}</td>`,
    `<td class="number">${escapeHtml(row.price.inputLabel)}</td>`,
    `<td class="number">${escapeHtml(row.price.outputLabel)}</td>`,
    `<td>${priceSourceCell(row)}</td>`,
    '</tr>'
  ].join(''));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<link rel="canonical" href="${escapeHtml(evidence.canonicalUrl)}">
<title>Model catalogue and price evidence — static fallback</title>
<meta name="description" content="A dated, read-only catalogue and price evidence snapshot published as a static fallback.">
<style>${BASE_STYLE}</style>
</head>
<body>
<main>
<header>
<p class="eyebrow">Static read-only fallback</p>
<h1>Model catalogue and price evidence</h1>
<p class="lede">A dated snapshot of committed catalogue and published-price evidence. This document is static and contains no live service state.</p>
<div class="notice"><strong>Only the root route is public.</strong> Other paths return 404. The canonical URL remains <a href="${escapeHtml(evidence.canonicalUrl)}">${escapeHtml(evidence.canonicalUrl)}</a>, and this fallback is excluded from indexing.</div>
<div class="notice"><strong>Unavailable in this fallback:</strong> live status, latency or throughput, status and ledger history, accounts, the assistant, data APIs and <code>/healthz</code>. Their absence is not an operational reading.</div>
</header>

<section aria-labelledby="evidence-dates">
<h2 id="evidence-dates">Evidence dates</h2>
<p class="note">Each date below belongs to the reading named beside it. Dates from different sources are not merged.</p>
${sourceEvidenceCards(evidence)}
<p class="note">The artifact build time appears only in <code>manifest.json</code>; it is not a source read date and does not make any evidence newer.</p>
</section>

<section aria-labelledby="catalogue-evidence">
<h2 id="catalogue-evidence">Catalogue and price evidence</h2>
<p class="note">${escapeHtml(evidence.counts.catalogueRows)} rows: ${escapeHtml(evidence.counts.curatedRows)} curated and ${escapeHtml(evidence.counts.intakeRows)} registry-intake rows. ${escapeHtml(evidence.counts.pricedRows)} rows carry a published price; ${escapeHtml(evidence.counts.unpricedRows)} do not. Catalogue verification and price-source dates remain separate.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Model</th><th>Provider</th><th>Catalogue check</th><th>Input / 1M</th><th>Output / 1M</th><th>Price source</th></tr></thead>
<tbody>${rows.join('')}</tbody>
</table>
</div>
<p class="note">A missing price is <strong>Not published</strong>. A published zero remains zero because it is an evidenced offer, not an absent value.</p>
</section>

<footer class="footer">
<p>Static catalogue-and-price evidence. No client-side code, server process or live application route is part of this artifact.</p>
</footer>
</main>
</body>
</html>
`;
}

/** Render the 404 document used for every route other than `/`. */
export function renderSite02NotFound(evidence) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<link rel="canonical" href="${escapeHtml(evidence.canonicalUrl)}">
<title>404 — route not published — static fallback</title>
<meta name="description" content="This route is not published by the static fallback.">
<style>${BASE_STYLE}</style>
</head>
<body>
<main>
<header>
<p class="eyebrow">Static read-only fallback</p>
<h1>404 — route not published</h1>
<p class="lede">Only the root route is public in this artifact. This address is not a catalogue or price route.</p>
<div class="notice"><a href="/">Return to the catalogue and price evidence</a>.</div>
</header>
<footer class="footer"><p>Canonical URL: <a href="${escapeHtml(evidence.canonicalUrl)}">${escapeHtml(evidence.canonicalUrl)}</a>.</p></footer>
</main>
</body>
</html>
`;
}

/** The complete Cloudflare Pages header file. */
export function renderSite02Headers() {
  return `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  Content-Security-Policy: default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
`;
}

/** Robots policy: this artifact is not for crawlers. */
export function renderSite02Robots() {
  return `User-agent: *
Disallow: /
`;
}

/** The audit-only manifest. It is deliberately not an installable web-app manifest. */
export function renderSite02Manifest(evidence) {
  return JSON.stringify({
    kind: 'modelpulse.site-02.audit-manifest',
    purpose: 'audit-only; this file is not an installable web-app manifest',
    artifactBuiltAt: evidence.artifactBuiltAt,
    sourceRevision: evidence.sourceRevision,
    sourceDirty: evidence.sourceDirty,
    sourceFingerprint: evidence.sourceFingerprint,
    canonicalUrl: evidence.canonicalUrl,
    routes: {
      public: [evidence.publicRoute],
      notFound: [evidence.notFoundRoute]
    },
    sources: evidence.sources,
    counts: evidence.counts,
    unavailable: [
      'live-status',
      'latency-throughput',
      'status-history',
      'ledger-history',
      'accounts',
      'assistant',
      'data-apis',
      'healthz'
    ],
    rows: evidence.rows
  }, null, 2) + '\n';
}

/** Render every file in the artifact. */
export function renderSite02Artifact(evidence) {
  return {
    'index.html': renderSite02Index(evidence),
    '404.html': renderSite02NotFound(evidence),
    'robots.txt': renderSite02Robots(),
    '_headers': renderSite02Headers(),
    'manifest.json': renderSite02Manifest(evidence)
  };
}

/** Find claims that this artifact is not allowed to make. */
export function findForbiddenClaims(text) {
  const lower = String(text ?? '').toLowerCase();
  return SITE02_FORBIDDEN_CLAIMS.filter((claim) => lower.includes(claim));
}

/** Validate the evidence contract before anything is written. */
export function validateSite02Evidence(evidence) {
  const issues = [];
  if (evidence.canonicalUrl !== SITE02_CANONICAL_URL) issues.push('canonical URL is wrong');
  if (evidence.publicRoute !== SITE02_PUBLIC_ROUTE) issues.push('public route is wrong');
  if (evidence.notFoundRoute !== SITE02_NOT_FOUND_ROUTE) issues.push('not-found route is wrong');
  if (!Number.isFinite(Date.parse(evidence.artifactBuiltAt))) issues.push('artifact build time is invalid');
  if (!String(evidence.sourceRevision ?? '').trim()) issues.push('source revision is missing');
  if (typeof evidence.sourceDirty !== 'boolean') issues.push('source dirty state is missing');
  if (!/^[0-9a-f]{64}$/.test(String(evidence.sourceFingerprint ?? ''))) {
    issues.push('source fingerprint is invalid');
  }

  for (const row of evidence.rows) {
    try {
      assertPricedRowEvidence(row);
    } catch (error) {
      issues.push(error.message);
    }
    if (!row.catalogue.lastVerified) {
      if (row.catalogue.verification !== SITE02_UNVERIFIED) {
        issues.push(`row ${row.id} lost its Unverified label`);
      }
      if (row.catalogue.verificationDetail !== SITE02_NO_RECORDED_CHECK) {
        issues.push(`row ${row.id} lost its No recorded check label`);
      }
    }
  }

  return issues;
}
