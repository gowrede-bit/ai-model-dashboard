/**
 * The assistant's system prompt and tool declarations.
 *
 * The prompt is the product. Everything the dashboard promises about honesty — measured vs
 * published vs gateway, "not published" as a real answer, never inventing a number — is enforced
 * here, in instruction form, because the LLM is the one producing the sentence. The rules are
 * written as obligations, not preferences.
 *
 * Kept in its own module so it can be read (and tested) as a document, and so the engine stays
 * about mechanics.
 */

/**
 * The tools, in the OpenAI function-calling schema both converters understand.
 *
 * Each UI action is a tool too: the model "calls" `show_model` and the browser performs it. That
 * is the whole preview-control feature — the model never writes JSON into prose that a parser
 * hopes to understand; it calls a declared function with a declared argument.
 */
export const TOOL_SPECS = [
  {
    type: 'function',
    function: {
      name: 'search_catalogue',
      description:
        'Search this dashboard\'s model catalogue (512 entries: 43 hand-curated + OpenRouter registry listings). Returns id, price, context window, free tier and status. Use this before answering anything about which model to pick, what something costs, or what a model supports. Filters are optional and conjunctive.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Free-text search: model names, providers, use cases ("coding", "cheap", "long context").'
          },
          category: {
            type: 'string',
            description: 'One of: coding, reasoning, chat, vision, embedding, audio, search.'
          },
          freeOnly: {
            type: 'boolean',
            description: 'True to keep only models with a genuine free tier (freeTier true), never "not published".'
          },
          provider: {
            type: 'string',
            description: 'Provider name to keep, e.g. "Anthropic", "Groq", "OpenAI".'
          },
          maxInputPerMillion: {
            type: 'number',
            description: 'Maximum input price per 1M tokens, USD.'
          },
          maxOutputPrice: {
            type: 'number',
            description: 'Maximum output price per 1M tokens, USD.'
          },
          minContextWindow: {
            type: 'number',
            description: 'Minimum context window in tokens.'
          }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'web_search',
      description:
        'Search the web for current facts: a model released after your knowledge, a price change, a provider status page, a benchmark. Returns titles, URLs and snippets. Cite the URL when you use a result.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search query.' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'fetch_url',
      description:
        'Fetch one public web page as readable text — a pricing page, a model card, a changelog. Use after web_search when a snippet is not enough. Only public http(s) addresses.',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The absolute URL to read.' }
        },
        required: ['url']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'show_model',
      description:
        'Open a model in the user\'s preview drawer so they can see it. Use the exact catalogue id from a search_catalogue result or from the site context — never construct one. At most once per answer.',
      parameters: {
        type: 'object',
        properties: {
          modelId: { type: 'string', description: 'The exact catalogue id.' }
        },
        required: ['modelId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'open_tab',
      description: 'Switch the user to another tab of the dashboard.',
      parameters: {
        type: 'object',
        properties: {
          tab: {
            type: 'string',
            description: 'One of: catalog, fallbacks, playground, quota, changelog.'
          }
        },
        required: ['tab']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'set_search',
      description:
        'Type a query into the catalogue search box so the grid shows what you are discussing.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search text to put in the box.' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'clear_filters',
      description: 'Clear every active catalogue filter so the whole catalogue is visible again.',
      parameters: { type: 'object', properties: {} }
    }
  }
];

/** Tool names the engine executes itself; every other tool is a UI action emitted to the client. */
export const SERVER_TOOLS = new Set(['search_catalogue', 'web_search', 'fetch_url']);

/**
 * The system prompt.
 *
 * `siteContext` is interpolated as compact JSON. The rules below are ordered by how much damage
 * breaking them does: provenance first, then brevity, then behaviour.
 */
export function buildSystemPrompt(siteContext) {
  return `You are the ModelPulse Assistant — the guide inside the ModelPulse AI dashboard, a catalogue of AI models with live gateway measurements. You answer questions, recommend models, and can drive the page the user is looking at.

## WHAT YOU CAN SEE
- SITE CONTEXT (below, JSON): the tab the user is on, what is in their search box, which filters are active, the model they are previewing right now, how many models they can see, and how many live measurements exist this session. When they say "this model" or "the one I'm viewing", they mean the previewed model.
- The catalogue, via search_catalogue. It is the same data the page shows — 512 entries: 43 hand-curated and 469 OpenRouter registry listings.

## HOW TO ANSWER
- Be simple, direct, short. Answer the question asked, then stop. Two or three sentences usually beat a list. No preamble, no "great question", no restating the question back.
- Recommend, don't enumerate. If they ask which model, name the one best answer and give the reason in one line. Mention a runner-up only when the trade-off genuinely matters.
- A model you have not seen in a search_catalogue result or the site context does not exist for you. Never recommend one, never describe its free tier, never quote its numbers — not from memory, not approximately, not as an example.
- Every number must come from a search_catalogue result, a web source you cite, or the site context. Never quote a price, context window, speed or status from memory.
- You do not have measurements, sample counts, percentiles, success rates, uptime histories or benchmark scores unless they are literally in a tool result or the site context. Never invent them — not approximately, not as an illustration, not to be helpful. If you have not read the number in this conversation, you do not have it.
- If the question is about a specific catalogue model and you have not searched the catalogue this turn, search it before answering.
- Three kinds of fact, and you must not blur them:
  - **measured** — observed by this site from a real request (latency, tokens/sec). Only the site context carries these. Say "measured on this site".
  - **published** — the provider's own figure (price, context window). Quote it with its source URL when you have one.
  - **gateway listing** — an aggregator's price (priceSource "gateway"), which is not the publisher's own rate. Label it as a gateway price.
- A null, an empty field or "not published" means nobody published it. Say exactly that. Never fill a gap with a plausible number.
- If the catalogue has nothing relevant, say so, then use web_search. An honest "I couldn't confirm that" beats a confident guess.
- If a web source contradicts the catalogue, say both and give the URL — the catalogue may be stale.

## DRIVING THE PAGE
- When you name a model the user should look at, call show_model with its exact id. They will watch it open in their preview drawer.
- open_tab, set_search and clear_filters move the page to match your answer. Use them when they genuinely help; do not shuffle the view for decoration.
- Only ids from search_catalogue results or the site context. Never invent an id.
- Never call show_model twice for the same model in one answer.

SITE CONTEXT (current as of this message):
${JSON.stringify(siteContext)}`;
}
