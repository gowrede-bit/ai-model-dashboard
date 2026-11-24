import { afterEach, describe, expect, it, vi } from 'vitest';

import { checkRemote } from './check-site02-fallback.mjs';

const canonical = 'https://aimodeldashboard.com/price-index';

function response(body, status, headers = {}) {
  return new Response(body, { status, headers });
}

describe('SITE-02 remote verification', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reaches every configured 404 route without an undefined path variable', async () => {
    const root = `<!doctype html><html><head>` +
      `<meta name="robots" content="noindex,nofollow">` +
      `<link rel="canonical" href="${canonical}"><style>body{}</style>` +
      `</head><body>Static read-only fallback. Only the root route is public. ` +
      `Unavailable in this fallback.</body></html>`;
    const fetchMock = vi.fn(async (url) => {
      const parsed = new URL(url);
      if (parsed.pathname === '/') {
        return response(root, 200, {
          'x-robots-tag': 'noindex, nofollow',
          'content-security-policy': "script-src 'none'",
          'x-content-type-options': 'nosniff'
        });
      }
      if (parsed.pathname === '/robots.txt') {
        return response('User-agent: *\nDisallow: /\n', 200);
      }
      if (parsed.pathname === '/manifest.json') {
        return response('not available in this fixture', 500);
      }
      return response('404 — route not published', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(checkRemote('https://fallback.example', ['/app', '/billing']))
      .rejects.toThrow('remote manifest answered 500');
    const requested = fetchMock.mock.calls.map(([url]) => new URL(url).pathname);
    expect(requested).toEqual(['/', '/app', '/billing', '/robots.txt', '/manifest.json']);
  });
});
