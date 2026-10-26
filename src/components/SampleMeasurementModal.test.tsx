import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { SampleMeasurementModal } from './SampleMeasurementModal';
import { MODELS_DATA } from '../data/modelsData';

const noop = () => {};

const render = (isOpen: boolean): string =>
  renderToString(
    <SampleMeasurementModal
      isOpen={isOpen}
      models={MODELS_DATA}
      onClose={noop}
      onOpenApiKeys={noop}
    />
  ).replaceAll('<!-- -->', '');

describe('SampleMeasurementModal', () => {
  it('labels every surface as a sample before it shows a number', () => {
    const html = render(true);
    expect(html).toContain('Sample · not live');
    expect(html).toContain('Sample data');
    expect(html).toContain('Every figure in this dialog is sample data');
  });

  it('shows the shape of a completed measurement without claiming it is live', () => {
    const html = render(true);
    for (const value of ['380 ms', 't/s', '2.66 s', 'Gateway RTT', 'Fallback chain', 'Call record']) {
      expect(html, value).toContain(value);
    }
    expect(html).toContain('never enters your history');
    expect(html).not.toContain('ACTIVE PROVIDER INCIDENT');
  });

  it('renders nothing while closed, so the preview is never behind the live dashboard', () => {
    expect(render(false)).toBe('');
  });
});
