/**
 * The October 2026 publisher pass.
 *
 * ## What this page is
 *
 * On 2026-10-21 every row of the hand-curated catalogue was read against the publisher's own
 * documentation. Twenty of the fifty rows changed. This module holds what changed, why the
 * old value was there, and what the publisher's page actually says.
 *
 * ## Why it is published
 *
 * Two reasons.
 *
 * The first is that the site's claim is not "our data is correct" — it is "every figure is
 * dated and linked, so you can check it". A page that admits twenty rows were wrong is the
 * proof of that claim, not a hole in it. A catalogue that has never been audited has the same
 * number of errors as one that has; it just doesn't know where they are.
 *
 * The second is that the corrections are themselves information. "DeepSeek's rate on a
 * gateway is not DeepSeek's rate" is a fact a reader can use on any other comparison site.
 * "Every free-tier claim we had was wrong" is a fact about the whole category.
 *
 * ## The rule it obeys
 *
 * `before` is what this site said, in its own words. `after` is what the publisher says, with
 * the date it was read. `why` is the mechanism — how a wrong number got into a catalogue that
 * was trying to be careful — not an excuse for it.
 */
export interface AuditFinding {
  /** A stable anchor for the section. */
  id: string;
  /** The claim, stated as the thing that was wrong or missing. */
  heading: string;
  /** What this site said before the pass. */
  before: string;
  /** What the publisher's own page says. */
  after: string;
  /** How the old value came to exist. */
  why: string;
  /** The catalogue rows the finding affects. */
  models: string[];
}

export interface AuditAddition {
  /** The catalogue id of the row that was added. */
  id: string;
  /** The model's name as the publisher writes it. */
  name: string;
  /** Published price per 1M tokens, input / output. */
  price: string;
  /** Why the row had to exist. */
  why: string;
}

