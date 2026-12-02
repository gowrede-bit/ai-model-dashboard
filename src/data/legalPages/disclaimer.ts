import type { LegalPageContent } from '../legalPages';

export const DISCLAIMER_PAGE: LegalPageContent = {
  slug: 'disclaimer',
  title: 'Not affiliated with any provider',
  navLabel: 'Not affiliated',
  lead: 'AI Model Pulse is independent. No provider endorses, sponsors or connects with it.',
  metaDescription:
    'AI Model Pulse is not affiliated with, endorsed by or connected to any model provider; names and marks belong to their owners and appear here to identify the services being measured.',
  sections: [
    {
      heading: 'No affiliation, no endorsement',
      blocks: [
        {
          kind: 'p',
          text: 'This is an independent project. It is not affiliated with, endorsed by, sponsored by or reviewed by OpenAI, Anthropic, Google, Meta, Mistral, NVIDIA, OpenRouter, Groq, or any other provider named on this site. No key, data, endorsement or payment moves between any of them and this project.'
        }
      ]
    },
    {
      heading: 'Trademarks',
      blocks: [
        {
          kind: 'p',
          text: 'Model names, provider names and logos are the property of their respective owners and appear here in a nominative sense \u2014 to identify the service being measured, which is what a status dashboard is for. Their appearance is not a claim of any relationship.'
        }
      ]
    },
    {
      heading: 'What belongs to the publishers',
      blocks: [
        {
          kind: 'p',
          text: 'Prices, quotas, limits and status are taken from the publishers\u2019 own pages on the date recorded, and measured from your own machine. They can change at any time. The provider\u2019s own page is authoritative; this site is a convenience layer over it, and the provider has not checked it.'
        }
      ]
    },
    {
      heading: 'What a ranking means',
      blocks: [
        {
          kind: 'p',
          text: 'A model\u2019s presence here, its position in a ranking, or a fallback chain that puts it first says nothing about this site\u2019s opinion of it \u2014 and nothing about the provider\u2019s opinion of this site.'
        }
      ]
    }
  ]
};
