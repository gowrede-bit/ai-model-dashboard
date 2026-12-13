// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { ProviderProbe } from '../services/providerStatusService';

vi.mock('../services/providerStatusService', () => ({
  measureRealProviderLatency: vi.fn(),
  measureProviderRoundTrips: vi.fn()
}));

import { LiveGatewayProof } from './LiveGatewayProof';
import { measureProviderRoundTrips, measureRealProviderLatency } from '../services/providerStatusService';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const measure = vi.mocked(measureRealProviderLatency);
const measureRepeat = vi.mocked(measureProviderRoundTrips);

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

function probe(latencyMs: number | null, errorMessage?: string): ProviderProbe {
  return {
    latencyMs,
    status: latencyMs === null ? 'degraded' : 'operational',
    httpCode: latencyMs === null ? null : 200,
    statusVerified: latencyMs !== null,
    ...(errorMessage ? { errorMessage } : {})
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  container = null;
  root = null;
});

describe('LiveGatewayProof', () => {
  it('says what the measured figure is, and lets the reader take a repeat', async () => {
    measure.mockImplementation((providerId) =>
      Promise.resolve(providerId === 'ollama' ? probe(null, 'No local service answered.') : probe(142))
    );
    measureRepeat.mockImplementation(() =>
      Promise.resolve({
        latencyMs: 142,
        warmLatencyMs: 85,
        status: 'operational',
        httpCode: 200,
        statusVerified: true
      })
    );

    mount(<LiveGatewayProof />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // The label says the number is the *first* request, so a reader does not compare a cold
    // handshake with the warm request their own application makes.
    expect(text()).toContain('first request');

    const repeat = container?.querySelector('.mp-proof__repeat') as HTMLButtonElement | null;
    expect(repeat).not.toBeNull();
    expect(repeat?.getAttribute('aria-label')).toContain('repeat request');

    await act(async () => {
      repeat?.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(measureRepeat).toHaveBeenCalled();
    expect(text()).toContain('85ms repeat');
  });

  it('probes public gateways one at a time and leaves local until asked', async () => {
    let releaseOpenAI: (() => void) | null = null;

    measure.mockImplementation((providerId) => {
      if (providerId === 'openai') {
        return new Promise<ProviderProbe>((resolve) => {
          releaseOpenAI = () => resolve(probe(142));
        });
      }

      if (providerId === 'ollama') {
        return Promise.resolve(probe(null, 'No local service answered.'));
      }

      return Promise.resolve(probe(96));
    });

    mount(<LiveGatewayProof />);

    expect(text()).toContain('0/7 answered');
    expect(text()).toContain('probing OpenAI');
    expect(measure).toHaveBeenCalledTimes(1);
    expect(measure).toHaveBeenCalledWith('openai');

    await act(async () => {
      releaseOpenAI?.();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(measure.mock.calls.map(([providerId]) => providerId)).toEqual([
      'openai',
      'anthropic',
      'google',
      'groq',
      'deepseek',
      'openrouter'
    ]);
    expect(text()).toContain('6/7 answered');
    expect(text()).toContain('local not probed');
    expect(text()).toContain('Checked');
    expect(text()).toContain('UTC');
    expect(container?.querySelector('time')).not.toBeNull();
    expect(container?.querySelector('.mp-proof__none')?.textContent).toBe('—');

    const localRowBefore = Array.from(
      container?.querySelectorAll('.mp-proof__row') ?? []
    ).find((row) => row.textContent?.includes('Local'));
    expect(localRowBefore?.getAttribute('title')).toContain('not probed from this page');

    click('.mp-proof__local');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(measure).toHaveBeenLastCalledWith('ollama');
    expect(text()).toContain('6/7 answered');
    expect(text()).toContain('1 no answer');

    const localRowAfter = Array.from(
      container?.querySelectorAll('.mp-proof__row') ?? []
    ).find((row) => row.textContent?.includes('Local'));
    expect(localRowAfter?.getAttribute('title')).toContain('No local service answered.');
    expect(container?.querySelector('.mp-proof__probing')).toBeNull();
  });
});
