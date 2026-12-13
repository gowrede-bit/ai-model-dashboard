/**
 * The stack API, public stack pages and alert-channel API.
 *
 * Mounted before the account router because `/auth-api/*` returns 404 for anything it does not
 * know. These routes own their prefixes:
 *
 *   /auth-api/stacks                 list / create
 *   /auth-api/stacks/:id             update / delete
 *   /auth-api/stacks/:id/publish     make public / private
 *   /auth-api/stacks/:id/report      the live report for one saved stack
 *   /auth-api/channels               list / create alert channels
 *   /auth-api/channels/:id           delete
 *   /auth-api/channels/:id/test      send one test message
 *   /auth-api/trial                  start the one Pro trial
 *   /s/:slug                         the public page
 *   /s/:slug.json                    the same report as JSON
 *   /s/:slug/badge.svg               a README badge
 *
 * Everything under `/auth-api/` needs a bearer session. The `/s/` routes are public by definition,
 * and a stack that is not published has no slug to find.
 */
import { createHash } from 'node:crypto';

import { buildStackReport, renderStackBadge, reportHeadline, STACK_LIMITS } from '../../shared/stack.mjs';
import { renderStackPage, renderStacksIndex } from '../stackPage.mjs';
import { loadCatalogueDigest } from '../catalogue.mjs';
import { deliverToChannel } from './channels.mjs';
import { StackError } from './stacks.mjs';

const MAX_BODY_BYTES = 128 * 1024;

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
    ...headers
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new StackError('body_too_large', 'Request body too large.', 413);
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (text.trim() === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new StackError('bad_json', 'Malformed request body.', 400);
  }
}

function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : '';
}

function siteOrigin(req) {
  const forwarded = req.headers['x-forwarded-proto'];
  const secure = typeof forwarded === 'string' && forwarded.trim().toLowerCase() === 'https';
  const host = typeof req.headers.host === 'string' && req.headers.host !== '' ? req.headers.host : 'localhost';
  return `${secure ? 'https' : 'http'}://${host}`;
}

