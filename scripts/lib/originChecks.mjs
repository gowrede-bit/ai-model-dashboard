/**
 * Pure checks for a published origin.
 *
 * Everything here takes already-fetched material (headers, HTML, robots.txt, sitemap.xml) and
 * returns a list of named pass/fail checks. Keeping the assertions pure is what lets them be
 * tested without a live domain, and what lets `check-live-origin.mjs` be a thin fetch loop.
 *
 * The failures this catches are the silent ones: an HSTS header dropped because the proxy never
 * sent `x-forwarded-proto: https`, a canonical pointing at the placeholder, a sitemap naming the
 * wrong host, or an `/app` that became indexable. None of them break the page; they quietly
 * undermine the launch.
 */

const DAY = 24 * 60 * 60;

/** One assertion, in the shape the CLI prints. */
function check(id, ok, detail) {
  return { id, ok, detail };
}

/** Pull the `href` from a tag whose attributes include `rel="canonical"`. */
function linkHref(html, rel) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const relMatch = tag.match(/\brel=["']([^"']+)["']/i);
    if (!relMatch || relMatch[1].toLowerCase() !== rel) continue;
    const href = tag.match(/\bhref=["']([^"']+)["']/i);
    if (href) return href[1];
  }
  return null;
}

/** Pull the `content` from a meta tag with the given `property` or `name`. */
function metaContent(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const name = tag.match(/\b(?:property|name)=["']([^"']+)["']/i);
    if (!name || name[1].toLowerCase() !== key.toLowerCase()) continue;
    const content = tag.match(/\bcontent=["']([^"']*)["']/i);
    if (content) return content[1];
  }
  return null;
}

/** Every `<loc>` in a sitemap document. */
export function sitemapLocations(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
}

function stripTrailingSlash(value) {
  return value.replace(/\/+$/, '');
}

/**
 * Check the landing document's headers and metadata.
 *
 * `allowHttp` exists for local runs only; a published origin must be HTTPS.
 *
 * `expectOrigin` is the origin the document is *supposed* to name — the production domain — which
 * is not always the origin you fetched from. The box serves `https://aimodeldashboard.com` as its
 * canonical while it is reachable at a Tailscale address; checking one against the other is not a
 * defect, it is the point.
 */
export function checkLanding({
  origin,
  url,
  headers,
  html,
  allowHttp = false,
  privateLaunch = false,
  expectOrigin = origin
}) {
  const out = [];
  const get = (name) => headers.get(name) ?? '';

  out.push(
    check(
      'https',
      allowHttp || url.startsWith('https://'),
      allowHttp ? `allowed by --allow-http (${url})` : `served from ${url}`
    )
  );

  const hsts = get('strict-transport-security');
  const maxAge = Number((hsts.match(/max-age=(\d+)/i) ?? [])[1] ?? 0);
  out.push(
    check(
      'hsts',
      maxAge >= 180 * DAY,
      hsts
        ? `max-age=${maxAge}${maxAge >= 180 * DAY ? '' : ' (below 180 days)'}`
        : 'missing — the proxy must send x-forwarded-proto: https'
    )
  );

  const csp = get('content-security-policy');
  out.push(check('csp', Boolean(csp), csp ? 'present' : 'missing'));
  out.push(
    check(
      'csp-upgrade',
      /upgrade-insecure-requests/i.test(csp),
      /upgrade-insecure-requests/i.test(csp)
        ? 'present'
        : 'missing — without it mixed-content subresources are not upgraded'
    )
  );
  out.push(
    check(
      'csp-no-eval',
      !/script-src[^;]*'unsafe-eval'/i.test(csp),
      /script-src[^;]*'unsafe-eval'/i.test(csp) ? "'unsafe-eval' is allowed" : 'no unsafe-eval'
    )
  );

  out.push(
    check(
      'x-content-type-options',
      get('x-content-type-options').toLowerCase() === 'nosniff',
      get('x-content-type-options') || 'missing'
    )
  );
  out.push(
    check('referrer-policy', Boolean(get('referrer-policy')), get('referrer-policy') || 'missing')
  );
  out.push(
    check(
      'permissions-policy',
      Boolean(get('permissions-policy')),
      get('permissions-policy') || 'missing'
    )
  );

  const canonical = linkHref(html, 'canonical');
  const expectedCanonical = `${stripTrailingSlash(expectOrigin)}/`;
  out.push(
    check(
      'canonical',
      canonical === expectedCanonical,
      canonical ? `${canonical}${canonical === expectedCanonical ? '' : ` (expected ${expectedCanonical})`}` : 'missing'
    )
  );

  const ogUrl = metaContent(html, 'og:url');
  out.push(
    check(
      'og-url',
      ogUrl === expectedCanonical,
      ogUrl ? `${ogUrl}${ogUrl === expectedCanonical ? '' : ` (expected ${expectedCanonical})`}` : 'missing'
    )
  );

  // The placeholder test is about the document's own claim of identity — its canonical and its
  // social URL. The whole document legitimately mentions `localhost` (the CSP allows the local
  // measurement service), so a document-wide test would flag a correct build.
  const identity = `${canonical ?? ''} ${ogUrl ?? ''}`;
  out.push(
    check(
      'no-placeholder-origin',
      !/modelpulse\.invalid|localhost|127\.0\.0\.1/i.test(identity),
      /modelpulse\.invalid|localhost|127\.0\.0\.1/i.test(identity)
        ? `the document names a placeholder or local host (${identity.trim()})`
        : 'the canonical and og:url name a real origin'
    )
  );

  out.push(
    check(
      'robots-meta',
      privateLaunch ? /<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html) : !/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html),
      privateLaunch ? 'private build should be noindex' : 'public build should be indexable'
    )
  );

  return out;
}

