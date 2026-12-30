import type { Campaign, Snapshot } from '../../shared/types';

/** Bundled snapshot: first paint + offline fallback (`npm run build:stories -w agent`, then copy to assets). */
import raw from '../assets/snapshot.json';

/** Public data repo written by the daily GitHub Action. */
export const SNAPSHOT_URL = 'https://raw.githubusercontent.com/ArdaDinler/StackCamp-data/main/snapshot.json';

export const snapshot = raw as unknown as Snapshot;

let current: Snapshot = snapshot;

export const campaignById = (id: string): Campaign | undefined =>
  current.campaigns.find((c) => c.id === id);

/** Fetch the latest snapshot; returns the bundled one on any failure. Never throws. */
export async function loadSnapshot(timeoutMs = 8000): Promise<Snapshot> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(SNAPSHOT_URL, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return current;
    const remote = (await res.json()) as Snapshot;
    if (!Array.isArray(remote.stories) || !Array.isArray(remote.campaigns) || remote.stories.length === 0) return current;
    // Only accept data that is at least as fresh as what we already have.
    if (remote.generatedAt < current.generatedAt) return current;
    current = remote;
    return remote;
  } catch {
    return current;
  } finally {
    clearTimeout(t);
  }
}
