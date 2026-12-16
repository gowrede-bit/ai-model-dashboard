// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  allPassed,
  checkApp,
  checkHealth,
  checkLanding,
  checkNotFound,
  checkRobots,
  checkSitemap,
  sitemapLocations
} from './originChecks.mjs';

const ORIGIN = 'https://aimodeldashboard.com';

function goodHeaders() {
  return new Headers({
    'strict-transport-security': 'max-age=31536000; includeSubDomains',
    'content-security-policy': "default-src 'self'; script-src 'self'; upgrade-insecure-requests",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=()'
  });
}

const GOOD_HTML =
  '<link rel="canonical" href="https://aimodeldashboard.com/">' +
  '<meta property="og:url" content="https://aimodeldashboard.com/">';

function landing(overrides = {}) {
  return checkLanding({
    origin: ORIGIN,
    url: `${ORIGIN}/`,
    headers: goodHeaders(),
    html: GOOD_HTML,
    ...overrides
  });
}

function failed(checks) {
  return checks.filter((entry) => !entry.ok).map((entry) => entry.id);
}

describe('checkLanding', () => {
  it('passes a correctly published landing', () => {
    expect(allPassed(landing())).toBe(true);
  });

  it('fails when HSTS is missing or too short', () => {
    const missing = new Headers(goodHeaders());
    missing.delete('strict-transport-security');
    expect(failed(landing({ headers: missing }))).toContain('hsts');

    const short = new Headers(goodHeaders());
    short.set('strict-transport-security', 'max-age=3600');
    expect(failed(landing({ headers: short }))).toContain('hsts');
  });

  it('fails when the CSP cannot upgrade insecure subresources', () => {
    const csp = new Headers(goodHeaders());
    csp.set('content-security-policy', "default-src 'self'");
    expect(failed(landing({ headers: csp }))).toContain('csp-upgrade');
  });

  it('fails when the canonical or og:url names another host', () => {
    const html =
      '<link rel="canonical" href="https://modelpulse.invalid/">' +
      '<meta property="og:url" content="https://modelpulse.invalid/">';
    expect(failed(landing({ html }))).toEqual(expect.arrayContaining(['canonical', 'og-url', 'no-placeholder-origin']));
  });

  it('treats a public build with a noindex meta as a failure, and a private build as correct', () => {
    const html = GOOD_HTML + '<meta name="robots" content="noindex,nofollow">';
    expect(failed(landing({ html }))).toContain('robots-meta');
    expect(failed(landing({ html, privateLaunch: true }))).not.toContain('robots-meta');
  });

  it('fails a non-HTTPS origin unless explicitly allowed for a local test', () => {
    expect(failed(landing({ url: 'http://127.0.0.1:4188/' }))).toContain('https');
    expect(failed(landing({ url: 'http://127.0.0.1:4188/', allowHttp: true }))).not.toContain('https');
  });

  it('compares the canonical with the expected origin, not the one it was fetched from', () => {
    // The box is reachable at a Tailscale address while serving the production canonical.
    const html =
      '<link rel="canonical" href="https://aimodeldashboard.com/">' +
      '<meta property="og:url" content="https://aimodeldashboard.com/">';
    const checks = landing({
      origin: 'https://box.tail8fb3df.ts.net',
      expectOrigin: 'https://aimodeldashboard.com',
      html
    });
    expect(failed(checks)).not.toContain('canonical');
    expect(failed(checks)).not.toContain('og-url');
  });

  it('does not flag a document that merely mentions localhost in its CSP', () => {
    const html =
      GOOD_HTML +
      '<meta http-equiv="Content-Security-Policy" content="connect-src \'self\' http://localhost:4173">';
    expect(failed(landing({ html }))).not.toContain('no-placeholder-origin');
  });
});

describe('checkRobots', () => {
  it('wants a public build to allow crawling and name the sitemap', () => {
    expect(allPassed(checkRobots('User-agent: *\nAllow: /\nSitemap: https://aimodeldashboard.com/sitemap.xml'))).toBe(true);
    expect(failed(checkRobots('User-agent: *\nDisallow: /'))).toEqual(
      expect.arrayContaining(['robots-public', 'robots-sitemap'])
    );
  });

  it('wants a private build to disallow everything', () => {
    expect(allPassed(checkRobots('User-agent: *\nDisallow: /', { privateLaunch: true }))).toBe(true);
    expect(failed(checkRobots('User-agent: *\nAllow: /', { privateLaunch: true }))).toContain('robots-private');
  });
});

describe('checkSitemap', () => {
  it('reads locations and rejects another host', () => {
    const xml =
      '<urlset><url><loc>https://aimodeldashboard.com/</loc></url>' +
      '<url><loc>https://aimodeldashboard.com/models/x</loc></url></urlset>';
    expect(sitemapLocations(xml)).toHaveLength(2);
    expect(allPassed(checkSitemap(xml, ORIGIN))).toBe(true);

    const wrong = '<urlset><url><loc>https://modelpulse.invalid/</loc></url></urlset>';
    expect(failed(checkSitemap(wrong, ORIGIN))).toContain('sitemap-origin');
  });
});

describe('app, 404 and health', () => {
  it('requires noindex on /app', () => {
    expect(allPassed(checkApp(new Headers({ 'x-robots-tag': 'noindex, follow' })))).toBe(true);
    expect(failed(checkApp(new Headers()))).toContain('app-noindex');
  });

  it('requires a real 404 status', () => {
    expect(allPassed(checkNotFound(404))).toBe(true);
    expect(failed(checkNotFound(200))).toContain('404-status');
  });

  it('requires the health route to answer { ok: true }', () => {
    expect(allPassed(checkHealth(200, JSON.stringify({ ok: true })))).toBe(true);
    expect(failed(checkHealth(503, JSON.stringify({ ok: false })))).toEqual(
      expect.arrayContaining(['health-status', 'health-body'])
    );
  });
});