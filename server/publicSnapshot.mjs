/**
 * The previous build's figures, kept for the keyless public surfaces.
 *
 * ## WHY THE KEYLESS SURFACE IS A BUILD BEHIND
 *
 * Two things are sold here: the **catalogue** (what a model is, what it costs, whether it is
 * retired) and the **fresh feed** (what is alive right now, what moved today, what the ledger
 * says). The catalogue is public fact and is published the moment it is read. The fresh feed is
 * the expensive half: it costs a probe, a six-hourly sweep and a ledger to produce, and it is
 * what `data_api` and `data_export` are sold as.
 *
 * So the keyless routes serve the **previous build** and the keyed routes serve the live one.
 * That keeps the distribution surface open — a developer can paste a URL into a CI job, an
 * agent can read it, a badge can be embedded — without handing over the payload the
 * subscription is for. The freshness is what the paid tier buys, so the freshness stays behind
 * the key.
 *
 * ## HOW THE DELAY IS KEPT HONEST
 *
 * Nothing is computed, rounded or edited. The copy is the build's own output, kept on disk: when
 * a new build is noticed, the file that was on disk before it becomes the public copy, and the
 * new file is stored for the next build. So the public copy is always exactly one build behind,
 * and `asOf` says which build it came from. A missing file is a missing file, not an empty
 * dataset.
 *
 * The status history needs no copy: it is a series of dated readings in the database, so the
 * delayed state is simply the most recent reading from **before today**.
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/** The UTC day, which is the key the status readings are recorded under. */
export function todayKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

/**
 * A reader for one generated file that serves the previous build.
 *
 * @param {object} options
 * @param {string} options.rootDir  the repository root
 * @param {string} options.sourcePath  the generated file to publish, one build behind
 * @param {string} options.cacheName  the name of the kept copy
 */
export function createPublicSnapshot({ rootDir, sourcePath, cacheName }) {
  const cachePath = join(rootDir, 'server', 'data', 'public', `${cacheName}.json`);
  let cached = null;

  async function store(entry) {
    await mkdir(join(rootDir, 'server', 'data', 'public'), { recursive: true });
    await writeFile(cachePath, JSON.stringify(entry), 'utf8');
  }

  async function readStored() {
    try {
      const parsed = JSON.parse(await readFile(cachePath, 'utf8'));
      if (!parsed || typeof parsed !== 'object' || parsed.data === undefined) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  /**
   * @returns {Promise<{data: unknown, capturedAt: string, delayed: boolean} | null>}
   */
  async function load() {
    let sourceStat;
    try {
      sourceStat = await stat(sourcePath);
    } catch {
      return null;
    }
    if (cached && cached.mtimeMs === sourceStat.mtimeMs) return cached.payload;

    let payload = null;
    try {
      const data = JSON.parse(await readFile(sourcePath, 'utf8'));
      const stored = await readStored();
      if (!stored) {
        // The first build this server has seen. There is no earlier one to publish, so this one
        // is published and kept for the next.
        const capturedAt = sourceStat.mtime.toISOString();
        await store({ capturedAt, data });
        payload = { data, capturedAt, delayed: false };
      } else if (sourceStat.mtimeMs > Date.parse(stored.capturedAt)) {
        // A new build landed. The kept copy is the previous build, and it is what the public
        // route serves; the new build is kept for the next request.
        const served = stored;
        await store({ capturedAt: sourceStat.mtime.toISOString(), data });
        payload = { data: served.data, capturedAt: served.capturedAt, delayed: true };
      } else {
        payload = { data: stored.data, capturedAt: stored.capturedAt, delayed: true };
      }
    } catch {
      payload = null;
    }
    cached = { mtimeMs: sourceStat.mtimeMs, payload };
    return payload;
  }

  return { load };
}

/**
 * The last recorded state of each provider **before today**.
 *
 * The status page is allowed to show today's reading; the keyless machine surface is not,
 * because "which provider is down right now" is the live half of the product.
 *
 * The history is read first, because it holds the dated series. The latest reading is consulted
 * only when it is itself from before today — a deployment whose history has not been written yet
 * still publishes the last state it actually knows, rather than nothing.
 */
export function delayedStatusByProvider(snapshots, { today = todayKey() } = {}) {
  const map = new Map();
  if (!snapshots) return map;

  try {
    const history = snapshots.history?.({ days: 3 }) ?? new Map();
    for (const [providerId, rows] of history) {
      for (let i = (rows?.length ?? 0) - 1; i >= 0; i -= 1) {
        const row = rows[i];
        if (row && String(row.day) < today) {
          map.set(providerId, row);
          break;
        }
      }
    }
  } catch {
    /* no history on this deployment */
  }

  try {
    const latest = snapshots.latest?.() ?? new Map();
    for (const [providerId, row] of latest) {
      if (map.has(providerId)) continue;
      if (row && String(row.day) < today) map.set(providerId, row);
    }
  } catch {
    /* no latest reading on this deployment */
  }

  return map;
}

/**
 * The newest day present in a set of readings, used as the `asOf` stamp.
 */
export function newestDay(rows) {
  let newest = null;
  for (const row of rows ?? []) {
    const day = String(row?.day ?? '');
    if (day === '') continue;
    if (newest === null || day > newest) newest = day;
  }
  return newest;
}

/**
 * A view of the snapshot store as it stood **before today**.
 *
 * Every keyless surface reads through this one view, so "one build behind" is a property of the
 * surface rather than a thing each route remembers to do. Today's rows are dropped from the
 * history and `latest()` returns the last reading from before today, which is what the delayed
 * state is.
 */
export function delayedSnapshots(snapshots, { today = todayKey() } = {}) {
  if (!snapshots) return snapshots;
  const delayed = delayedStatusByProvider(snapshots, { today });
  return {
    history(options) {
      const history = snapshots.history(options);
      const filtered = new Map();
      for (const [providerId, rows] of history) {
        filtered.set(
          providerId,
          (rows ?? []).filter((row) => String(row?.day) < today)
        );
      }
      return filtered;
    },
    latest() {
      return delayed;
    },
    recordingSince() {
      return snapshots.recordingSince();
    }
  };
}
