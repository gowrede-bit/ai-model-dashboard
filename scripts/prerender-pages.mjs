/**
 * Prerender the crawlable pages: `/models/<id>/`, `/compare/<a>-vs-<b>/`, and the
 * legal & trust pages at top-level paths (`/privacy`, `/methodology`, …).
 *
 *   npm run build            (runs this after vite)
 *   SITE_ORIGIN=https://example.com npm run build
 *
 * ## Why this exists
 *
 * The app is a single-page app: every route is the same `index.html`, so a crawler that does
 * not run JavaScript sees one page with an empty `<div id="root">` and no idea that 45 models
 * exist. That is the gap the competitor scoreboard ranks as the biggest traffic loss — everyone
 * else has per-model pages, and almost nobody has good X-vs-Y pages.
 *
 * This script writes a real HTML document per page, with the specification table already in
 * the markup, then leaves the SPA bundle in place so a browser that *does* run JavaScript gets
 * the full interactive app on top. No JavaScript is required to read the facts; JavaScript is
 * required to measure anything, which is the honest split.
 *
 * ## The rules it must not break
 *
 *  - **Nothing is invented.** Every value comes from `src/data/modelsData.ts` through the same
 *    formatters the app uses (`priceLabel`, `contextWindowLabel`, …) — imported, not
 *    reimplemented, so a static page and the drawer cannot word a figure differently.
 *  - **An absence stays an absence.** A model with no benchmark score says so; it does not get
 *    a 0%. A price that was never published says "Not published", never "$0".
 *  - **Scope is stated.** These pages are generated from the *hand-curated* catalogue. The live
 *    app also carries registry listings, and it measures latency and throughput in the browser;
 *    the footer says both, because a static page that looked complete would be claiming a
 *    coverage it does not have.
 *  - **Status is labelled.** A static page cannot probe anything, so the status row is the
 *    catalogue's recorded value and is labelled as such — not as a live reading.
 *
 * `SITE_ORIGIN` is required for canonical URLs and the sitemap. The default below is the
 * intended production origin; set it at deploy time or the canonical tags will point at the
 * wrong host.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { register } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The app's modules are written for a bundler (extensionless relative imports). This hook lets
// Node resolve them so the page generator can import the same formatters the UI uses.
register('./lib/ts-resolve.mjs', import.meta.url);

import { isPlaceholderOrigin, resolveSiteOrigin } from '../shared/site.mjs';
import { FIELD_LABELS } from './lib/catalogueResearch.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, 'dist');

const SITE_ORIGIN = resolveSiteOrigin();
if (isPlaceholderOrigin(SITE_ORIGIN)) {
  console.warn(
    `[prerender] SITE_ORIGIN is not set; canonicals and the sitemap use the placeholder ${SITE_ORIGIN}. ` +
      'This build cannot go live — scripts/check-deploy-origin.mjs will refuse it.'
  );
}
const BUILD_DATE = new Date().toISOString().slice(0, 10);
/**
 * The private-launch switch.
 *
 * `SITE_NOINDEX=true npm run build` writes `noindex,nofollow` into every document and
 * `Disallow: /` into robots.txt. The public build is the same command without the variable, so
 * there is no code change between the two launches — just the environment the build ran under.
 */
const PRIVATE_LAUNCH = process.env.SITE_NOINDEX === 'true';

/** How many models per category get X-vs-Y pages, and how many cross-category headline pairs. */
const PAIRS_PER_CATEGORY_CAP = 12;
const HEADLINE_PAIR_COUNT = 6;

const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;

const { MODELS_DATA } = await import(src('data/modelsData.ts'));
const { BENCHMARKS } = await import(src('data/benchmarksData.ts'));
const {
  priceLabel,
  contextWindowLabel,
  rateLimitLabel,
  formatMoney,
  documentationScore
} = await import(src('services/metricSelectors.ts'));
const { benchmarkReadingsOf, formatBenchmarkScore } = await import(src('services/benchmarkSelectors.ts'));
const { deprecationRadar, freeTierIndex, providerAlternatives, subscriptionIndex, rateLimitIndex } = await import(
  src('data/directoryContent.ts')
);
const { catalogueFreshness, freshnessSummary } = await import(
  src('services/catalogueFreshness.ts')
);
const { canonicalPair, comparePagePath, modelPagePath } = await import(src('services/pageSlugs.ts'));
const { isRecommendable, lifecycleLabel, lifecycleOf, successorOf } = await import(
  src('services/modelLifecycle.ts')
);
const { CATALOGUE_CHANGELOG } = await import(src('data/catalogueChangelog.ts'));
const {
  LEGAL_PAGES,
  LEGAL_PAGE_SLUGS,
  LEGAL_UPDATED,
  legalPagePath
} = await import(src('data/legalPages.ts'));
const {
  BEST_TOPICS,
  PROVIDER_PAGES,
  bestPagePath,
  bestTopicLastVerified,
  providerPagePath,
  rankBestModels
} = await import(src('data/directoryPages.ts'));
const { API_AUTH, API_ENDPOINTS, API_KEY_NOTE, API_LIMITS, API_NOT_PLANNED, apiPlanReviewSentence } = await import(
  src('data/apiPlan.ts')
);
const { AUDIT_REPORT } = await import(src('data/auditReport.ts'));
const { PRICE_INDEX_DATA } = await import(src('data/priceIndexData.ts'));
const { CATALOGUE_INTAKE_RESEARCH } = await import(src('data/catalogueIntakeResearch.ts'));
const { CATALOGUE_NAME, catalogueProviderName } = await import(
  src('services/catalogueOnly.ts')
);
const {
  KNOWN_MODELS_DESCRIPTION,
  KNOWN_MODELS_TITLE,
  KNOWN_INDEX_SCOPE_NOTE
} = await import(src('data/knownModels.ts'));

/**
 * The known-models index, read from the built file.
 *
 * The browser page fetches the same file, so a crawler and a reader see the same rails, the
 * same counts and the same sample rows. A build without the file says the index is unavailable
 * rather than pretending it is empty.
 */
const knownModelsPayload = await (async () => {
  for (const path of [join(ROOT, 'dist', 'known-models.json'), join(ROOT, 'public', 'known-models.json')]) {
    try {
      return JSON.parse(await readFile(path, 'utf8'));
    } catch {
      /* try the next one */
    }
  }
  return null;
})();

// ── helpers ────────────────────────────────────────────────────────────────────

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Everything that reaches markup goes through this. Seed data is trusted to be true, not safe. */
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

const dash = '<span class="pr-absent">—</span>';

/** The status vocabulary the catalogue uses, in words a reader recognises. */
const STATUS_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  rate_limited: 'Rate limited',
  deprecated: 'Deprecated'
};

/**
 * One specification row, as `[label, html, note]`.
 *
 * `note` is the honesty slot: it carries "not published" explanations and the source link,
 * so a reader can see which figures are citations and which are the catalogue's own record.
 */
function specRows(model) {
  const rows = [];
  const provenance = model.provenance ?? {};
  const lifecycle = lifecycleOf(model);
  const historical = lifecycle === 'retired' || lifecycle === 'deprecated';

  const sourced = (field, text) => {
    const ref = provenance[field];
    if (!ref?.url) return esc(text);
    return `${esc(text)} <a class="pr-src" href="${esc(ref.url)}" rel="noreferrer">source</a>`;
  };
  const sourceLink = (ref) =>
    ref?.url ? ` <a class="pr-src" href="${esc(ref.url)}" rel="noreferrer">source</a>` : '';

  rows.push([
    'Provider',
    `<a href="${esc(providerPagePath(model.providerId))}">${esc(model.providerName)}</a>`,
    ''
  ]);
  rows.push(['Category', esc(model.categoryLabel), '']);
  // `status` is the legacy health field. Retired/deprecated rows are forced to `deprecated` so
  // old pills cannot paint them green, but showing that internal value beside `Lifecycle:
  // Retired` reads like two contradictory statuses. Lifecycle is the whole answer there.
  if (!historical) {
    rows.push([
      'Status (catalogue)',
      esc(STATUS_LABEL[model.status] ?? model.status),
      'Recorded in the catalogue. Live reachability is probed in your browser, not on this page.'
    ]);
  }
  rows.push([
    'Lifecycle',
    esc(lifecycleLabel(lifecycle)),
    lifecycle === 'unverified'
      ? 'Facts have not been checked against the provider’s current model list.'
      : 'A catalogue decision, separate from a temporary outage.'
  ]);
  rows.push([
    'Last checked',
    model.lastVerified ? esc(model.lastVerified) : dash,
    'The date a human last checked this entry against the provider’s own sources.'
  ]);
  rows.push(['API format', esc(model.apiFormat), '']);
  rows.push(['Modality', model.modality ? sourced('modality', model.modality) : dash, '']);
  rows.push(['Free tier', esc(model.freeTierType), '']);
  rows.push([
    'Price per 1M tokens',
    model.pricing.inputPerMillion === undefined && model.pricing.outputPerMillion === undefined
      ? '<span class="pr-absent">Not published</span>'
      : `${esc(priceLabel(model))}${sourceLink(model.pricing.source)}`,
    historical
      ? 'The last recorded price. It is history, not a current offer.'
      : model.pricing.priceSource === 'gateway'
        ? 'A gateway listing — the aggregator’s rate, not the publisher’s.'
        : ''
  ]);
  rows.push([
    'Input / output per 1M',
    model.pricing.inputPerMillion === undefined && model.pricing.outputPerMillion === undefined
      ? '<span class="pr-absent">Not published</span>'
      : `${model.pricing.inputPerMillion === undefined ? '—' : esc(formatMoney(model.pricing.inputPerMillion))} / ${
          model.pricing.outputPerMillion === undefined ? '—' : esc(formatMoney(model.pricing.outputPerMillion))
        }`,
    ''
  ]);
  rows.push(['Context window', sourced('contextWindow', contextWindowLabel(model, 'exact')), '']);
  rows.push([
    'Max output tokens',
    typeof model.maxOutputTokens === 'number'
      ? sourced('maxOutputTokens', model.maxOutputTokens.toLocaleString('en-US'))
      : dash,
    ''
  ]);
  rows.push(['Parameters', model.parameterSize ? sourced('parameterSize', model.parameterSize) : dash, '']);
  rows.push(['Knowledge cutoff', model.knowledgeCutoff ? sourced('knowledgeCutoff', model.knowledgeCutoff) : dash, '']);
  rows.push([
    'Released',
    model.releaseDate ? sourced('releaseDate', model.releaseDate) : dash,
    ''
  ]);
  rows.push([
    'Official docs',
    model.officialDocUrl
      ? `<a href="${esc(model.officialDocUrl)}" rel="noreferrer">${esc(model.officialDocUrl)}</a>`
      : dash,
    ''
  ]);
  rows.push([
    'Rate limits',
    `${esc(rateLimitLabel(model))}${sourceLink(model.rateLimits.source)}`,
    model.rateLimits.notes ? esc(model.rateLimits.notes) : ''
  ]);
  rows.push([
    'Credit card',
    model.requiresCreditCard ? 'Required' : 'Not required',
    ''
  ]);
  rows.push(['Best for', model.bestFor.length > 0 ? esc(model.bestFor.join(' · ')) : dash, '']);

  return rows;
}

/** The benchmark block: recorded scores with citations, or one explicit absence. */
function benchmarkBlock(model) {
  const readings = benchmarkReadingsOf(model);
  if (readings.length === 0) {
    return `<p class="pr-absent-line">No benchmark score is recorded for this model. A missing score is
      not a zero — it means nobody has read a figure from the benchmark’s own leaderboard yet.</p>`;
  }
  const items = readings
    .map(
      (reading) =>
        `<li><strong>${esc(reading.label)}</strong> ${esc(formatBenchmarkScore(reading.score))}
         <span class="pr-muted">— ${esc(reading.measures)}</span>
         <a class="pr-src" href="${esc(reading.source.url)}" rel="noreferrer">leaderboard</a></li>`
    )
    .join('');
  return `<ul class="pr-bench">${items}</ul>`;
}

/**
 * The research block: what was read from the publisher's own pages, in the publisher's words.
 *
 * Every fact carries the quote it was read from and a link to the page, so a reader can click
 * through and check the sentence for themselves. The vendor's direct rate limits and prices are
 * shown here and labelled as the vendor's own API — they are not this listing's terms, because
 * this listing is a gateway offer and the gateway sets its own.
 */
