/**
 * The stack model, shared by the dashboard, the CLI, the MCP server and the public stack page.
 *
 * ## Why this is one module
 *
 * "Which of the models I call are healthy, what changed, and what should I switch to?" is the
 * question the product exists to answer. It is answered in four places — the browser panel, the
 * terminal, an agent, and a server-rendered page — and four implementations would eventually
 * disagree about the one thing this project refuses to guess at. So the answer is computed here,
 * from data handed in, with no fetch, no database and no clock except the one passed to it.
 *
 * ## What it refuses to do
 *
 * A model with no published price is **not** free. A provider with no recorded status is
 * **unknown**, not operational. A retired model stays visible and is marked retired rather than
 * silently disappearing from a stack someone still runs. Every number in the report carries the
 * state it came from, and an absent number stays absent.
 */

export const STACK_REPORT_VERSION = 1;

/**
 * Where the site lives, and the page a model is read on.
 *
 * The link is not decoration. A warning pasted into a pull-request comment is the one place
 * this tool's output reaches people who are not already using it, and a link to the model's own
 * page is what turns that warning into a visit. The id is the site's model id, so the URL is the
 * one the page is served from.
 */
export const SITE = 'https://aimodeldashboard.com';

/** The page for one model, or null when there is no id to build it from. */
export function modelPageUrl(id, site = SITE) {
  if (typeof id !== 'string' || id.trim() === '') return null;
  return `${site.replace(/\/+$/, '')}/models/${encodeURIComponent(id.trim())}`;
}

/** The page for one provider. */
export function providerPageUrl(id, site = SITE) {
  if (typeof id !== 'string' || id.trim() === '') return null;
  return `${site.replace(/\/+$/, '')}/providers/${encodeURIComponent(id.trim().toLowerCase())}`;
}

/** What a free and a paid account may keep. Kept here so the API, UI and CLI agree. */
export const STACK_LIMITS = {
  free: { stacks: 1, models: 5 },
  pro: { stacks: 5, models: 50 }
};

/** Prices in the catalogue are dollars per million tokens. */
export const TOKENS_PER_PRICE_UNIT = 1_000_000;

/** Risk, worst first. The order is also the order a stack is sorted for display. */
export const RISK_ORDER = ['down', 'retired', 'deprecated', 'degraded', 'unverified', 'healthy', 'unknown'];

const RISK_LABEL = {
  down: 'Down',
  retired: 'Retired',
  deprecated: 'Deprecated',
  degraded: 'Degraded',
  unverified: 'Unverified',
  healthy: 'Healthy',
  unknown: 'Unknown'
};

const LIFECYCLE_LABEL = {
  active: 'Active',
  preview: 'Preview',
  deprecated: 'Deprecated',
  retired: 'Retired',
  unverified: 'Unverified'
};

const STATUS_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  unknown: 'No answer'
};

