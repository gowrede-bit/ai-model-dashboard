import { describe, expect, it } from 'vitest';

import { BACKUP_CHECK_MS, BACKUP_INTERVAL_MS, backupDue } from './index.mjs';

/**
 * When a backup is due.
 *
 * The rule is the site's promise, not the process's memory: a backup is due once the newest one
 * is older than six hours. It used to be anchored to the moment the server started, so a
 * restart could push the next backup out — and on the box on 2026-12-08, a day of deploys left
 * the site with no local backup for **22 hours**, which the heartbeat reported, correctly, four
 * times in a row.
 *
 * So the schedule is checked often and the *age* decides. These tests pin both halves: the rule
 * and the gap between them.
 */
describe('the backup schedule', () => {
  const now = Date.parse('2026-12-09T05:00:00.000Z');

  it('is due when there is no backup at all', () => {
    expect(backupDue(Number.NaN, now)).toBe(true);
  });

  it('is not due while the newest backup is younger than the interval', () => {
    expect(backupDue(now - (BACKUP_INTERVAL_MS - 60_000), now)).toBe(false);
  });

  it('is due once the newest backup reaches the interval', () => {
    expect(backupDue(now - BACKUP_INTERVAL_MS, now)).toBe(true);
    expect(backupDue(now - (BACKUP_INTERVAL_MS + 60_000), now)).toBe(true);
  });

  it('is checked far more often than the interval, so a restart cannot stretch the gap', () => {
    // The gap between two backups is the interval plus at most one check. When the check ran on
    // the interval itself, a restart reset it and the gap could reach twice the interval.
    expect(BACKUP_CHECK_MS).toBeLessThanOrEqual(15 * 60 * 1000);
    expect(BACKUP_CHECK_MS * 4).toBeLessThan(BACKUP_INTERVAL_MS);
  });

  it('keeps a backup older than the heartbeat allows out of reach', () => {
    // The heartbeat calls a backup older than twelve hours a problem, so the site's own worst
    // case must stay under it.
    const worstCase = BACKUP_INTERVAL_MS + BACKUP_CHECK_MS;
    expect(worstCase).toBeLessThan(12 * 60 * 60 * 1000);
  });
});
