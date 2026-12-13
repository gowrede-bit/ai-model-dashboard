#!/usr/bin/env node
/**
 * `modelpulse` — the free half of ModelPulse.
 *
 *   modelpulse check [path]      scan a repository and report the risk in its model stack
 *   modelpulse models [query]    search the bundled catalogue
 *   modelpulse info <model>      everything the catalogue knows about one model
 *   modelpulse fallback <model>  published alternatives, with the reason for each
 *   modelpulse badge [path]      an SVG badge for a README
 *   modelpulse mcp               an MCP stdio server for agents
 *   modelpulse link <slug>       the public URL for a shared stack
 *
 * The CLI is stateless and free. It reads the snapshot it shipped with, so it works offline and in
 * CI. Continuous monitoring, history and alert delivery are what the paid plan adds — the first
 * "your model is retired" answer is not behind a paywall.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { loadSnapshot, resolveModel, catalogueIndex } from './../lib/catalogue.mjs';
import { buildFallbackPlan, modelPageUrl, renderStackBadge } from './../lib/stack.mjs';
import { renderScanMarkdown, renderScanText, reportFromScan, shouldFail } from './../lib/output.mjs';
import { findModels } from './../lib/finder.mjs';
import { DEFAULT_SITE as STATUS_SITE, fetchLiveStatus } from './../lib/status.mjs';
import { estimateCost } from './../lib/cost.mjs';
import { scanRepository } from './../lib/scan.mjs';
import { runMcpServer } from './../lib/mcp.mjs';

const VERSION = '1.0.0';
const DEFAULT_SITE = STATUS_SITE;

const HELP = `modelpulse ${VERSION} — the status page for your AI stack

Usage
  modelpulse check [path]            Scan a repository and report lifecycle and availability risk.
  modelpulse models [query]          Search the bundled catalogue.
  modelpulse info <model>            Everything the catalogue knows about one model.
  modelpulse fallback <model>        Published alternatives and why each was chosen.
  modelpulse find                    Shortlist models for a task and budget.
  modelpulse cost <model>            Monthly cost from published rates and a stated workload.
  modelpulse audit [path]            A shareable stack audit: risk, cost shape and migrations.
  modelpulse status <model>          Catalogue lifecycle, plus live provider state with --live.
  modelpulse badge [path]            Print an SVG badge for a README.
  modelpulse mcp                     Run an MCP server over stdio for agent hosts.
  modelpulse push [path]             Save a scanned stack to an account (session token or API key).
  modelpulse link <slug>             Print the public URL for a shared stack.

Options
  --json                 Machine-readable output where the command produces a report.
  --markdown             Markdown output (check, useful as a pull-request comment).
  --fail-on <level>      Exit 1 at or above a risk: none, down, retired, deprecated, degraded,
                         unverified, unknown, any. Default: none.
  --stack <file>         Read models from a stack JSON file instead of scanning.
  --live                 Add live provider status from the ModelPulse open-data API.
  --offline              Never make a network request (the default).
  --label <text>         Badge label. Default: "AI stack".
  --output <file>        Write the badge to a file instead of stdout.
  --limit <n>            Result cap for models/fallback/find.
  --task <name>          find: coding, chat, reasoning, vision, embedding, agents, rag, …
  --budget <usd>         find: maximum published input price per 1M tokens.
  --context <tokens>     find: minimum context window.
  --free                 find: only models with a free tier.
  --provider <id>        find: restrict to one provider id.
  --requests <n>         cost: requests per day.
  --input <tokens>       cost: average input tokens per request.
  --output <tokens>      cost: average output tokens per request.
  --days <n>             cost: window length. Default 30.
  --cache-hit <0..1>     cost: fraction of input tokens served from cache.
  --retries <0..1>       cost: retry multiplier.
  --growth <percent>     cost: month-over-month growth.
  --site <url>           Site origin for \`link\`/\`push\`/live status. Default: ${DEFAULT_SITE}
  --token <token>        Session token or Pro API key for \`push\` (or set MODELPULSE_TOKEN).
  --public               Publish the saved stack at a shareable /s/<slug> URL.
  -h, --help             This help.
  -v, --version          Print the version.

Exit codes
  0  success (or no risk at the --fail-on level)
  1  a model met the --fail-on threshold
  2  usage error
`;

class UsageError extends Error {}

/** A small parser for the flag grammar this CLI actually has. */
function parseArgs(argv) {
  const positional = [];
  const flags = {};
  const valueFlags = new Set([
  'fail-on',
  'stack',
  'label',
  'output',
  'limit',
  'site',
  'token',
  'name',
  'task',
  'budget',
  'context',
  'provider',
  'requests',
  'input',
  'output',
  'days',
  'cache-hit',
  'retries',
  'growth'
]);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const body = arg.slice(2);
    const equals = body.indexOf('=');
    const key = equals === -1 ? body : body.slice(0, equals);
    if (valueFlags.has(key)) {
      if (equals !== -1) {
        flags[key] = body.slice(equals + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        flags[key] = argv[i + 1];
        i += 1;
      } else {
        throw new UsageError(`--${key} needs a value.`);
      }
      continue;
    }
    flags[key] = true;
  }
  return { positional, flags };
}