/** A finite number or null. `0` is a real price and must survive. */
function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function textOrNull(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/**
 * One catalogue row, from either the app's seed shape or the assistant digest shape.
 *
 * The two shapes differ in where the price lives (`pricing.inputPerMillion` in the app,
 * `inputPerMillion` in the digest). They are normalised here rather than at every call site so a
 * missing field cannot mean one thing in the CLI and another on the page.
 */
export function normalizeCatalogueEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const id = textOrNull(entry.id);
  if (!id) return null;
  const pricing = entry.pricing && typeof entry.pricing === 'object' ? entry.pricing : {};
  const inputPerMillion = numberOrNull(entry.inputPerMillion ?? pricing.inputPerMillion);
  const outputPerMillion = numberOrNull(entry.outputPerMillion ?? pricing.outputPerMillion);
  const lifecycle =
    entry.lifecycle ??
    (entry.status === 'deprecated' ? 'deprecated' : entry.status === 'retired' ? 'retired' : 'active');

  return {
    id,
    name: textOrNull(entry.name) ?? id,
    shortName: textOrNull(entry.shortName) ?? textOrNull(entry.name) ?? id,
    provider: textOrNull(entry.provider) ?? textOrNull(entry.providerName) ?? 'Unknown provider',
    providerId: textOrNull(entry.providerId) ?? textOrNull(entry.servingProviderId) ?? null,
    servingProvider: textOrNull(entry.servingProvider) ?? null,
    servingProviderId: textOrNull(entry.servingProviderId) ?? null,
    category: textOrNull(entry.category),
    categoryLabel: textOrNull(entry.categoryLabel),
    contextWindow: numberOrNull(entry.contextWindow),
    maxOutputTokens: numberOrNull(entry.maxOutputTokens),
    inputPerMillion,
    outputPerMillion,
    priceSource: textOrNull(entry.priceSource ?? pricing.priceSource),
    freeTier: entry.freeTier === true || pricing.freeTier === true,
    freeTierType: textOrNull(entry.freeTierType),
    lifecycle,
    status: textOrNull(entry.status),
    statusMessage: textOrNull(entry.statusMessage),
    deprecatedAt: textOrNull(entry.deprecatedAt),
    retiredAt: textOrNull(entry.retiredAt),
    // The date the publisher said the model **will** stop being served. It is a different fact
    // from `retiredAt` — one is a future deadline, the other is something that already happened —
    // and it is the one a reader can act on today.
    retiresAt: textOrNull(entry.retiresAt),
    successorId: textOrNull(entry.successorId),
    successorLabel: textOrNull(entry.successorLabel),
    lastVerified: textOrNull(entry.lastVerified ?? entry.lastChecked),
    officialDocUrl: textOrNull(entry.officialDocUrl),
    upstreamModelId: textOrNull(entry.upstreamModelId),
    bestFor: Array.isArray(entry.bestFor) ? entry.bestFor.filter((value) => typeof value === 'string') : [],
    tags: Array.isArray(entry.tags) ? entry.tags.filter((value) => typeof value === 'string') : []
  };
}

/**
 * A lookup index over a catalogue.
 *
 * Both the catalogue id and the provider's upstream id resolve, because a repository configured
 * for OpenAI contains `gpt-5.1`, not necessarily the catalogue's `gpt-5-1`. Aliases are
 * case-insensitive; the catalogue's own ids are not, but a model id typed in a `.env` file is not
 * a place to be strict about case.
 */
export function createCatalogueIndex(entries) {
  const list = [];
  const byId = new Map();
  const byAlias = new Map();
  for (const raw of Array.isArray(entries) ? entries : []) {
    const entry = normalizeCatalogueEntry(raw);
    if (!entry) continue;
    list.push(entry);
    byId.set(entry.id, entry);
    for (const alias of [entry.id, entry.upstreamModelId]) {
      if (!alias) continue;
      const key = alias.toLowerCase();
      if (!byAlias.has(key)) byAlias.set(key, entry);
    }
  }

  return {
    entries: list,
    get(value) {
      if (typeof value !== 'string') return null;
      const key = value.trim().toLowerCase();
      return byAlias.get(key) ?? null;
    },
    getById(value) {
      return typeof value === 'string' ? byId.get(value.trim()) ?? null : null;
    },
    /**
     * Substring search that ranks a start-anchored id or name above a mention in the description.
     * A query with no match returns an empty list, never a best guess.
     */
    search(query, { limit = 8, includeRetired = false } = {}) {
      const q = String(query ?? '').trim().toLowerCase();
      if (q === '') return [];
      const scored = [];
      for (const entry of list) {
        if (!includeRetired && (entry.lifecycle === 'retired' || entry.lifecycle === 'deprecated')) continue;
        const id = entry.id.toLowerCase();
        const name = entry.name.toLowerCase();
        const shortName = entry.shortName.toLowerCase();
        let score = 0;
        if (id === q || shortName === q) score = 100;
        else if (id.startsWith(q) || shortName.startsWith(q)) score = 80;
        else if (name.startsWith(q)) score = 70;
        else if (id.includes(q)) score = 50;
        else if (name.includes(q) || shortName.includes(q)) score = 40;
        else if (entry.provider.toLowerCase().includes(q)) score = 20;
        if (score === 0) continue;
        if (entry.lifecycle === 'active') score += 5;
        if (entry.freeTier) score += 2;
        scored.push({ entry, score });
      }
      return scored
        .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
        .slice(0, Math.max(0, limit))
        .map((row) => row.entry);
    }
  };
}