function researchBlock(model) {
  const record = (CATALOGUE_INTAKE_RESEARCH?.records ?? []).find((entry) => entry.modelId === model.id);
  if (!record) return '';

  const sourceByUrl = new Map(
    (record.sources ?? []).map((source) => [String(source.url).replace(/\/+$/, ''), source])
  );
  const link = (url) => {
    const source = sourceByUrl.get(String(url ?? '').replace(/\/+$/, ''));
    const label = source?.title ? String(source.title).split('|')[0].trim() : String(url ?? '');
    return `<a class="pr-src" href="${esc(url)}" rel="noreferrer">${esc(label || 'vendor page')}</a>`;
  };

  const facts = (record.facts ?? []).map((fact) => {
    const value = typeof fact.value === 'number' ? fact.value.toLocaleString('en-US') : fact.value;
    return `<li><strong>${esc(FIELD_LABELS[fact.field] ?? fact.field)}</strong> ${esc(value)}
      ${link(fact.sourceUrl)}
      <blockquote>${esc(fact.quote)}</blockquote></li>`;
  });

  const gaps = (record.gaps ?? [])
    .map((gap) => FIELD_LABELS[gap] ?? gap)
    .filter(Boolean);

  const vendor = [];
  for (const limits of record.vendorRateLimits ?? []) {
    const parts = [];
    if (limits.tier) parts.push(esc(limits.tier));
    if (limits.rpm) parts.push(`${limits.rpm.toLocaleString('en-US')} RPM`);
    if (limits.rpd) parts.push(`${limits.rpd.toLocaleString('en-US')} requests/day`);
    if (limits.tpm) parts.push(`${limits.tpm.toLocaleString('en-US')} tokens/min`);
    if (limits.inputTpm) parts.push(`${limits.inputTpm.toLocaleString('en-US')} input tokens/min`);
    if (limits.outputTpm) parts.push(`${limits.outputTpm.toLocaleString('en-US')} output tokens/min`);
    if (limits.concurrent) parts.push(`${limits.concurrent} concurrent`);
    if (limits.monthlyQuota) parts.push(esc(limits.monthlyQuota));
    vendor.push(`<li><strong>${esc(FIELD_LABELS.vendorRateLimits)}</strong> ${parts.join(' · ') || esc(limits.notes ?? 'as published')}
      ${link(limits.sourceUrl)}
      <blockquote>${esc(limits.quote)}</blockquote></li>`);
  }
  /**
   * A vendor's own price, in the currency the publisher printed.
   *
   * The catalogue's own prices are USD, so `formatMoney` may print a dollar sign. A publisher's
   * direct price may not be in dollars — a Chinese publisher quotes yuan — and the currency is
   * only stored when the page's own quote contains it, so it can be shown without guessing.
   */
  const vendorMoney = (amount, currency) => {
    const code = String(currency ?? '').trim().toUpperCase();
    const value = Number(amount);
    if (!Number.isFinite(value)) return '—';
    if (!code || code === 'USD') return formatMoney(value);
    return `${Number(value.toFixed(4))} ${code}`;
  };

  for (const pricing of record.vendorPricing ?? []) {
    const parts = [];
    if (pricing.inputPerMillion !== undefined) {
      parts.push(`${esc(vendorMoney(pricing.inputPerMillion, pricing.currency))} per 1M input tokens`);
    }
    if (pricing.outputPerMillion !== undefined) {
      parts.push(`${esc(vendorMoney(pricing.outputPerMillion, pricing.currency))} per 1M output tokens`);
    }
    if (pricing.cacheReadPerMillion !== undefined) {
      parts.push(`${esc(vendorMoney(pricing.cacheReadPerMillion, pricing.currency))} per 1M cache-read tokens`);
    }
    if (pricing.cacheWritePerMillion !== undefined) {
      parts.push(`${esc(vendorMoney(pricing.cacheWritePerMillion, pricing.currency))} per 1M cache-write tokens`);
    }
    vendor.push(`<li><strong>${esc(FIELD_LABELS.vendorPricing)}</strong> ${parts.join(' · ') || 'as published'}
      ${pricing.condition ? `<span class="pr-muted">— ${esc(pricing.condition)}</span>` : ''}
      ${link(pricing.sourceUrl)}
      <blockquote>${esc(pricing.quote)}</blockquote></li>`);
  }
  const vendorCount = (record.vendorRateLimits?.length ?? 0) + (record.vendorPricing?.length ?? 0);

  return `<h2>Researched from vendor documentation</h2>
  <p class="pr-muted">Read ${esc(record.researchedAt)} · ${(record.sources ?? []).length} publisher
    page(s) · ${(record.facts ?? []).length} verified fact(s)${
      vendorCount > 0 ? ` and ${vendorCount} vendor-direct figure(s)` : ''
    }. Each fact below is a verbatim quote from the publisher’s own page, so every claim can be
    checked at the source.</p>
  ${facts.length > 0 ? `<ul class="pr-research">${facts.join('')}</ul>` : ''}
  ${gaps.length > 0 ? `<p class="pr-absent-line">Not established from the publisher’s pages:
    ${esc(gaps.join(', '))}. An unknown field is unknown — it is never a zero.</p>` : ''}
  ${vendor.length > 0 ? `<h3>The publisher’s direct API</h3>
    <p class="pr-muted">These are the publisher’s own numbers for its own API. This listing is sold
    by a gateway, whose price and limits are its own.</p>
    <ul class="pr-research pr-research--vendor">${vendor.join('')}</ul>` : ''}`;
}

function table(rows) {
  return `<table class="pr-table"><tbody>${rows
    .map(
      ([label, value, note]) =>
        `<tr><th scope="row">${label}</th><td>${value}${
          note ? `<div class="pr-note">${note}</div>` : ''
        }</td></tr>`
    )
    .join('')}</tbody></table>`;
}

const PAGE_STYLE = `
  .pr-page{max-width:820px;margin:0 auto;padding:32px 20px 64px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#e8ecf4;background:#0b0f17;min-height:100vh;line-height:1.55}
  .pr-page a{color:#7FB2FF}
  .pr-brand{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#9aa4b6;margin:0 0 18px}
  .pr-brand a{color:#9aa4b6;text-decoration:none}
  .pr-page h1{font-size:28px;line-height:1.2;margin:0 0 6px}
  .pr-sub{color:#9aa4b6;margin:0 0 22px;font-size:15px}
  .pr-cta{display:inline-block;margin:0 10px 18px 0;padding:9px 14px;border:1px solid #2a3346;border-radius:10px;text-decoration:none;font-size:14px}
  .pr-table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0 22px}
  .pr-table-wrap{overflow-x:auto;margin:8px 0 22px}
  .pr-table-wrap .pr-table{min-width:620px;margin:0}
  .pr-table th,.pr-table td{text-align:left;padding:9px 10px;border-bottom:1px solid #1d2432;vertical-align:top}
  .pr-table th{width:190px;color:#9aa4b6;font-weight:500}
  .pr-table td{font-variant-numeric:tabular-nums}
  .pr-note{font-size:12px;color:#7d8798;margin-top:3px}
  .pr-absent,.pr-absent-line{color:#7d8798}
  .pr-absent-line{font-size:14px;max-width:640px}
  .pr-bench{padding-left:18px;font-size:14px}
  .pr-bench li{margin-bottom:6px}
  .pr-research{list-style:none;padding-left:0;margin:0 0 18px;font-size:14px}
  .pr-research li{border:1px solid #1d2432;border-radius:10px;padding:11px 13px;margin-bottom:9px;background:#0f1420}
  .pr-research strong{color:#e8ecf4}
  .pr-research blockquote{margin:8px 0 0;padding:8px 11px;border-left:3px solid #2a3346;background:#0b0f17;color:#c6cddb;font-size:13px;line-height:1.6}
  .pr-research--vendor li{border-color:#3a2f52;background:#12101c}
  .pr-research--vendor blockquote{border-left-color:#6b5a9a}
  .pr-muted{color:#7d8798}
  .pr-src{font-size:12px;margin-left:4px}
  .pr-foot{margin-top:34px;padding-top:16px;border-top:1px solid #1d2432;font-size:12px;color:#7d8798}
  .pr-cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  .pr-lede{font-size:16px;color:#c6cddb;margin:0 0 4px}
  .pr-updated{font-size:12px;color:#7d8798;margin:0 0 8px}
  .pr-eyebrow{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#7d8798;margin:0 0 6px}
  .pr-nowrap{white-space:nowrap}
  .pr-data th{width:auto}
  .pr-data td{font-variant-numeric:tabular-nums}
  .pr-data td a{text-decoration:none}
  .pr-data td a:hover{text-decoration:underline}
  .pr-rank{width:30px;color:#7d8798}
  .pr-method{border:1px solid #2a3346;border-left:3px solid #7FB2FF;border-radius:10px;padding:14px 16px;margin:18px 0}
  .pr-method h2{margin:0 0 6px}
  .pr-method p{font-size:13px;color:#c6cddb;line-height:1.6;margin:0 0 6px}
  .pr-method p:last-child{margin-bottom:0}
  .pr-page h2{font-size:17px;line-height:1.3;margin:26px 0 8px;color:#e8ecf4}
  .pr-lifecycle{border:1px solid #3a2f52;background:#171322;border-radius:10px;padding:13px 15px;margin:0 0 18px;font-size:14px;color:#c6cddb}
  .pr-lifecycle strong{display:block;color:#e8ecf4;margin-bottom:4px}
  .pr-lifecycle p{margin:0 0 6px}
  .pr-lifecycle--retired{border-color:#4c2b39;background:#1d1319}
  .pr-lifecycle--deprecated{border-color:#4a3a22;background:#1d1810}
  .pr-lifecycle--unverified{border-color:#2a3346;background:#121722}
  .pr-lifecycle a{color:#9dc0ff}
  .pr-body p{font-size:14px;color:#c6cddb;line-height:1.65;margin:0 0 10px}
  .pr-body ul{margin:0 0 12px;padding-left:20px;font-size:14px;color:#c6cddb;line-height:1.6}
  .pr-body li{margin-bottom:6px}
  .pr-links{list-style:none;padding-left:0}
  .pr-links li{margin-bottom:8px}
  .pr-links a{color:#7FB2FF;text-decoration:none}
  .pr-links a:hover{text-decoration:underline}
  .pr-eyebrow{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7d8798;margin:0 0 6px}
  .pr-alt{list-style:none;padding-left:0;margin:0 0 22px}
  .pr-chips{list-style:none;padding-left:0;margin:0 0 22px;display:flex;flex-wrap:wrap;gap:8px}
  .pr-chips li a{display:inline-flex;align-items:center;padding:8px 12px;border:1px solid #1d2432;border-radius:999px;color:#7FB2FF;text-decoration:none;font-size:14px;line-height:1.2}
  .pr-chips li a:hover{text-decoration:underline}
  .pr-alt li{border:1px solid #1d2432;border-radius:10px;padding:10px 12px;margin-bottom:8px;background:#0f1420}
  .pr-alt a{color:#7FB2FF;text-decoration:none;font-weight:600}
  .pr-alt a:hover{text-decoration:underline}
  .pr-link-note{font-size:12px;color:#7d8798;margin-left:4px}
  .pr-legalnav{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px}
  .pr-legalnav a{font-size:12px;color:#9aa4b6;text-decoration:none}
  .pr-legalnav a:hover{color:#e8ecf4;text-decoration:underline}
  .pr-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:22px 0}
  .pr-stat{border:1px solid #1d2432;border-radius:10px;padding:12px 14px;background:#0f1420}
  .pr-stat strong{display:block;font:600 22px/1.15 ui-monospace,SFMono-Regular,Menlo,monospace;color:#e8ecf4}
  .pr-stat span{font-size:12px;color:#7d8798;line-height:1.45}
  .pr-finding{margin-top:22px;padding-top:16px;border-top:1px solid #1d2432}
  .pr-finding:first-of-type{margin-top:16px;padding-top:0;border-top:0}
  .pr-finding h3{margin:0 0 10px;font-size:16px;line-height:1.35}
  .pr-finding dl{margin:0;display:grid;gap:4px}
  .pr-finding dt{font:500 11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:#7d8798;margin-top:8px}
  .pr-finding dd{margin:0;font-size:14px;color:#c6cddb;line-height:1.6}
  .pr-finding dd strong{color:#e8ecf4}
  .pr-chart{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin:22px 0 8px;padding:16px 12px 12px;border:1px solid #1d2432;border-radius:10px;background:#0f1420;overflow-x:auto}
  .pr-col{display:flex;flex-direction:column;align-items:center;flex:1 1 0;min-width:52px}
  .pr-col .above,.pr-col .below{display:flex;flex-direction:column;width:100%;height:56px}
  .pr-col .above{justify-content:flex-end}
  .pr-col .below{justify-content:flex-start}
  .pr-col .axis{width:100%;height:1px;background:#2a3446}
  .pr-col .bar{width:min(40px,64%);margin:0 auto;border-radius:2px}
  .pr-col .up{background:#DC2626}
  .pr-col .down{background:#10B981}
  .pr-col .lab{display:flex;flex-direction:column;align-items:center;margin-top:8px;text-align:center}
  .pr-col .lab strong{font:500 11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;color:#9aa4b6}
  .pr-col .lab em{font:400 10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;font-style:normal;color:#7d8798;white-space:nowrap}
  @media(max-width:640px){.pr-cols{grid-template-columns:1fr}.pr-table th{width:130px}
    .pr-table--moves{min-width:0}
    .pr-table--moves th:last-child,.pr-table--moves td:last-child{display:none}
    .pr-table--tight{min-width:0}
    .pr-table--tight th,.pr-table--tight td,.pr-table--moves th,.pr-table--moves td{padding:8px 6px}}
`;

// ── page bodies ────────────────────────────────────────────────────────────────

/**
 * The one fact a static model page cannot infer from its price: is this still a choice?
 *
 * A page titled "specs, pricing and limits" that describes a model the provider rejects is worse
 * than no page at all — it is a confident recommendation to build on something dead. The notice
 * is separate from the status row because lifecycle is not health, and the successor link is the
 * action the reader came for.
 */
function lifecycleNotice(model) {
  const lifecycle = lifecycleOf(model);
  if (lifecycle === 'active' || lifecycle === 'preview') return '';

  const successor = successorOf(model, MODELS_DATA);
  const successorName = model.successorLabel ?? successor?.shortName ?? null;
  const successorLink =
    successor && successorName
      ? `<p>Migration target: <a href="${esc(modelPagePath(successor.id))}">${esc(successorName)}</a></p>`
      : successorName
        ? `<p>Migration target: ${esc(successorName)}</p>`
        : '';
  const heading =
    lifecycle === 'retired'
      ? `Retired${model.retiredAt ? ` on ${esc(model.retiredAt)}` : ''}`
      : lifecycle === 'deprecated'
        ? `Deprecated${model.deprecatedAt ? ` on ${esc(model.deprecatedAt)}` : ''}`
        : 'Unverified catalogue entry';
  const note =
    model.statusMessage ??
    (lifecycle === 'unverified'
      ? 'Facts have not been checked against the provider’s current model list.'
      : 'The publisher no longer recommends this model.');

  return `<div class="pr-lifecycle pr-lifecycle--${esc(lifecycle)}" role="note">
    <strong>${heading}</strong>
    <p>${esc(note)}</p>
    ${successorLink}
  </div>`;
}