export const AUDIT_REPORT = {
  /** The day the pass was completed. */
  date: '2026-10-21',
  /** Rows read, and rows changed. */
  rows: 50,
  corrected: 20,
  added: 5,
  /** Provider free-tier summaries rewritten at the same time. */
  freeTierSummaries: 18,

  findings: [
    {
      id: 'no-announcement',
      heading: 'A model marked retired that no publisher had retired',
      before: 'xAI’s Grok 2 was marked “retired”.',
      after:
        'xAI publishes one Grok retirement notice — the 15 May 2026 one — and Grok 2 is not on it. The model is absent from xAI’s model, pricing and rate-limit pages, and no shutdown date is published. The row is now `unverified`, and says so.',
      why:
        'Absence from a model list looks the same as removal from one. Marking it retired turned “xAI does not list it” into “xAI has retired it”, which is a claim the publisher never made.',
      models: ['grok-2']
    },
    {
      id: 'future-dates',
      heading: 'Two deprecations dated in the future were described as already gone',
      before:
        'GPT-4o and GPT-4o mini were recorded as retired, and so was Together’s Llama 3.3 70B Turbo.',
      after:
        'GPT-4o and GPT-4o mini were deprecated on 2026-10-14 and are removed from the API on 2027-01-14, with `gpt-6-luna` named as the replacement. Together removes Llama 3.3 70B Turbo from serverless inference on 2026-10-22, naming `meta-models/Muse-Glimmer-30B`.',
      why:
        'The catalogue had one date for a removal. It needed three: `deprecatedAt` (the announcement), `retiresAt` (a removal that has been announced and has not happened), and `retiredAt` (a removal that has). Without the middle one, a model that answers today is described as gone.',
      models: ['gpt-4o', 'gpt-4o-mini', 'together-llama-3.3-70b']
    },
    {
      id: 'missed-deprecation',
      heading: 'A deprecation the audit had missed entirely',
      before:
        'Perplexity’s Sonar Huge was recorded as “absent from the current list, no retirement notice found”.',
      after:
        'Two notices exist. `llama-3.1-sonar-huge-128k-online` was removed from the API on 2025-02-22, and Sonar Chat Completions support ended on 2026-09-27.',
      why:
        'The first pass searched the current model list. The notices were on a deprecation page the list links to, which is where a disappearing model is actually explained.',
      models: ['sonar-huge-online']
    },
    {
      id: 'gateway-price',
      heading: 'A price that was never the publisher’s',
      before:
        'DeepSeek Flash and DeepSeek V4 Pro carried OpenRouter’s gateway rate while being labelled DeepSeek Direct.',
      after:
        'They now carry DeepSeek’s own published off-peak rates, with the peak-hours condition written beside them — peak hours bill exactly double.',
      why:
        'The registry snapshot is a legitimate source for a gateway price. The bug was the label: the figure was read from the gateway and written under the publisher’s name. A price and its source have to travel together.',
      models: ['deepseek-flash', 'deepseek-v4-pro']
    },
    {
      id: 'cohere',
      heading: 'A price that belonged to a different snapshot of the same model',
      before: 'Cohere’s Command R+ was $2.50 / $10.00 per 1M tokens, with a 5 request-per-minute trial rate.',
      after:
        'The alias resolves to `command-r-plus-04-2024`, which is $3.00 / $15.00. The $2.50 / $10.00 figure is the price of the live `08-2024` snapshot. The trial rate is 20 requests per minute.',
      why:
        'Cohere serves several dated snapshots under one name. The page lists all of them, and the figure was taken from the wrong row.',
      models: ['command-r-plus']
    },
    {
      id: 'mistral-codestral',
      heading: 'A context window and a free endpoint that were both wrong',
      before:
        'Mistral’s Codestral 25.01 had a 256k context, and a free `codestral.mistral.ai` endpoint.',
      after:
        'The context is 128k, and the free endpoint is no longer in Mistral’s documentation — it was an eight-week beta offer at launch.',
      why:
        'Both facts were true at launch and were never revisited. A launch-day offer is the most likely thing in a catalogue to have quietly expired.',
      models: ['codestral-2501']
    },
    {
      id: 'mistral-large',
      heading: 'A model name that had moved on, and a lifecycle that had too',
      before: '“Mistral Large 2” was listed as current.',
      after:
        'The model is Large 2.1, and Mistral marks it deprecated — not retired — naming Mistral Medium 3.5 as the replacement.',
      why:
        'The catalogue had the family right and the version wrong, and had not picked up the deprecation because the model still answers.',
      models: ['mistral-large-2']
    },
    {
      id: 'microsoft-phi',
      heading: 'A model described as free that is metered',
      before: 'Microsoft’s Phi-4 was recorded as free.',
      after: 'On Azure it is metered at $0.125 / $0.50 per 1M tokens. It is free only when the weights are run locally on Ollama.',
      why:
        '“Free” was true of one way of running the model and was written as if it were true of the service. Local weights and a hosted endpoint are two different products.',
      models: ['phi-4-14b']
    },
    {
      id: 'amazon-nova',
      heading: 'A free tier that does not exist',
      before: 'Amazon’s Nova Pro was listed with a Bedrock free tier and a “promotional inference sandbox”.',
      after: 'Amazon publishes no Bedrock free tier for Nova Pro, and no such sandbox exists.',
      why:
        'The claim was plausible enough to survive review: Bedrock has trials for some models, and the row generalised from them to this one.',
      models: ['amazon-nova-pro']
    },
    {
      id: 'alibaba-qwen',
      heading: 'A model in a series the publisher says is no longer callable',
      before: 'Alibaba’s Qwen 2.5 Coder 32B was listed as available, with a price.',
      after:
        'Alibaba states the series is “no longer available for calling”, and its pricing is no longer queryable. The row now says that.',
      why:
        'The price was still on a cached page. A price that cannot be reached from the current documentation is not a current price.',
      models: ['qwen-2.5-coder-32b']
    },
    {
      id: 'perplexity-credit',
      heading: 'A credit that does not exist',
      before: 'Perplexity was listed with a $5 API credit.',
      after:
        'There is no $5 API credit. The Pro plan’s credits are for the consumer product, not the API.',
      why:
        'The consumer subscription and the API are described on adjacent pages, and the credit was attributed to the wrong one.',
      models: []
    },
    {
      id: 'nvidia',
      heading: 'A claim that was true narrowly and false as written',
      before: 'Four NVIDIA rows said “NVIDIA publishes no Llama 3.3 70B”.',
      after:
        'NVIDIA publishes `meta/llama-3.3-70b-instruct`, `deepseek-ai/deepseek-r1` and `meta/llama-3.1-405b-instruct` as self-hosted NIM containers. What it does not host is an endpoint for them. The rows now say that.',
      why:
        'The sentence conflated “we cannot call it” with “they do not publish it”. Both are useful facts, and they are not the same fact.',
      models: ['llama-3.3-70b-nim', 'deepseek-r1-nim', 'llama-3.1-405b-nim']
    },
    {
      id: 'free-tiers',
      heading: 'Every free-tier summary was wrong',
      before:
        'Eighteen provider summaries carried claims like “$5 credit”, “$25 a month”, “5 million free tokens” and “100% free forever”.',
      after:
        'All eighteen were rewritten against the providers’ own pages. Together states it offers no free trial and requires a $15 minimum purchase. Zhipu publishes no RPM or TPM figures at all, only concurrency limits. xAI publishes no free credit, and its quickstart says to load the account with credits.',
      why:
        'Free-tier terms are the least stable fact on any provider’s site and the most likely to be repeated from a blog post rather than read. Every one of those numbers came from somewhere other than the provider.',
      models: []
    }
  ] as AuditFinding[],

  additions: [
    {
      id: 'gpt-6-luna',
      name: 'GPT-6 Luna',
      price: '$0.10 / $0.50',
      why: 'OpenAI’s named replacement for the GPT-4 series.'
    },
    {
      id: 'gemini-3.8-flash',
      name: 'Gemini 3.8 Flash',
      price: '$0.75 / $3.75',
      why: 'Google’s recommended model for new projects, replacing 2.5.'
    },
    {
      id: 'grok-4.7',
      name: 'Grok 4.7',
      price: '$2.00 / $6.00',
      why: 'xAI’s current flagship, and the replacement it names for Grok 2.'
    },
    {
      id: 'groq-gpt-oss-120b',
      name: 'GPT-OSS 120B on Groq',
      price: '$0.15 / $0.60',
      why: 'Groq’s named replacement for Llama 3.3 70B Versatile.'
    },
    {
      id: 'together-muse-glimmer-30b',
      name: 'Muse Glimmer 30B',
      price: '$0.35 / $1.50',
      why: 'Together’s named replacement for Llama 3.3 70B Turbo.'
    }
  ] as AuditAddition[],

  /**
   * What the pass did not do.
   *
   * A page that lists only what it found invites a reader to assume it checked everything.
   * These are the boundaries, stated so the claim can be sized correctly.
   */
  limits: [
    'It read documentation. It did not call a model. Every fact here is what a publisher says, not what its API did.',
    'It covers the 50 hand-curated rows. The registry snapshot is a separate source with a separate scope, and the two are never merged into one figure.',
    'Where a publisher publishes nothing, the row says `unverified` rather than guessing. Grok 2 is the example on this page.'
  ]
};
