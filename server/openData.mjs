/**
 * Open data.
 *
 * The catalogue, the price index and the provider history are already visible on the site; these
 * routes make them directly consumable without scraping HTML. They are public, CORS-open and
 * cached for a minute. Attribution is part of the payload rather than a paragraph on a page, so a
 * downstream user carries it by construction.
 *
 * The stack list contains only stacks their owner explicitly published. A private stack is absent
 * here for the same reason it has no public page.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { buildStackReport } from '../shared/stack.mjs';
import { loadCatalogueDigest } from './catalogue.mjs';

const ATTRIBUTION = {
  source: 'ModelPulse AI',
  url: 'https://aimodeldashboard.com',
  note: 'Reuse with attribution. Prices are publisher or registry figures; unknown values are null, never zero.'
};

function sendJson(res, status, payload, { cache = 'public, max-age=60, stale-while-revalidate=300' } = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cache,
    'access-control-allow-origin': '*',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
}

function priceIndexCache(rootDir) {
  let promise = null;
  return function load() {
    promise ??= readFile(join(rootDir, 'src', 'data', 'priceIndexData.json'), 'utf8')
      .then((raw) => JSON.parse(raw))
      .catch(() => null);
    return promise;
  };
}

export function createOpenDataRoutes({ rootDir, snapshots, stacks, statusIndex }) {
  const loadPriceIndex = priceIndexCache(rootDir);

  return async function handleOpenDataRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (!url.pathname.startsWith('/data/')) return false;
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, HEAD, OPTIONS',
        'cache-control': 'public, max-age=3600'
      });
      res.end();
      return true;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { ok: false, code: 'method_not_allowed' }, { cache: 'no-store' });
      return true;
    }

    if (url.pathname === '/data' || url.pathname === '/data/' || url.pathname === '/data/index.json') {
      sendJson(res, 200, {
        ok: true,
        datasets: {
          catalogue: '/data/catalogue.json',
          status: '/data/status.json?days=30',
          priceIndex: '/data/price-index.json',
          publicStacks: '/data/stacks.json',
          apiV1: '/api/v1',
          scorecards: '/scorecards.json',
          badges: '/badge/model/<id>.svg',
          finder: '/find.json',
          costPlanner: '/cost.json',
          community: '/api/v1/community/<modelId>'
        },
        attribution: ATTRIBUTION,
        generatedAt: new Date().toISOString()
      });
      return true;
    }

    if (url.pathname === '/data/catalogue.json') {
      const digest = await loadCatalogueDigest(rootDir);
      if (!digest) {
        sendJson(res, 503, { ok: false, code: 'catalogue_unavailable' }, { cache: 'no-store' });
        return true;
      }
      sendJson(res, 200, {
        ok: true,
        generatedAt: digest.generatedAt,
        count: digest.entries.length,
        attribution: ATTRIBUTION,
        entries: digest.entries
      });
      return true;
    }

    if (url.pathname === '/data/status.json') {
      if (!snapshots || !statusIndex) {
        sendJson(res, 503, { ok: false, code: 'status_unavailable' }, { cache: 'no-store' });
        return true;
      }
      const requested = Number(url.searchParams.get('days') ?? '30');
      const days = Number.isFinite(requested) ? Math.max(1, Math.min(90, Math.floor(requested))) : 30;
      const history = snapshots.history({ days });
      const latest = snapshots.latest();
      const providers = (statusIndex.providers ?? []).map((provider) => {
        const rows = history.get(provider.id) ?? [];
        const current = latest.get(provider.id) ?? null;
        return {
          id: provider.id,
          name: provider.name,
          statusPageUrl: provider.statusPageUrl ?? null,
          current: current
            ? {
                day: current.day,
                status: current.status,
                latencyMs: current.latency_ms,
                httpCode: current.http_code,
                detail: current.detail,
                recordedAt: current.recorded_at
              }
            : null,
          days: rows
        };
      });
      sendJson(res, 200, {
        ok: true,
        days,
        recordingSince: snapshots.recordingSince(),
        generatedAt: new Date().toISOString(),
        attribution: ATTRIBUTION,
        providers
      });
      return true;
    }

    if (url.pathname === '/data/price-index.json') {
      const index = await loadPriceIndex();
      if (!index) {
        sendJson(res, 503, { ok: false, code: 'price_index_unavailable' }, { cache: 'no-store' });
        return true;
      }
      sendJson(res, 200, { ok: true, attribution: ATTRIBUTION, ...index });
      return true;
    }

    if (url.pathname === '/data/stacks.json') {
      const digest = await loadCatalogueDigest(rootDir);
      if (!digest) {
        sendJson(res, 503, { ok: false, code: 'catalogue_unavailable' }, { cache: 'no-store' });
        return true;
      }
      const latest = snapshots?.latest?.() ?? new Map();
      const statusByProvider = {};
      for (const [providerId, row] of latest) statusByProvider[providerId] = row.status;
      const published = stacks.listPublicStacks({ limit: 100 }).map((stack) => {
        const report = buildStackReport({
          stack,
          catalogue: digest.entries,
          statusByProvider
        });
        return {
          name: stack.name,
          slug: stack.slug,
          url: `/s/${stack.slug}`,
          updatedAt: stack.updatedAt,
          summary: report.summary,
          models: report.orderedModels.map((model) => ({
            id: model.id,
            name: model.name,
            risk: model.risk,
            lifecycle: model.lifecycle,
            status: model.status
          }))
        };
      });
      sendJson(res, 200, {
        ok: true,
        generatedAt: new Date().toISOString(),
        attribution: ATTRIBUTION,
        count: published.length,
        stacks: published
      });
      return true;
    }

    sendJson(res, 404, { ok: false, code: 'not_found' });
    return true;
  };
}