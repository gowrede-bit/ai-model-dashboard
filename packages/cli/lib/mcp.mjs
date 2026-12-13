/**
 * A ModelPulse MCP server over stdio.
 *
 * ## Why this exists
 *
 * An agent writing or reviewing an integration has the same question a reader has: is any of the
 * models in this repository retired, and what should replace it? The MCP server answers that with
 * the same report the CLI prints and the site draws, so an agent never sees a second, friendlier
 * answer than a human would.
 *
 * ## What it will not do
 *
 * It does not fetch. The status tool reports what the bundled snapshot knows, and says so. Live
 * provider state belongs to the site, which is the thing that actually probes providers.
 *
 * The transport is newline-delimited JSON-RPC 2.0, which is what the stdio MCP transport is.
 * Nothing writes to stdout except responses; diagnostics go to stderr.
 */
import { createInterface } from 'node:readline';

import { loadSnapshot, resolveModel } from './catalogue.mjs';
import { findModels } from './finder.mjs';
import { estimateCost } from './cost.mjs';
import { DEFAULT_SITE, fetchLiveStatus } from './status.mjs';
import { renderStackReportText } from './stack.mjs';
import { reportFromScan } from './output.mjs';

export const PROTOCOL_VERSION = '2024-11-05';

export const TOOLS = [
  {
    name: 'check_stack',
    description:
      'Scan a local repository for AI model ids it uses, and report lifecycle risk, published price and a cheaper alternative for each. Returns the same report the ModelPulse CLI prints.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Directory to scan. Defaults to the current directory.' },
        name: { type: 'string', description: 'A label for the stack in the report.' },
        json: { type: 'boolean', description: 'Return the structured report instead of text.' }
      }
    }
  },
  {
    name: 'get_model',
    description:
      'Look up one model in the ModelPulse catalogue by catalogue id or provider model id. Returns lifecycle, published price, context window and successor.',
    inputSchema: {
      type: 'object',
      properties: { model: { type: 'string', description: 'Model id, e.g. claude-sonnet-4-5 or gpt-4o.' } },
      required: ['model']
    }
  },
  {
    name: 'find_fallback',
    description:
      'Given a model, return catalogue alternatives that are cheaper, larger-context, or in the same category. States the reason for each and never claims a quality ordering.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'The model to replace.' },
        limit: { type: 'number', description: 'How many alternatives to return. Defaults to 3.' }
      },
      required: ['model']
    }
  },
  {
    name: 'find_models',
    description:
      'Shortlist catalogue models for a task and budget. Returns published price, context, free-tier and category reasons — never a quality score.',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', description: 'coding, chat, reasoning, vision, embedding, agents, rag, …' },
        budget: { type: 'number', description: 'Maximum published input price per million tokens, in USD.' },
        context: { type: 'number', description: 'Minimum context window in tokens.' },
        freeOnly: { type: 'boolean', description: 'Only models with a free tier.' },
        provider: { type: 'string', description: 'Restrict to one provider id.' },
        limit: { type: 'number', description: 'How many to return. Defaults to 3.' }
      }
    }
  },
  {
    name: 'estimate_cost',
    description:
      'Estimate monthly cost from published input/output rates and a stated workload. Discounts are only applied when supplied; a cached token is priced at the standard input rate unless a cache rate is given.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Catalogue id or provider model id.' },
        requestsPerDay: { type: 'number' },
        inputTokens: { type: 'number', description: 'Average input tokens per request.' },
        outputTokens: { type: 'number', description: 'Average output tokens per request.' },
        days: { type: 'number' },
        cacheHitRate: { type: 'number', description: '0..1 share of input tokens served from cache.' },
        retries: { type: 'number', description: 'Retry multiplier.' },
        growthPct: { type: 'number', description: 'Month-over-month growth, percent.' }
      },
      required: ['model']
    }
  },
  {
    name: 'compare_models',
    description:
      'Compare two to four catalogue models side by side: published price, context window, lifecycle, free tier and successor. Optionally adds live provider state from the ModelPulse status API.',
    inputSchema: {
      type: 'object',
      properties: {
        models: {
          type: 'array',
          items: { type: 'string' },
          description: 'Two to four catalogue ids or provider model ids.'
        },
        live: { type: 'boolean', description: 'Fetch current provider state from the site.' }
      },
      required: ['models']
    }
  },
  {
    name: 'get_status',
    description:
      'Report what the catalogue knows about a model or provider lifecycle, and optionally the live provider state from the ModelPulse status API. Returns the reason when the live call fails rather than a guessed state.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'A catalogue model id or provider model id.' },
        provider: { type: 'string', description: 'A provider id when no model is given.' },
        live: { type: 'boolean', description: 'Fetch current provider state from the site.' }
      }
    }
  },
  {
    name: 'list_models',
    description: 'Search the ModelPulse catalogue by name, id or provider.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search text. Empty lists the first models.' },
        limit: { type: 'number', description: 'Maximum results. Defaults to 10.' },
        includeRetired: { type: 'boolean', description: 'Include retired and deprecated models.' }
      }
    }
  }
];

