import type { BankCampaignRaw, BrandSlug } from '../../../shared/types.js';

export interface BankAdapter {
  slug: BrandSlug;
  listUrl: string;
  fetchCampaigns(): Promise<BankCampaignRaw[]>;
}
