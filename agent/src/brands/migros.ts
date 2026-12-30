import { chromium } from 'playwright';
import { assertRobotsAllowed } from '../lib/http.js';
import type { BrandConfig, MerchantRaw } from './types.js';

const URL_LIST = 'https://www.migros.com.tr/kampanyalar';
const USER_AGENT = 'StackCampBot/0.1 (+https://github.com/stackcamp; campaign aggregator)';

export const migros: BrandConfig = {
  brandSlug: 'migros',
  brandName: 'Migros',
  aliases: ['migros'],
  categories: ['market'],
  async fetchMerchantCampaigns(): Promise<MerchantRaw[]> {
    await assertRobotsAllowed(URL_LIST);
    const browser = await chromium.launch();
    try {
      const page = await (await browser.newContext({ locale: 'tr-TR', userAgent: USER_AGENT })).newPage();
      await page.goto(URL_LIST, { waitUntil: 'domcontentloaded', timeout: 45_000 });
      await page.waitForTimeout(6000);
      // Campaign landing pages end with "-l-<hex>" (category listings use -c-, special lists -dt-).
      const items = await page.$$eval('a[href*="-l-"]', (as) =>
        as.map((a) => ({
          url: (a as HTMLAnchorElement).href,
          title: (a.textContent ?? '').trim() || a.querySelector('img')?.alt || '',
          imageUrl: a.querySelector('img')?.src || undefined,
        })),
      );
      const byUrl = new Map<string, MerchantRaw>();
      for (const i of items) {
        if (!/-l-[0-9a-f]+$/.test(i.url) || !i.title) continue;
        const prev = byUrl.get(i.url);
        byUrl.set(i.url, { ...prev, ...i, title: i.title.replace(/\s+/g, ' ').trim() });
      }
      return [...byUrl.values()];
    } finally {
      await browser.close();
    }
  },
};
