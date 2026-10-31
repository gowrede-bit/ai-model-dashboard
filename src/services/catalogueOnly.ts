import type { AIModel } from '../types/model';
import type { ReferencePriceSnapshot } from '../types/referencePrices';
import { PROVIDERS } from '../data/providersData';
import { normaliseModelKey } from './modelIdentity';

/**
 * The catalogue-only models: priced by a third-party catalogue, and shown by no provider.
 *
 * ## What this list is
 *
 * LiteLLM's and models.dev's catalogues transcribe what vendors publish. A row in one of them
 * means *"someone wrote this model down"* — it does **not** mean the provider serves it today.
 * The catalogue's own cards mean the opposite: a provider's endpoint returned that model, so a
 * reader could check it in a browser tab.
 *
 * Those are different claims, so this list keeps them apart. It is published on the price page
 * — the page whose subject is prices — and it is explicitly **not** a set of catalogue cards.
 * A model here has no measured latency, no measured TTFT, and no verified availability.
 *
 * ## What it is not
 *
 * It is not a list of dead models. A catalogue keeps rows after a provider retires a model, so
 * some of these are certainly unserved. That is exactly why they are labelled rather than
 * promoted: the coverage is real and worth seeing, and the claim made about each row is only
 * "a catalogue lists this".
 *
 * ## The exclusion rule, and why it is per-provider
 *
 * A row is excluded when **that provider's own endpoint** hands us the model. The rule has to be
 * per-provider because a model id is not a model: `claude-opus-5` on DeepInfra is a *different
 * offer* from `claude-opus-5` on Anthropic. Comparing bare ids across every rail would drop
 * Anthropic's row because a gateway happens to serve the same weights — and that row is exactly
 * the one worth showing, because Anthropic is the vendor whose own endpoint never listed it.
 *
 * So an id is matched against the listings **of the same provider**, and against the OpenRouter
 * registry separately (a registry key carries the vendor as its first segment, so the vendor must
 * match too, or `together/llama-3.3-70b` would exclude a Groq row).
 *
 * ## Why dated variants are dropped
 *
 * `command-a-reasoning-08-2025` and `command-a-reasoning` are the same model at two dates, and a
 * dated id is a snapshot rather than a distinct chat model. A dated id whose undated sibling is
 * *not* in the list is kept, because then the dated id is the only spelling of that model anyone
 * published and dropping it would lose the model entirely.
 */

/**
 * The provider's display name for a catalogue row.
 *
 * The catalogue's provider slug is what the price book keys on — `volcengine_ark`,
 * `tencent_hunyuan` — and it is not what a reader calls the provider. Where the catalogue has a
 * provider record the record's name is used; where it does not, the slug is shown unchanged
 * rather than guessed at. A wrong name here would be a claim about a company the site has never
 * checked.
 *
 * The record is read from `providersData`, so both renderers — the prerendered document and the
 * React page — name a provider the same way.
 */
export function catalogueProviderName(providerId: string): string {
  return PROVIDERS.find((provider) => provider.id === providerId)?.name ?? providerId;
}

/**
 * The display name of each third-party catalogue.
 *
 * The row says which catalogue transcribed the price, because the two are not the same claim:
 * LiteLLM's figure and models.dev's figure for the same model can differ, and neither is the
 * provider's own published rate.
 */
export const CATALOGUE_NAME: Record<string, string> = {
  litellm: 'LiteLLM',
  modelsdev: 'models.dev'
};

/** One row of the catalogue-only list: `[providerId, modelId, input, output, source]`. */
export type CatalogueOnlyRow = [
  providerId: string,
  modelId: string,
  input: number | null,
  output: number | null,
  source: string
];

/** Everything the projection needs to decide what the catalogue already shows. */
export interface CatalogueOnlyInputs {
  /** The third-party price catalogues. */
  reference: ReferencePriceSnapshot;
  /** The curated cards — provider plus the id that provider's endpoint published. */
  curated: AIModel[];
  /**
   * Ids published by providers whose own `/models` endpoint records a price, keyed
   * `${providerId}:${modelId}` exactly as the provider published it.
   */
  providerEndpoints: readonly string[];
  /**
   * OpenRouter registry keys, `vendor/model` — the vendor segment is part of the key and must
   * match, or one provider's row would exclude another's.
   */
  registryKeys: readonly string[];
}

