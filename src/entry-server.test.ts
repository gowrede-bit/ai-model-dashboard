// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { renderLanding } from './entry-server';

/**
 * The prerender step imports this module in Node, with no `window`, and injects the result into
 * `dist/index.html`. If the landing ever gains a render-time browser access, the build fails here
 * instead of shipping an empty shell.
 */
describe('renderLanding', () => {
  const html = renderLanding();

  it('renders the hero without a browser', () => {
    expect(html).toContain('id="landing-title"');
    expect(html).toContain('Your models.');
    expect(html).toContain('Your keys.');
    expect(html).toContain('Real numbers.');
  });

  it('has exactly one h1, so the SEO gate stays satisfied', () => {
    expect(html.match(/<h1\b/g)).toHaveLength(1);
  });

  it('renders the probe in its queued state, never with invented numbers', () => {
    expect(html).toContain('queued');
  });
});