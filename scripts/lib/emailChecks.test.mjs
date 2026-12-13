// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  allPassed,
  checkDkim,
  checkDmarc,
  checkMx,
  checkSpf,
  txtValues
} from './emailChecks.mjs';

function failed(checks) {
  return checks.filter((entry) => !entry.ok).map((entry) => entry.id);
}

describe('txtValues', () => {
  it('unquotes a TXT answer', () => {
    expect(txtValues([{ data: '"v=spf1 include:_spf.example.com -all"' }])).toEqual([
      'v=spf1 include:_spf.example.com -all'
    ]);
  });

  it('joins a record split across adjacent quoted strings', () => {
    expect(txtValues([{ data: '"v=DKIM1; " "p=MIIBIjANBg"' }])).toEqual(['v=DKIM1; p=MIIBIjANBg']);
  });
});

describe('checkMx', () => {
  it('passes when a mail host exists', () => {
    expect(allPassed(checkMx([{ data: '10 mx1.example.com.' }, { data: '20 mx2.example.com.' }]))).toBe(true);
  });

  it('fails when the domain cannot receive mail', () => {
    expect(failed(checkMx([]))).toContain('mx');
  });
});

describe('checkSpf', () => {
  it('passes exactly one hard-fail record', () => {
    expect(allPassed(checkSpf(['v=spf1 include:_spf.google.com -all']))).toBe(true);
  });

  it('fails zero records or two records', () => {
    expect(failed(checkSpf([]))).toContain('spf-count');
    expect(failed(checkSpf(['v=spf1 include:a -all', 'v=spf1 include:b -all']))).toContain('spf-count');
  });

  it('reports a soft-fail policy without failing it', () => {
    const checks = checkSpf(['v=spf1 include:_spf.google.com ~all']);
    expect(allPassed(checks)).toBe(true);
    expect(checks.find((entry) => entry.id === 'spf-all')?.detail).toContain('soft fail');
  });
});

describe('checkDmarc', () => {
  it('passes an enforcing policy with reporting', () => {
    expect(allPassed(checkDmarc(['v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com']))).toBe(true);
  });

  it('fails a monitor-only policy', () => {
    expect(failed(checkDmarc(['v=DMARC1; p=none; rua=mailto:dmarc@example.com']))).toContain('dmarc-policy');
  });

  it('reports a missing reporting address without failing enforcement', () => {
    const checks = checkDmarc(['v=DMARC1; p=reject']);
    expect(allPassed(checks)).toBe(true);
    expect(checks.find((entry) => entry.id === 'dmarc-rua')?.detail).toContain('no rua=');
  });
});

describe('checkDkim', () => {
  it('passes a selector with a public key', () => {
    expect(allPassed(checkDkim(['v=DKIM1; k=rsa; p=MIIBIjANBg'], 'google'))).toBe(true);
  });

  it('fails a selector with no key', () => {
    expect(failed(checkDkim([], 'google'))).toContain('dkim-google');
    expect(failed(checkDkim(['v=DKIM1; p='], 'google'))).toContain('dkim-google');
  });
});