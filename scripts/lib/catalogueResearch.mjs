/**
 * Catalogue research — how a vendor page becomes a verified catalogue fact.
 *
 * Pure except for `pageHash`, and deliberately so: the verification rules are the honesty
 * boundary, so they are separated from the network, the extractor and the file writes and pinned
 * by `catalogueResearch.test.mjs`.
 *
 * ## What this is for
 *
 * The intake drafts a row from what a registry published. OpenRouter publishes no parameter
 * count, no training cutoff, and often no exact output cap — and it never publishes the
 * publisher's own documentation. Those facts exist on the vendor's own pages. This module turns
 * a fetched page into facts only when the page says them in words that can be quoted back.
 *
 * ## What it will not do
 *
 * It never trusts the extractor's paraphrase. A candidate is accepted only when its quote is a
 * contiguous substring of the page text (after whitespace normalisation), when the value is
 * supported by that quote, and when the field is model-intrinsic and absent from the registry
 * reading. Anything else is recorded as a rejection with a reason, not asserted.
 *
 * Vendor rate limits and prices are kept in a separate part of the record and are never copied
 * onto a gateway row. The vendor sells its own API; the row is an OpenRouter listing, and its
 * limits and price are OpenRouter's.
 */
import { createHash } from 'node:crypto';

import { daysBetween, normaliseKey } from './catalogueIntake.mjs';

/** The fields research may fill. Server-side only; never a gateway offer term. */
export const INTRINSIC_FIELDS = [
  'contextWindow',
  'maxOutputTokens',
  'modality',
  'parameterSize',
  'knowledgeCutoff',
  'huggingFaceId',
  'releaseDate',
  'officialDocUrl'
];

/** Fields that can carry a source citation on the catalogue row. `officialDocUrl` is its own. */
export const PROVENANCED_FIELDS = new Set([
  'contextWindow',
  'maxOutputTokens',
  'modality',
  'parameterSize',
  'knowledgeCutoff',
  'huggingFaceId',
  'releaseDate'
]);

/** How a field is named to a reader. */
export const FIELD_LABELS = {
  contextWindow: 'Context window',
  maxOutputTokens: 'Max output tokens',
  modality: 'Modality',
  parameterSize: 'Parameters',
  knowledgeCutoff: 'Knowledge cutoff',
  huggingFaceId: 'Hugging Face id',
  releaseDate: 'Release date',
  officialDocUrl: 'Official documentation',
  vendorRateLimits: 'Vendor rate limits (direct API)',
  vendorPricing: 'Vendor price (direct API)'
};

/** A quote shorter than this is usually a label, not evidence. */
export const MIN_QUOTE_CHARS = 20;

/** A quote longer than this is a page dump, not a sentence a reader can check. */
export const MAX_QUOTE_CHARS = 600;

/**
 * The most vendor-direct tier/condition entries one record may keep.
 *
 * A vendor may publish a dozen conditions (standard, batch, cached, long-context, priority) and
 * the dossier is meant to be readable. The cap keeps one model's table dump from crowding out
 * every other model's research; entries past it are dropped and the drop is recorded.
 */
export const MAX_VENDOR_ENTRIES = 8;

/** Default page budget for one model (how many pages are actually fetched). */
export const DEFAULT_PAGE_LIMIT = 3;

/**
 * How many candidate URLs are planned for one model.
 *
 * This is deliberately larger than the page budget: a candidate can fail to fetch (a 404, a
 * client-rendered app shell), and a plan truncated at the budget would never reach the pages
 * behind it. Nothing beyond the page budget is fetched.
 */
export const DEFAULT_PLAN_LIMIT = 8;

/** Default model budget for one run. */
export const DEFAULT_MODEL_BUDGET = 6;

/** How long a record is trusted before the pages are read again. */
export const DEFAULT_REFRESH_DAYS = 30;

/** How soon a record that is still missing something is offered another reading. */
export const DEFAULT_GAP_RETRY_DAYS = 7;

/**
 * Vendors whose own pages this module knows how to find.
 *
 * `domains` is the authority boundary: a page on any other domain is at best `secondary`, and a
 * secondary source can never produce an applied fact. `docs` builds model-page candidates from
 * the registry slug; they are tried before search because a guessable official URL is stronger
 * evidence than a search result that has to be classified.
 *
 * This map is knowingly incomplete. A vendor without a profile gets no guessed domain and no
 * vendor-authority search result — it is recorded as `not-found` rather than researched from a
 * site nobody can prove the vendor owns.
 */
