/**
 * Keeping the expensive data — real inference measurements — on the account, not just in one
 * browser.
 *
 * Every sample in this app cost a real API call. Losing them to a cleared cache, a new laptop or a
 * different browser is the one data loss a reader would actually notice, which is why this exists
 * at all.
 *
 * ## Merge, never replace
 *
 * A signed-in reader may have measurements from this browser *and* from the account. Either side
 * can be newer, and neither is authoritative — so the two are unioned by a key derived from the
 * reading itself. That also makes the sync idempotent: pushing a merge back and forth converges
 * instead of duplicating, and a browser that was offline for a week does not overwrite the account
 * with its stale copy. The push path fills the word "merge" too: every push reads the account's
 * copy before it writes, so a page that has sat open since before another machine measured cannot
 * delete that machine's readings by saving too soon.
 *
 * ## What is deliberately not synced
 *
 * Provider API keys. They stay in the browser's vault (`keyVault`) or the machine vault, both of
 * which are local by design. Copying them here would mean one database file holds every user's
 * spending credential, which is a far worse failure than re-entering a key.
 */
import type { InferenceSample } from '../types/model';
import { MAX_STORED_SAMPLES_PER_MODEL, loadStoredSamples, saveStoredSamples } from './measurementStore';
import { fetchState, putState } from './authClient';

export type SampleMap = Record<string, InferenceSample[]>;

/** Two readings are the same reading if they describe the same call at the same moment. */
function sampleKey(sample: InferenceSample): string {
  return `${sample.at}|${sample.ttftMs}|${sample.totalMs}|${sample.outputTokens}`;
}

function isSample(value: unknown): value is InferenceSample {
  if (!value || typeof value !== 'object') return false;
  const raw = value as Record<string, unknown>;
  return (
    typeof raw.modelId === 'string' &&
    typeof raw.at === 'string' &&
    typeof raw.ttftMs === 'number' &&
    Number.isFinite(raw.ttftMs) &&
    typeof raw.totalMs === 'number' &&
    Number.isFinite(raw.totalMs)
  );
}

/** Anything off the wire is untrusted, including a database edited by hand. */
export function parseSampleMap(value: unknown): SampleMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  const result: SampleMap = {};
  for (const [modelId, list] of Object.entries(value as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const samples = list.filter(isSample).slice(-MAX_STORED_SAMPLES_PER_MODEL);
    if (samples.length > 0) result[modelId] = samples;
  }
  return result;
}

export interface MergeResult {
  merged: SampleMap;
  /** How many readings the account had that this browser did not — what the UI reports. */
  addedFromRemote: number;
  /** How many readings this browser had that the account did not — worth pushing back. */
  addedFromLocal: number;
}

export function mergeSamples(local: SampleMap, remote: SampleMap): MergeResult {
  const merged: SampleMap = {};
  let addedFromRemote = 0;
  let addedFromLocal = 0;

  const modelIds = new Set([...Object.keys(local), ...Object.keys(remote)]);

  for (const modelId of modelIds) {
    const localList = local[modelId] ?? [];
    const remoteList = remote[modelId] ?? [];

    const seen = new Set(localList.map(sampleKey));
    const union = [...localList];
    for (const sample of remoteList) {
      if (seen.has(sampleKey(sample))) continue;
      seen.add(sampleKey(sample));
      union.push(sample);
      addedFromRemote += 1;
    }

    // The other direction, so the caller knows whether the account is missing anything this
    // browser has and the union needs pushing back.
    const remoteKeys = new Set(remoteList.map(sampleKey));
    for (const sample of localList) {
      if (remoteKeys.has(sampleKey(sample))) continue;
      addedFromLocal += 1;
    }

    if (union.length === 0) continue;
    union.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    merged[modelId] = union.slice(-MAX_STORED_SAMPLES_PER_MODEL);
  }

  return { merged, addedFromRemote, addedFromLocal };
}

/** The account's copy, or null when signed out / nothing stored yet. */
export async function pullMeasurements(): Promise<SampleMap | null> {
  const state = await fetchState();
  const entry = state.measurements;
  if (!entry) return null;
  const value = entry.value as { samples?: unknown } | null;
  return parseSampleMap(value?.samples);
}

export interface PushOutcome {
  /** The union that was written — what the account holds after the push. */
  merged: SampleMap;
  /** Readings the account held that this browser did not — what the read-back learned. */
  addedFromRemote: number;
}

/**
 * Save this browser's readings to the account — as a **union**, never a replacement.
 *
 * The service replaces the whole document on a write, so this reads the account's copy first and
 * writes back both sides. Without that read, a browser that had been open since before another
 * machine measured would push its stale copy over the account's newer readings and delete them
 * from the account until that machine happened to sync again — quietly, because nothing local is
 * ever at risk.
 *
 * A failed read therefore means **no write at all**: a browser that could not ask what the
 * account holds must not answer for it. The caller treats the rejection as a failed sync and
 * retries after the next measurement; the readings stay in this browser meanwhile.
 *
 * The read-modify-write is not atomic — two machines pushing in the same instant can still
 * overwrite each other — but the loser heals on its next push, because every push now unions
 * with whatever the account holds.
 */
export async function pushMeasurements(samples: SampleMap): Promise<PushOutcome> {
  const remote = await pullMeasurements();
  if (!remote) {
    await putState('measurements', { samples, savedAt: new Date().toISOString() });
    return { merged: samples, addedFromRemote: 0 };
  }

  const { merged, addedFromRemote } = mergeSamples(samples, remote);
  await putState('measurements', { samples: merged, savedAt: new Date().toISOString() });
  return { merged, addedFromRemote };
}

export interface RestoreOutcome {
  restored: SampleMap;
  addedFromRemote: number;
}

/**
 * Sign-in restore: union what this browser has with what the account has, keep the result locally,
 * and push the union back so the account learns about this browser's readings too.
 *
 * Returns `null` when the account has nothing to contribute — in which case the caller should not
 * touch the model state at all.
 */
export async function restoreMeasurementsFromAccount(): Promise<RestoreOutcome | null> {
  const remote = await pullMeasurements();
  if (!remote) return null;

  const local = loadStoredSamples();
  const { merged, addedFromRemote, addedFromLocal } = mergeSamples(local, remote);

  if (addedFromRemote === 0 && addedFromLocal === 0) return null;

  saveStoredSamples(merged);
  if (addedFromLocal > 0) {
    await pushMeasurements(merged).catch(() => {});
  }

  return { restored: merged, addedFromRemote };
}
