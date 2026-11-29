import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { envFileDiffers, loadDotEnv } from './env.mjs';

/**
 * The `.env` reader, pinned on the line that mattered.
 *
 * `GOOGLE_API_KEY=` followed by a comment is a *placeholder*, and every file in this repo ships
 * that shape. Reading the comment as the value made an empty setting look like a credential: the
 * assistant's search chain reported Google as its instrument, sent a request with a key that could
 * never work, and quietly degraded to DuckDuckGo while `/assistant-api/health` said Google was
 * live. The names here are prefixed so a fixture can never collide with a real provider key.
 */
const NAMES = [
  'MP_ENV_PLACEHOLDER',
  'MP_ENV_QUOTED_HASH',
  'MP_ENV_QUOTED_TAIL',
  'MP_ENV_EQUALS',
  'MP_ENV_PLAIN',
  'MP_ENV_SHELL_WINS',
  'MP_ENV_COMMENTED_LINE',
  'MP_ENV_BOM'
];

const dirs = [];

function envFile(contents) {
  const dir = mkdtempSync(join(tmpdir(), 'mp-env-'));
  dirs.push(dir);
  writeFileSync(join(dir, '.env'), contents);
  return dir;
}

afterEach(() => {
  for (const name of NAMES) delete process.env[name];
  while (dirs.length) rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('loadDotEnv', () => {
  it('reads a placeholder with a trailing comment as empty, not as a key', () => {
    loadDotEnv(envFile('MP_ENV_PLACEHOLDER=            # Google AI Studio; GEMINI_API_KEY also works\n'));

    // The empty string specifically: `envKeyFor` treats it as no key at all, which is the truth.
    expect(process.env.MP_ENV_PLACEHOLDER).toBe('');
  });

  it('keeps a # that is part of a quoted value', () => {
    loadDotEnv(envFile('MP_ENV_QUOTED_HASH="#not-a-comment"\n'));
    expect(process.env.MP_ENV_QUOTED_HASH).toBe('#not-a-comment');
  });

  it('takes the quoted part of a quoted value with a comment after it', () => {
    loadDotEnv(envFile('MP_ENV_QUOTED_TAIL="abc" # the tail is a comment\n'));
    expect(process.env.MP_ENV_QUOTED_TAIL).toBe('abc');
  });

  it('keeps everything after the first =, because keys contain them', () => {
    loadDotEnv(envFile('MP_ENV_EQUALS=abc=def=\n'));
    expect(process.env.MP_ENV_EQUALS).toBe('abc=def=');
  });

  it('skips blank lines and whole-line comments', () => {
    loadDotEnv(envFile('\n# MP_ENV_COMMENTED_LINE=abc\nMP_ENV_PLAIN=value\n'));
    expect(process.env.MP_ENV_COMMENTED_LINE).toBeUndefined();
    expect(process.env.MP_ENV_PLAIN).toBe('value');
  });

  it('never overwrites a value the shell already exported', () => {
    process.env.MP_ENV_SHELL_WINS = 'from-the-shell';
    loadDotEnv(envFile('MP_ENV_SHELL_WINS=from-the-file\n'));
    expect(process.env.MP_ENV_SHELL_WINS).toBe('from-the-shell');
  });
});

describe('envFileDiffers', () => {
  it('says nothing changed when the file matches the process', () => {
    process.env.MP_ENV_PLAIN = 'value';
    expect(envFileDiffers(envFile('MP_ENV_PLAIN=value\n'), ['MP_ENV_PLAIN'])).toBe(false);
  });

  it('notices a value that was edited but never loaded', () => {
    // The exact trap: a server keeps what it read at boot, so a freshly pasted credential is
    // invisible until a restart. Reporting "wrong key" here sends someone to the provider's
    // dashboard when the answer is "restart the process".
    process.env.MP_ENV_PLAIN = 'the-old-one';
    expect(envFileDiffers(envFile('MP_ENV_PLAIN=the-new-one\n'), ['MP_ENV_PLAIN'])).toBe(true);
  });

  it('treats a key the file does not mention as unchanged', () => {
    // Set by the shell or the service manager, not by this file. Calling that stale would be noise.
    process.env.MP_ENV_PLAIN = 'from-the-shell';
    expect(envFileDiffers(envFile('MP_ENV_EQUALS=abc\n'), ['MP_ENV_PLAIN'])).toBe(false);
  });

  it('finds a difference in the second of two keys', () => {
    process.env.MP_ENV_PLAIN = 'same';
    process.env.MP_ENV_EQUALS = 'old';
    expect(
      envFileDiffers(envFile('MP_ENV_PLAIN=same\nMP_ENV_EQUALS=new\n'), ['MP_ENV_PLAIN', 'MP_ENV_EQUALS'])
    ).toBe(true);
  });

  it('answers false when there is no .env at all', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mp-env-empty-'));
    dirs.push(dir);
    expect(envFileDiffers(dir, ['MP_ENV_PLAIN'])).toBe(false);
  });
});

describe('a byte-order mark', () => {
  it('does not hide the key it marks', () => {
    // Windows PowerShell writes a BOM by default, and a `.env` edited on the box is exactly that
    // file. The key it marks would be invisible: `\uFEFFKEY=value` is not `KEY=value`, so the
    // credential would simply never be found - with nothing to say why.
    const dir = envFile('\uFEFFMP_ENV_BOM=the-value\n');
    loadDotEnv(dir);
    expect(process.env.MP_ENV_BOM).toBe('the-value');
  });
});