/**
 * The model an alias id points at, or null when the id is not an alias.
 *
 * Two shapes, both of which the catalogues publish:
 *
 *   - **Dated** — `gpt-5-nano-2025-08-07` → `gpt-5-nano`. A snapshot of a model, not a model
 *     of its own. The month-year form (`command-a-03-2025` → `command-a`) is the same thing.
 *   - **Alias** — `gemini-flash-latest` → `gemini-flash`, `claude-mythos-preview` →
 *     `claude-mythos`. A floating pointer that resolves to whatever is current today.
 */
function pointerTarget(modelId: string): string | null {
  const dated = modelId.match(/^(.*?)[-_](20\d{2}[-_]?\d{2}[-_]?\d{2}|\d{2}[-_]?20\d{2})$/);
  if (dated) return dated[1];

  const alias = modelId.match(/^(.*?)[-_](latest|preview)$/i);
  if (alias) return alias[1];

  return null;
}

/**
 * A listing that is not a chat model, and so does not belong on this page.
 *
 * Every figure on the price page is per **1M tokens**, and a chat completion is the only thing
 * that unit describes. A text-to-speech model is priced per character, an image model per image,
 * an embedding model per token of a different kind — putting any of them in a table headed
 * "Input / Output" would attach a per-token price to something that is not sold per token.
 *
 * The families below are the ones the two catalogues actually publish under these names. The
 * rule is deliberately a *name* rule: neither catalogue carries a modality field this project
 * can read, so the alternative to a name rule is publishing the whole list and letting a video
 * generator sit beside a chat model under a price unit that does not apply to it.
 *
 * Three things deliberately do **not** appear here:
 *
 *   - `audio` — `gpt-audio` and `gemini-*-native-audio` are chat models that also speak. They
 *     answer a chat request and return text, so their per-token price is a real figure.
 *   - `vision` / `vl` — a model that *accepts* an image is still a chat model.
 *   - `code` / `coder` / `codex` — a code model is a chat model with a speciality.
 */
const NON_CHAT = new RegExp(
  [
    // Embeddings and rerankers — priced per token of input, but they return a vector, not text.
    'embed',
    'bge',
    '\\be5-',
    '\\bgte-',
    'nomic',
    'minilm',
    'sentence-transformers',
    'voyage',
    'rerank',
    '\\brank\\b',
    // Moderation and guardrail classifiers.
    'guard',
    'moderation',
    // Image generation.
    '\\bimage\\b',
    'imagen',
    'dall-e',
    'flux',
    'stable-diffusion',
    'nano-banana',
    'seedream',
    // Video generation.
    '\\bvideo\\b',
    '\\bi2v\\b',
    '\\bt2v\\b',
    '\\br2v\\b',
    '\\bv2v\\b',
    '\\bsora\\b',
    '\\bveo\\b',
    'imagine',
    'seedance',
    '\\bwan\\d',
    // Speech and music generation.
    '\\btts\\b',
    'whisper',
    'transcri',
    'speech',
    '\\bvoice\\b',
    'orpheus',
    'lyria',
    '\\bmusic\\b',
    // Document parsing.
    '\\bocr\\b'
  ].join('|'),
  'i'
);

/**
 * Catalogue keys that are not models at all.
 *
 * OpenAI's catalogue lists `container` and DeepSeek's lists `search` — API surfaces rather than
 * model ids. They carry no price and have no weights, so a row for either would be a row about
 * nothing.
 */
const NOT_A_MODEL = new Set(['container', 'search']);

/**
 * Whether an id is a fine-tune of a model rather than a model.
 *
 * OpenAI publishes `ft:gpt-4o-mini-2024-07-18`-style keys for fine-tuning. They are priced per
 * token, so the unit is right — but the id names a customer's own fine-tuned copy, not something
 * a provider's `/models` endpoint will ever hand a reader. Listing one would suggest a model
 * exists that nobody else can call.
 */
const isFineTune = (modelId: string) => /^ft:/i.test(modelId);

/**
 * Whether this row belongs on the page: a chat model, priced, and a real model id.
 */
function isChatListing(modelId: string): boolean {
  if (NOT_A_MODEL.has(modelId.toLowerCase())) return false;
  if (isFineTune(modelId)) return false;
  return !NON_CHAT.test(modelId);
}

/**
 * Project the catalogue-only list.
 *
 * Ordered by provider, then cheapest first within each provider — see the sort at the end for
 * why a flat price order does not work at this size.
 */
