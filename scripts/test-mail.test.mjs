import { describe, expect, it } from 'vitest';
import { resolveRecipient } from './test-mail.mjs';

describe('the mail check recipient', () => {
  it('prefers --to over every configured address', () => {
    expect(
      resolveRecipient({ args: ['--to', 'owner@example.com'], env: { SMTP_FROM: 'site@example.com' } })
    ).toEqual({ to: 'owner@example.com', source: '--to' });
  });

  it('falls back to SMTP_TEST_TO, then to the address the site sends from', () => {
    expect(
      resolveRecipient({ env: { SMTP_TEST_TO: 'qa@example.com', SMTP_FROM: 'site@example.com' } })
    ).toEqual({ to: 'qa@example.com', source: 'SMTP_TEST_TO' });
    expect(resolveRecipient({ env: { SMTP_FROM: 'site@example.com' } })).toEqual({
      to: 'site@example.com',
      source: 'SMTP_FROM'
    });
    expect(resolveRecipient({ env: { SMTP_USER: 'smtp@example.com' } })).toEqual({
      to: 'smtp@example.com',
      source: 'SMTP_USER'
    });
  });

  it('reports no recipient when nothing is configured', () => {
    expect(resolveRecipient({ env: {} })).toEqual({ to: null, source: 'none' });
  });

  it('ignores --to when no address follows it', () => {
    expect(resolveRecipient({ args: ['--to'], env: { SMTP_FROM: 'site@example.com' } }).to).toBe(
      'site@example.com'
    );
    expect(resolveRecipient({ args: ['--to', '--private'], env: {} }).to).toBeNull();
  });
});
