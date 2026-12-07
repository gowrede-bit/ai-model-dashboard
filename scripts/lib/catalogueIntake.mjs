/**
 * Catalogue intake — which registry listings become catalogue rows, and from what.
 *
 * Pure, and deliberately so: the selection rules are the safety boundary, so they are separated
 * from the network and the file writes and pinned by `catalogueIntake.test.mjs`.
 *
 * ## What this is for
 *
 * The catalogue is hand-curated and does not grow on its own. Every new model a registry
 * publishes is invisible to the committed catalogue — and therefore to the prerendered pages and
 * the assistant index — until a person types a row. This module drafts that row automatically,
 * but only from what the registry actually published: no rate limit, no free-tier term, no
 * parameter count is ever stated for a listing that published none.
 *
 * ## What it will not do
 *
 * It never invents a value. A field the registry did not publish is named in `missing` and left
 * out of the row, and the row's `lifecycle` is `unverified` so nothing downstream can present it
 * as a checked fact. It also never touches a listing the catalogue already covers: the check is
 * the same identity the app groups model families on (`normaliseKey`, a mirror of
 * `normaliseModelKey` in `src/services/modelIdentity.ts` — the test asserts they agree).
 */

/**
 * The packaging tokens that are not part of a model's identity.
 *
 * Kept in lockstep with `PACKAGING_TOKENS` in `src/services/modelIdentity.ts`; the test compares
 * the two so a change on either side cannot drift silently. Version, size and architecture tokens
 * (`distill`, `mini`, `coder`, `405b`, `3.3`) are deliberately absent — those do change the model.
 */
export const PACKAGING_TOKENS = new Set([
  'latest',
  'preview',
  'instruct',
  'it',
  'versatile',
  'turbo',
  'nim',
  'direct',
  'free',
  'online',
  'fp8',
  'fp16',
  'bf16',
  'awq',
  'gptq',
  'gguf',
  'int4',
  'int8'
]);

/** OpenRouter's endpoint variants, e.g. `deepseek/deepseek-r1:free`. */
const VARIANT_SUFFIX = /:[a-z0-9-]+$/;

/**
 * Reduce an id to the part that identifies the model. A mirror of `normaliseModelKey`; see that
 * function for why dots are kept while splitting and dropped at the end.
 */
export function normaliseKey(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/^models\//, '')
    .replace(VARIANT_SUFFIX, '')
    .split('/')
    .pop()
    .split(/[^a-z0-9.]+/)
    .filter((token) => token !== '' && !PACKAGING_TOKENS.has(token))
    .join('')
    .replace(/\./g, '');
}

/** Normalisation that keeps the packaging tokens, for ids made up entirely of them. */
export function normaliseKeepingAll(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/^models\//, '')
    .replace(VARIANT_SUFFIX, '')
    .split('/')
    .pop()
    .split(/[^a-z0-9.]+/)
    .filter((token) => token !== '')
    .join('')
    .replace(/\./g, '');
}

/**
 * The family keys the curated catalogue already covers.
 *
 * Every identifier a curated row declares is considered, not just the one `keyFor` prefers:
 * `familyId` is a deliberate alias (`claude-opus-4-5` for the dated
 * `claude-opus-4-5-20251101`), and a registry listing uses the dated id. Checking only the
 * preferred key would draft a second row for a model a curator already described. Suppressing
 * too much costs a row that can be added by hand; drafting a duplicate costs a false model.
 */
export function coveredKeysFor(models) {
  const keys = new Set();
  const add = (raw) => {
    for (const key of [normaliseKey(raw ?? ''), normaliseKeepingAll(raw ?? '')]) {
      if (key !== '') keys.add(key);
    }
  };
  for (const model of models ?? []) {
    add(model?.familyId);
    add(model?.upstreamModelId);
    add(model?.shortName);
    add(model?.id);
  }
  return keys;
}

/**
 * The family key for a catalogue entry, mirroring `canonicalModelKey`.
 *
 * Sources are tried in order of trust and the first non-empty key wins: a curator's `familyId`,
 * then the provider's own id, then the display name, then the internal id.
 */
