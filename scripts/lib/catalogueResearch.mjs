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
 *
 * The cap is sixteen because a page may publish four price GROUPS with five columns each
 * (OpenAI prints Standard, Batch, Fast and Ultrafast, each with input, output and three cache
 * columns). A cap of eight would have kept the first two groups and thrown the rest away
 * without saying which — a reader would have seen a table that looked complete and was not.
 */
export const MAX_VENDOR_ENTRIES = 16;

/**
 * Default page budget for one model (how many pages are actually fetched).
 *
 * Four, not three: a publisher's documentation often lives on the page BEHIND the rate-limit and
 * price pages in the plan. DeepSeek's API docs home names the snapshot in prose ("It is now
 * served by DeepSeek-V4.1-Flash-1017"), and with three pages the plan never reached it — the
 * model kept a gap that a fourth page could close. The run's own deadline is the real bound on
 * the work; one more page per model is a small price for a gap that closes itself.
 */
export const DEFAULT_PAGE_LIMIT = 4;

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
    docs: (slug, dashed) => {
      const urls = [
        `https://aistudio.google.com/docs/models/${slug}`,
        `https://deepmind.google/models/model-cards/${slug}/`,
        `https://deepmind.google/models/model-cards/${dashed}/`
      ];
      // Google names a model page by its FAMILY and puts the version in the page's own text:
      // the registry's "gemini-omni-1.2-flash" is documented as "gemini-omni-flash" in AI
      // Studio and as "Gemini Omni 1.2 Flash" on the DeepMind card. The versionless spelling
      // is worth one fetch; a quote still has to name the model before a fact is applied.
      const versionless = slug.replace(/-\d+\.\d+-/g, '-');
      if (versionless !== slug) urls.push(`https://aistudio.google.com/docs/models/${versionless}`);
      return urls;
    }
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
    // DeepSeek's card is named for the model family, not for the registry slug
    // ("DeepSeek-V4.1-Flash" for "deepseek-v4.1-flash-1017"), and the card is where the
    // architecture and the parameter counts are stated.
    hfRepos: () => ['deepseek-ai/DeepSeek-V4.1-Flash'],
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
    // The text-generation guide names the model ("MiniMax-M3.1-Flash") and prints its context
    // window; the FAQ page lists the models without naming one in a sentence.
    docs: () => ['https://platform.minimax.cn/docs/guides/text-generation'],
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
    // The Hunyuan product page names the model ("Tencent Hy4 preview"); the document index does
    // not, and neither does the product home page.
    docs: () => ['https://cloud.tencent.com/product/tclm'],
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

  const words = squash(stripWrappingQuotes(candidate)).split(' ').filter(Boolean);
  // A table's delimiter is not part of the words a reader would use to find the passage. The
  // page prints the row's own "|" where the extractor wrote one, and the line break beside it
  // puts another "|" next to it, so a delimiter-only edge word is dropped from an anchor rather
  // than allowed to hide the row the quote came from.
  const isDelimiter = (word) => /^\|{1,2}$/.test(word);
  const trimEdges = (list) => {
    const out = [...list];
    while (out.length && isDelimiter(out[0])) out.shift();
    while (out.length && isDelimiter(out[out.length - 1])) out.pop();
    return out;
  };
  const anchors = [];
  for (const count of [8, 5, 3, 2]) {
    if (words.length < count) continue;
    const headWords = trimEdges(words.slice(0, count));
    const tailWords = trimEdges(words.slice(-count));
    if (!headWords.length || !tailWords.length) continue;
    const head = headWords.join(' ');
    const tail = tailWords.join(' ');
    if (head === tail) continue;
    anchors.push({ head, tail });
  }
  if (anchors.length === 0) {
    // A quote written without spaces — Chinese, Japanese, Korean — has one "word", so the word
    // anchors above cannot be built from it. Anchor by CHARACTERS instead: the opening and
    // closing characters of the quote are just as good a place to start looking for it, and the
    // result is still the page's own text between two anchors.
    const chars = [...needle];
    for (const count of [16, 10, 6]) {
      if (chars.length < count * 2) continue;
      anchors.push({
        head: chars.slice(0, count).join(''),
        tail: chars.slice(-count).join('')
      });
    }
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
  // The longest anchors are tried first: a passage that carries more of the quote's own words is
  // the passage the quote meant. Within one pair, the shortest span that still names the model is
  // kept.
  for (const { head, tail } of anchors) {
    const headNeedle = head.toLowerCase();
    const tailNeedle = tail.toLowerCase();
    if (!headNeedle || !tailNeedle || headNeedle === tailNeedle) continue;
    const starts = allIndexes(lower, headNeedle);
    const ends = allIndexes(lower, tailNeedle);
    let best = null;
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
    if (best) return { quote: best.quote, index: best.index };
  }
  return null;
}

/**
 * The money values a passage prints, in the page's own order.
 *
 * A table line is read cell by cell, so a column that holds words instead of a price ("Limited-
 * time Free") contributes nothing. A line of prose contributes only the amounts it prints with
 * a currency marker, so a sentence that says "Prices per 1M tokens" does not add a number.
 */
export function quoteMoneyValues(text) {
  const values = [];
  for (const line of String(text ?? '').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.includes('|')) {
      for (const cell of trimmed.split('|').map((part) => part.trim())) {
        const money = parseMoneyCell(cell);
        if (money !== null) values.push(money);
      }
      continue;
    }
    for (const match of trimmed.matchAll(/(?:[$€£¥₹]|\b(?:USD|EUR|GBP|JPY|KRW|CNY|RMB)\s)\s*(\d[\d,]*(?:\.\d+)?)/g)) {
      values.push(Number(match[1].replace(/,/g, '')));
    }
  }
  return values;
}

/**
 * The prices one table row prints, in the page's own order.
 *
 * A cell that holds words instead of a price is skipped, so the row's numbers stay in the order
 * the columns printed them.
 */
function rowMoneyValues(line, modelName, { allowFamily = false } = {}) {
  const cells = String(line ?? '').split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return [];
  for (let index = 0; index < cells.length; index += 1) {
    if (!namesModel(cells[index])) continue;
    const values = [];
    for (const cell of cells.slice(index + 1)) {
      const money = parseMoneyCell(cell);
      if (money !== null) values.push(money);
    }
    return values;
  }
  return [];
}

/**
 * How many of a row's leading prices a passage's trailing prices agree with.
 *
 * A passage that quotes a row ends with that row's numbers, and a row begins with its own
 * first number, so the two line up from the end of the passage to the start of the row. The
 * longest such run is the length of the agreement.
 */
function trailingOverlap(quoteValues, rowValues) {
  const max = Math.min(quoteValues.length, rowValues.length);
  for (let count = max; count > 0; count -= 1) {
    const tail = quoteValues.slice(-count);
    const head = rowValues.slice(0, count);
    if (tail.every((value, index) => value === head[index])) return count;
  }
  return 0;
}