function print(line, stream = process.stdout) {
  stream.write(`${line}\n`);
}

function infoLines(entry, site = DEFAULT_SITE) {
  const money = (value) => (typeof value === 'number' ? `$${value.toFixed(2)}` : 'not published');
  const lines = [
    `${entry.name}`,
    `  id                 ${entry.id}`,
    `  provider           ${entry.provider}`,
    `  upstream id        ${entry.upstreamModelId ?? entry.id}`,
    `  lifecycle          ${entry.lifecycle}`,
    `  price / 1M tokens  in ${money(entry.inputPerMillion)} · out ${money(entry.outputPerMillion)}` +
      (entry.priceSource ? `  (${entry.priceSource})` : ''),
    `  context window     ${entry.contextWindow ?? 'not published'}`,
    `  free tier          ${entry.freeTier ? `yes${entry.freeTierType ? ` — ${entry.freeTierType}` : ''}` : 'no'}`
  ];
  if (entry.statusMessage) lines.push(`  note               ${entry.statusMessage}`);
  if (entry.retiredAt) lines.push(`  retired            ${entry.retiredAt}`);
  if (entry.deprecatedAt) lines.push(`  deprecated         ${entry.deprecatedAt}`);
  const successor = entry.successorLabel ?? entry.successorId;
  if (successor) lines.push(`  replacement        ${successor}`);
  if (entry.officialDocUrl) lines.push(`  docs               ${entry.officialDocUrl}`);
  const page = modelPageUrl(entry.id, site);
  if (page) lines.push(`  page               ${page}`);
  // The licence travels with the answer: anyone who copies this output copies the credit too.
  const snapshot = loadSnapshot();
  lines.push(`  licence            ${snapshot.license} — ${snapshot.licenseUrl}`);
  return lines;
}

async function readStackFile(path) {
  const absolute = resolve(path);
  const parsed = JSON.parse(await readFile(absolute, 'utf8'));
  const models = Array.isArray(parsed?.models)
    ? parsed.models.map((member) => (typeof member === 'string' ? member : member?.id)).filter(Boolean)
    : [];
  if (models.length === 0) throw new UsageError(`${path} lists no models.`);
  return { path: absolute, name: typeof parsed?.name === 'string' ? parsed.name : null, models };
}

async function commandCheck(argv) {
  const { positional, flags } = parseArgs(argv);
  const snapshot = loadSnapshot();
  const target = positional[0] ?? '.';
  const site = (typeof flags.site === 'string' ? flags.site : DEFAULT_SITE).replace(/\/+$/, '');
  let live = { ok: false, error: 'not requested' };
  if (flags.live === true && flags.offline !== true) {
    live = await fetchLiveStatus(site);
  }

  let scan;
  if (typeof flags.stack === 'string') {
    const declared = await readStackFile(flags.stack);
    scan = {
      root: resolve(target),
      name: declared.name ?? resolve(target),
      declaredBy: declared.path,
      filesScanned: 0,
      filesExamined: 0,
      unreadable: 0,
      models: declared.models,
      locations: {},
      truncated: false
    };
  } else {
    scan = await scanRepository(target);
  }

  const report = reportFromScan(scan, {
    catalogue: snapshot.entries,
    statusByProvider: live.ok ? live.statusByProvider : {}
  });

  if (flags.json) {
    print(
      JSON.stringify(
        {
          version: report.version,
          generatedAt: report.generatedAt,
          catalogueGeneratedAt: snapshot.generatedAt,
          scanned: {
            root: scan.root,
            filesScanned: scan.filesScanned,
            truncated: scan.truncated,
            declaredBy: scan.declaredBy
          },
          liveStatus: live.ok ? { source: `${site}/data/status.json` } : { checked: false, reason: live.error },
          report,
          locations: scan.locations
        },
        null,
        2
      )
    );
  } else if (flags.markdown) {
    print(renderScanMarkdown(report, scan));
  } else {
    print(renderScanText(report, scan));
    print('');
    print(`Catalogue snapshot: ${snapshot.generatedAt ?? 'unknown'} · live status: ${snapshot.source}/status`);
    print(
      live.ok
        ? `Live provider status: read from ${site}/data/status.json`
        : `Live provider status: not read (${flags.live ? live.error : 'pass --live to check'}). Lifecycle risk is still complete.`
    );
    if (report.summary.models > 0) {
      print(`Save this stack for continuous monitoring: modelpulse push ${positional[0] ?? '.'} --token <session>`);
    }
  }

  return shouldFail(report, typeof flags['fail-on'] === 'string' ? flags['fail-on'] : 'none') ? 1 : 0;
}

