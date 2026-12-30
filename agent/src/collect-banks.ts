import type { SourceStatus } from '../../shared/types.js';
import { garantiBonus } from './banks/garanti-bonus.js';
import { isMaximum } from './banks/is-maximum.js';
import { yapiKrediWorld } from './banks/yapi-kredi-world.js';
import type { BankAdapter } from './banks/types.js';
import { loadStatuses, saveBankCampaigns, saveStatuses, sha } from './lib/store.js';

const ADAPTERS: BankAdapter[] = [garantiBonus, isMaximum, yapiKrediWorld];
const ONE_DAY = 24 * 60 * 60 * 1000;

async function main() {
  const statuses = await loadStatuses();
  const force = process.argv.includes('--force');

  for (const bank of ADAPTERS) {
    const prev = statuses[bank.slug];
    // Each source at most once per day.
    if (!force && prev?.ok && prev.lastFetchAt && Date.now() - Date.parse(prev.lastFetchAt) < ONE_DAY) {
      console.log(`[skip] ${bank.slug} already fetched today`);
      continue;
    }
    const status: SourceStatus = { sourceSlug: bank.slug, sourceType: 'bank', ok: false };
    try {
      const items = await bank.fetchCampaigns();
      if (items.length === 0) throw new Error('0 campaigns parsed (selector drift?)');
      await saveBankCampaigns(bank.slug, items);
      Object.assign(status, {
        ok: true,
        lastFetchAt: new Date().toISOString(),
        contentHash: sha(JSON.stringify(items.map((i) => i.url).sort())),
      });
      console.log(`[ok]   ${bank.slug}: ${items.length} campaigns`);
    } catch (e) {
      // Failing source keeps previous data; only the error is recorded.
      Object.assign(status, { lastFetchAt: prev?.lastFetchAt, contentHash: prev?.contentHash, error: String(e) });
      console.error(`[fail] ${bank.slug}: ${e}`);
    }
    statuses[bank.slug] = status;
  }
  await saveStatuses(statuses);
}

main();
