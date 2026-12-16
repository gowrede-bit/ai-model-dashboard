/**
 * The public API, version 1.
 *
 *   GET /api/v1                     the endpoint index
 *   GET /api/v1/models              the catalogue, filterable
 *   GET /api/v1/models/:id          one model, resolved by catalogue or provider id
 *   GET /api/v1/providers           provider scorecards
 *   GET /api/v1/providers/:id       one scorecard plus its models
 *   GET /api/v1/status?days=30      recorded provider history
 *   GET /api/v1/price-index         the price index and its ledger
 *   GET /api/v1/compare?models=a,b  two to four models side by side
 *   GET /api/v1/fallback/:id        published alternatives for a model
 *
 * ## Why `/api/v1` when `/api/*` is loopback-only
 *
 * `/api/*` is the *machine* service: it holds provider keys and spends credit, so `api.mjs`
 * refuses it on any hostname but loopback. This surface is the opposite — read-only, no keys, no
 * cost — and it is mounted before that guard on purpose. The distinction is the same one that
 * gives accounts their own prefix: a route that must be public should not be behind a guard whose
 * purpose is to keep the private routes private.
 *
 * ## Honesty rules, inherited
 *
 * No endpoint invents a number. A model with no published price returns `null`. A provider with no
 * recorded day says `measuredDays: 0` rather than `0%`. There is no composite score.
 *
 * ## The feed is one build behind
 *
 * This surface needs no key, so it publishes the **previous build**: the catalogue is current —
 * it is public fact — while the provider status and the price index are the build before the
 * last one, with `asOf` saying which. The live figures, with a key, are what the subscription
 * is for; see `publicSnapshot.mjs`.
 */
import { createHash } from 'node:crypto';
import { join } from 'node:path';

import {
  buildStackReport,
  createCatalogueIndex,
  priceLabel,
  reportHeadline,
  riskLabel,
  riskOf
} from '../shared/stack.mjs';
import { loadCatalogueDigest } from './catalogue.mjs';
import { createPublicSnapshot, delayedSnapshots, newestDay } from './publicSnapshot.mjs';
import { providerCallLatencyFor } from './providerCallLatency.mjs';
import { buildScorecards } from './scorecards.mjs';

const SERVICE = 'modelpulse-public-api';
const VERSION = 1;

function sendJson(req, res, payload, { cache = 'public, max-age=60, stale-while-revalidate=300', status = 200 } = {}) {
  const body = JSON.stringify(payload);
  const etag = `W/"${createHash('sha256').update(body).digest('hex').slice(0, 32)}"`;
  res.setHeader('etag', etag);
  res.setHeader('vary', 'accept-encoding');
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, { etag, 'cache-control': cache, 'access-control-allow-origin': '*' });
    res.end();
    return;
  }
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cache,
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body)
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

/**
 * The provider states, as they stood before today.
 *
 * The keyless surface is one build behind; the live half of the product is what the keyed API
 * and the exports are sold as.
 */
function statusMap(snapshots) {
  const latest = delayedSnapshots(snapshots).latest();
  const map = {};
  for (const [providerId, row] of latest) map[providerId] = row.status;
  return map;
}

function modelRow(entry, statuses) {
  const status = statuses[entry.providerId ?? entry.servingProviderId] ?? 'unknown';
  const risk = riskOf(entry, status);
  return {
    id: entry.id,
    name: entry.name,
    shortName: entry.shortName,
    provider: entry.provider,
    providerId: entry.providerId ?? null,
    upstreamModelId: entry.upstreamModelId ?? null,
    lifecycle: entry.lifecycle,
    category: entry.category ?? null,
    status,
    risk,
    riskLabel: riskLabel(risk),
    contextWindow: entry.contextWindow ?? null,
    inputPerMillion: entry.inputPerMillion ?? null,
    outputPerMillion: entry.outputPerMillion ?? null,
    priceLabel: priceLabel(entry),
    freeTier: entry.freeTier === true,
    successorId: entry.successorId ?? null,
    successorLabel: entry.successorLabel ?? null,
    lastVerified: entry.lastVerified ?? null,
    officialDocUrl: entry.officialDocUrl ?? null
  };
}

function priceIndexCache(rootDir) {
  const snapshot = createPublicSnapshot({
    rootDir,
    sourcePath: join(rootDir, 'src', 'data', 'priceIndexData.json'),
    cacheName: 'price-index'
  });
  return function load() {
    return snapshot.load();
  };
}

