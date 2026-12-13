/**
 * Model Finder: turn intent into a shortlist.
 *
 * The ranking is built from published facts only — the work category, the published input price,
 * the context window, whether there is a free tier, and whether the model is still served. It
 * states the reason for every row and never claims a quality ordering, because the catalogue holds
 * no benchmark that would justify one.
 */

const TASK_ALIASES = {
  coding: ['coding'],
  code: ['coding'],
  chat: ['chat'],
  conversational: ['chat'],
  reasoning: ['reasoning', 'math'],
  math: ['reasoning', 'math'],
  vision: ['vision', 'multimodal'],
  multimodal: ['vision', 'multimodal'],
  image: ['image'],
  audio: ['audio'],
  speech: ['audio'],
  embedding: ['embedding'],
  embeddings: ['embedding'],
  rag: ['embedding', 'reasoning'],
  agents: ['coding', 'reasoning'],
  agent: ['coding', 'reasoning'],
  summarization: ['chat', 'reasoning'],
  translation: ['chat'],
  'long-context': ['chat', 'reasoning']
};

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

/**
 * @param {ReturnType<import('./stack.mjs').createCatalogueIndex>} index
 * @param {object} options
 * @param {string} [options.task]
 * @param {number|string} [options.budget] Max input price per million tokens, in USD.
 * @param {number|string} [options.context] Minimum context window in tokens.
 * @param {boolean} [options.freeOnly]
 * @param {string} [options.provider]
 * @param {number} [options.limit]
 */
export function findModels(index, { task = null, budget = null, context = null, freeOnly = false, provider = null, limit = 3 } = {}) {
  const wantedCategories = task ? TASK_ALIASES[String(task).toLowerCase()] ?? [String(task).toLowerCase()] : [];
  const maxPrice = numberOrNull(budget);
  const minContext = numberOrNull(context);
  const providerKey = provider ? String(provider).toLowerCase() : null;
  const cap = Math.max(1, Math.min(10, Number(limit) || 3));

  const scored = [];
  for (const entry of index.entries) {
    if (entry.lifecycle === 'retired' || entry.lifecycle === 'unverified') continue;
    if (providerKey && (entry.providerId ?? '').toLowerCase() !== providerKey && entry.provider.toLowerCase() !== providerKey) {
      continue;
    }
    if (freeOnly && entry.freeTier !== true) continue;
    if (maxPrice !== null) {
      // A model with no published price cannot be shown to fit a budget. It is excluded rather
      // than assumed cheap.
      if (entry.inputPerMillion === null || entry.inputPerMillion > maxPrice) continue;
    }
    if (minContext !== null && (entry.contextWindow === null || entry.contextWindow < minContext)) continue;
    if (wantedCategories.length > 0 && entry.category && !wantedCategories.includes(entry.category)) continue;

    let score = 0;
    const reasons = [];
    if (wantedCategories.length > 0 && entry.category && wantedCategories.includes(entry.category)) {
      score += 100;
      reasons.push(`${entry.category} work`);
    }
    if (entry.inputPerMillion !== null) {
      score += Math.max(0, 60 - entry.inputPerMillion);
      if (entry.outputPerMillion !== null) reasons.push(`$${entry.inputPerMillion.toFixed(2)} / $${entry.outputPerMillion.toFixed(2)} per 1M`);
    }
    if (entry.contextWindow !== null) {
      score += Math.min(30, entry.contextWindow / 20_000);
      if (minContext !== null) reasons.push(`${entry.contextWindow.toLocaleString('en-US')} context`);
    }
    if (entry.freeTier) {
      score += 15;
      reasons.push('free tier');
    }
    if (entry.lifecycle === 'active') score += 5;
    if (entry.lifecycle === 'deprecated') {
      score -= 40;
      reasons.push('deprecated');
    }

    scored.push({ entry, score, reasons });
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.entry.inputPerMillion ?? Number.POSITIVE_INFINITY) -
          (b.entry.inputPerMillion ?? Number.POSITIVE_INFINITY) ||
        a.entry.name.localeCompare(b.entry.name)
    )
    .slice(0, cap)
    .map(({ entry, reasons }) => ({
      id: entry.id,
      name: entry.name,
      provider: entry.provider,
      category: entry.category,
      lifecycle: entry.lifecycle,
      inputPerMillion: entry.inputPerMillion,
      outputPerMillion: entry.outputPerMillion,
      contextWindow: entry.contextWindow,
      freeTier: entry.freeTier,
      reason: reasons.length > 0 ? reasons.join(', ') : 'listed model'
    }));
}