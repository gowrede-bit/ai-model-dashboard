/**
 * Pure checks for a sending domain's DNS.
 *
 * A login code that lands in spam is a launch-day outage that looks like a product bug. The
 * records that prevent it — MX, SPF, DMARC, DKIM — are invisible from the app, so they get a
 * check of their own. These functions take already-resolved DNS answers and return named
 * assertions; `check-email-dns.mjs` does the DNS-over-HTTPS fetches.
 */

function check(id, ok, detail) {
  return { id, ok, detail };
}

/**
 * TXT records arrive quoted and may be split into adjacent strings. Flatten both forms into the
 * value a mail server would read.
 */
export function txtValues(answers = []) {
  return answers
    .filter((answer) => typeof answer?.data === 'string')
    .map((answer) =>
      answer.data
        .match(/"([^"]*)"/g)
          ?.map((part) => part.slice(1, -1))
          .join('') ?? answer.data
    );
}

/** MX answers are `"<preference> <host>."`; a domain with none cannot receive mail. */
export function checkMx(answers = []) {
  const records = answers.filter((answer) => typeof answer?.data === 'string' && /\s\S+\.?$/.test(answer.data));
  return [
    check('mx', records.length > 0, records.length > 0 ? records.map((r) => r.data).join(', ') : 'no MX records')
  ];
}

/**
 * SPF: exactly one `v=spf1` TXT. Two records is a permanent error (RFC 7208 §3.2), not a warning.
 */
export function checkSpf(records = []) {
  const spf = records.filter((value) => /^v=spf1\b/i.test(value.trim()));
  const out = [
    check('spf-count', spf.length === 1, spf.length === 1 ? 'one record' : `${spf.length} v=spf1 records`)
  ];
  if (spf.length === 1) {
    const record = spf[0];
    out.push(check('spf-all', /[~-]all\b/i.test(record), /-all\b/i.test(record) ? 'hard fail (-all)' : /~all\b/i.test(record) ? 'soft fail (~all)' : 'no all mechanism'));
    out.push(check('spf-length', record.length <= 255, `${record.length} chars`));
  }
  return out;
}

/**
 * DMARC: one `v=DMARC1` TXT at `_dmarc.<domain>`, with an enforcing policy. `p=none` is a
 * monitor-only policy and does not protect the domain's From: address.
 */
export function checkDmarc(records = []) {
  const dmarc = records.filter((value) => /^v=DMARC1\b/i.test(value.trim()));
  const out = [
    check('dmarc-count', dmarc.length === 1, dmarc.length === 1 ? 'one record' : `${dmarc.length} v=DMARC1 records`)
  ];
  if (dmarc.length === 1) {
    const record = dmarc[0];
    const policy = (record.match(/\bp=([a-z]+)/i) ?? [])[1]?.toLowerCase() ?? null;
    out.push(
      check(
        'dmarc-policy',
        policy === 'quarantine' || policy === 'reject',
        policy ? `p=${policy}` : 'no p= policy'
      )
    );
    const hasReporting = /\brua=/i.test(record);
    out.push({
      ...check(
        'dmarc-rua',
        hasReporting,
        hasReporting ? 'reporting address set' : 'no rua= reporting address (recommended)'
      ),
      // Enforcing without reporting is valid, just blind. Report it; do not fail the launch on it.
      advisory: !hasReporting
    });
  }
  return out;
}

/**
 * DKIM: a TXT at `<selector>._domainkey.<domain>` containing `v=DKIM1` and a `p=` key.
 * The selector is provider-specific, so the caller tries a list and reports which exist.
 */
export function checkDkim(records = [], selector = 'unknown') {
  const dkim = records.filter(
    (value) => /v=DKIM1\b/i.test(value) && /\bp=[A-Za-z0-9+/=]+/.test(value)
  );
  return [
    check(
      `dkim-${selector}`,
      dkim.length > 0,
      dkim.length > 0 ? `selector ${selector} has a key` : `selector ${selector} has no v=DKIM1 p= record`
    )
  ];
}

/** Selectors worth trying when the provider's is unknown. */
export const COMMON_DKIM_SELECTORS = [
  'google',
  'default',
  'mail',
  'email',
  'k1',
  's1',
  's2',
  'selector1',
  'selector2',
  'dkim'
];

export function allPassed(checks) {
  return checks.every((entry) => entry.ok || entry.advisory);
}