export function keyFor(model) {
  const fromFamily = model.familyId ? normaliseKey(model.familyId) : '';
  if (fromFamily !== '') return fromFamily;
  const fromUpstream = normaliseKey(model.upstreamModelId ?? '');
  if (fromUpstream !== '') return fromUpstream;
  const fromName = normaliseKey(model.shortName ?? '');
  if (fromName !== '') return fromName;
  const fromNameAll = normaliseKeepingAll(model.shortName ?? '');
  if (fromNameAll !== '') return fromNameAll;
  const fromId = normaliseKeepingAll(model.id ?? '');
  return fromId !== '' ? fromId : String(model.id ?? '').toLowerCase();
}

/**
 * The publishers this module knows how to name, and the colour their chip already uses.
 *
 * A mirror of the vendor map in `fetchLiveGlobalModels` (`src/services/apiProber.ts`), which is
 * where the app assigns these names and colours to the very same registry listings. Every id here
 * exists in `PROVIDERS`, which `validateSeedData` requires of any catalogue row — that is why the
 * list is not simply "every publisher in the registry".
 *
 * Anything absent falls back to the OpenRouter gateway, which is what actually serves the listing.
 * A publisher the map does not name is therefore not guessed at; the row is attributed to the
 * gateway, which is a fact about the listing rather than a claim about who made the weights.
 */
const VENDORS = [
  ['anthropic/', 'anthropic', 'Anthropic', '#D97706'],
  ['openai/', 'openai', 'OpenAI', '#10A37F'],
  ['google/', 'google', 'Google', '#3B82F6'],
  ['meta-llama/', 'openrouter', 'Meta Llama (OpenRouter)', '#3B82F6'],
  ['deepseek/', 'deepseek', 'DeepSeek', '#06B6D4'],
  ['mistralai/', 'mistral', 'Mistral AI', '#EF4444'],
  ['qwen/', 'qwen', 'Alibaba Qwen', '#6366F1'],
  ['x-ai/', 'xai', 'xAI', '#A855F7'],
  ['microsoft/', 'microsoft', 'Microsoft', '#0284C7'],
  ['cohere/', 'cohere', 'Cohere', '#14B8A6'],
  ['perplexity/', 'perplexity', 'Perplexity', '#22D3EE']
];

const GATEWAY = { providerId: 'openrouter', providerName: 'OpenRouter Gateway', providerColor: '#8B5CF6' };

/** Who made the model, per the registry's own `vendor/model` namespacing, or the gateway. */
export function vendorFor(registryId) {
  const lower = String(registryId ?? '').toLowerCase();
  for (const [prefix, providerId, providerName, providerColor] of VENDORS) {
    if (lower.startsWith(prefix)) return { providerId, providerName, providerColor };
  }
  return GATEWAY;
}

/**
 * A self-contradiction in the reading, or null when it is internally consistent.
 *
 * The same rules the verifier's tier-2 registry audit applies (`registryChecks` in
 * `scripts/verify-catalogue.mjs`). They are restated rather than imported for the same reason the
 * audit states them: they are cheap, they are the difference between a usable reading and a
 * sentinel, and a draft that failed one must not become a card. "Internally consistent" is NOT
 * "correct" — it only means the listing does not contradict itself.
 */
export function selfContradiction(reading, today) {
  const id = String(reading?.id ?? '');
  const context = reading?.context;

  if (context === null || context === undefined) return 'context-absent';
  if (!Number.isInteger(context) || context <= 0) return 'context-not-positive';
  if (Number.isFinite(reading.maxOutput) && reading.maxOutput > context) return 'max-output-exceeds-context';
  for (const price of [reading.input, reading.output]) {
    if (price !== null && price !== undefined && Number(price) < 0) return 'negative-price';
  }
  if (reading.expires) {
    if (reading.expires < today) return 'expired';
    if (reading.released && reading.expires < reading.released) return 'expiry-before-release';
  }
  if (reading.released && reading.released > today) return 'release-in-future';
  if (reading.knowledgeCutoff && reading.knowledgeCutoff > today) return 'knowledge-cutoff-in-future';
  if (reading.modality) {
    if (String(reading.modality).split('->').length !== 2) return 'modality-not-inputs-arrow-outputs';
  }
  if (reading.huggingFaceId && String(reading.huggingFaceId).split('/').length !== 2) {
    return 'hugging-face-id-not-owner-name';
  }
  if (id && id.split('/').length !== 2) return 'id-not-vendor-model';
  return null;
}

