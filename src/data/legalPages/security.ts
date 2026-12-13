import type { LegalPageContent } from '../legalPages';

export const SECURITY_PAGE: LegalPageContent = {
  slug: 'security',
  title: 'Security',
  navLabel: 'Security',
  lead: 'Where your API keys live, where they go, and what is stored when you sign in.',
  metaDescription:
    'AI Model Pulse security page: API keys stay in your browser, the local service vault or the machine .env, and only ever go to the provider\u2019s own endpoint; the account database stores hashes, never keys.',
  sections: [
    {
      heading: 'The three places a key can live',
      blocks: [
        {
          kind: 'ul',
          items: [
            'This browser \u2014 local storage, scoped to this origin. A key here is readable by any script running on this origin, which is why the app ships no third-party scripts and its analytics is first-party and cookieless.',
            'The local service\u2019s machine vault \u2014 a SQLite database on the machine running the service, on 127.0.0.1 only, in a directory that is gitignored.',
            'The service machine\u2019s .env file \u2014 for unattended runs.'
          ]
        },
        {
          kind: 'p',
          text: 'Resolution order is request, then vault, then .env \u2014 and the API Keys dialog shows which store answered, so you never have to guess where a key came from.'
        }
      ]
    },
    {
      heading: 'Where keys go',
      blocks: [
        {
          kind: 'p',
          text: 'Only to the provider\u2019s own API endpoint, directly from your browser or from your local service. They are never sent to this website\u2019s server: the /api/ routes refuse any request whose Host or Origin is not local, and the account store accepts no keys at all. When you press Measure, the call goes straight from your machine to the provider \u2014 there is no relay in between.'
        }
      ]
    },
    {
      heading: 'What is stored server-side (self-hosted accounts, optional)',
      blocks: [
        {
          kind: 'ul',
          items: [
            'Your email address, as a hash.',
            'Your password, as a salted hash with a server-side pepper.',
            'A bearer session token \u2014 held in your browser\u2019s local storage, never in a cookie.',
            'The measurements you sync, union-merged rather than replaced.',
            'Aggregate assistant counters \u2014 how many questions and searches \u2014 never the text of a question or an answer.'
          ]
        }
      ]
    },
    {
      heading: 'The local fallback proxy',
      blocks: [
        {
          kind: 'p',
          text: 'A loopback-only router for your own keys: an OpenAI-format request translated to Anthropic messages, Gemini generateContent or a passthrough call, with a fallback chain on 429, 5xx and network errors. It has no billing and no accounts \u2014 it exists so keys stay on the machine. A stream commits only after a provider answers 200; if a provider fails after bytes have already been sent, the app says so rather than silently retrying over partial output.'
        }
      ]
    },
    {
      heading: 'What this site cannot protect against',
      blocks: [
        {
          kind: 'ul',
          items: [
            'A key pasted into a browser is a key in a browser. For unattended machines, use the local service vault or .env instead of session storage.',
            'The security of your provider account is between you and the provider.',
            'Public issue-tracker reports are public. Do not paste a secret into one.'
          ]
        }
      ]
    },
    {
      heading: 'Reporting a problem',
      blocks: [
        {
          kind: 'p',
          text: 'Use the issue tracker on the contact page. There is no private disclosure mailbox \u2014 say in the issue that it is a security report and it will be handled first, but treat the report itself as public.'
        }
      ]
    }
  ]
};
