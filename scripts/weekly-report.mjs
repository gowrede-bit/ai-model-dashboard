#!/usr/bin/env node
/**
 * Generate the weekly price/reliability report.
 *
 *   node scripts/weekly-report.mjs
 *   node scripts/weekly-report.mjs --out reports/2026-12-13.md
 *
 * The report is generated from files this repository already keeps: the catalogue digest, the
 * recorded provider history, the price index, and the published stacks. Nothing is fetched and no
 * number is estimated. If a section has no data, the report says so rather than filling the page.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT_INDEX = process.argv.indexOf('--out');
const OUT = OUT_INDEX !== -1 ? process.argv[OUT_INDEX + 1] : null;
const QUARTERLY = process.argv.includes('--quarterly');
const WINDOW_DAYS = QUARTERLY ? 90 : 7;

const { createCloudServices } = await import(pathToFileURL(join(ROOT, 'server', 'cloud', 'index.mjs')).href);
const { loadCatalogueDigest } = await import(pathToFileURL(join(ROOT, 'server', 'catalogue.mjs')).href);
const { buildScorecards } = await import(pathToFileURL(join(ROOT, 'server', 'scorecards.mjs')).href);
const { readFile } = await import('node:fs/promises');

const cloud = await createCloudServices({ rootDir: ROOT, env: process.env });
const digest = await loadCatalogueDigest(ROOT);
if (!digest) {
  console.error('[weekly-report] catalogue digest missing; run `npm run build:assistant-index`.');
  cloud.close();
  process.exit(1);
}

const priceIndex = await readFile(join(ROOT, 'src', 'data', 'priceIndexData.json'), 'utf8')
  .then((raw) => JSON.parse(raw))
  .catch(() => null);

const entries = digest.entries;
const free = entries.filter((entry) => entry.freeTier === true).length;
const unpriced = entries.filter((entry) => entry.inputPerMillion === null).length;
const retired = entries.filter((entry) => entry.lifecycle === 'retired').length;
const deprecated = entries.filter((entry) => entry.lifecycle === 'deprecated').length;

const scorecards = buildScorecards({
  statusIndex: cloud.statusIndex,
  snapshots: cloud.snapshots,
  catalogue: entries,
  days: WINDOW_DAYS
});
const measured = scorecards.filter((card) => card.reliability.measuredDays > 0);
const bad = measured.filter((card) => card.reliability.badDays > 0);
const worst = [...measured].sort((a, b) => (a.reliability.uptimePct ?? 100) - (b.reliability.uptimePct ?? 100)).slice(0, 5);

const publicStacks = cloud.stacks.listPublicStacks({ limit: 200 });
const week = new Date().toISOString().slice(0, 10);
const sinceIso = new Date(Date.now() - (WINDOW_DAYS - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const changedInWindow = entries.filter(
  (entry) =>
    (typeof entry.deprecatedAt === 'string' && entry.deprecatedAt.slice(0, 10) >= sinceIso) ||
    (typeof entry.retiredAt === 'string' && entry.retiredAt.slice(0, 10) >= sinceIso)
);

const lines = [
  `# ModelPulse ${QUARTERLY ? 'quarterly' : 'weekly'} report — ${week}`,
  '',
  `Generated from the catalogue snapshot, recorded provider history, price index and published stacks, over a ${WINDOW_DAYS}-day window. No estimate is included.`,
  '',
  '## Catalogue',
  '',
  `- ${entries.length} models · ${free} with a free tier · ${unpriced} with no published price`,
  `- ${retired} retired · ${deprecated} deprecated`,
  `- ${changedInWindow.length} model${changedInWindow.length === 1 ? '' : 's'} deprecated or retired in this ${QUARTERLY ? 'quarter' : 'week'}`,
  `- Catalogue snapshot: ${digest.generatedAt ?? 'unknown'}`,
  '',
  '## Provider reliability',
  ''
];

if (measured.length === 0) {
  lines.push('No provider has a recorded day yet, so there is nothing to report. Recording began ' + (cloud.snapshots.recordingSince() ?? 'not yet') + '.');
} else {
  lines.push(`- ${measured.length} providers measured · ${bad.length} with at least one bad day`);
  lines.push(`- Recording since: ${cloud.snapshots.recordingSince() ?? 'unknown'}`);
  if (worst.length > 0) {
    lines.push('');
    lines.push('| Provider | Uptime | Measured days | Bad days | p95 |');
    lines.push('|---|---|---|---|---|');
    for (const card of worst) {
      lines.push(
        `| ${card.name} | ${card.reliability.uptimePct}% | ${card.reliability.measuredDays} | ${card.reliability.badDays} | ${card.reliability.p95LatencyMs ?? '—'}ms |`
      );
    }
  }
}

lines.push('', '## Price index', '');
if (!priceIndex) {
  lines.push('The price index has not been built.');
} else {
  lines.push(
    `- Generated ${priceIndex.generatedAt ?? 'unknown'} · median input $${priceIndex.medianInput ?? '—'} · median output $${priceIndex.medianOutput ?? '—'}`
  );
  lines.push(`- ${priceIndex.priced ?? 0} priced · ${priceIndex.free ?? 0} free · ${priceIndex.unpriced ?? 0} unpriced`);
}

lines.push('', '## Public stacks', '');
lines.push(
  publicStacks.length === 0
    ? 'No stack is published yet.'
    : `${publicStacks.length} published · latest: ${publicStacks
        .slice(0, 5)
        .map((stack) => `${stack.name} (/s/${stack.slug})`)
        .join(', ')}`
);

lines.push('', '---', '', '_Measured or explicitly unknown — never estimated. [ModelPulse AI](https://aimodeldashboard.com)_', '');

const report = lines.join('\n');
if (OUT) {
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, report, 'utf8');
  console.log(`[weekly-report] wrote ${OUT} (${report.length} bytes)`);
} else {
  process.stdout.write(report);
}
cloud.close();