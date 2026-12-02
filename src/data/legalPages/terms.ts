import type { LegalPageContent } from '../legalPages';

export const TERMS_PAGE: LegalPageContent = {
  slug: 'terms',
  title: 'Terms of service',
  navLabel: 'Terms',
  lead: 'The terms you accept by using AI Model Pulse.',
  metaDescription:
    'AI Model Pulse terms of service: a read-only dashboard measured from your machine with your own keys, provided as-is; measurements spend your provider quota; recorded figures are citations with dates.',
  sections: [
    {
      heading: 'What this site is',
      blocks: [
        {
          kind: 'p',
          text: 'An independent, read-only dashboard over published information plus measurements taken from your own machine with your own keys. It is provided as-is and without warranty. Where the site shows a live number, that number was measured at a moment in time, on one connection, from one place \u2014 it is a reading, not a guarantee.'
        }
      ]
    },
    {
      heading: 'Your keys, your credit',
      blocks: [
        {
          kind: 'ul',
          items: [
            'A measurement spends your provider quota. The batch \u201cMeasure free models\u201d button only targets models with a published price of exactly zero, so it cannot bill you.',
            'Measuring one model from its drawer is a deliberate, per-model choice and may spend money. The button says so before you press it.',
            'The local fallback proxy is loopback-only by design: it runs on your machine, spends your credit, and has no billing, accounts or telemetry of its own.'
          ]
        }
      ]
    },
    {
      heading: 'Accuracy, honestly bounded',
      blocks: [
        {
          kind: 'p',
          text: 'A figure on this site is either measured in front of you or recorded from a cited source with the date it was read. Recorded figures describe what a publisher said on that date; providers change prices, limits and availability without notice, and the publisher\u2019s own page is always the authoritative one. Nothing here is professional, financial or legal advice.'
        }
      ]
    },
    {
      heading: 'Acceptable use',
      blocks: [
        {
          kind: 'ul',
          items: [
            'Do not use the site to hammer provider endpoints. The sweep already runs one probe per gateway, and \u201cmeasure all\u201d is one real call per model.',
            'Do not use the assistant\u2019s web tool against private, loopback or link-local addresses \u2014 it refuses them by rule.',
            'Do not hold yourself out as affiliated with any provider. Nobody who runs this site is either; see the Not affiliated page.'
          ]
        }
      ]
    },
    {
      heading: 'Trademarks',
      blocks: [
        {
          kind: 'p',
          text: 'Model names, provider names and logos belong to their respective owners. The full statement, including what a nominative use is, is on the Not affiliated page.'
        }
      ]
    },
    {
      heading: 'Changes',
      blocks: [
        {
          kind: 'p',
          text: 'These pages state the site\u2019s behaviour as of the date shown on each one. If the behaviour changes, these pages change first \u2014 a policy that describes less than the code does is a defect.'
        }
      ]
    }
  ]
};