/** The worst state recorded for a provider, accepting a string or a snapshot-shaped object. */
export function providerStatus(statusByProvider, providerId) {
  if (!providerId) return 'unknown';
  const value =
    statusByProvider instanceof Map ? statusByProvider.get(providerId) : statusByProvider?.[providerId];
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    return textOrNull(value.worstStatus ?? value.status) ?? 'unknown';
  }
  return 'unknown';
}

/**
 * The risk a reader cares about, not a score.
 *
 * Lifecycle comes before live status for a retired model: a probe that still answers does not
 * make a retired model safe to depend on. A deprecated model that is currently down is reported
 * as down, because that is the thing happening now.
 */
export function riskOf(entry, status) {
  if (!entry) return 'unknown';
  if (status === 'down') return 'down';
  if (entry.lifecycle === 'retired') return 'retired';
  if (status === 'degraded') return 'degraded';
  if (entry.lifecycle === 'deprecated') return 'deprecated';
  if (entry.lifecycle === 'unverified') return 'unverified';
  // A live status of `unknown` is not a healthy one. It is the absence of a reading, and the
  // report says so rather than turning silence into a green badge.
  if (status === 'unknown') return 'unknown';
  return 'healthy';
}

export function riskLabel(risk) {
  return RISK_LABEL[risk] ?? 'Unknown';
}

export function lifecycleLabel(lifecycle) {
  return LIFECYCLE_LABEL[lifecycle] ?? 'Unknown';
}

export function statusLabel(status) {
  return STATUS_LABEL[status] ?? 'No answer';
}

/** How many tokens a stack says it uses in a month. Invalid or absent means zero. */
function tokenVolume(value) {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), 1_000_000_000_000);
}

/** Normalise one stack member, accepting a bare id or an object. */
export function normalizeStackModel(value) {
  if (typeof value === 'string') return { id: value.trim(), inputTokens: 0, outputTokens: 0 };
  if (!value || typeof value !== 'object') return null;
  const id = textOrNull(value.id ?? value.modelId);
  if (!id) return null;
  return {
    id,
    inputTokens: tokenVolume(value.inputTokens ?? value.monthlyInputTokens ?? value.input_tokens),
    outputTokens: tokenVolume(value.outputTokens ?? value.monthlyOutputTokens ?? value.output_tokens)
  };
}

/** Normalise a stack document. Unknown fields are dropped; the store keeps only this shape. */
export function normalizeStack(stack) {
  const source = stack && typeof stack === 'object' ? stack : {};
  const models = Array.isArray(source.models)
    ? source.models.map(normalizeStackModel).filter(Boolean)
    : [];
  return {
    id: textOrNull(source.id),
    name: textOrNull(source.name) ?? 'My stack',
    isPublic: source.isPublic === true || source.is_public === true || source.is_public === 1,
    models,
    createdAt: textOrNull(source.createdAt ?? source.created_at),
    updatedAt: textOrNull(source.updatedAt ?? source.updated_at)
  };
}

/**
 * Monthly cost, or null when a price needed for the calculation is not published.
 *
 * A zero-token side does not require its price: a stack that only sends input tokens can be
 * priced with the input rate alone. If a side with tokens has no price, the total is unknown —
 * showing a partial total as if it were the cost is the failure this module exists to avoid.
 */
export function estimateMonthlyCost(entry, { inputTokens = 0, outputTokens = 0 } = {}) {
  if (!entry) return null;
  const input = tokenVolume(inputTokens);
  const output = tokenVolume(outputTokens);
  if (input > 0 && entry.inputPerMillion === null) return null;
  if (output > 0 && entry.outputPerMillion === null) return null;
  const inputCost = input > 0 ? (input / TOKENS_PER_PRICE_UNIT) * entry.inputPerMillion : 0;
  const outputCost = output > 0 ? (output / TOKENS_PER_PRICE_UNIT) * entry.outputPerMillion : 0;
  const total = inputCost + outputCost;
  return Number.isFinite(total) ? Math.round(total * 100) / 100 : null;
}

/** A price as `$3.00 / $15.00`, or `Not published` — never a zero for an absent price. */
export function priceLabel(entry) {
  if (!entry) return 'Not published';
  const input = entry.inputPerMillion;
  const output = entry.outputPerMillion;
  if (input === null && output === null) return 'Not published';
  const money = (value) => (value === null ? 'Not published' : `$${value.toFixed(2)}`);
  return `${money(input)} / ${money(output)}`;
}

