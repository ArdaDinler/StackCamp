import type { CampaignDetail } from '../../../shared/types.js';

/**
 * Curated terms per campaign URL (read from the official campaign pages).
 * Bank list pages only expose a title, so the real conditions live here until
 * detail-page scraping is added. Keep `period` / numbers in sync with the source page.
 */
export const CAMPAIGN_DETAILS: Record<string, CampaignDetail> = {
  // Garanti BBVA Bonus — Migros'ta 1.000 TL bonus
  'https://www.bonus.com.tr/kampanyalar/migros-market-bonus-kampanyasi': {
    participation: 'İlk harcamadan önce BonusFlaş uygulamasında "Hemen Katıl"a dokun.',
    howToEarn:
      'Migros, 5M Migros, Migros Jet, Macrocenter, Petimo, Mion ve Migros sanal mağazalarında toplam 10.000 TL ve üzeri alışverişte 1.000 TL bonus. Ödeme Garanti BBVA POS\'u ile yapılmalı.',
    headlineNote: 'Kişi başı en fazla 1 kez 1.000 TL. 10.000 TL altındaki alışveriş bonus kazandırmaz.',
    singlePurchase: { minBasketTry: 10_000, rewardTry: 1_000 },
    conditions: [
      'Garanti BBVA Bonus, Bonus Genç, Flexi ve Money Bonus kartları dahil; sanal ve ek kartlar dahil.',
      'Taksitli işlemler dahil.',
      'Sanal Market, Ekstra, Hemen, Macroonline siparişlerinde teslimat en geç 31 Aralık 2026 olmalı.',
      'Sadece BonusFlaş ile katılım sonrası yapılan alışverişler sayılır.',
      'İade/iptal edilen tutar hesaba katılmaz.',
    ],
    excluded: [
      'Alkol ve tütün ürünleri',
      'TL yükleme, elektronik ürünler, dijital oyun kodları',
      'Migros Toptan ve Migros Yemek',
      'Moneypay ve POS üzerinden Fast QR işlemleri',
      'Altın Bonus, Paracard, Bonus Business, Bonus Flexi kartları',
    ],
    period: '23 - 31 Aralık 2026',
    rewardValidity: 'Bonus 15 Ocak - 15 Şubat 2027 arasında geçerli; kullanılmayan bonus geri alınır.',
  },

  // Garanti BBVA Bonus — Market alışverişlerinize 1.200 TL (BonusFlaş ile 1.500 TL)
  'https://www.bonus.com.tr/kampanyalar/bonus-alisveris-market-kampanyasi': {
    participation: 'İlk harcamadan önce BonusFlaş\'ta "Hemen Katıl" ya da KATIL yazıp 3340\'a SMS.',
    howToEarn:
      'Market sektöründe tek seferde 2.000 TL ve üzeri her alışverişe 100 TL bonus (toplam 1.200 TL). BonusFlaş ile ödemede alışveriş başına +25 TL daha (toplam 1.500 TL).',
    headlineNote:
      '1.500 TL tek alışverişte verilmez: 12 ayrı alışveriş gerekir. Aynı gün aynı iş yerinde sadece ilk alışveriş sayılır, yani farklı günlerde alışveriş yapmalısın.',
    singlePurchase: {
      minBasketTry: 2_000,
      rewardTry: 100,
      bonusTry: 25,
      bonusCondition: 'BonusFlaş ile ödeme (QR, GarantiPay veya mobil temassız)',
    },
    conditions: [
      'Kişi başı en fazla 1.500 TL bonus.',
      'Aynı gün aynı iş yerinden yalnızca ilk işlem kampanyaya dahil.',
      'Fiziki ve sanal POS dahil; internet, MO/TO ve temassız işlemler dahil değil/sınırlı, detay için sayfaya bak.',
      'Sadece yurt içi harcamalar.',
      'İade/iptal edilen işlemler dikkate alınmaz.',
      'Flexi ve Bonus Genç için katılım eşiği 120 TL.',
    ],
    excluded: [
      'Market dışı (gıda dışı) harcamalar',
      'Düzenli ödeme talimatı, fatura ve vergi ödemeleri',
      'Bonus kullanımları, dijital cüzdan yüklemeleri',
      'Altın Bonus, Bonus Flexi, Bonus Business ve Easy kartlar',
    ],
    period: '1 - 31 Aralık 2026',
    rewardValidity: 'Bonus 3 Ocak - 3 Şubat 2027 arasında geçerli; kullanılmayan bonus 4 Şubat 2027\'de geri alınır.',
  },
};
