import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CONNECT_ORIGINS, buildCsp, buildSecurityHeaders } from './securityHeaders.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

/**
 * The security headers, and the CSP's allowlist.
 *
 * The important test here is the last one. A CSP allowlist that drifts from the endpoints the
 * app actually calls does not fail loudly — it leaves one provider's row reading "no
 * measurement" while every other row looks fine, and a missing measurement presented like a
 * real one is precisely the failure this project exists to prevent.
 */
describe('buildCsp', () => {
  it('allows inline scripts by hash and never by unsafe-inline alongside it', () => {
    const csp = buildCsp(['abc123']);
    expect(csp).toContain("script-src 'self' 'sha256-abc123'");
    // A browser ignores a hash when 'unsafe-inline' is present, so listing both would look
    // strict and enforce nothing. The check is on the script directive alone: `style-src`
    // does carry 'unsafe-inline', because React sets element styles inline and the
    // prerendered pages carry a `<style>` block.
    const scriptDirective = csp.split(';').find((part) => part.trim().startsWith('script-src'));
    expect(scriptDirective).not.toContain("'unsafe-inline'");
  });

  it('writes host-sources bare, because a quoted origin is a keyword and is rejected', () => {
    const csp = buildCsp(['abc123']);
    const connect = csp.split(';').find((part) => part.trim().startsWith('connect-src'));
    expect(connect, 'no connect-src directive').toBeTruthy();
    expect(connect).toContain("'self'");

    const sources = connect.trim().split(/\s+/);
    for (const origin of CONNECT_ORIGINS) {
      if (origin === 'self') {
        expect(sources).toContain("'self'");
        continue;
      }
      // A quoted origin is a CSP *keyword* position, and the browser rejects it as an invalid
      // source and ignores it — so the origin would be unreachable with no visible symptom.
      expect(sources, `${origin} is quoted in connect-src`).not.toContain(`'${origin}'`);
      expect(sources, `${origin} is missing from connect-src`).toContain(origin);
    }
  });

  it('falls back to allowing inline scripts when the hash is unknown', () => {
    const csp = buildCsp([]);
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
  });

  it('allows every inline script, not only the first one', () => {
    // The list used to be read as `scriptHashes[0]`, so exactly one inline script was allowed
    // and every other one was silently blocked by a policy that still looked correct. With
    // one inline script in the document that is invisible; with two, the second one would do
    // nothing — the failure mode this project exists to avoid.
    const csp = buildCsp(['abc123', 'def456']);
    const scriptDirective = csp.split(';').find((part) => part.trim().startsWith('script-src'));
    expect(scriptDirective).toContain("'sha256-abc123'");
    expect(scriptDirective).toContain("'sha256-def456'");
  });

  it('upgrades insecure requests only over HTTPS', () => {
    // Safari does not exempt loopback addresses from `upgrade-insecure-requests`, so on a
    // plain-HTTP local server it rewrote every asset URL to https:// and the page sat on its
    // boot frame forever — with nothing in the console worth reading. Chrome exempted
    // loopback, which is how it survived.
    //
    // The directive cannot upgrade the navigation request either, only subresources, so over
    // plain HTTP it broke the page rather than protecting it.
    expect(buildCsp(['abc123'], { https: false })).not.toContain('upgrade-insecure-requests');
    expect(buildCsp(['abc123'], { https: true })).toContain('upgrade-insecure-requests');
  });

  it('blocks the things that need no reason to be allowed', () => {
    const csp = buildCsp(['abc123']);
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
  });

  it('allows the payment provider’s script, frame and requests, and nothing else', () => {
    // Measured 2026-10-24: with `script-src 'self'` and `frame-src 'none'` the order was created
    // server-side and the browser refused the checkout script, so Subscribe did nothing but show
    // an error. Each of the three allowances is separately load-bearing.
    const csp = buildCsp(['abc123']);
    const directive = (name) =>
      csp
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${name} `));

    expect(directive('script-src')).toContain('https://checkout.razorpay.com');
    // The risk-detection bundle the SDK loads from Razorpay's CDN. Blocking it does not stop the
    // modal from rendering, which is exactly why it needs pinning.
    expect(directive('script-src')).toContain('https://cdn.razorpay.com');
    expect(directive('frame-src')).toBe(
      'frame-src https://api.razorpay.com https://checkout.razorpay.com'
    );
    expect(directive('connect-src')).toContain('https://api.razorpay.com');
    expect(directive('img-src')).toContain('https://*.razorpay.com');

    // The widening is two named hosts, not "frames are fine now".
    expect(directive('frame-src')).not.toContain("'none'");
    expect(directive('frame-src')).not.toContain('*');
  });

  it('keeps the app on its own origin for scripts and styles', () => {
    const csp = buildCsp(['abc123']);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
  });
});

describe('buildSecurityHeaders', () => {
  it('sends the transport and framing headers', () => {
    const headers = buildSecurityHeaders();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['content-security-policy']).toContain("default-src 'self'");
  });

  it('sends HSTS only over HTTPS', () => {
    // Pinning a plain-HTTP development origin would be actively harmful, and a browser
    // ignores the header over HTTP anyway.
    expect(buildSecurityHeaders({ https: false })['strict-transport-security']).toBeUndefined();
    expect(buildSecurityHeaders({ https: true })['strict-transport-security']).toContain(
      'max-age=63072000'
    );
  });
});

/** The origins listed in the generated block, read from the file rather than the export. */
async function listedOrigins() {
  const current = await readFile(join(ROOT, 'server', 'securityHeaders.mjs'), 'utf8');
  const match = current.match(/export const CONNECT_ORIGINS = \[([\s\S]*?)\n\];/);
  if (!match) throw new Error('the CONNECT_ORIGINS block was not found');
  return [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1]);
}

describe('the connect-src allowlist', () => {
  it('is generated from the app’s own endpoint tables', async () => {
    // The list is generated; the file must cover every provider the sweep probes. A missing
    // origin here means that provider's row can never show a measurement, and nothing on the
    // page says why.
    const listed = await listedOrigins();
    const { PROVIDER_PING_TARGETS } = await import(
      '../src/services/providerStatusService.ts'
    );
    for (const [providerId, url] of Object.entries(PROVIDER_PING_TARGETS)) {
      expect(listed, `provider ${providerId} is not in connect-src`).toContain(
        new URL(url).origin
      );
    }
  });

  it('covers every status feed the app reads', async () => {
    // This is the gap a phone found. The allowlist used to be derived from
    // `provider.statusPageUrl`, which is a **link target** — the app puts it in an `<a href>`.
    // The table the app actually fetches from is `STATUSPAGE_FEEDS`, and the two do not
    // agree: Minimax's status page is listed as `platform.minimaxi.com` while the feed is
    // `status.minimax.io`. So the real feed was blocked by the policy and the provider's
    // status read "unknown" while every other provider's read fine.
    //
    // The desktop build had the cached feed, so only a phone — fetching it fresh — saw it.
    const listed = await listedOrigins();
    const { STATUSPAGE_FEEDS } = await import('../src/services/providerStatusService.ts');
    for (const [providerId, url] of Object.entries(STATUSPAGE_FEEDS)) {
      expect(listed, `the ${providerId} status feed is not in connect-src`).toContain(
        new URL(url).origin
      );
      // The incidents sibling is fetched from the same place.
      expect(listed, `the ${providerId} incidents feed is not in connect-src`).toContain(
        new URL(url.replace(/\/status\.json$/, '/incidents.json')).origin
      );
    }
  });

  it('covers every model endpoint the app measures against', async () => {
    const listed = await listedOrigins();
    const { MODELS_DATA } = await import('../src/data/modelsData.ts');
    for (const model of MODELS_DATA) {
      expect(listed, `model ${model.id} endpoint is not in connect-src`).toContain(
        new URL(model.endpointUrl).origin
      );
    }
  });

  it('lets the app reach its own API surfaces', () => {
    expect(CONNECT_ORIGINS).toContain('self');
  });
});
