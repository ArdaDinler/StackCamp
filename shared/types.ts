/** Single source of truth for StackCamp schemas. */

export type SourceType = 'bank' | 'merchant' | 'club';

export type RewardType = 'points' | 'cashback' | 'discount' | 'coupon';

/** Canonical lowercase-kebab brand id, e.g. "trendyol", "yapi-kredi", "kocailem". */
export type BrandSlug = string;

export interface Campaign {
  id: string;
  sourceType: SourceType;
  /** Issuer: bank, merchant or club slug (e.g. "garanti", "kocailem"). */
  sourceSlug: BrandSlug;
  /** Merchant brand the campaign applies to. Required before building stories. */
  brandSlug: BrandSlug;
  title: string;
  description?: string;
  rewardType: RewardType;
  /** Percent for discount/cashback, absolute TRY for points/coupon when known. */
  rewardValue?: number;
  rewardUnit?: 'percent' | 'try' | 'points';
  minSpendTry?: number;
  maxRewardTry?: number;
  couponCode?: string;
  url: string;
  /** ISO date strings. */
  validFrom?: string;
  validUntil?: string;
  /** Whether it can be combined with other campaigns (default assumed true). */
  stackable?: boolean;
  fetchedAt: string;
}

export interface StorySlide {
  campaignId: string;
  sourceType: SourceType;
  sourceSlug: BrandSlug;
  headline: string;
  subline?: string;
  couponCode?: string;
  url: string;
  /** Human-readable terms for the detail page. */
  detail?: CampaignDetail;
}

/** Curated, user-facing terms of a campaign (the headline number is often not earned in one purchase). */
export interface CampaignDetail {
  /** How to join, e.g. 'Ilk harcamadan once BonusFlaş'ta "Hemen Katıl". */
  participation: string;
  /** How the reward is earned, in plain words. */
  howToEarn: string;
  /** Why the headline reward is NOT given in a single purchase (if so). */
  headlineNote?: string;
  /** Single-purchase model: reward when one basket reaches `minBasketTry`. */
  singlePurchase?: { minBasketTry: number; rewardTry: number; bonusTry?: number; bonusCondition?: string };
  conditions: string[];
  excluded: string[];
  /** Campaign period, e.g. "1 - 31 Aralık 2026". */
  period: string;
  /** When the earned reward must be used / is taken back. */
  rewardValidity?: string;
}

export interface SinglePurchaseSummary {
  /** Basket size (TRY) the scenario is computed for. */
  basketTry: number;
  /** Realistic total earned in that ONE shopping. */
  totalTry: number;
  lines: { campaignId: string; label: string; rewardTry: number; note?: string }[];
  /** Warnings, e.g. headline rewards that need many purchases. */
  warnings: string[];
}

export interface ComboStory {
  id: string;
  brandSlug: BrandSlug;
  brandName: string;
  /** Short summary, e.g. "%10 indirim + 150 TL puan + %5 cashback". */
  totalBenefitLabel: string;
  slides: StorySlide[];
  /** Used by the app to filter by user's banks/clubs. */
  requiredSources: BrandSlug[];
  validUntil?: string;
  /** What the user really gets from ONE shopping with this bank. */
  singlePurchase?: SinglePurchaseSummary;
}

export interface SourceStatus {
  sourceSlug: BrandSlug;
  sourceType: SourceType;
  lastFetchAt?: string;
  ok: boolean;
  error?: string;
  contentHash?: string;
}

export interface Snapshot {
  version: number;
  generatedAt: string;
  stories: ComboStory[];
  campaigns: Campaign[];
  sources: SourceStatus[];
}

/** Raw campaign as scraped from a bank page, before merchant/brand normalization. */
export interface BankCampaignRaw {
  id: string;
  bankSlug: BrandSlug;
  title: string;
  url: string;
  imageUrl?: string;
  /** Merchant name guess from the bank listing/detail page; resolved to brandSlug later. */
  merchantName?: string;
  merchantUrl?: string;
  validUntil?: string;
  fetchedAt: string;
}