/** Money for a cost total. `null` is unknown, not `$0.00`. */
export function moneyLabel(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `$${value.toFixed(2)}` : 'Unknown';
}

/** A deprecation date and the model that replaces it, when the publisher named one. */
/**
 * Days from `now` until a date, or null when the date is absent or already past.
 *
 * A deadline is the one thing that changes a reader's behaviour, so it is counted rather than
 * printed as a bare date: "in 32 days" lands differently from "on 14 Jan 2027". A date that has
 * passed is not a deadline any more, so it counts as null.
 */
function daysUntil(date, now) {
  if (!date) return null;
  const then = Date.parse(date);
  if (Number.isNaN(then)) return null;
  const days = Math.ceil((then - now) / 86_400_000);
  return days > 0 ? days : null;
}

function deprecationOf(entry, index, now = Date.now()) {
  const date = entry?.retiredAt ?? entry?.deprecatedAt ?? null;
  // The date the publisher said the model **will** stop being served. Distinct from `date`:
  // a model can be deprecated today and scheduled for removal in three months, and the reader
  // needs both — one is what happened, the other is what will.
  const retiresAt = entry?.retiresAt ?? null;
  const replacementId = entry?.successorId ?? null;
  const replacement = entry?.successorLabel ?? (replacementId ? index.get(replacementId)?.name ?? replacementId : null);
  if (!date && !retiresAt && !replacement && entry?.lifecycle !== 'deprecated' && entry?.lifecycle !== 'retired') {
    return null;
  }
  return {
    date,
    retiresAt,
    daysUntilRetirement: daysUntil(retiresAt, now),
    replacement,
    replacementId,
    kind: entry?.lifecycle === 'retired' ? 'retired' : 'deprecated',
    message: entry?.statusMessage ?? null
  };
}

/**
 * Alternatives, with the reason drawn from a published figure.
 *
 * The score prefers the same work category, then a lower published price, then a larger context.
 * It never claims quality: there is no benchmark in this catalogue that would justify "better".
 */
function alternativesFor(entry, index, { limit = 3 } = {}) {
  if (!entry) return [];
  const cap = Math.max(0, limit);
  if (cap === 0) return [];

  // A publisher-named replacement comes first. It is the only alternative that is a statement
  // about this model rather than a comparison against the catalogue, and when a model is retired
  // or deprecated it is the answer the reader is looking for. It is not dropped for being more
  // expensive than some unrelated model.
  const successor =
    entry.successorId && entry.successorId !== entry.id ? index.get(entry.successorId) : null;
  const named =
    successor &&
    successor.lifecycle !== 'retired' &&
    successor.lifecycle !== 'deprecated' &&
    successor.lifecycle !== 'unverified'
      ? {
          id: successor.id,
          name: successor.name,
          provider: successor.provider,
          providerId: successor.providerId,
          inputPerMillion: successor.inputPerMillion,
          outputPerMillion: successor.outputPerMillion,
          contextWindow: successor.contextWindow,
          freeTier: successor.freeTier,
          reason: 'publisher-named replacement'
        }
      : null;

  const pool = index.entries.filter(
    (candidate) =>
      candidate.id !== entry.id &&
      candidate.id !== named?.id &&
      candidate.lifecycle !== 'retired' &&
      candidate.lifecycle !== 'deprecated' &&
      candidate.lifecycle !== 'unverified'
  );
  const currentInput = entry.inputPerMillion;
  const ranked = pool
    .map((candidate) => {
      let score = 0;
      const reasons = [];
      if (entry.category && candidate.category === entry.category) {
        score += 100;
        reasons.push('same category');
      } else if (entry.providerId && candidate.providerId === entry.providerId) {
        score += 30;
        reasons.push('same provider');
      }
      if (currentInput !== null && candidate.inputPerMillion !== null) {
        if (candidate.inputPerMillion < currentInput) {
          score += 50;
          reasons.push(`$${(currentInput - candidate.inputPerMillion).toFixed(2)}/M cheaper input`);
        } else if (candidate.inputPerMillion === currentInput) {
          score += 10;
          reasons.push('same input price');
        }
      }
      if (entry.contextWindow && candidate.contextWindow && candidate.contextWindow >= entry.contextWindow) {
        score += 20;
        if (candidate.contextWindow > entry.contextWindow) reasons.push('larger context');
      }
      if (candidate.freeTier) {
        score += 10;
        reasons.push('free tier');
      }
      return { candidate, score, reasons };
    })
    .filter((row) => row.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.candidate.inputPerMillion ?? Number.POSITIVE_INFINITY) -
          (b.candidate.inputPerMillion ?? Number.POSITIVE_INFINITY) ||
        a.candidate.name.localeCompare(b.candidate.name)
    )
    .slice(0, named ? cap - 1 : cap)
    .map(({ candidate, reasons }) => ({
      id: candidate.id,
      name: candidate.name,
      provider: candidate.provider,
      providerId: candidate.providerId,
      inputPerMillion: candidate.inputPerMillion,
      outputPerMillion: candidate.outputPerMillion,
      contextWindow: candidate.contextWindow,
      freeTier: candidate.freeTier,
      reason: reasons.length > 0 ? reasons.join(', ') : 'listed alternative'
    }));

  return named ? [named, ...ranked] : ranked;
}