function modelBody(model) {
  const description =
    model.description.length > 0
      ? `<p>${esc(model.description)}</p>`
      : '';
  const lifecycle = lifecycleOf(model);
  const historical = lifecycle === 'retired' || lifecycle === 'deprecated';
  const successor = successorOf(model, MODELS_DATA);
  const primaryCta = historical && successor
    ? `<a class="pr-cta" href="${esc(modelPagePath(successor.id))}">See the successor: ${esc(
        model.successorLabel ?? successor.shortName
      )}</a>`
    : `<a class="pr-cta" href="/app?model=${encodeURIComponent(model.id)}">Open in the live dashboard</a>`;

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>${esc(model.name)}</h1>
  <p class="pr-sub">${esc(model.providerName)} · ${esc(model.categoryLabel)} · ${esc(model.freeTierType)}</p>
  ${lifecycleNotice(model)}
  ${primaryCta}
  <a class="pr-cta" href="/app?tab=compare&amp;compare=${encodeURIComponent(model.id)}">Compare it side by side</a>
  ${description}
  <h2>Specifications</h2>
  ${table(specRows(model))}
  ${researchBlock(model)}
  <h2>Benchmarks</h2>
  ${benchmarkBlock(model)}
  <div class="pr-foot">
    <p>Static page generated from the hand-curated catalogue on ${BUILD_DATE}. The live dashboard
    also carries registry listings, and measures gateway latency and output speed in your browser —
    no measurement is shown on this page, because a static file cannot take one.</p>
    <p><a href="/app">All models</a> · <a href="${esc(providerPagePath(model.providerId))}">${esc(
      model.providerName
    )} provider profile</a> · <a href="/app?tab=compare">Side-by-side comparison</a> ·
    <a href="/app?tab=fastest">Fastest models</a> · <a href="/app?tab=changelog">Catalogue changelog</a></p>
  </div>
</div>`;
}

/** One comparison row: the same dimension on both models. */
function compareRow(label, left, right, note = '') {
  return `<tr><th scope="row">${esc(label)}${
    note ? `<div class="pr-note">${note}</div>` : ''
  }</th><td>${left}</td><td>${right}</td></tr>`;
}

function compareBody(a, b) {
  const price = (m) =>
    m.pricing.inputPerMillion === undefined && m.pricing.outputPerMillion === undefined
      ? '<span class="pr-absent">Not published</span>'
      : esc(priceLabel(m));

  const io = (m) =>
    m.pricing.inputPerMillion === undefined && m.pricing.outputPerMillion === undefined
      ? '<span class="pr-absent">Not published</span>'
      : `${m.pricing.inputPerMillion === undefined ? '—' : esc(formatMoney(m.pricing.inputPerMillion))} / ${
          m.pricing.outputPerMillion === undefined ? '—' : esc(formatMoney(m.pricing.outputPerMillion))
        }`;

  const providerLink = (model) =>
    `<a href="${esc(providerPagePath(model.providerId))}">${esc(model.providerName)}</a>`;

  const rows = [
    compareRow('Provider', providerLink(a), providerLink(b)),
    compareRow('Category', esc(a.categoryLabel), esc(b.categoryLabel)),
    compareRow('Price per 1M tokens', price(a), price(b), 'A gateway listing is qualified as one.'),
    compareRow('Input / output per 1M', io(a), io(b)),
    compareRow('Context window', esc(contextWindowLabel(a, 'exact')), esc(contextWindowLabel(b, 'exact'))),
    compareRow(
      'Max output tokens',
      typeof a.maxOutputTokens === 'number' ? esc(a.maxOutputTokens.toLocaleString('en-US')) : dash,
      typeof b.maxOutputTokens === 'number' ? esc(b.maxOutputTokens.toLocaleString('en-US')) : dash
    ),
    compareRow('Parameters', a.parameterSize ? esc(a.parameterSize) : dash, b.parameterSize ? esc(b.parameterSize) : dash),
    compareRow('Free tier', esc(a.freeTierType), esc(b.freeTierType)),
    compareRow('Rate limits', esc(rateLimitLabel(a)), esc(rateLimitLabel(b))),
    compareRow(
      'Status (catalogue)',
      esc(STATUS_LABEL[a.status] ?? a.status),
      esc(STATUS_LABEL[b.status] ?? b.status),
      'Catalogue record; live probing happens in your browser.'
    ),
    compareRow('API format', esc(a.apiFormat), esc(b.apiFormat)),
    compareRow('Modality', a.modality ? esc(a.modality) : dash, b.modality ? esc(b.modality) : dash),
    compareRow(
      'Best for',
      a.bestFor.length > 0 ? esc(a.bestFor.join(' · ')) : dash,
      b.bestFor.length > 0 ? esc(b.bestFor.join(' · ')) : dash
    )
  ];

  for (const definition of BENCHMARKS) {
    const scoreOf = (m) => {
      const reading = benchmarkReadingsOf(m).find((entry) => entry.id === definition.id);
      if (!reading) return dash;
      return `${esc(formatBenchmarkScore(reading.score))} <a class="pr-src" href="${esc(
        reading.source.url
      )}" rel="noreferrer">leaderboard</a>`;
    };
    rows.push(
      compareRow(definition.label, scoreOf(a), scoreOf(b), esc(definition.measures))
    );
  }

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>${esc(a.name)} vs ${esc(b.name)}</h1>
  <p class="pr-sub">${esc(a.providerName)} against ${esc(b.providerName)} — price, context, limits and recorded benchmarks</p>
  <a class="pr-cta" href="/app?tab=compare&amp;compare=${encodeURIComponent(a.id)},${encodeURIComponent(b.id)}">Open the live comparison</a>
  <a class="pr-cta" href="${esc(modelPagePath(a.id))}">${esc(a.shortName)} specifications</a>
  <a class="pr-cta" href="${esc(modelPagePath(b.id))}">${esc(b.shortName)} specifications</a>
  <table class="pr-table pr-compare"><thead><tr><th scope="col">Dimension</th><th scope="col">${esc(
    a.name
  )}</th><th scope="col">${esc(b.name)}</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  <div class="pr-foot">
    <p>Static page generated from the hand-curated catalogue on ${BUILD_DATE}. Latency and output
    speed are measured in the browser on the live comparison and are not shown here; a benchmark
    with no recorded score shows an em dash rather than a zero.</p>
    <p><a href="/app">All models</a> · <a href="${esc(providerPagePath(a.providerId))}">${esc(
      a.providerName
    )} provider profile</a> · <a href="${esc(providerPagePath(b.providerId))}">${esc(
      b.providerName
    )} provider profile</a> · <a href="/app?tab=compare">Compare any models</a> ·
    <a href="/app?tab=changelog">Catalogue changelog</a></p>
  </div>
</div>`;
}

// ── provider profiles and ranked lists ───────────────────────────────────────

/** A multi-column data table, as opposed to the two-column specification table above. */
function dataTable(headers, rows, className = '') {
  return `<div class="pr-table-wrap"><table class="pr-table pr-data${className ? ` ${className}` : ''}">
  <thead><tr>${headers.map((header) => `<th scope="col">${esc(header)}</th>`).join('')}</tr></thead>
  <tbody>${rows.join('')}</tbody>
</table></div>`;
}

function modelRows(models, { ranked = false } = {}) {
  return models.map(
    (model, index) => `<tr>
    ${ranked ? `<td class="pr-rank">${index + 1}</td>` : ''}
    <td><a href="${esc(modelPagePath(model.id))}">${esc(model.name)}</a>
      <div class="pr-note">${esc(model.categoryLabel)}</div></td>
    ${ranked ? `<td><a href="${esc(providerPagePath(model.providerId))}">${esc(model.providerName)}</a></td>` : ''}
    <td>${esc(priceLabel(model))}</td>
    <td>${esc(contextWindowLabel(model, 'exact'))}</td>
    <td>${esc(model.freeTierType)}</td>
  </tr>`
  );
}

function externalOrAbsent(url, label) {
  return url
    ? `<a href="${esc(url)}" rel="noreferrer" target="_blank">${esc(label)}</a>`
    : '<span class="pr-absent">Not recorded</span>';
}

function providerBody(page) {
  const { provider, currentModels, historicalModels } = page;
  const facts = [
    ['Free tier', esc(provider.freeTierSummary), ''],
    [
      'Credit card',
      provider.creditCardRequired === true
        ? 'Required'
        : provider.creditCardRequired === false
          ? 'Not required'
          : '<span class="pr-absent">Not recorded</span>',
      'A missing answer is not the same as “no card required”.'
    ],
    [
      'Catalogue status',
      esc(STATUS_LABEL[provider.overallStatus] ?? provider.overallStatus),
      'A catalogue record, not a live probe. The dashboard measures gateway reachability.'
    ],
    ['Website', externalOrAbsent(provider.website, provider.website), ''],
    ['Developer console', externalOrAbsent(provider.dashboardUrl, 'Open console'), ''],
    ['API keys', externalOrAbsent(provider.apiKeyHelpUrl, 'Get a key'), ''],
    ['Status page', externalOrAbsent(provider.statusPageUrl, 'Open status page'), ''],
    ['Official pricing', externalOrAbsent(provider.officialPricingUrl, 'Open pricing'), ''],
    ['Rate limits', externalOrAbsent(provider.rateLimitsUrl, 'Rate-limit documentation'), ''],
    ['Sources read', provider.sourcesReadAt ? esc(provider.sourcesReadAt) : '<span class="pr-absent">Not dated</span>', '']
  ];

  const current =
    currentModels.length > 0
      ? dataTable(
          ['Model', 'Lifecycle', 'Published price', 'Context', 'Free tier'],
          modelRows(currentModels)
        )
      : '<p class="pr-absent-line">No current model is recorded for this provider.</p>';
  const historical =
    historicalModels.length > 0
      ? `<h2>Historical entries</h2>
         <p>Deprecated, retired or unverified rows. They stay visible so an old integration can
         find out what happened to the model it was using.</p>
         ${dataTable(
           ['Model', 'Lifecycle', 'Published price', 'Context', 'Free tier'],
           modelRows(historicalModels)
         )}`
      : '';

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>${esc(provider.name)}</h1>
  <p class="pr-sub">${currentModels.length} current ${currentModels.length === 1 ? 'model' : 'models'}${
    historicalModels.length > 0 ? ` · ${historicalModels.length} historical` : ''
  }${
    page.lastVerified
      ? ` · newest catalogue check <span class="pr-nowrap">${esc(page.lastVerified)}</span>`
      : ' · check date not recorded'
  }</p>
  <p class="pr-lede">${esc(provider.description)}</p>
  <a class="pr-cta" href="/app">Open the live dashboard</a>
  <a class="pr-cta" href="${esc(provider.website)}" rel="noreferrer" target="_blank">Provider website</a>
  <h2>Provider facts</h2>
  ${table(facts)}
  <h2>Current models</h2>
  ${current}
  ${historical}
  ${alternativesBlock(provider.id)}
  <h2>What this page does not claim</h2>
  <p>The figures here come from the hand-curated catalogue and the sources linked
  above. They are not a live quote, an uptime measurement or a ranking of model quality. The
  dashboard is where gateway latency, inference speed and fallback choices are measured with your
  own keys.</p>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated. Static page generated from the curated
    catalogue on ${BUILD_DATE}.</p>
    <p><a href="/app">All models</a> · ${BEST_TOPICS.slice(0, 3)
      .map((topic) => `<a href="${esc(bestPagePath(topic.slug))}">${esc(topic.navLabel)}</a>`)
      .join(' · ')} · <a href="/free-tiers">Free-tier index</a> ·
      <a href="/rate-limits">Rate limits</a> ·
      <a href="/subscriptions">Subscriptions</a> ·
      <a href="/status">Uptime</a> ·
      <a href="/deprecations">Deprecation radar</a></p>
  </div>
</div>`;
}

/**
 * The alternatives block for a provider page.
 *
 * The reason is always a published figure — a price, a context window, a free tier, or the
 * same model on a different gateway. It is never a quality claim, because the catalogue holds
 * no benchmark that would justify one.
 */
function alternativesBlock(providerId) {
  const alternatives = providerAlternatives(providerId, MODELS_DATA);
  if (alternatives.length === 0) return '';

  const items = alternatives
    .map(
      (alternative) => `<li>
      <a href="${esc(providerPagePath(alternative.provider.id))}">${esc(
        alternative.provider.name
      )}</a>
      <div class="pr-note">${esc(alternative.reason)}</div>
      <div class="pr-note">${esc(
        alternative.models
          .slice(0, 3)
          .map((model) => `${model.shortName} · ${priceLabel(model)} · ${contextWindowLabel(model, 'exact')}`)
          .join(' · ')
      )}</div>
    </li>`
    )
    .join('\n');

  return `<h2>Alternatives</h2>
  <p>Other providers serving the same work. The reason names a published figure — a price, a
  context window, a free tier, or the same model on a different gateway. This is not a quality
  ranking: the catalogue records no benchmark that would justify one.</p>
  <ul class="pr-alt">${items}</ul>`;
}

