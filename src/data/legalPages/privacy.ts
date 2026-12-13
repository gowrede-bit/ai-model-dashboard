import type { LegalPageContent } from '../legalPages';

export const PRIVACY_PAGE: LegalPageContent = {
  slug: 'privacy',
  title: 'Privacy',
  navLabel: 'Privacy',
  lead: 'What this site stores, what it measures, and what never leaves your machine.',
  metaDescription:
    'ModelPulse AI privacy policy: measurements and API keys stay in your browser or on your own machine; the optional account store holds hashes and synced readings, never keys; no cookies, and first-party cookieless analytics that honours Do Not Track.',
  sections: [
    {
      heading: 'The short version',
      blocks: [
        {
          kind: 'p',
          text: 'By default, nothing about you leaves your machine. The dashboard runs in your browser, the measurements it takes are yours, and they stay in this browser\u2019s local storage until you delete them. There is no account to create, and no measurement runs on page load.'
        }
      ]
    },
    {
      heading: 'What stays in your browser',
      blocks: [
        {
          kind: 'ul',
          items: [
            'API keys you add, saved in local storage under this origin. The API Keys dialog says exactly which store a key lives in: this browser, the local service\u2019s vault, or the service machine\u2019s .env file.',
            'Measurements \u2014 gateway latency, time to first token and output speed, each with the timestamp it was taken \u2014 so a reload does not pay for them twice.',
            'Sign-in state, if you use an account: a bearer session token in local storage, never a cookie.',
            'Your filters, search and preferences.'
          ]
        }
      ]
    },
    {
      heading: 'What a measurement actually does',
      blocks: [
        {
          kind: 'p',
          text: 'When you press Measure, or the batch button in the header, your browser \u2014 or the local service on 127.0.0.1 \u2014 makes one real streaming call to the model provider\u2019s own API with your key, records the numbers, and stops. The results are kept locally. Nothing is uploaded anywhere unless you sign in and choose to sync.'
        }
      ]
    },
    {
      heading: 'If you use an account (optional)',
      blocks: [
        {
          kind: 'p',
          text: 'Accounts exist only for people running their own copy of the site, and they are not required to read a single number on it.'
        },
        {
          kind: 'ul',
          items: [
            'Your email address is stored only as a hash. A password is stored as a salted hash with a server-side pepper; it is never stored, or recoverable, in plain form.',
            'The measurements you choose to sync. Sync is a union \u2014 your readings and the server\u2019s readings are merged, never overwritten.',
            'The account database is a SQLite file on the machine that runs the site (server/data/modelpulse.db). That directory is gitignored, and no API key is ever written to it: the store accepts profile, preferences and measurements, nothing else.'
          ]
        },
        {
          kind: 'p',
          text: 'Taking it back, and giving it back. Both are in the account menu, and neither takes an email address or a request to a person.'
        },
        {
          kind: 'ul',
          items: [
            '“Download my data” gives you a JSON file of everything the site holds about the account: the profile, the session history as metadata, the alert subscriptions, and the synced readings.',
            '“Delete my account” erases the account and everything in it — the synced readings, the alert subscriptions, and every session — in one transaction. It cannot be undone, so it asks first and says what will go.',
            'The export leaves out three things on purpose, and says so in the file itself: the password hash, because it is a credential rather than account data; the session tokens, because they are the session, and including them would let the recipient sign in; and the one-time sign-in codes, which expire in minutes.'
          ]
        }
      ]
    },
    {
      heading: 'The Ask dock (site assistant)',
      blocks: [
        {
          kind: 'p',
          text: 'Questions are sent to the operator\u2019s configured model provider \u2014 Groq at the time of writing \u2014 together with a digest of the public catalogue. Only aggregate counters are kept: how many questions were asked and which searches were run. The text of a question or an answer is never stored.'
        }
      ]
    },
    {
      heading: 'Third parties this site can contact',
      blocks: [
        {
          kind: 'p',
          text: 'The list below is everything this site can reach. The web fonts are self-hosted, so loading a page does not contact a font service; the requests listed here are the ones the product itself makes.'
        },
        {
          kind: 'ul',
          items: [
            'The model providers you measure against \u2014 called from your browser, with your key, when you ask for a measurement.',
            'The OpenRouter model registry, fetched to enrich the catalogue with listings the curated data does not carry.',
            'Publishers\u2019 status pages, for provider status and incidents.',
            'Google, only if you choose \u201cContinue with Google\u201d: the consent screen runs on Google\u2019s domain, and this site receives an opaque code \u2014 never your Google password.'
          ]
        }
      ]
    },
    {
      heading: 'Analytics and cookies',
      blocks: [
        {
          kind: 'p',
          text: 'No cookies and no third-party script. There is one first-party counter, and it is cookieless: it records an allowlisted event name, the day, a random id that lives in this tab\u2019s sessionStorage, and a few primitive properties. It does not store your IP address, it does not follow you across sites, and it is dropped entirely when your browser sends Do Not Track or Global Privacy Control. Aggregate counts are kept for 120 days, and there is no per-reader view. Separately, if you turn on \u201cShare anonymous measurements\u201d, the numbers a playground run took (model, provider, TTFT, throughput, total time and a coarse time zone) are contributed without a prompt, key, account or IP; they are published only as an aggregate of 20 or more. Saved playground runs are stored against your account; a public run page never includes the prompt. See the Cookies page for the full statement.'
        }
      ]
    },
    {
      heading: 'Deleting your data',
      blocks: [
        {
          kind: 'p',
          text: 'Keys and measurements can be cleared from the app \u2014 the API Keys dialog, and clearing stored readings from the header \u2014 or by clearing this site\u2019s data in your browser. Account data lives on the operator\u2019s machine; use the contact page and it will be removed.'
        }
      ]
    }
  ]
};