/**
 * Build the report.
 *
 * @param {{
 *   stack: object,
 *   catalogue: Array<object>,
 *   statusByProvider?: Record<string, string|object>|Map<string, string|object>,
 *   now?: number|Date
 * }} options
 */
export function buildStackReport({ stack, catalogue, statusByProvider = {}, now = Date.now() } = {}) {
  const normalizedStack = normalizeStack(stack);
  const index = createCatalogueIndex(catalogue);
  const generatedAt = (now instanceof Date ? now : new Date(now)).toISOString();

  const models = normalizedStack.models.map((member, position) => {
    const entry = index.get(member.id);
    const status = providerStatus(statusByProvider, entry?.providerId ?? entry?.servingProviderId);
    const risk = riskOf(entry, status);
    // No declared token volume is not a $0 bill. It is an unpriced stack, and the report says so
    // rather than printing a confident zero beside every model.
    const hasUsage = member.inputTokens + member.outputTokens > 0;
    const monthlyCost = entry && hasUsage ? estimateMonthlyCost(entry, member) : null;
    return {
      position,
      id: entry?.id ?? member.id,
      requestedId: member.id,
      found: Boolean(entry),
      name: entry?.name ?? member.id,
      shortName: entry?.shortName ?? member.id,
      provider: entry?.provider ?? 'Unknown provider',
      providerId: entry?.providerId ?? null,
      category: entry?.category ?? null,
      lifecycle: entry?.lifecycle ?? 'unverified',
      status,
      risk,
      riskLabel: riskLabel(risk),
      statusLabel: statusLabel(status),
      inputTokens: member.inputTokens,
      outputTokens: member.outputTokens,
      inputPerMillion: entry?.inputPerMillion ?? null,
      outputPerMillion: entry?.outputPerMillion ?? null,
      priceSource: entry?.priceSource ?? null,
      freeTier: entry?.freeTier ?? false,
      contextWindow: entry?.contextWindow ?? null,
      monthlyCost,
      deprecation: deprecationOf(entry, index, now),
      statusMessage: entry?.statusMessage ?? null,
      alternatives: alternativesFor(entry, index),
      officialDocUrl: entry?.officialDocUrl ?? null,
      // The page this model is read on. Every surface that prints a model prints this too, so a
      // warning that travels — into a CI log, a pull-request comment, a chat — carries a way to
      // read the evidence.
      url: modelPageUrl(entry?.id ?? member.id)
    };
  });

  // The worst thing in the stack is the thing to say first. `unknown` sits last: not knowing is
  // not a failure of the stack, it is a gap in the record.
  const ranked = [...models].sort((a, b) => {
    const byRisk = RISK_ORDER.indexOf(a.risk) - RISK_ORDER.indexOf(b.risk);
    return byRisk !== 0 ? byRisk : a.position - b.position;
  });

  // A removal that is scheduled but not yet here is the most actionable thing in the report:
  // it is a deadline with a date on it, and it is the reason to act today rather than later.
  const removals = models
    .filter((model) => model.deprecation?.daysUntilRetirement)
    .map((model) => ({
      id: model.id,
      name: model.name,
      date: model.deprecation.retiresAt,
      days: model.deprecation.daysUntilRetirement,
      replacement: model.deprecation.replacement
    }))
    .sort((a, b) => a.days - b.days);

  const summary = {
    models: models.length,
    healthy: models.filter((model) => model.risk === 'healthy').length,
    atRisk: models.filter((model) =>
      ['down', 'retired', 'deprecated', 'degraded', 'unverified', 'unknown'].includes(model.risk)
    ).length,
    down: models.filter((model) => model.risk === 'down').length,
    retired: models.filter((model) => model.risk === 'retired').length,
    deprecated: models.filter((model) => model.risk === 'deprecated').length,
    degraded: models.filter((model) => model.risk === 'degraded').length,
    unverified: models.filter((model) => model.risk === 'unverified').length,
    unknown: models.filter((model) => model.risk === 'unknown').length,
    unresolved: models.filter((model) => !model.found).length,
    statusUnknown: models.filter((model) => model.found && model.risk === 'unknown').length,
    monthlyCost: models.some((model) => model.monthlyCost !== null)
      ? Math.round(
          models.reduce((total, model) => total + (model.monthlyCost ?? 0), 0) * 100
        ) / 100
      : null,
    priced: models.filter((model) => model.monthlyCost !== null).length,
    unpriced: models.filter(
      (model) => model.inputTokens + model.outputTokens > 0 && model.monthlyCost === null
    ).length,
    withoutUsage: models.filter((model) => model.inputTokens + model.outputTokens === 0).length,
    // Models the publisher has said will stop being served, and how soon.
    removingSoon: removals.length,
    removingWithin30Days: removals.filter((removal) => removal.days <= 30).length,
    // The badge says `unknown` when any model has no reading, even if another is healthy. A
    // green badge over a stack that contains an unmeasured model would be the exact kind of
    // false confidence this project exists to avoid.
    worstRisk:
      ['down', 'retired', 'deprecated', 'degraded', 'unverified', 'unknown', 'healthy'].find(
        (risk) => models.some((model) => model.risk === risk)
      ) ?? 'unknown'
  };

  const warnings = [];
  if (removals.length > 0) {
    warnings.push(
      removals
        .map(
          (removal) =>
            `${removal.name} is removed from the API on ${removal.date} — ${removal.days} day${
              removal.days === 1 ? '' : 's'
            } from now${removal.replacement ? `; ${removal.replacement} is the named replacement` : ''}.`
        )
        .join(' ')
    );
  }
  if (summary.retired > 0) {
    warnings.push(
      `${summary.retired} model${summary.retired === 1 ? '' : 's'} in this stack ${
        summary.retired === 1 ? 'is' : 'are'
      } retired — the publisher no longer serves it.`
    );
  }
  if (summary.deprecated > 0) {
    warnings.push(
      `${summary.deprecated} model${summary.deprecated === 1 ? '' : 's'} ${
        summary.deprecated === 1 ? 'is' : 'are'
      } deprecated. Plan the migration before the date on the card.`
    );
  }
  if (summary.down > 0) {
    warnings.push(
      `${summary.down} provider${summary.down === 1 ? '' : 's'} in this stack ${
        summary.down === 1 ? 'is' : 'are'
      } answering with a server error right now.`
    );
  }
  if (summary.degraded > 0) {
    warnings.push(
      `${summary.degraded} provider${summary.degraded === 1 ? '' : 's'} did not answer cleanly on the last recorded probe.`
    );
  }
  if (summary.unpriced > 0) {
    warnings.push(
      `${summary.unpriced} model${summary.unpriced === 1 ? '' : 's'} has declared usage but no published price — the monthly total is not the whole bill.`
    );
  }
  if (summary.unresolved > 0) {
    warnings.push(
      `${summary.unresolved} model${summary.unresolved === 1 ? '' : 's'} could not be resolved against the catalogue.`
    );
  }
  if (summary.statusUnknown > 0) {
    warnings.push(
      `${summary.statusUnknown} model${summary.statusUnknown === 1 ? '' : 's'} has no recorded provider status. That is not a health verdict.`
    );
  }

  const fallbacks = ranked
    .filter((model) => ['down', 'retired', 'deprecated', 'degraded'].includes(model.risk))
    .map((model) => ({
      from: model.id,
      fromName: model.name,
      risk: model.risk,
      alternatives: model.alternatives,
      recommended: model.alternatives[0] ?? null
    }))
    .filter((entry) => entry.alternatives.length > 0);

  return {
    version: STACK_REPORT_VERSION,
    generatedAt,
    stack: {
      id: normalizedStack.id,
      name: normalizedStack.name,
      isPublic: normalizedStack.isPublic,
      models: normalizedStack.models
    },
    summary,
    models,
    orderedModels: ranked,
    fallbacks,
    removals,
    warnings
  };
}