function bestBody(topic) {
  const models = rankBestModels(topic);
  const lastVerified = bestTopicLastVerified(topic);
  const list =
    models.length > 0
      ? dataTable(
          ['#', 'Model', 'Provider', 'Published price', 'Context', 'Free tier'],
          modelRows(models, { ranked: true })
        )
      : '<p class="pr-absent-line">No active model currently meets this list’s filter.</p>';

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>${esc(topic.title)}</h1>
  <p class="pr-lede">${esc(topic.lede)}</p>
  <p class="pr-updated">Ranked from the curated catalogue${
    lastVerified
      ? ` · newest row check <span class="pr-nowrap">${esc(lastVerified)}</span>`
      : ' · check dates not recorded'
  }</p>
  <div class="pr-method">
    <h2>How this list is ranked</h2>
    <p>${esc(topic.formula)}</p>
    <p class="pr-note">${esc(topic.caveat)}</p>
  </div>
  ${list}
  <a class="pr-cta" href="/app?tab=playground">Measure a model in the live dashboard</a>
  <h2>What this list is not</h2>
  <p>It is not a quality ranking. The catalogue does not yet record a complete,
  comparable benchmark set for every model, so this page orders only the dimension it names —
  price, context window or free-tier type. A missing figure is excluded rather than filled with an
  estimate.</p>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated. Static page generated from the curated
    catalogue on ${BUILD_DATE}.</p>
    <p>${BEST_TOPICS.filter((other) => other.slug !== topic.slug)
      .map((other) => `<a href="${esc(bestPagePath(other.slug))}">${esc(other.navLabel)}</a>`)
      .join(' · ')}</p>
  </div>
</div>`;
}

// ── the deprecation radar and the free-tier index ──────────────────────────────────────────

/**
 * The deprecation radar, as a static document.
 *
 * The rows and their order come from the same module the React page reads, so a crawler and
 * a browser see the same table in the same order. The date column states whether the model is
 * still callable, because a date without that distinction reads as "already gone".
 */
function deprecationRadarBody() {
  const entries = deprecationRadar(MODELS_DATA);
  const neverOffered = entries.filter((entry) => entry.neverOffered);
  const announced = entries.filter((entry) => !entry.neverOffered);
  const upcoming = announced.filter((entry) => entry.upcoming === true);
  const past = announced.filter((entry) => entry.upcoming === false);
  const undated = announced.filter((entry) => entry.upcoming === null);

  const rows = (list) =>
    list.map(
      (entry) => `<tr>
      <td><a href="${esc(modelPagePath(entry.model.id))}">${esc(entry.model.shortName)}</a>
        <div class="pr-note">${esc(entry.model.categoryLabel)}</div></td>
      <td><a href="${esc(providerPagePath(entry.model.providerId))}">${esc(entry.model.providerName)}</a></td>
      <td>${entry.neverOffered ? 'Never offered' : entry.state === 'deprecated' ? 'Deprecated' : 'Retired'}</td>
      <td>${esc(
        entry.neverOffered
          ? 'No date — the publisher never served it'
          : entry.date === null
            ? 'No date published'
            : entry.upcoming
              ? `${entry.date} — still callable until then`
              : `${entry.date} — already gone`
      )}</td>
      <td>${
        entry.successor
          ? `<a href="${esc(modelPagePath(entry.successor.id))}">${esc(entry.successor.shortName)}</a>`
          : entry.successorLabel
            ? esc(entry.successorLabel)
            : '<span class="pr-absent">Not published</span>'
      }</td>
    </tr>`
    );

  const section = (heading, note, list) =>
    list.length === 0
      ? ''
      : `<h2>${esc(heading)}</h2>
         <p>${esc(note)}</p>
         ${dataTable(['Model', 'Provider', 'State', 'Date', 'Migrate to'], rows(list))}`;

  const freshness = catalogueFreshness(MODELS_DATA);

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>What is retiring, when, and what replaces it.</h1>
  <p class="pr-lede">Every deprecated and retired row in the catalogue, with the date the change
  happens and the model the publisher names in its place. Each date comes from the provider’s
  own deprecation notice — this is a record of what publishers have announced, not a prediction.</p>
  <p class="pr-updated">${upcoming.length} still callable · ${past.length} already removed ·
  ${undated.length} announced without a date · ${neverOffered.length} never offered by the
  publisher · ${esc(freshnessSummary(freshness))}</p>
  <a class="pr-cta" href="/app">Open the live dashboard</a>
  <a class="pr-cta" href="/free-tiers">Free-tier index</a>
  ${section(
    'Still callable — and dated',
    'These models still answer requests. The date is the one the publisher has announced, so the work is a migration plan rather than an outage.',
    upcoming
  )}
  ${section(
    'Already removed',
    'The publisher stopped serving these. They stay in the catalogue so an old integration can find out what happened to the model it was using.',
    past
  )}
  ${section(
    'Announced without a date',
    'The publisher has said these are going but has published no removal date. A missing date is shown as missing — it is not estimated, and it is not the same as “no schedule”.',
    undated
  )}
  ${section(
    'Never offered by the publisher',
    'These are not deprecations. The publisher never served these ids, so there is no announcement, no removal date and no migration — the catalogue row was wrong about what the provider offers, and it is kept visible so an old integration can find out why the endpoint never existed.',
    neverOffered
  )}
  <h2>What this radar does not claim</h2>
  <p>It does not predict. A row appears here because a publisher published a deprecation notice,
  and the wording in the last column is that publisher’s own. Nothing on this page is a quality
  ranking, and the successor is the model the publisher names — not a judgement about which
  model is better.</p>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated. Static page generated from the curated
    catalogue on ${BUILD_DATE}.</p>
    <p><a href="/free-tiers">Free-tier index</a> · <a href="/rate-limits">Rate limits</a> ·
    <a href="/subscriptions">Subscriptions</a> · <a href="/app">All models</a> ·
    <a href="/methodology">Methodology</a></p>
  </div>
</div>`;
}

/**
 * The free-tier index, as a static document.
 *
 * Every provider appears, including the ones with no free tier: a reader scanning for free
 * access needs the negative answer on the page too, and a missing row would read as a missing
 * provider rather than as a missing free tier.
 */
/**
 * A provider's name, linked only when a profile page exists for it.
 *
 * A provider page is built for providers with at least one catalogue row — 17 of the 49. The
 * free-tier index covers all 49, so linking every one of them produced 32 dead links on the
 * served page. Where there is no page the name is plain text.
 */
function providerName(entry) {
  return entry.hasProviderPage
    ? `<a href="${esc(providerPagePath(entry.provider.id))}">${esc(entry.provider.name)}</a>`
    : esc(entry.provider.name);
}

function freeTierIndexBody() {
  const entries = freeTierIndex(MODELS_DATA);
  const withFreeTier = entries.filter((entry) => entry.hasFreeTier);
  const withoutFreeTier = entries.filter((entry) => entry.status === 'none');
  const unknown = entries.filter((entry) => entry.status === 'unknown');

  const rows = (list) =>
    list.map(
      (entry) => `<tr>
      <td>${providerName(entry)}</td>
      <td>${esc(entry.summary)}
        ${entry.sourcesReadAt ? `<div class="pr-note">read ${esc(entry.sourcesReadAt)}</div>` : ''}</td>
      <td>${
        entry.creditCardRequired === true
          ? 'Required'
          : entry.creditCardRequired === false
            ? 'Not required'
            : '<span class="pr-absent">Not recorded</span>'
      }</td>
      <td>${
        entry.currentCount > 0
          ? String(entry.currentCount)
          : '<span class="pr-absent">None tracked</span>'
      }</td>
    </tr>`
    );

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>What is actually free, in each provider’s own words.</h1>
  <p class="pr-lede">Every provider’s published free-tier terms, checked against its own
  documentation on ${BUILD_DATE}. “Free” is several different things — a daily quota, a one-time
  credit, a permanently free model — and the card requirement is often the part that decides
  whether it is useful to you.</p>
  <p class="pr-updated">${withFreeTier.length} of ${entries.length} providers publish a free tier
  · ${withoutFreeTier.length} publish none · ${unknown.length} not yet checked · terms read from
  each provider’s own pages</p>
  <a class="pr-cta" href="/app">Open the live dashboard</a>
  <a class="pr-cta" href="/deprecations">Deprecation radar</a>
  <h2>Providers with a published free tier</h2>
  <p>The terms below are quoted from the provider. Where it publishes no figure, the summary
  says so rather than implying a limit nobody published.</p>
  ${dataTable(['Provider', 'Published terms', 'Card', 'Live models'], rows(withFreeTier))}
  <h2>Providers with no published free tier</h2>
  <p>Listed so the answer to “is this one free?” is on the page. A provider here charges for
  API access; some publish a trial or a subscription that includes credits.</p>
  ${dataTable(['Provider', 'Published terms', 'Card', 'Live models'], rows(withoutFreeTier))}
  <h2>Not checked yet</h2>
  <p>Nobody has read a free-tier page for these providers, so this site does not know either
  way. That is different from the section above, where the provider publishes that there is no
  free access — and it is why they are not counted in the “publishes none” figure.</p>
  <ul class="pr-chips">${unknown
    .map(
      (entry) =>
        `<li>${providerName(entry)}</li>`
    )
    .join('')}</ul>
  <h2>What this index does not claim</h2>
  <p>It does not rank providers, and it does not guess a limit that was not published. A free
  trial is not a free tier, and a credit that expires is not the same thing as a model you can
  call at $0. The live dashboard is where you can measure what a provider actually does with
  your key.</p>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated. Static page generated from the curated
    catalogue on ${BUILD_DATE}.</p>
    <p><a href="/deprecations">Deprecation radar</a> · <a href="/app">All models</a> ·
    <a href="/methodology">Methodology</a></p>
  </div>
</div>`;
}

/**
 * The 500 document.
 *
 * A server error is a different failure from a missing page, and the difference matters to the
 * reader: a 404 means the address is wrong, while a 500 means the site failed. So this page
 * says so plainly, says what the reader can do (retry, or go to a page that does not need the
 * failing path), and does not pretend the address was the problem.
 *
 * It carries `noindex` like every error document. An error page in a search index is a
 * liability: it replaces a working result with a dead end.
 */
function errorBody() {
  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <p class="pr-eyebrow">500 — server error</p>
  <h1>Something broke on our side.</h1>
  <p class="pr-sub">The request could not be completed. This is a fault in the site, not in the
  address you asked for — and nothing you did caused it.</p>
  <p class="pr-lede">The dashboard measures provider gateways from your own browser, so most
  failures here are transient: a provider that stopped answering, a slow response, or a build
  that was being replaced while the page was open.</p>
  <a class="pr-cta" href="/">Back to the landing page</a>
  <a class="pr-cta" href="/app">Open the dashboard</a>
  <a class="pr-cta" href="/deprecations">Deprecation radar</a>
  <a class="pr-cta" href="/free-tiers">Free-tier index</a>
  <h2>If this keeps happening</h2>
  <p>It was probably worth reporting: a provider that has stopped answering is exactly the
  thing this site exists to surface. The issue tracker is linked from the footer of every page.</p>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated. Static page generated from the curated
    catalogue on ${BUILD_DATE}.</p>
    <p><a href="/">ModelPulse · ai</a> · <a href="/app">Dashboard</a> ·
    <a href="/deprecations">Deprecation radar</a> · <a href="/free-tiers">Free-tier index</a></p>
  </div>
</div>`;
}

function notFoundBody() {

  const topics = BEST_TOPICS.slice(0, 3)
    .map((topic) => `<li><a href="${esc(bestPagePath(topic.slug))}">${esc(topic.title)}</a></li>`)
    .join('');
  const providers = PROVIDER_PAGES.slice(0, 3)
    .map(
      (page) =>
        `<li><a href="${esc(page.path)}">${esc(page.provider.name)} provider profile</a></li>`
    )
    .join('');

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <p class="pr-eyebrow">404 — not found</p>
  <h1>That page is not here.</h1>
  <p class="pr-lede">The address does not match a model, provider, comparison, best list or trust
  page on this site.</p>
  <p class="pr-sub">Nothing was measured or changed. The address may be stale, mistyped or from an
  older version of the catalogue.</p>
  <a class="pr-cta" href="/app">Open the dashboard</a>
  <a class="pr-cta" href="/">Back to the landing page</a>
  <h2>Try a starting point</h2>
  <ul class="pr-links">${topics}${providers}</ul>
  <div class="pr-foot">
    <p>Measured or explicitly unknown — never estimated.</p>
  </div>
</div>`;
}

// ── legal & trust pages ──────────────────────────────────────────────────────

/**
 * One legal page, from the same module the app renders.
 *
 * The content is imported, not re-authored: `LegalPage.tsx` shows the browser this
 * exact structure, so a crawler-only reader and a JavaScript reader cannot be shown
 * two different policies. The sibling nav at the bottom is the footer's row of links
 * in page form — every trust page points at its siblings, so a reader who lands on
 * the cookie policy can reach the security page in one click.
 */
function legalBody(page) {
  const sections = page.sections
    .map((section) => {
      const blocks = section.blocks
        .map((block) =>
          block.kind === 'p'
            ? `<p>${esc(block.text)}</p>`
            : `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
        )
        .join('');
      return `<h2>${esc(section.heading)}</h2>${blocks}`;
    })
    .join('');

  const links =
    page.links && page.links.length > 0
      ? `<h2>Links</h2><ul class="pr-links">${page.links
          .map(
            (link) =>
              `<li><a href="${esc(link.href)}" rel="noreferrer">${esc(link.label)}</a>${
                link.note ? `<span class="pr-link-note">— ${esc(link.note)}</span>` : ''
              }</li>`
          )
          .join('')}</ul>`
      : '';

  const siblings = LEGAL_PAGE_SLUGS.filter((slug) => slug !== page.slug)
    .map(
      (slug) =>
        `<a href="${legalPagePath(slug)}">${esc(LEGAL_PAGES[slug].navLabel)}</a>`
    )
    .join('');

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>${esc(page.title)}</h1>
  <p class="pr-lede">${esc(page.lead)}</p>
  <p class="pr-updated">Last updated ${LEGAL_UPDATED}</p>
  <div class="pr-body">${sections}${links}</div>
  <nav class="pr-legalnav" aria-label="Legal and trust pages">${siblings}</nav>
  <div class="pr-foot">
    <p><a href="/app">Back to the dashboard</a> — measured or explicitly unknown, never estimated.</p>
  </div>
