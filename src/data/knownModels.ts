/**
 * The models this site knows about and cannot call.
 *
 * ## What this is
 *
 * The price catalogues — LiteLLM and models.dev — publish rows for hundreds of hosts. Most of
 * those hosts are rails this site can reach, and their models are in the catalogue. Some are
 * not: Bedrock's ids are region-qualified, Azure's are deployment names, Replicate's are model
 * versions, and a handful of hosts publish an OpenAI-compatible route that this site simply has
 * no adapter for.
 *
 * Those models are real, and they are priced. They are not catalogue rows, because a row this
 * site cannot call cannot be measured, cannot be copied into a drop-in configuration and cannot
 * be fallback-routed to — the three things this site exists to do.
 *
 * So they get their own index, outside the catalogue: named, counted, priced, dated, and
 * labelled with the reason each rail is not callable. Nothing here enters the catalogue, and
 * nothing here changes a number in the filter rail.
 *
 * ## Why the rails are declared here rather than discovered
 *
 * A rail is a **host**, and a host is a publishing decision, not a data field. The catalogues
 * also carry rows for search endpoints, tool calls, transcription and image models, resellers,
 * and LiteLLM's own synthetic test rows — none of which are chat models a reader would measure
 * with this site. The list below is the rails this index covers, each with the reason it is not
 * callable, and the page says what it does not cover.
 */

/** How a rail's ids are shaped, which decides what its rows can honestly be called. */
export type KnownRailKind =
  /** The ids name a region and a model: one model, many ids. */
  | 'region-qualified'
  /** The ids are deployment names, so each row is a deployment rather than a model. */
  | 'deployment'
  /** The rail serves model versions rather than models. */
  | 'versions'
  /** The rail serves models this site has no adapter for. */
  | 'platform';

export interface KnownRail {
  /** The site's own id for the rail. */
  id: string;
  /** How the rail is named to a reader. */
  label: string;
  /** The catalogue's provider slugs for this rail. A trailing `*` matches a prefix. */
  slugs: string[];
  /** What a row on this rail is. */
  kind: KnownRailKind;
  /** Why this site cannot call it. One sentence, and it has to be true. */
  why: string;
}

/**
 * The rails this index covers.
 *
 * Ordered by size, largest first, because that is the order a reader wants them in.
 *
 * **Fireworks left this list on 2026-12-10.** Its chat route was probed directly and it is
 * live — it answers 404 with *"Model not found, inaccessible, and/or not deployed"*, which is a
 * route that parsed the request and then complained about the model — so its models are now
 * catalogue rows the reader can measure, not index rows.
 */
