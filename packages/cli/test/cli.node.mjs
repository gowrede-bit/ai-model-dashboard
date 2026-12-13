import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import { catalogueIndex, loadSnapshot, resolveModel } from '../lib/catalogue.mjs';
import { handleMessage, TOOLS } from '../lib/mcp.mjs';
import { renderScanMarkdown, reportFromScan, shouldFail } from '../lib/output.mjs';
import { scanRepository } from '../lib/scan.mjs';

const run = promisify(execFile);
const BIN = fileURLToPath(new URL('../bin/modelpulse.mjs', import.meta.url));

describe('catalogue lookups', () => {
  it('resolves a catalogue id and an upstream id to the same entry', () => {
    const snapshot = loadSnapshot();
    assert.ok(snapshot.entries.length > 100, 'the bundled snapshot should hold the catalogue');

    const byId = resolveModel('claude-3-5-sonnet');
    assert.ok(byId);
    const byUpstream = resolveModel(byId.upstreamModelId ?? byId.id);
    assert.equal(byUpstream.id, byId.id);
    assert.equal(resolveModel('definitely-not-a-real-model-xyz'), null);
  });

  it('searches without inventing a result', () => {
    const index = catalogueIndex();
    assert.deepEqual(index.search('zzzz-nothing-here'), []);
    assert.ok(index.search('claude').length > 0);
  });

  it('carries the licence with the snapshot it ships', () => {
    // The snapshot is published under CC BY 4.0, so a copy of it carries the credit.
    const snapshot = loadSnapshot();
    assert.equal(snapshot.license, 'CC BY 4.0');
    assert.match(snapshot.licenseUrl, /creativecommons\.org\/licenses\/by\/4\.0/);
  });
});

describe('repository scan', () => {
  let directory;
  before(async () => {
    directory = await mkdtemp(join(tmpdir(), 'modelpulse-cli-'));
    await writeFile(
      join(directory, '.env'),
      ['OPENAI_API_KEY=sk-test-not-real', 'OPENAI_MODEL=gpt-4o', 'ANTHROPIC_MODEL=claude-3-5-sonnet-latest'].join(
        '\n'
      )
    );
    await writeFile(join(directory, 'app.yaml'), 'model: gemini-2.5-pro\n');
    await writeFile(join(directory, 'notes.md'), 'We do not name any model here.\n');
  });
  after(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('finds models named in configuration and ignores prose', async () => {
    const scan = await scanRepository(directory);
    assert.ok(scan.models.includes('gpt-4o'), `expected gpt-4o in ${scan.models.join(', ')}`);
    assert.ok(scan.models.includes('claude-3-5-sonnet'));
    assert.ok(!scan.models.includes('nothing'));
    assert.equal(scan.locations['gpt-4o'][0].file, '.env');
  });

  it('reports a retired model as retired even with a known-good replacement', async () => {
    const scan = await scanRepository(directory);
    const report = reportFromScan(scan, { catalogue: loadSnapshot().entries });
    const retired = report.models.find((model) => model.id === 'claude-3-5-sonnet');
    assert.equal(retired.risk, 'retired');
    assert.ok(retired.deprecation?.replacement);
    assert.match(renderScanMarkdown(report, scan), /Claude 3.5 Sonnet/);
  });

  it('reads an explicit stack declaration as an instruction', async () => {
    const explicit = await mkdtemp(join(tmpdir(), 'modelpulse-cli-stack-'));
    await writeFile(
      join(explicit, 'modelpulse.stack.json'),
      JSON.stringify({ name: 'Production', models: [{ id: 'gpt-4o', inputTokens: 1_000_000 }] })
    );
    const scan = await scanRepository(explicit);
    assert.deepEqual(scan.models, ['gpt-4o']);
    assert.equal(scan.name, 'Production');
    assert.equal(scan.declaredBy, 'modelpulse.stack.json');
    await rm(explicit, { recursive: true, force: true });
  });
});

describe('--fail-on thresholds', () => {
  const report = {
    orderedModels: [
      { risk: 'healthy' },
      { risk: 'retired' },
      { risk: 'unknown' }
    ]
  };

  it('fails only at or above the named level', () => {
    assert.equal(shouldFail(report, 'none'), false);
    assert.equal(shouldFail(report, 'down'), false);
    assert.equal(shouldFail(report, 'retired'), true);
    assert.equal(shouldFail(report, 'deprecated'), true);
    assert.equal(shouldFail(report, 'any'), true);
  });
});

describe('MCP dispatch', () => {
  it('advertises tools and answers initialize', async () => {
    const initialized = await handleMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.equal(initialized.result.serverInfo.name, 'modelpulse');
    const list = await handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    assert.deepEqual(
      list.result.tools.map((tool) => tool.name),
      TOOLS.map((tool) => tool.name)
    );
  });

  it('compares models and reports lifecycle status through MCP', async () => {
    const compare = await handleMessage({
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: { name: 'compare_models', arguments: { models: ['gpt-4o', 'claude-sonnet-4-5'] } }
    });
    const rows = JSON.parse(compare.result.content[0].text);
    assert.deepEqual(rows.map((row) => row.id), ['gpt-4o', 'claude-sonnet-4-5']);

    const status = await handleMessage({
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: { name: 'get_status', arguments: { model: 'claude-3-5-sonnet' } }
    });
    const payload = JSON.parse(status.result.content[0].text);
    assert.equal(payload.model.lifecycle, 'retired');
    assert.equal(payload.live.checked, false);
  });

  it('returns a catalogue row for get_model and an error for an unknown tool', async () => {
    const found = await handleMessage({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'get_model', arguments: { model: 'gpt-4o' } }
    });
    assert.match(found.result.content[0].text, /gpt-4o/);
    const missing = await handleMessage({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'nope', arguments: {} }
    });
    assert.equal(missing.error.code, -32603);
  });
});

