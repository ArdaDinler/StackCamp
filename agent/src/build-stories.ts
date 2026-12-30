/**
 * AGENT 2 — story builder.
 * Reads data/brands/*.json (output of collect-brand) and builds one ComboStory per brand,
 * stacking: best brand-specific campaign per bank + best category-wide campaign per bank
 * + the merchant's own campaign. Writes data/snapshot.json (consumed by the app).
 *
 * Usage: npm run build:stories -w agent
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Campaign, ComboStory, Snapshot, SinglePurchaseSummary, StorySlide } from '../../shared/types.js';
import type { BrandFile } from './collect-brand.js';
import { DATA_DIR, loadStatuses } from './lib/store.js';
import { rewardLabel } from './lib/reward.js';
import { CAMPAIGN_DETAILS } from './config/campaign-details.js';

const BANK_NAMES: Record<string, string> = {
  garanti: 'Garanti BBVA Bonus',
  'yapi-kredi': 'Yapı Kredi World',
  'is-bankasi': 'İş Bankası Maximum',
};
const MAX_MERCHANT_SLIDES = 1;

const value = (c: Campaign) => c.rewardValue ?? 0;
const best = (list: Campaign[]) => [...list].sort((a, b) => value(b) - value(a))[0];

function sourceName(c: Campaign, brandName: string): string {
  return c.sourceType === 'bank' ? (BANK_NAMES[c.sourceSlug] ?? c.sourceSlug) : `${brandName} (kendi sitesi)`;
}

function slide(c: Campaign, brandName: string, kind: string): StorySlide {
  return {
    campaignId: c.id,
    sourceType: c.sourceType,
    sourceSlug: c.sourceSlug,
    headline: c.title,
    subline: `${sourceName(c, brandName)} · ${kind}`,
    couponCode: c.couponCode,
    url: c.url,
    detail: CAMPAIGN_DETAILS[c.url],
  };
}

function buildStory(file: BrandFile, bank: string): { story?: ComboStory; used: Campaign[] } {
  const picked: { c: Campaign; kind: string }[] = [];

  const forBank = file.campaigns.filter((c) => c.sourceSlug === bank);
  const direct = best(forBank.filter((c) => c.match === 'brand'));
  const generic = best(forBank.filter((c) => c.match === 'category'));
  if (direct) picked.push({ c: direct, kind: `${file.brandName} kampanyası` });
  if (generic) picked.push({ c: generic, kind: 'market harcaması' });

  const merchant = file.campaigns
    .filter((c) => c.sourceType === 'merchant')
    .sort((a, b) => value(b) - value(a))
    .slice(0, MAX_MERCHANT_SLIDES);
  for (const c of merchant) picked.push({ c, kind: 'marka kampanyası' });

  // A story only makes sense when at least two different benefits stack.
  if (picked.length < 2) return { used: [] };

  const labels = picked.map((p) => rewardLabel(p.c)).filter((l): l is string => !!l);
  const dates = picked.map((p) => p.c.validUntil).filter((d): d is string => !!d).sort();
  const slides = picked.map((p) => slide(p.c, file.brandName, p.kind));
  const story: ComboStory = {
    id: `${file.brandSlug}-${bank}-${new Date().toISOString().slice(0, 10)}`,
    brandSlug: file.brandSlug,
    brandName: file.brandName,
    totalBenefitLabel: labels.join(' + ') || `${picked.length} kampanya`,
    slides,
    requiredSources: [bank],
    validUntil: dates[0],
  };
  const sp = singlePurchaseSummary(slides);
  if (sp) {
    story.singlePurchase = sp;
    story.totalBenefitLabel = `${fmt(sp.basketTry)} TL'lik tek alışverişte ${fmt(sp.totalTry)} TL bonus`;
  }
  return { story, used: picked.map((p) => p.c) };
}

const fmt = (n: number) => n.toLocaleString('tr-TR');

/**
 * Single-shopping model: what ONE basket really earns. Only bank slides with curated
 * details are counted; the headline total (e.g. 1.500 TL) usually needs many purchases.
 */
function singlePurchaseSummary(slides: StorySlide[]): SinglePurchaseSummary | undefined {
  const withModel = slides.filter((s) => s.sourceType === 'bank' && s.detail?.singlePurchase);
  if (withModel.length === 0) return undefined;

  const basketTry = Math.max(...withModel.map((s) => s.detail!.singlePurchase!.minBasketTry));
  const lines: SinglePurchaseSummary['lines'] = [];
  const warnings: string[] = [];

  for (const s of withModel) {
    const m = s.detail!.singlePurchase!;
    lines.push({
      campaignId: s.campaignId,
      label: s.headline,
      rewardTry: m.rewardTry + (m.bonusTry ?? 0),
      note: m.bonusTry ? `${fmt(m.rewardTry)} TL + ${fmt(m.bonusTry)} TL (${m.bonusCondition})` : undefined,
    });
    if (s.detail!.headlineNote) warnings.push(s.detail!.headlineNote);
  }
  warnings.push('Kampanyaların birlikte geçerli olduğu bankanın şartlarında ayrıca belirtilmemiştir; katılım sayfasından teyit et.');
  return { basketTry, totalTry: lines.reduce((t, l) => t + l.rewardTry, 0), lines, warnings };
}

async function main() {
  const dir = join(DATA_DIR, 'brands');
  const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => f.endsWith('.json'));
  const stories: ComboStory[] = [];
  const campaigns: Campaign[] = [];

  for (const f of files) {
    const file = JSON.parse(await readFile(join(dir, f), 'utf8')) as BrandFile;
    const banks = [...new Set(file.campaigns.filter((c) => c.sourceType === 'bank').map((c) => c.sourceSlug))];
    for (const bank of banks) {
      const { story, used } = buildStory(file, bank);
      if (story) stories.push(story);
      campaigns.push(...used);
    }
  }
  const uniqueCampaigns = [...new Map(campaigns.map((c) => [c.id, c])).values()];

  const statuses = await loadStatuses();
  const snapshot: Snapshot = {
    version: 1,
    generatedAt: new Date().toISOString(),
    stories,
    campaigns: uniqueCampaigns,
    sources: Object.values(statuses),
  };
  await writeFile(join(DATA_DIR, 'snapshot.json'), JSON.stringify(snapshot, null, 2));
  for (const s of stories) console.log(`[story] ${s.brandName} (${s.requiredSources.join(',')}): ${s.totalBenefitLabel}`);
  console.log(`snapshot.json: ${stories.length} stories`);
}

main();