function commandModels(argv) {
  const { positional, flags } = parseArgs(argv);
  const query = positional.join(' ').trim();
  const limit = Number.parseInt(flags.limit ?? '20', 10) || 20;
  const results = catalogueIndex().search(query, {
    limit: Math.max(1, Math.min(100, limit)),
    includeRetired: flags['include-retired'] === true
  });
  if (flags.json) {
    print(JSON.stringify(results, null, 2));
    return 0;
  }
  if (results.length === 0) {
    print(`No model matches “${query}”.`);
    return 0;
  }
  const width = Math.max(...results.map((entry) => entry.id.length), 4);
  for (const entry of results) {
    const price =
      entry.inputPerMillion === null && entry.outputPerMillion === null
        ? 'price not published'
        : `$${entry.inputPerMillion ?? '—'} / $${entry.outputPerMillion ?? '—'}`;
    print(`${entry.id.padEnd(width)}  ${entry.lifecycle.padEnd(10)}  ${entry.provider.padEnd(18)}  ${price}`);
  }
  return 0;
}

function commandInfo(argv) {
  const { positional, flags } = parseArgs(argv);
  const reference = positional[0];
  if (!reference) throw new UsageError('info needs a model id.');
  const entry = resolveModel(reference);
  if (!entry) {
    const suggestions = catalogueIndex().search(reference, { limit: 5, includeRetired: true });
    if (flags.json) print(JSON.stringify({ found: false, query: reference, suggestions }, null, 2));
    else {
      print(`No catalogue entry matches “${reference}”.`);
      if (suggestions.length > 0) {
        print('');
        print('Did you mean:');
        for (const suggestion of suggestions) print(`  ${suggestion.id}  (${suggestion.name})`);
      }
    }
    return 1;
  }
  const site = (typeof flags.site === 'string' ? flags.site : DEFAULT_SITE).replace(/\/+$/, '');
  print(flags.json ? JSON.stringify(entry, null, 2) : infoLines(entry, site).join('\n'));
  return 0;
}

async function commandFallback(argv) {
  const { positional, flags } = parseArgs(argv);
  const reference = positional[0];
  if (!reference) throw new UsageError('fallback needs a model id.');
  const snapshot = loadSnapshot();
  const entry = resolveModel(reference, snapshot.entries);
  if (!entry) throw new UsageError(`No catalogue entry matches “${reference}”.`);
  const limit = Number.parseInt(flags.limit ?? '3', 10) || 3;
  const scan = {
    root: process.cwd(),
    name: `Fallbacks for ${entry.name}`,
    models: [entry.id],
    locations: {},
    filesScanned: 0,
    filesExamined: 0,
    unreadable: 0,
    truncated: false
  };
  const report = reportFromScan(scan, { catalogue: snapshot.entries });
  const alternatives = report.models[0]?.alternatives.slice(0, Math.max(1, Math.min(10, limit))) ?? [];
  if (flags.json) {
    print(JSON.stringify({ model: entry.id, risk: report.models[0]?.risk ?? 'unknown', alternatives }, null, 2));
    return 0;
  }
  print(`${entry.name} — ${report.models[0]?.riskLabel ?? 'Unknown'}`);
  const site = (typeof flags.site === 'string' ? flags.site : DEFAULT_SITE).replace(/\/+$/, '');
  const page = modelPageUrl(entry.id, site);
  if (page) print(`  ${page}`);
  if (alternatives.length === 0) {
    print('No published alternative in the same category or at a lower price.');
    return 0;
  }
  for (const alternative of alternatives) {
    print(`  ${alternative.name} (${alternative.id}) — ${alternative.reason}`);
    const alternativePage = modelPageUrl(alternative.id, site);
    if (alternativePage) print(`    ${alternativePage}`);
  }
  return 0;
}

