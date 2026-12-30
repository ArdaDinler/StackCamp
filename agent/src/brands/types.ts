import type { BankCampaignRaw, BrandSlug } from '../../../shared/types.js';

export interface MerchantRaw {
  title: string;
  url: string;
  imageUrl?: string;
}

export interface BrandConfig {
  brandSlug: BrandSlug;
  brandName: string;
  /** Normalized (lowercase, no diacritics) strings identifying this brand in bank campaign titles. */
  aliases: string[];
  /** Category slugs from config/categories.ts whose category-wide bank campaigns apply to this brand. */
  categories: string[];
  /** Rare per-brand overrides (normalized terms). Global rules live in config/restrictions.ts. */
  excludeTerms?: string[];
  /** Scrapes the merchant's own campaigns page. */
  fetchMerchantCampaigns(): Promise<MerchantRaw[]>;
}

export type { BankCampaignRaw };
