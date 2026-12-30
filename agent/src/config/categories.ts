/**
 * Spending categories shared by all brands. A brand opts in via `categories: ['market']`.
 * Adding a category here is the only change needed to support a new vertical.
 */
export interface Category {
  slug: string;
  /** Normalized terms; a bank campaign title containing one is a category-wide candidate. */
  keywords: string[];
  /** Normalized terms that disqualify a title even if a keyword matches (e.g. "yapı market"). */
  excludeKeywords?: string[];
}

export const CATEGORIES: Record<string, Category> = {
  market: {
    slug: 'market',
    keywords: ['market', 'supermarket', 'gida'],
    excludeKeywords: ['yapi market', 'isitma', 'petshop', 'otomotiv'],
  },
  // Examples to enable later:
  // fuel:   { slug: 'fuel', keywords: ['akaryakit', 'yakit', 'benzin'] },
  // travel: { slug: 'travel', keywords: ['seyahat', 'otel', 'ucak'] },
  // online: { slug: 'online', keywords: ['e-ticaret', 'internet alisverisi', 'online'] },
};
