import { useEffect, useState } from 'react';

import { COVERAGE_URL, type LedgerCoverage } from '../services/ledgerPrice';

/**
 * How deep the price ledger goes across the whole catalogue.
 *
 * Fetched rather than bundled: the figure changes whenever the ledger does, and a number
 * committed to the repo is a number that can be wrong the moment the next day's readings
 * land. `null` means "not known yet or unavailable", which the caller renders as nothing
 * rather than as a zero — an absent count is not a count of zero.
 */
export function useLedgerCoverage(): LedgerCoverage | null {
  const [coverage, setCoverage] = useState<LedgerCoverage | null>(null);

  useEffect(() => {
    let live = true;
    fetch(COVERAGE_URL)
      .then((r) => r.json())
      .then((body) => {
        if (live && body && body.ok === true) setCoverage(body as LedgerCoverage);
      })
      .catch(() => {
        if (live) setCoverage(null);
      });
    return () => {
      live = false;
    };
  }, []);

  return coverage;
}