/** A one-line verdict, used by the panel, the CLI and the badge. */
export function reportHeadline(report) {
  const summary = report?.summary;
  if (!summary) return 'No stack to report';
  if (summary.models === 0) return 'No models in this stack';
  if (summary.down > 0) return `${summary.down} model${summary.down === 1 ? '' : 's'} down`;
  if (summary.removingSoon > 0) {
    return `${summary.removingSoon} model${summary.removingSoon === 1 ? '' : 's'} stop being served soon`;
  }
  if (summary.retired > 0) return `${summary.retired} retired model${summary.retired === 1 ? '' : 's'}`;
  if (summary.deprecated > 0) return `${summary.deprecated} deprecated model${summary.deprecated === 1 ? '' : 's'}`;
  if (summary.degraded > 0) return `${summary.degraded} degraded provider${summary.degraded === 1 ? '' : 's'}`;
  if (summary.atRisk > 0 && summary.atRisk === summary.unknown) {
    return summary.healthy > 0
      ? `${summary.healthy} healthy, ${summary.unknown} with no recorded status`
      : `${summary.unknown} model${summary.unknown === 1 ? '' : 's'} — no status recorded`;
  }
  if (summary.atRisk > 0) return `${summary.atRisk} model${summary.atRisk === 1 ? '' : 's'} need attention`;
  return `All ${summary.models} model${summary.models === 1 ? '' : 's'} healthy`;
}

