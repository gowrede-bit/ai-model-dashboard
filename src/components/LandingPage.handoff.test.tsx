// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

/**
 * The landing's live probe is not under test here. Replacing it with a marker keeps the timer
 * test about the timer rather than about seven real network requests.
 */
vi.mock('./LiveGatewayProof', () => ({
  LiveGatewayProof: () => <div data-testid="live-proof" />
}));

import { LandingPage } from './LandingPage';
import { LANDING_AUTO_OPEN_MS, LANDING_HANDOFF_MS } from './LandingAutoOpen';
import { LANDING_VISITED_KEY } from '../services/landingVisit';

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

function click(selector: string) {
  const target = container?.querySelector(selector);
  if (!target) throw new Error(`Could not find ${selector}`);
  act(() => {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  vi.useFakeTimers();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  container = null;
  root = null;
  window.history.replaceState({}, '', '/');
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  vi.useRealTimers();
});

describe('LandingPage first-visit handoff', () => {
  it('shows a pauseable countdown and remembers the visit', () => {
    mount(<LandingPage autoOpenMs={LANDING_AUTO_OPEN_MS} onNavigate={() => {}} />);

    expect(text()).toContain('First visit');
    expect(text()).toContain(
      `dashboard opens in ${Math.round(LANDING_AUTO_OPEN_MS / 1000)}s`
    );
    expect(localStorage.getItem(LANDING_VISITED_KEY)).toBe('1');
  });

  it('pauses when the reader scrolls into the page', () => {
    const navigate = vi.fn();
    mount(<LandingPage autoOpenMs={1000} onNavigate={navigate} />);

    expect(text()).not.toContain('Auto-open paused');

    act(() => {
      document.documentElement.scrollTop = 240;
      window.dispatchEvent(new Event('scroll'));
    });

    expect(text()).toContain('Auto-open paused');
    act(() => vi.advanceTimersByTime(5000));
    expect(navigate).not.toHaveBeenCalled();
    expect(text()).not.toContain('Opening your dashboard');
  });

  it('animates into the dashboard when the timer expires', () => {
    const navigate = vi.fn();
    mount(<LandingPage autoOpenMs={1000} onNavigate={navigate} />);

    act(() => vi.advanceTimersByTime(1000));

    expect(text()).toContain('Opening your dashboard');
    expect(navigate).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(LANDING_HANDOFF_MS));

    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('/app');
  });

  it('starts the timer automatically when ?intro=1 asks for the landing again', () => {
    window.history.replaceState({}, '', '/?intro=1');
    const navigate = vi.fn();
    mount(<LandingPage autoOpenMs={1000} onNavigate={navigate} />);

    expect(text()).toContain('dashboard opens in 1s');
    expect(text()).not.toContain('Auto-open paused');

    act(() => vi.advanceTimersByTime(1000));
    expect(text()).toContain('Opening your dashboard');

    act(() => vi.advanceTimersByTime(LANDING_HANDOFF_MS));
    expect(navigate).toHaveBeenCalledWith('/app');
  });

  it('starts running even when the browser restored a scroll position', () => {
    document.documentElement.scrollTop = 240;
    mount(<LandingPage autoOpenMs={1000} onNavigate={() => {}} />);

    expect(text()).toContain('dashboard opens in 1s');
    expect(text()).not.toContain('Auto-open paused');
  });

  it('holds the timer only when an audit explicitly asks with ?hold=1', () => {
    window.history.replaceState({}, '', '/?intro=1&hold=1');
    const navigate = vi.fn();
    mount(<LandingPage autoOpenMs={1000} onNavigate={navigate} />);

    expect(text()).toContain('Auto-open paused');
    act(() => vi.advanceTimersByTime(5000));
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not navigate while paused, and resumes from the same deadline', () => {
    const navigate = vi.fn();
    mount(<LandingPage autoOpenMs={1000} onNavigate={navigate} />);

    click('.mp-landing__timer-toggle');
    expect(text()).toContain('Auto-open paused');

    act(() => vi.advanceTimersByTime(5000));
    expect(navigate).not.toHaveBeenCalled();
    expect(text()).not.toContain('Opening your dashboard');

    click('.mp-landing__timer-toggle');
    act(() => vi.advanceTimersByTime(1000));
    expect(text()).toContain('Opening your dashboard');

    act(() => vi.advanceTimersByTime(LANDING_HANDOFF_MS));
    expect(navigate).toHaveBeenCalledWith('/app');
  });
});
