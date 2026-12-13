import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { afterAll, beforeEach, describe, it } from 'vitest';

import { AuthStore } from './store.mjs';
import { createStackStore } from './stacks.mjs';
import { createStackRoutes } from './stackRoutes.mjs';

const CATALOGUE = {
  generatedAt: '2026-12-01T00:00:00.000Z',
  entries: [
    {
      id: 'claude-3-5-sonnet',
      name: 'Claude 3.5 Sonnet',
      shortName: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      providerId: 'anthropic',
      category: 'coding',
      lifecycle: 'retired',
      retiredAt: '2025-10-28',
      successorId: 'claude-sonnet-4-5',
      successorLabel: 'Claude Sonnet 4.5',
      inputPerMillion: 3,
      outputPerMillion: 15
    },
    {
      id: 'claude-sonnet-4-5',
      name: 'Claude Sonnet 4.5',
      shortName: 'Claude Sonnet 4.5',
      provider: 'Anthropic',
      providerId: 'anthropic',
      category: 'coding',
      lifecycle: 'active',
      inputPerMillion: 3,
      outputPerMillion: 15
    }
  ]
};

function response() {
  return {
    status: 0,
    headers: {},
    body: '',
    writeHead(status, headers = {}) {
      this.status = status;
      this.headers = headers;
    },
    end(body = '') {
      this.body = String(body);
    }
  };
}

function request(url, { method = 'GET', headers = {} } = {}) {
  return { method, url, headers: { host: 'stack.example.test', ...headers }, socket: { remoteAddress: '127.0.0.1' } };
}

describe('public stack routes', () => {
  let rootDir;
  let stacks;
  let user;
  let handler;

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'modelpulse-stack-routes-'));
    await mkdir(join(rootDir, 'server', 'data'), { recursive: true });
    await writeFile(join(rootDir, 'server', 'data', 'assistant-catalogue.json'), JSON.stringify(CATALOGUE));

    const db = new DatabaseSync(':memory:');
    const auth = new AuthStore(db, { pepper: 'test-pepper' });
    user = auth.createUser({ email: 'stack@example.com', password: 'correct horse battery' });
    stacks = createStackStore(db);
    handler = createStackRoutes({
      store: auth,
      stacks,
      channels: {},
      snapshots: {
        latest: () => new Map([['anthropic', { status: 'operational' }]])
      },
      rootDir,
      log: () => {}
    });
  });

  afterAll(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  it('renders a public page, JSON and badge, and never exposes a private stack', async () => {
    const stack = stacks.createStack(user.id, {
      name: 'Production',
      models: [{ id: 'claude-3-5-sonnet', inputTokens: 1_000_000 }],
      isPublic: true
    });

    const page = response();
    assert.equal(await handler(request(`/s/${stack.publicSlug}`), page), true);
    assert.equal(page.status, 200);
    assert.match(page.body, /Production/);
    assert.match(page.body, /Retired/);
    assert.match(page.body, /Claude Sonnet 4.5/);

    const json = response();
    await handler(request(`/s/${stack.publicSlug}.json`), json);
    assert.equal(json.status, 200);
    const payload = JSON.parse(json.body);
    assert.equal(payload.report.summary.retired, 1);
    assert.equal(payload.report.models[0].monthlyCost, 3);
    assert.equal(payload.report.stack.id, null);
    assert.equal(payload.report.models[0].inputTokens, undefined);
    assert.equal(payload.report.models[0].alternatives[0].id, 'claude-sonnet-4-5');
    assert.equal(payload.report.models[0].alternatives[0].reason, 'publisher-named replacement');

    const badge = response();
    await handler(request(`/s/${stack.publicSlug}/badge.svg`), badge);
    assert.equal(badge.status, 200);
    assert.match(badge.body, /<svg/);
    assert.match(badge.body, /retired/);

    stacks.createStack(user.id, {
      name: 'Private Stack',
      models: [{ id: 'claude-sonnet-4-5' }],
      isPublic: false,
      limits: { stacks: 5, models: 5 }
    });
    const directory = response();
    await handler(request('/stacks'), directory);
    assert.equal(directory.status, 200);
    assert.match(directory.body, /Production/);
    assert.doesNotMatch(directory.body, /Private Stack/);

    stacks.updateStack(user.id, stack.id, { isPublic: false });
    const hidden = response();
    await handler(request(`/s/${stack.publicSlug}`), hidden);
    assert.equal(hidden.status, 404);
  });

  it('requires a session for the private API', async () => {
    const responseObject = response();
    const handled = await handler(request('/auth-api/stacks'), responseObject);
    assert.equal(handled, true);
    assert.equal(responseObject.status, 401);
    assert.equal(JSON.parse(responseObject.body).code, 'unauthenticated');
  });

  it('accepts a data API key for saved-stack automation', async () => {
    const auth = new AuthStore(new DatabaseSync(':memory:'), { pepper: 'test-pepper' });
    const automationUser = auth.createUser({
      email: 'automation@example.com',
      password: 'correct horse battery'
    });
    const { key } = auth.createApiKey({ userId: automationUser.id, name: 'CI' });
    const isolated = createStackRoutes({
      store: auth,
      stacks: createStackStore(auth.db),
      channels: {},
      snapshots: { latest: () => new Map() },
      rootDir,
      log: () => {}
    });
    const responseObject = response();
    await isolated(
      request('/auth-api/stacks', { headers: { authorization: `Bearer ${key}` } }),
      responseObject
    );
    assert.equal(responseObject.status, 200);
    assert.equal(JSON.parse(responseObject.body).ok, true);
  });
});