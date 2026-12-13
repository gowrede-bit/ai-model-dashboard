/**
 * Embeddable SVG badges for models and providers.
 *
 * A badge is a backlink that a reader chooses to paste into a README, and it must stay honest:
 * it names the lifecycle risk or the recorded provider state, never a quality score. The colour
 * and the word both come from the same measurement the dashboard shows.
 *
 *   /badge/model/<id>.svg
 *   /badge/provider/<id>.svg
 */
import { createCatalogueIndex, riskLabel, riskOf } from '../shared/stack.mjs';
import { loadCatalogueDigest } from './catalogue.mjs';
import { delayedStatusByProvider } from './publicSnapshot.mjs';

const SITE = 'https://aimodeldashboard.com';

const RISK_COLOUR = {
  down: '#ef4444',
  retired: '#f97316',
  deprecated: '#f59e0b',
  degraded: '#eab308',
  unverified: '#64748b',
  healthy: '#10b981',
  unknown: '#64748b',
  operational: '#10b981'
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** A shields-style badge. `value` is the only claim it makes. */
export function renderBadge({ label, value, colour = '#64748b', href = null, title = null }) {
  const left = String(label ?? '');
  const right = String(value ?? 'unknown');
  const width = Math.max(150, left.length * 7 + right.length * 7 + 38);
  const accessible = `${left}: ${title ?? right}`;
  const contents = `
  <rect width="${width}" height="20" rx="3" fill="#0b0f19"/>
  <rect x="${width - 74}" width="74" height="20" rx="3" fill="${colour}"/>
  <rect width="${width}" height="20" rx="3" fill="url(#s)"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${(width - 74) / 2}" y="14">${esc(left)}</text>
    <text x="${width - 37}" y="14" font-weight="bold">${esc(right)}</text>
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${esc(accessible)}">
  <title>${esc(accessible)}</title>
  <defs>
    <linearGradient id="s" x2="0" y2="100%">
      <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
      <stop offset="1" stop-opacity=".1"/>
    </linearGradient>
  </defs>
  ${href ? `<a href="${esc(href)}" target="_blank" rel="noreferrer noopener">${contents}</a>` : contents}
</svg>
`;
}

export function createBadgeRoutes({ rootDir, snapshots }) {
  return async function handleBadgeRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (!url.pathname.startsWith('/badge/')) return false;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Badges are read-only.');
      return true;
    }

    const send = (svg, status = 200) => {
      res.writeHead(status, {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=300, stale-while-revalidate=3600',
        'access-control-allow-origin': '*',
        'content-length': Buffer.byteLength(svg)
      });
      res.end(req.method === 'HEAD' ? undefined : svg);
    };

    const modelMatch = /^\/badge\/model\/(.+)\.svg$/.exec(url.pathname);
    if (modelMatch) {
      const digest = await loadCatalogueDigest(rootDir);
      if (!digest) {
        send(renderBadge({ label: 'ModelPulse', value: 'catalogue unavailable' }), 503);
        return true;
      }
      const id = decodeURIComponent(modelMatch[1]);
      const entry = createCatalogueIndex(digest.entries).get(id);
      if (!entry) {
        send(renderBadge({ label: id, value: 'not in catalogue' }), 404);
        return true;
      }
      const latest = delayedStatusByProvider(snapshots);
      const row = latest.get(entry.providerId ?? entry.servingProviderId);
      const risk = riskOf(entry, row?.status ?? 'unknown');
      send(
        renderBadge({
          label: entry.shortName ?? entry.name,
          value: riskLabel(risk).toLowerCase(),
          colour: RISK_COLOUR[risk] ?? RISK_COLOUR.unknown,
          href: `${SITE}/models/${encodeURIComponent(entry.id)}`,
          title: `${entry.name} — ${riskLabel(risk)}`
        })
      );
      return true;
    }

    const providerMatch = /^\/badge\/provider\/(.+)\.svg$/.exec(url.pathname);
    if (providerMatch) {
      const id = decodeURIComponent(providerMatch[1]).toLowerCase();
      const latest = delayedStatusByProvider(snapshots);
      const row = latest.get(id);
      const state = row?.status ?? 'unknown';
      const label = id.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
      send(
        renderBadge({
          label,
          value: state,
          colour: RISK_COLOUR[state] ?? RISK_COLOUR.unknown,
          href: `${SITE}/providers/${encodeURIComponent(id)}`,
          title: row ? `${label} — last recorded state ${state} on ${row.day}` : `${label} — no recorded state`
        })
      );
      return true;
    }

    return false;
  };
}