async function commandBadge(argv) {
  const { positional, flags } = parseArgs(argv);
  const snapshot = loadSnapshot();
  const target = positional[0] ?? '.';
  const scan = await scanRepository(target);
  const report = reportFromScan(scan, { catalogue: snapshot.entries });
  const svg = renderStackBadge(report, { label: typeof flags.label === 'string' ? flags.label : 'AI stack' });
  if (typeof flags.output === 'string') {
    await writeFile(resolve(flags.output), svg);
    print(`Wrote ${flags.output}`);
  } else {
    print(svg);
  }
  return 0;
}

/**
 * Save a scanned stack to the account service.
 *
 * The scan is free and local; saving is the step that turns it into continuous monitoring,
 * public pages and alerts. The command deliberately takes a session token rather than pretending
 * to know how someone signed in — the browser already has one, and a CI secret can hold it.
 */
async function commandPush(argv) {
  const { positional, flags } = parseArgs(argv);
  const token =
    typeof flags.token === 'string'
      ? flags.token
      : typeof process.env.MODELPULSE_TOKEN === 'string'
        ? process.env.MODELPULSE_TOKEN.trim()
        : '';
  if (token === '') {
    throw new UsageError(
      'push needs a credential: pass --token, or set MODELPULSE_TOKEN. Use a session token from the browser or a Pro data API key.'
    );
  }
  const site = (typeof flags.site === 'string' ? flags.site : DEFAULT_SITE).replace(/\/+$/, '');
  // A session token is a credential. Sending it to a plain-HTTP origin on the network would put
  // it on the wire; loopback is the one case where that is a local choice, not an exposure.
  try {
    const parsedSite = new URL(site);
    const loopback = ['127.0.0.1', 'localhost', '[::1]', '::1'].includes(parsedSite.hostname);
    if (parsedSite.protocol !== 'https:' && !loopback) {
      throw new UsageError('push needs an HTTPS site (or a loopback address) because it sends a session token.');
    }
  } catch (err) {
    if (err instanceof UsageError) throw err;
    throw new UsageError(`--site is not a valid URL: ${site}`);
  }
  const target = positional[0] ?? '.';
  const snapshot = loadSnapshot();

  let scan;
  if (typeof flags.stack === 'string') {
    const declared = await readStackFile(flags.stack);
    scan = {
      root: resolve(target),
      name: declared.name ?? resolve(target),
      models: declared.models,
      locations: {},
      filesScanned: 0,
      filesExamined: 0,
      unreadable: 0,
      truncated: false
    };
  } else {
    scan = await scanRepository(target);
  }
  if (scan.models.length === 0) {
    print('No catalogue model ids were found, so there is nothing to save. Pass --stack with an explicit list.', process.stderr);
    return 1;
  }

  const name = typeof flags['name'] === 'string' ? flags['name'] : scan.name;
  const body = JSON.stringify({ name, models: scan.models, isPublic: flags.public === true });
  let response;
  try {
    response = await fetch(`${site}/auth-api/stacks`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        accept: 'application/json'
      },
      body,
      signal: AbortSignal.timeout(15_000)
    });
  } catch (err) {
    print(`Could not reach ${site}: ${err instanceof Error ? err.message : String(err)}`, process.stderr);
    return 1;
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message = payload?.message ?? `The server answered HTTP ${response.status}.`;
    print(`Could not save the stack: ${message}`, process.stderr);
    if (response.status === 401) {
      print('The token is missing or expired. Sign in again and copy a fresh session token.', process.stderr);
    } else if (response.status === 403) {
      print('This account has reached its stack limit. The site reports the plan limit in the response.', process.stderr);
    }
    return 1;
  }
  const stack = payload?.stack;
  if (!stack) {
    print('The server saved nothing recognisable. Check the site version and try again.', process.stderr);
    return 1;
  }
  print(`Saved “${stack.name}” with ${stack.models?.length ?? scan.models.length} model${(stack.models?.length ?? scan.models.length) === 1 ? '' : 's'}.`);
  if (stack.isPublic && stack.publicSlug) {
    print(`Public page: ${site}/s/${stack.publicSlug}`);
    print(`Badge: ${site}/s/${stack.publicSlug}/badge.svg`);
  } else {
    print(`Open it: ${site}/app?tab=stack`);
  }
  print(`Catalogue snapshot: ${snapshot.generatedAt ?? 'unknown'}`);
  return 0;
}