const VENDOR_PROFILES = [
  {
    prefixes: ['google'],
    providerId: 'google',
    vendorName: 'Google',
    domains: ['aistudio.google.com', 'ai.google.dev', 'deepmind.google', 'blog.google', 'cloud.google.com', 'developers.googleblog.com'],
    hfOrgs: ['google'],
    docs: (slug, dashed) => [
      `https://aistudio.google.com/docs/models/${slug}`,
      `https://deepmind.google/models/model-cards/${slug}/`,
      `https://deepmind.google/models/model-cards/${dashed}/`
    ]
  },
  {
    prefixes: ['anthropic'],
    providerId: 'anthropic',
    vendorName: 'Anthropic',
    domains: ['anthropic.com', 'claude.com', 'platform.claude.com', 'docs.anthropic.com'],
    hfOrgs: [],
    docs: (slug, dashed) => {
      const short = slug.replace(/^claude-/, '').replace(/\./g, '-');
      const shortDashed = dashed.replace(/^claude-/, '');
      return [
        `https://platform.claude.com/docs/en/models/${short}/overview`,
        `https://platform.claude.com/docs/en/models/${shortDashed}/overview`
      ];
    },
    fallbacks: () => ['https://docs.anthropic.com/en/docs/about-claude/models/overview']
  },
  {
    prefixes: ['openai'],
    providerId: 'openai',
    vendorName: 'OpenAI',
    domains: ['openai.com', 'platform.openai.com', 'help.openai.com'],
    hfOrgs: [],
    docs: (slug) => [
      `https://developers.openai.com/api/docs/models/${slug}`,
      `https://openai.com/index/${slug}/`
    ]
  },
  {
    prefixes: ['deepseek'],
    providerId: 'deepseek',
    vendorName: 'DeepSeek',
    domains: ['deepseek.com', 'api-docs.deepseek.com'],
    hfOrgs: ['deepseek-ai'],
    docs: () => [],
    pricing: ['https://api-docs.deepseek.com/quick_start/pricing'],
    fallbacks: () => ['https://api-docs.deepseek.com/']
  },
  {
    prefixes: ['qwen'],
    providerId: 'qwen',
    vendorName: 'Alibaba Qwen',
    domains: ['alibabacloud.com', 'qwen.ai', 'qwenlm.github.io', 'modelscope.cn'],
    hfOrgs: ['qwen'],
    docs: () => [],
    fallbacks: () => [
      'https://www.alibabacloud.com/help/en/model-studio/models',
      'https://qwen.ai/'
    ]
  },
  {
    prefixes: ['mistralai', 'mistral'],
    providerId: 'mistral',
    vendorName: 'Mistral AI',
    domains: ['mistral.ai', 'docs.mistral.ai'],
    hfOrgs: ['mistralai'],
    // The model pages follow the registry slug exactly: docs.mistral.ai/models/mistral-large-4-0
    // is Mistral Large 4's own page.
    docs: (slug) => [`https://docs.mistral.ai/models/${slug}`],
    fallbacks: () => [
      'https://docs.mistral.ai/getting-started/models/models_overview/',
      'https://mistral.ai/technology/'
    ]
  },
  {
    prefixes: ['meta-llama', 'meta'],
    providerId: 'openrouter',
    // Meta publishes weights but does not sell its own hosted API here, so there is no vendor
    // provider row to borrow a rate-limit or pricing URL from. The gateway's page is not Meta's.
    vendorProviderId: '',
    vendorName: 'Meta',
    domains: ['ai.meta.com', 'dev.meta.ai', 'developer.meta.com', 'llama.com', 'about.fb.com'],
    hfOrgs: ['meta-llama', 'facebook'],
    docs: (slug) => [`https://www.llama.com/models/${slug}/`],
    fallbacks: () => ['https://www.llama.com/']
  },
  {
    prefixes: ['x-ai', 'xai'],
    providerId: 'xai',
    vendorName: 'xAI',
    domains: ['x.ai', 'docs.x.ai'],
    hfOrgs: ['xai-org'],
    docs: (slug) => [`https://docs.x.ai/docs/models/${slug}`],
    fallbacks: () => ['https://docs.x.ai/developers/models']
  },
  {
    prefixes: ['cohere'],
    providerId: 'cohere',
    vendorName: 'Cohere',
    domains: ['cohere.com', 'docs.cohere.com'],
    hfOrgs: ['coherelabs', 'cohere'],
    docs: () => [],
    rateLimits: ['https://docs.cohere.com/docs/rate-limits'],
    fallbacks: () => ['https://docs.cohere.com/docs/models']
  },
  {
    prefixes: ['microsoft'],
    providerId: 'microsoft',
    vendorName: 'Microsoft',
    domains: ['microsoft.com', 'learn.microsoft.com', 'azure.microsoft.com'],
    hfOrgs: ['microsoft'],
    docs: () => [],
    fallbacks: () => [
      'https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/models-featured',
      'https://azure.microsoft.com/en-us/products/ai-foundry'
    ]
  },
  {
    prefixes: ['nvidia'],
    providerId: 'nvidia_nim',
    vendorName: 'NVIDIA',
    domains: ['nvidia.com', 'build.nvidia.com', 'docs.nvidia.com'],
    hfOrgs: ['nvidia'],
    docs: (slug) => [`https://build.nvidia.com/${slug}`],
    fallbacks: () => ['https://docs.nvidia.com/nim/index.html']
  },
  {
    prefixes: ['baidu'],
    providerId: 'baidu_qianfan',
    vendorName: 'Baidu',
    domains: ['baidu.com', 'cloud.baidu.com', 'ernie.baidu.com', 'yiyan.baidu.com'],
    hfOrgs: ['baidu'],
    // ERNIE's documentation is served from a region-gated console; no model page has been read
    // that could be trusted as this model's own, so the generic pages are last, not first.
    docs: () => [],
    fallbacks: () => [
      'https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Fm2vrveyu',
      'https://ernie.baidu.com/'
    ]
  },
  {
    prefixes: ['moonshotai', 'moonshot'],
    providerId: 'moonshot',
    vendorName: 'Moonshot AI',
    domains: ['moonshot.ai', 'moonshot.cn', 'platform.moonshot.ai', 'kimi.com', 'platform.kimi.ai', 'kimi.ai'],
    hfOrgs: ['moonshotai'],
    // Kimi's own platform publishes a quickstart page per model:
    // platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart. The page names itself after the model.
    docs: (slug, dashed) => [`https://platform.kimi.ai/docs/guide/${dashed}-quickstart`],
    fallbacks: () => [
      'https://platform.moonshot.ai/docs/pricing/chat',
      'https://platform.moonshot.ai/docs'
    ]
  },
  {
    prefixes: ['minimax'],
    providerId: 'minimax',
    vendorName: 'MiniMax',
    domains: ['minimax.io', 'www.minimax.io', 'platform.minimaxi.com', 'minimax.cn', 'platform.minimax.cn'],
    hfOrgs: ['minimaxai', 'minimax'],
    docs: () => [],
    pricing: ['https://platform.minimax.cn/docs/pricing/overview'],
    fallbacks: () => [
      'https://platform.minimax.cn/docs/faq/models',
      'https://www.minimax.io/'
    ]
  },
  {
    prefixes: ['z-ai', 'zhipu'],
    providerId: 'z_ai',
    vendorName: 'Z.ai',
    domains: ['z.ai', 'docs.z.ai', 'chat.z.ai', 'zhipuai.cn', 'open.bigmodel.cn'],
    hfOrgs: ['zai-org', 'thudm'],
    // Z.ai keeps a guide per model, under a path that follows the model's kind: GLM-5.3-Flash
    // lives under /guides/vlm/, GLM-5.3 under /guides/llm/. A registry listing that appends a
    // legal-variant marker ("...-legal") names no page of its own, so the base model's page is
    // planned as well and the quote still has to name the model before a fact is applied.
    docs: (slug) => {
      const variants = [slug];
      if (slug.endsWith('-legal')) variants.push(slug.slice(0, -'-legal'.length));
      return variants.map((variant) => (variant.includes('flash')
        ? `https://docs.z.ai/guides/vlm/${variant}`
        : `https://docs.z.ai/guides/llm/${variant}`));
    },
    fallbacks: () => [
      'https://docs.z.ai/guides/overview/pricing',
      'https://docs.z.ai/devpack/overview'
    ]
  },
  {
    prefixes: ['tencent'],
    providerId: 'tencent_hunyuan',
    vendorName: 'Tencent',
    domains: ['tencent.com', 'cloud.tencent.com', 'hunyuan.tencent.com'],
    hfOrgs: ['tencent'],
    docs: () => [],
    fallbacks: () => [
      'https://cloud.tencent.com/document/product/1729',
      'https://hunyuan.tencent.com/'
    ]
  },
  {
    prefixes: ['liquid'],
    providerId: 'openrouter',
    vendorProviderId: '',
    vendorName: 'Liquid AI',
    domains: ['liquid.ai', 'docs.liquid.ai'],
    hfOrgs: ['liquidai'],
    // Liquid writes its model pages without the hyphen after "lfm". The version's dot is not
    // consistent between pages (lfm3-1.7b keeps it, lfm25-24b-a2b drops it), so both spellings
    // are planned; only one of them exists. Its Hugging Face repositories use the same name in
    // upper case and keep the dot: LiquidAI/LFM3-1.7B, LiquidAI/LFM2.5-24B-A2B.
    docs: (slug) => {
      const base = slug.replace(/^lfm-/, 'lfm');
      return [
        `https://docs.liquid.ai/lfm/models/${base}`,
        `https://docs.liquid.ai/lfm/models/${base.replace(/\./g, '')}`
      ];
    },
    hfRepos: (slug) => [`liquidai/${slug.replace(/^lfm-/, 'LFM').toUpperCase()}`],
    fallbacks: () => [
      'https://docs.liquid.ai/lfm/models/complete-library',
      'https://www.liquid.ai/'
    ]
  },
  {
    prefixes: ['stepfun'],
    providerId: 'stepfun',
    vendorName: 'StepFun',
    domains: ['stepfun.com', 'platform.stepfun.com'],
    hfOrgs: ['stepfun-ai'],
    docs: () => [],
    fallbacks: () => [
      'https://platform.stepfun.com/docs/overview/concept',
      'https://www.stepfun.com/'
    ]
  },
  {
    prefixes: ['baichuan'],
    providerId: 'baichuan',
    vendorName: 'Baichuan',
    domains: ['baichuan-ai.com', 'platform.baichuan-ai.com'],
    hfOrgs: ['baichuan-inc'],
    docs: () => [],
    fallbacks: () => [
      'https://platform.baichuan-ai.com/docs',
      'https://www.baichuan-ai.com/'
    ]
  },
  {
    prefixes: ['inclusionai', 'inclusion'],
    providerId: 'inclusionai',
    vendorProviderId: '',
    vendorName: 'inclusionAI (Ant Ling)',
    domains: ['ant-ling.com', 'antgroup.com'],
    hfOrgs: ['inclusionAI'],
    // One page covers every Ling model, each under its own anchor:
    // developer.ant-ling.com/en/docs/models/ling#ling-31-flash (the dot in the version is dropped
    // in the anchor). A fragment is not sent to the server, so this is the same page either way.
    docs: (slug) => [`https://developer.ant-ling.com/en/docs/models/ling#${slug.replace(/\./g, '')}`],
    pricing: ['https://developer.ant-ling.com/en/docs/models/price/']
  },
  {
    prefixes: ['moondream'],
    providerId: 'moondream',
    vendorProviderId: '',
    vendorName: 'Moondream',
    domains: ['moondream.ai', 'm87labs.com'],
    hfOrgs: ['moondream'],
    docs: (slug) => [
      slug.startsWith('moondream3.1')
        ? 'https://moondream.ai/blog/moondream-3-1-beyond-benchmarks'
        : 'https://moondream.ai/blog/moondream-3-preview'
    ],
    pricing: ['https://moondream.ai/pricing']
  },
  {
    prefixes: ['thinkingmachines'],
    providerId: 'thinkingmachines',
    vendorProviderId: '',
    vendorName: 'Thinking Machines Lab',
    domains: ['thinkingmachines.ai'],
    hfOrgs: ['thinkingmachines'],
    docs: (slug) => [
      slug.startsWith('inkling-2')
        ? 'https://thinkingmachines.ai/news/inkling-2-small/'
        : 'https://thinkingmachines.ai/inkling/'
    ]
  },
  {
    prefixes: ['reflection'],
    providerId: 'reflection',
    vendorProviderId: '',
    vendorName: 'Reflection AI',
    domains: ['reflection.ai', 'developers.reflection.ai'],
    hfOrgs: ['reflection'],
    docs: (slug) => [
      slug.startsWith('beam')
        ? 'https://reflection.ai/beam-model-card'
        : 'https://reflection.ai/'
    ]
  },
  {
    prefixes: ['nex-agi', 'nexagi'],
    providerId: 'nex-agi',
    vendorProviderId: '',
    vendorName: 'Nex AGI',
    domains: ['nex-agi.com'],
    hfOrgs: ['nex-agi'],
    docs: () => ['https://nex-agi.com/']
  },
  {
    prefixes: ['prism-ml', 'prismml'],
    providerId: 'prism-ml',
    vendorProviderId: '',
    vendorName: 'PrismML',
    domains: ['prismml.com', 'docs.prismml.com'],
    hfOrgs: ['prism-ml'],
    docs: (slug) => [
      slug.includes('9b')
        ? 'https://docs.prismml.com/models/bonsai-2-9b'
        : 'https://docs.prismml.com/get-started/introduction'
    ]
  },
  {
    prefixes: ['ricursiveai'],
    providerId: 'ricursiveai',
    vendorProviderId: '',
    vendorName: 'Ricursive Intelligence',
    domains: ['ricursive.com'],
    hfOrgs: ['ricursiveAI'],
    docs: () => ['https://www.ricursive.com/']
  },
  {
    prefixes: ['recursive'],
    providerId: 'recursive',
    vendorProviderId: '',
    vendorName: 'Recursive',
    domains: ['recursive.com', 'docs.recursive.com'],
    hfOrgs: ['RecursiveSI'],
    docs: () => ['https://recursive.com/updates/introducing-recursive-flint']
  },
  {
    prefixes: ['elorian'],
    providerId: 'elorian',
    vendorProviderId: '',
    vendorName: 'Elorian',
    domains: ['elorian.ai', 'platform.elorian.ai'],
    hfOrgs: [],
    docs: () => ['https://elorian.ai/blog/introducing-glimpse']
  },
  {
    prefixes: ['particle-ai', 'particleai'],
    providerId: 'particle',
    vendorProviderId: '',
    vendorName: 'Particle AI',
    domains: ['particle.ai', 'docs.particle.ai', 'status.particle.ai'],
    hfOrgs: [],
    docs: () => ['https://docs.particle.ai/models'],
    pricing: ['https://docs.particle.ai/usage-billing']
  },
  {
    prefixes: ['scaledown'],
    providerId: 'scaledown',
    vendorProviderId: '',
    vendorName: 'ScaleDown',
    domains: ['scaledown.ai', 'docs.scaledown.ai'],
    hfOrgs: [],
    docs: (slug) => [
      slug.startsWith('summarize')
        ? 'https://docs.scaledown.ai/api-reference/summarize-overview'
        : 'https://docs.scaledown.ai/api-reference/extract-overview'
    ],
    pricing: ['https://scaledown.ai/']
  },
  {
    prefixes: ['unbiased', '~unbiased'],
    providerId: 'unbiased',
    vendorProviderId: '',
    vendorName: 'Unbiased',
    domains: ['unbiased.ai', 'api.unbiased.ai'],
    hfOrgs: [],
    docs: () => ['https://unbiased.ai/model-card/'],
    pricing: ['https://unbiased.ai/pricing/']
  },
  {
    prefixes: ['motif-technologies', 'motif'],
    providerId: 'motif',
    vendorProviderId: '',
    vendorName: 'Motif Technologies',
    domains: ['motiftechnologies.com'],
    hfOrgs: ['Motif-Technologies'],
    docs: () => ['https://motiftechnologies.com/']
  },
  {
    // KT (Korea Telecom). Its own Token Factory publishes the model's parameters, its context
    // length, its release date AND its prices on ONE page, so the profile names that page as
    // both a docs page and a pricing page: the page is read once and carries both kinds.
    // The domains were added only after the pages themselves were read.
    prefixes: ['kt'],
    providerId: 'kt',
    vendorProviderId: '',
    vendorName: 'KT',
    domains: ['kt.com', 'tokenfactory.kt.com', 'kode.kt.com', 'enterprise.kt.com'],
    hfOrgs: [],
    docs: (slug) => [`https://tokenfactory.kt.com/models/kt/${slug}`],
    pricing: (slug) => [`https://tokenfactory.kt.com/models/kt/${slug}`]
  }
];

/** The vendor profile for a registry id, or null when the publisher is not known. */
export function profileFor(registryId) {
  const prefix = String(registryId ?? '').split('/')[0].toLowerCase();
  return VENDOR_PROFILES.find((profile) => profile.prefixes.includes(prefix)) ?? null;
}

