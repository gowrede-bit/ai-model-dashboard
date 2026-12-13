import type { LegalPageContent } from '../legalPages';

/**
 * The attribution page.
 *
 * ## What it is for
 *
 * Two reasons, and the second is the one that matters more.
 *
 * The first is obligation. Some of the data this site uses comes with a licence that asks
 * for a credit — Epoch AI's benchmark data is Creative Commons Attribution, which requires
 * the source and the authors to be named. A page that does not name them does not satisfy
 * the licence.
 *
 * The second is that a reader is entitled to know **which half of the catalogue was checked
 * by hand and which half was fetched**. The curated rows carry a date and a citation for
 * every figure. The registry snapshot does not, and it covers a great many more models. A
 * reader who cannot tell the two apart is being asked to trust a number they have no way to
 * date. So the page says, in numbers, how big each half is and what each one is allowed to
 * change.
 *
 * ## The rule it obeys
 *
 * Nothing here is a promise about a third party's terms. It is a statement of what this
 * site does, what it read, and when. Where a licence says something specific, it is quoted
 * and linked rather than paraphrased, because a paraphrase of a licence is not a licence.
 */
export const DATA_SOURCES_PAGE: LegalPageContent = {
  slug: 'data-sources',
  title: 'Data sources, attribution and licences',
  navLabel: 'Data sources',
  lead: 'Which half of this catalogue was checked by hand, which half was fetched, and who owns what.',
  metaDescription:
    'AI Model Pulse attribution: a hand-curated catalogue of 50 models with dated source references, an append-only OpenRouter registry snapshot, publisher status feeds, and benchmark scores credited to the leaderboards they were read from, under the licences those sources use.',
  sections: [
    {
      heading: 'The short version',
      blocks: [
        {
          kind: 'p',
          text: 'This site holds two catalogues, and they are not the same thing. One is 50 models a person checked, with a date and a link for every figure in them. The other is a snapshot of a gateway\u2019s model list, which is much larger and is never allowed to overwrite the first.'
        },
        {
          kind: 'ul',
          items: [
            'The hand-curated catalogue: 50 models, 49 providers, every figure dated and linked to the publisher\u2019s own documentation. This is the part the site makes claims about.',
            'The registry snapshot: 64 distinct model ids read from OpenRouter\u2019s public models endpoint on 17 October 2026. This is the part that widens the catalogue \u2014 it can add a model and a context window, and it can never change a curated figure.',
            'A price that arrives through a registry listing is a gateway price, not the publisher\u2019s, and the row says which one it is.'
          ]
        }
      ]
    },
    {
      heading: 'The hand-curated catalogue',
      blocks: [
        {
          kind: 'p',
          text: 'Models, providers, incidents and benchmark scores are written and maintained by this site. Each specification claim links to the publisher\u2019s documentation together with the date it was read, so a reader can age any figure without trusting it.'
        },
        {
          kind: 'p',
          text: 'The most recent pass over the catalogue was on 21 October 2026, when every row was read against the publisher\u2019s own documentation. Twenty of the fifty rows were corrected and five were added. The corrections are recorded in the site\u2019s retirement audit, and the reasoning is on the public changelog \u2014 including the cases where the publisher\u2019s page did not say, and the site therefore says so rather than guessing.'
        }
      ]
    },
    {
      heading: 'The models this site knows about and cannot call',
      blocks: [
        {
          kind: 'p',
          text: 'The price catalogues also publish models for hosts this site cannot reach: Bedrock’s region-qualified ids, Azure’s deployment names, Replicate’s model versions, and the hosts whose OpenAI-compatible routes this site has no adapter for. They are real models with real published prices, and they are not catalogue rows — a row this site cannot call cannot be measured, copied into a drop-in configuration or fallback-routed to, which are the three things this site exists to do.'
        },
        {
          kind: 'p',
          text: 'They are indexed rather than hidden, on the known-models page: each rail, how many models the catalogue publishes for it, the reason it is not callable, and a sample of its rows with the price and the day it was read. The full table belongs to the catalogues that publish it, and is cited by name. Nothing on that page is a measurement, and nothing on it changes a number in the catalogue.'
        }
      ]
    },
    {
      heading: 'OpenRouter \u2014 the registry snapshot',
      blocks: [
        {
          kind: 'p',
          text: 'The registry\u2019s model listing is fetched by a maintainer script and stored as a generated snapshot. Registry entries merge into the catalogue append-only: an entry can add information and widen a context window, but it can never silently overwrite a curated figure. Every price that arrives through a registry listing is a gateway price and is labelled as one.'
        },
        {
          kind: 'p',
          text: 'OpenRouter\u2019s terms of service (last updated 31 August 2026) govern the use of its service and its API, and they require a user of the service to accept the model terms of the models it serves. This site does not serve models through OpenRouter and does not pass any input to it. What it uses is the model list published at the public models endpoint, and the snapshot is taken by a maintainer running a script by hand \u2014 it is not a crawler and it does not read the web interface.'
        },
        {
          kind: 'p',
          text: 'Two things follow from that, and both are stated rather than assumed. First, a price read from a registry listing is OpenRouter\u2019s rate for serving that model, which for a model its publisher also serves directly is a different number from the publisher\u2019s own rate \u2014 so the site labels the source on every such price. Second, the model terms that govern calling a model through OpenRouter are not this site\u2019s to grant, so nothing here is an invitation to call a model through it; the measurement this site performs is against the publisher\u2019s own endpoint, from the reader\u2019s own machine, with the reader\u2019s own key.'
        }
      ]
    },
    {
      heading: 'Epoch AI \u2014 benchmark scores',
      blocks: [
        {
          kind: 'p',
          text: 'GPQA Diamond scores recorded on this site were read from Epoch AI\u2019s benchmarking data, which Epoch AI makes available to use, distribute and reproduce provided the source and the authors are credited under the Creative Commons Attribution licence. That credit is this section.'
        },
        {
          kind: 'p',
          text: 'Epoch AI also administers GPQA Diamond and SWE-bench Verified itself, and publishes the task definitions used to run them. The other benchmarks this site links \u2014 Terminal-Bench, Humanity\u2019s Last Exam and the AIME problems \u2014 are administered by their own creators, and their data is their property; this site links the leaderboard rather than reproducing it.'
        }
      ]
    },
    {
      heading: 'Provider status pages and incident feeds',
      blocks: [
        {
          kind: 'p',
          text: 'Status and incidents come from the publishers themselves, through the status feeds they publish. Latency never does: a status page says whether a service is up, not how fast it answered from your machine \u2014 that number only exists once you have measured it.'
        }
      ]
    },
    {
      heading: 'Benchmark leaderboards',
      blocks: [
        {
          kind: 'p',
          text: 'A recorded score links to the leaderboard row it was read from. A model with no recorded score shows an em dash: a missing score is not a zero.'
        },
        {
          kind: 'p',
          text: 'Two of the five leaderboards this site links \u2014 the AIME problem archive and the Mathematical Association of America\u2019s competition page \u2014 refuse automated requests behind a security check. A person clicking the link is fine; a script asking for the page is not. The site says so rather than claiming every link it publishes is machine-checkable.'
        }
      ]
    },
    {
      heading: 'Software this site is built on',
      blocks: [
        {
          kind: 'ul',
          items: [
            'Inter and JetBrains Mono, the two typefaces, are self-hosted from this site and are used under the SIL Open Font License 1.1. Both licence texts travel with the font files.',
            'The interface icons are Lucide, used under the ISC licence.',
            'The application is built with React and Vite, both under the MIT licence.'
          ]
        }
      ]
    },
    {
      heading: 'Licences and reuse',
      blocks: [
        {
          kind: 'ul',
          items: [
            'The data this site publishes — the curated catalogue, the price index and its recorded movements, the provider status history, the snapshots and everything the open-data endpoints serve — is licensed under the Creative Commons Attribution 4.0 International licence (CC BY 4.0). You may copy, redistribute and build on it, including commercially, as long as you credit ModelPulse AI and link the licence. The attribution travels inside the payload, so a copy carries the credit by construction.',
            'The site\u2019s own code is licensed under the GNU Affero General Public License, version 3 or later. Self-hosting it is allowed; if you offer the hosted service over a network, you publish your changes.',
            'Model names, provider names and logos are trademarks of their respective owners, used to identify the services being measured \u2014 see the Not affiliated page. An open licence does not grant the right to imply endorsement.',
            'Provider documentation, registry data and leaderboards belong to their publishers and are linked, not copied wholesale. Where a licence asks for a credit \u2014 Epoch AI\u2019s benchmark data, the Open Font License \u2014 the credit is given above.',
            'The figures on this site are measurements and citations, not warranties. A reader who is going to depend on a number should click its source and read it for themselves, which is the entire point of putting a date on every one.'
          ]
        }
      ]
    },
    {
      heading: 'For machines',
      blocks: [
        {
          kind: 'p',
          text: 'This site publishes an llms.txt file, the convention that tells an AI agent what a site is and where the useful parts are. It is a short, curated list rather than a second sitemap, and every link in it is generated from the same tables the site itself is built from, so it cannot go stale.'
        },
        {
          kind: 'p',
          text: 'The data comes in two forms. The public surface needs no key: /api/v1 and /data/*.json, where the catalogue is current and the provider status and the price index are published one build behind, with asOf saying which build. The Pro API is authenticated with a key this site issues, and serves the live feed, the CSV and JSON exports and up to a year of history as it accrues. The endpoints and their limits are written down on the API page. What the site will not accept is a provider key — an OpenAI or Anthropic credential stays in your browser, as it always has.'
        }
      ]
    }
  ],
  links: [
    {
      label: 'The OpenRouter model registry',
      href: 'https://openrouter.ai/',
      note: 'The gateway listing this site snapshots and merges append-only.'
    },
    {
      label: 'OpenRouter\u2019s terms of service',
      href: 'https://openrouter.ai/terms',
      note: 'Last updated 31 August 2026. Governs the use of the service and the API the snapshot is read from.'
    },
    {
      label: 'Epoch AI\u2019s benchmarking data',
      href: 'https://epoch.ai/benchmarks',
      note: 'The source of the GPQA Diamond scores. Free to use and reproduce with the source credited, under the Creative Commons Attribution licence.'
    },
    {
      label: 'SWE-bench Verified',
      href: 'https://www.swebench.com/',
      note: 'The leaderboard the SWE-bench Verified scores were read from.'
    },
    {
      label: 'Terminal-Bench',
      href: 'https://www.tbench.ai/leaderboard',
      note: 'The leaderboard the Terminal-Bench scores were read from.'
    },
    {
      label: "Humanity's Last Exam",
      href: 'https://lastexam.ai/',
      note: 'The leaderboard the HLE scores were read from.'
    },
    {
      label: 'The AIME problem archive',
      href: 'https://artofproblemsolving.com/wiki/index.php/AIME_Problems_and_Solutions',
      note: 'The problems and solutions the AIME scores were read from. It refuses automated requests behind a security check.'
    },
    {
      label: 'The GPQA Diamond leaderboard',
      href: 'https://epoch.ai/benchmarks/gpqa-diamond',
      note: 'The leaderboard the GPQA Diamond scores were read from. The same data, by benchmark, is on Epoch AI\u2019s benchmark hub.'
    },
    {
      label: 'The project repository',
      href: 'https://github.com/gowrede-bit/ai-model-dashboard',
      note: 'The code, the maintainer scripts, and the issue tracker. It is not public yet, so this link does not resolve until it is.'
    }
  ]
};