/**
 * This model's own row in the page's own table, with the header that labels it.
 *
 * A quote that stops in the middle of a row (the extractor cut it) or that leaves out the
 * heading that names the price group cannot be paired with the table's columns. The page still
 * has the row: it is read again from the page's own lines — the header row above it, the row
 * itself, and the heading above the header when the entry needs it.
 *
 * The row is chosen by the page's own numbers, never by the extractor's reading of them: a
 * pricing page prints the same model in several tables (OpenAI prints Standard, Batch, Fast and
 * Ultrafast), and only the numbers say which table the entry is about. The quoted passage's own
 * trailing prices are matched against a candidate row's leading prices, so a row is found even
 * when the extractor misread the numbers (a passage that says "$2.00 $10.00" is still the
 * Standard row). Two rows that agree equally are ambiguous, and then nothing is returned — a
 * wrong row is worse than no row.
 */
export function tableQuoteFromPage(pageText, modelName, {
  condition = '',
  values = [],
  quote = '',
  allowFamily = false
} = {}) {
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel || lines.length === 0) return null;

  const rows = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((cell) => cell.trim());
    if (!cells.some((cell) => namesModel(cell))) continue;
    rows.push({ index, line });
  }
  if (rows.length === 0) return null;

  const wanted = (values ?? [])
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));
  const quoted = quoteMoneyValues(quote);
  const scored = rows.map((row) => ({
    row,
    // The extractor's own numbers, when they are the page's numbers.
    stated: wanted.length > 0 && wanted.every((value) => numberSupportedByQuote(value, row.line)),
    // The page's own numbers, read from the passage and from the row.
    agreement: trailingOverlap(quoted, rowMoneyValues(row.line, modelName, { allowFamily }))
  }));
  const best = Math.max(...scored.map((candidate) => candidate.agreement));
  let chosen = null;
  if (best > 0) {
    const top = scored.filter((candidate) => candidate.agreement === best);
    if (top.length === 1) chosen = top[0].row;
    else {
      // The passage cannot separate the rows; the extractor's numbers may.
      const exact = top.filter((candidate) => candidate.stated);
      if (exact.length === 1) chosen = exact[0].row;
    }
  } else {
    const exact = scored.filter((candidate) => candidate.stated);
    if (exact.length === 1) chosen = exact[0].row;
  }
  if (!chosen) return null;

  // The header: the nearest table line above the row that holds no prices and no limits — a
  // heading row, not another model's row.
  let headerIndex = -1;
  for (let index = chosen.index - 1; index >= 0 && index >= chosen.index - 40; index -= 1) {
    const line = lines[index];
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length === 0) continue;
    const holdsNumbers = cells.some((cell) => parseMoneyCell(cell) !== null || parseLimitCell(cell) !== null);
    if (holdsNumbers) continue;
    headerIndex = index;
    break;
  }

  // The heading: the price group's own name, as the page prints it above the header. The
  // condition may name it ("Standard"); when it does not, the page's own heading is read — a
  // short line above the header that is not a sentence. A compound condition ("Standard ·
  // Cached input") names the group in its first part, so every part is looked for and the
  // page's own line is what decides.
  let headingIndex = -1;
  const labels = conditionParts(condition).map((part) => part.toLowerCase());
  const from = headerIndex >= 0 ? headerIndex : chosen.index;
  if (labels.length > 0) {
    for (const label of labels) {
      for (let index = from - 1; index >= 0 && index >= chosen.index - 60; index -= 1) {
        if (squash(lines[index]).toLowerCase() === label) {
          headingIndex = index;
          break;
        }
      }
      if (headingIndex >= 0) break;
    }
  }
  if (headingIndex < 0) {
    for (let index = from - 1; index >= 0 && index >= chosen.index - 60; index -= 1) {
      const line = lines[index];
      if (line.includes('|')) continue;
      if (!isHeadingLine(line)) continue;
      headingIndex = index;
      break;
    }
  }

  const start = headingIndex >= 0 ? headingIndex : (headerIndex >= 0 ? headerIndex : chosen.index);
  const passage = squash(lines.slice(start, chosen.index + 1).join(' '));
  return {
    quote: passage,
    row: chosen.line,
    header: headerIndex >= 0 ? lines[headerIndex] : '',
    heading: headingIndex >= 0 ? lines[headingIndex] : ''
  };
}

/**
 * Is this line a price group's own heading?
 *
 * A heading is short and is not a sentence: the caption under it ("Prices per 1M tokens.") ends
 * with a full stop, and the page's own navigation ("Copy page") is not a heading at all.
 */