/** The model slug part of a registry id, without the `:free` offer suffix. */
export function modelSlug(registryId) {
  return String(registryId ?? '')
    .replace(/^.*\//, '')
    .replace(/:[a-z0-9-]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Which authority a URL has, relative to a vendor profile.
 *
 * A vendor-country page on the vendor's own domain is `vendor`. A Hugging Face card is `vendor`
 * only when its namespace is one of the vendor's known organisations; anyone can upload a model
 * card, so a random Hugging Face repository is not the publisher's statement. Everything else is
 * `secondary` and can never be applied.
 */
export function sourceAuthorityForUrl(url, profile) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return 'secondary';
  }
  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.replace(/^\/+/, '').split('/');
  if (profile) {
    const owned = profile.domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
    if (owned) return 'vendor';
    if (host === 'huggingface.co' && path.length >= 2) {
      const org = path[0].toLowerCase();
      if (profile.hfOrgs.some((known) => known.toLowerCase() === org)) return 'vendor';
    }
  }
  return 'secondary';
}

/** What kind of page a URL is, for display and for the rate-limit/price separation rule. */
export function sourceKindForUrl(url, profile) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return 'docs';
  }
  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();
  if (host === 'huggingface.co') return 'hugging-face';
  if (profile && (path.includes('rate-limit') || path.includes('rate_limit'))) return 'rate-limits';
  if (profile && (path.includes('pricing') || path.includes('price'))) return 'pricing';
  if (path.includes('model-card') || path.includes('model_card')) return 'model-card';
  return 'docs';
}

/**
 * Does a fetched page serve this kind?
 *
 * A page can serve more than one role: KT's own model page publishes the model's parameters AND
 * its prices, so it is read as a docs page and as a pricing page at the same time. The planner
 * records every kind a page was asked for; a claim may be read from the page when the page's
 * kinds include the kind the claim needs. A page with a single kind behaves exactly as before.
 */
export function pageHasKind(page, kind) {
  if (!page) return false;
  const kinds = Array.isArray(page.kinds) ? page.kinds.filter(Boolean) : [];
  if (kinds.length > 0) return kinds.includes(kind);
  return page.kind === kind;
}

/** A profile list that may be written as a plain array or as a function of the model slug. */
function profilePages(value, slug, dashed) {
  if (typeof value === 'function') return value(slug, dashed) ?? [];
  return Array.isArray(value) ? value : [];
}

/**
 * The pages to try for one model, in order of preference.
 *
 * The ordering follows what each page can establish. Every model-page candidate comes first,
 * because a page about this exact model is the strongest source for its intrinsic facts and a
 * guessed URL can legitimately be a 404. The publisher's Hugging Face card comes next, then the
 * vendor's rate-limit and price pages (separate goals, and the only pages allowed to state a
 * vendor's own numbers), and only then the vendor's generic pages, which may mention the model
 * but say little that is specific to it.
 *
 * `limit` is the size of the PLAN, not the page budget. The research run fetches its page budget
 * from this list, so a candidate that cannot be read (a 404, a client-rendered app shell) must
 * not stop the candidates behind it from being tried — and a generic page that succeeds must not
 * crowd out the model's own page.
 *
 * A page may serve more than one role. KT's own model page publishes the model's parameters AND
 * its prices, so the profile names it as both a docs page and a pricing page: the page is fetched
 * once and carries both kinds, rather than being fetched twice or having one of its claims
 * refused.
 */
export function planSourceRequests({ registryId, profile, providerPages = {}, limit = DEFAULT_PLAN_LIMIT }) {
  const slug = modelSlug(registryId);
  const dashed = slug.replace(/\./g, '-');
  const kindsByUrl = new Map();
  const add = (url, kind) => {
    const key = String(url).replace(/\/+$/, '');
    if (!key) return;
    const kinds = kindsByUrl.get(key) ?? new Set();
    kinds.add(kind ?? sourceKindForUrl(key, profile));
    kindsByUrl.set(key, kinds);
  };
  const addAll = (urls, kind) => {
    for (const url of urls ?? []) add(url, kind);
  };

  if (profile) {
    // 1. The model's own page(s). A profile may list several candidates because the publisher
    //    renames its model pages (a dotted slug, a dashed model card) or keeps an older path.
    addAll(profilePages(profile.docs, slug, dashed), 'docs');
    // 2. The publisher's own Hugging Face card. A profile may name its repositories explicitly
    //    when the publisher's repo name is not the registry slug (Liquid writes LFM3-1.7B).
    const repos = typeof profile.hfRepos === 'function'
      ? profile.hfRepos(slug, dashed)
      : profile.hfOrgs.map((org) => `${org}/${slug}`);
    for (const repo of repos ?? []) add(`https://huggingface.co/${repo}`, 'hugging-face');
    // `PROVIDERS` describes the vendor, not the gateway. Never lend a gateway's rate page to a
    // publisher that merely happens to serve through it.
    const vendorProviderId = profile.vendorProviderId !== undefined
      ? profile.vendorProviderId
      : profile.providerId;
    const vendorPages = vendorProviderId && providerPages.providerId === vendorProviderId
      ? providerPages
      : {};
    // 3. Rate limits. A vendor that is not in the provider catalogue can still publish its own,
    //    and the kind is stated rather than guessed from the path.
    if (vendorPages.rateLimitsUrl) add(vendorPages.rateLimitsUrl, 'rate-limits');
    addAll(profilePages(profile.rateLimits, slug, dashed), 'rate-limits');
    // 4. Prices, the only pages a vendor-direct price may be read from.
    if (vendorPages.officialPricingUrl) add(vendorPages.officialPricingUrl, 'pricing');
    addAll(profilePages(profile.pricing, slug, dashed), 'pricing');
    // 5. The vendor's generic pages, last: they may mention the family but rarely state the
    //    model's own numbers, and their kind is guessed from the URL.
    addAll(profilePages(profile.fallbacks, slug, dashed));
  }

  return [...kindsByUrl.entries()]
    .slice(0, limit)
    .map(([url, kinds]) => ({
      url,
      kind: [...kinds][0],
      kinds: [...kinds],
      authority: sourceAuthorityForUrl(url, profile)
    }));
}

/**
 * Search results that are worth fetching.
 *
 * A result is kept only when its authority is not `secondary`, or when it is a Hugging Face URL
 * at all — that one is fetched and stored as `secondary` only if the model card itself is needed
 * for a quote, never used to apply a fact.
 */
