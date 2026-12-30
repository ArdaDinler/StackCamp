import type { BrandConfig } from '../brands/types.js';
import { CATEGORIES } from '../config/categories.js';
import { NON_MERCHANT_NAMES, RESTRICTED_TERMS } from '../config/restrictions.js';
import { norm } from './reward.js';
import { KNOWN_MERCHANTS } from '../config/known-merchants.js';

export type MatchKind = 'brand' | 'category';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Word-start match so "bim" does not hit "kombinasyon" but "migros" still hits "migros'ta". */
export const hasTerm = (normalized: string, term: string) =>
  new RegExp(`(?:^|[^a-z0-9])${escape(term)}`).test(normalized);

const SUFFIX = "(?:ta|te|da|de|dan|den|ya|ye|nin|nun|in|un|yla|yle|la|le|a|e)";
const NAMED = new RegExp(`(\\p{Lu}[\\p{L}]{2,})['’]${SUFFIX}(?![\\p{L}])`, 'gu');

/**
 * Detects merchant-looking names in a title ("Opet'te", "Pazarama'da") that are not issuers/card names.
 * This lets generic (category) matching exclude campaigns tied to some OTHER merchant even when
 * that merchant is not registered yet — no per-brand exclude list needed.
 */
export function namedMerchants(title: string, categoryTerms: string[]): string[] {
  const found: string[] = [];
  for (const m of title.matchAll(NAMED)) {
    const n = norm(m[1]!);
    if (NON_MERCHANT_NAMES.some((x) => n === x || hasTerm(n, x))) continue;
    if (categoryTerms.some((k) => hasTerm(n, k))) continue; // "Market'te" is a category, not a merchant
    found.push(n);
  }
  return found;
}

/**
 * Decides how a bank campaign relates to a brand:
 *  - 'brand'    names this brand directly
 *  - 'category' applies to the brand's spending category and names no other merchant
 *  - null       restricted audience, other merchant, or unrelated
 */
export function classify(title: string, cfg: BrandConfig, allBrands: BrandConfig[]): MatchKind | null {
  const t = norm(title);
  if (RESTRICTED_TERMS.some((r) => hasTerm(t, r))) return null;
  if (cfg.excludeTerms?.some((x) => hasTerm(t, x))) return null;
  if (cfg.aliases.some((a) => hasTerm(t, a))) return 'brand';

  // Mentions another registered brand → belongs to that brand, not a generic one.
  if (allBrands.some((b) => b.brandSlug !== cfg.brandSlug && b.aliases.some((a) => hasTerm(t, a)))) return null;
  // Mentions a known-but-unregistered merchant (shared list, no per-brand config).
  if (KNOWN_MERCHANTS.some((m) => hasTerm(t, m) && !cfg.aliases.includes(m))) return null;

  const cats = cfg.categories.map((c) => CATEGORIES[c]).filter((c) => !!c);
  const allKeywords = cats.flatMap((c) => c!.keywords);
  // Names an unregistered merchant ("Opet'te ...") → not generic.
  if (namedMerchants(title, allKeywords).length > 0) return null;

  for (const c of cats) {
    if (c!.excludeKeywords?.some((x) => hasTerm(t, x))) continue;
    if (c!.keywords.some((k) => hasTerm(t, k))) return 'category';
  }
  return null;
}
