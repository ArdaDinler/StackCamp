/**
 * AGENT 1 — brand collector.
 * For one brand (or all registered): finds matching bank campaigns (brand-specific + category-wide),
 * fetches the merchant's own campaigns, and writes data/brands/<slug>.json (Campaign[]).
 *
 * Usage: npm run collect:brand -w agent -- migros [--force]
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BankCampaignRaw, Campaign, SourceStatus } from '../../shared/types.js';
import { BRANDS } from './brands/registry.js';
import type { BrandConfig } from './brands/types.js';
import { DATA_DIR, loadStatuses, saveStatuses, sha } from './lib/store.js';
import { classify } from './lib/classify.js';
import { cleanTitle, parseReward } from './lib/reward.js';

const ONE_DAY = 24 * 60 * 60 * 1000;
const BRANDS_DIR = join(DATA_DIR, 'brands');

export interface BrandFile {
  brandSlug: string;
  brandName: string;
  generatedAt: string;
  campaigns: (Campaign & { match: 'brand' | 'category' | 'merchant' })[];
}

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function toCampaign(raw: BankCampaignRaw, cfg: BrandConfig): Campaign {
  return {
    id: raw.id,
    sourceType: 'bank',
    sourceSlug: raw.bankSlug,
    brandSlug: cfg.brandSlug,
    title: cleanTitle(raw.title),
    ...parseReward(raw.title),
    url: raw.url,
    validUntil: raw.validUntil,
    fetchedAt: raw.fetchedAt,
  };
}

async function bankMatches(cfg: BrandConfig) {
  const today = new Date().toISOString().slice(0, 10);
  const all = Object.values(BRANDS);
  const out: BrandFile['campaigns'] = [];
  const banks = await readdir(join(DATA_DIR, 'banks')).catch(() => [] as string[]);

  for (const bank of banks) {
    const raws = await readJson<BankCampaignRaw[]>(join(DATA_DIR, 'banks', bank, 'latest.json'), []);
    const generic: Campaign[] = [];
    for (const raw of raws) {
      if (raw.validUntil && raw.validUntil < today) continue;
      const kind = classify(raw.title, cfg, all);
      if (kind === 'brand') out.push({ ...toCampaign(raw, cfg), match: 'brand' });
      else if (kind === 'category') generic.push(toCampaign(raw, cfg));
    }
    generic.sort((a, b) => (b.rewardValue ?? 0) - (a.rewardValue ?? 0));
    // Keep a few best category-wide candidates; the story builder picks one.
    for (const c of generic.slice(0, 3)) out.push({ ...c, match: 'category' });
  }
  return out;
}

async function merchantCampaigns(cfg: BrandConfig, status: SourceStatus | undefined, force: boolean) {
  const file = join(BRANDS_DIR, `${cfg.brandSlug}.json`);
  const previous = (await readJson<BrandFile | null>(file, null))?.campaigns.filter((c) => c.match === 'merchant') ?? [];
  if (!force && status?.ok && status.lastFetchAt && Date.now() - Date.parse(status.lastFetchAt) < ONE_DAY) {
    return { campaigns: previous, status };
  }
  const next: SourceStatus = { sourceSlug: cfg.brandSlug, sourceType: 'merchant', ok: false };
  try {
    const raws = await cfg.fetchMerchantCampaigns();
    if (raws.length === 0) throw new Error('0 merchant campaigns parsed (selector drift?)');
    const now = new Date().toISOString();
    const campaigns = raws.map((r) => ({
      id: `${cfg.brandSlug}-${sha(r.url)}`,
      sourceType: 'merchant' as const,
      sourceSlug: cfg.brandSlug,
      brandSlug: cfg.brandSlug,
      title: cleanTitle(r.title),
      ...parseReward(r.title),
      url: r.url,
      fetchedAt: now,
      match: 'merchant' as const,
    }));
    Object.assign(next, { ok: true, lastFetchAt: now, contentHash: sha(raws.map((r) => r.url).sort().join()) });
    console.log(`[ok]   ${cfg.brandSlug} (merchant site): ${campaigns.length} campaigns`);
    return { campaigns, status: next };
  } catch (e) {
    // Failing source must not break output: keep previous merchant data, record the error.
    Object.assign(next, { lastFetchAt: status?.lastFetchAt, contentHash: status?.contentHash, error: String(e) });
    console.error(`[fail] ${cfg.brandSlug} (merchant site): ${e}`);
    return { campaigns: previous, status: next };
  }
}

async function main() {
  const force = process.argv.includes('--force');
  const wanted = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const slugs = wanted.length ? wanted : Object.keys(BRANDS);
  const statuses = await loadStatuses();
  await mkdir(BRANDS_DIR, { recursive: true });

  for (const slug of slugs) {
    const cfg = BRANDS[slug];
    if (!cfg) {
      console.error(`[skip] unknown brand: ${slug}`);
      continue;
    }
    const fromBanks = await bankMatches(cfg);
    const merchant = await merchantCampaigns(cfg, statuses[slug], force);
    statuses[slug] = merchant.status!;
    const file: BrandFile = {
      brandSlug: cfg.brandSlug,
      brandName: cfg.brandName,
      generatedAt: new Date().toISOString(),
      campaigns: [...fromBanks, ...merchant.campaigns],
    };
    await writeFile(join(BRANDS_DIR, `${slug}.json`), JSON.stringify(file, null, 2));
    console.log(`[ok]   ${slug}: ${fromBanks.length} bank + ${merchant.campaigns.length} merchant campaigns`);
  }
  await saveStatuses(statuses);
}

main();
