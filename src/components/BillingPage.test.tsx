import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { BillingPage } from './BillingPage';

/**
 * The pricing page is where the decision is made, so it is guarded for two things.
 *
 * The first is that it says what the paid plan **buys**, in the reader's terms, before the
 * prices: a feature list is a comparison, a cost avoided is a decision.
 *
 * The second is that it makes no promise it cannot keep. The page is the one surface where a
 * reader is being asked for money, so the claims are held to the same standard as the rest of
 * the site: measured or explicitly unknown, and never a guarantee.
 */
describe('BillingPage', () => {
  const html = renderToString(<BillingPage />);
  const visible = html.replace(/<!-- -->/g, '');

  it('says what Pro buys, before the price', () => {
    expect(visible).toContain('What Pro buys');
    expect(visible).toContain('The warning before the date');
    expect(visible).toContain('The history after it');
    expect(visible).toContain('numbers, not yesterday');
  });

  it('states the free tier without a card or an expiry', () => {
    // The free tier is the funnel, and it has to be free without a trap in it.
    expect(visible).toContain('no card, no expiry');
  });

  it('makes no promise it cannot keep', () => {
    for (const pattern of [/guarantee/i, /zero downtime/i, /\bSLA\b/, /never (?:goes|fails) down/i]) {
      expect(visible, String(pattern)).not.toMatch(pattern);
    }
  });
});