export function filterSearchResults(results, profile, limit = 2) {
  const kept = [];
  const seen = new Set();
  for (const result of results ?? []) {
    const url = String(result?.url ?? '');
    if (!/^https?:\/\//i.test(url) || seen.has(url)) continue;
    seen.add(url);
    const authority = sourceAuthorityForUrl(url, profile);
    if (authority !== 'vendor' && !/^https?:\/\/huggingface\.co\//i.test(url)) continue;
    kept.push({
      url,
      title: result.title ?? '',
      kind: sourceKindForUrl(url, profile),
      authority
    });
    if (kept.length >= limit) break;
  }
  return kept;
}

/** Whitespace-normalised page text. Every quote check runs against this form. */
export function normalisePageText(raw) {
  return String(raw ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** One-line form used for quote search, so a line break cannot hide a real quotation. */
export function squash(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

/** A SHA-256 of the normalised page text, for reproducibility. */
export function pageHash(text) {
  return createHash('sha256').update(String(text ?? ''), 'utf8').digest('hex');
}

function stripWrappingQuotes(text) {
  return String(text ?? '')
    .replace(/^[\s"'`“”‘’]+/, '')
    .replace(/[\s"'`“”‘’]+$/, '');
}

/**
 * Find a candidate quote in the page, as a contiguous substring.
 *
 * The returned string is the PAGE's text, not the extractor's, so the stored quote is exactly
 * what a reader will see. Case-insensitive matching still returns the page's casing. A quote that
 * only matches after paraphrasing, reordering or correcting a number returns null.
 */
export function findQuote(candidate, pageText, {
  minChars = MIN_QUOTE_CHARS,
  maxChars = MAX_QUOTE_CHARS,
  expand = false,
  modelName = ''
} = {}) {
  const needle = squash(stripWrappingQuotes(candidate));
  if (needle.length < minChars) return null;
  const haystack = squash(pageText);
  if (haystack.length === 0) return null;

  let index = haystack.indexOf(needle);
  if (index === -1) index = haystack.toLowerCase().indexOf(needle.toLowerCase());
  if (index === -1) {
    return expand ? expandQuoteSpan(needle, haystack, { minChars, maxChars, modelName }) : null;
  }

  const quote = haystack.slice(index, index + needle.length);
  if (quote.length < minChars || quote.length > maxChars) return null;
  return { quote, index };
}

function allIndexes(haystack, needle, limit = 24) {
  const found = [];
  if (!needle) return found;
  let index = haystack.indexOf(needle);
  while (index !== -1 && found.length < limit) {
    found.push(index);
    index = haystack.indexOf(needle, index + 1);
  }
  return found;
}

/**
 * Rebuild a quote the extractor abbreviated.
 *
 * An extractor often returns the first and last cells of a table passage and silently drops a
 * column heading in between (for example "Base tokens" without "Prompt caching"). That quote is
 * not a substring, but the passage the model meant is: anchor its opening and closing words in
 * the page and return the real text between them. The result is still an exact page substring —
 * nothing is synthesized — and it is capped at the same 600 characters the validator enforces.
 * A span that never names the model is rejected by the caller on a multi-model page, so this
 * cannot silently lend one model's row to another.
 */
export function expandQuoteSpan(candidate, pageText, {
  minChars = MIN_QUOTE_CHARS,
  maxChars = MAX_QUOTE_CHARS,
  modelName = ''
} = {}) {
  const haystack = squash(pageText);
  const needle = squash(stripWrappingQuotes(candidate));
  if (needle.length < minChars || haystack.length === 0) return null;

  const words = needle.split(' ');
  const anchors = [];
  for (const count of [8, 5, 3]) {
    if (words.length < count * 2) continue;
    anchors.push({
      head: words.slice(0, count).join(' '),
      tail: words.slice(-count).join(' ')
    });
  }
  if (anchors.length === 0) {
    const half = Math.max(1, Math.floor(words.length / 2));
    anchors.push({
      head: words.slice(0, half).join(' '),
      tail: words.slice(-half).join(' ')
    });
  }

  const lower = haystack.toLowerCase();
  const name = squash(modelName).toLowerCase();
  let best = null;
  for (const { head, tail } of anchors) {
    const headNeedle = head.toLowerCase();
    const tailNeedle = tail.toLowerCase();
    if (!headNeedle || !tailNeedle || headNeedle === tailNeedle) continue;
    const starts = allIndexes(lower, headNeedle);
    const ends = allIndexes(lower, tailNeedle);
    for (const start of starts) {
      for (const end of ends) {
        if (end < start) continue;
        const stop = end + tailNeedle.length;
        const length = stop - start;
        if (length < minChars || length > maxChars) continue;
        const quote = haystack.slice(start, stop).trim();
        if (quote.length < minChars || quote.length > maxChars) continue;
        const unnamed = name && !quote.toLowerCase().includes(name) ? 1 : 0;
        const score = unnamed * 1e9 + quote.length;
        if (!best || score < best.score) best = { quote, index: start, score };
      }
    }
  }
  return best ? { quote: best.quote, index: best.index } : null;
}

/** Token counts a page text states, with K/M/B and their word forms. */
export function tokenCandidates(text) {
  const values = new Set();
  const source = squash(text).replace(/[,_]/g, '');
  const units = {
    k: 1e3,
    thousand: 1e3,
    m: 1e6,
    million: 1e6,
    b: 1e9,
    billion: 1e9
  };
  for (const match of source.matchAll(/(\d+(?:\.\d+)?)\s*(k|m|b|thousand|million|billion)\b/gi)) {
    values.add(Math.round(Number(match[1]) * units[match[2].toLowerCase()]));
  }
  // Plain counts, but not years or version fragments: the caller only asks about token values,
  // which are all well above 1,000. The regex still records them so an exact "1048576" works.
  for (const match of source.matchAll(/\b(\d{3,})\b/g)) {
    values.add(Number(match[1]));
  }
  return values;
}

/**
 * Does the quote support a token count?
 *
 * Exact counts are exact. A rounded K/M/B figure also supports its binary equivalent, because
 * vendor pages routinely write 1M where the API reports 1,048,576 — a conversion, not a new
 * number. Nothing else is accepted.
 */
export function tokenCountSupportedByQuote(value, quote) {
  const target = Number(value);
  if (!Number.isFinite(target) || target <= 0) return false;
  const candidates = tokenCandidates(quote);
  if (candidates.has(target)) return true;
  for (const candidate of candidates) {
    for (const [power, unit] of [[1, 1024], [2, 1024 ** 2], [3, 1024 ** 3]]) {
      if (candidate % (power === 1 ? 1e3 : power === 2 ? 1e6 : 1e9) !== 0) continue;
      const rounded = candidate / (power === 1 ? 1e3 : power === 2 ? 1e6 : 1e9);
      if (rounded === Math.round(rounded) && target === rounded * unit) return true;
    }
  }
  return false;
}

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];
const MONTH_ABBREVIATIONS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec'
];

/** Does the quote state this `YYYY-MM` or `YYYY-MM-DD` date? */
export function dateSupportedByQuote(value, quote) {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(value ?? ''));
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = match[3] ? Number(match[3]) : null;
  if (month < 1 || month > 12) return false;

  const text = squash(quote).toLowerCase();
  if (!new RegExp(`\\b${year}\\b`).test(text)) return false;
  // A publisher may print the date in ISO form — KT's own model page writes "출시일2026-10-29".
  // The literal date states the month and the year exactly, so it is read as stated.
  const isoMonth = `${year}-${String(month).padStart(2, '0')}`;
  const isoDay = `${isoMonth}-${String(day).padStart(2, '0')}`;
  if (day !== null && text.includes(isoDay)) return true;
  if (day === null && text.includes(isoMonth)) return true;
  const monthName = MONTHS[month - 1];
  const abbreviation = MONTH_ABBREVIATIONS[month - 1];
  const monthNames = [monthName, abbreviation].filter(Boolean);
  const hasMonth = monthNames.some((name) => new RegExp(`\\b${name}\\b`).test(text));
  if (!hasMonth) return false;
  if (day !== null) {
    return new RegExp(`\\b0?${day}(?:st|nd|rd|th)?\\b`).test(text)
      || new RegExp(`\\b${year}-0?${month}-0?${day}\\b`).test(text);
  }
  return true;
}

/**
 * The modality words a quote may use.
 *
 * A publisher writes its modalities in its own language: KT's model page says "입력: text.
 * 출력: text.", so the Korean word for input and output has to be understood too.
 */
const MODALITY_WORDS = {
  text: ['text', 'string', 'strings', 'language', '텍스트', '문자열'],
  image: ['image', 'images', 'vision', 'visual', '이미지', '비전'],
  audio: ['audio', 'speech', 'sound', '오디오', '음성', '음향'],
  video: ['video', 'videos', '비디오', '영상'],
  file: ['file', 'files', 'pdf', 'document', 'documents', '파일', '문서'],
  code: ['code', 'source code', '코드', '소스코드']
};

/** Does the quote name every input and output modality in an `inputs->outputs` value? */
export function modalitySupportedByQuote(value, quote) {
  const parts = String(value ?? '').toLowerCase().split('->');
  if (parts.length !== 2) return false;
  const text = squash(quote).toLowerCase();
  return parts.every((side) => {
    const tokens = side.split('+').map((token) => token.trim()).filter(Boolean);
    if (tokens.length === 0) return false;
    return tokens.every((token) => {
      const words = MODALITY_WORDS[token] ?? [token];
      return words.some((word) => text.includes(word));
    });
  });
}

/** Does the quote state each parameter count in a value such as "120B total (12B active)"? */
export function parameterSupportedByQuote(value, quote) {
  const numbers = tokenCandidates(value);
  if (numbers.size === 0) return false;
  const quoted = tokenCandidates(quote);
  for (const number of numbers) {
    if (!quoted.has(number)) {
      // A parameter count written as a decimal ("1.7B") still has to match its own figure.
      const decimals = Number(String(number));
      if (![...quoted].some((candidate) => candidate === decimals)) return false;
    }
  }
  return true;
}

/** Does the quote contain a Hugging Face repository id, with or without its URL? */
export function hfIdSupportedByQuote(value, quote) {
  const id = String(value ?? '')
    .toLowerCase()
    .replace(/^https?:\/\/huggingface\.co\//, '')
    .replace(/\/+$/, '');
  if (!id.includes('/')) return false;
  const text = squash(quote).toLowerCase();
  return text.includes(id);
}

/** Does a numeric quantity (RPM, TPM, USD) appear in the quote exactly? */
export function numberSupportedByQuote(value, quote) {
  const target = Number(value);
  if (!Number.isFinite(target)) return false;
  const quoted = squash(quote).replace(/[,_]/g, '');
  const candidates = [...quoted.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  return candidates.some((candidate) => candidate === target);
}

/**
 * Words a quote must contain for the field it is offered for.
 *
 * A quote that states the right number for the wrong field is the most common way a reading
 * goes wrong: "Released November 2026" read as a knowledge cutoff, "65,536 output tokens" read
 * as the context window. The label is what tells a human which fact they are looking at, so the
 * quote has to carry it too.
 *
 * A publisher may write the label in its own language, so the Korean wording is understood as
 * well: KT's model page writes "컨텍스트 길이" (context length), "파라미터" (parameters),
 * "출시일" (release date), "입력" and "출력" (input and output).
 */
const FIELD_LABEL_WORDS = {
  contextWindow: /\b(context\w*|window|input token|token limit)\b|컨텍스트|입력\s*토큰/i,
  maxOutputTokens: /\b(output|completion|generation|response)\b|출력|완성|생성/i,
  knowledgeCutoff: /\b(cut[- ]?off|training data|knowledge)\b|지식|학습\s*데이터/i,
  releaseDate: /\b(releas|launch|announc|publish|available|debut|introduc)\w*\b|출시|공개/i,
  parameterSize: /\b(param\w*|weights?|model size)\b|파라미터|가중치/i,
  modality: /\b(input|output|modality|support)\w*\b|입력|출력|모달리티/i
};

/** Does the quote name the field it is offered for? */
export function quoteLabelsField(field, quote) {
  const pattern = FIELD_LABEL_WORDS[field];
  if (!pattern) return true;
  return pattern.test(String(quote ?? ''));
}

/**
 * Is this value supported by this quote for this field?
 *
 * This is the gate the extractor cannot talk its way past. The extractor may convert "1M" to
 * 1048576 and "Jun 2026" to 2026-06; that is representation. It may not supply a number the page
 * does not contain, a date it does not state, a modality it does not name, or a value under the
 * wrong heading.
 */
export function valueSupportedByQuote(field, value, quote) {
  if (!quoteLabelsField(field, quote)) return false;
  switch (field) {
    case 'contextWindow':
    case 'maxOutputTokens':
      return tokenCountSupportedByQuote(value, quote);
    case 'knowledgeCutoff':
    case 'releaseDate':
      return dateSupportedByQuote(value, quote);
    case 'modality':
      return modalitySupportedByQuote(value, quote);
    case 'parameterSize':
      return parameterSupportedByQuote(value, quote);
    case 'huggingFaceId':
      return hfIdSupportedByQuote(value, quote);
    case 'officialDocUrl':
      return /^https?:\/\//i.test(String(value ?? ''));
    default:
      return false;
  }
}

/** Is this field already stated by the row, so research must not overwrite it? */
export function fieldPresent(model, field) {
  if (field === 'officialDocUrl') return typeof model?.officialDocUrl === 'string' && model.officialDocUrl !== '';
  const value = model?.[field];
  return value !== undefined && value !== null && value !== '';
}

/**
 * Did the REGISTRY publish this field?
 *
 * The answer comes from `registryMissing`, not from the row's current values. The row changes —
 * research fills fields in it — while the registry reading does not, and the rule "research may
 * only fill what the registry left empty" is about the reading. Reading the row instead would
 * make a second pass treat its own earlier work as a registry value and drop the citation that
 * produced it.
 */
export function registryPublished(row, field) {
  const registryMissing = row?.registryMissing;
  if (!Array.isArray(registryMissing)) {
    // An older row without the split: fall back to what the row states.
    return fieldPresent(row?.model, field);
  }
  if (field === 'officialDocUrl') return false;
  return !registryMissing.includes(field);
}

/** Fields research may apply to this row: intrinsic, and not already published by the registry. */
export function applicableFieldsFor(row) {
  return INTRINSIC_FIELDS.filter((field) => !registryPublished(row, field));
}

/** Whether a quote names the model? Used to stop a generic multi-model table being mined blind. */
export function quoteNamesModel(quote, modelName, { allowFamily = false } = {}) {
  const wanted = normaliseModelName(stripVariantSuffix(modelName));
  const page = normaliseModelName(quote);
  if (!wanted) return true;
  if (page.includes(wanted)) return true;
  if (!allowFamily) return false;
  const family = modelFamilyToken(stripVariantSuffix(modelName));
  return family.length >= 3 && page.includes(family);
}

// --------------------------------------------------------------------------
// reading a vendor's price table
// --------------------------------------------------------------------------
//
// A price table is a grid: the page prints a header row and this model's row, and the cells
// line up. When the quoted passage holds both, the columns can be read without guessing —
// every label is the page's own wording and every number is the page's own cell. That is how a
// cache price the extractor skipped is recovered ("5m writes" is a cache write, "Hits and
// refreshes" is a cache read) and how a price filed under the wrong column is corrected.
//
// The rules are deliberately strict, because a wrong pairing would publish a price the page
// never said:
//   * only the TRAILING labels are paired with the TRAILING numbers, so a group heading
//     ("Base tokens", "Start tier") is never mistaken for a value column;
//   * every paired label must be one this module understands, or nothing is read at all;
//   * a label that only says "cache" without saying which kind is not read.

/** A money cell: an optional currency, a number, and an optional per-unit suffix. */
const MONEY_CELL = /^(?:[A-Za-z$€£¥₹]{1,3}\s*)?\d[\d,]*(?:\.\d+)?(?:\s*\/\s*[A-Za-z0-9][A-Za-z0-9 .]*)?$/;

/**
 * The number in one price cell, or null when the cell is not a price.
 *
 * "5m writes" is a label, not the number five — a cell only counts as a price when the number
 * is the whole cell apart from a currency and a per-unit suffix.
 */
export function parseMoneyCell(cell) {
  const text = squash(cell ?? '');
  if (!text || !MONEY_CELL.test(text)) return null;
  const cleaned = text.replace(/[^\d.]/g, '').replace(/,/g, '');
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/**
 * Does a price condition name a cache operation at all?
 *
 * "Input (uncached)" is the model's ordinary input price — the word "uncached" contains
 * "cache", and a price under that heading is not a cache rate. The Korean wording is understood
 * as well: "캐시 미사용" (cache unused) is the ordinary input price, while "캐시 읽기" and
 * "캐시 쓰기" are cache rates.
 */
export function mentionsCacheCondition(condition) {
  const text = squash(condition ?? '').toLowerCase();
  if (!text) return false;
  if (/\buncached\b/.test(text) || /캐시\s*미사용|미캐시/.test(text)) return false;
  return /cache|hit|write|read/.test(text) || /캐시|적중/.test(text);
}

/**
 * Which kind of cache rate a label names: a read, a write, or neither.
 *
 * "5m writes" and "1h writes" are writes; "Cached input", "cache hits" and "Hits and
 * refreshes" are reads. "Input (uncached)" is not a cache rate at all — the word "uncached"
 * contains "cache", and a price under that heading is the model's ordinary input price.
 *
 * The Korean wording is understood as well: KT's model page prints "캐시 읽기/1M" (cache read)
 * and "캐시 쓰기/1M" (cache write).
 */
export function cacheDirection(label) {
  const text = squash(label ?? '').toLowerCase();
  if (!text) return null;
  if (/\buncached\b/.test(text) || /캐시\s*미사용|미캐시/.test(text)) return null;
  if (/write/.test(text) || /쓰기/.test(text)) return 'write';
  if (/hit|read/.test(text) || /읽기|적중/.test(text)) return 'read';
  if (/cach(?:e|ed|es|ing)/.test(text) && /input|token|retriev/.test(text)) return 'read';
  if (/캐시/.test(text)) return null;
  return null;
}

/**
 * The price field a table column label names, or null when the label is not understood.
 *
 * The Korean wording is understood as well: "입력 단가 /1M" is the input price, "출력 단가 /1M"
 * the output price, and "캐시 읽기/1M" / "캐시 쓰기/1M" the two cache rates.
 */
export function priceFieldForLabel(label) {
  const text = squash(label ?? '').toLowerCase();
  if (!text) return null;
  if (/\buncached\b/.test(text) || /캐시\s*미사용|미캐시/.test(text)) {
    return /output|출력/.test(text) ? 'outputPerMillion' : 'inputPerMillion';
  }
  // "Cached input storage" is a fee for holding a cache, not a per-token read or write. This
  // catalogue has no field for it, so the column is left unfamiliar: a row that carries one is
  // read as a whole or not at all, never with the storage column quietly mistaken for a read.
  if (/storage|저장/.test(text)) return null;
  const direction = cacheDirection(text);
  if (direction === 'read') return 'cacheReadPerMillion';
  if (direction === 'write') return 'cacheWritePerMillion';
  if (/\bcach|hit|write|read/.test(text) || /캐시|적중/.test(text)) return null;
  if (/input|입력/.test(text)) return 'inputPerMillion';
  if (/output|출력/.test(text)) return 'outputPerMillion';
  return null;
}

/** The (field, value) pairs one price entry states. */
export function pricePairs(value) {
  const pairs = [];
  for (const field of ['inputPerMillion', 'outputPerMillion', 'cacheReadPerMillion', 'cacheWritePerMillion']) {
    if (value?.[field] === undefined) continue;
    pairs.push(`${field}=${value[field]}`);
  }
  return pairs;
}

/**
 * One entry per price, not one per label.
 *
 * A table can name the same number twice: once under its group heading ("Base tokens") and once
 * under the column under it ("Input"). Both are the page's wording and both are true, but a
 * reader should see one price, not two. The entry with more fields wins, because the group
 * heading is the more informative label.
 */
export function dedupeVendorPrices(values) {
  const isSubset = (small, large) => small.length <= large.length
    && small.every((pair) => large.includes(pair));
  const unique = [];
  for (const value of values ?? []) {
    const pairs = pricePairs(value);
    const index = unique.findIndex((existing) => existing.sourceUrl === value.sourceUrl
      && (isSubset(pairs, pricePairs(existing)) || isSubset(pricePairs(existing), pairs)));
    if (index === -1) {
      unique.push(value);
      continue;
    }
    if (pairs.length > pricePairs(unique[index]).length) unique[index] = value;
  }
  return unique;
}

/**
 * A predicate for "this table cell names the model".
 *
 * The catalogue's display name may prefix the publisher, and a publisher's table may name only
 * the model part; both are compared. The family fallback is only for a cell that is exactly the
 * family word, and only when the caller has established that the word identifies one model.
 */
function modelCellMatcher(modelName, allowFamily) {
  const candidates = modelNameCandidates(stripVariantSuffix(modelName));
  if (candidates.length === 0) return null;
  const family = modelFamilyToken(stripVariantSuffix(modelName));
  return (cell) => {
    const normalised = normaliseModelName(cell);
    if (!normalised) return false;
    if (candidates.some((candidate) => normalised.includes(candidate))) return true;
    return Boolean(allowFamily) && family.length >= 3 && normalised === family;
  };
}

/**
 * Does a quoted table row stop in the middle of its numbers?
 *
 * A price table's row is "| Model | …headings… | <this model> | $a | $b | $c". A quote that
 * stops early holds the FIRST numbers but the LAST headings, so any column pairing is a guess.
 * The signal is a non-empty cell after the run of numbers: a complete row ends with its last
 * value, while a truncated one is followed by more of the page ("| Limit…").
 *
 * A quote that is not a table row, or that names no number after the model, is not truncated —
 * it is simply read a different way, and the caller's other checks apply.
 */
export function tableRowIsTruncated(quote, modelName, { allowFamily = false } = {}) {
  const text = String(quote ?? '');
  if (!text.includes('|')) return false;
  const cells = text.split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return false;
  for (let modelIndex = 0; modelIndex < cells.length; modelIndex += 1) {
    if (!namesModel(cells[modelIndex])) continue;
    let last = modelIndex;
    while (last + 1 < cells.length && parseMoneyCell(cells[last + 1]) !== null) {
      last += 1;
    }
    if (last === modelIndex) continue;
    return last + 1 < cells.length && Boolean(cells[last + 1]);
  }
  return false;
}

/**
 * Every money amount in a cell, with the currency marker printed in front of it.
 *
 * A page may price a model in more than one currency in the same cell ("₩187 … $0.14"), so the
 * marker is kept. A bare number has an empty marker.
 */
export function moneyAmountsInCell(cell) {
  const text = String(cell ?? '');
  const amounts = [];
  const pattern = /(?:([$€£¥₹₩]|[A-Z]{3})\s*)?(\d[\d,]*(?:\.\d+)?)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    amounts.push({
      currency: (match[1] ?? '').toUpperCase(),
      value: Number(match[2].replace(/,/g, ''))
    });
  }
  return amounts;
}

/**
 * Does a quoted price row print several figures for one column, with nothing saying which applies?
 *
 * Ling's page prints "¥2.00 ¥0.50" in one cell — a list price and a promotional price, but the
 * quoted row never says which is which, so picking either is a guess. A row that does explain its
 * pairs is readable: KT prints two figures per currency per column and a discount column ("30 %")
 * in the same row, so the pair is a list price and its discounted price, not two unknown prices.
 *
 * The check is per cell: a number alone, or one figure per currency, is unambiguous.
 */
export function tableRowHasUnexplainedFigures(quote, modelName, { allowFamily = false } = {}) {
  const text = String(quote ?? '');
  if (!text.includes('|')) return false;
  const cells = text.split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return false;
  const explained = /할인|discount|정가|list price|\boff\b/i.test(text);
  for (let modelIndex = 0; modelIndex < cells.length; modelIndex += 1) {
    if (!namesModel(cells[modelIndex])) continue;
    for (let i = modelIndex + 1; i < cells.length; i += 1) {
      const perCurrency = new Map();
      for (const amount of moneyAmountsInCell(cells[i])) {
        perCurrency.set(amount.currency, (perCurrency.get(amount.currency) ?? 0) + 1);
      }
      if ([...perCurrency.values()].some((count) => count >= 2) && !explained) return true;
    }
    return false;
  }
  return false;
}

/**
 * Read a quoted table row's columns.
 *
 * A table is a grid: the page prints a header row and this model's row, and the cells line up.
 * When the quoted passage holds both, the columns can be read without guessing — every label is
 * the page's own wording and every number is the page's own cell.
 *
 * Returns `[{ label, field, value }]`, one per column the page printed, or an empty list when
 * the passage is not a table row this module can read. The rules are deliberately strict,
 * because a wrong pairing would publish a number the page never printed for that column:
 *
 *   * the labels are the run of non-value cells immediately before the model's row, so a group
 *     heading ("Base tokens", "Start tier") is never mistaken for a value column, and a table
 *     with another model's row before this one is not misread as this model's;
 *   * only the TRAILING labels are paired with the numbers, because those are the headers the
 *     numbers sit under;
 *   * every paired label must be one this module understands, or nothing is read at all — a row
 *     with one unfamiliar column is left alone rather than half-read.
 */
function alignTableColumns(quote, modelName, { isValue, fieldForLabel, allowFamily = false }) {
  const text = String(quote ?? '');
  if (!text.includes('|')) return [];
  const cells = text.split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return [];

  for (let modelIndex = 0; modelIndex < cells.length; modelIndex += 1) {
    if (!namesModel(cells[modelIndex])) continue;
    const values = [];
    for (let i = modelIndex + 1; i < cells.length; i += 1) {
      const number = isValue(cells[i]);
      if (number === null || number === undefined) break;
      values.push(number);
    }
    if (values.length === 0) continue;
    // The headers are the run of non-value cells immediately before this model's row.
    const labels = [];
    for (let i = modelIndex - 1; i >= 0; i -= 1) {
      const number = isValue(cells[i]);
      if (number !== null && number !== undefined) break;
      if (cells[i]) labels.unshift(cells[i]);
    }
    if (labels.length < values.length) continue;
    // The numbers have to reach the end of the row. A quote that stops in the middle of a row
    // ("| $0.37 | $0.075 | Limited-time ...") holds the FIRST numbers of the row, while the labels
    // read backwards are the LAST headings — pairing them would publish a price under a column the
    // page never put it in. A complete row holds one number per value column the header names.
    const valueColumns = labels.filter((label) => fieldForLabel(label)).length;
    if (values.length !== valueColumns) continue;
    const paired = labels.slice(-values.length);
    const columns = [];
    let understood = true;
    for (let i = 0; i < paired.length; i += 1) {
      const field = fieldForLabel(paired[i]);
      if (!field) {
        understood = false;
        break;
      }
      columns.push({ label: paired[i], field, value: values[i] });
    }
    if (understood) return columns;
  }
  return [];
}

/**
 * Read this model's price columns out of one quoted table row.
 *
 * A price table's columns are different prices — input, output, a cache read, a cache write —
 * so each column becomes its own entry with the column's own label as the condition.
 */
export function alignPriceColumns(quote, modelName, { allowFamily = false } = {}) {
  return alignTableColumns(quote, modelName, {
    isValue: parseMoneyCell,
    fieldForLabel: priceFieldForLabel,
    allowFamily
  });
}

/** A limit cell: a number, optionally with a K/M/B suffix. "4,000" and "1.5M" are limits. */
const LIMIT_CELL = /^(\d[\d,]*(?:\.\d+)?)\s*([KMB])?$/i;

/**
 * The number in one rate-limit cell, or null when the cell is not a limit.
 *
 * "Maximum requests per minute (RPM)" is a label, not a number — a cell only counts as a limit
 * when the number is the whole cell apart from an optional magnitude suffix.
 */
export function parseLimitCell(cell) {
  const text = squash(cell ?? '');
  if (!text) return null;
  const match = text.match(LIMIT_CELL);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ''));
  if (!Number.isFinite(value)) return null;
  const suffix = (match[2] ?? '').toUpperCase();
  if (suffix === 'K') return value * 1_000;
  if (suffix === 'M') return value * 1_000_000;
  if (suffix === 'B') return value * 1_000_000_000;
  return value;
}

/**
 * The limit field a table column label names, or null when the label is not understood.
 *
 * The order matters: "Maximum input tokens per minute (ITPM)" also contains "tokens per
 * minute", so the input and output columns are recognised before the generic token rate.
 */
export function limitFieldForLabel(label) {
  const text = squash(label ?? '').toLowerCase();
  if (!text) return null;
  if (/\bconcurrent\b/.test(text)) return 'concurrent';
  if (/\brpm\b|requests per minute/.test(text)) return 'rpm';
  if (/\brpd\b|requests per day/.test(text)) return 'rpd';
  if (/\bitpm\b|input tokens per/.test(text)) return 'inputTpm';
  if (/\botpm\b|output tokens per/.test(text)) return 'outputTpm';
  if (/\btpm\b|tokens per minute/.test(text)) return 'tpm';
  return null;
}

/**
 * Read this model's limit columns out of one quoted table row.
 *
 * A rate-limit table's columns are dimensions of the SAME tier — requests per minute, input
 * tokens per minute, output tokens per minute — so they belong to one entry, not to several.
 */
export function alignLimitColumns(quote, modelName, { allowFamily = false } = {}) {
  return alignTableColumns(quote, modelName, {
    isValue: parseLimitCell,
    fieldForLabel: limitFieldForLabel,
    allowFamily
  });
}

/** The limit fields one entry states, in the order the page lists them. */
export const LIMIT_FIELDS = ['rpm', 'rpd', 'tpm', 'inputTpm', 'outputTpm', 'concurrent'];

/**
 * Fold a table's own columns into one rate-limit entry.
 *
 * A rate-limit table's columns are dimensions of the SAME tier, so they belong to one entry: a
 * column the extractor skipped is added, and a rate filed under the wrong column is corrected,
 * because the label and the number both come from the page.
 */
export function mergeLimitColumns(entry, columns) {
  const value = { ...entry };
  const corrections = [];
  const alignedFields = new Set(columns.map((column) => column.field));
  for (const column of columns) {
    if (value[column.field] === undefined) {
      value[column.field] = column.value;
      continue;
    }
    if (value[column.field] === column.value) continue;
    corrections.push({
      field: `rateLimits.${column.field}`,
      from: value[column.field],
      to: column.value,
      reason: `the page's "${column.label}" column states ${column.value}, not ${value[column.field]}`
    });
    value[column.field] = column.value;
  }
  // A rate the page's columns place in a different column is not a rate of its own: the table
  // says what each column holds, so a generic "tokens per minute" that is really the input
  // column is dropped rather than published twice.
  for (const field of LIMIT_FIELDS) {
    if (value[field] === undefined || alignedFields.has(field)) continue;
    const clash = columns.find((column) => column.value === value[field]);
    if (!clash) continue;
    corrections.push({
      field: `rateLimits.${field}`,
      from: value[field],
      to: null,
      reason: `the page's "${clash.label}" column states ${clash.value}; it is not a ${field} rate`
    });
    delete value[field];
  }
  return { value, corrections };
}

/**
 * Fold a table's own columns into one price entry.
 *
 * A price table's columns are different prices — input, output, a cache read, a cache write —
 * so a column the extractor skipped becomes its own entry with the column's own label as the
 * condition, and a price filed under the wrong column is corrected.
 */
export function mergePriceColumns(entry, columns) {
  const value = { ...entry };
  const extras = [];
  const corrections = [];
  const stated = new Set();
  // A field can have more than one column: a page may print a 5-minute and a 1-hour cache write,
  // and both are cache writes. Two columns for one field are two different prices, not a
  // disagreement about one price, so an entry may only be corrected by the column it is
  // labelled with — never by a sibling column that happens to hold the same field.
  const fieldsPerColumn = new Map();
  for (const column of columns) {
    fieldsPerColumn.set(column.field, (fieldsPerColumn.get(column.field) ?? 0) + 1);
  }
  const condition = squash(entry.condition ?? '').toLowerCase();
  const namedByCondition = (column) => condition
    && squash(column.label ?? '').toLowerCase() === condition;
  for (const column of columns) {
    if (value[column.field] === undefined) continue;
    stated.add(column.field);
    if (fieldsPerColumn.get(column.field) > 1 && !namedByCondition(column)) continue;
    if (value[column.field] === column.value) continue;
    corrections.push({
      field: `pricing.${column.field}`,
      from: value[column.field],
      to: column.value,
      reason: `the page's "${column.label}" column states ${column.value}, not ${value[column.field]}`
    });
    value[column.field] = column.value;
  }
  // An unstated field becomes one extra per named column, so a table with two cache-write
  // columns keeps both prices, each under the page's own label, instead of silently dropping one.
  const added = new Set();
  for (const column of columns) {
    if (stated.has(column.field)) continue;
    const key = `${column.field}|${squash(column.label ?? '').toLowerCase()}`;
    if (added.has(key)) continue;
    added.add(key);
    extras.push({
      sourceUrl: entry.sourceUrl,
      quote: entry.quote,
      condition: column.label,
      currency: entry.currency,
      [column.field]: column.value
    });
  }
  return { value, extras, corrections };
}

/**
 * Complete a stored rate-limit entry from its own quote.
 *
 * The quote is the evidence and it is already on disk, so a column the extractor skipped can be
 * read from it later without reading the page again. A number the page's column contradicts is
 * replaced by the page's number: the quote is what the publisher printed.
 */
export function completeVendorLimitEntry(entry, modelName, { allowFamily = false } = {}) {
  if (!entry?.quote) return entry;
  const columns = alignLimitColumns(entry.quote, modelName, { allowFamily });
  if (columns.length === 0) return entry;
  return mergeLimitColumns(entry, columns).value;
}

/**
 * Complete stored price entries from their own quotes.
 *
 * A price table's columns are different prices, so a column the extractor skipped becomes its
 * own entry with the column's own label as the condition — exactly as a fresh reading would
 * have stored it.
 */
export function completeVendorPricingEntries(entries, modelName, { allowFamily = false } = {}) {
  const completed = [];
  for (const entry of entries ?? []) {
    const quote = entry?.quote ?? '';
    // A row that stops in the middle of its numbers cannot prove which column a number sits
    // under, so it proves nothing about the entry and the entry is dropped.
    if (quote && tableRowIsTruncated(quote, modelName, { allowFamily })) continue;
    // Several figures for one column, with nothing in the row saying which applies, is a choice
    // the page never made; the entry is a guess and is dropped.
    if (quote && tableRowHasUnexplainedFigures(quote, modelName, { allowFamily })) continue;
    const columns = quote ? alignPriceColumns(quote, modelName, { allowFamily }) : [];
    if (columns.length === 0) {
      completed.push(entry);
      continue;
    }
    // When the page's columns are readable they are the authority: a price the entry files
    // under a column the page never printed is a misreading, not evidence.
    const stated = new Set(columns.map((column) => `${column.field}=${column.value}`));
    if (pricePairs(entry).some((pair) => !stated.has(pair))) continue;
    const merged = mergePriceColumns(entry, columns);
    completed.push(merged.value);
    completed.push(...merged.extras);
  }
  return dedupeVendorPrices(completed);
}

/**
 * The model name as letters and digits only.
 *
 * Publishers punctuate their own models differently from the registry: "Ling 3.2 Flash" is
 * "Ling-3.2-flash" on Ant Ling's page and "Claude Fable 5.2" is "Claude-Fable-5.2" on a
 * changelog. Comparing the squashed names would reject a quote that is plainly about this model,
 * so punctuation is ignored — but nothing else is: reordering, paraphrasing or dropping a
 * version number still fails to match.
 */
export function normaliseModelName(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * The names a page may use for this model.
 *
 * The catalogue's display name prefixes the publisher ("Anthropic: Claude Fable 5.2"), while the
 * publisher's own table names only the model ("Claude Fable 5.2"). Both are the same model, so a
 * cell is compared against the whole display name AND against the part after the publisher
 * prefix. The prefix is a colon followed by whitespace on purpose: "KT: Mi:dm K 3.0 Pro" keeps
 * the colon inside the model's own name, where it is not a prefix at all.
 */
export function modelNameCandidates(modelName) {
  const whole = squash(modelName ?? '');
  const modelOnly = whole.replace(/^[^:]+:\s*/, '');
  return [...new Set([whole, modelOnly].map(normaliseModelName).filter(Boolean))];
}

/** The family token: the leading word of a model name, lowercased. */
export function modelFamilyToken(modelName) {
  const match = squash(modelName ?? '').match(/^[A-Za-z]{3,}/);
  return match ? match[0].toLowerCase() : '';
}

/**
 * The model name without the offer variant the registry adds.
 *
 * "Ling 3.2 Flash (free)" is the same model as "Ling 3.2 Flash"; only the offer differs, and a
 * vendor's page never prints the offer marker. Keeping it would make every quote look like it
 * was about a different model.
 */
export function stripVariantSuffix(modelName) {
  return String(modelName ?? '')
    .replace(/\s*[([]\s*(free|paid)\s*[)\]]\s*$/i, '')
    .trim();
}

/**
 * Family tokens that more than one catalogue model carries.
 *
 * "muse", "claude", "pareto" and "ling" are shared: a quote naming only that word could be about
 * any sibling, so those quotes have to name the whole model. A token one model carries — "beam",
 * "glimpse", "flint", "motif" — is unambiguous, and a model card that just says "Beam is a sparse
 * MoE model" is still plainly about that one model.
 */
export function sharedFamilyTokens(modelNames) {
  const byToken = new Map();
  for (const name of modelNames ?? []) {
    const token = modelFamilyToken(stripVariantSuffix(name));
    if (!token) continue;
    const models = byToken.get(token) ?? new Set();
    models.add(normaliseModelName(stripVariantSuffix(name)));
    byToken.set(token, models);
  }
  return new Set(
    [...byToken].filter(([, models]) => models.size > 1).map(([token]) => token)
  );
}

/** Whether a quote naming this model's family is allowed to stand for the model's own name. */
export function familyAllowedFor(modelName, sharedTokens) {
  const token = modelFamilyToken(stripVariantSuffix(modelName));
  return token.length >= 3 && !sharedTokens.has(token);
}

/**
 * Verify extractor candidates against the pages they claim to quote.
 *
 * @param {object} input
 * @param {Array<{field:string,value:string|number,quote:string,source:string}>} input.candidates
 * @param {Array<{url:string,text:string,authority:string,modelSpecific?:boolean}>} input.pages
 * @param {object} input.row - the intake row the facts would be applied to
 * @param {string} [input.modelName] - the model's short name, for generic pages
 * @returns {{facts:any[], rejected:any[]}}
 */
export function verifyCandidates({ candidates, pages, row, modelName = '', allowFamily = false }) {
  const byUrl = new Map((pages ?? []).map((page) => [String(page.url).replace(/\/+$/, ''), page]));
  const facts = [];
  const rejected = [];
  const seen = new Set();

  for (const candidate of candidates ?? []) {
    const field = String(candidate?.field ?? '');
    const sourceUrl = String(candidate?.source ?? '').replace(/\/+$/, '');
    const value = candidate?.value;
    // A candidate with no usable field name is still a rejection worth recording — but it must
    // carry a label of its own, or the dossier validator cannot tell an unlabelled rejection
    // from a malformed one and the daily pass fails on a rejected guess.
    const rejectionField = field || 'unknown';
    const where = `${field || 'unknown'} <- ${sourceUrl || 'unknown source'}`;

    if (!INTRINSIC_FIELDS.includes(field)) {
      rejected.push({ field: rejectionField, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: not a model-intrinsic field` });
      continue;
    }
    if (seen.has(`${field}|${value}`)) continue;
    const page = byUrl.get(sourceUrl);
    if (!page) {
      rejected.push({ field, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: source was not fetched` });
      continue;
    }
    if (page.authority !== 'vendor') {
      rejected.push({ field, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: source is ${page.authority}, not the vendor` });
      continue;
    }
    if (registryPublished(row, field)) {
      rejected.push({ field, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: registry or catalogue already states this field` });
      continue;
    }

    // `officialDocUrl` is not a quote from the page — the page itself is the evidence. It is
    // handled separately by the caller and never accepted from the extractor, which could invent
    // a URL that was never fetched.
    if (field === 'officialDocUrl') {
      rejected.push({ field, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: official URLs are derived from fetched pages, not extracted as facts` });
      continue;
    }

    const found = findQuote(candidate?.quote, page.text, { expand: true, modelName });
    if (!found) {
      rejected.push({ field, value: String(value ?? ''), quote: candidate?.quote, sourceUrl, reason: `${where}: quote is not a contiguous substring of the fetched page` });
      continue;
    }
    // A vendor's rate table can list a dozen models. If the page itself is not about this model,
    // the quote has to name it, or a row from a sibling model becomes this model's fact.
    if (page.modelSpecific === false && !quoteNamesModel(found.quote, modelName, { allowFamily })) {
      rejected.push({ field, value: String(value ?? ''), quote: found.quote, sourceUrl, reason: `${where}: generic page quote does not name this model` });
      continue;
    }
    if (!valueSupportedByQuote(field, value, found.quote)) {
      rejected.push({ field, value: String(value ?? ''), quote: found.quote, sourceUrl, reason: `${where}: quote does not state the value` });
      continue;
    }

    seen.add(`${field}|${value}`);
    facts.push({
      field,
      value: field === 'contextWindow' || field === 'maxOutputTokens' ? Number(value) : String(value),
      quote: found.quote,
      sourceUrl
    });
  }

  return { facts, rejected };
}

/**
 * The official-documentation fact for a fetched page.
 *
 * The page's own title is the quote: it has to name the model, so a generic "Models — Anthropic"
 * index cannot become a model's documentation link. `officialDocUrl` is only ever the URL that
 * was actually fetched, never one the extractor proposed.
 */
export function officialDocFact(page, modelName) {
  if (!page || page.authority !== 'vendor') return null;
  if (!pageHasKind(page, 'docs') && !pageHasKind(page, 'model-card')) return null;
  const title = squash(page.title ?? '');
  const name = squash(modelName ?? '');
  const modelNameOnly = squash(name.split(':').pop());
  if (!title || title.length < MIN_QUOTE_CHARS) return null;
  // A title may write "Gemini 4 Carbon" where the row says "Google: Gemini 4 Carbon"; the model
  // part has to match, not the vendor prefix. A generic "Models — Anthropic" index cannot become
  // one model's documentation link.
  if (modelNameOnly && !title.toLowerCase().includes(modelNameOnly.toLowerCase())) return null;
  const quote = findQuote(title, page.text, { minChars: 12 });
  if (!quote) return null;
  return { field: 'officialDocUrl', value: page.url, quote: quote.quote, sourceUrl: page.url };
}

/** The Hugging Face id a fetched model card proves, if its URL is a two-part repository. */
export function huggingFaceFact(page) {
  if (!page || !pageHasKind(page, 'hugging-face') || page.authority !== 'vendor') return null;
  let parsed;
  try {
    parsed = new URL(page.url);
  } catch {
    return null;
  }
  const parts = parsed.pathname.replace(/^\/+/, '').split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const id = `${parts[0]}/${parts[1]}`;
  const title = squash(page.title ?? '');
  if (!title || !title.toLowerCase().includes(parts[1].toLowerCase())) return null;
  const quote = findQuote(title, page.text, { minChars: 12 });
  if (!quote) return null;
  return { field: 'huggingFaceId', value: id, quote: quote.quote, sourceUrl: page.url };
}

/**
 * Apply a verified record to the intake row.
 *
 * Only absent fields are written. A fact and its citation move together, so a value can never
 * look like it was always there. `officialDocUrl` carries itself as its source: a provenance
 * entry pointing a URL at the same URL would be circular.
 */
export function applyResearchToRows(rows, research) {
  const byKey = new Map((research?.records ?? []).map((record) => [record.familyKey, record]));
  return (rows ?? []).map((row) => {
    const record = byKey.get(normaliseKey(row.registryId));
    if (!record) return row;
    const model = {
      ...row.model,
      pricing: row.model.pricing ? { ...row.model.pricing } : row.model.pricing,
      rateLimits: row.model.rateLimits ? { ...row.model.rateLimits } : row.model.rateLimits,
      metrics: row.model.metrics ? { ...row.model.metrics } : row.model.metrics,
      provenance: { ...(row.model.provenance ?? {}) }
    };
    const missing = new Set(row.missing ?? []);
    let changed = false;

    for (const fact of record.facts ?? []) {
      if (!INTRINSIC_FIELDS.includes(fact.field)) continue;
      // Never overwrite a value the registry published. A value research itself wrote earlier is
      // not a registry value, so re-applying it (and refreshing its citation) is allowed.
      if (registryPublished(row, fact.field)) continue;
      const source = (record.sources ?? []).find(
        (entry) => entry.url.replace(/\/+$/, '') === String(fact.sourceUrl).replace(/\/+$/, '')
      );
      if (!source) continue;

      if (fact.field === 'officialDocUrl') {
        model.officialDocUrl = String(fact.value);
      } else if (fact.field === 'contextWindow' || fact.field === 'maxOutputTokens') {
        model[fact.field] = Number(fact.value);
      } else {
        model[fact.field] = String(fact.value);
      }

      if (PROVENANCED_FIELDS.has(fact.field)) {
        model.provenance[fact.field] = {
          url: source.url,
          authority: source.authority,
          title: source.title ?? `${FIELD_LABELS[fact.field]} — ${source.url}`,
          readAt: source.readAt
        };
      }
      missing.delete(fact.field);
      changed = true;
    }

    return changed ? { ...row, model, missing: [...missing] } : row;
  });
}

/**
 * Did the dossier establish at least one vendor-direct rate-limit tier / price condition?
 *
 * A record stores arrays now, one entry per published tier or condition. An empty array means
 * the extractor found nothing, which is a gap, not evidence.
 */
export function hasVendorEntries(value) {
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
}

/** What is still unknown for a row after its research record was applied. */
export function researchGaps(row, record) {
  const gaps = [];
  for (const field of applicableFieldsFor(row)) {
    if (!(record?.facts ?? []).some((fact) => fact.field === field)) gaps.push(field);
  }
  if (!hasVendorEntries(record?.vendorRateLimits)) gaps.push('vendorRateLimits');
  if (!hasVendorEntries(record?.vendorPricing)) gaps.push('vendorPricing');
  return gaps;
}

/** The fields still nobody has established, on a row research has been applied to. */
export function stillMissing(row, record) {
  const facts = new Set((record?.facts ?? []).map((fact) => fact.field));
  return (row?.registryMissing ?? row?.missing ?? []).filter((field) => !facts.has(field));
}

/**
 * Which intake rows deserve a research pass now.
 *
 * Fresh records are left alone; stale ones are re-read. `explicitIds` lets a human force one
 * model without waiting for the refresh clock. Rows keep the intake's order (newest first).
 *
 * A record that is still missing something is offered again sooner than the full refresh
 * clock: a vendor page that publishes a price or a limit rarely goes quiet, and a gap that is
 * only revisited every 30 days stays a gap for a month. Rows with no record at all come first,
 * then records with gaps, then stale records — the daily budget goes where it can still learn
 * something.
 */
export function researchCandidates({
  rows = [],
  records = [],
  today,
  refreshDays = DEFAULT_REFRESH_DAYS,
  gapRetryDays = DEFAULT_GAP_RETRY_DAYS,
  maxModels = DEFAULT_MODEL_BUDGET,
  explicitIds = []
}) {
  const byKey = new Map((records ?? []).map((record) => [record.familyKey, record]));
  const explicit = new Set((explicitIds ?? []).map((id) => normaliseKey(id)));
  const scored = (rows ?? [])
    .map((row, index) => {
      const key = normaliseKey(row.registryId);
      const record = byKey.get(key);
      if (explicit.size > 0) {
        return explicit.has(key) ? { row, index, priority: 0, gap: false } : null;
      }
      if (!record) return { row, index, priority: 0, gap: false };
      const age = daysBetween(record.researchedAt, today);
      const gap = hasVendorEntries(record.vendorRateLimits) === false
        || hasVendorEntries(record.vendorPricing) === false
        || (record.gaps ?? []).length > 0;
      if (gap && age >= gapRetryDays) return { row, index, priority: 1, gap: true };
      if (age >= refreshDays) return { row, index, priority: 2, gap };
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.priority - b.priority) || (a.index - b.index));
  return scored.slice(0, maxModels).map((entry) => entry.row);
}

function urlKey(url) {
  return String(url ?? '').replace(/\/+$/, '');
}

function entryKey(entry, labelField) {
  const label = squash(entry?.[labelField] ?? '').toLowerCase();
  return `${urlKey(entry?.sourceUrl)}::${label || squash(entry?.quote ?? '')}`;
}

/**
 * Keep earlier verified vendor entries that a refresh did not reproduce.
 *
 * A refresh is a new reading, not a correction. If the extractor finds two of three published
 * tiers, the third tier is still verified: its quote and source hash are on disk. Dropping it
 * because a later model was less thorough would make the dossier flicker with extractor luck.
 * Refreshed entries win when they describe the same tier/condition; untouched earlier entries
 * survive beside them.
 */
function mergeVendorEntries(existing = [], refreshed = [], labelField) {
  const current = Array.isArray(existing) ? existing : [];
  const fresh = Array.isArray(refreshed) ? refreshed : [];
  if (current.length === 0) return fresh;
  if (fresh.length === 0) return current;

  const byKey = new Map();
  const order = [];
  for (const entry of current) {
    const key = entryKey(entry, labelField);
    if (!byKey.has(key)) order.push(key);
    byKey.set(key, entry);
  }
  for (const entry of fresh) {
    const key = entryKey(entry, labelField);
    if (!byKey.has(key)) order.push(key);
    byKey.set(key, entry);
  }
  return order.map((key) => byKey.get(key));
}

/**
 * Fold one fresh reading into the record already on disk.
 *
 * The fresh reading wins per fact field. A field it did not verify keeps the earlier fact, whose
 * quote and page hash are still on disk and still checkable. Sources are merged by URL so a
 * retained fact can still be traced, and gaps are recomputed from the combined evidence rather
 * than copied from either reading.
 */
export function reconcileResearchRecord({ existing, refreshed, row, sharedFamilies }) {
  if (!existing) return refreshed;
  if (!refreshed) return existing;

  const modelName = row?.model?.shortName ?? row?.model?.name ?? '';
  const allowFamily = familyAllowedFor(modelName, sharedFamilies ?? new Set());

  const existingSources = Array.isArray(existing.sources) ? existing.sources : [];
  const refreshedSources = Array.isArray(refreshed.sources) ? refreshed.sources : [];
  const sourceByUrl = new Map();
  for (const source of existingSources) {
    if (source?.url) sourceByUrl.set(urlKey(source.url), source);
  }
  for (const source of refreshedSources) {
    if (source?.url) sourceByUrl.set(urlKey(source.url), source);
  }
  const hasSource = (url) => sourceByUrl.has(urlKey(url));

  const refreshedFacts = (refreshed.facts ?? []).filter((fact) => hasSource(fact?.sourceUrl));
  const byField = new Map(refreshedFacts.map((fact) => [fact.field, fact]));
  let retainedFacts = 0;
  for (const fact of existing.facts ?? []) {
    if (!fact?.field || byField.has(fact.field) || !hasSource(fact.sourceUrl)) continue;
    byField.set(fact.field, fact);
    retainedFacts += 1;
  }
  const facts = INTRINSIC_FIELDS
    .map((field) => byField.get(field))
    .filter(Boolean);

  const vendorRateLimits = mergeVendorEntries(
    existing.vendorRateLimits,
    refreshed.vendorRateLimits,
    'tier'
  ).map((entry) => completeVendorLimitEntry(entry, modelName, { allowFamily }));
  const vendorPricing = completeVendorPricingEntries(
    mergeVendorEntries(existing.vendorPricing, refreshed.vendorPricing, 'condition'),
    modelName,
    { allowFamily }
  );

  const existingEvidence = (existing.facts?.length ?? 0)
    + (hasVendorEntries(existing.vendorRateLimits) ? 1 : 0)
    + (hasVendorEntries(existing.vendorPricing) ? 1 : 0);
  const refreshedEvidence = (refreshed.facts?.length ?? 0)
    + (hasVendorEntries(refreshed.vendorRateLimits) ? 1 : 0)
    + (hasVendorEntries(refreshed.vendorPricing) ? 1 : 0);
  const keptEarlier = retainedFacts > 0
    || (!hasVendorEntries(refreshed.vendorRateLimits) && hasVendorEntries(vendorRateLimits))
    || (!hasVendorEntries(refreshed.vendorPricing) && hasVendorEntries(vendorPricing));

  const merged = {
    ...refreshed,
    // A reading that found nothing new must not move the clock: leaving the old date makes the
    // record stale again, so the next daily pass retries instead of waiting a month.
    researchedAt: refreshedEvidence > 0 || existingEvidence === 0
      ? refreshed.researchedAt
      : existing.researchedAt,
    facts,
    ...(hasVendorEntries(vendorRateLimits) ? { vendorRateLimits } : {}),
    ...(hasVendorEntries(vendorPricing) ? { vendorPricing } : {}),
    note: [
      refreshed.note,
      keptEarlier ? 'Earlier verified evidence this refresh did not reproduce is retained.' : ''
    ].filter(Boolean).join(' ')
  };
  merged.status = facts.length > 0
    || hasVendorEntries(vendorRateLimits)
    || hasVendorEntries(vendorPricing)
    ? 'researched'
    : refreshed.status;

  const referenced = new Set([
    ...facts.map((fact) => urlKey(fact.sourceUrl)),
    ...(vendorRateLimits ?? []).map((entry) => urlKey(entry.sourceUrl)),
    ...(vendorPricing ?? []).map((entry) => urlKey(entry.sourceUrl))
  ]);
  const sources = new Map();
  for (const source of refreshedSources) {
    if (source?.url) sources.set(urlKey(source.url), source);
  }
  for (const source of existingSources) {
    const key = urlKey(source?.url);
    if (key && referenced.has(key) && !sources.has(key)) sources.set(key, source);
  }
  merged.sources = [...sources.values()];

  if (!merged.gaps) merged.gaps = [];
  merged.gaps = row ? researchGaps(row, merged) : merged.gaps;
  return merged;
}

/**
 * Merge the records already on disk with the ones this run refreshed.
 *
 * A record survives only while its row is in the intake — the same lifetime rule the row itself
 * follows. Surviving records adopt the row's current registry id and catalogue id, so a
 * `:free`/paid variant swap does not orphan the research.
 */
export function mergeResearchRecords({ existingRecords = [], rows = [], refreshedRecords = [] }) {
  const rowByKey = new Map((rows ?? []).map((row) => [normaliseKey(row.registryId), row]));
  // The family rule is computed from the same catalogue the writer used, so the two cannot
  // disagree about whether a page naming only "Beam" is about this model.
  const sharedFamilies = sharedFamilyTokens(
    (rows ?? []).map((row) => row?.model?.shortName ?? row?.model?.name ?? '')
  );
  const byKey = new Map();
  for (const record of existingRecords ?? []) {
    if (rowByKey.has(record.familyKey)) byKey.set(record.familyKey, record);
  }
  for (const record of refreshedRecords ?? []) {
    if (!rowByKey.has(record.familyKey)) continue;
    const row = rowByKey.get(record.familyKey);
    byKey.set(record.familyKey, reconcileResearchRecord({
      existing: byKey.get(record.familyKey),
      refreshed: record,
      row,
      sharedFamilies
    }));
  }

  const order = new Map((rows ?? []).map((row, index) => [normaliseKey(row.registryId), index]));
  return [...byKey.values()]
    .map((record) => {
      const row = rowByKey.get(record.familyKey);
      const updated = {
        ...record,
        registryId: row.registryId,
        modelId: row.model.id,
        name: row.model.name
      };
      const modelName = row.model.shortName ?? row.model.name ?? '';
      const allowFamily = familyAllowedFor(modelName, sharedFamilies);
      // A table's columns can be read from the quote already on disk, so a column the extractor
      // skipped is recovered without reading the page again, and a price stated twice under two
      // labels is shown once.
      if (updated.vendorRateLimits?.length) {
        updated.vendorRateLimits = updated.vendorRateLimits
          .map((entry) => completeVendorLimitEntry(entry, modelName, { allowFamily }));
      }
      if (Array.isArray(updated.vendorPricing)) {
        const completed = updated.vendorPricing.length
          ? completeVendorPricingEntries(updated.vendorPricing, modelName, { allowFamily })
          : [];
        // A price whose quote was a truncated table row proves nothing; when that was the record's
        // only evidence, the field is gone rather than left as an empty list.
        if (completed.length > 0) updated.vendorPricing = completed;
        else delete updated.vendorPricing;
      }
      if (!updated.facts?.length
          && !updated.vendorRateLimits?.length
          && !updated.vendorPricing?.length
          && updated.status === 'researched') {
        updated.status = 'partial';
      }
      updated.gaps = researchGaps(row, updated);
      return updated;
    })
    .sort((a, b) => (order.get(a.familyKey) ?? 0) - (order.get(b.familyKey) ?? 0));
}

/** The committed research module, as deterministic text. */
export function renderResearchModule(research) {
  return [
    '/**',
    ' * Catalogue intake research — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/research-catalogue-intake.mjs',
    ' *',
    ' * Vendor pages read for the intake rows, the exact words each fact was read from, and what',
    ' * remained unknown. A fact is only here after its quote was found as a contiguous substring',
    ' * of a fetched page. Vendor rate limits and prices are the vendor-direct API’s, not the',
    ' * gateway listing’s, and are never copied onto a catalogue row.',
    ' */',
    "import type { CatalogueIntakeResearch } from '../types/catalogue';",
    '',
    'export const CATALOGUE_INTAKE_RESEARCH: CatalogueIntakeResearch = '
      + JSON.stringify(research, null, 2) + ';',
    ''
  ].join('\n');
}

/** The part of a research payload that does not move on its own, for "did anything change?". */
export function stableResearchPart(research) {
  const { generatedAt: _generatedAt, ...rest } = research ?? {};
  return JSON.stringify(rest);
}

/** Find the record for a catalogue model id. */
export function researchForModel(research, modelId) {
  return (research?.records ?? []).find((record) => record.modelId === modelId) ?? null;
}