function isHeadingLine(line) {
  const text = squash(line ?? '');
  if (!text || text.length > 40) return false;
  if (text.endsWith('.')) return false;
  if (/https?:\/\//.test(text)) return false;
  if (/^(copy|edit|share|print|search|menu|skip|back|next|previous|toggle)\b/i.test(text)) return false;
  return true;
}

/**
 * The price group's name, when the quote carries it.
 *
 * A quote that was read from the page starts with the heading the page printed above the
 * table's header ("Standard", "Text Models"), so the group a rate belongs to travels with the
 * quote itself — and a reader can check it without trusting the script. A passage that is not a
 * table names no group: its first words are a sentence, not a heading.
 */
export function quoteHeading(quote) {
  const text = String(quote ?? '');
  if (!text.includes('|')) return '';
  const first = text.split('|')[0]?.trim() ?? '';
  return isHeadingLine(first) ? first : '';
}

/**
 * The labels a price condition names.
 *
 * A condition may name more than one label the page prints — a price group ("Standard") and the
 * column inside it ("Cached input"). Every part is the page's own word.
 */
export function conditionParts(condition) {
  return String(condition ?? '')
    .split('·')
    .map((part) => squash(part))
    .filter(Boolean);
}

/**
 * Is a price condition supported by the quote that carries it?
 *
 * Every label the condition names must be in the quote, so a reader can check the label without
 * trusting the script. A compound condition ("Standard · Cached input") is supported when both
 * of the page's own words are in the quote.
 */
export function conditionInQuote(condition, quote, { also = [] } = {}) {
  const parts = conditionParts(condition);
  if (parts.length === 0) return true;
  const haystacks = [quote, ...(also ?? [])]
    .map((text) => squash(text).toLowerCase())
    .filter(Boolean);
  if (haystacks.length === 0) return false;
  return parts.every((part) => haystacks.some((haystack) => haystack.includes(part.toLowerCase())));
}

/**
 * How often a column label appears on the page.
 *
 * A label the page prints once names one column. A label it prints under several price groups
 * ("Cached input" under Standard, Batch, Fast and Ultrafast) does not say on its own which
 * group a number belongs to, so the group's heading has to travel with the label.
 */
export function labelOccurrences(pageText, label) {
  const needle = squash(label ?? '').toLowerCase();
  if (!needle) return 0;
  const haystack = squash(pageText).toLowerCase();
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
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

/**
 * The version each mention of a family word carries.
 *
 * "Nex-N2.6" carries "n2.6" after "Nex"; "Ling 3.1 Flash" carries "3.1" after "Ling"; "Beam"
 * carries nothing at all. Only the piece immediately after the family word is read, so a number
 * that belongs to something else in the sentence ("Beam reads 128K tokens") is never mistaken
 * for a version, and a family word inside a longer word ("Nexus") is not a mention at all.
 */
function versionsAfterFamily(text, family) {
  const pattern = new RegExp(
    `(?<![A-Za-z0-9])(${family})(?![A-Za-z0-9])[\\s\\-_:.·]*([A-Za-z]?\\d+(?:[.\\-]\\d+)*)?`,
    'gi'
  );
  const found = [];
  let match = pattern.exec(String(text ?? ''));
  while (match !== null) {
    found.push(String(match[2] ?? '').toLowerCase());
    match = pattern.exec(String(text ?? ''));
  }
  return found;
}

/**
 * Does the quote name a SIBLING version of this model?
 *
 * "Nex-N2.5" and "Nex-N2.6" share the family word "Nex" and nothing else. A family word on its
 * own may stand in for the model's name when only one catalogue model carries that family — but
 * not when the quote's own version is a different one, because then the quote is about another
 * model entirely.
 */
function namesDifferentVersion(quote, modelName, family) {
  const wanted = versionsAfterFamily(modelName, family).filter(Boolean);
  if (!wanted.length) return false;
  const seen = versionsAfterFamily(quote, family);
  if (!seen.length) return false;
  // Every mention of the family in the quote carries a version, and none of them is this model's
  // version: the quote speaks for a sibling.
  return seen.every((version) => version && version !== wanted[0]);
}

/** Whether a quote names the model? Used to stop a generic multi-model table being mined blind. */
export function quoteNamesModel(quote, modelName, { allowFamily = false } = {}) {
  const wanted = normaliseModelName(stripVariantSuffix(modelName));
  const page = normaliseModelName(quote);
  if (!wanted) return true;
  if (page.includes(wanted)) return true;
  if (!allowFamily) return false;
  const family = modelFamilyToken(stripVariantSuffix(modelName));
  if (family.length < 3 || !page.includes(family)) return false;
  if (namesDifferentVersion(quote, stripVariantSuffix(modelName), family)) return false;
  return true;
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
 * heading is the more informative label; when the fields are the same, the entry whose label
 * names more of the page's own words wins ("Standard · Cached input" over "Cached input"),
 * because that is the label that says which table the price belongs to.
 *
 * Only entries read from the SAME passage are compared: a page may print the same number under
 * two different tables (OpenAI's Standard 30-minute write and its Batch 12-hour write are both
 * $2.50), and those are two prices, not one price stated twice.
 */
export function dedupeVendorPrices(values) {
  const isSubset = (small, large) => small.length <= large.length
    && small.every((pair) => large.includes(pair));
  const moreSpecific = (left, right) => {
    const leftParts = conditionParts(left?.condition).length;
    const rightParts = conditionParts(right?.condition).length;
    if (leftParts !== rightParts) return leftParts > rightParts;
    return String(left?.condition ?? '').length > String(right?.condition ?? '').length;
  };
  const unique = [];
  for (const value of values ?? []) {
    const pairs = pricePairs(value);
    const index = unique.findIndex((existing) => existing.sourceUrl === value.sourceUrl
      && String(existing.quote ?? '') === String(value.quote ?? '')
      && (isSubset(pairs, pricePairs(existing)) || isSubset(pricePairs(existing), pairs)));
    if (index === -1) {
      unique.push(value);
      continue;
    }
    const existing = unique[index];
    if (pairs.length > pricePairs(existing).length) {
      unique[index] = value;
      continue;
    }
    if (pairs.length === pricePairs(existing).length && moreSpecific(value, existing)) {
      unique[index] = value;
    }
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
 * A cell that is not a number is only the END of the row when nothing numeric follows it. A
 * table may have a column that holds words — Z.ai's "Cached Input Storage" column says
 * "Limited-time Free" — and the row continues past it, so that cell is INSIDE the row and the
 * row is complete. A quote that stops at that cell has lost the rest of the row, and pairing
 * would put the row's first numbers under its last headings.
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
    // A word after the numbers only ends the row when no number follows it.
    let sawWord = false;
    for (let i = last + 1; i < cells.length; i += 1) {
      if (!cells[i]) continue;
      if (parseMoneyCell(cells[i]) !== null) return false;
      sawWord = true;
    }
    return sawWord;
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
 *
 * A row the publisher explains OFF the row — Ling's page states the discount in a sentence above
 * the table — is explained too, when the caller says so: the page's own sentence and its
 * arithmetic decide which figure is the price on sale.
 */
export function tableRowHasUnexplainedFigures(quote, modelName, { allowFamily = false, explained = false } = {}) {
  if (explained) return false;
  const text = String(quote ?? '');
  if (!text.includes('|')) return false;
  const cells = text.split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return false;
  const explainedInRow = /할인|discount|정가|list price|\boff\b/i.test(text);
  for (let modelIndex = 0; modelIndex < cells.length; modelIndex += 1) {
    if (!namesModel(cells[modelIndex])) continue;
    for (let i = modelIndex + 1; i < cells.length; i += 1) {
      const perCurrency = new Map();
      for (const amount of moneyAmountsInCell(cells[i])) {
        perCurrency.set(amount.currency, (perCurrency.get(amount.currency) ?? 0) + 1);
      }
      if ([...perCurrency.values()].some((count) => count >= 2) && !explainedInRow) return true;
    }
    return false;
  }
  return false;
}

/**
 * The run of label cells that heads the table this model's row belongs to.
 *
 * The header may be several rows above this one: OpenAI's pricing page prints the header row,
 * then another model's row, then this model's row. So the walk goes back over the rows in
 * between, and each row's NAME cell is recognised by what follows it: a name cell is followed
 * (on its right) by that row's numbers, while a heading is followed by the next heading or by
 * the table's first row. The walk stops at the first name cell that is not followed by numbers,
 * because that is the header's last cell.
 *
 * The walk stops at the first number it meets after the header, so a table's group heading
 * ("Base tokens", "Start tier") is never paired with another table's numbers.
 */
function headerRunBefore(cells, modelIndex, isValue) {
  let index = modelIndex - 1;
  // Walk back over the rows above this one: their numbers, then their name.
  for (;;) {
    while (index >= 0) {
      const number = isValue(cells[index]);
      if (number === null || number === undefined) break;
      index -= 1;
    }
    if (index < 0) break;
    // The cell that ends the run of numbers is a row's NAME when a number follows it on the
    // right — that is the row's own first price. A heading is never followed by a number.
    const right = index + 1 < cells.length ? isValue(cells[index + 1]) : null;
    if (right === null || right === undefined) break;
    index -= 1;
  }
  const labels = [];
  while (index >= 0) {
    const number = isValue(cells[index]);
    if (number !== null && number !== undefined) break;
    labels.unshift(cells[index]);
    index -= 1;
  }
  return labels;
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
 *   * the header is the run of label cells that ends the table's header row, so a group heading
 *     ("Base tokens", "Start tier") is never mistaken for a value column. The header may be
 *     several ROWS above this model's row — OpenAI's pricing page prints the header, then
 *     another model's row, then this model's row — so the walk skips the numbers of the row in
 *     between and the name cell those numbers follow;
 *   * the row's own cells are paired with the header BY POSITION — the last N header cells with
 *     the N cells of this model's row — because that is how the page printed them. A column may
 *     hold words instead of a price ("Limited-time Free" under "Cached Input Storage"), and such
 *     a column simply has no price;
 *   * a NUMBER under a header this module does not understand refuses the whole row: the page
 *     printed a number there, and without knowing the column's meaning there is no way to say
 *     which price it is. A row is read as a whole or not at all;
 *   * the row must hold at least as many cells as the header has understood columns, so a row
 *     that lost cells to a truncated quote is refused rather than paired with shifted headings.
 */
function alignTableColumns(quote, modelName, { isValue, fieldForLabel, allowFamily = false }) {
  const text = String(quote ?? '');
  if (!text.includes('|')) return [];
  const cells = text.split('|').map((cell) => cell.trim());
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return [];

  for (let modelIndex = 0; modelIndex < cells.length; modelIndex += 1) {
    if (!namesModel(cells[modelIndex])) continue;
    // The header: the run of label cells that heads the table this row belongs to.
    const labels = headerRunBefore(cells, modelIndex, isValue);
    if (labels.length === 0) continue;
    // The row's own cells: what follows this model's cell, up to as many cells as the header
    // has — a row never has more columns than the header names, so a row that follows another
    // one in the same quote cannot spill into it.
    const rowCells = cells.slice(modelIndex + 1, modelIndex + 1 + labels.length);
    while (rowCells.length > 0 && rowCells[rowCells.length - 1] === '') rowCells.pop();
    if (rowCells.length === 0) continue;
    // A row that lost cells cannot be paired with the header: the understood columns it should
    // have carried would be shifted, and every number would land under the wrong heading.
    const understoodColumns = labels.filter((label) => fieldForLabel(label)).length;
    if (understoodColumns > rowCells.length) continue;
    const headers = labels.slice(-rowCells.length);
    const columns = [];
    for (let i = 0; i < headers.length; i += 1) {
      const value = isValue(rowCells[i]);
      if (value === null || value === undefined) continue;
      const field = fieldForLabel(headers[i]);
      // A number under a header this module does not understand: the page printed a price there
      // and there is no honest way to say what it prices. The whole row is refused.
      if (!field) return [];
      columns.push({ label: headers[i], field, value });
    }
    if (columns.length > 0) return columns;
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
  if (/\bconcurren(?:t|cy)\b/.test(text)) return 'concurrent';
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
 * A price filed under the wrong column is corrected: the page's column states what the column
 * holds, and the page's number is the number. A column the entry does not mention is left to
 * the caller — the entries of one table are read together, so only the caller knows which
 * column another entry already covers.
 */
export function mergePriceColumns(entry, columns) {
  const value = { ...entry };
  const corrections = [];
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
  return { value, corrections };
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
 *
 * The entries of one table are read together: a table is one passage, and its columns belong to
 * it. So a column is only added when no entry of that passage states it, which keeps one price
 * from being published twice — once under the group's name and once under the column's.
 */
export function completeVendorPricingEntries(entries, modelName, { allowFamily = false } = {}) {
  const loose = [];
  const groups = new Map();
  for (const entry of entries ?? []) {
    const quote = entry?.quote ?? '';
    // A row that stops in the middle of its numbers cannot prove which column a number sits
    // under, so it proves nothing about the entry and the entry is dropped.
    if (quote && tableRowIsTruncated(quote, modelName, { allowFamily })) continue;
    // Several figures for one column, with nothing in the row saying which applies, is a choice
    // the page never made; the entry is a guess and is dropped. A row the publisher explains off
    // the row — with the page's own discount sentence — is explained, and the entry stands.
    if (quote && tableRowHasUnexplainedFigures(quote, modelName, { allowFamily, explained: Boolean(entry.discount) })) continue;
    const columns = quote ? alignPriceColumns(quote, modelName, { allowFamily }) : [];
    if (columns.length === 0) {
      loose.push(entry);
      continue;
    }
    // When the page's columns are readable they are the authority: a price the entry files
    // under a column the page never printed is a misreading, not evidence.
    const stated = new Set(columns.map((column) => `${column.field}=${column.value}`));
    if (pricePairs(entry).some((pair) => !stated.has(pair))) continue;
    const key = `${entry.sourceUrl ?? ''}|${quote}`;
    const group = groups.get(key) ?? {
      sourceUrl: entry.sourceUrl,
      quote,
      currency: entry.currency,
      columns,
      entries: []
    };
    group.entries.push(entry);
    groups.set(key, group);
  }

  const completed = [...loose];
  for (const group of groups.values()) {
    const covered = new Set();
    for (const entry of group.entries) {
      for (const pair of pricePairs(entry)) covered.add(pair);
      completed.push(mergePriceColumns(entry, group.columns).value);
    }
    // A column no entry of this passage states is a price the page published and the extractor
    // skipped. It becomes its own entry under the column's own label.
    for (const column of group.columns) {
      if (covered.has(`${column.field}=${column.value}`)) continue;
      completed.push({
        sourceUrl: group.sourceUrl,
        quote: group.quote,
        condition: column.label,
        ...(group.currency ? { currency: group.currency } : {}),
        [column.field]: column.value
      });
    }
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
 * Is this failure worth another try?
 *
 * A 5xx or a 429 is the publisher's server saying "not now", not "not ever": Motif's model card
 * answered 503 and Nex's page answered 502 on a day both pages were perfectly readable. A network
 * error is the same kind of news. A 404 is not: that page does not exist, and trying again only
 * wastes the budget.
 */
export function isTransientFailure(error) {
  const text = String(error?.message ?? error ?? '');
  if (/HTTP (429|5\d\d)/i.test(text)) return true;
  if (/fetch failed|ECONNRESET|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|ECONNREFUSED|socket hang up|network/i.test(text)) return true;
  return false;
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

/* ── Round 8: the shapes round 7 could not read ────────────────────────────────────────────────
 *
 * Three publisher layouts were still gaps after round 7, and each one had a page that said
 * everything the catalogue needed:
 *
 *   * a table that prints the MODELS as columns (DeepSeek prices every model side by side);
 *   * a cell that prints the list price and the price on sale in one cell (Ling), which only
 *     the page's own "75% off" sentence can tell apart;
 *   * a page that documents one family and gives each version its own section (Google), where
 *     the fact belongs to the section and the quote has to name it.
 *
 * The readers below are page-driven: they read what the page prints, they never ask the
 * extractor what it thinks, and they refuse anything they cannot pair with the page's own
 * words. The offline validator runs the same readers, so a stored entry is checked against the
 * quote it carries, not against the writer's memory.
 */

/**
 * Is this line a section heading the publisher printed?
 *
 * A documentation page served as markdown keeps its heading markers ("## gemini-omni-1.2-flash"),
 * and that marker is the publisher saying "everything below this line is about this model". Only
 * those markers count: a short line in an HTML page may be a list item, a breadcrumb or a table
 * cell, and attaching a fact to one of those would put it in the wrong section.
 */
export function isSectionHeading(line) {
  return /^\s*#{1,6}\s/.test(String(line ?? ''));
}

/**
 * The page's own lines that name this model.
 *
 * A line names the model when the model's own name appears in it, however the publisher
 * punctuated it. The `heading` flag says the line is a section heading, which is what lets a
 * fact or a price be tied to one version of a family page.
 */
export function modelNamingLines(pageText, modelName, { allowFamily = false } = {}) {
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const found = [];
  lines.forEach((line, index) => {
    if (!quoteNamesModel(line, modelName, { allowFamily })) return;
    found.push({ index, line, heading: isSectionHeading(line) });
  });
  return found;
}

/**
 * The quote, widened to the section heading that names this model.
 *
 * A page that documents a family gives each version its own section, and a fact read from one
 * section is about that version alone: the same sentence ("Input token limit 131,072 tokens")
 * appears under every version on the page. A quote that does not name the model cannot be
 * checked against it, so the section heading is added to the quote when — and only when — the
 * result is still a passage a reader can check.
 *
 * The heading must be a heading the publisher marked as one, and it must sit above the quoted
 * passage; a line further up the page belongs to a different section.
 */
export function sectionQuoteFor(pageText, modelName, quote, { allowFamily = false } = {}) {
  const found = findQuote(quote, pageText, {
    minChars: MIN_QUOTE_CHARS,
    maxChars: MAX_QUOTE_CHARS,
    expand: true,
    modelName
  });
  if (!found) return null;
  const haystack = squash(pageText);
  const needle = found.quote;
  if (quoteNamesModel(needle, modelName, { allowFamily })) return needle;

  // The page's own section headings, with where each one starts in the page.
  const headings = [];
  for (const raw of String(pageText ?? '').split('\n')) {
    if (!isSectionHeading(raw)) continue;
    const text = squash(raw);
    if (!text) continue;
    let at = haystack.indexOf(text);
    while (at !== -1) {
      headings.push({ index: at, text });
      at = haystack.indexOf(text, at + text.length);
    }
  }
  headings.sort((left, right) => left.index - right.index);

  // The same sentence appears under every version on the page, so every occurrence is tried and
  // the one whose own section names this model wins.
  let at = haystack.indexOf(needle);
  while (at !== -1) {
    let heading = null;
    for (const candidate of headings) {
      if (candidate.index >= at) break;
      if (!quoteNamesModel(candidate.text, modelName, { allowFamily })) continue;
      heading = candidate;
    }
    if (heading) {
      const span = haystack.slice(heading.index, at + needle.length).trim();
      if (span.length >= MIN_QUOTE_CHARS && span.length <= MAX_QUOTE_CHARS) return span;
    }
    at = haystack.indexOf(needle, at + needle.length);
  }
  return null;
}

/**
 * The price field a transposed row's own labels name.
 *
 * A transposed table's rows are the price dimensions ("1M INPUT TOKENS (CACHE HIT)", "1M OUTPUT
 * TOKENS") and the columns are the models, so the FIELD comes from the row's words rather than
 * from a column heading. The most specific word wins: a cache hit is a cache read even though
 * the row also says "input", and a cache miss is the ordinary input price.
 */
export function priceFieldForPath(path) {
  const text = squash(Array.isArray(path) ? path.join(' ') : path).toLowerCase();
  if (!text) return null;
  if (/cache\s*(hit|hits)|cache\s*read|캐시\s*읽기|적중/.test(text)) return 'cacheReadPerMillion';
  if (/cache\s*(write|writes)|캐시\s*쓰기/.test(text)) return 'cacheWritePerMillion';
  if (/cache\s*miss/.test(text)) return 'inputPerMillion';
  if (/output|출력/.test(text)) return 'outputPerMillion';
  if (/input|입력/.test(text)) return 'inputPerMillion';
  return null;
}

/**
 * A table that prints the MODELS as columns.
 *
 * DeepSeek's pricing page lists the models across the top ("MODEL | deepseek-flash |
 * deepseek-v4-pro") and every fact below as a row ("MODEL VERSION | DeepSeek-V4.1-Flash-1017 |
 * DeepSeek-V4-Pro-0813"). A reader that expects the model in a row cannot see this shape at all.
 *
 * What makes a table transposed, and what keeps the reader from mistaking an ordinary table for
 * one:
 *
 *   * the model must be named in a cell that is NOT the row's own label — the label column comes
 *     first ("MODEL VERSION"), so a model in the first cell is an ordinary row;
 *   * the naming row must say it is a model row ("MODEL", "MODEL VERSION"), because a row that
 *     happens to print a model name in a second column is not a table of models;
 *   * the model must be the FIRST column after that label, unless the label names versions
 *     ("MODEL VERSION"). An ordinary table heads its columns with labels and puts the model in a
 *     "Name" column further along; reading that as a table of models would lend a model's row
 *     to a sibling;
 *   * there must be at least two model columns — one model's column is an ordinary table;
 *   * the values are read by position from the RIGHT, because the model columns are the last
 *     columns of the table. A row that prints fewer values than there are model columns shares
 *     one value across all of them: the page merged those cells, and one cell is one value for
 *     every model.
 *
 * The rows' own labels form a path. A row that prints fewer labels than the row above it
 * continues the row above (the page merged those cells too), so "PEAK" under "1M INPUT TOKENS
 * (CACHE HIT)" is a peak rate of that same price, not a price of its own.
 */
export function transposedTableFromPage(pageText, modelName, { allowFamily = false } = {}) {
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return null;
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  let anchor = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length < 3) continue;
    if (!/model|version/i.test(cells[0])) continue;
    const modelCells = cells.slice(1);
    if (modelCells.length < 2) continue;
    const modelColumn = modelCells.findIndex((cell) => namesModel(cell));
    if (modelColumn < 0) continue;
    // The model must be the first column after the label, unless the label names versions: a
    // row whose cells are "Model | Batch tokens | Name | Input | Output | <model> | …" is an
    // ordinary table, and reading it as a table of models would lend a model's row to a sibling.
    if (modelColumn !== 0 && !/version/i.test(cells[0])) continue;
    anchor = { index, line, columnCount: modelCells.length, modelColumn };
    break;
  }
  if (!anchor) return null;

  const rows = [];
  let previousLabels = [];
  let previousLastCell = '';
  // The table continues for as long as the page prints rows in this shape. The window is bounded
  // so a later, unrelated table on the same page cannot join this one; the price-dimension
  // wording filters the rest.
  for (let index = anchor.index; index < lines.length && index < anchor.index + 80; index += 1) {
    const line = lines[index];
    if (!line.includes('|')) continue;
    // A line that does not open with the table's own "|" continues the cell above it.
    const continues = !line.startsWith('|');
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length === 0) continue;
    let labels;
    let values;
    let merged = false;
    if (cells.length > anchor.columnCount) {
      labels = cells.slice(0, cells.length - anchor.columnCount);
      values = cells.slice(-anchor.columnCount);
    } else {
      // One merged value: the page printed one cell across the model columns.
      labels = cells.slice(0, -1);
      values = [cells[cells.length - 1]];
      merged = true;
    }
    const own = labels;
    let path;
    if (merged || previousLabels.length === 0 || own.length > previousLabels.length) path = own;
    else path = previousLabels.slice(0, previousLabels.length - own.length).concat(own);
    // A cell whose text runs over two lines is printed as two lines, and the second line does
    // not open with the table's own "|" — the cell is still open. The two halves are one label:
    // "1M INPUT TOKENS" and "(CACHE HIT)" are the price dimension, not two dimensions.
    if (
      continues
      && previousLastCell
      && parseMoneyCell(previousLastCell) === null
      && own.length > 0
    ) {
      const joined = `${squash(previousLastCell)} ${squash(own[0])}`;
      path = previousLabels.concat([joined], own.slice(1));
    }
    previousLabels = path;
    previousLastCell = cells[cells.length - 1];
    const value = values.length === anchor.columnCount ? values[anchor.modelColumn] : values[0];
    rows.push({ index, line, labels: own, path, values, value, merged });
  }

  return {
    anchorIndex: anchor.index,
    anchorLine: anchor.line,
    columnCount: anchor.columnCount,
    modelColumn: anchor.modelColumn,
    rows
  };
}

/**
 * The price conditions a transposed row's labels name.
 *
 * The labels are the page's own words, so the condition is made of them: "1M INPUT TOKENS (CACHE
 * HIT) · OFF-PEAK". A leading caption ("PRICING (2)") is dropped when other labels follow it,
 * because it names the table rather than the price.
 */
export function transposedCondition(path) {
  const parts = (path ?? []).map((part) => squash(part)).filter(Boolean);
  const kept = parts.length > 1 && /^(pricing|price|rates?)\b/i.test(parts[0]) ? parts.slice(1) : parts;
  return kept.join(' · ');
}

/**
 * The vendor prices a transposed table states for this model.
 *
 * Every entry carries the page's own passage: from the row that names the model (so the quote
 * says which column is this model) through the row that states the price (so the quote says
 * which numbers are this model's). The passage keeps the page's line breaks, because the lines
 * are what say which cells belong to which row — a reader checks the same thing, and so does the
 * offline validator, which reads the stored quote back as the table it came from.
 *
 * A passage that does not fit in the quote limit is not quoted at all — the price stays a gap
 * rather than being published without its evidence.
 */
export function transposedVendorPricing(pageText, modelName, { allowFamily = false } = {}) {
  const table = transposedTableFromPage(pageText, modelName, { allowFamily });
  if (!table) return [];
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const entries = [];
  for (const row of table.rows) {
    // A row that names a limit is a limit, not a price: "Concurrency Limit | 2500 | 500" is two
    // numbers the page prints as limits, and reading them as prices would publish a rate that
    // the page never priced.
    if (limitFieldForLabel(row.labels.join(' '))) continue;
    // The row's own words come first; the row above only supplies the dimension when this row
    // does not name one itself ("PEAK" under "1M INPUT TOKENS (CACHE HIT)").
    const field = priceFieldForPath(row.labels) ?? priceFieldForPath(row.path);
    if (!field) continue;
    const amount = parseMoneyCell(row.value);
    if (amount === null) continue;
    const condition = transposedCondition(row.path);
    if (!condition) continue;
    const quote = lines.slice(table.anchorIndex, row.index + 1).join('\n');
    if (quote.length < MIN_QUOTE_CHARS || quote.length > MAX_QUOTE_CHARS) continue;
    if (!quoteNamesModel(quote, modelName, { allowFamily })) continue;
    if (!conditionInQuote(condition, quote)) continue;
    entries.push({ condition, quote, [field]: amount });
  }
  return entries;
}

/**
 * The discount a publisher states for this model, in the publisher's own words.
 *
 * A publisher that sells a model on sale says so: "Ling-3.1-flash 75% off …". The percentage is
 * the one printed next to THIS model's name, because one sentence may offer several models at
 * several percentages. The quote is the publisher's own sentence, so a reader can check both the
 * percentage and the words that say which price is the one on sale.
 */
export function discountOfferFromPage(pageText, modelName, { allowFamily = false } = {}) {
  if (!modelName) return null;
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    if (!quoteNamesModel(line, modelName, { allowFamily })) continue;
    const at = modelNamePosition(line, modelName);
    if (at < 0) continue;
    const rest = line.slice(at);
    const match = /(\d{1,3})\s*%\s*(?:off|discount)/i.exec(rest);
    if (!match) continue;
    const percent = Number(match[1]);
    if (!Number.isFinite(percent) || percent <= 0 || percent >= 100) continue;
    const quote = line.length <= MAX_QUOTE_CHARS
      ? line
      : line.slice(0, MAX_QUOTE_CHARS).trim();
    if (quote.length < MIN_QUOTE_CHARS) continue;
    return { percent, quote, label: match[0].trim() };
  }
  return null;
}

/**
 * Where the model's own name starts in a line, whatever punctuation the publisher used.
 *
 * "Ling 3.1 Flash" is printed "Ling-3.1-flash", so the parts are matched with a small gap
 * between them. The first match wins, which is the publisher's own order.
 */
function modelNamePosition(line, modelName) {
  const text = String(line ?? '');
  const raw = String(modelName ?? '').split(':').pop().trim();
  const parts = raw.split(/[^a-z0-9]+/i).filter(Boolean);
  if (parts.length === 0) return -1;
  const pattern = new RegExp(parts.join('[^a-z0-9]{0,2}'), 'i');
  const match = pattern.exec(text);
  return match ? match.index : -1;
}

/**
 * Do two figures in one cell agree with the page's own discount?
 *
 * A cell that prints "¥2.00 ¥0.50" holds a list price and the price on sale. Which is which is
 * decided by arithmetic against the page's own percentage: 0.50 is 2.00 with 75% off, so 2.00 is
 * the list price and 0.50 is the price on sale. A pair that does not fit the percentage is not
 * read at all.
 */
export function discountExplainsPair(list, sale, percent) {
  const from = Number(list);
  const to = Number(sale);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return false;
  if (from <= to) return false;
  const expected = from * (1 - percent / 100);
  const tolerance = Math.max(0.005, Math.abs(expected) * 0.01);
  return Math.abs(expected - to) <= tolerance;
}

/**
 * Does a stored price entry agree with the discount it carries?
 *
 * The entry's rate must be one of the two figures in the quote, and the other figure must be the
 * list price the stated percentage turns into it. That is the whole claim a discount entry makes,
 * so it is the whole claim the validator checks.
 */
export function discountPairAgrees(entry, percent) {
  const quote = String(entry?.quote ?? '');
  const rate = Number(
    entry?.inputPerMillion
    ?? entry?.outputPerMillion
    ?? entry?.cacheReadPerMillion
    ?? entry?.cacheWritePerMillion
  );
  const off = Number(percent);
  if (!Number.isFinite(rate) || !Number.isFinite(off) || off <= 0 || off >= 100) return false;
  for (const cell of quote.split('|')) {
    const byCurrency = new Map();
    for (const amount of moneyAmountsInCell(cell)) {
      byCurrency.set(amount.currency, [...(byCurrency.get(amount.currency) ?? []), amount]);
    }
    for (const group of byCurrency.values()) {
      if (group.length !== 2) continue;
      const [first, second] = group;
      // The rate is one of the two figures; the other is the list price it was made from, or
      // the price on sale it was made into. Either way the two figures have to fit the
      // percentage the publisher stated.
      if (first.value === rate) {
        if (discountExplainsPair(first.value, second.value, off)) return true;
        if (discountExplainsPair(second.value, first.value, off)) return true;
      }
      if (second.value === rate) {
        if (discountExplainsPair(second.value, first.value, off)) return true;
        if (discountExplainsPair(first.value, second.value, off)) return true;
      }
    }
  }
  return false;
}

/**
 * The prices a table cell that prints a list price and a sale price states.
 *
 * The cell's own currency marker is kept, and the two figures are labelled by what the page
 * says about them: the price on sale is the one the discount applies to, and the list price is
 * the one the page calls original. A page that does not say which is which keeps only the price
 * on sale — the other figure would be a guess.
 */
export function discountPriceValues(cell, percent, { label = '', original = false } = {}) {
  const amounts = moneyAmountsInCell(cell);
  const byCurrency = new Map();
  for (const amount of amounts) {
    const list = byCurrency.get(amount.currency) ?? [];
    list.push(amount);
    byCurrency.set(amount.currency, list);
  }
  const values = [];
  for (const [currency, group] of byCurrency) {
    if (group.length !== 2) continue;
    const [first, second] = group;
    if (discountExplainsPair(first.value, second.value, percent)) {
      values.push({ currency, value: second.value, role: 'sale', label });
      values.push({ currency, value: first.value, role: 'list', label });
      continue;
    }
    if (discountExplainsPair(second.value, first.value, percent)) {
      values.push({ currency, value: first.value, role: 'sale', label });
      values.push({ currency, value: second.value, role: 'list', label });
      continue;
    }
  }
  if (!original) return values.filter((value) => value.role === 'sale');
  return values;
}

/**
 * The vendor prices a table prints as a list price and a price on sale.
 *
 * Ling's page prints both figures in one cell ("¥2.00 ¥0.50") and explains them in a sentence
 * far above the table ("Ling-3.1-flash 75% off"). The row on its own cannot be read: a cell
 * with two figures and no explanation is a choice the publisher did not make, and round 7
 * refused it. With the page's own sentence the pair is readable, and each price is published
 * under a label the page itself uses.
 *
 * The table must be the publisher's own: a page may print the same model again under a
 * "Third-Party Platforms" heading, and those are the platform's prices, not the vendor's.
 */
export function discountVendorPricing(pageText, modelName, { allowFamily = false } = {}) {
  const offer = discountOfferFromPage(pageText, modelName, { allowFamily });
  if (!offer) return [];
  const lines = String(pageText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const namesModel = modelCellMatcher(modelName, allowFamily);
  if (!namesModel) return [];

  const entries = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length < 2) continue;
    if (!namesModel(cells[0])) continue;

    // The header: the nearest table line above this row that prints no price.
    let headerIndex = -1;
    for (let above = index - 1; above >= 0 && above >= index - 40; above -= 1) {
      const candidate = lines[above];
      if (!candidate.includes('|')) continue;
      const headerCells = candidate.split('|').map((cell) => cell.trim()).filter(Boolean);
      if (headerCells.length === 0) continue;
      if (headerCells.some((cell) => parseMoneyCell(cell) !== null)) continue;
      headerIndex = above;
      break;
    }
    if (headerIndex < 0) continue;

    // The publisher's own table, not a platform's reprint of it. Only the table's own HEADINGS
    // count: a page may mention a platform in a sentence ("the same models on OpenRouter and
    // ZenMux are also discounted") and still print the publisher's own prices below it.
    const headings = lines.slice(Math.max(0, headerIndex - 8), headerIndex)
      .filter((candidate) => isHeadingLine(candidate));
    if (headings.some((heading) => /third[-\s]?party|openrouter|zenmux/i.test(heading))) continue;

    const headerCells = lines[headerIndex].split('|').map((cell) => cell.trim()).filter(Boolean);
    const rowCells = cells.slice(1);
    if (rowCells.length === 0) continue;
    const headers = headerCells.slice(-rowCells.length);
    if (headers.length < rowCells.length) continue;

    // The currency the page states for this table ("All prices below are in CNY.").
    const currencyLine = lines.slice(Math.max(0, headerIndex - 8), headerIndex)
      .reverse()
      .find((candidate) => /\b(?:USD|EUR|GBP|JPY|KRW|CNY|RMB)\b/.test(candidate));

    for (let position = 0; position < rowCells.length; position += 1) {
      const header = headers[position];
      const field = priceFieldForLabel(header);
      if (!field) continue;
      const amounts = moneyAmountsInCell(rowCells[position]);
      const byCurrency = new Map();
      for (const amount of amounts) {
        byCurrency.set(amount.currency, [...(byCurrency.get(amount.currency) ?? []), amount]);
      }
      const pairs = [...byCurrency.values()].filter((group) => group.length === 2);
      if (pairs.length === 0) continue;

      const start = currencyLine ? lines.indexOf(currencyLine) : headerIndex;
      const quote = squash(lines.slice(Math.min(start, headerIndex), index + 1).join(' '));
      if (quote.length < MIN_QUOTE_CHARS || quote.length > MAX_QUOTE_CHARS) continue;
      if (!quoteNamesModel(quote, modelName, { allowFamily })) continue;

      for (const [first, second] of pairs) {
        const sale = discountExplainsPair(first.value, second.value, percentOf(offer))
          ? { list: first, sale: second }
          : discountExplainsPair(second.value, first.value, percentOf(offer))
            ? { list: second, sale: first }
            : null;
        if (!sale) continue;
        // The currency the page states for this table ("All prices below are in CNY.").
        const currency = /\b(USD|EUR|GBP|JPY|KRW|CNY|RMB)\b/.exec(quote)?.[1] ?? '';
        const saleLabel = offer.label;
        const saleCondition = `${squash(header)} · ${saleLabel}`;
        if (!conditionInQuote(saleCondition, quote, { also: [offer.quote] })) continue;
        entries.push({
          condition: saleCondition,
          quote,
          ...(currency ? { currency } : {}),
          [field]: sale.sale.value,
          discount: { percent: offer.percent, quote: offer.quote }
        });
        const originalCondition = `${squash(header)} · original`;
        if (!conditionInQuote(originalCondition, quote, { also: [offer.quote] })) continue;
        entries.push({
          condition: originalCondition,
          quote,
          ...(currency ? { currency } : {}),
          [field]: sale.list.value,
          discount: { percent: offer.percent, quote: offer.quote }
        });
      }
    }
  }
  return entries;
}

/** The discount's percentage. */
function percentOf(offer) {
  return Number(offer?.percent ?? 0);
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
    // the quote has to name it, or a row from a sibling model becomes this model's fact. A page
    // that gives each version its own section says which version the passage belongs to, so the
    // quote is widened to that section's heading when the publisher marked one.
    if (page.modelSpecific === false && !quoteNamesModel(found.quote, modelName, { allowFamily })) {
      const section = sectionQuoteFor(page.text, modelName, found.quote, { allowFamily });
      if (!section) {
        rejected.push({ field, value: String(value ?? ''), quote: found.quote, sourceUrl, reason: `${where}: generic page quote does not name this model` });
        continue;
      }
      found.quote = section;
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
 * Is this the publisher's own model card for this model?
 *
 * A Hugging Face card on the publisher's own organisation is the publisher's own page for the
 * model — it is where they publish the card — so it may stand as the model's documentation when
 * no documentation page could be read. The card must name the model twice over: in its
 * repository name and in its title.
 *
 * The repository name must be the model, not a relative of it. "Motif-3" is the card for "Motif
 * 3"; "Motif-3-mini" is a different model, and a card that only *contains* the model's name is
 * a card for a sibling. The registry's own slug is accepted as well, because a registry listing
 * carries the version the catalogue's short name drops ("flint-v1.0:free" is "Flint (free)").
 */
export function isPublisherModelCard(page, modelName, { slug = '' } = {}) {
  if (!page || page.authority !== 'vendor') return false;
  if (!pageHasKind(page, 'hugging-face')) return false;
  let parsed;
  try {
    parsed = new URL(page.url);
  } catch {
    return false;
  }
  const parts = parsed.pathname.replace(/^\/+/, '').split('/').filter(Boolean);
  if (parts.length < 2) return false;
  const repo = parts[1];
  const wanted = [
    normaliseModelName(stripVariantSuffix(modelName)),
    normaliseModelName(stripVariantSuffix(String(slug ?? '').replace(/^.*\//, '')).replace(/:\w+$/, ''))
  ].filter(Boolean);
  if (!wanted.includes(normaliseModelName(repo))) return false;
  const title = squash(page.title ?? '');
  if (!title || !title.toLowerCase().includes(repo.toLowerCase())) return false;
  return true;
}

/**
 * The official-documentation fact for a fetched page.
 *
 * The page's own words are the quote, and they have to name the model, so a generic "Models —
 * Anthropic" index cannot become a model's documentation link. `officialDocUrl` is only ever the
 * URL that was actually fetched, never one the extractor proposed.
 *
 * There are four ways a publisher's own page can name the model, and they are tried in the order
 * a reader would prefer:
 *
 *   1. the page's title ("Claude Fable 5.2 - Claude Platform Docs");
 *   2. a section heading on the page — Google gives "gemini-omni-1.2-flash" and
 *      "gemini-omni-1.1-flash" a section each on one page, and the section is this version's;
 *   3. the publisher's own model card, whose repository name names this model;
 *   4. the page's own text — a documentation page that lists this model in its body is this
 *      model's documentation, because the publisher put the model on the page.
 *
 * The family name is never enough on its own for (1) or (3): "Pareto" is carried by three
 * catalogue rows, so a page that says only "Pareto" cannot answer for any one of them.
 */
export function officialDocFact(page, modelName, { allowFamily = false, slug = '' } = {}) {
  if (!page || page.authority !== 'vendor') return null;
  const isDocs = pageHasKind(page, 'docs') || pageHasKind(page, 'model-card');
  const isCard = isPublisherModelCard(page, modelName, { slug });
  if (!isDocs && !isCard) return null;
  const title = squash(page.title ?? '');

  // A stored quote has to be long enough for a reader to check (the validator wants 20 characters
  // or more), so a name the page prints in fewer characters than that cannot itself be the quote.
  const quoteFor = (needle) => {
    const found = findQuote(needle, page.text, { minChars: MIN_QUOTE_CHARS });
    return found ? found.quote : null;
  };

  // 1. The title names the model.
  if (title && quoteNamesModel(title, modelName, { allowFamily })) {
    const quote = quoteFor(title);
    if (quote) {
      return { field: 'officialDocUrl', value: page.url, quote, sourceUrl: page.url };
    }
  }

  const named = modelNamingLines(page.text, modelName, { allowFamily });

  // 2. A section heading names the model.
  for (const entry of named.filter((candidate) => candidate.heading)) {
    const quote = quoteFor(entry.line);
    if (quote) {
      return { field: 'officialDocUrl', value: page.url, quote, sourceUrl: page.url };
    }
  }

  // 3. The publisher's own model card.
  if (isCard) {
    const quote = quoteFor(title);
    if (quote) {
      return { field: 'officialDocUrl', value: page.url, quote, sourceUrl: page.url };
    }
  }

  // 4. The page's own text names the model. The family name is not enough here: a page that says
  // only "Pareto" is a page about the family, not about this row of it. Every naming line is
  // tried, because the first one may be the model's name on its own ("Nex-N2.6" as a heading) and
  // a quote that short cannot be checked.
  for (const entry of named.filter((candidate) => !candidate.heading)) {
    const quote = quoteFor(entry.line);
    if (quote) {
      return { field: 'officialDocUrl', value: page.url, quote, sourceUrl: page.url };
    }
  }
  return null;
}

/**
 * Which page is the model's own documentation?
 *
 * A page whose title names the model is the publisher's page for this one model, and it comes
 * first ("LFM3-1.7B - Liquid AI Docs"). The publisher's own model card comes next: it is the
 * publisher's page for exactly this model too, even though its title reads like a repository
 * path. Anything else is a page that names the model in a heading or in its text, and it is the
 * last choice. The rank is what makes the choice the same on every run, instead of whichever
 * page happened to be fetched first.
 */
export function officialDocRank(page, modelName, { allowFamily = false, slug = '' } = {}) {
  if (!page || page.authority !== 'vendor') return 99;
  if (isPublisherModelCard(page, modelName, { slug })) return 1;
  const title = squash(page.title ?? '');
  if (title && quoteNamesModel(title, modelName, { allowFamily })) return 0;
  return 2;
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
 *
 * A price table may print the same condition in several groups ("Cached input" under Standard
 * and under Batch), so a price is identified by its group as well as its condition: the group
 * is the price table's own heading, which the quote carries. The heading stays the same when the
 * publisher changes a price, so a changed price replaces the old one instead of sitting beside
 * it.
 */
function mergeVendorEntries(existing = [], refreshed = [], labelField, keyOf = null) {
  const current = Array.isArray(existing) ? existing : [];
  const fresh = Array.isArray(refreshed) ? refreshed : [];
  if (current.length === 0) return fresh;
  if (fresh.length === 0) return current;

  const keyFor = (entry) => (keyOf ? keyOf(entry) : entryKey(entry, labelField));
  const byKey = new Map();
  const order = [];
  for (const entry of current) {
    const key = keyFor(entry);
    if (!byKey.has(key)) order.push(key);
    byKey.set(key, entry);
  }
  for (const entry of fresh) {
    const key = keyFor(entry);
    if (!byKey.has(key)) order.push(key);
    byKey.set(key, entry);
  }
  return order.map((key) => byKey.get(key));
}

/** The key a vendor price is stored under: its page, its group and its condition. */
function pricingEntryKey(entry) {
  const label = squash(entry?.condition ?? '').toLowerCase();
  const group = squash(quoteHeading(entry?.quote)).toLowerCase();
  return `${urlKey(entry?.sourceUrl)}::${group}::${label || group}`;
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
    mergeVendorEntries(existing.vendorPricing, refreshed.vendorPricing, 'condition', pricingEntryKey),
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
      // A fact survives only while its own quote — or the page it was read from — still names
      // the model under the catalogue's **current** rules.
      //
      // This is not a formality. A quote that named the model when it was read can stop naming
      // it later: another model with the same family token joins the catalogue, and the family
      // rule that let a shared word stand in for the model's name is withdrawn. A fact kept
      // after that is a fact about a model nobody can check, and the row would publish a value
      // the evidence does not support.
      const sourceByUrl = new Map(
        (record.sources ?? []).map((entry) => [String(entry.url ?? '').replace(/\/+$/, ''), entry])
      );
      const namesModel = (text) => quoteNamesModel(text ?? '', modelName, { allowFamily });
      updated.facts = (record.facts ?? []).filter((fact) => {
        const source = sourceByUrl.get(String(fact.sourceUrl ?? '').replace(/\/+$/, ''));
        // The documentation link has to name the model in its own quote: it is the quote that
        // makes the link checkable.
        if (fact.field === 'officialDocUrl') return namesModel(fact.quote ?? '');
        return namesModel(source?.title ?? '') || namesModel(fact.quote ?? '');
      });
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