</div>`;
}

function legalDocument(page) {
  return buildDocument({
    title: `${page.title} — AI Model Pulse`,
    description: page.metaDescription,
    path: legalPagePath(page.slug),
    body: legalBody(page),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      description: page.metaDescription,
      isPartOf: { '@type': 'WebSite', name: 'AI Model Pulse' },
      dateModified: LEGAL_UPDATED
    }
  });
}

// ── document assembly ─────────────────────────────────────────────────────────

function buildDocument({ title, description, path = null, body, jsonLd = null, robots }) {
  // The 404 document has no canonical: it is not a page that should be indexed under any URL.
  const canonical = path ? `${SITE_ORIGIN}${path}` : null;
  // The private-launch tag is already in the Vite shell; adding it here too would emit two
  // robots tags on every page. Page-specific rules (unverified rows, the 404) apply only in a
  // public build.
  const effectiveRobots = PRIVATE_LAUNCH ? undefined : robots;
  const head = `
    ${canonical ? `<link rel="canonical" href="${esc(canonical)}" />` : ''}
    ${effectiveRobots ? `<meta name="robots" content="${esc(effectiveRobots)}" />` : ''}
    <meta property="og:type" content="article" />
    ${canonical ? `<meta property="og:url" content="${esc(canonical)}" />` : ''}
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
    <style>${PAGE_STYLE}</style>
  `;

  let html = prerenderShell
    // The shell carries the root's canonical/og:url. A page must have exactly one of each, so
    // remove the shell pair before inserting the page-specific pair.
    .replace(/<link rel="canonical"[^>]*>\s*/, '')
    .replace(/<meta property="og:url"[^>]*>\s*/, '')
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(description)}"`)
    .replace('</head>', `${head}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

  if (!html.includes('id="root">')) {
    throw new Error(
      `Shell injection failed for ${path ?? 'the 404 document'} — dist/index.html no longer has an empty <div id="root">.`
    );
  }
  return html;
}

function modelDocument(model) {
  const lifecycle = lifecycleOf(model);
  const historical = lifecycle === 'retired' || lifecycle === 'deprecated';
  const unverified = lifecycle === 'unverified';
  const successor = successorOf(model, MODELS_DATA);
  const successorName = model.successorLabel ?? successor?.shortName ?? null;
  const history = historical
    ? `${lifecycleLabel(lifecycle)}${successorName ? `, successor ${successorName}` : ''}`
    : unverified
      ? 'Unverified catalogue entry'
      : 'specs, pricing and limits';

  const title = `${model.name} — ${history} | AI Model Pulse`;
  const description = historical
    ? `${model.name} from ${model.providerName} is ${lifecycleLabel(lifecycle).toLowerCase()}. ` +
      `${successorName ? `Migration target: ${successorName}. ` : ''}` +
      `Historical specs, context ${contextWindowLabel(model, 'exact')} and recorded price. ` +
      `The publisher no longer recommends it as a current choice.`
    : unverified
      ? `${model.name} from ${model.providerName} is in the catalogue but its facts have not been ` +
        `checked against the provider’s current model list. Context ${contextWindowLabel(model, 'exact')}, ` +
        `recorded price ${priceLabel(model)}. Treat these figures as unverified.`
      : `${model.name} from ${model.providerName}: context ${contextWindowLabel(model, 'exact')}, ` +
        `price ${priceLabel(model)}, ${rateLimitLabel(model)}. ` +
        `Catalogue entry with recorded specs, cited sources where available, plus measured latency ` +
        `and speed in the live dashboard.`;

  // Structured data is a claim, not decoration. A retired model is not an application a reader
  // can buy at the recorded price, so it becomes a WebPage *about* the model. An unverified row
  // is noindexed and still described as a catalogue entry rather than an offer.
  const jsonLd =
    historical || unverified
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: title,
          description,
          about: {
            '@type': 'SoftwareApplication',
            name: model.name,
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Any',
            description: model.description
          }
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: model.name,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any',
          description: model.description,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            ...(model.pricing.inputPerMillion === 0 && model.pricing.outputPerMillion === 0
              ? { price: '0' }
              : { description: priceLabel(model) })
          }
        };

  return buildDocument({
    title,
    description,
    path: modelPagePath(model.id),
    body: modelBody(model),
    jsonLd,
    // Unverified facts should not become a search result that reads like a checked price. The
    // page stays crawlable so a reader can reach it and see the warning; Google just must not
    // index the claims. Retired pages stay indexable: "what happened to X" is a real query.
    robots: unverified ? 'noindex,follow' : undefined
  });
}

function compareDocument(a, b) {
  const title = `${a.name} vs ${b.name} — price, context and benchmarks | AI Model Pulse`;
  const description =
    `Side-by-side: ${a.name} (${a.providerName}) against ${b.name} (${b.providerName}) — ` +
    `price, context window, rate limits, and recorded benchmark scores with citations.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: [
      { '@type': 'SoftwareApplication', name: a.name, applicationCategory: 'DeveloperApplication' },
      { '@type': 'SoftwareApplication', name: b.name, applicationCategory: 'DeveloperApplication' }
    ]
  };

  return buildDocument({
    title,
    description,
    path: comparePagePath(a.id, b.id),
    body: compareBody(a, b),
    jsonLd
  });
}

function providerDocument(page) {
  const { provider } = page;
  const title = `${provider.name} — models, pricing and free tier | AI Model Pulse`;
  const description =
    `${provider.name}: ${page.currentModels.length} current catalogue model${
      page.currentModels.length === 1 ? '' : 's'
    }, free-tier terms, pricing and rate-limit links. ` +
    `Catalogue facts${page.lastVerified ? ` last checked ${page.lastVerified}` : ' with check dates in the catalogue'}. ` +
    'Live health is probed in the browser, not claimed on this page.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: {
      '@type': 'Organization',
      name: provider.name,
      url: provider.website,
      description: provider.description
    }
  };

  return buildDocument({
    title,
    description,
    path: providerPagePath(provider.id),
    body: providerBody(page),
    jsonLd
  });
}

function bestDocument(topic) {
  const models = rankBestModels(topic);
  const title = `${topic.title} | AI Model Pulse`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: topic.title,
    description: topic.metaDescription,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: models.length,
      itemListElement: models.map((model, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: model.name,
        url: `${SITE_ORIGIN}${modelPagePath(model.id)}`
      }))
    }
  };

  return buildDocument({
    title,
    description: topic.metaDescription,
    path: bestPagePath(topic.slug),
    body: bestBody(topic),
    jsonLd
  });
}

/**
 * The status page, built from the recorded history.
 *
 * The reading comes from the same store the server reads, so the copy written at build time
 * and the copy served at request time are the same page from the same numbers.
 */
async function statusDocument() {
  const { renderStatusPage } = await import(
    pathToFileURL(join(ROOT, 'server', 'statusPage.mjs')).href
  );

  let index = null;
  try {
    index = JSON.parse(await readFile(join(ROOT, 'server', 'data', 'status-index.json'), 'utf8'));
  } catch {
    index = null;
  }

  if (!index) {
    // `npm run build` generates this first. Its absence means the build chain is broken, and
    // shipping a stub page that says so in production would be worse than failing here.
    throw new Error('status index missing — run `npm run build:status-index` before prerendering');
  }

  // The database may not exist on a machine that has never run the server. The page still
  // renders; it just has no history, and it says so.
  // The page is rendered while the database is still open — the store reads from it, and a
  // store holding a closed database throws on the first query.
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const { createSnapshotStore } = await import(
      pathToFileURL(join(ROOT, 'server', 'cloud', 'statusSnapshots.mjs')).href
    );
    const db = new DatabaseSync(join(ROOT, 'server', 'data', 'modelpulse.db'));
    try {
      const snapshots = createSnapshotStore(db);
      // The rendered page carries its own head, so it is written as-is rather than through
      // `buildDocument` — which is why the private-launch tag has to be passed in rather than
      // inherited from the shell.
      return renderStatusPage({ snapshots, index, origin: SITE_ORIGIN, noindex: PRIVATE_LAUNCH });
    } finally {
      db.close();
    }
  } catch {
    // A machine that has never run the server has no database. The page still renders in
    // full — one row per provider from the index, with no measured days behind them — because
    // a page that says "no history" is honest, and a stub paragraph is not a page.
    return renderStatusPage({
      snapshots: { history: () => new Map(), recordingSince: () => null },
      index,
      origin: SITE_ORIGIN,
      noindex: PRIVATE_LAUNCH
    });
  }
}

/**
 * The API plan, as a static document.
 *
 * The React page and this document render the same content from the same module, so a
 * crawler and a browser cannot be shown two different plans.
 */
function apiPlanBody() {
  const endpoints = API_ENDPOINTS.map(
    (endpoint) => `<li>
      <strong><code>${esc(endpoint.signature)}</code></strong>
      <p>${esc(endpoint.params)}</p>
      <p>${esc(endpoint.returns)}</p>
      ${endpoint.caveat ? `<div class="pr-note">${esc(endpoint.caveat)}</div>` : ''}
    </li>`
  ).join('\n');

  const limits = API_LIMITS.map(
    (limit) => `<li>
      <strong>${esc(limit.thing)}</strong>
      <p>${esc(limit.value)}</p>
    </li>`
  ).join('\n');

  const notPlanned = API_NOT_PLANNED.map(
    (item) => `<li>
      <strong>${esc(item.what)}</strong>
      <p>${esc(item.why)}</p>
    </li>`
  ).join('\n');

  return `
    <p class="pr-eyebrow">Public data API</p>
    <h1>The data API is live. This is exactly what it returns.</h1>
    <p class="pr-lede">Three endpoints serve the same dated data the pages show: the price
      index and its movements, the per-provider status history, and CSV or JSON exports of the
      catalogue. They are part of the Pro plan, they are authenticated with a key this site
      issues, and every response says which day it covers.</p>
    <p><a class="pr-cta" href="/billing">Pricing and access</a> ·
      <a class="pr-cta" href="/methodology">How a measurement is taken</a> ·
      <a class="pr-cta" href="/data-sources">Data sources</a> ·
      <a class="pr-cta" href="/llms.txt">llms.txt</a></p>

    <h2>Free, without a key</h2>
    <p>Two surfaces need no key and no account: <code>/api/v1</code> for the catalogue and the
      provider scorecards, and <code>/data/*.json</code> for the same data as files. The catalogue
      is current — it is public fact. The provider status and the price index are published
      <strong>one build behind</strong>, and every response carries <code>asOf</code> saying which
      build it came from: the live feed is what the Pro plan is for, and the published copy is the
      build's own output, not a rounded or estimated version of it.</p>
    <ul class="pr-list">
      <li><code>GET /api/v1</code> — the endpoint index</li>
      <li><code>GET /api/v1/models</code> — the catalogue, filterable by provider, lifecycle and price</li>
      <li><code>GET /api/v1/status?days=30</code> — provider history, one build behind</li>
      <li><code>GET /api/v1/price-index</code> — the index and its recorded movements, one build behind</li>
      <li><code>GET /data/catalogue.json</code>, <code>/data/status.json</code>,
        <code>/data/price-index.json</code> — the same figures as files, with attribution in the payload</li>
      <li><code>GET /badge/model/<id>.svg</code> — an embeddable badge for a README</li>
    </ul>

    <h2>Endpoints</h2>
    <ul class="pr-list">${endpoints}</ul>

    <h2>Authentication and limits</h2>
    <p>${esc(API_AUTH)}</p>
    <ul class="pr-list">${limits}</ul>

    <h2>What this page used to say</h2>
    <p>${esc(API_KEY_NOTE)}</p>

    <h2>What will not be built, and why</h2>
    <ul class="pr-list">${notPlanned}</ul>

    <p class="pr-note">${esc(apiPlanReviewSentence())}</p>`;
}

function apiPlanDocument() {
  const title = 'Public data API — endpoints, limits, what it returns | AI Model Pulse';
  const description =
    'The ModelPulse data API is live: dated price index, per-provider status history and CSV/JSON exports for Pro accounts, with the exact endpoints, limits and error codes.';
  return buildDocument({
    title,
    description,
    path: '/api',
    body: apiPlanBody()
  });
}

/**
 * A price, written so a sub-cent figure keeps its digits.
 *
 * `$0.50` and `$0.0021` are both prices, and rounding the second to two decimals would turn
 * it into `$0.00` — which is a different and false claim on a page about price changes.
 */
function usd(value) {
  if (value === null || value === undefined) return '—';
  if (value === 0) return '$0';
  const trimmed = value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  const decimals = (trimmed.split('.')[1] ?? '').length;
  return `$${decimals < 2 ? value.toFixed(2) : trimmed}`;
}