function text(value) {
  return { content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] };
}

async function callTool(name, args = {}) {
  if (name === 'get_model') {
    const entry = resolveModel(args.model, null);
    if (!entry) throw new Error(`No catalogue entry matches ${String(args.model)}.`);
    return text(entry);
  }

  if (name === 'find_fallback') {
    const entry = resolveModel(args.model, null);
    if (!entry) throw new Error(`No catalogue entry matches ${String(args.model)}.`);
    const limit = Number.isFinite(args.limit) ? Math.max(1, Math.min(10, Math.floor(args.limit))) : 3;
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
    const report = reportFromScan(scan, { catalogue: loadSnapshot().entries });
    return text({
      model: entry.id,
      risk: report.models[0]?.risk ?? 'unknown',
      alternatives: report.models[0]?.alternatives.slice(0, limit) ?? []
    });
  }

  if (name === 'find_models') {
    const { createCatalogueIndex } = await import('./stack.mjs');
    const index = createCatalogueIndex(loadSnapshot().entries);
    return text(
      findModels(index, {
        task: args.task ?? null,
        budget: args.budget ?? null,
        context: args.context ?? null,
        freeOnly: args.freeOnly === true,
        provider: args.provider ?? null,
        limit: args.limit ?? 3
      })
    );
  }

  if (name === 'estimate_cost') {
    const entry = resolveModel(args.model, null);
    if (!entry) throw new Error(`No catalogue entry matches ${String(args.model)}.`);
    const estimate = estimateCost(entry, {
      requestsPerDay: args.requestsPerDay,
      inputTokens: args.inputTokens,
      outputTokens: args.outputTokens,
      days: args.days,
      cacheHitRate: args.cacheHitRate,
      retries: args.retries,
      growthPct: args.growthPct
    });
    return text({ model: entry.id, pricePerMillion: { input: entry.inputPerMillion, output: entry.outputPerMillion }, estimate });
  }

  if (name === 'compare_models') {
    const raw = Array.isArray(args.models) ? args.models : String(args.models ?? '').split(',');
    const ids = raw.map((value) => String(value).trim()).filter(Boolean);
    if (ids.length < 2 || ids.length > 4) throw new Error('compare_models needs two to four model ids.');
    const entries = ids.map((id) => {
      const entry = resolveModel(id, null);
      if (!entry) throw new Error(`No catalogue entry matches ${id}.`);
      return entry;
    });
    let live = null;
    if (args.live === true) live = await fetchLiveStatus(args.site ?? DEFAULT_SITE);
    return text(
      entries.map((entry) => ({
        id: entry.id,
        name: entry.name,
        provider: entry.provider,
        lifecycle: entry.lifecycle,
        inputPerMillion: entry.inputPerMillion,
        outputPerMillion: entry.outputPerMillion,
        contextWindow: entry.contextWindow,
        freeTier: entry.freeTier,
        successorLabel: entry.successorLabel ?? null,
        providerState: live?.ok ? live.statusByProvider[entry.providerId] ?? 'unknown' : undefined,
        liveStatusError: args.live === true && !live?.ok ? live?.error : undefined
      }))
    );
  }

  if (name === 'get_status') {
    const entry = args.model ? resolveModel(args.model, null) : null;
    if (args.model && !entry) throw new Error(`No catalogue entry matches ${String(args.model)}.`);
    const providerId = entry?.providerId ?? (typeof args.provider === 'string' ? args.provider : null);
    if (!providerId) throw new Error('get_status needs a model or a provider id.');
    let live = null;
    if (args.live === true) live = await fetchLiveStatus(args.site ?? DEFAULT_SITE);
    return text({
      model: entry
        ? {
            id: entry.id,
            name: entry.name,
            lifecycle: entry.lifecycle,
            statusMessage: entry.statusMessage ?? null,
            lastVerified: entry.lastVerified ?? null,
            successorLabel: entry.successorLabel ?? null
          }
        : null,
      provider: providerId,
      live: live?.ok
        ? { state: live.statusByProvider[providerId] ?? 'unknown', detail: live.details?.[providerId] ?? null, recordingSince: live.recordingSince }
        : { checked: false, reason: live?.error ?? 'pass live=true to check' }
    });
  }

  if (name === 'list_models') {
    const { createCatalogueIndex } = await import('./stack.mjs');
    const index = createCatalogueIndex(loadSnapshot().entries);
    const limit = Number.isFinite(args.limit) ? Math.max(1, Math.min(50, Math.floor(args.limit))) : 10;
    const results = index.search(String(args.query ?? ''), {
      limit,
      includeRetired: args.includeRetired === true
    });
    return text(
      results.map((entry) => ({
        id: entry.id,
        name: entry.name,
        provider: entry.provider,
        lifecycle: entry.lifecycle,
        inputPerMillion: entry.inputPerMillion,
        outputPerMillion: entry.outputPerMillion
      }))
    );
  }

  if (name === 'check_stack') {
    const { scanRepository } = await import('./scan.mjs');
    const scan = await scanRepository(args.path ?? process.cwd(), { name: args.name ?? null });
    const report = reportFromScan(scan, { catalogue: loadSnapshot().entries });
    if (args.json === true) return text({ report, scan: { ...scan, locations: scan.locations } });
    return text(renderStackReportText(report));
  }

  throw new Error(`Unknown tool: ${name}`);
}