export function catalogueOnlyModels(inputs: CatalogueOnlyInputs): CatalogueOnlyRow[] {
  const { reference, curated, providerEndpoints, registryKeys } = inputs;

  // What this provider's own endpoint published, per provider.
  const curatedByProvider = new Map<string, Set<string>>();
  for (const model of curated) {
    for (const id of [model.id, model.upstreamModelId].filter(Boolean)) {
      const key = String(id).toLowerCase();
      const set = curatedByProvider.get(model.providerId) ?? new Set<string>();
      set.add(key);
      curatedByProvider.set(model.providerId, set);
    }
  }

  const endpointIds = new Set(providerEndpoints.map((key) => key.toLowerCase()));

  // The registry lists `vendor/model`, and the vendor segment is the publisher. A row is
  // excluded when *that vendor's* registry entry names the model — comparing the model segment
  // alone would let `together/llama-3.3-70b` suppress a Groq row, which is the opposite of the
  // truth: it would hide the row for the vendor that never listed it.
  const registryByVendor = new Map<string, Set<string>>();
  for (const key of registryKeys) {
    const [vendor, ...rest] = key.toLowerCase().split('/');
    const model = rest.join('/');
    if (!model) continue;
    const set = registryByVendor.get(vendor) ?? new Set<string>();
    set.add(model);
    registryByVendor.set(vendor, set);
  }

  const rows: CatalogueOnlyRow[] = [];
  const seen = new Set<string>();

  for (const [key, entry] of Object.entries(reference.entries ?? {})) {
    const providerId = key.split(':')[0];
    // The store's keys are `provider:model:` — the trailing segment is the packaging slot, empty
    // for most entries. It is not part of the id, and leaving it on made every comparison miss.
    const modelId = key.split(/:(.+)/)[1]?.replace(/:$/, '') ?? '';
    if (!modelId) continue;

    const lower = modelId.toLowerCase();

    // This provider's own endpoint hands us the model → the catalogue already shows it.
    if (curatedByProvider.get(providerId)?.has(lower)) continue;
    if (endpointIds.has(`${providerId}:${lower}`)) continue;
    if (registryByVendor.get(providerId)?.has(lower)) continue;

    // Not a chat model, or not a model at all.
    if (!isChatListing(modelId)) continue;

    // A reading with no price in it is not a price — the catalogue listed the model and
    // published no figure, which is "not published", not "$0". `referencePriceFor` in
    // `services/referencePrices.ts` applies the same rule to the same rows, so a row here and
    // a card built from it agree about what counts as a price.
    if (entry.input === null && entry.output === null) continue;

    const dedupe = `${providerId}:${lower}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);

    rows.push([providerId, modelId, entry.input ?? null, entry.output ?? null, entry.source]);
  }

  // A dated id and an alias id are **pointers**, not distinct chat models: `gemini-flash-latest`
  // is whatever Gemini Flash currently is, and `gpt-5-nano-2025-08-07` is a snapshot of
  // `gpt-5-nano`. Both are dropped — but only when the pointer's target is also listed, since
  // `command-a-03-2025` is the only spelling of that model anyone published.
  const listedIds = new Set(rows.map(([, modelId]) => modelId.toLowerCase()));
  const withoutPointers = rows.filter(([, modelId]) => {
    const target = pointerTarget(modelId);
    if (!target) return true;
    return !listedIds.has(target.toLowerCase());
  });

  // Grouped by provider, then cheapest first inside each group.
  //
  // A flat list of several hundred rows sorted by price alone is a wall: the reader's question
  // is "what does this provider have that I cannot see", and answering it needs the provider
  // rows together. Within a group, price order is the useful one.
  withoutPointers.sort((a, b) => {
    const byProvider = catalogueProviderName(a[0]).localeCompare(catalogueProviderName(b[0]));
    if (byProvider !== 0) return byProvider;
    return (
      (a[2] ?? Number.POSITIVE_INFINITY) - (b[2] ?? Number.POSITIVE_INFINITY) ||
      a[1].localeCompare(b[1])
    );
  });

  return withoutPointers;
}

/**
 * The canonical identity of a catalogue-only model id.
 *
 * Exposed so the rule that decides identity stays the catalogue's own: `normaliseModelKey` is
 * what the site already groups families on, and a second, looser matcher here would be a second
 * identity claim the app is not making.
 */
export function catalogueOnlyKey(modelId: string): string {
  return normaliseModelKey(modelId);
}
