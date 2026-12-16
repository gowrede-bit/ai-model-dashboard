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
 *
 * ## The catalogue is current; the feed is one build behind
 *
 * The catalogue is public fact and is published the moment it is read. The price index and the
 * provider status are the live half of the product — they cost a probe, a six-hourly sweep and a
 * ledger — and they are what the paid API and exports are sold as. So the keyless routes publish
 * the **previous build**, with `asOf` saying which build it came from, and the live figures stay
 * behind the key. See `publicSnapshot.mjs` for why the copy is the build's own output rather
 * than a computed approximation.
 */
import { join } from 'node:path';

import { buildStackReport } from '../shared/stack.mjs';
import { loadCatalogueDigest } from './catalogue.mjs';
import { createPublicSnapshot, delayedStatusByProvider, newestDay } from './publicSnapshot.mjs';
import { providerCallLatencyFor } from './providerCallLatency.mjs';

const ATTRIBUTION = {
  source: 'ModelPulse AI',
  url: 'https://aimodeldashboard.com',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  note: 'Reuse with attribution — credit ModelPulse AI and link the licence. Prices are publisher or registry figures; unknown values are null, never zero.'
};

const DELAY_NOTE =
  'This feed is published one build behind. The live figures, with a key, are at /api.';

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

export function createOpenDataRoutes({ rootDir, snapshots, stacks, statusIndex, readCallLatency = null }) {
  const priceSnapshot = createPublicSnapshot({
    rootDir,
    sourcePath: join(rootDir, 'src', 'data', 'priceIndexData.json'),
    cacheName: 'price-index'
  });

  /**
   * The provider-level real-call figures, one build behind.
   *
   * The same delay as the rest of the open data: today's calls are the live half of the
   * product, and they stay behind the key. A deployment with no real calls returns null.
   */
  async function callLatency() {
    if (typeof readCallLatency !== 'function') return null;
    return readCallLatency();
  }

  return async function handleOpenDataRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    // `/data` itself is the index, so the guard has to name it explicitly: a bare
    // `startsWith('/data/')` rejects the index it is meant to serve.
    if (url.pathname !== '/data' && !url.pathname.startsWith('/data/')) return false;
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
          callLatency: '/data/call-latency.json',
          publicStacks: '/data/stacks.json',
          apiV1: '/api/v1',
          scorecards: '/scorecards.json',
          badges: '/badge/model/<id>.svg',
          finder: '/find.json',
          costPlanner: '/cost.json',
          community: '/api/v1/community/<modelId>'
        },
        freshness: {
          catalogue: 'current — the catalogue is public fact',
          status: 'one build behind',
          priceIndex: 'one build behind',
          callLatency: 'one build behind'
        },
        note: DELAY_NOTE,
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
      // The delayed state is the last reading from before today, so the keyless surface never
      // carries the live half of the product.
      const delayed = delayedStatusByProvider(snapshots);
      const calls = await callLatency();
      const providers = (statusIndex.providers ?? []).map((provider) => {
        const rows = history.get(provider.id) ?? [];
        const current = delayed.get(provider.id) ?? null;
        return {
          id: provider.id,
          name: provider.name,
          statusPageUrl: provider.statusPageUrl ?? null,
          current: current
            ? {
                day: current.day,
                status: current.status,
                // The history rows and the latest rows spell their columns differently — one
                // comes from the store's own shape, the other straight from SQLite — so both are
                // read. Otherwise a provider whose current state comes from the history loses
                // its latency to a field name that is not there.
                latencyMs: current.latencyMs ?? current.latency_ms ?? null,
                // The repeat request over a connection that was already open: the request time an
                // application in steady state sees.
                warmLatencyMs: current.warmLatencyMs ?? current.warm_latency_ms ?? null,
                httpCode: current.httpCode ?? current.http_code ?? null,
                detail: current.detail ?? null,
                recordedAt: current.recordedAt ?? current.recorded_at ?? null
              }
            : null,
          days: rows,
          /**
           * What a real call to this provider feels like.
           *
           * `basis` is `real_calls`: a time to first token from a real streamed generation. It
           * is absent for a provider with no real calls, and it never falls back to the request
           * time above — the two measure different things.
           */
          callLatency: providerCallLatencyFor(calls?.byProvider ?? null, provider.id)
        };
      });
      const asOf = newestDay([...delayed.values()]);
      sendJson(res, 200, {
        ok: true,
        days,
        recordingSince: snapshots.recordingSince(),
        generatedAt: new Date().toISOString(),
        delayed: true,
        asOf,
        note: DELAY_NOTE,
        attribution: ATTRIBUTION,
        providers
      });
      return true;
    }

    /**
     * The real-call figures on their own.
     *
     * The provider-level view of what a developer feels: the time to first token, the decode
     * speed, the models each figure covers and what the calls cost. One build behind, like the
     * rest of the open data.
     */
    if (url.pathname === '/data/call-latency.json') {
      const calls = await callLatency();
      sendJson(res, 200, {
        ok: true,
        generatedAt: new Date().toISOString(),
        delayed: true,
        basis: 'real_calls',
        windowDays: calls?.windowDays ?? null,
        note: DELAY_NOTE,
        attribution: ATTRIBUTION,
        count: calls?.providers?.length ?? 0,
        providers: calls?.providers ?? []
      });
      return true;
    }

    if (url.pathname === '/data/price-index.json') {
      const snapshot = await priceSnapshot.load();
      if (!snapshot) {
        sendJson(res, 503, { ok: false, code: 'price_index_unavailable' }, { cache: 'no-store' });
        return true;
      }
      sendJson(res, 200, {
        ok: true,
        attribution: ATTRIBUTION,
        delayed: snapshot.delayed,
        asOf: snapshot.capturedAt,
        note: DELAY_NOTE,
        ...snapshot.data
      });
      return true;
    }

    if (url.pathname === '/data/stacks.json') {
      const digest = await loadCatalogueDigest(rootDir);
      if (!digest) {
        sendJson(res, 503, { ok: false, code: 'catalogue_unavailable' }, { cache: 'no-store' });
        return true;
      }
      const latest = delayedStatusByProvider(snapshots);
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