export const KNOWN_MODEL_RAILS: KnownRail[] = [
  {
    id: 'bedrock',
    label: 'Amazon Bedrock',
    slugs: ['bedrock', 'bedrock_converse', 'bedrock_mantle'],
    kind: 'region-qualified',
    why:
      'The ids are region-qualified (`us.anthropic.claude-3-5-haiku-20241022-v1:0`), so matching ' +
      'one to a model would be a coincidence rather than a lookup.'
  },
  {
    id: 'azure',
    label: 'Microsoft Azure',
    slugs: ['azure', 'azure_ai'],
    kind: 'deployment',
    why:
      'The ids are deployment names (`gpt-4o-deployment-42`), not model ids — so a row here is a ' +
      'deployment somebody created, not a model to choose between.'
  },
  {
    id: 'replicate',
    label: 'Replicate',
    slugs: ['replicate'],
    kind: 'versions',
    why:
      'Its chat route exists — it answers 401 without a key — but it serves model versions rather ' +
      'than models, so a row here is a version somebody pinned.'
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    slugs: ['perplexity', 'perplexity_orchestrator'],
    kind: 'platform',
    why:
      'Its catalogue route answers 404, and its chat surface is its own shape rather than an ' +
      'OpenAI-compatible one.'
  },
  {
    id: 'vertex',
    label: 'Google Vertex',
    slugs: ['vertex_ai*'],
    kind: 'region-qualified',
    why: "The publisher's own endpoint, region-qualified like Bedrock."
  },
  {
    id: 'vercel',
    label: 'Vercel AI Gateway',
    slugs: ['vercel_ai_gateway'],
    kind: 'platform',
    why:
      'The chat route is live — it answers 401 without a key — and its model list is **keyless**: ' +
      '535 models with the gateway’s own prices, context windows and types, read from its own ' +
      'endpoint. The price catalogue’s rows for it are fifty models the gateway no longer lists, ' +
      'plus ten embedding and four evaluation endpoints, so this site does not take its rows ' +
      'from a transcription. The next pass reads Vercel’s own list and publishes the 329 ' +
      'language models it actually serves, at the gateway’s own prices.'
  },
  {
    id: 'databricks',
    label: 'Databricks',
    slugs: ['databricks'],
    kind: 'platform',
    why:
      'Its models are served from per-deployment endpoints — `/serving-endpoints/<deployment>` — ' +
      'so there is no single route to call and no single list to read. The host answers its ' +
      'web interface where an API route would be.'
  },
  {
    id: 'github-copilot',
    label: 'GitHub Copilot',
    slugs: ['github_copilot'],
    kind: 'platform',
    why:
      'The host the catalogue names answers every path with a plain `OK`, so this site cannot ' +
      'confirm a chat route there. Copilot’s models are served inside a coding product, not as ' +
      'a public rail.'
  },
  {
    id: 'oci',
    label: 'Oracle Cloud Infrastructure',
    slugs: ['oci'],
    kind: 'platform',
    why:
      'The route answers 401 in Oracle’s own request format (`{"code": "401", …}`), which this ' +
      'app does not speak — it speaks OpenAI’s shape and Anthropic’s.'
  },
  {
    id: 'snowflake',
    label: 'Snowflake',
    slugs: ['snowflake'],
    kind: 'platform',
    why:
      'Snowflake serves models from per-account endpoints, so there is no shared host to call, ' +
      'and the host the catalogue names does not resolve.'
  },
  {
    id: 'baseten',
    label: 'Baseten',
    slugs: ['baseten'],
    kind: 'platform',
    why:
      'The chat route is live — it answers 401 "Authentication required" — but the price ' +
      'catalogue’s rows for it are deployment names (`decision-models/baseten-bison-latest`), ' +
      'not models, and the model list needs a key. A reader with a Baseten key reaches the rail ' +
      'through discovery; the catalogue’s rows are not rows this site can call.'
  },
  {
    id: 'inference-apis',
    label: 'Inference APIs',
    slugs: ['inferenceapis'],
    kind: 'platform',
    why:
      'The route answers 500 to a request this site cannot shape correctly, so this site cannot ' +
      'call it and cannot say what the failure means.'
  },
  {
    id: 'watsonx',
    label: 'IBM watsonx',
    slugs: ['watsonx'],
    kind: 'platform',
    why:
      'The route is live — it answers 401 with IBM’s error shape — but it is IBM’s own request ' +
      'format, which this app does not speak.'
  },
  {
    id: 'wandb',
    label: 'Weights & Biases',
    slugs: ['wandb'],
    kind: 'platform',
    why: 'The host the catalogue names does not resolve.'
  },
  {
    id: 'cloudflare',
    label: 'Cloudflare Workers AI',
    slugs: ['cloudflare'],
    kind: 'platform',
    why:
      'The Workers AI route is account-scoped — it lives under `/accounts/<account-id>/` — so ' +
      'there is no shared endpoint to call.'
  },
  {
    id: 'qwen-platforms',
    label: 'Alibaba Qwen platforms',
    slugs: ['qwen_ai_platform', 'qwencloud'],
    kind: 'platform',
    why:
      'Alibaba serves these from Model Studio and Qwen Cloud, which are different endpoints from ' +
      'the DashScope rail this site reads — and the catalogue’s rows for them are the consumer ' +
      'product’s, not the API’s.'
  },
  {
    id: 'hyperbolic',
    label: 'Hyperbolic',
    slugs: ['hyperbolic'],
    kind: 'platform',
    why:
      'Its inference endpoint answers 404 — *"This inference endpoint has been decommissioned and ' +
      'is no longer available"* — so a card on this rail would name an endpoint that cannot ' +
      'answer. Verified 2026-12-10.'
  },
  {
    id: 'cerebras',
    label: 'Cerebras',
    slugs: ['cerebras'],
    kind: 'platform',
    why:
      'The chat route is live — it answers 401 without a key — but the price catalogue prices ' +
      'eight models the shared endpoint no longer serves: its catalogue lists two models today ' +
      '(`gpt-oss-120b` and `qwen-3.8-27b`), and the catalogue’s rows are mostly the older Llama ' +
      'and Gemma entries. A reader with a Cerebras key reaches the rail through discovery, ' +
      'from Cerebras’ own list.'
  }
];