/** The report as a plain-text block. Used by the CLI and copied from the panel. */
export function renderStackReportText(report) {
  if (!report) return 'No report.';
  const lines = [];
  lines.push(`ModelPulse stack — ${report.stack.name}`);
  lines.push(`Generated ${report.generatedAt}`);
  lines.push('');
  lines.push(reportHeadline(report));
  if (report.summary.monthlyCost !== null) {
    lines.push(
      `Estimated ${moneyLabel(report.summary.monthlyCost)}/month for the token volumes in this stack` +
        (report.summary.unpriced > 0 ? ` (${report.summary.unpriced} model price unpublished)` : '')
    );
  } else if (report.summary.models > 0) {
    lines.push(
      report.summary.withoutUsage === report.summary.models
        ? 'Monthly cost: no token volumes declared. Add inputTokens/outputTokens to a stack to price it.'
        : 'Monthly cost: unknown — a model with declared usage has no published price.'
    );
  }
  lines.push('');
  lines.push('MODEL'.padEnd(34) + 'RISK'.padEnd(12) + 'PROVIDER'.padEnd(20) + 'PRICE'.padEnd(20) + 'MONTHLY');
  for (const model of report.orderedModels) {
    const name = `${model.shortName} (${model.id})`;
    lines.push(
      name.slice(0, 33).padEnd(34) +
        model.riskLabel.padEnd(12) +
        model.provider.slice(0, 19).padEnd(20) +
        priceLabel(model).padEnd(20) +
        moneyLabel(model.monthlyCost)
    );
  }

  const risky = report.orderedModels.filter((model) =>
    ['down', 'retired', 'deprecated', 'degraded'].includes(model.risk)
  );
  if (risky.length > 0) {
    lines.push('');
    lines.push('WHAT TO DO');
    for (const model of risky) {
      const replacement = model.alternatives[0];
      lines.push(
        `  ${model.name} — ${model.riskLabel.toLowerCase()}` +
          (model.deprecation?.date ? ` (${model.deprecation.date})` : '') +
          (replacement ? ` → ${replacement.name}, ${replacement.reason}` : ' → no published alternative')
      );
      // The scheduled removal, with the days left. A date alone is a fact; a count is a plan.
      if (model.deprecation?.daysUntilRetirement) {
        lines.push(
          `    removed from the API on ${model.deprecation.retiresAt} — ${model.deprecation.daysUntilRetirement} day${
            model.deprecation.daysUntilRetirement === 1 ? '' : 's'
          } from now`
        );
      }
      // The page the evidence is on. This is the line a reader pastes into an issue.
      if (model.url) lines.push(`    ${model.url}`);
    }
  }

  if (report.warnings.length > 0) {
    lines.push('');
    lines.push('NOTES');
    for (const warning of report.warnings) lines.push(`  - ${warning}`);
  }

  lines.push('');
  lines.push('Measured or explicitly unknown — never estimated. https://aimodeldashboard.com/');
  return lines.join('\n');
}

