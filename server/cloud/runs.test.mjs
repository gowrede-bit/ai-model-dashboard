import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'vitest';

import { AuthStore } from './store.mjs';
import { createRunStore, RunError } from './runs.mjs';
import { createRunRoutes } from './runRoutes.mjs';

function response() {
  return {
    status: 0,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    writeHead(status, headers = {}) {
      this.status = status;
      this.headers = { ...this.headers, ...headers };
    },
    end(body = '') {
      this.body = String(body ?? '');
    }
  };
}

function request(url, { method = 'GET', headers = {}, body } = {}) {
  const req = {
    method,
    url,
    headers: { host: 'runs.example.test', ...headers },
    socket: { remoteAddress: '127.0.0.1' }
  };
  if (body !== undefined) {
    req[Symbol.asyncIterator] = async function* () {
      yield Buffer.from(JSON.stringify(body));
    };
  }
  return req;
}

const RESULTS = [
  { id: 'alpha-one', status: 'completed', ttftMs: 120, totalTimeMs: 900, tokensPerSec: 42, tokenCount: 30, cost: 0.001 },
  { id: 'beta-one', status: 'failed', errorMessage: 'HTTP 500' }
];

describe('saved playground runs', () => {
  let db;
  let auth;
  let runs;
  let handler;
  let user;

  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    auth = new AuthStore(db, { pepper: 'test-pepper' });
    user = auth.createUser({ email: `runs-${Math.random().toString(36).slice(2)}@example.com`, password: 'correct horse battery' });
    runs = createRunStore(db);
    handler = createRunRoutes({ store: auth, runs });
  });

  it('stores a run and never exposes the prompt on the public page', () => {
    const run = runs.createRun(user.id, {
      title: 'Coding comparison',
      prompt: 'secret prompt text',
      models: ['alpha-one', 'beta-one'],
      results: RESULTS,
      isPublic: true
    });
    assert.equal(run.isPublic, true);
    assert.match(run.publicSlug, /^coding-comparison-[a-f0-9]{6}$/);

    const publicRun = runs.getPublicRun(run.publicSlug);
    assert.equal(publicRun.prompt, undefined);
    assert.equal(publicRun.promptWithheld, true);
    assert.equal(publicRun.results.length, 2);

    const page = response();
    return handler(request(`/r/${run.publicSlug}`), page).then(() => {
      assert.equal(page.status, 200);
      assert.doesNotMatch(page.body, /secret prompt text/);
      assert.match(page.body, /Coding comparison/);
    });
  });

  it('saves through the API and accepts a data API key', async () => {
    const token = auth.createSession(user.id).token;
    const created = response();
    await handler(
      request('/auth-api/runs', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` },
        body: { title: 'API run', prompt: 'p', models: ['alpha-one'], results: [RESULTS[0]] }
      }),
      created
    );
    assert.equal(created.status, 201);
    assert.equal(JSON.parse(created.body).run.isPublic, false);

    const { key } = auth.createApiKey({ userId: user.id, name: 'CI' });
    const listed = response();
    await handler(request('/auth-api/runs', { headers: { authorization: `Bearer ${key}` } }), listed);
    assert.equal(listed.status, 200);
    assert.equal(JSON.parse(listed.body).runs.length, 1);
  });

  it('refuses a run with no completed or failed result', () => {
    assert.throws(
      () => runs.createRun(user.id, { title: 'x', prompt: 'p', models: ['a'], results: [{ id: 'a', status: 'running' }] }),
      (err) => err instanceof RunError && err.code === 'results_required'
    );
  });
});