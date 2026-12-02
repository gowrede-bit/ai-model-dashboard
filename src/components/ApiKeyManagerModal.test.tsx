import { afterEach, describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { ApiKeyManagerModal } from './ApiKeyManagerModal';
import { KEY_STORAGE_MODE_KEY } from '../services/apiProber';
import type { KeyStorageMode } from '../services/apiProber';

/**
 * What the key panel claims about where the keys are.
 *
 * This panel used to say "Zero-server storage — there is no AI Model Pulse backend", and that was true
 * until the machine vault existed. It is the one place a reader goes to find out what actually
 * happens to a secret, so a claim here that is checkably wrong is worse than no claim — and this
 * copy is now the only thing telling a user that their key ends up as a plaintext file on disk.
 *
 * Rendered with `renderToString`, matching the rest of the component suite. `useEffect` does not
 * run during a server render, so what is under test is the copy for a given service state and
 * stored mode — which is exactly the part that can silently drift.
 */

afterEach(() => vi.unstubAllGlobals());

function memoryStorage(seed: Record<string, string> = {}) {
  const data: Record<string, string> = { ...seed };
  return {
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
    removeItem: (k: string) => {
      delete data[k];
    },
    clear: () => {
      for (const k of Object.keys(data)) delete data[k];
    },
    _data: data
  };
}

/** The `<button>` for a label, so `disabled` is asserted on the right control. */
function buttonFor(html: string, label: string): string {
  const match = html.match(new RegExp(`<button[^>]*>${label}</button>`));
  if (!match) throw new Error(`No button labelled "${label}" in:\n${html}`);
  return match[0];
}

function render(serviceAvailable: boolean, storedMode?: KeyStorageMode) {
  vi.stubGlobal(
    'localStorage',
    memoryStorage(storedMode ? { [KEY_STORAGE_MODE_KEY]: storedMode } : {})
  );
  vi.stubGlobal('sessionStorage', memoryStorage());

  return renderToString(
    <ApiKeyManagerModal
      isOpen
      onClose={() => {}}
      serviceAvailable={serviceAvailable}
      onSaved={() => {}}
    />
  );
}

describe('the key panel trust banner', () => {
  it('no longer claims there is no backend', () => {
    // The retracted claim, kept retracted. It is the specific sentence that became false.
    expect(render(true, 'machine')).not.toContain('Zero-server storage');
    expect(render(false)).not.toContain('Zero-server storage');
  });

  it('names the file and the sharing it buys, when the service is running', () => {
    const html = render(true, 'machine');

    expect(html).toContain('Stored on this machine');
    // The concrete, checkable detail: a reader can go and look at this file.
    expect(html).toContain('.modelpulse-keys.json');
    expect(html).toContain('every browser on it already has them');
  });

  it('says keys stay in this browser when the service is not running', () => {
    const html = render(false);

    expect(html).toContain('Stored in this browser only');
    expect(html).toContain('npm run dev');
  });

  it('does not claim machine storage when the service is running but the mode is local', () => {
    // The service existing is not the same as the keys being in its vault. This banner used to
    // read "Stored on this machine" whenever the service answered, even with "This browser"
    // selected — the exact confusion that makes a key saved here look shared when it is not.
    const html = render(true, 'local');

    expect(html).toContain('Stored in this browser only');
    expect(html).toContain('Another browser on this machine will not see them');
    expect(html).not.toContain('Stored on this machine');
  });

  it('does not claim machine storage for a session-only key either', () => {
    const html = render(true, 'session');

    expect(html).toContain('Stored for this tab only');
    expect(html).toContain('Nothing is written to disk');
    expect(html).not.toContain('Stored on this machine');
  });

  it('states that nothing is encrypted, either way', () => {
    // The honest cost. Without it, "stored on this machine" reads as "stored safely".
    expect(render(true, 'machine')).toContain('Nothing here encrypts the key');
    expect(render(false)).toContain('Nothing here encrypts the key');
  });
});

describe('the storage mode control', () => {
  it('shows machine-wide storage as selected when that is the stored choice', () => {
    const html = render(true, 'machine');

    const button = buttonFor(html, 'This machine');
    expect(button).toContain('aria-pressed="true"');
    expect(button).not.toContain('disabled');
    expect(html).toContain('every browser here shares them');
  });

  it('shows machine-wide storage as unavailable when the service is not running', () => {
    const html = render(false, 'machine');

    // Offered-but-broken would be worse than disabled: the store it writes to does not exist.
    expect(buttonFor(html, 'This machine')).toContain('disabled');
    expect(html).toContain('Needs the local measurement service');
  });

  it('says so when a stored machine preference cannot be honoured', () => {
    // Silently saving to the browser instead would look like the app losing the setting.
    expect(render(false, 'machine')).toContain('Machine-wide storage was selected');
  });

  it('keeps the browser-only and session options in both cases', () => {
    for (const available of [true, false]) {
      const html = render(available, available ? 'machine' : 'local');
      expect(buttonFor(html, 'This browser')).toBeTruthy();
      expect(buttonFor(html, 'Session only')).toBeTruthy();
    }
  });

  it('describes session-only storage as writing nothing to disk', () => {
    // The one mode whose promise the vault could have broken in the other direction.
    expect(render(true, 'session')).toContain('Nothing is written to disk');
  });
});
