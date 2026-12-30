/**
 * Global (brand-independent) rules. Edit here once; applies to every brand.
 * All terms are NORMALIZED (lowercase, no diacritics) and matched at word start,
 * so "genc" also matches "gençlere".
 */

/** Campaigns for a restricted audience / product line are never stacked into a general story. */
export const RESTRICTED_TERMS = [
  'genc', 'ogrenci', 'emekli', 'kobi', 'ticari', 'troy', 'taraftar', 'kamu', 'maas musteri',
  'private', 'platinum ozel', 'yeni musteri', 'ilk kez',
];

/** Proper nouns in "X'ta/X'de" titles that are NOT merchants (issuers, card brands, products). */
export const NON_MERCHANT_NAMES = [
  'bonus', 'bonusflas', 'maximum', 'world', 'worldcard', 'worldpuan', 'maxipuan', 'maximiles',
  'mastercard', 'visa', 'troy', 'turkiye', 'turk', 'garanti', 'yapi kredi', 'is bankasi',
  'iscep', 'ispay', 'world mobil', 'google pay', 'apple pay', 'qr', 'mobil',
];
