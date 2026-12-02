import type { LegalPageContent } from '../legalPages';

export const CONTACT_PAGE: LegalPageContent = {
  slug: 'contact',
  title: 'Contact',
  navLabel: 'Contact',
  lead: 'How to reach the people who run this site.',
  metaDescription:
    'Contact AI Model Pulse through the public issue tracker for corrections, outage reports and feedback; there is deliberately no support mailbox \u2014 provider questions belong with the provider.',
  sections: [
    {
      heading: 'Corrections, feedback and outage reports',
      blocks: [
        {
          kind: 'p',
          text: 'The issue tracker is the channel, and it is the same link the site footer has carried from the start: a wrong context window, a stale price, a provider outage you spotted before the sweep did \u2014 that is exactly what it is for. Corrections enter the catalogue changelog, so a report here changes the data, not just a ticket.'
        }
      ]
    },
    {
      heading: 'Support',
      blocks: [
        {
          kind: 'p',
          text: 'There is deliberately no support mailbox or phone line. AI Model Pulse is a dashboard, not a service; questions about a provider\u2019s quota, billing or account belong with the provider, whose own status page and documentation are linked from each model card.'
        }
      ]
    },
    {
      heading: 'Security reports',
      blocks: [
        {
          kind: 'p',
          text: 'The same issue tracker, marked clearly as a security report. The report itself is public, so describe the problem without including live secrets.'
        }
      ]
    },
    {
      heading: 'Response expectations',
      blocks: [
        {
          kind: 'p',
          text: 'Best effort. There is no SLA, and no paid tier that jumps the queue \u2014 the queue is the same for everyone.'
        }
      ]
    }
  ],
  links: [
    {
      label: 'Open an issue on GitHub',
      href: 'https://github.com/gowrede-bit/ai-model-dashboard/issues/new',
      note: 'Corrections, outage reports, feedback, security reports.'
    }
  ]
};
