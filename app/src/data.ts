import type { Campaign, Snapshot } from '../../shared/types';

/** Static snapshot produced by the agent (`npm run build:stories -w agent` then `npm run sync:snapshot`). */
import raw from '../assets/snapshot.json';

export const snapshot = raw as unknown as Snapshot;

export const campaignById = (id: string): Campaign | undefined =>
  snapshot.campaigns.find((c) => c.id === id);