function commandFind(argv) {
  const { positional, flags } = parseArgs(argv);
  const query = positional.join(' ').trim();
  const results = findModels(catalogueIndex(), {
    task: typeof flags.task === 'string' ? flags.task : query !== '' ? query : null,
    budget: flags.budget,
    context: flags.context,
    freeOnly: flags.free === true,
    provider: flags.provider,
    limit: Number.parseInt(flags.limit ?? '3', 10) || 3
  });
  if (flags.json) {
    print(JSON.stringify(results, null, 2));
    return 0;
  }
  if (results.length === 0) {
    print('No model matches those constraints. Try widening the budget, lowering the context, or dropping --free.');
    return 0;
  }
  print(`Shortlist${flags.task || query ? ` for ${flags.task ?? query}` : ''}:`);
  for (const row of results) {
    print(`  ${row.name} (${row.id})`);
    print(`    ${row.provider} · ${row.reason}`);
  }
  print('');
  print('Reasons come from published category, price, context and free-tier facts — not a quality score.');
  return 0;
}

function commandCost(argv) {
  const { positional, flags } = parseArgs(argv);
  const reference = positional[0];
  if (!reference) throw new UsageError('cost needs a model id.');
  const entry = resolveModel(reference);
  if (!entry) throw new UsageError(`No catalogue entry matches “${reference}”.`);
  const estimate = estimateCost(entry, {
    requestsPerDay: flags.requests,
    inputTokens: flags.input,
    outputTokens: flags.output,
    days: flags.days,
    cacheHitRate: flags['cache-hit'],
    retries: flags.retries,
    growthPct: flags.growth
  });
  if (flags.json) {
    print(JSON.stringify({ model: entry.id, pricePerMillion: { input: entry.inputPerMillion, output: entry.outputPerMillion }, estimate }, null, 2));
    return 0;
  }
  if (!estimate) {
    print(`${entry.name} has no published price, so there is no estimate.`);
    return 0;
  }
  const money = (value) => (value === null ? 'unknown' : `$${value.toFixed(2)}`);
  print(`${entry.name} — $${entry.inputPerMillion ?? '—'} / $${entry.outputPerMillion ?? '—'} per 1M tokens`);
  print(`  window            ${estimate.days} days`);
  print(`  requests          ${estimate.requests.toLocaleString('en-US')} (retries ×${estimate.assumptions.retries})`);
  print(`  input tokens      ${estimate.inputTokens.toLocaleString('en-US')} → ${money(estimate.inputCost)}`);
  if (estimate.cachedTokens > 0) {
    print(`  cached tokens     ${estimate.cachedTokens.toLocaleString('en-US')} → ${money(estimate.cacheCost)}`);
  }
  print(`  output tokens     ${estimate.outputTokens.toLocaleString('en-US')} → ${money(estimate.outputCost)}`);
  if (estimate.batchDiscount > 0) print(`  batch discount    -${money(estimate.batchDiscount)}`);
  print(`  total             ${money(estimate.total)}`);
  print('');
  print(`Assumptions: cached input priced at ${estimate.assumptions.cachedInputPricedAt}; growth averaged ×${estimate.assumptions.growthAveraged.toFixed(2)}.`);
  return 0;
}

async function commandAudit(argv) {
  const { positional, flags } = parseArgs(argv);
  const snapshot = loadSnapshot();
  const target = positional[0] ?? '.';
  // `--stack` is handled by `check`; for audit the scan is the point, so refuse rather than
  // silently auditing the current directory.
  if (typeof flags.stack === 'string') {
    throw new UsageError('audit scans a repository; use `check --stack <file>` for a declared list.');
  }
  const scan = await scanRepository(target);
  const report = reportFromScan(scan, { catalogue: snapshot.entries });
  const plan = buildFallbackPlan(report);
  const markdown = renderScanMarkdown(report, scan);
  if (flags.json) {
    print(JSON.stringify({ report, plan, locations: scan.locations }, null, 2));
    return 0;
  }
  print(markdown);
  print('');
  print('MIGRATION PLAN');
  for (const model of plan.models) {
    if (!model.replacement) continue;
    print(`  ${model.id} (${model.risk}) → ${model.replacementName} (${model.replacementId}) — ${model.reason}`);
  }
  print('');
  print('Share it: `modelpulse push . --public` publishes this stack and its report, with a badge for a README.');
  return 0;
}

