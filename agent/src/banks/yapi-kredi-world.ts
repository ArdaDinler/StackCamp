import { chromium } from 'playwright';
import { sha } from '../lib/store.js';
import type { BankAdapter } from './types.js';

const ORIGIN = 'https://www.worldcard.com.tr';
const USER_AGENT = 'StackCampBot/0.1 (+https://github.com/stackcamp; campaign aggregator)';

interface Card {
  href: string;
  title: string;
  img?: string;
  lastDay?: string;
}

/**
 * worldcard.com.tr refuses plain HTTP clients, so a headless browser is used.
 * The list shows a few cards and loads more via the "Daha Fazla Göster" button.
 */
export const yapiKrediWorld: BankAdapter = {
  slug: 'yapi-kredi',
  listUrl: `${ORIGIN}/kampanyalar`,
  async fetchCampaigns() {
    const browser = await chromium.launch();
    try {
      const page = await (await browser.newContext({ locale: 'tr-TR', userAgent: USER_AGENT })).newPage();
      await page.goto(this.listUrl, { waitUntil: 'domcontentloaded', timeout: 45_000 });
      await page.waitForSelector('.last-day', { timeout: 20_000 });

      const cardSel = 'div[class*="col-"]:has(> a[href*="/kampanyalar/"]):has(.last-day)';
      for (let i = 0; i < 60; i++) {
        const more = page.locator('a.show-more').first();
        if (!(await more.isVisible().catch(() => false))) break;
        const before = await page.locator(cardSel).count();
        await more.click();
        await page.waitForTimeout(1500); // polite pause between loads
        if ((await page.locator(cardSel).count()) <= before) break;
      }

      const cards: Card[] = await page.$$eval(cardSel, (els) =>
        els.map((el) => ({
          href: (el.querySelector('a[href*="/kampanyalar/"]') as HTMLAnchorElement).href,
          title: (el.querySelector(':scope > p')?.textContent ?? '').trim(),
          img: el.querySelector('img')?.src,
          lastDay: el.querySelector('.last-day p')?.textContent ?? undefined,
        })),
      );

      const now = new Date().toISOString();
      const seen = new Set<string>();
      return cards.flatMap((c) => {
        if (!c.title || seen.has(c.href)) return [];
        seen.add(c.href);
        const m = c.lastDay?.match(/(\d{2})\.(\d{2})\.(\d{4})/);
        return [
          {
            id: `yapi-kredi-${sha(c.href)}`,
            bankSlug: 'yapi-kredi',
            title: c.title.replace(/\s+/g, ' '),
            url: c.href,
            imageUrl: c.img,
            validUntil: m ? `${m[3]}-${m[2]}-${m[1]}` : undefined,
            fetchedAt: now,
          },
        ];
      });
    } finally {
      await browser.close();
    }
  },
};
