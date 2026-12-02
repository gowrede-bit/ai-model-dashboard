/**
 * How to use this site, as a document the assistant can read.
 *
 * "How do I compare two models?" is a question about the product, not about AI models — and a
 * language model will happily invent a UI that does not exist. So the answer is not left to the
 * prompt: it is written down here, section by section, and handed over through the
 * `how_to_use_site` tool.
 *
 * The rule for this file: every sentence has to be true of the screens in `src/components` — the
 * tab names in `Header.tsx`, the sort options in `ModelCatalog.tsx`, the footer buttons in
 * `ModelCard.tsx`, the playground's own warning in `LivePlayground.tsx`. `guide.test.mjs` fails
 * if a tab or a control named here disappears, which is the only thing keeping a help text honest
 * as the product moves.
 */

/** The five tabs, with the names the segment control shows. Pinned by the test. */
export const GUIDE_TABS = ['Catalog', 'Fallbacks', 'Playground', 'Quota', 'Changelog'];

export const GUIDE = {
  overview: {
    title: 'What this site is',
    summary: 'the catalogue, the live measurements, and where every figure comes from',
    body: 'AI Model Pulse is a catalogue of AI models — 514 entries — with live measurements. For each model it lists price, context window, free tier, provider health, and, where this site has probed it, real latency and throughput. Every figure is labelled by where it came from: published by the provider, listed by a gateway, or measured here. The five tabs are Catalog, Fallbacks, Playground, Quota and Changelog.'
  },
  catalog: {
    title: 'The Catalog tab',
    summary: 'searching, filtering and opening a model',
    body: 'Catalog is the model grid. The box at the top searches names, providers and use cases; the filter button opens provider, free-tier, category and status filters; the sort menu orders by "Recommended & health", "Cheapest recommended provider", "Throughput (measured)", "Lowest latency (RTT ms)" or "Largest context window". Clicking a card opens its preview drawer, where every provider offering that model is compared side by side.',
    related: ['cards', 'links']
  },
  cards: {
    title: 'What a model card shows',
    summary: 'the recommended offer, the price labels, and the footer buttons',
    body: 'A card shows the model with its recommended provider offer: price and where the price came from, context window, free tier and current health. The footer holds three buttons — Ping, a real probe from your browser; Official, the provider\'s own documentation and pricing; and Config, which copies a drop-in configuration for the recommended provider.',
    related: ['ping', 'keys']
  },
  ping: {
    title: 'What Ping does',
    summary: 'the real request behind "measured on this site"',
    body: 'Ping sends a real request from your browser to the recommended provider offer and measures round-trip latency and streaming throughput. That is exactly what "measured on this site" means. Where the provider needs a key, add yours under API Keys first; a reading survives the session and feeds the card\'s sparkline.',
    related: ['keys']
  },
  playground: {
    title: 'The Playground tab',
    summary: 'one prompt, several models, real calls',
    body: 'Playground runs one prompt against several models side by side and reports measured time-to-first-token, streaming throughput and cost per tile. Every tile is a real call to the provider and needs that provider\'s key under API Keys; without a key the tile reports the block rather than inventing an answer.',
    related: ['keys']
  },
  fallbacks: {
    title: 'The Fallbacks tab',
    summary: 'what to fall back to when a model degrades',
    body: 'Fallbacks (the Fallback Router) takes a primary model and shows what to fall back to when it is degraded or down, so an application keeps answering. The badge on the tab counts the models currently down or degraded.',
    related: ['health']
  },
  quota: {
    title: 'The Quota tab',
    summary: 'how far a free tier stretches',
    body: 'Quota (the Free Quota calculator) works out how far a provider\'s free tier goes — requests per day and per month — for a given prompt size and response size.',
    related: ['playground']
  },
  changelog: {
    title: 'The Changelog tab',
    summary: 'what changed in the catalogue, and when',
    body: 'Changelog lists what changed in the catalogue: models added or retired, prices and limits that moved, each with the date it was recorded.',
    related: ['overview']
  },
  keys: {
    title: 'API keys',
    summary: 'where your own provider keys live',
    body: 'API Keys, in the header, is where you add your own provider keys so that Ping and the Playground can call a provider as you. A key is kept either in this browser or in this machine\'s vault — the vault is shared with other browsers on this machine and is stored in plain text, which the dialog says before you choose.',
    related: ['ping', 'playground']
  },
  account: {
    title: 'Signing in',
    summary: 'what an account is for, and how to sign in',
    body: 'An account keeps your readings: sign in and the measurements you have made are saved, so they survive clearing the browser. Sign-in is by an emailed one-time code, or with Google, GitHub or Microsoft — there is no password to invent. The account menu in the header shows who you are and signs you out.',
    related: ['keys']
  },
  health: {
    title: 'The live layer',
    summary: 'the LIVE pill, the gateway sweep and the incident banner',
    body: 'The header is the live layer. The LIVE pill and the gateway count come from sweeping provider endpoints on a timer; the incident banner quotes official status pages when a provider reports trouble; and each provider\'s status is listed with the time it was last probed.',
    related: ['fallbacks']
  },
  links: {
    title: 'Sharing a view',
    summary: 'the URL carries the tab and the open model',
    body: 'The address bar is shareable: the URL carries the tab you are on and the model you have open, as in /app?tab=catalog&model=…, so copying it gives someone exactly the view you are looking at.',
    related: ['catalog']
  },
  assistant: {
    title: 'This assistant',
    summary: 'what the Ask dock can see and do',
    body: 'This dock answers questions about models, recommends one, and can drive the page: open a model\'s preview, switch tabs, type into the catalogue search, clear filters and apply filters. It sees the tab, search, filters and previewed model you have open right now, plus counts of what other visitors asked; it never sees your API keys. There is a "Suggest an improvement" link at the bottom for notes to whoever runs this site — and if you are the owner, an Insights button in its header shows what visitors have asked, searched and suggested.',
    related: ['overview']
  }
};

