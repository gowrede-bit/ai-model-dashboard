import type { LegalPageContent } from '../legalPages';

export const COOKIES_PAGE: LegalPageContent = {
  slug: 'cookies',
  title: 'Cookies and local storage',
  navLabel: 'Cookies',
  lead: 'This site sets no cookies \u2014 here is what it uses instead.',
  metaDescription:
    'AI Model Pulse sets no cookies: keys, measurements, the session token and preferences live in this-origin local storage; the only third-party case is Google\u2019s own sign-in screen.',
  sections: [
    {
      heading: 'No cookies',
      blocks: [
        {
          kind: 'p',
          text: 'Not for analytics, not for advertising, not for sessions. Nothing on this site writes a cookie, and no third-party script loads on page view. The analytics the build supports is opt-in and cookieless; it stays off until it is turned on.'
        }
      ]
    },
    {
      heading: 'Local storage instead',
      blocks: [
        {
          kind: 'ul',
          items: [
            'API keys you add \u2014 this browser only.',
            'Measurements with their timestamps.',
            'The sign-in session token, if you use an account.',
            'Your filters and preferences.'
          ]
        },
        {
          kind: 'p',
          text: 'All of it is scoped to this origin, and all of it is deletable from the app or by clearing this site\u2019s data in your browser. Nothing in local storage is sent anywhere except when you ask for a measurement, or sign in and sync.'
        }
      ]
    },
    {
      heading: 'The one third-party case',
      blocks: [
        {
          kind: 'p',
          text: 'If you choose \u201cContinue with Google\u201d to sign in, the consent screen runs on Google\u2019s domain and Google sets its own cookies there. This site receives only an opaque code, and keeps your session token in local storage \u2014 delivered to your browser in the URL fragment, so it never touches a server log.'
        }
      ]
    }
  ]
};