function respond(id, result) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}

function failure(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

/**
 * Handle one JSON-RPC message. Exported so the dispatch table can be tested without a process.
 */
export async function handleMessage(message) {
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return failure(message?.id, -32600, 'Invalid Request');
  }
  const { method, id, params } = message;

  if (method === 'initialize') {
    return respond(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: { name: 'modelpulse', version: '1.0.0' }
    });
  }
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return null;
  if (method === 'ping') return respond(id, {});
  if (method === 'tools/list') return respond(id, { tools: TOOLS });
  if (method === 'tools/call') {
    const name = params?.name;
    if (typeof name !== 'string') return failure(id, -32602, 'Invalid params: name is required');
    try {
      return respond(id, await callTool(name, params?.arguments ?? {}));
    } catch (err) {
      return failure(id, -32603, err instanceof Error ? err.message : String(err));
    }
  }
  return failure(id, -32601, `Method not found: ${method}`);
}

/** Run the stdio loop until stdin closes. */
export function runMcpServer({ input = process.stdin, output = process.stdout, log = console.error } = {}) {
  const reader = createInterface({ input, crlfDelay: Infinity });
  let queue = Promise.resolve();

  reader.on('line', (line) => {
    const trimmed = line.trim();
    if (trimmed === '') return;
    queue = queue.then(async () => {
      let message;
      try {
        message = JSON.parse(trimmed);
      } catch {
        output.write(`${JSON.stringify(failure(null, -32700, 'Parse error'))}\n`);
        return;
      }
      const response = await handleMessage(message);
      if (response) output.write(`${JSON.stringify(response)}\n`);
    });
  });

  reader.on('close', () => {
    log('[modelpulse-mcp] stdin closed');
  });

  return reader;
}