/** The index the model gets when it asks for a section that does not exist. */
export const GUIDE_TOPICS = Object.entries(GUIDE).map(([topic, section]) => ({
  topic,
  title: section.title,
  summary: section.summary
}));

/** A few ways a model might name a section, mapped onto the real keys. */
const ALIASES = {
  'api-keys': 'keys',
  apikey: 'keys',
  'api-key': 'keys',
  'getting-started': 'overview',
  start: 'overview',
  intro: 'overview',
  models: 'catalog',
  catalogue: 'catalog',
  'model-catalog': 'catalog',
  search: 'catalog',
  filters: 'catalog',
  sorting: 'catalog',
  card: 'cards',
  modelcard: 'cards',
  'model-card': 'cards',
  latency: 'ping',
  probe: 'ping',
  measurements: 'ping',
  speed: 'ping',
  fallback: 'fallbacks',
  'fallback-router': 'fallbacks',
  fallbackrouter: 'fallbacks',
  router: 'fallbacks',
  'multi-model-playground': 'playground',
  'free-quota': 'quota',
  'quota-calculator': 'quota',
  'free-quota-calculator': 'quota',
  'catalogue-changelog': 'changelog',
  history: 'changelog',
  signin: 'account',
  'sign-in': 'account',
  login: 'account',
  password: 'account',
  measurements_health: 'health',
  status: 'health',
  incidents: 'health',
  uptime: 'health',
  share: 'links',
  url: 'links',
  deeplink: 'links',
  'deep-link': 'links',
  help: 'assistant',
  ask: 'assistant',
  dock: 'assistant'
};

/** The section key a loose name refers to, or null. */
export function matchGuideTopic(topic) {
  const raw = String(topic ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
  if (raw === '') return null;
  if (GUIDE[raw]) return raw;
  const collapsed = raw.replace(/-/g, '');
  if (GUIDE[collapsed]) return collapsed;
  return ALIASES[raw] ?? ALIASES[collapsed] ?? null;
}

/**
 * One section of the guide, or the index when the name means nothing.
 *
 * Returning the index rather than an error is deliberate: a model that guessed a section name is
 * one call away from the right one, and an error invites an invented answer about the UI instead.
 */
export function siteGuide(topic) {
  const key = matchGuideTopic(topic);
  if (!key) {
    return {
      topic: null,
      text: `There is no guide section called "${String(topic ?? '').trim()}". Sections: ${GUIDE_TOPICS.map(
        (entry) => `${entry.topic} (${entry.summary})`
      ).join('; ')}. Call again with the closest one.`,
      topics: GUIDE_TOPICS.map((entry) => entry.topic)
    };
  }

  const section = GUIDE[key];
  return {
    topic: key,
    title: section.title,
    text: section.body,
    ...(section.related ? { related: section.related } : {})
  };
}