/** Check `/robots.txt` for the build that is actually deployed. */
export function checkRobots(text, { privateLaunch = false } = {}) {
  const out = [];
  if (privateLaunch) {
    out.push(
      check(
        'robots-private',
        /^\s*Disallow:\s*\/\s*$/im.test(text),
        /^\s*Disallow:\s*\/\s*$/im.test(text) ? 'Disallow: /' : 'expected Disallow: /'
      )
    );
    return out;
  }
  out.push(
    check(
      'robots-public',
      !/^\s*Disallow:\s*\/\s*$/im.test(text),
      /^\s*Disallow:\s*\/\s*$/im.test(text) ? 'Disallow: / (private build served publicly)' : 'not blocking the site'
    )
  );
  out.push(
    check(
      'robots-sitemap',
      /Sitemap:\s*https:\/\//i.test(text),
      /Sitemap:\s*https:\/\//i.test(text) ? 'sitemap named' : 'no https Sitemap: line'
    )
  );
  return out;
}

/** Check that every sitemap URL names the deployed origin. */
export function checkSitemap(xml, origin) {
  const locations = sitemapLocations(xml);
  const wrong = locations.filter((loc) => !loc.startsWith(`${stripTrailingSlash(origin)}/`));
  return [
    check('sitemap-urls', locations.length > 0, `${locations.length} URL(s)`),
    check(
      'sitemap-origin',
      wrong.length === 0,
      wrong.length === 0 ? 'every URL names the origin' : `${wrong.length} URL(s) name another host, e.g. ${wrong[0]}`
    )
  ];
}

/** `/app` is a tool, not a page to rank. */
export function checkApp(headers) {
  const tag = headers.get('x-robots-tag') ?? '';
  return [check('app-noindex', /noindex/i.test(tag), tag || 'missing x-robots-tag')];
}

/** A real 404, not an SPA fallback with status 200. */
export function checkNotFound(status) {
  return [check('404-status', status === 404, `status ${status}`)];
}

/** The health route the external watchdog reads. */
export function checkHealth(status, body) {
  let parsed = null;
  try {
    parsed = JSON.parse(body);
  } catch {
    /* not JSON */
  }
  return [
    check('health-status', status === 200, `status ${status}`),
    check('health-body', parsed?.ok === true, parsed?.ok === true ? 'ok: true' : 'body is not { ok: true }')
  ];
}

/** Run every assertion; returns true when all pass. */
export function allPassed(checks) {
  return checks.every((entry) => entry.ok || entry.advisory);
}