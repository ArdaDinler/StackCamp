import type { Campaign } from '../../shared/types';

export const SOURCE_STYLE: Record<string, { name: string; color: string }> = {
  garanti: { name: 'Garanti BBVA Bonus', color: '#0B7A3E' },
  'yapi-kredi': { name: 'Yapı Kredi World', color: '#1B4F9C' },
  'is-bankasi': { name: 'İş Bankası Maximum', color: '#7A2E8E' },
  migros: { name: 'Migros', color: '#E8650A' },
};

export const styleFor = (slug: string) => SOURCE_STYLE[slug] ?? { name: slug, color: '#333' };

/** Big, scannable reward text for a slide, e.g. "1.000 TL puan" or "%25 indirim". */
export function rewardText(c?: Campaign): string | undefined {
  if (!c || c.rewardValue === undefined) return undefined;
  if (c.rewardUnit === 'percent') return `%${c.rewardValue} ${c.rewardType === 'cashback' ? 'iade' : 'indirim'}`;
  const v = c.rewardValue.toLocaleString('tr-TR');
  if (c.rewardType === 'points') return `${v} TL puan`;
  if (c.rewardType === 'cashback') return `${v} TL iade`;
  return `${v} TL indirim`;
}
