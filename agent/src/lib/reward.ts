import type { Campaign } from '../../../shared/types.js';

type Reward = Pick<Campaign, 'rewardType' | 'rewardValue' | 'rewardUnit'>;

/** Lowercase, strip Turkish diacritics, insert missing space between letter and digit. */
export function norm(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Fix scraped titles like "Migros'ta1.000 TL bonus" -> "Migros'ta 1.000 TL bonus". */
export function cleanTitle(s: string): string {
  return s.replace(/(\p{L})(\d)/gu, '$1 $2').replace(/\s+/g, ' ').trim();
}

const toInt = (s: string) => Number(s.replace(/\./g, ''));

/** Best-effort reward extraction from a campaign title. */
export function parseReward(title: string): Reward {
  const t = norm(title);
  const tl = [...t.matchAll(/(\d[\d.]*)\s*tl/g)].map((m) => toInt(m[1]!));
  const pct = t.match(/%\s*(\d+)/) ?? t.match(/(\d+)\s*%/);
  const maxTl = tl.length ? Math.max(...tl) : undefined;

  if (/bonus|puan|money/.test(t)) {
    // Prefer amounts directly attached to the reward word ("150 TL Worldpuan", "65 Money").
    const attached = [
      ...t.matchAll(/(\d[\d.]*)\s*tl'?\s*(?:ye\s+varan\s+)?(?:ek\s+)?\w*(?:bonus|puan)/g),
      ...t.matchAll(/(\d[\d.]*)\s*money/g),
    ].map((m) => toInt(m[1]!));
    const v = attached.length ? Math.max(...attached) : maxTl;
    if (v) return { rewardType: 'points', rewardValue: v, rewardUnit: 'try' };
  }
  if (/iade|nakit/.test(t) && maxTl) return { rewardType: 'cashback', rewardValue: maxTl, rewardUnit: 'try' };
  if (pct) return { rewardType: /iade|nakit/.test(t) ? 'cashback' : 'discount', rewardValue: Number(pct[1]), rewardUnit: 'percent' };
  if (maxTl) return { rewardType: 'discount', rewardValue: maxTl, rewardUnit: 'try' };
  return { rewardType: 'discount' };
}

/** Short label for a reward, e.g. "1.000 TL puan" / "%25 indirim". */
export function rewardLabel(r: Reward): string | undefined {
  if (r.rewardValue === undefined) return undefined;
  if (r.rewardUnit === 'percent') return `%${r.rewardValue} ${r.rewardType === 'cashback' ? 'iade' : 'indirim'}`;
  const v = r.rewardValue.toLocaleString('tr-TR');
  return r.rewardType === 'points' ? `${v} TL puan` : r.rewardType === 'cashback' ? `${v} TL iade` : `${v} TL indirim`;
}