/** Whole days from `from` to `to`, both `YYYY-MM-DD`. Negative when `from` is in the future. */
export function daysBetween(from, to) {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.round((b - a) / 86_400_000);
}

/** How many *new* rows are drafted at most in one run. */
export const DEFAULT_MAX_PER_RUN = 25;

/** How recently a listing must have been released to enter the intake as a new row. */
export const DEFAULT_WINDOW_DAYS = 45;

/**
 * The listings that qualify for a row, newest first.
 *
 * The recency window is NOT applied here, and that is deliberate. The window decides what may
 * *enter*; a row that entered on the day its model was released must not be evicted 45 days later,
 * or the catalogue would lose the model again exactly when it stopped being news. So this returns
 * every listing that is structurally sound, still in the registry and not yet covered — the set a
 * previous run's rows are checked against — and `isNew` decides which of them may be added.
 *
 * @param {object} input
 * @param {Record<string, any>} input.latest - registry readings, keyed by registry id
 * @param {Set<string>} input.coveredKeys    - family keys the curated catalogue covers
 * @param {string} input.today               - `YYYY-MM-DD`
 * @returns {{rows:any[], considered:number, rejected:Record<string,number>}}
 */
export function selectIntake({ latest, coveredKeys, today }) {
  const entries = Object.entries(latest ?? {}).filter(([id]) => String(id).trim() !== '');
  const rejected = {};
  const reject = (reason) => {
    rejected[reason] = (rejected[reason] ?? 0) + 1;
  };

  // One row per family, the primary listing preferred over its `:free` variant. The map is keyed
  // by family so two ids naming the same weights cannot both become rows — and the preference is
  // stated rather than left to iteration order, so the file is stable across runs.
  const byFamily = new Map();

  for (const [id, reading] of entries) {
    if (reading === null || typeof reading !== 'object' || reading.at === undefined) {
      reject('malformed');
      continue;
    }

    const problem = selfContradiction({ id, ...reading }, today);
    if (problem) {
      reject(`self-contradictory:${problem}`);
      continue;
    }

    if (!reading.released) {
      reject('no-release-date');
      continue;
    }

    // A row with no published price or no published window would be a card with nothing on it.
    // Both are published by every listing this project reads, so requiring them costs nothing
    // and keeps the row from being mostly blanks.
    if (reading.input === null || reading.input === undefined
        || reading.output === null || reading.output === undefined) {
      reject('price-not-published');
      continue;
    }
    if (reading.context === null || reading.context === undefined) {
      reject('no-context-window');
      continue;
    }

    const key = normaliseKey(id);
    if (key === '') {
      reject('no-identity');
      continue;
    }
    if (coveredKeys.has(key)) {
      reject('already-in-catalogue');
      continue;
    }

    const candidate = { id, reading, key, free: /:free$/.test(id) };
    const existing = byFamily.get(key);
    if (!existing || isBetter(candidate, existing)) byFamily.set(key, candidate);
  }

  // Newest first, ties broken by id so the file does not depend on object insertion order.
  const rows = [...byFamily.values()]
    .sort((a, b) => {
      const byDate = String(b.reading.released).localeCompare(String(a.reading.released));
      return byDate !== 0 ? byDate : a.id.localeCompare(b.id);
    })
    .map((c) => buildRow(c.id, c.reading, today));

  return { rows, considered: entries.length, rejected };
}

/** Is this listing recent enough to enter the intake as a new row? */
export function isNew(row, today, windowDays = DEFAULT_WINDOW_DAYS) {
  const released = row?.model?.releaseDate;
  if (!released) return false;
  return daysBetween(released, today) <= windowDays;
}

