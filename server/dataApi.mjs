/**
 * The public data API.
 *
 *   GET /auth-api/data/price-history  — the price index level and its recorded movements
 *   GET /auth-api/data/status-history — per-provider uptime / state history
 *   GET /auth-api/data/export         — CSV or JSON export of price, status or catalogue data
 *
 * Authentication is by API key in the `Authorization: Bearer <key>` header, not by session.
 * A key is created in the account UI (`/auth-api/api-keys`) and passed by whatever client
 * calls this endpoint — a spreadsheet, a script, a monitoring dashboard.
 *
 * ## Entitlements
 *
 * The data API is a Pro feature. `store.canAccessDataApi(userId)` gates every endpoint;
 * `store.canExportData(userId)` gates the export endpoint. Free-tier callers get 403.
 *
 * ## Rate limiting
 *
 * Per-key, in-memory sliding window. A restart clears the window, which is acceptable
 * because the thing it defends against is a burst, not a sustained campaign.
 */

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sendJson } from './httpUtils.mjs';

const SERVICE_NAME = 'modelpulse-data-api';
const SERVICE_VERSION = 1;

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));

/** The generated price-index data, read from the JSON the build script writes. */
let priceIndexCache = null;
let priceIndexCacheLoaded = false;

async function loadPriceIndex() {
  if (priceIndexCacheLoaded) return priceIndexCache;
  priceIndexCacheLoaded = true;
  try {
    const raw = await readFile(join(ROOT, 'src', 'data', 'priceIndexData.json'), 'utf8');
    priceIndexCache = JSON.parse(raw);
  } catch {
    priceIndexCache = null;
  }
  return priceIndexCache;
}

/**
 * The catalogue digest — every model with its price, context window and lifecycle.
 *
 * Built by `scripts/build-assistant-index.mjs` for the assistant, and the only server-side copy of
 * the catalogue: the source of truth is TypeScript under `src/data`, which the server cannot
 * import. Reusing it here means the export cannot drift from what the assistant is told.
 */
let catalogueCache = null;
let catalogueCacheLoaded = false;

async function loadCatalogueDigest() {
  if (catalogueCacheLoaded) return catalogueCache;
  catalogueCacheLoaded = true;
  try {
    const raw = await readFile(join(ROOT, 'server', 'data', 'assistant-catalogue.json'), 'utf8');
    catalogueCache = JSON.parse(raw);
  } catch {
    catalogueCache = null;
  }
  return catalogueCache;
}

/** Per-key sliding-window rate limiter. */
function createRateLimiter({ limit, windowMs, now = () => Date.now() }) {
  const hits = new Map();
  return {
    check(key) {
      const at = now();
      const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(at);
      hits.set(key, recent);
      return true;
    },
    reset() {
      hits.clear();
    }
  };
}

/** Escape a value for CSV: wrap in quotes if it contains a comma, quote, or newline. */
function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Build a CSV file from an array of objects, using the first row's keys as the header. */
function toCsv(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => csvCell(row[h])).join(','));
  }
  return lines.join('\n');
}

/**
 * @param {import('./cloud/store.mjs').AuthStore} store
 * @param {{
 *   log?: (...args: any[]) => void,
 *   snapshots?: import('./cloud/statusSnapshots.mjs').ReturnType<typeof import('./cloud/statusSnapshots.mjs').createSnapshotStore>,
 *   catalogue?: object,
 *   priceIndex?: object | null
 * }} options
 */
