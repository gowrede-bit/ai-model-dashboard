// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BestPage, NotFoundPage, ProviderPage } from './DirectoryPage';
import { BEST_TOPICS, PROVIDER_PAGES } from '../data/directoryPages';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(node: ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(node));
}

function text() {
  return container?.textContent ?? '';
}

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  container = null;
  root = null;
  document.querySelector('meta[name="robots"]')?.remove();
  document.getElementById('mp-boot-static')?.remove();
});

describe('directory pages', () => {
  it('renders a provider profile with its current model and facts', () => {
    const page = PROVIDER_PAGES[0];
    mount(<ProviderPage page={page} />);

    expect(text()).toContain(page.provider.name);
    expect(text()).toContain(page.provider.freeTierSummary.slice(0, 20));
    expect(text()).toContain('Provider facts');
    if (page.currentModels[0]) {
      expect(text()).toContain(page.currentModels[0].shortName);
    }
    expect(document.title).toContain(page.provider.name);
    expect(document.getElementById('mp-boot-static')).toBeNull();
  });

  it('renders a best list with its visible ranking formula', () => {
    const topic = BEST_TOPICS.find((entry) => entry.slug === 'cheap-models');
    if (!topic) throw new Error('cheap-models topic is missing');
    mount(<BestPage topic={topic} />);

    expect(text()).toContain(topic.title);
    expect(text()).toContain('How this list is ranked');
    expect(text()).toContain(topic.formula.slice(0, 30));
    expect(text()).toContain('Measure a model');
  });

  it('renders the 404 page with the requested path and a noindex hint', () => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = 'https://modelpulse.ai/';
    document.head.appendChild(canonical);

    mount(<NotFoundPage pathname="/a-missing-page" />);

    expect(text()).toContain('That page is not here');
    expect(text()).toContain('/a-missing-page');
    expect(text()).toContain('Open the dashboard');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain(
      'noindex'
    );
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.title).toContain('Page not found');
  });
});