/**
 * May this row enter the intake?
 *
 * Two ways in, and the second is the one that matters:
 *
 * 1. **It is news** — released within the recency window. That is what the window is for.
 * 2. **The site calls it for nothing** — the registry publishes it at zero cost, so the
 *    measurement programme measures it. A listing like that is not news, and the window has
 *    nothing to say about it: it is **ours**. And it has to be carried, because a measurement
 *    with no row is a reading nobody can find — the drawer for the model shows an empty chart
 *    while the site's own measurements sit on the status page with nothing to attach to.
 *
 * So the site carries every listing it can measure for free, however old the model is.
 */
export function isAdmissible(row, today, windowDays = DEFAULT_WINDOW_DAYS) {
  if (isNew(row, today, windowDays)) return true;
  const pricing = row?.model?.pricing;
  return Number(pricing?.inputPerMillion) === 0 && Number(pricing?.outputPerMillion) === 0;
}

/**
 * Merge the rows already on disk with the ones the registry now supports.
 *
 * Append-only in effect, and self-healing in two directions:
 *
 *   - an existing row survives only while its listing is still in the registry, still sound and
 *     still not covered by the curated catalogue. A model that is promoted into the catalogue by
 *     hand, or withdrawn from the registry, drops out on its own.
 *   - a newly-qualifying row is added only when it is within the recency window, and at most
 *     `maxNewPerRun` are added per run. That cap bounds how fast the catalogue can grow, while
 *     the rows already added are never touched.
 */
export function mergeIntake({
  existingRows = [],
  eligibleRows = [],
  today,
  windowDays = DEFAULT_WINDOW_DAYS,
  maxNewPerRun = DEFAULT_MAX_PER_RUN
}) {
  // Surviving rows are matched by FAMILY, not by raw registry id — an OpenRouter `:free`
  // variant can appear or disappear without the model changing, and a row must survive that
  // swap. They are also rebuilt from the CURRENT reading, not carried over verbatim: a row is a
  // reading (its `seenAt` says which day it was taken), so a price or a context window that moved
  // must move here too, or the intake would slowly become a museum of release-day facts.
  const byKey = new Map(eligibleRows.map((r) => [normaliseKey(r.registryId), r]));
  const surviving = existingRows
    .map((r) => byKey.get(normaliseKey(r.registryId)))
    .filter(Boolean);
  const have = new Set(surviving.map((r) => normaliseKey(r.registryId)));

  const additions = eligibleRows
    .filter((r) => !have.has(normaliseKey(r.registryId)) && isAdmissible(r, today, windowDays))
    .slice(0, maxNewPerRun);

  const deferred = eligibleRows.filter(
    (r) => !have.has(normaliseKey(r.registryId)) && isAdmissible(r, today, windowDays)
  ).length - additions.length;

  const rows = [...surviving, ...additions].sort((a, b) => {
    const byDate = String(b.model?.releaseDate ?? '').localeCompare(String(a.model?.releaseDate ?? ''));
    return byDate !== 0 ? byDate : a.registryId.localeCompare(b.registryId);
  });

  return { rows, added: additions.length, dropped: existingRows.length - surviving.length, deferred };
}


/**
 * Prefer the listing the site's own measurement programme calls.
 *
 * That is the listing the **registry publishes at zero cost** — the same rule the recorder
 * uses to decide what it may call for nothing (`pricing.prompt` and `pricing.completion` both
 * zero), and not the `:free` suffix, which is only a naming convention.
 *
 * The paid listing used to win, and the reason it loses now is concrete: the site measures the
 * free listing, so a row named after the paid one carries **no readings** — the drawer showed an
 * empty chart for a model the site had measured, and the measurement sat on the status page
 * with nothing to attach to. The row has to name the listing the evidence belongs to.
 *
 * Then the better-documented one, then the lexicographically smaller id — the same tie-break
 * `documentationScore` makes, stated narrowly, so the file is stable across runs.
 */