/** A percentage, with the sign that makes a fall readable. Null means the model was free. */
function pct(value) {
  if (value === null) return 'was free';
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded.toLocaleString('en-US')}%`;
}

/**
 * The October 2026 audit, as a static document.
 *
 * The same findings the React page renders, from the same module. A crawler and a browser
 * cannot be shown two different audits.
 */
function auditReportBody() {
  const findings = AUDIT_REPORT.findings
    .map(
      (finding) => `<div class="pr-finding" id="${esc(finding.id)}">
        <h3>${esc(finding.heading)}</h3>
        <dl>
          <dt>Before</dt>
          <dd>${esc(finding.before)}</dd>
          <dt>Now</dt>
          <dd><strong>${esc(finding.after)}</strong></dd>
          <dt>Why it happened</dt>
          <dd>${esc(finding.why)}</dd>
        </dl>
        ${
          finding.models.length
            ? `<p class="pr-note">Rows: ${finding.models
                .map((id) => `<a href="${modelPagePath(id)}">${esc(id)}</a>`)
                .join(', ')}</p>`
            : ''
        }
      </div>`
    )
    .join('\n');

  const additions = AUDIT_REPORT.additions
    .map(
      (addition) => `<tr>
        <th scope="row"><a href="${modelPagePath(addition.id)}">${esc(addition.name)}</a></th>
        <td class="pr-nowrap">${esc(addition.price)}</td>
        <td>${esc(addition.why)}</td>
      </tr>`
    )
    .join('\n');

  return `
    <p class="pr-eyebrow">Publisher audit · ${esc(AUDIT_REPORT.date)}</p>
    <h1>We read all ${AUDIT_REPORT.rows} rows against the publishers’ own pages. ${
      AUDIT_REPORT.corrected
    } of them changed.</h1>
    <p class="pr-lede">This is the pass that produced it: what the site said, what the
      publisher says, and how the wrong value got into a catalogue that was trying to be
      careful. It is published because the site’s claim is not that its data is correct — it
      is that every figure is dated and linked, so a reader can check it. A page like this is
      the proof of that claim, not a hole in it.</p>

    <div class="pr-stats">
      <div class="pr-stat"><strong>${AUDIT_REPORT.corrected}</strong><span>of ${
        AUDIT_REPORT.rows
      } model rows changed</span></div>
      <div class="pr-stat"><strong>${AUDIT_REPORT.added}</strong><span>rows added — each a publisher’s named replacement</span></div>
      <div class="pr-stat"><strong>${
        AUDIT_REPORT.freeTierSummaries
      }</strong><span>provider free-tier summaries rewritten</span></div>
      <div class="pr-stat"><strong>0</strong><span>figures left undated</span></div>
    </div>

    <p><a class="pr-cta" href="/deprecations">See the current deprecation radar</a>
      <a class="pr-cta" href="/data-sources">Where the data comes from</a></p>

    <h2>What changed, and why</h2>
    <p class="pr-note">Each finding names the rows it affects. A row that is not linked is a
      provider summary rather than a model.</p>
    ${findings}

    <h2>The rows that were added</h2>
    <p class="pr-note">Each one is the replacement a publisher names on its own deprecation
      table. Without them, every deprecation notice on the site would have pointed at a model
      the reader could not look up.</p>
    <div class="pr-table-wrap"><table class="pr-table pr-table--tight">
      <thead><tr><th scope="col">Model</th><th scope="col">Price per 1M</th><th scope="col">Why it is in the catalogue</th></tr></thead>
      <tbody>${additions}</tbody>
    </table></div>

    <h2>What this does not claim</h2>
    <ul>
      <li>It does not claim the catalogue is now correct. It claims these ${
        AUDIT_REPORT.corrected
      } rows were read against the publisher’s own page on ${esc(
        AUDIT_REPORT.date
      )}, and that a reader can repeat the reading.</li>
      <li>It does not claim the publishers were wrong. It claims what their pages said on that
        date — a different statement, and the one the links support.</li>
      <li>It does not claim any figure is permanent. Prices, context windows and free tiers
        move, which is why every figure on this site carries the date it was read.</li>
    </ul>

    <h2>What this pass did not do</h2>
    <ul>${AUDIT_REPORT.limits.map((limit) => `<li>${esc(limit)}</li>`).join('')}</ul>
    <p class="pr-updated">Read ${esc(AUDIT_REPORT.date)} against each publisher’s own
      documentation. The next pass will be dated the same way.</p>`;
}

function auditReportDocument() {
  const title = `The October 2026 publisher audit — ${AUDIT_REPORT.corrected} of ${AUDIT_REPORT.rows} AI model rows changed | AI Model Pulse`;
  const description =
    'Every row of the ModelPulse catalogue was read against the publisher’s own documentation on 2026-10-21. Twenty changed. This is what was wrong, what the publisher says, and how the wrong value got there.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: AUDIT_REPORT.date,
    dateModified: AUDIT_REPORT.date,
    author: { '@type': 'Organization', name: 'AI Model Pulse' }
  };
  return buildDocument({
    title,
    description,
    path: '/audit',
    body: auditReportBody(),
    jsonLd
  });
}

/**
 * The price index, as a static document.
 *
 * The chart is drawn from the same recorded changes the React page draws. Every bar is a
 * count of movements on that reading — not a reconstruction of a daily median, which the
 * snapshot does not contain.
 */
/**
 * The catalogue-only models, as a section of the price page.
 *
 * These carry a price in a third-party catalogue — LiteLLM’s or models.dev’s — but no
 * provider’s own endpoint hands us the model. They are deliberately **not** cards in the
 * catalogue, and this page does not claim they are being served.
 *
 * The wording here matches the React version of the page exactly: a crawler and a browser
 * must not be shown two different claims about the same rows.
 */
function catalogueOnlySection(rows) {
  if (!rows || rows.length === 0) return '';

  const body = rows.map(
    ([providerId, modelId, input, output, source]) => `<tr>
      <th scope="row">${esc(modelId)}</th>
      <td>${esc(catalogueProviderName(providerId))}</td>
      <td class="pr-nowrap">${input === null ? '—' : esc(usd(input))}</td>
      <td class="pr-nowrap">${output === null ? '—' : esc(usd(output))}</td>
      <td>${esc(CATALOGUE_NAME[source] ?? source)}</td>
    </tr>`
  );

  return `<h2>Priced, but not listed by a provider</h2>
    <p>These ${rows.length} models carry a price in a third-party catalogue — LiteLLM’s or
    models.dev’s — but no provider’s own endpoint hands us the model. They are deliberately
    <strong>not</strong> cards in the catalogue, and this page does not claim they are being
    served. A catalogue row means someone wrote the model down; a card on this site means the
    provider published it. Those are different claims, so they are kept apart.</p>
    <p>They are here because the coverage is real and worth seeing. For most of these providers
    this site reads the provider’s own model list, so a model that appears there gets a card with
    this price already attached. For a few — Cohere, Moonshot and MiniMax — no model-list
    endpoint is wired up here, so their rows are coverage only: the price is recorded and no card
    can appear until that changes.</p>
    ${dataTable(['Model', 'Provider', 'Input', 'Output', 'Listed by'], body)}`;
}

function priceIndexBody() {
  const index = PRICE_INDEX_DATA;
  const peak = Math.max(1, ...index.days.map((day) => Math.max(day.up, day.down)));

  const columns = index.days
    .map(
      (day) => `<div class="pr-col">
        <div class="above"><div class="bar up" style="height:${Math.round(
          (day.up / peak) * 54
        )}px"></div></div>
        <div class="axis"></div>
        <div class="below"><div class="bar down" style="height:${Math.round(
          (day.down / peak) * 54
        )}px"></div></div>
        <div class="lab"><strong>${esc(day.day.slice(5))}</strong><em>${day.up}↑ ${
          day.down
        }↓</em></div>
      </div>`
    )
    .join('\n');

  const movesTable = (moves) =>
    `<div class="pr-table-wrap"><table class="pr-table pr-table--moves">
      <thead><tr><th scope="col">Model</th><th scope="col">Was</th><th scope="col">Now</th><th scope="col">Change</th><th scope="col">Read</th></tr></thead>
      <tbody>${moves
        .map(
          (move) => `<tr>
            <th scope="row">${esc(move.name)}</th>
            <td class="pr-nowrap">${usd(move.from)}</td>
            <td class="pr-nowrap">${usd(move.to)}</td>
            <td class="pr-nowrap">${pct(move.percent)}</td>
            <td class="pr-nowrap">${esc(move.day)}</td>
          </tr>`
        )
        .join('')}</tbody>
    </table></div>`;

  const ledgerMovesTable = (moves) =>
    `<div class="pr-table-wrap"><table class="pr-table pr-table--moves">
      <thead><tr><th scope="col">Model</th><th scope="col">Was</th><th scope="col">Now</th><th scope="col">Change</th><th scope="col">Source</th><th scope="col">Read</th></tr></thead>
      <tbody>${moves
        .map(
          (move) => `<tr>
            <th scope="row">${esc(move.id)} (${esc(move.kind)})</th>
            <td class="pr-nowrap">${usd(move.from)}</td>
            <td class="pr-nowrap">${usd(move.to)}</td>
            <td class="pr-nowrap">${pct(move.percent)}</td>
            <td class="pr-nowrap">${esc(move.source)}</td>
            <td class="pr-nowrap">${esc(move.day)}</td>
          </tr>`
        )
        .join('')}</tbody>
    </table></div>`;

  // The ledger is a DIFFERENT measurement from the registry figures above it — five years
  // of four public catalogues' own history, rather than a few weeks of this site's readings.
  // It is rendered as its own labelled block and never folded into the numbers above.
  const ledger = index.ledger
    ? `
    <h2>The ledger behind the model pages</h2>
    <p class="pr-note">The figures above are this site’s own readings — ${index.spanDays} days
      of them. The price ledger behind the model pages is older: it holds
      <strong>${index.ledger.readings.toLocaleString('en-US')}</strong> dated readings across
      ${index.ledger.identities.toLocaleString('en-US')} model identities and
      ${index.ledger.providers.toLocaleString('en-US')} providers, from
      ${esc(index.ledger.firstDay)} to ${esc(index.ledger.asOf)}. It recorded
      ${index.ledger.moves.toLocaleString('en-US')} input and output price changes, the
      earliest in ${esc(index.ledger.years[0]?.year ?? '—')} —
      ${index.ledger.up.toLocaleString('en-US')} rises and
      ${index.ledger.down.toLocaleString('en-US')} falls across
      ${index.ledger.modelsMoved.toLocaleString('en-US')} models. Every row names the
      catalogue that recorded it, so a reader can check it against the source.</p>

    <div class="pr-stats">
      <div class="pr-stat"><strong>${index.ledger.readings.toLocaleString(
        'en-US'
      )}</strong><span>dated readings in the ledger</span></div>
      <div class="pr-stat"><strong>${index.ledger.moves.toLocaleString(
        'en-US'
      )}</strong><span>recorded input and output changes</span></div>
      <div class="pr-stat"><strong>${index.ledger.up.toLocaleString(
        'en-US'
      )}↑ ${index.ledger.down.toLocaleString('en-US')}↓</strong><span>rises and falls
        across the whole ledger</span></div>
      <div class="pr-stat"><strong>${index.ledger.modelsMoved.toLocaleString(
        'en-US'
      )}</strong><span>models whose price moved</span></div>
    </div>

    <h2>Recorded moves by year</h2>
    <p class="pr-note">Counted from the change ledger, not reconstructed. A model whose price
      was never observed twice cannot contribute a move, and a year with a small count is a
      year with few catalogued models — not a year when nothing happened.</p>
    <ul>${index.ledger.years
      .map((row) => `<li>${esc(row.year)} — ${row.moves.toLocaleString('en-US')} moves</li>`)
      .join('')}</ul>

    <h2>The largest rises in the ledger</h2>
    ${ledgerMovesTable(index.ledger.largestRises)}

    <h2>The largest falls in the ledger</h2>
    ${ledgerMovesTable(index.ledger.largestFalls)}

    <p class="pr-note">Ranked by percent change, among moves that have one. A model that
      started charging has no percentage — there is no earlier price to divide by — so it
      counts in the totals above and is never printed as a 0% rise.</p>`
    : '';

  return `
    <p class="pr-eyebrow">Price index · recorded weekly</p>
    <h1>${index.modelsChanged} models changed their price in ${
      index.spanDays
    } days. The typical listing costs ${usd(index.medianInput)}.</h1>
    <p class="pr-lede">Between the first reading on ${esc(
      index.firstRunAt.slice(0, 10)
    )} and the last on ${esc(index.generatedAt.slice(0, 10))}, the registry recorded ${
      index.changes
    } input-price changes across ${index.modelsChanged} of the ${index.priced} models that
      carry a positive price — ${index.up} rises and ${index.down} falls. At the last reading
      the median listing was ${usd(index.medianInput)} per million tokens. The movements were
      at the edges: the largest was ${pct(index.largestPercentRise?.percent ?? null)}.</p>

    <div class="pr-stats">
      <div class="pr-stat"><strong>${usd(
        index.medianInput
      )}</strong><span>median input price at the last reading</span></div>
      <div class="pr-stat"><strong>${
        index.changes
      }</strong><span>input-price changes over ${index.spanDays} days</span></div>
      <div class="pr-stat"><strong>${index.up}↑ ${
        index.down
      }↓</strong><span>rises and falls</span></div>
      <div class="pr-stat"><strong>${
        index.priced
      }</strong><span>models with a positive price, of ${index.tracked} listed</span></div>
    </div>

    <h2>Days on which a price moved</h2>
    <p class="pr-note">Every bar is a recorded change, not an estimate. Red is a rise and
      green is a fall — from the buyer’s side, which is the side this page is on. Only the ${
        index.days.length
      } days that saw a change are shown; a day with no column either moved nothing or was
      not read, and the snapshot does not record which.</p>
    <div class="pr-chart" role="img" aria-label="Input-price changes per reading: ${esc(
      index.days.map((day) => `${day.day}, ${day.up} rises and ${day.down} falls`).join('; ')
    )}">${columns}</div>

    <h2>The largest rises</h2>
    ${movesTable(index.rises)}

    <h2>The largest falls</h2>
    ${movesTable(index.falls)}