export function createDataApiRoutes({
  store,
  snapshots: snapshotsArg,
  catalogue: catalogueArg,
  priceIndex: priceIndexArg
} = {}) {
  const priceIndexLimiter = createRateLimiter({ limit: 60, windowMs: 60 * 1000 });   // 60/min
  const statusLimiter = createRateLimiter({ limit: 60, windowMs: 60 * 1000 });       // 60/min
  const exportLimiter = createRateLimiter({ limit: 10, windowMs: 60 * 1000 });       // 10/min

  /** The catalogue, injected by a test or read from the built digest. */
  const catalogue = () => (catalogueArg ? Promise.resolve(catalogueArg) : loadCatalogueDigest());

  /**
   * The price index, injected by a test or read from the JSON the build script writes.
   *
   * Injection matters here more than the catalogue's does: `src/data/priceIndexData.json` is a
   * file the repository tracks and the site publishes from, so a test that needed its own data
   * used to WRITE ITS OWN over the top of it — a suite run quietly replacing the published index
   * with a reduced one (`undefined` for the keys the caller did not build). Handing the object in
   * instead keeps the test hermetic and the repository file untouched. `null` is injectable too,
   * so the "not generated yet" path is reachable without unlinking the real file.
   */
  const priceIndex = () =>
    priceIndexArg !== undefined ? Promise.resolve(priceIndexArg) : loadPriceIndex();

  /** One row per model, with the columns a spreadsheet can actually use. */
  const catalogueRows = (digest) =>
    (digest.entries ?? []).map((entry) => ({
      id: entry.id,
      name: entry.name,
      provider: entry.provider,
      serving_provider: entry.servingProvider ?? entry.provider,
      category: entry.category ?? '',
      context_window: entry.contextWindow ?? '',
      input_per_million: entry.inputPerMillion ?? '',
      output_per_million: entry.outputPerMillion ?? '',
      price_source: entry.priceSource ?? '',
      lifecycle: entry.lifecycle ?? entry.status ?? '',
      free_tier: entry.freeTierType ?? '',
      released_at: entry.releaseDate ?? '',
      official_doc_url: entry.officialDocUrl ?? ''
    }));

  return async function handleDataApiRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    if (!path.startsWith('/auth-api/data/')) return false;

    const method = req.method;

    // ── API key authentication ────────────────────────────────────────────
    const authHeader = req.headers.authorization;
    const match = typeof authHeader === 'string' ? /^Bearer\s+(.+)$/i.exec(authHeader.trim()) : null;
    const key = match ? match[1].trim() : '';
    const keyHash = key === '' ? null : createHash('sha256').update(key).digest('hex');

    const apiResolved = keyHash ? store.resolveApiKey(keyHash) : null;
    if (!apiResolved) {
      await sendJson(res, 401, {
        ok: false,
        code: 'unauthenticated',
        message: 'A valid API key is required. Create one at /auth-api/api-keys.'
      });
      return true;
    }

    const userId = apiResolved.userId;

    // ── Entitlements ─────────────────────────────────────────────────────
    if (!store.canAccessDataApi(userId)) {
      await sendJson(res, 403, {
        ok: false,
        code: 'entitlement_required',
        message: 'The data API is a Pro feature. Upgrade your subscription to use it.'
      });
      return true;
    }

    // ── GET /auth-api/data/price-history ─────────────────────────────────
    if (method === 'GET' && path === '/auth-api/data/price-history') {
      if (!priceIndexLimiter.check(`price-history:${keyHash}`)) {
        await sendJson(res, 429, { ok: false, code: 'rate_limited', message: 'Too many requests. Slow down.' });
        return true;
      }

      const days = url.searchParams.get('days');
      const maxDays = days ? Number.parseInt(days, 10) : null;
      if (maxDays !== null && (Number.isNaN(maxDays) || maxDays < 1 || maxDays > 365)) {
        await sendJson(res, 400, { ok: false, code: 'bad_days', message: 'days must be between 1 and 365.' });
        return true;
      }

      const priceIndexData = await priceIndex();
      if (!priceIndexData) {
        await sendJson(res, 503, { ok: false, code: 'data_unavailable', message: 'The price index has not been generated yet.' });
        return true;
      }

      const historyDays = store.getHistoryDays(userId);
      const daysArray = priceIndexData.days ?? [];
      const filtered = maxDays !== null
        ? daysArray.slice(-maxDays)
        : daysArray.slice(-historyDays);

      await sendJson(res, 200, {
        ok: true,
        service: SERVICE_NAME,
        version: SERVICE_VERSION,
        generatedAt: priceIndexData.generatedAt,
        firstRunAt: priceIndexData.firstRunAt,
        medianInput: priceIndexData.medianInput,
        medianOutput: priceIndexData.medianOutput,
        priced: priceIndexData.priced,
        free: priceIndexData.free,
        unpriced: priceIndexData.unpriced,
        changes: priceIndexData.changes,
        up: priceIndexData.up,
        down: priceIndexData.down,
        spanDays: priceIndexData.spanDays,
        history: filtered
      });
      return true;
    }

    // ── GET /auth-api/data/status-history ────────────────────────────────
    if (method === 'GET' && path === '/auth-api/data/status-history') {
      if (!statusLimiter.check(`status-history:${keyHash}`)) {
        await sendJson(res, 429, { ok: false, code: 'rate_limited', message: 'Too many requests. Slow down.' });
        return true;
      }

      const daysParam = url.searchParams.get('days');
      const providerParam = url.searchParams.get('provider_id');

      const historyDays = store.getHistoryDays(userId);
      const requestedDays = daysParam ? Number.parseInt(daysParam, 10) : historyDays;
      if (Number.isNaN(requestedDays) || requestedDays < 1 || requestedDays > historyDays) {
        await sendJson(res, 400, {
          ok: false,
          code: 'bad_days',
          message: `days must be between 1 and ${historyDays} for your plan.`
        });
        return true;
      }

      let snapshots;
      try {
        if (snapshotsArg) {
          snapshots = snapshotsArg;
        } else {
          const { createSnapshotStore } = await import('./cloud/statusSnapshots.mjs');
          const { DatabaseSync } = await import('node:sqlite');
          const dbPath = join(ROOT, 'server', 'data', 'modelpulse.db');
          const db = new DatabaseSync(dbPath);
          snapshots = createSnapshotStore(db);
        }
      } catch {
        await sendJson(res, 503, { ok: false, code: 'store_unavailable', message: 'The status store could not be opened.' });
        return true;
      }

      const history = snapshots.history({ days: requestedDays });
      const result = {};
      for (const [providerId, days] of history) {
        if (providerParam && providerId !== providerParam) continue;
        result[providerId] = days.map((d) => ({
          day: d.day,
          status: d.status,
          worstStatus: d.worstStatus ?? d.status,
          latencyMs: d.latencyMs,
          // The repeat request over a connection that was already open: the request time an
          // application in steady state sees, beside the first request's handshake-inclusive
          // figure. Null for the days recorded before the collector took it.
          warmLatencyMs: d.warmLatencyMs ?? null,
          httpCode: d.httpCode,
          detail: d.detail,
          worstDetail: d.worstDetail ?? d.detail,
          worstLatencyMs: d.worstLatencyMs ?? d.latencyMs,
          worstWarmLatencyMs: d.worstWarmLatencyMs ?? d.warmLatencyMs ?? null
        }));
      }

      await sendJson(res, 200, {
        ok: true,
        service: SERVICE_NAME,
        version: SERVICE_VERSION,
        historyDays,
        providers: result
      });
      return true;
    }

    // ── GET /auth-api/data/export ────────────────────────────────────────
    if (method === 'GET' && path === '/auth-api/data/export') {
      if (!store.canExportData(userId)) {
        await sendJson(res, 403, {
          ok: false,
          code: 'entitlement_required',
          message: 'Data export is a Pro feature. Upgrade your subscription to export data.'
        });
        return true;
      }

      if (!exportLimiter.check(`export:${keyHash}`)) {
        await sendJson(res, 429, { ok: false, code: 'rate_limited', message: 'Too many export requests. Slow down.' });
        return true;
      }

      const type = url.searchParams.get('type');   // 'price-history' | 'status-history' | 'catalogue'
      const format = url.searchParams.get('format'); // 'csv' | 'json'

      if (!type || !['price-history', 'status-history', 'catalogue'].includes(type)) {
        await sendJson(res, 400, {
          ok: false,
          code: 'bad_type',
          message: 'type must be price-history, status-history or catalogue.'
        });
        return true;
      }
      if (!format || !['csv', 'json'].includes(format)) {
        await sendJson(res, 400, { ok: false, code: 'bad_format', message: 'format must be csv or json.' });
        return true;
      }

      const filename = `modelpulse-${type}-${new Date().toISOString().slice(0, 10)}.${format}`;
      let body;
      let contentType;

      if (type === 'catalogue') {
        // The whole catalogue: every model, its price per million, context window and lifecycle.
        // This is the export a spreadsheet or a procurement review actually wants, and it is the
        // one dataset the site holds that no other page hands over in bulk.
        const digest = await catalogue();
        if (!digest) {
          await sendJson(res, 503, {
            ok: false,
            code: 'data_unavailable',
            message: 'The catalogue digest has not been built. Run `npm run build:assistant-index`.'
          });
          return true;
        }

        const rows = catalogueRows(digest);
        if (format === 'csv') {
          body = toCsv(rows);
          contentType = 'text/csv; charset=utf-8';
        } else {
          body = JSON.stringify(
            { generatedAt: digest.generatedAt ?? null, count: rows.length, models: rows },
            null,
            2
          );
          contentType = 'application/json; charset=utf-8';
        }
      } else if (type === 'price-history') {
        const priceIndexData = await priceIndex();
        if (!priceIndexData) {
          await sendJson(res, 503, { ok: false, code: 'data_unavailable', message: 'The price index has not been generated yet.' });
          return true;
        }
        const historyDays = store.getHistoryDays(userId);
        const rows = (priceIndexData.days ?? []).slice(-historyDays).map((d) => ({
          day: d.day,
          up: d.up,
          down: d.down
        }));

        if (format === 'csv') {
          body = toCsv(rows);
          contentType = 'text/csv; charset=utf-8';
        } else {
          body = JSON.stringify({ generatedAt: priceIndexData.generatedAt, history: rows }, null, 2);
          contentType = 'application/json; charset=utf-8';
        }
      } else {
        // status-history
        let snapshots;
        try {
          if (snapshotsArg) {
            snapshots = snapshotsArg;
          } else {
            const { createSnapshotStore } = await import('./cloud/statusSnapshots.mjs');
            const { DatabaseSync } = await import('node:sqlite');
            const dbPath = join(ROOT, 'server', 'data', 'modelpulse.db');
            const db = new DatabaseSync(dbPath);
            snapshots = createSnapshotStore(db);
          }
        } catch {
          await sendJson(res, 503, { ok: false, code: 'store_unavailable', message: 'The status store could not be opened.' });
          return true;
        }

        const historyDays = store.getHistoryDays(userId);
        const history = snapshots.history({ days: historyDays });

        const rows = [];
        for (const [providerId, days] of history) {
          for (const d of days) {
            rows.push({
              provider_id: providerId,
              day: d.day,
              status: d.status,
              worst_status: d.worstStatus ?? d.status,
              latency_ms: d.latencyMs ?? '',
              // The repeat request over a connection that was already open. Blank for the days
              // recorded before the collector took it.
              warm_latency_ms: d.warmLatencyMs ?? '',
              http_code: d.httpCode ?? '',
              detail: d.detail ?? ''
            });
          }
        }

        if (format === 'csv') {
          body = toCsv(rows);
          contentType = 'text/csv; charset=utf-8';
        } else {
          body = JSON.stringify({ generatedAt: new Date().toISOString(), historyDays, providers: rows }, null, 2);
          contentType = 'application/json; charset=utf-8';
        }
      }

      res.writeHead(200, {
        'content-type': contentType,
        'content-disposition': `attachment; filename="${filename}"`,
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff'
      });
      res.end(body);
      return true;
    }

    await sendJson(res, 404, { ok: false, code: 'unknown_endpoint', message: `Unknown data API endpoint: ${path}` });
    return true;
  };
}