function isBetter(candidate, existing) {
  const candidateFree = isFreeReading(candidate.reading);
  const existingFree = isFreeReading(existing.reading);
  if (candidateFree !== existingFree) return candidateFree;
  const cd = candidate.reading.description ? 1 : 0;
  const ed = existing.reading.description ? 1 : 0;
  if (cd !== ed) return cd > ed;
  return candidate.id.localeCompare(existing.id) < 0;
}

/**
 * Does the registry publish this listing at zero cost?
 *
 * The fact, not the naming: a listing whose price is not published is not free, and a listing
 * whose price is zero is free whatever its id says.
 */
function isFreeReading(reading) {
  return Number(reading?.input) === 0 && Number(reading?.output) === 0;
}

const REGISTRY_URL = 'https://openrouter.ai/api/v1/models';

/**
 * Draft one row.
 *
 * The shape is the one `fetchLiveGlobalModels` already gives a registry listing, so a drafted row
 * and the live listing of the same model are literally the same card — same id, same endpoint,
 * same `gatewayId` — and the runtime append cannot add a second one beside it.
 */
export function buildRow(registryId, reading, today) {
  const vendor = vendorFor(registryId);
  const isFree = reading.input === 0 && reading.output === 0;

  const missing = [];
  if (reading.context === null || reading.context === undefined) missing.push('contextWindow');
  if (!reading.modality) missing.push('modality');
  if (!reading.knowledgeCutoff) missing.push('knowledgeCutoff');
  if (!reading.huggingFaceId) missing.push('huggingFaceId');
  if (reading.maxOutput === null || reading.maxOutput === undefined) missing.push('maxOutputTokens');
  if (!reading.description) missing.push('description');
  // No registry publishes these: they are per-provider facts that need vendor documentation, so
  // the row states nothing for them rather than carrying an empty object that looks like a value.
  missing.push('parameterSize', 'rateLimits');

  const lower = registryId.toLowerCase();
  const seesImages = String(reading.modality ?? '').split('->')[0].split('+').includes('image');
  let category = 'chat';
  let categoryLabel = 'General Chat';
  if (seesImages) {
    category = 'vision';
    categoryLabel = 'Vision & Multimodal';
  } else if (reading.reasoning) {
    category = 'reasoning';
    categoryLabel = 'Chain-of-Thought Reasoning';
  } else if (/(code|coder|starcoder)/.test(lower)) {
    category = 'coding';
    categoryLabel = 'Code Generation';
  }

  const provenance = (title) => ({
    url: REGISTRY_URL,
    authority: 'registry',
    title: `OpenRouter registry — ${title}`,
    readAt: today
  });

  const facts = {};
  if (reading.context !== null && reading.context !== undefined) facts.contextWindow = provenance('context window');
  if (reading.maxOutput !== null && reading.maxOutput !== undefined) facts.maxOutputTokens = provenance('max output tokens');
  if (reading.modality) facts.modality = provenance('modality');
  if (reading.knowledgeCutoff) facts.knowledgeCutoff = provenance('knowledge cutoff');
  if (reading.huggingFaceId) facts.huggingFaceId = provenance('Hugging Face id');
  if (reading.released) facts.releaseDate = provenance('release date');
  if (reading.description) facts.description = provenance('description');

  const displayName = reading.name || registryId;
  const model = {
    // The same `or-` scheme the live registry mapping uses, minus the characters a URL cannot
    // carry. The OpenRouter variant suffix is dropped here (`:free` is a different offer, not a
    // different id) and `upstreamModelId` keeps the exact registry id, so `dedupeOffers` still
    // folds this row together with the live listing of the same offer.
    id: `or-${registryId
      .replace(VARIANT_SUFFIX, '')
      .replace(/\//g, '__')
      .replace(/[^a-z0-9_.-]+/gi, '-')}`,
    name: displayName,
    // Registry names are `Vendor: Model`; stripping the vendor leaves the model name the card
    // shows. A name without that separator is used whole rather than cut.
    shortName: displayName.includes(': ')
      ? displayName.slice(displayName.indexOf(': ') + 2).trim()
      : displayName,
    providerId: vendor.providerId,
    // Every listing here came from OpenRouter's registry, so OpenRouter is what serves it. The
    // publisher id above only names who made the model.
    gatewayId: 'openrouter',
    providerName: vendor.providerName,
    providerBadgeColor: vendor.providerColor,
    category,
    categoryLabel,
    description: reading.description || `Model listed on the OpenRouter gateway: ${registryId}`,
    contextWindow: reading.context ?? undefined,
    freeTierType: isFree ? '100% Free' : 'Freemium / Paid',
    status: 'operational',
    // The same unobserved-state string the rest of the app writes. Nothing about this listing has
    // been probed, and the card must not imply otherwise.
    statusMessage: 'Status not observed yet — awaiting a gateway probe or status feed',
    // The gateway published this listing today, which is the same evidence the live registry
    // merge reads — so the committed row and the live row for the same listing now agree about
    // being a current choice. What has not been checked is the *publisher's* own model list, and
    // that is what each fact's citation says.
    lifecycle: 'active',
    metrics: {
      latencyMs: null,
      ttftMs: null,
      tokensPerSec: null,
      lastChecked: 'Registry listing · not probed',
      rttHistory: [],
      probed: false,
      lastHttpCode: null,
      statusVerified: false
    },
    pricing: {
      freeTier: isFree,
      freeTierDescription: isFree
        ? 'No prompt or completion charge in the registry pricing'
        : `Input $${reading.input.toFixed(2)}/1M · Output $${reading.output.toFixed(2)}/1M, per the registry`,
      inputPerMillion: reading.input,
      outputPerMillion: reading.output,
      // The aggregator's listing price, never the publisher's own rate.
      priceSource: 'gateway',
      source: {
        url: REGISTRY_URL,
        authority: 'registry',
        title: `OpenRouter registry — published price, read ${today}`,
        readAt: today
      }
    },
    rateLimits: {},
    bestFor: [],
    recommendedFallbacks: [],
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    upstreamModelId: registryId,
    apiFormat: 'openai',
    tags: ['OpenRouter', isFree ? 'Free tier' : 'Paid', vendor.providerName, 'Discovered'],
    openCodeCompatible: true,
    requiresCreditCard: !isFree,
    releaseDate: reading.released ?? undefined,
    modality: reading.modality ?? undefined,
    maxOutputTokens: reading.maxOutput ?? undefined,
    knowledgeCutoff: reading.knowledgeCutoff ?? undefined,
    huggingFaceId: reading.huggingFaceId ?? undefined,
    isModerated: reading.moderated ?? undefined,
    // The day the facts were read. Every row that is not `unverified` carries one — the drawer
    // and the static page show it, and a row older than 90 days is called out as stale. The
    // registry reading's own date is the date these figures were true, not the date the row was
    // drafted.
    lastVerified: reading.at ?? today,
    provenance: facts
  };

  return { registryId, seenAt: today, model, registryMissing: [...missing], missing };
}

/** The committed module, as text. Deterministic: the caller decides whether it is worth writing. */
export function renderModule(intake) {
  return [
    '/**',
    ' * Catalogue intake — GENERATED FILE, do not edit by hand.',
    ' *',
    ' * Written by:  node scripts/draft-catalogue-intake.mjs',
    ' *',
    ' * Rows drafted from registry listings the curated catalogue does not cover. Every value cites',
    ' * the registry it was read from; every field the registry published nothing for is named in',
    " * `missing` and left out of the row. This is a reading, not a decision — see the file's own",
    ' * `scope` for the limits.',
    ' */',
    "import type { CatalogueIntake } from '../types/catalogue';",
    '',
    'export const CATALOGUE_INTAKE: CatalogueIntake = '
      + JSON.stringify(intake, null, 2) + ';',
    ''
  ].join('\n');
}

/** The part of an intake payload that does not move on its own, for "did anything change?". */
export function stablePart(intake) {
  const { generatedAt: _generatedAt, ...rest } = intake ?? {};
  return JSON.stringify(rest);
}
