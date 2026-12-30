/**
 * Shared list of merchant names (normalized) that may appear in bank titles without an apostrophe
 * (e.g. "Özdilek Mağazalarından"). A category-wide campaign naming one of these is NOT generic.
 * Registered brands' aliases are added automatically, so only list merchants you don't track yet.
 */
export const KNOWN_MERCHANTS = [
  'ozdilek', 'a101', 'bim', 'sok market', 'carrefour', 'carrefoursa', 'bonveno', 'macrocenter', 'file market',
  'metro market', 'happy center', 'onur market', 'kipa', 'tansas', 'hakmar', 'getir', 'trendyol', 'hepsiburada',
  'opet', 'shell', 'petrol ofisi',
];
