import { describe, expect, it } from 'vitest';
import { GUIDE, GUIDE_TABS, GUIDE_TOPICS, matchGuideTopic, siteGuide } from './guide.mjs';

/**
 * The guide is the assistant's only source for "how do I use this site", so the tests here are
 * about *drift* rather than logic: the tab names it teaches are the tabs that exist, the controls
 * it promises are the controls in the components, and a question naming a section loosely still
 * lands on a real section instead of an invented one.
 */

describe('the guide', () => {
  it('teaches exactly the five tabs the site has', () => {
    // Header.tsx renders these labels; if a tab is renamed, this guide is wrong and must be fixed
    // rather than quietly dropping a tab from the answer.
    const overview = GUIDE.overview.body;
    for (const tab of GUIDE_TABS) {
      expect(overview).toContain(tab);
    }
  });

  it('describes the controls that actually exist', () => {
    // One promise per component, checked against the strings those components render.
    expect(GUIDE.catalog.body).toContain('Largest context window'); // ModelCatalog sort menu
    expect(GUIDE.cards.body).toContain('Ping');
    expect(GUIDE.cards.body).toContain('Config');
    expect(GUIDE.playground.body).toMatch(/time-to-first-token/); // LivePlayground's own line
    expect(GUIDE.keys.body).toMatch(/plain text/); // the vault dialog's warning
    expect(GUIDE.links.body).toContain('?tab=catalog&model='); // deepLink's query shape
  });

  it('gives every section a title, a summary and a body', () => {
    for (const [topic, section] of Object.entries(GUIDE)) {
      expect(section.title, topic).toBeTruthy();
      expect(section.summary, topic).toBeTruthy();
      expect(section.body.length, topic).toBeGreaterThan(80);
    }
    expect(GUIDE_TOPICS.length).toBe(Object.keys(GUIDE).length);
  });

  it('returns the named section with its text', () => {
    const answer = siteGuide('ping');
    expect(answer).toMatchObject({ topic: 'ping', title: 'What Ping does' });
    expect(answer.text).toMatch(/round-trip latency/);
    expect(answer.related).toContain('keys');
  });

  it('matches how a model actually words it, spaces and all', () => {
    expect(matchGuideTopic('API keys')).toBe('keys');
    expect(matchGuideTopic('api-keys')).toBe('keys');
    expect(matchGuideTopic('how do I compare models?')).toBeNull();
    expect(siteGuide('Fallback router').topic).toBe('fallbacks');
    expect(siteGuide('sign in').topic).toBe('account');
    expect(siteGuide('model card').topic).toBe('cards');
    // The tooltip names in the tab bar, which is where a model reading the page would get them.
    expect(siteGuide('Model Catalog').topic).toBe('catalog');
    expect(siteGuide('Multi-Model Playground').topic).toBe('playground');
    expect(siteGuide('Free Quota calculator').topic).toBe('quota');
    expect(siteGuide('Catalogue changelog').topic).toBe('changelog');
  });

  it('answers a section name it does not have with the index, never an error', () => {
    const answer = siteGuide('pricing strategy');
    expect(answer.topic).toBeNull();
    expect(answer.text).toMatch(/no guide section/i);
    expect(answer.text).toContain('ping');
    expect(answer.topics).toContain('keys');
  });

  it('answers an empty name with the index too', () => {
    expect(siteGuide(undefined).topic).toBeNull();
    expect(siteGuide('   ').topic).toBeNull();
  });
});
