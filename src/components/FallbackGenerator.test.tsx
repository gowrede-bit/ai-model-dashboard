import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';

import { FallbackGenerator } from './FallbackGenerator';
import { makeModel } from '../test/makeModel';

/**
 * The fallback router's copy, guarded.
 *
 * This tab previously described itself as computing "high-uptime" replacements "with zero
 * downtime". Neither is measurable here — the app observes gateway RTT and, for four providers,
 * a status feed; it has no uptime series at all. The same rule is already enforced for seed text
 * in `validateSeedData.test.ts` and for the router's rationale in `fallbackRouter.test.ts`, but
 * component copy sat outside every guard, and this component had no test file.
 *
 * The banned list is deliberately made of *claims* rather than bare words: the corrected copy
 * legitimately contains "uptime" in order to deny measuring it, so banning the noun outright
 * would fail on the honest sentence.
 */

const bannedClaims: Array<[RegExp, string]> = [
  [/zero downtime/i, 'promises no downtime, which nothing here can guarantee'],
  [/high[- ]uptime/i, 'claims a high-uptime property the app never measures'],
  [/\b100% uptime\b/i, 'asserts a perfect availability figure'],
  [/\bSLA\b/, 'implies a service-level agreement is being tracked']
];

const visibleText = (html: string): string => html.replaceAll('<!-- -->', '');

function renderTab(models = defaultModels()) {
  return visibleText(
    renderToString(
      <FallbackGenerator
        models={models}
        selectedModelId="target-model"
        onSelectModel={() => {}}
        onInspectModel={() => {}}
      />
    )
  );
}

/** A target plus enough healthy alternates for the router to return a full chain. */
function defaultModels() {
  return [
    makeModel({ id: 'target-model', name: 'Target Model', status: 'degraded' }),
    makeModel({ id: 'alt-a', name: 'Alt A' }),
    makeModel({ id: 'alt-b', name: 'Alt B' }),
    makeModel({ id: 'alt-c', name: 'Alt C' })
  ];
}

describe('FallbackGenerator copy', () => {
  it('renders the tab', () => {
    const html = renderTab();
    expect(html).toContain('Outage');
    expect(html).toContain('Fallback Router');
  });

  it.each(bannedClaims)('makes no claim matching %s', (pattern) => {
    expect(renderTab()).not.toMatch(pattern);
  });

  it('states plainly that uptime is not measured', () => {
    // The positive half of the same rule: the copy should not merely avoid the claim, it should
    // say why the ranking is a suggestion.
    expect(renderTab()).toMatch(/measures provider uptime/i);
  });

  it('does not promise availability in the generated failover config either', () => {
    // The config block is copy the user copies into their own tooling, so an unsupported promise
    // there travels further than one on screen.
    const html = renderTab();
    expect(html).not.toMatch(/guaranteed|zero downtime/i);
  });
});

/** The JSON snippet rendered in the code panel, decoded back out of server-rendered HTML. */
function renderedOpenAiConfig(html: string): { model: string; fallbacks: string[] } {
  const snippets = [...html.matchAll(/<pre class="mp-code__pre">([\s\S]*?)<\/pre>/g)].map((match) =>
    match[1]
      .replaceAll('&quot;', '"')
      .replaceAll('&#x27;', "'")
      .replaceAll('&amp;', '&')
  );
  const json = snippets.find((snippet) => snippet.trimStart().startsWith('{'));
  if (!json) throw new Error('no JSON config snippet rendered');
  return JSON.parse(json);
}

describe('FallbackGenerator failover chain', () => {
  it('never lists the selected replacement as its own fallback', () => {
    // The router always returns three alternates and the first one is the default replacement.
    // Passing the whole chain through named `alt-a` as both the configured model and the first
    // entry in its own `fallbacks` — a config that can retry the endpoint it is escaping.
    const config = renderedOpenAiConfig(renderTab());
    expect(config.model).toBe('alt-a');
    expect(config.fallbacks).toEqual(['alt-b', 'alt-c']);
    expect(config.fallbacks).not.toContain(config.model);
  });
});