export function createPublicApiRoutes({ rootDir, snapshots, statusIndex, readCallLatency = null }) {
  const loadPriceIndex = priceIndexCache(rootDir);
  // One view of the readings, one build behind, for every keyless route in this file.
  const delayed = delayedSnapshots(snapshots);

  /**
   * The provider-level real-call figures, one build behind.
   *
   * The same delay as the rest of the keyless surface: today's calls are the live half of the
   * product, and they stay behind the key. A deployment with no real calls returns null, and
   * the payloads carry no call figure rather than a borrowed request time.
   */
  async function callLatency() {
    if (typeof readCallLatency !== 'function') return null;
    return readCallLatency();
  }

  async function context() {
    const digest = await loadCatalogueDigest(rootDir);
    if (!digest) return null;
    const index = createCatalogueIndex(digest.entries);
    return { digest, index, statuses: statusMap(snapshots) };
  }

  function unsupported(res, code, message, status = 400) {
    const body = JSON.stringify({ ok: false, code, message });
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'content-length': Buffer.byteLength(body)
    });
    res.end(body);
  }

  return async function handlePublicApiRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (!url.pathname.startsWith('/api/v1')) return false;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, HEAD, OPTIONS',
        'access-control-allow-headers': 'accept, if-none-match',
        'cache-control': 'public, max-age=3600'
      });
      res.end();
      return true;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      unsupported(res, 'method_not_allowed', 'This API is read-only.', 405);
      return true;
    }

    const path = url.pathname.replace(/\/+$/, '') || '/api/v1';
    const base = {
      ok: true,
      service: SERVICE,
      version: VERSION,
      attribution: {
        source: 'ModelPulse AI',
        url: 'https://aimodeldashboard.com',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
      }
    };

    if (path === '/api/v1') {
      sendJson(req, res, {
        ...base,
        endpoints: {
          models: '/api/v1/models',
          model: '/api/v1/models/:id',
          providers: '/api/v1/providers',
          provider: '/api/v1/providers/:id',
          status: '/api/v1/status?days=30',
          priceIndex: '/api/v1/price-index',
          compare: '/api/v1/compare?models=a,b',
          fallback: '/api/v1/fallback/:id',
          community: '/api/v1/community/:modelId'
        },
        notes: [
          'No key is required and there is no rate limit beyond basic burst protection.',
          'The catalogue is current. Provider status and the price index are one build behind, with asOf saying which build.',
          'The live feed, with a key, is at /auth-api/data.',
          'A model with no published price returns null, never 0.',
          'A provider with real calls carries a callLatency figure: the time to first token from a real generation, with the models it covers and what the calls cost. Its basis is real_calls, never a request time.',
          'There is no composite score. Read the components.'
        ]
      });
      return true;
    }

    const ctx = await context();
    if (!ctx) {
      unsupported(res, 'catalogue_unavailable', 'The catalogue digest has not been built.', 503);
      return true;
    }

    if (path === '/api/v1/models') {
      const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
      const provider = (url.searchParams.get('provider') ?? '').trim().toLowerCase();
      const lifecycle = (url.searchParams.get('lifecycle') ?? '').trim().toLowerCase();
      const freeOnly = url.searchParams.get('free') === 'true';
      const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit') ?? '50') || 50));
      const offset = Math.max(0, Number(url.searchParams.get('offset') ?? '0') || 0);

      let entries = q ? ctx.index.search(q, { limit: 1000, includeRetired: true }) : ctx.index.entries;
      entries = entries.filter((entry) => {
        if (provider && (entry.providerId ?? '').toLowerCase() !== provider && entry.provider.toLowerCase() !== provider) {
          return false;
        }
        if (lifecycle && entry.lifecycle !== lifecycle) return false;
        if (freeOnly && entry.freeTier !== true) return false;
        return true;
      });

      const page = entries.slice(offset, offset + limit).map((entry) => modelRow(entry, ctx.statuses));
      sendJson(req, res, {
        ...base,
        generatedAt: ctx.digest.generatedAt,
        count: entries.length,
        offset,
        limit,
        models: page
      });
      return true;
    }

    const modelMatch = /^\/api\/v1\/models\/(.+)$/.exec(path);
    if (modelMatch) {
      let id;
      try {
        id = decodeURIComponent(modelMatch[1]);
      } catch {
        unsupported(res, 'bad_id', 'That model id is not encoded correctly.');
        return true;
      }
      const entry = ctx.index.get(id);
      if (!entry) {
        unsupported(res, 'model_not_found', `No model matches ${id}.`, 404);
        return true;
      }
      sendJson(req, res, {
        ...base,
        model: modelRow(entry, ctx.statuses),
        resolvedFrom: id === entry.id ? 'catalogue-id' : 'alias'
      });
      return true;
    }

    if (path === '/api/v1/providers') {
      const calls = await callLatency();
      const scorecards = buildScorecards({
        statusIndex,
        snapshots: delayed,
        catalogue: ctx.digest.entries,
        callLatency: calls?.byProvider ?? null
      }).map((card) => ({
        id: card.id,
        name: card.name,
        current: card.current,
        models: card.models,
        reliability: card.reliability,
        callLatency: card.callLatency
      }));
      sendJson(req, res, { ...base, generatedAt: ctx.digest.generatedAt, providers: scorecards });
      return true;
    }

    const providerMatch = /^\/api\/v1\/providers\/([^/]+)$/.exec(path);
    if (providerMatch) {
      const id = providerMatch[1].toLowerCase();
      const calls = await callLatency();
      const card = buildScorecards({
        statusIndex,
        snapshots: delayed,
        catalogue: ctx.digest.entries,
        callLatency: calls?.byProvider ?? null
      }).find((candidate) => candidate.id === id);
      if (!card) {
        unsupported(res, 'provider_not_found', `No provider matches ${id}.`, 404);
        return true;
      }
      const models = ctx.index.entries
        .filter((entry) => (entry.providerId ?? entry.servingProviderId) === id)
        .map((entry) => modelRow(entry, ctx.statuses));
      sendJson(req, res, { ...base, provider: card, models });
      return true;
    }

    if (path === '/api/v1/status') {
      if (!snapshots || !statusIndex) {
        unsupported(res, 'status_unavailable', 'Status history is not available on this deployment.', 503);
        return true;
      }
      const requested = Number(url.searchParams.get('days') ?? '30');
      const days = Number.isFinite(requested) ? Math.max(1, Math.min(90, Math.floor(requested))) : 30;
      // The delayed view: today's readings are not on the keyless surface.
      const delayed = delayedSnapshots(snapshots);
      const history = delayed.history({ days });
      const latest = delayed.latest();
      const calls = await callLatency();
      const providers = (statusIndex.providers ?? []).map((provider) => ({
        id: provider.id,
        name: provider.name,
        statusPageUrl: provider.statusPageUrl ?? null,
        current: latest.get(provider.id) ?? null,
        days: history.get(provider.id) ?? [],
        /**
         * What a real call to this provider feels like.
         *
         * `basis` is `real_calls`: a time to first token from a real streamed generation, not
         * a request to the provider's front door. It travels with the models it covers and what
         * the calls cost, and it is absent for a provider with no real calls.
         */
        callLatency: providerCallLatencyFor(calls?.byProvider ?? null, provider.id)
      }));
      sendJson(req, res, {
        ...base,
        days,
        recordingSince: snapshots.recordingSince(),
        delayed: true,
        asOf: newestDay([...latest.values()]),
        callLatency: {
          basis: 'real_calls',
          windowDays: calls?.windowDays ?? null,
          providers: calls?.providers ?? []
        },
        providers
      });
      return true;
    }

    if (path === '/api/v1/price-index') {
      const snapshot = await loadPriceIndex();
      if (!snapshot) {
        unsupported(res, 'price_index_unavailable', 'The price index has not been built.', 503);
        return true;
      }
      sendJson(req, res, {
        ...base,
        delayed: snapshot.delayed,
        asOf: snapshot.capturedAt,
        ...snapshot.data
      });
      return true;
    }

    if (path === '/api/v1/compare') {
      const raw = (url.searchParams.get('models') ?? '').trim();
      const ids = raw.split(',').map((value) => value.trim()).filter(Boolean);
      if (ids.length < 2 || ids.length > 4) {
        unsupported(res, 'compare_range', 'Compare needs between two and four model ids.');
        return true;
      }
      const resolved = [];
      for (const id of ids) {
        const entry = ctx.index.get(id);
        if (!entry) {
          unsupported(res, 'model_not_found', `No model matches ${id}.`, 404);
          return true;
        }
        resolved.push(entry);
      }
      sendJson(req, res, {
        ...base,
        models: resolved.map((entry) => modelRow(entry, ctx.statuses))
      });
      return true;
    }

    const fallbackMatch = /^\/api\/v1\/fallback\/(.+)$/.exec(path);
    if (fallbackMatch) {
      const entry = ctx.index.get(decodeURIComponent(fallbackMatch[1]));
      if (!entry) {
        unsupported(res, 'model_not_found', 'No such model.', 404);
        return true;
      }
      // The alternatives are computed by the same report engine the dashboard and CLI use.
      const report = buildStackReport({
        stack: { name: 'fallback', models: [entry.id] },
        catalogue: ctx.digest.entries,
        statusByProvider: ctx.statuses
      });
      const model = report.models[0];
      sendJson(req, res, {
        ...base,
        model: modelRow(entry, ctx.statuses),
        headline: reportHeadline(report),
        risk: model?.risk ?? 'unknown',
        deprecation: model?.deprecation ?? null,
        alternatives: model?.alternatives ?? []
      });
      return true;
    }

    unsupported(res, 'not_found', 'No such endpoint.', 404);
    return true;
  };
}