async function commandStatus(argv) {
  const { positional, flags } = parseArgs(argv);
  const reference = positional[0];
  if (!reference) throw new UsageError('status needs a model id.');
  const entry = resolveModel(reference);
  if (!entry) throw new UsageError(`No catalogue entry matches “${reference}”.`);
  const providerId = entry.providerId;
  const live = flags.live === true ? await fetchLiveStatus(typeof flags.site === 'string' ? flags.site : DEFAULT_SITE) : null;
  if (flags.json) {
    print(
      JSON.stringify(
        {
          model: {
            id: entry.id,
            name: entry.name,
            lifecycle: entry.lifecycle,
            statusMessage: entry.statusMessage ?? null,
            lastVerified: entry.lastVerified ?? null
          },
          provider: providerId,
          live: live?.ok
            ? { state: live.statusByProvider[providerId] ?? 'unknown', detail: live.details?.[providerId] ?? null }
            : { checked: Boolean(live), reason: live?.error ?? 'pass --live to check' }
        },
        null,
        2
      )
    );
    return 0;
  }
  print(`${entry.name} — ${entry.lifecycle}`);
  if (entry.statusMessage) print(`  ${entry.statusMessage}`);
  if (entry.lastVerified) print(`  last verified ${entry.lastVerified}`);
  if (live?.ok) {
    const state = live.statusByProvider[providerId] ?? 'unknown';
    print(`  live provider state (${providerId}): ${state}`);
  } else if (live) {
    print(`  live provider state: not read (${live.error})`);
  } else {
    print('  live provider state: pass --live to check the site.');
  }
  return 0;
}

function commandLink(argv) {
  const { positional, flags } = parseArgs(argv);
  const value = positional[0];
  if (!value) throw new UsageError('link needs a stack slug or URL.');
  const site = (typeof flags.site === 'string' ? flags.site : DEFAULT_SITE).replace(/\/+$/, '');
  const url = /^https?:\/\//i.test(value) ? value : `${site}/s/${encodeURIComponent(value)}`;
  print(url);
  return 0;
}

/**
 * Run the CLI.
 *
 * @returns {Promise<number>} exit code
 */
export async function run(argv = process.argv.slice(2)) {
  if (argv.includes('--help') || argv.includes('-h') || argv[0] === 'help') {
    print(HELP);
    return 0;
  }
  if (argv.includes('--version') || argv.includes('-v') || argv[0] === 'version') {
    print(`modelpulse ${VERSION}`);
    return 0;
  }

  const [command, ...rest] = argv;
  try {
    switch (command) {
      case 'check':
      case 'scan':
        return await commandCheck(rest);
      case 'models':
      case 'list':
        return commandModels(rest);
      case 'info':
      case 'show':
        return commandInfo(rest);
      case 'fallback':
      case 'fallbacks':
        return await commandFallback(rest);
      case 'find':
      case 'finder':
        return commandFind(rest);
      case 'cost':
        return commandCost(rest);
      case 'audit':
        return await commandAudit(rest);
      case 'status':
        return await commandStatus(rest);
      case 'badge':
        return await commandBadge(rest);
      case 'mcp':
        runMcpServer();
        return -1; // Keep the process alive; the reader owns the lifetime now.
      case 'push':
      case 'save':
        return await commandPush(rest);
      case 'link':
        return commandLink(rest);
      default:
        if (command === undefined) {
          print(HELP);
          return 0;
        }
        print(`Unknown command: ${command}\n`, process.stderr);
        print(HELP, process.stderr);
        return 2;
    }
  } catch (err) {
    if (err instanceof UsageError) {
      print(`modelpulse: ${err.message}`, process.stderr);
      return 2;
    }
    print(`modelpulse: ${err instanceof Error ? err.message : String(err)}`, process.stderr);
    return 2;
  }
}

// Only exit when this file is the entry point, so tests can import `run`.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const code = await run();
  if (code >= 0) process.exitCode = code;
}