/**
 * Rails this site already serves, so they must never appear on the page.
 *
 * The catalogues price DeepInfra and Novita under their own slugs, and the reference importer
 * does not map those slugs — the site reads those two rails from their **own** `/models`
 * endpoints instead, through the provider price snapshot. Their models are in the catalogue.
 */
export const RAILS_THIS_SITE_SERVES = ['deepinfra', 'novita'];

/**
 * What this index does not cover, and why.
 *
 * The upstream catalogues carry far more rows than the rails above: search and tool endpoints,
 * transcription and image models, resellers, and LiteLLM's own synthetic test rows
 * (`empiolabs/*`, `gmi/*`) which are not models at all. None of them is a chat model a reader
 * could measure with this site, so none of them belongs here — and the page says so rather than
 * leaving a reader to wonder what else is missing.
 */
export const KNOWN_INDEX_SCOPE_NOTE =
  'The catalogues carry rows for other hosts too — search and tool endpoints, transcription and ' +
  'image models, resellers, and the test rows LiteLLM publishes for its own suite. None of them ' +
  'is a chat model this site could measure, and LiteLLM’s test rows are not models at all, so ' +
  'none of them is listed here. The catalogue this index draws on is cited by name below. ' +
  'Rails this site can call are not here at all: Fireworks joined the catalogue on 2026-12-10, ' +
  'when its chat route was probed and found live.';

/** The page's own path. */
export const KNOWN_MODELS_PATH = '/known-models';

/** The page title. */
export const KNOWN_MODELS_TITLE = 'Known but not callable — AI Model Pulse';

/**
 * The page's one-line description.
 *
 * It states the shape of the thing, not a claim about quality: these are models the price
 * catalogues publish for hosts this site cannot reach.
 */
export const KNOWN_MODELS_DESCRIPTION =
  'The models the price catalogues publish for hosts AI Model Pulse cannot call — Bedrock, ' +
  'Azure, Vertex, Replicate and the hosts with no adapter here — with each rail’s reason, the ' +
  'published price and the day it was read.';

/** How many example rows each rail shows. The full table belongs to the catalogues. */
export const KNOWN_MODEL_ROWS_PER_RAIL = 12;

/**
 * Whether a catalogue slug belongs to a declared rail.
 *
 * A trailing `*` on a declared slug matches by prefix, because Vertex publishes its models
 * under one slug per family (`vertex_ai-anthropic_models`, `vertex_ai-qwen_models`, …).
 */
export function knownRailForSlug(slug: string): KnownRail | null {
  if (typeof slug !== 'string' || slug === '') return null;
  for (const rail of KNOWN_MODEL_RAILS) {
    for (const candidate of rail.slugs) {
      if (candidate.endsWith('*')) {
        if (slug.startsWith(candidate.slice(0, -1))) return rail;
      } else if (slug === candidate) {
        return rail;
      }
    }
  }
  return null;
}

/**
 * The model id a region-qualified row names, with the region removed.
 *
 * Bedrock and Vertex publish one model under an id per region — `us.anthropic.claude-3-5-haiku…`
 * and `eu.anthropic.claude-3-5-haiku…` are the same model — so counting the ids would count
 * one model twice. The region prefix is removed and the rest is kept verbatim.
 */
export function withoutRegionPrefix(modelId: string): string {
  return modelId
    .replace(/^(us|eu|apac|global|us-gov)\./, '')
    .replace(/^(us|eu|apac|global)-/, '');
}