function rateLimit({ limit, windowMs }) {
  const hits = new Map();
  return (key) => {
    const at = Date.now();
    const recent = (hits.get(key) ?? []).filter((time) => at - time < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(at);
    hits.set(key, recent);
    return true;
  };
}

/**
 * Pooled reports per catalogue + status reading.
 *
 * A public page is a GET that can be hit hard. Building the same report for every visitor would
 * walk 581 catalogue rows each time; the inputs only change when the snapshot or the probe does.
 */
function createReportCache({ rootDir, snapshots, ttlMs = 30_000 }) {
  const cache = new Map();
  return async function reportFor(stack) {
    const digest = await loadCatalogueDigest(rootDir);
    if (!digest) {
      throw new StackError(
        'catalogue_unavailable',
        'The catalogue digest has not been built. Run `npm run build:assistant-index`.',
        503
      );
    }
    const key = `${digest.generatedAt}:${stack.id}:${stack.updatedAt}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttlMs) return hit.value;

    const latest = snapshots?.latest?.() ?? new Map();
    const statusByProvider = {};
    for (const [providerId, row] of latest) statusByProvider[providerId] = row.status;
    const report = buildStackReport({
      stack,
      catalogue: digest.entries,
      statusByProvider,
      now: Date.now()
    });
    const value = { report, catalogueGeneratedAt: digest.generatedAt };
    cache.set(key, { at: Date.now(), value });
    if (cache.size > 200) {
      // A public site can accumulate one entry per edited stack forever. Drop the oldest half
      // rather than letting a Map grow without a bound.
      const keys = [...cache.keys()].slice(0, 100);
      for (const stale of keys) cache.delete(stale);
    }
    return value;
  };
}

export function createStackRoutes({ store, stacks, channels, snapshots, rootDir, noindex = false, log = console.error }) {
  const reportFor = createReportCache({ rootDir, snapshots });
  const testLimiter = rateLimit({ limit: 5, windowMs: 60_000 });

  function entitlements(userId) {
    const plan = store.getUserPlan(userId);
    const planId = plan.plan_id ?? plan.id;
    const paid = planId === 'pro' && plan.status === 'active';
    const trial = stacks.getTrial(userId);
    const pro = paid || Boolean(trial?.active);
    return {
      pro,
      planId: planId === 'pro' ? 'pro' : 'free',
      effectivePlanId: pro ? 'pro' : 'free',
      trial,
      limits: pro ? STACK_LIMITS.pro : STACK_LIMITS.free
    };
  }

  async function publicReport(slug) {
    const stack = stacks.getPublicStack(slug);
    if (!stack) return null;
    const built = await reportFor(stack);
    return {
      stack,
      report: publicView(built.report),
      catalogueGeneratedAt: built.catalogueGeneratedAt
    };
  }

  /**
   * A public report is the risk and the cost, not the account's usage volumes.
   *
   * `inputTokens`/`outputTokens` are how much traffic someone declared; publishing a stack is not
   * consent to publish that. The monthly total stays because it is the figure the page exists to
   * show, and the internal stack id is removed because a public URL is the only identifier a
   * reader needs.
   */
  function publicView(report) {
    const withoutUsage = (model) => {
      const copy = { ...model };
      delete copy.inputTokens;
      delete copy.outputTokens;
      return copy;
    };
    return {
      ...report,
      stack: {
        ...report.stack,
        id: null,
        models: report.stack.models.map((member) => ({ id: member.id }))
      },
      models: report.models.map(withoutUsage),
      orderedModels: report.orderedModels.map(withoutUsage)
    };
  }

  async function handlePublic(req, res, path) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { ok: false, code: 'method_not_allowed' });
      return true;
    }

    const origin = siteOrigin(req);
    if (path === '/stacks' || path === '/stacks/') {
      const published = stacks.listPublicStacks({ limit: 60 });
      const entries = [];
      for (const stack of published) {
        const built = await reportFor(stack);
        const view = publicView(built.report);
        entries.push({
          stack,
          summary: view.summary,
          headline: reportHeadline(view),
          risk: view.summary.worstRisk
        });
      }
      const html = renderStacksIndex({ entries, origin, noindex });
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=60, stale-while-revalidate=300',
        'content-length': Buffer.byteLength(html)
      });
      res.end(html);
      return true;
    }

    const badge = /^\/s\/([a-z0-9-]{3,80})\/badge\.svg$/.exec(path);
    if (badge) {
      const found = await publicReport(badge[1]);
      if (!found) {
        const svg = renderStackBadge(null, { label: 'AI stack' });
        res.writeHead(404, {
          'content-type': 'image/svg+xml; charset=utf-8',
          'cache-control': 'public, max-age=60'
        });
        res.end(svg);
        return true;
      }
      const svg = renderStackBadge(found.report, { label: found.stack.name });
      res.writeHead(200, {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=60, stale-while-revalidate=300',
        'content-length': Buffer.byteLength(svg)
      });
      res.end(svg);
      return true;
    }

    const json = /^\/s\/([a-z0-9-]{3,80})\.json$/.exec(path);
    if (json) {
      const found = await publicReport(json[1]);
      if (!found) {
        sendJson(res, 404, { ok: false, code: 'stack_not_found' });
        return true;
      }
      sendJson(
        res,
        200,
        {
          ok: true,
          stack: { name: found.stack.name, slug: found.stack.slug, updatedAt: found.stack.updatedAt },
          report: found.report,
          catalogueGeneratedAt: found.catalogueGeneratedAt,
          origin
        },
        { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' }
      );
      return true;
    }

    const page = /^\/s\/([a-z0-9-]{3,80})$/.exec(path);
    if (page) {
      const found = await publicReport(page[1]);
      if (!found) {
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(
          '<!doctype html><meta charset="utf-8"><title>Stack not found</title><p>This stack is private or does not exist. <a href="/app?tab=stack">Check your own stack</a>.</p>'
        );
        return true;
      }
      const html = renderStackPage({
        report: found.report,
        stack: found.stack,
        origin,
        catalogueGeneratedAt: found.catalogueGeneratedAt,
        noindex
      });
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=60, stale-while-revalidate=300',
        'content-length': Buffer.byteLength(html)
      });
      res.end(html);
      return true;
    }

    return false;
  }

  async function handleApi(req, res, url) {
    const path = url.pathname;
    if (!path.startsWith('/auth-api/stacks') && !path.startsWith('/auth-api/channels') && path !== '/auth-api/trial') {
      return false;
    }

    // `/auth-api/stacksomething` is not ours.
    if (
      (path.startsWith('/auth-api/stacks') && !/^\/auth-api\/stacks(?:\/|$)/.test(path)) ||
      (path.startsWith('/auth-api/channels') && !/^\/auth-api\/channels(?:\/|$)/.test(path))
    ) {
      return false;
    }

    const token = bearerToken(req);
    let resolved = token ? store.resolveSession(token) : null;
    // A Pro data API key is a bearer credential too. Accepting it here lets CI save a scanned
    // stack without a copied browser session, while keeping the same ownership checks.
    if (!resolved && token.startsWith('mp_')) {
      const apiResolved = store.resolveApiKey(createHash('sha256').update(token).digest('hex'));
      if (apiResolved?.user) resolved = { user: apiResolved.user };
    }
    if (!resolved) {
      sendJson(res, 401, { ok: false, code: 'unauthenticated', message: 'Sign in to continue.' });
      return true;
    }

    const userId = resolved.user.id;
    const entitlementsNow = entitlements(userId);

    try {
      // ── stacks ─────────────────────────────────────────────────────────────
      if (path === '/auth-api/stacks' && req.method === 'GET') {
        sendJson(res, 200, {
          ok: true,
          stacks: stacks.listStacks(userId),
          count: stacks.countStacks(userId),
          limits: entitlementsNow.limits,
          plan: entitlementsNow
        });
        return true;
      }

      if (path === '/auth-api/stacks' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const stack = stacks.createStack(userId, {
          name: body?.name,
          models: body?.models,
          isPublic: body?.isPublic === true,
          limits: entitlementsNow.limits
        });
        sendJson(res, 201, { ok: true, stack, limits: entitlementsNow.limits });
        return true;
      }

      const publish = /^\/auth-api\/stacks\/([^/]+)\/publish$/.exec(path);
      if (publish && req.method === 'POST') {
        const body = await readJsonBody(req);
        const stack = stacks.updateStack(userId, publish[1], {
          isPublic: body?.isPublic !== false,
          limits: entitlementsNow.limits
        });
        sendJson(res, 200, { ok: true, stack });
        return true;
      }

      const report = /^\/auth-api\/stacks\/([^/]+)\/report$/.exec(path);
      if (report && req.method === 'GET') {
        const stack = stacks.getStack(userId, report[1]);
        if (!stack) throw new StackError('stack_not_found', 'That stack does not exist.', 404);
        const built = await reportFor(stack);
        sendJson(res, 200, { ok: true, stack, ...built });
        return true;
      }

      const one = /^\/auth-api\/stacks\/([^/]+)$/.exec(path);
      if (one && req.method === 'PUT') {
        const body = await readJsonBody(req);
        const stack = stacks.updateStack(userId, one[1], {
          name: body?.name,
          models: body?.models,
          isPublic: typeof body?.isPublic === 'boolean' ? body.isPublic : undefined,
          limits: entitlementsNow.limits
        });
        sendJson(res, 200, { ok: true, stack });
        return true;
      }
      if (one && req.method === 'DELETE') {
        const removed = stacks.deleteStack(userId, one[1]);
        sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { ok: false, code: 'stack_not_found' });
        return true;
      }

      // ── alert channels ─────────────────────────────────────────────────────
      if (path === '/auth-api/channels' && req.method === 'GET') {
        sendJson(res, 200, {
          ok: true,
          channels: channels.listChannels(userId),
          pro: entitlementsNow.pro
        });
        return true;
      }

      if (path === '/auth-api/channels' && req.method === 'POST') {
        if (!entitlementsNow.pro) {
          sendJson(res, 403, {
            ok: false,
            code: 'pro_required',
            message: 'Slack and webhook alerts are part of Pro. Start the trial to try them.'
          });
          return true;
        }
        if (channels.countChannels(userId) >= 10) {
          throw new StackError('channel_limit', 'An account may have at most 10 alert channels.', 400);
        }
        const body = await readJsonBody(req);
        const channel = await channels.createChannel(userId, {
          kind: body?.kind,
          label: body?.label,
          url: body?.url
        });
        sendJson(res, 201, { ok: true, channel });
        return true;
      }

      const test = /^\/auth-api\/channels\/([^/]+)\/test$/.exec(path);
      if (test && req.method === 'POST') {
        if (!entitlementsNow.pro) {
          sendJson(res, 403, { ok: false, code: 'pro_required', message: 'Channel tests are part of Pro.' });
          return true;
        }
        if (!testLimiter(userId)) {
          sendJson(res, 429, { ok: false, code: 'rate_limited', message: 'Wait a minute before testing again.' });
          return true;
        }
        const row = channels.getChannel(userId, test[1]);
        if (!row) throw new StackError('channel_not_found', 'That channel does not exist.', 404);
        const url = channels.channelsForUser(userId).find((channel) => channel.id === row.id)?.url;
        const result = await deliverToChannel({
          kind: row.kind,
          url,
          message: {
            text: 'ModelPulse test alert — this channel is connected. Stack alerts arrive here when a model you track changes lifecycle or a provider stops answering.',
            stack: null,
            url: `${siteOrigin(req)}/app?tab=stack`,
            generatedAt: new Date().toISOString()
          }
        });
        channels.markDelivery(row.id, result);
        sendJson(res, 200, { ok: result.ok, status: result.status, error: result.error ?? null });
        return true;
      }

      const channel = /^\/auth-api\/channels\/([^/]+)$/.exec(path);
      if (channel && req.method === 'DELETE') {
        const removed = channels.deleteChannel(userId, channel[1]);
        sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { ok: false, code: 'channel_not_found' });
        return true;
      }

      // ── trial ──────────────────────────────────────────────────────────────
      if (path === '/auth-api/trial' && req.method === 'POST') {
        if (entitlementsNow.planId === 'pro' && entitlementsNow.pro && !entitlementsNow.trial) {
          sendJson(res, 409, { ok: false, code: 'already_pro', message: 'This account is already on Pro.' });
          return true;
        }
        const existing = stacks.getTrial(userId);
        const trial = existing ?? stacks.startTrial(userId, { days: 14 });
        sendJson(res, existing ? 200 : 201, {
          ok: true,
          trial,
          alreadyStarted: Boolean(existing),
          plan: entitlements(userId)
        });
        return true;
      }

      sendJson(res, 404, { ok: false, code: 'not_found' });
      return true;
    } catch (err) {
      if (err instanceof StackError) {
        sendJson(res, err.status, { ok: false, code: err.code, message: err.message });
        return true;
      }
      log(`[modelpulse] stack route failed: ${err?.stack ?? err?.message ?? err}`);
      sendJson(res, 500, { ok: false, code: 'internal_error', message: 'Something went wrong.' });
      return true;
    }
  }

  return async function handleStackRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/stacks' || url.pathname === '/stacks/' || url.pathname.startsWith('/s/')) {
      try {
        return await handlePublic(req, res, url.pathname);
      } catch (err) {
        log(`[modelpulse] public stack failed: ${err?.stack ?? err?.message ?? err}`);
        sendJson(res, 500, { ok: false, code: 'internal_error' });
        return true;
      }
    }
    return handleApi(req, res, url);
  };
}

