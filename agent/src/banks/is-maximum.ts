import * as cheerio from 'cheerio';
import { politeGet } from '../lib/http.js';
import { sha } from '../lib/store.js';
import type { BankAdapter } from './types.js';

const ORIGIN = 'https://www.maximum.com.tr';

/**
 * Active campaigns are exposed as JSON-LD (OfferCatalog -> itemListElement -> Offer {url,name}).
 * The HTML cards in the page are mostly the expired archive, so they are ignored.
 */
export const isMaximum: BankAdapter = {
  slug: 'is-bankasi',
  listUrl: `${ORIGIN}/kampanyalar`,
  async fetchCampaigns() {
    const html = await politeGet(this.listUrl);
    const $ = cheerio.load(html);
    const now = new Date().toISOString();
    const seen = new Set<string>();
    const out: Awaited<ReturnType<BankAdapter['fetchCampaigns']>> = [];

    $('script[type="application/ld+json"]').each((_, el) => {
      let json: any;
      try {
        json = JSON.parse($(el).text());
      } catch {
        return;
      }
      const list: any[] = json?.hasOfferCatalog?.itemListElement ?? [];
      for (const entry of list) {
        const offer = entry?.item;
        if (!offer?.url || !offer?.name) continue;
        const url = new URL(offer.url, ORIGIN).toString();
        if (seen.has(url)) continue;
        seen.add(url);
        out.push({
          id: `is-bankasi-${sha(url)}`,
          bankSlug: 'is-bankasi',
          title: String(offer.name).replace(/\s+/g, ' ').trim(),
          url,
          fetchedAt: now,
        });
      }
    });
    return out;
  },
};
