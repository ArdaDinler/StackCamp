import * as cheerio from 'cheerio';
import { politeGet } from '../lib/http.js';
import { sha } from '../lib/store.js';
import type { BankAdapter } from './types.js';

const ORIGIN = 'https://www.bonus.com.tr';

export const garantiBonus: BankAdapter = {
  slug: 'garanti',
  listUrl: `${ORIGIN}/kampanyalar`,
  async fetchCampaigns() {
    const html = await politeGet(this.listUrl);
    const $ = cheerio.load(html);
    const now = new Date().toISOString();
    const seen = new Set<string>();
    const out: Awaited<ReturnType<BankAdapter['fetchCampaigns']>> = [];

    $('li.campaign-box').each((_, el) => {
      const a = $(el).find('a[itemprop="url"]').first();
      const href = a.attr('href');
      if (!href) return;
      const url = new URL(href, `${ORIGIN}/kampanyalar/`).toString();
      if (seen.has(url)) return;
      seen.add(url);
      const img = $(el).find('img.campaign-box__image').attr('data-src');
      out.push({
        id: `garanti-${sha(url)}`,
        bankSlug: 'garanti',
        title: $(el).find('.campaign-box__title').text().replace(/\s+/g, ' ').trim(),
        url,
        imageUrl: img ? new URL(img, ORIGIN).toString() : undefined,
        fetchedAt: now,
      });
    });
    return out;
  },
};