${ledger}
    <h2>Why there is no line on this page</h2>
    <p>A price index usually draws a line through history. This one cannot, honestly. The
      registry snapshot stores one reading per model and then records only the values that
      moved — it never keeps a full copy of the catalogue per day. A historical median would
      have to be reconstructed backwards from today’s prices, and the reconstruction cannot
      know which models were listed on the earlier day: a model added last week would appear
      in the first reading’s basket at its price today.</p>
    <p>That is an inference dressed as a measurement, so it is not here. What is here is what
      the file actually contains: a level with the count it was taken over, and ${
        index.changes
      } dated movements. Each one says the script read this price on this day and that price
      on that day. None of them is derived.</p>
    <p>The deeper ledger does hold a dated reading for each model on each day a catalogue
      published one, and the model pages plot those as steps that break at every gap — a gap is
      never bridged, because bridging it would assert a price for a day nobody read. It still
      does not draw a market index. A level is one day’s observation and a trend is a claim
      about direction; the two are kept apart here as everywhere else.</p>

    <h2>What this does not claim</h2>
    <ul>
      <li>It does not claim this is the market price of AI tokens. It is one gateway’s listing
        price, for the models that gateway lists.</li>
      <li>It does not claim the direction prices are moving. The snapshot records individual
        movements, not a market index; a median at one reading is a level, not a trend, and
        this page does not draw one from the other.</li>
      <li>It does not claim a price is a cost. What a model costs depends on how much you send,
        how much it returns and how often you cache — none of which this page knows about your
        workload.</li>
    </ul>

    ${catalogueOnlySection(index.unlisted)}

    <h2>What the numbers mean</h2>
    <ul>
      <li>The source is OpenRouter’s public model listing, read by a maintainer script. Every
        price here is the gateway’s listed price, not the publisher’s own rate for the same
        weights. The two differ for any model the gateway re-hosts.</li>
      <li>The median is taken over ${index.priced} models with a positive input price. ${
        index.free
      } are listed at exactly zero and are counted separately: a $0 listing is a different
        offer, not a cheap price, and folding it in would drag the median toward zero without
        any model becoming cheaper.</li>
      <li>The median is used instead of an average because one model moving from $0.002 to
        $0.09 is a four-figure percentage change and almost nothing in dollars. An average
        would answer “what happened to the expensive models” and call it the market.</li>
      <li>History begins at the first reading on ${esc(
        index.firstRunAt.slice(0, 10)
      )} and cannot be backfilled. Nothing before that date was recorded, so nothing before
        it is shown. The ledger block above is a <em>different</em> history — read from the
        catalogues’ own public records — and it does not extend this basket backwards.</li>
      <li>A model that leaves the listing leaves the count. The basket is whatever the
        registry lists at the last reading, and the page says so rather than implying a fixed
        basket.</li>
    </ul>
    <p class="pr-updated">Last reading ${esc(
      index.generatedAt.slice(0, 10)
    )} · ${index.tracked} models listed${
      index.medianOutput === null ? '' : ` · median output ${usd(index.medianOutput)}`
    } · source and licence on the <a href="/data-sources">data-sources page</a></p>`;
}

function priceIndexDocument() {
  const title = 'AI token price index — what moved, by how much | AI Model Pulse';
  const description = `The median listed input price stood at ${usd(
    PRICE_INDEX_DATA.medianInput
  )} per million tokens at the last reading, while ${
    PRICE_INDEX_DATA.changes
  } recorded price changes moved ${PRICE_INDEX_DATA.modelsChanged} models over ${
    PRICE_INDEX_DATA.spanDays
  } days. Every movement dated, with the price before and after.`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'AI token price index',
    description,
    creator: { '@type': 'Organization', name: 'AI Model Pulse' },
    dateModified: PRICE_INDEX_DATA.generatedAt.slice(0, 10),
    variableMeasured: 'USD per 1M input tokens'
  };
  return buildDocument({
    title,
    description,
    path: '/price-index',
    body: priceIndexBody(),
    jsonLd
  });
}

function deprecationRadarDocument() {
  const title = 'AI model deprecation radar — what is retiring and when | AI Model Pulse';
  const description =
    'Every deprecated and retired model in the ModelPulse catalogue, with the date the change happens and the model the provider names in its place. Dates come from each provider’s own deprecation notice.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: {
      '@type': 'Thing',
      name: 'AI model deprecation',
      description:
        'Model deprecations and retirements, with the announced removal date and the publisher’s named replacement.'
    }
  };
  return buildDocument({
    title,
    description,
    path: '/deprecations',
    body: deprecationRadarBody(),
    jsonLd
  });
}

function freeTierIndexDocument() {
  const title = 'AI API free tier index — real terms, published by each provider | AI Model Pulse';
  const description =
    'Every AI API provider’s published free-tier terms — the quota, the credit, the free model — with the credit-card requirement, checked against each provider’s own documentation.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: {
      '@type': 'Thing',
      name: 'AI API free tiers',
      description:
        'Published free-tier terms for AI model API providers, including quotas, signup credits and credit-card requirements.'
    }
  };
  return buildDocument({
    title,
    description,
    path: '/free-tiers',
    body: freeTierIndexBody(),
    jsonLd
  });
}

/**
 * The known-models index, as a static document.
 *
 * The rows come from the same built file the browser page fetches — `public/known-models.json`,
 * written by `scripts/build-known-models.mjs` — so a crawler and a reader see the same rails,
 * the same counts and the same sample rows.
 *
 * It is an index, not a dump: the rails, how many models each holds, why this site cannot call
 * it, and a sample of the rows with the price and the day it was read. The full table belongs
 * to the catalogues that publish it, and they are cited by name.
 */
function knownModelsBody() {
  const payload = knownModelsPayload;
  const rails = payload?.rails ?? [];
  const totalModels = rails.reduce((sum, rail) => sum + rail.count, 0);

  const sections = rails
    .map((rail) => {
      const countLabel =
        rail.kind === 'deployment'
          ? `${rail.count} deployment${rail.count === 1 ? '' : 's'}`
          : rail.kind === 'versions'
            ? `${rail.count} listing${rail.count === 1 ? '' : 's'}`
            : `${rail.count} model${rail.count === 1 ? '' : 's'}`;
      const note =
        rail.kind === 'region-qualified'
          ? `${rail.listings} region-qualified id${rail.listings === 1 ? '' : 's'}`
          : rail.kind === 'deployment'
            ? 'the ids are deployment names, so each row is somebody’s deployment'
            : rail.kind === 'versions'
              ? 'the catalogue publishes model versions here, not models'
              : `${rail.priced} of ${rail.listings} listing${rail.listings === 1 ? '' : 's'} carry a price`;

      const rows = rail.rows
        .map(
          (row) => `<tr>
            <td>${esc(row.modelId)}<div class="pr-note">${
              row.source === 'litellm' ? 'litellm listing' : 'models.dev listing'
            }</div></td>
            <td>${usd(row.input)}</td>
            <td>${usd(row.output)}</td>
            <td>${
              row.contextWindow === null
                ? '<span class="pr-absent">Not published</span>'
                : `${row.contextWindow.toLocaleString('en-US')} tokens`
            }</td>
            <td>${esc(row.observedOn)}</td>
          </tr>`
        )
        .join('\n');

      const shown = rail.complete
        ? `Every listing the catalogue publishes for this rail is shown (${rail.rows.length}).`
        : `Showing ${rail.rows.length} of ${rail.listings} listings the catalogue publishes for this rail — ${
            rail.sampleRule ?? 'the rows with a published price'
          }. The full table belongs to the catalogue, which is cited below.`;

      return `<section>
        <h2>${esc(rail.label)}</h2>
        <p>${esc(countLabel)} — ${esc(note)}. ${esc(rail.why)}</p>
        <table>
          <thead><tr><th>Model</th><th>Input / 1M</th><th>Output / 1M</th><th>Context</th><th>Read</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="pr-note">${esc(shown)}</p>
      </section>`;
    })
    .join('\n');

  const sources = Object.entries(payload?.sources ?? {})
    .map(
      ([id, source]) =>
        `<li><a href="${esc(source.sourceUrl)}" rel="noreferrer">${
          id === 'litellm' ? 'LiteLLM’s model price catalogue' : 'models.dev'
        }</a><div class="pr-note">read ${esc(source.sourceDay)}</div></li>`
    )
    .join('\n');

  return `<div class="pr-page">
    <p class="pr-eyebrow">Index · ${esc(BUILD_DATE)}</p>
    <h1>Known, but not callable from here</h1>
    <p class="pr-sub">${esc(KNOWN_MODELS_DESCRIPTION)}</p>

    <section>
      <h2>Why these are not in the catalogue</h2>
      <p>A model on a rail this site can call is measured, priced with the provider’s own figure,
      copied into a drop-in configuration and fallback-routed to when its provider fails. A model
      on a rail this site <em>cannot</em> call can be none of those things. Listing it beside the
      others would turn the catalogue into a price directory — a different product, and one whose
      rows could never answer the question the site is for.</p>
      <p>So the catalogue keeps the models this site can call and this page names the rest:
      ${esc(totalModels)} across ${esc(rails.length)} rail${rails.length === 1 ? '' : 's'}. Nothing
      here is a catalogue row, nothing here can be measured from this site, and no number on this
      page changes a number in the catalogue’s filter rail.</p>
    </section>

    ${sections}

    <section>
      <h2>What this index does not claim</h2>
      <p>A row here is a price a catalogue published, on a day the catalogue was read. It is not a
      measurement, not a status, and not a recommendation: this site has never called any of these
      models, so it knows nothing about their latency, their throughput or whether they are
      working today.</p>
      <p>${esc(KNOWN_INDEX_SCOPE_NOTE)}</p>
    </section>

    <section>
      <h2>Where the prices come from</h2>
      <ul>${sources}</ul>
      <p class="pr-note">These are third-party transcriptions of vendor-published prices, not the
      vendors’ own endpoints. Every row on this page carries the catalogue it came from and the
      day it was read.</p>
    </section>

    <p><a class="pr-cta" href="/deprecations">Deprecation radar</a>
    <a class="pr-cta" href="/free-tiers">Free-tier index</a>
    <a class="pr-cta" href="/app">All models</a></p>
  </div>`;
}

function knownModelsDocument() {
  const title = KNOWN_MODELS_TITLE;
  const description = KNOWN_MODELS_DESCRIPTION;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Thing',
    name: 'Known but not callable AI models',
    description
  };
  return buildDocument({
    title,
    description,
    path: '/known-models',
    body: knownModelsBody(),
    jsonLd
  });
}

/**
 * The consumer-subscription index, as a static document.
 *
 * Same rows, same order, same rule as the app page: what each provider publishes,
 * the page it was read from, and the date. No price is written, because these pages
 * localise by region and a number captured on one machine would be wrong on another.
 */
function subscriptionIndexBody() {
  const entries = subscriptionIndex();
  const published = entries.filter((entry) => entry.status === 'published');
  const unknown = entries.filter((entry) => entry.status === 'unknown');

  const rows = published.map(
    (entry) => `<tr>
      <td>${providerName(entry)}</td>
      <td>${esc(entry.summary)}</td>
      <td>${
        entry.url
          ? `<a href="${esc(entry.url)}" rel="noreferrer">plan page</a>`
          : '<span class="pr-absent">Not recorded</span>'
      }${entry.sourcesReadAt ? `<div class="pr-note">read ${esc(entry.sourcesReadAt)}</div>` : ''}</td>
    </tr>`
  );

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>Which AI providers sell a consumer plan, and where they say so.</h1>
  <p class="pr-lede">API price tables answer a question most readers are not asking. This page
  records what each provider publishes about its consumer plans — the tier names, the page that
  states them, and the date that page was read. It does not compute a “value” per dollar,
  because that number would be an assumption wearing a measurement’s clothes.</p>
  <p class="pr-updated">${published.length} of ${entries.length} providers publish a consumer plan
  · ${unknown.length} not yet checked · tiers read from each provider’s own plan page</p>
  <a class="pr-cta" href="/app">Open the live dashboard</a>
  <a class="pr-cta" href="/free-tiers">Free-tier index</a>
  <h2>Providers that publish a consumer plan</h2>
  <p>The tiers are described in the provider’s own terms. No price is reproduced here: these
  pages localise by the reader’s region, so a figure recorded on one machine would be wrong on
  another and nothing could detect it.</p>
  ${dataTable(['Provider', 'Published tiers', 'Read from'], rows)}
  ${
    unknown.length
      ? `<h2>Not checked yet</h2>
  <p>Nobody has read a consumer plan page for these providers, so this site does not know either
  way. That is different from “publishes no plan”.</p>
  <ul class="pr-chips">${unknown.map((entry) => `<li>${providerName(entry)}</li>`).join('')}</ul>`
      : ''
  }
  <p class="pr-note">Measured or explicitly unknown — never estimated.</p>
</div>`;
}

/**
 * The rate-limit index, as a static document. Same rows and same rule as the app page:
 * the figure the provider publishes, the note that says which tier it belongs to, and
 * "Not published" where the provider says nothing.
 */
function rateLimitIndexBody() {
  const entries = rateLimitIndex();
  const publishing = entries.filter((entry) => entry.published.length > 0);
  const silent = entries.filter((entry) => entry.published.length === 0);
  const modelCount = publishing.reduce((n, e) => n + e.published.length, 0);

  const rows = publishing.flatMap((entry) =>
    entry.published.map(
      (model) => `<tr>
      <td>${providerName(entry)}</td>
      <td><a href="${modelPagePath(model.id)}">${esc(model.name)}</a></td>
      <td>${esc(rateLimitLabel(model))}</td>
      <td>${model.rateLimits && model.rateLimits.notes
        ? esc(String(model.rateLimits.notes).slice(0, 160))
        : '<span class="pr-absent">Not stated</span>'}</td>
    </tr>`
    )
  );

  return `<div class="pr-page">
  <p class="pr-brand"><a href="/">ModelPulse · ai</a></p>
  <h1>What each provider actually allows, per minute and per day.</h1>
  <p class="pr-lede">Price tells you what a model costs; the rate limit tells you whether
  you can use it. Every figure below was read from the provider’s own documentation, and
  where a provider publishes none the row says so — which is not the same as this site
  not having looked.</p>
  <p class="pr-updated">${modelCount} models across ${publishing.length} providers publish at
  least one limit · ${silent.length} providers publish none this site can cite</p>
  <a class="pr-cta" href="/app">Open the live dashboard</a>
  <a class="pr-cta" href="/price-index">Price index</a>
  <h2>Published limits</h2>
  <p>RPM is requests per minute, RPD requests per day, TPM tokens per minute. A provider
  often publishes one and not the others, and several publish the figure only for a paid
  tier — the note says which.</p>
  ${dataTable(['Provider', 'Model', 'Published limits', 'Tier / note'], rows)}
  ${
    silent.length
      ? `<h2>Providers that publish no limit this site can cite</h2>
  <p>Either the figure sits behind a console after sign-in, or the provider states that
  limits vary by account. Both are answers; neither is a number this site will invent.</p>
  <ul class="pr-chips">${silent.map((entry) => `<li>${providerName(entry)}</li>`).join('')}</ul>`
      : ''
  }
  <p class="pr-note">A published limit is a ceiling, not a promise — providers throttle
  below it under load. Measured or explicitly unknown, never estimated.</p>
</div>`;
}

function rateLimitIndexDocument() {
  const title = 'AI API rate limits — RPM, RPD and TPM as each provider publishes them | AI Model Pulse';
  const description =
    'Every AI API provider’s published rate limits — requests per minute, requests per day and tokens per minute — read from the provider’s own documentation, with “not published” stated where it is silent.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: {
      '@type': 'Thing',
      name: 'AI API rate limits',
      description:
        'Published RPM, RPD and TPM figures for AI model API providers, with the page each was read from.'
    }
  };
  return buildDocument({ title, description, path: '/rate-limits', body: rateLimitIndexBody(), jsonLd });
}

function subscriptionIndexDocument() {
  const title = 'Consumer AI subscriptions — what each provider publishes | AI Model Pulse';
  const description =
    'Which AI providers sell a consumer plan, the tiers they name, and the page that states them — read from each provider, with the date it was checked. No derived “value” figures.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    about: {
      '@type': 'Thing',
      name: 'Consumer AI subscriptions',
      description:
        'Published consumer subscription tiers for AI providers, with the source page and the date it was read.'
    }
  };
  return buildDocument({
    title,
    description,
    path: '/subscriptions',
    body: subscriptionIndexBody(),
    jsonLd
  });
}

function errorDocument() {
  const title = 'Something broke on our side — AI Model Pulse';
  const description =
    'The ModelPulse server could not complete the request. Nothing you did caused it — try again, or go to a page that does not need the failing path.';
  return buildDocument({
    title,
    description,
    body: errorBody(),
    // An error document must never become a search result.
    robots: 'noindex,follow'
  });
}

