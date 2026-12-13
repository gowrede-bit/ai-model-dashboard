/**
 * Saved-run API and public run pages.
 *
 *   GET    /auth-api/runs                 list the caller's runs (no prompt)
 *   POST   /auth-api/runs                 save a run
 *   DELETE /auth-api/runs/:id             delete a run
 *   POST   /auth-api/runs/:id/publish     make public / private
 *   GET    /r/:slug                       the public page
 *   GET    /r/:slug.json                  the same run as JSON
 *
 * Public pages never include the prompt. The store enforces that; this router never asks it for a
 * prompt on the public path.
 */
import { createHash } from 'node:crypto';

import { renderRunPage } from '../runPage.mjs';
import { RunError } from './runs.mjs';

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
    if (size > MAX_BODY_BYTES) throw new RunError('body_too_large', 'Request body too large.', 413);
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (text.trim() === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new RunError('bad_json', 'Malformed request body.', 400);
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
  return `${secure ? 'https' : 'http'}://${req.headers.host ?? 'localhost'}`;
}

export function createRunRoutes({ store, runs, noindex = false }) {
  async function handlePublic(req, res, path) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { ok: false, code: 'method_not_allowed' });
      return true;
    }
    const json = /^\/r\/([a-z0-9-]{3,80})\.json$/.exec(path);
    const page = /^\/r\/([a-z0-9-]{3,80})$/.exec(path);
    if (!json && !page) return false;

    const slug = (json ?? page)[1];
    const run = runs.getPublicRun(slug);
    if (!run) {
      if (json) {
        sendJson(res, 404, { ok: false, code: 'run_not_found' });
      } else {
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end('<!doctype html><meta charset="utf-8"><title>Run not found</title><p>This run is private or does not exist. <a href="/app?tab=playground">Run your own</a>.</p>');
      }
      return true;
    }
    if (json) {
      sendJson(res, 200, { ok: true, run }, { 'cache-control': 'public, max-age=60' });
      return true;
    }
    const html = renderRunPage({ run, origin: siteOrigin(req), noindex });
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=60',
      'content-length': Buffer.byteLength(html)
    });
    res.end(req.method === 'HEAD' ? undefined : html);
    return true;
  }

  async function handleApi(req, res, path) {
    const token = bearerToken(req);
    let resolved = token ? store.resolveSession(token) : null;
    if (!resolved && token.startsWith('mp_')) {
      const apiResolved = store.resolveApiKey(createHash('sha256').update(token).digest('hex'));
      if (apiResolved?.user) resolved = { user: apiResolved.user };
    }
    if (!resolved) {
      sendJson(res, 401, { ok: false, code: 'unauthenticated', message: 'Sign in to save runs.' });
      return true;
    }
    const userId = resolved.user.id;

    try {
      if (path === '/auth-api/runs' && req.method === 'GET') {
        sendJson(res, 200, { ok: true, runs: runs.listRuns(userId) });
        return true;
      }
      if (path === '/auth-api/runs' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const run = runs.createRun(userId, {
          title: body?.title,
          prompt: body?.prompt,
          models: body?.models,
          results: body?.results,
          isPublic: body?.isPublic === true
        });
        sendJson(res, 201, { ok: true, run });
        return true;
      }
      const publish = /^\/auth-api\/runs\/([^/]+)\/publish$/.exec(path);
      if (publish && req.method === 'POST') {
        const body = await readJsonBody(req);
        const run = runs.setPublic(userId, publish[1], body?.isPublic !== false);
        sendJson(res, 200, { ok: true, run });
        return true;
      }
      const one = /^\/auth-api\/runs\/([^/]+)$/.exec(path);
      if (one && req.method === 'DELETE') {
        const removed = runs.deleteRun(userId, one[1]);
        sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { ok: false, code: 'run_not_found' });
        return true;
      }
      if (one && req.method === 'GET') {
        const run = runs.getRun(userId, one[1]);
        sendJson(res, run ? 200 : 404, run ? { ok: true, run } : { ok: false, code: 'run_not_found' });
        return true;
      }
      sendJson(res, 404, { ok: false, code: 'not_found' });
      return true;
    } catch (err) {
      if (err instanceof RunError) {
        sendJson(res, err.status, { ok: false, code: err.code, message: err.message });
        return true;
      }
      sendJson(res, 500, { ok: false, code: 'internal_error', message: 'Something went wrong.' });
      return true;
    }
  }

  return async function handleRunRequest(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/r/' || url.pathname.startsWith('/r/')) {
      return handlePublic(req, res, url.pathname.replace(/\/+$/, ''));
    }
    if (url.pathname === '/auth-api/runs' || url.pathname.startsWith('/auth-api/runs/')) {
      return handleApi(req, res, url.pathname);
    }
    return false;
  };
}