/** The report as Markdown, for a PR comment or a shared note. */
export function renderStackReportMarkdown(report) {
  if (!report) return 'No report.';
  const rows = report.orderedModels
    .map(
      (model) =>
        `| ${model.url ? `[${model.name}](${model.url})` : model.name} | ${model.provider} | ${model.riskLabel} | ${priceLabel(
          model
        )} | ${moneyLabel(model.monthlyCost)} |`
    )
    .join('\n');
  const fallbackLines = report.fallbacks
    .map(
      (fallback) =>
        `- **${fallback.fromName}** (${fallback.risk}) → ${
          fallback.recommended ? `**${fallback.recommended.name}** — ${fallback.recommended.reason}` : 'no alternative'
        }`
    )
    .join('\n');
  return `## ModelPulse stack — ${report.stack.name}

**${reportHeadline(report)}**${
    report.summary.monthlyCost !== null
      ? ` · estimated ${moneyLabel(report.summary.monthlyCost)}/month`
      : report.summary.withoutUsage === report.summary.models
        ? ' · no token volumes declared, so no monthly estimate'
        : ''
  }

| Model | Provider | Risk | Price in / out per 1M | Monthly |
|---|---|---|---|---|
${rows}

${report.warnings.length > 0 ? report.warnings.map((warning) => `> ${warning}`).join('\n>\n') : ''}

${fallbackLines ? `### Fallbacks\n\n${fallbackLines}\n` : ''}
_Measured or explicitly unknown — never estimated. [ModelPulse AI](https://aimodeldashboard.com/)_
`;
}

/** A minimal, honest badge. The colour names a risk; it never claims a quality score. */
export function renderStackBadge(report, { label = 'AI stack' } = {}) {
  const risk = report?.summary?.worstRisk ?? 'unknown';
  const colour = {
    down: '#ef4444',
    retired: '#f97316',
    deprecated: '#f59e0b',
    degraded: '#eab308',
    unverified: '#64748b',
    healthy: '#10b981',
    unknown: '#64748b'
  }[risk] ?? '#64748b';
  const value = risk === 'healthy' ? 'healthy' : riskLabel(risk).toLowerCase();
  const width = Math.max(150, label.length * 7 + value.length * 7 + 38);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${escapeXml(
    label
  )}: ${escapeXml(value)}">
  <title>${escapeXml(label)}: ${escapeXml(value)}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <rect width="${width}" height="20" rx="3" fill="#0b0f19"/>
  <rect x="${width - 70}" width="70" height="20" rx="3" fill="${colour}"/>
  <rect width="${width}" height="20" rx="3" fill="url(#s)"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${(width - 70) / 2}" y="14">${escapeXml(label)}</text>
    <text x="${width - 35}" y="14" font-weight="bold">${escapeXml(value)}</text>
  </g>
</svg>
`;
}

/** A JSON document a script can apply: one entry per model with a recommended replacement. */
export function buildFallbackPlan(report) {
  return {
    version: STACK_REPORT_VERSION,
    generatedAt: report?.generatedAt ?? new Date().toISOString(),
    stack: report?.stack?.name ?? 'My stack',
    models: (report?.models ?? []).map((model) => ({
      id: model.id,
      risk: model.risk,
      replacement: model.alternatives[0]?.id ?? null,
      replacementName: model.alternatives[0]?.name ?? null,
      reason: model.alternatives[0]?.reason ?? null
    })),
    fallbacks: report?.fallbacks ?? []
  };
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