function notFoundDocument() {
  const title = 'Page not found — AI Model Pulse';
  const description =
    'The requested page does not match a model, provider, comparison, best list or trust page on AI Model Pulse.';
  return buildDocument({
    title,
    description,
    body: notFoundBody(),
    // A 404 must never become a search result, and it has no canonical URL of its own.
    robots: 'noindex,follow'
  });
}

// ── main ──────────────────────────────────────────────────────────────────────

/**
 * The pairs worth generating.
 *
 * All pairs within a category (capped at the most-documented models per category), plus the
 * most-documented models overall against each other. That is a rule, not a hand-picked list:
 * it means "the long-tail queries inside a category, plus the headline matchups", and it is
 * stated here so nobody has to guess why a pair exists.
 */
function pairsFor(allModels) {
  // A comparison page is a recommendation with two columns: it answers "which should I use?".
  // Retired, deprecated and unverified rows are not candidates, so they do not get one. Their
  // own model pages carry the history and a successor link instead.
  const models = allModels.filter(isRecommendable);
  const byCategory = new Map();
  for (const model of models) {
    const list = byCategory.get(model.category) ?? [];
    list.push(model);
    byCategory.set(model.category, list);
  }

  const pairs = new Set();
  const add = (x, y) => {
    const [p, q] = canonicalPair(x.id, y.id);
    pairs.add(`${p}|${q}`);
  };

  for (const list of byCategory.values()) {
    const top = [...list]
      .sort((x, y) => documentationScore(y) - documentationScore(x))
      .slice(0, PAIRS_PER_CATEGORY_CAP);
    for (let i = 0; i < top.length; i += 1) {
      for (let j = i + 1; j < top.length; j += 1) add(top[i], top[j]);
    }
  }

  const headline = [...models]
    .sort((x, y) => documentationScore(y) - documentationScore(x))
    .slice(0, HEADLINE_PAIR_COUNT);
  for (let i = 0; i < headline.length; i += 1) {
    for (let j = i + 1; j < headline.length; j += 1) add(headline[i], headline[j]);
  }

  const byId = new Map(models.map((model) => [model.id, model]));
  return [...pairs]
    .map((entry) => entry.split('|'))
    .filter(([a, b]) => byId.has(a) && byId.has(b))
    .map(([a, b]) => [byId.get(a), byId.get(b)]);
}

const shell = await readFile(join(DIST, 'index.html'), 'utf8');
if (!shell.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html has no empty <div id="root"></div> — run vite build first.');
}

/**
 * The static boot frame belongs to the app shell, not to a document that already has content.
 *
 * Leaving it in a prerendered page shipped two `<h1>`s and a "starting…" log above the actual
 * model. A crawler reads the source, not the hydration that removes it. Strip the frame before
 * injecting the page body; the app still paints immediately on the SPA fallback.
 */
const prerenderShell = shell
  .replace(/<div id="mp-boot-static"[\s\S]*?<div id="root">/, '<div id="root">')
  // Comments are instructions for maintainers, not content. They also contain example tags
  // (`og:url` in the shell is commented twice), so a tag-removal regex would otherwise strip a
  // comment and leave the real tag behind.
  .replace(/<!--[\s\S]*?-->/g, '');
if (prerenderShell.includes('id="mp-boot-static"')) {
  throw new Error('Could not remove the static boot frame from the prerender shell.');
}

// Clear the generated trees so a page for a removed model cannot survive a rebuild.
const { rm } = await import('node:fs/promises');
await rm(join(DIST, 'models'), { recursive: true, force: true });
await rm(join(DIST, 'compare'), { recursive: true, force: true });
await rm(join(DIST, 'providers'), { recursive: true, force: true });
await rm(join(DIST, 'best'), { recursive: true, force: true });
await rm(join(DIST, 'deprecations'), { recursive: true, force: true });
await rm(join(DIST, 'free-tiers'), { recursive: true, force: true });
await rm(join(DIST, 'known-models'), { recursive: true, force: true });

/** The newest real check date, never a fabricated build date when a source has one. */
function sitemapDate(...dates) {
  const valid = dates
    .filter((date) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))
    .sort();
  return valid.at(-1) ?? BUILD_DATE;
}

const models = MODELS_DATA;
const pairs = pairsFor(models);
const urls = [{ loc: `${SITE_ORIGIN}/`, lastmod: BUILD_DATE }];

for (const model of models) {
  const path = modelPagePath(model.id);
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), modelDocument(model), 'utf8');
  // Unverified pages are noindexed. Listing them in the sitemap would ask a crawler to index a
  // page that explicitly tells it not to. Retired pages stay: the history is real, and the
  // successor link is the useful answer to a "what happened to X" query.
  if (lifecycleOf(model) !== 'unverified') {
    urls.push({ loc: `${SITE_ORIGIN}${path}`, lastmod: sitemapDate(model.lastVerified) });
  }
}

for (const [a, b] of pairs) {
  const path = comparePagePath(a.id, b.id);
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), compareDocument(a, b), 'utf8');
  urls.push({
    loc: `${SITE_ORIGIN}${path}`,
    lastmod: sitemapDate(a.lastVerified, b.lastVerified)
  });
}

// Provider profiles. Only providers with at least one curated row get a page; an empty profile
// would be a thin page with no useful answer. Each model page links to its provider, so these
// are discoverable without an index page.
for (const page of PROVIDER_PAGES) {
  const path = providerPagePath(page.provider.id);
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), providerDocument(page), 'utf8');
  urls.push({
    loc: `${SITE_ORIGIN}${path}`,
    lastmod: sitemapDate(page.lastVerified, page.provider.sourcesReadAt)
  });
}

// Ranked lists. Each page states the exact filter and order it used; none of them invents a
// quality score.
for (const topic of BEST_TOPICS) {
  const path = bestPagePath(topic.slug);
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), bestDocument(topic), 'utf8');
  urls.push({
    loc: `${SITE_ORIGIN}${path}`,
    lastmod: sitemapDate(bestTopicLastVerified(topic) ?? undefined)
  });
}

// The deprecation radar and the free-tier index. Two top-level documents, each answering one
// question a reader is likely to arrive with and to send someone else a link to.
for (const [path, document] of [
  ['/deprecations', deprecationRadarDocument],
  ['/free-tiers', freeTierIndexDocument],
  ['/subscriptions', subscriptionIndexDocument],
  ['/rate-limits', rateLimitIndexDocument],
  ['/api', apiPlanDocument],
  ['/audit', auditReportDocument],
  ['/price-index', priceIndexDocument],
  ['/known-models', knownModelsDocument]
]) {
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), document(), 'utf8');
  urls.push({ loc: `${SITE_ORIGIN}${path}`, lastmod: BUILD_DATE });
}

// The status page. Its content is a measurement, so the copy written here is a snapshot of
// the history as it stood at build time — the **server** serves a live one, generated from
// the same store, because a status page that is stale without saying so is worse than no
// status page.
//
// A build with no database still produces the page; it says the history is not available
// rather than pretending it is empty.
{
  const statusDir = join(DIST, 'status');
  await mkdir(statusDir, { recursive: true });
  await writeFile(join(statusDir, 'index.html'), await statusDocument(), 'utf8');
  urls.push({ loc: `${SITE_ORIGIN}/status`, lastmod: BUILD_DATE });
}

// The trust pages, at top-level paths. Written after the comparison pages so a failure
// in the legal loop cannot leave a half-built models tree behind.
for (const slug of LEGAL_PAGE_SLUGS) {
  const path = legalPagePath(slug);
  const dir = join(DIST, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), legalDocument(LEGAL_PAGES[slug]), 'utf8');
  urls.push({ loc: `${SITE_ORIGIN}${path}`, lastmod: LEGAL_UPDATED });
}

// The static host's 404 document. It is intentionally not in the sitemap: it has no canonical
// URL and carries `noindex,follow`. The standalone server returns it with a 404 status for any
// path that is not a generated document or `/app`.
await writeFile(join(DIST, '404.html'), notFoundDocument(), 'utf8');

// The 500 document, for the server's own error path. Not in the sitemap: an error page in a
// search index is a liability.
await writeFile(join(DIST, '500.html'), errorDocument(), 'utf8');

/**
 * The landing's hero, server-rendered into the shell.
 *
 * This is what makes the largest text on the page a first-paint element instead of something that
 * waits for the bundle. `main.tsx` hydrates the same tree, so React keeps this markup rather than
 * replacing it. The `data-ssr` marker lets the inline guard hide the boot frame on `/` only —
 * `/app` keeps the startup frame it needs.
 */
const { renderLanding } = await import(
  new URL('../dist-ssr/entry-server.js', import.meta.url).href
);
const landingHtml = renderLanding();
const shellPath = join(DIST, 'index.html');
const shellWithLanding = (await readFile(shellPath, 'utf8'))
  .replace('<html lang="en">', '<html lang="en" data-ssr="1">')
  .replace('<div id="root"></div>', `<div id="root">${landingHtml}</div>`);
if (!shellWithLanding.includes('data-ssr="1"') || !shellWithLanding.includes('id="root">')) {
  throw new Error('[prerender] the server-rendered landing could not be injected into dist/index.html');
}
await writeFile(shellPath, shellWithLanding, 'utf8');
console.log(`[prerender] server-rendered landing: ${landingHtml.length} chars injected`);

/**
 * The hash of the inline returning-visitor guard, for the CSP.
 *
 * The one piece of inline JavaScript on the site is the script in `index.html` that sends a
 * returning visitor to `/app` before the bundle loads. The CSP allows it by **hash** rather
 * than by `'unsafe-inline'`, and the hash has to be of the script's exact bytes as they will
 * be served — so it is computed from the built `index.html`, not from the source.
 *
 * Read from the built file because the build is what the server serves. A hash computed from
 * the source would drift the moment a transform changed a byte, and a stale hash fails closed:
 * the guard stops running and the reader sees the landing page. That is a small, visible
 * failure rather than a silent one.
 */
const indexHtml = await readFile(join(DIST, 'index.html'), 'utf8');
const inlineScripts = [...indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
  (match) => match[1]
);
if (inlineScripts.length === 0) {
  console.warn(
    '[prerender] No inline script found in dist/index.html — the CSP will fall back to allowing inline scripts.'
  );
}
const scriptHashes = inlineScripts.map((script) =>
  createHash('sha256').update(script, 'utf8').digest('base64')
);
await writeFile(
  join(DIST, 'csp.json'),
  JSON.stringify({ scriptHashes, generatedAt: BUILD_DATE }, null, 2),
  'utf8'
);
console.log(
  `[prerender] CSP script hash: ${scriptHashes.length ? scriptHashes[0].slice(0, 12) + '…' : 'none (fallback)'}`
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, lastmod }) =>
      `  <url><loc>${loc.replace(/&/g, '&amp;')}</loc><lastmod>${lastmod}</lastmod></url>`
  )
  .join('\n')}
</urlset>
`;
// The llms.txt file, at the site root next to robots.txt and the sitemap.
//
// It is written here rather than shipped as a static file because every link in it is
// derived from the site's own tables — a provider page that stops existing stops being
// linked, and a new one is linked without anyone remembering. A hand-written file would be
// wrong within a week.
{
  const { renderLlmsTxt } = await import(src('data/llmsTxt.ts'));
  await writeFile(join(DIST, 'llms.txt'), renderLlmsTxt(SITE_ORIGIN), 'utf8');
}

await writeFile(join(DIST, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(
  join(DIST, 'robots.txt'),
  PRIVATE_LAUNCH
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n` +
        `Disallow: /app\n` +
        `Disallow: /api/\nDisallow: /auth-api/\nDisallow: /assistant-api/\n` +
        `Disallow: /community-api/\n` +
        `Disallow: /error-api/\nDisallow: /proxy/\nDisallow: /v1/\n` +
        // The query-string rule blocks the **view** URLs, not the landing's own control
        // parameters. `Disallow: /*?` is too broad: it also blocks `/?intro=1` and `/?hold=1`,
        // which are the same document as `/`, and a crawler that reads the rule as "the whole
        // site is blocked" will skip the root page entirely — which is the one page that has
        // to be in the index.
        //
        // So the view parameters are named one by one, and the landing's two are allowed.
        `Disallow: /*?tab=\nDisallow: /*?model=\nDisallow: /*?compare=\n` +
        `Disallow: /*?utm_\n` +
        `Sitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
  'utf8'
);

// ── RSS feeds ─────────────────────────────────────────────────────────────────

function rssDate(iso) {
  try {
    return new Date(iso).toUTCString();
  } catch {
    return new Date().toUTCString();
  }
}

const changelogRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>AI Model Pulse — Catalogue Changelog</title>
  <link>${esc(SITE_ORIGIN)}/app?tab=changelog</link>
  <description>Every addition, removal and spec change in the hand-curated model catalogue.</description>
  <language>en</language>
  <lastBuildDate>${rssDate(BUILD_DATE)}</lastBuildDate>
  <atom:link href="${esc(SITE_ORIGIN)}/rss/changelog.xml" rel="self" type="application/rss+xml" />
${CATALOGUE_CHANGELOG.entries
  .slice(0, 50)
  .map(
    (entry) => `  <item>
    <title>${esc(entry.name)} — ${entry.kind}</title>
    <link>${esc(SITE_ORIGIN)}${modelPagePath(entry.modelId)}</link>
    <guid isPermaLink="true">${esc(SITE_ORIGIN)}${modelPagePath(entry.modelId)}#${entry.kind}-${entry.at}</guid>
    <pubDate>${rssDate(entry.at)}</pubDate>
    <description>${esc(entry.name)} was ${entry.kind} in the catalogue on ${entry.at.slice(0, 10)}.</description>
  </item>`
  )
  .join('\n')}
</channel>
</rss>
`;

await mkdir(join(DIST, 'rss'), { recursive: true });
await writeFile(join(DIST, 'rss/changelog.xml'), changelogRss, 'utf8');

console.log(
  `[prerender] ${models.length} model pages, ${pairs.length} comparison pages, ` +
    `${PROVIDER_PAGES.length} provider pages, ${BEST_TOPICS.length} best lists, ` +
    `${LEGAL_PAGE_SLUGS.length} legal pages, 1 404 page, ${urls.length} sitemap URLs, ` +
    `1 RSS feed — origin ${SITE_ORIGIN}`
);