describe('push', () => {
  it('posts the scanned stack with the session token and prints the public page', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'modelpulse-push-'));
    await writeFile(join(directory, '.env'), 'OPENAI_MODEL=gpt-4o\n');
    const received = {};
    const server = createServer((req, res) => {
      received.method = req.method;
      received.url = req.url;
      received.authorization = req.headers.authorization;
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        received.body = JSON.parse(body);
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            ok: true,
            stack: {
              id: 'stk_test',
              name: received.body.name,
              isPublic: received.body.isPublic,
              publicSlug: 'cli-stack-abc123',
              models: received.body.models
            }
          })
        );
      });
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    try {
      const result = await run(
        process.execPath,
        [
          BIN,
          'push',
          directory,
          '--site',
          `http://127.0.0.1:${port}`,
          '--token',
          'test-session-token',
          '--name',
          'CLI stack',
          '--public'
        ],
        { maxBuffer: 8 * 1024 * 1024 }
      );
      assert.equal(received.method, 'POST');
      assert.equal(received.url, '/auth-api/stacks');
      assert.equal(received.authorization, 'Bearer test-session-token');
      assert.equal(received.body.name, 'CLI stack');
      assert.deepEqual(received.body.models, ['gpt-4o']);
      assert.equal(received.body.isPublic, true);
      assert.match(result.stdout, /http:\/\/127\.0\.0\.1:\d+\/s\/cli-stack-abc123/);
      assert.match(result.stdout, /badge\.svg/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe('finder, cost and audit commands', () => {
  it('finds a shortlist, estimates cost, and prints a migration plan', async () => {
    const found = await run(process.execPath, [BIN, 'find', '--task', 'coding', '--budget', '2', '--limit', '3']);
    assert.match(found.stdout, /Shortlist/);
    assert.match(found.stdout, /per 1M/);

    const cost = await run(process.execPath, [
      BIN,
      'cost',
      'gpt-4o',
      '--requests',
      '1000',
      '--input',
      '1000',
      '--output',
      '500',
      '--days',
      '30'
    ]);
    assert.match(cost.stdout, /total/);
    assert.match(cost.stdout, /standard input rate/);

    const directory = await mkdtemp(join(tmpdir(), 'modelpulse-audit-'));
    await writeFile(join(directory, '.env'), 'ANTHROPIC_MODEL=claude-3-5-sonnet-latest\n');
    try {
      const audit = await run(process.execPath, [BIN, 'audit', directory], { maxBuffer: 8 * 1024 * 1024 });
      assert.match(audit.stdout, /MIGRATION PLAN/);
      assert.match(audit.stdout, /claude-3-5-sonnet/);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe('the binary', () => {
  it('prints a model row and a JSON report', async () => {
    const models = await run(process.execPath, [BIN, 'models', 'claude', '--limit', '3']);
    assert.match(models.stdout, /claude/i);

    const check = await run(process.execPath, [BIN, 'check', process.cwd(), '--json'], {
      maxBuffer: 8 * 1024 * 1024
    });
    const parsed = JSON.parse(check.stdout);
    assert.ok(parsed.report.summary.models >= 0);
    assert.equal(typeof parsed.catalogueGeneratedAt, 'string');
  });
});

/**
 * Every place the CLI names a model carries the page it is read on.
 *
 * The link is the distribution: a warning pasted into a pull-request comment is how a reader
 * who has never heard of this site meets it, and the link is what turns that warning into a
 * visit rather than a dead end.
 */
describe('links back to the site', () => {
  it('puts the model page in the scan report, the info command and the fallback list', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'modelpulse-cli-links-'));
    await writeFile(join(directory, '.env'), 'ANTHROPIC_MODEL=claude-3-5-sonnet-latest\n');
    try {
      const text = await run(process.execPath, [BIN, 'check', directory], { maxBuffer: 8 * 1024 * 1024 });
      assert.match(text.stdout, /https:\/\/aimodeldashboard\.com\/models\/claude-3-5-sonnet/);

      const markdown = await run(process.execPath, [BIN, 'check', directory, '--markdown'], {
        maxBuffer: 8 * 1024 * 1024
      });
      assert.match(markdown.stdout, /\(https:\/\/aimodeldashboard\.com\/models\/claude-3-5-sonnet\)/);

      const info = await run(process.execPath, [BIN, 'info', 'claude-3-5-sonnet']);
      assert.match(info.stdout, /https:\/\/aimodeldashboard\.com\/models\/claude-3-5-sonnet/);

      const fallback = await run(process.execPath, [BIN, 'fallback', 'claude-3-5-sonnet']);
      assert.match(fallback.stdout, /https:\/\/aimodeldashboard\.com\/models\/claude-3-5-sonnet/);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
