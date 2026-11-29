export type FixitCategory = 'laptop' | 'smartphone' | 'iot';

export interface ShopeeRecommendation {
  name: string;
  brand: string;
  estimatedPrice: string;
  storeType: 'Shopee Mall / Official Store' | 'Star+ / Trusted Seller';
  compatibilityNote: string;
  shopeeKeyword: string;
  /** Tautan indeks produk Shopee via Google (tampil harga langsung tanpa login wall Shopee) */
  shopeeUrl: string;
  /** Tautan langsung ke aplikasi/halaman pencarian Shopee */
  shopeeAppUrl?: string;
  source: 'live-index' | 'curated-official';
}

export interface FixitSearchResult {
  query: string;
  category: FixitCategory;
  mode: 'gemini-live-index' | 'gemini-smart-filter' | 'curated-smart-filter';
  deviceSummary: string;
  compatibleSpecs: string[];
  antiScamTips: string[];
  recommendations: ShopeeRecommendation[];
  shopeeMallSearchUrl: string;
  shopeeDirectAppUrl?: string;
  whatsappDraftMessage: string;
}

/**
 * Menghasilkan tautan indeks Shopee resmi lewat pencarian Google (site:shopee.co.id)
 * sehingga pengunjung di desktop maupun HP langsung melihat daftar produk & harga Shopee
 * tanpa tertahan halaman login paksa Shopee.
 */
export function buildShopeeMallSearchUrl(keyword: string): string {
  const clean = keyword.trim().replace(/\s+/g, ' ');
  const params = new URLSearchParams({
    q: `site:shopee.co.id ${clean} official OR mall`,
  });
  return `https://www.google.com/search?${params.toString()}`;
}

export function buildShopeeTrustedSearchUrl(keyword: string): string {
  const clean = keyword.trim().replace(/\s+/g, ' ');
  const params = new URLSearchParams({
    q: `site:shopee.co.id ${clean}`,
  });
  return `https://www.google.com/search?${params.toString()}`;
}

export function buildShopeeDirectAppUrl(keyword: string): string {
  const clean = keyword.trim().replace(/\s+/g, ' ');
  const params = new URLSearchParams({
    keyword: clean,
  });
  return `https://shopee.co.id/search?${params.toString()}`;
}

interface CuratedRule {
  id: string;
  category: FixitCategory;
  keywords: string[];
  deviceSummary: string;
  compatibleSpecs: string[];
  antiScamTips: string[];
  items: Array<{
    name: string;
    brand: string;
    estimatedPrice: string;
    storeType: 'Shopee Mall / Official Store' | 'Star+ / Trusted Seller';
    compatibilityNote: string;
    shopeeKeyword: string;
  }>;
}

const CURATED_RULES: CuratedRule[] = [
  {
    id: 'elitebook-845-g8-ssd',
    category: 'laptop',
    keywords: ['845 g8', 'elitebook', 'ssd', 'nvme'],
    deviceSummary: 'HP EliteBook 845 G8 — Upgrade Penyimpanan SSD NVMe',
    compatibleSpecs: [
      'Slot tunggal M.2 2280 PCIe NVMe (Gen3 x4 native; SSD Gen4 tetap kompatibel dan berjalan stabil di kecepatan Gen3)',
      'Pilih SSD Single-Sided (chip satu sisi) agar terpasang rata tanpa menekan papan induk',
      'Kapasitas ideal: 512 GB, 1 TB, hingga 2 TB (tidak mendukung SSD M.2 SATA)',
    ],
    antiScamTips: [
      'Prioritaskan toko berlabel Shopee Mall atau Official Store (Samsung, Lexar, WD, Kingston, Crucial)',
      'Waspadai SSD 1 TB di bawah Rp500.000 karena rawan kapasitas palsu atau unit rekondisi',
      'Pastikan ada stiker garansi distributor resmi Indonesia (WPG, NJT, Astrindo, atau Synnex)',
    ],
    items: [
      {
        name: 'Lexar NM620 1TB M.2 2280 PCIe Gen3x4 NVMe SSD',
        brand: 'Lexar Official',
        estimatedPrice: 'Rp850.000 – Rp1.050.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Single-sided, suhu kerja rendah, sangat pas untuk slot Gen3 EliteBook 845 G8',
        shopeeKeyword: 'Lexar NM620 1TB NVMe M.2 2280',
      },
      {
        name: 'Samsung 980 1TB M.2 2280 PCIe 3.0 NVMe SSD',
        brand: 'Samsung Official',
        estimatedPrice: 'Rp1.150.000 – Rp1.380.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Daya tahan tinggi & stabil untuk pekerjaan berat maupun pengolahan data',
        shopeeKeyword: 'Samsung 980 1TB NVMe M.2 2280',
      },
      {
        name: 'WD Blue SN580 1TB M.2 2280 NVMe PCIe Gen4',
        brand: 'Western Digital Official',
        estimatedPrice: 'Rp1.050.000 – Rp1.250.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Efisiensi daya baterai sangat baik, kompatibel penuh di slot Gen3/Gen4',
        shopeeKeyword: 'WD Blue SN580 1TB NVMe',
      },
    ],
  },
  {
    id: 'elitebook-845-g8-ram',
    category: 'laptop',
    keywords: ['845 g8', 'ram', 'ddr4', 'sodimm', 'memory'],
    deviceSummary: 'Upgrade RAM Laptop (DDR4 SO-DIMM 3200MHz)',
    compatibleSpecs: [
      'Tipe: DDR4 SO-DIMM 260-pin, 3200 MHz (PC4-25600), tegangan rendah 1.2V',
      'HP EliteBook 845 G8 memiliki 2 slot RAM (Dual Channel aktif dengan pasangan 2×8GB atau 2×16GB)',
      'Dukungan kapasitas maksimal hingga 64 GB (2×32GB)',
    ],
    antiScamTips: [
      'Hindari RAM tanpa stiker hologram distributor resmi (Lifetime Warranty)',
      'Pastikan bertuliskan SO-DIMM (untuk laptop), bukan DIMM panjang untuk PC Desktop',
      'Samakan kecepatan 3200 MHz agar performa prosesor Ryzen atau Intel tetap optimal',
    ],
    items: [
      {
        name: 'Crucial 16GB DDR4-3200 SO-DIMM Laptop Memory (CT16G4SFRA32A)',
        brand: 'Crucial Official',
        estimatedPrice: 'Rp450.000 – Rp590.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Standar kompatibilitas paling aman untuk laptop bisnis HP, ThinkPad, dan Dell',
        shopeeKeyword: 'Crucial 16GB DDR4 3200 SODIMM Laptop',
      },
      {
        name: 'Kingston Fury Impact / ValueRAM 16GB DDR4 3200MHz SO-DIMM',
        brand: 'Kingston Official',
        estimatedPrice: 'Rp480.000 – Rp650.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Latensi rendah dan garansi resmi panjang untuk seri Ryzen',
        shopeeKeyword: 'Kingston 16GB DDR4 3200 SODIMM Original',
      },
      {
        name: 'Team Elite 8GB / 16GB DDR4 3200MHz SO-DIMM',
        brand: 'TeamGroup Official',
        estimatedPrice: 'Rp250.000 – Rp490.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Pilihan ekonomis dari distributor resmi bergaransi',
        shopeeKeyword: 'Team Elite DDR4 3200 SODIMM Laptop',
      },
    ],
  },
  {
    id: 'laptop-keyboard',
    category: 'laptop',
    keywords: ['keyboard', 'tombol', 'keypad', 'backlit'],
    deviceSummary: 'Penggantian Keyboard Laptop Sesuai Seri Model',
    compatibleSpecs: [
      'Cocokkan seri persis (mis. EliteBook 845 G7/G8), tata letak tombol US (Enter lurus), dan warna bingkai',
      'Periksa ada tidaknya Pointing Stick (lubang tengah G-H-B) dan kabel pita Backlight',
      'Sebaiknya sekaligus memeriksa kondisi konektor fleksibel pada motherboard',
    ],
    antiScamTips: [
      'Foto bentuk tombol Enter dan posisi baut belakang keyboard lama sebelum memesan',
      'Pilih toko spesialis sparepart laptop dengan ulasan foto fisik pembeli yang jelas',
      'Pastikan garansi tukar unit minimal 1–3 bulan apabila ada tombol tidak merespons saat pengujian',
    ],
    items: [
      {
        name: 'Keyboard Laptop HP EliteBook 840 / 845 G7 G8 Backlit Silver US',
        brand: 'Spesialis Sparepart Laptop',
        estimatedPrice: 'Rp240.000 – Rp390.000',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Tata letak US Layout lengkap lampu backlit & bingkai presisi',
        shopeeKeyword: 'Keyboard HP EliteBook 845 G8 Backlit Original',
      },
      {
        name: 'Keyboard Pengganti OEM Original (Sesuai Seri Laptop)',
        brand: 'Sparepart Terverifikasi',
        estimatedPrice: 'Rp150.000 – Rp350.000',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Kirimkan foto stiker model di bagian bawah laptop via WhatsApp agar dipastikan kecocokannya',
        shopeeKeyword: 'Keyboard Laptop Original US Layout',
      },
    ],
  },
  {
    id: 'smartphone-lcd-baterai',
    category: 'smartphone',
    keywords: ['hp', 'smartphone', 'layar', 'lcd', 'baterai', 'batre', 'charger', 'samsung', 'xiaomi', 'redmi', 'oppo', 'vivo', 'iphone'],
    deviceSummary: 'Penggantian Layar (LCD), Baterai & Charger Smartphone',
    compatibleSpecs: [
      'Pastikan nomor model eksak dari Pengaturan → Tentang Ponsel (versi 4G dan 5G sering berbeda soket LCD)',
      'Pilihan kualitas layar: Original Service Pack, OLED/AMOLED Grade A, atau Incell ekonomis',
      'Untuk baterai, merek resmi pihak ketiga (Rakkipanda, Hippo, Braderparts, Vizz) jauh lebih aman dibanding baterai tanpa merek',
    ],
    antiScamTips: [
      'Cek dengan teliti deskripsi panel (IPS/TFT vs AMOLED) sebelum tergiur harga sangat murah',
      'Jangan merusak segel toko dan plastik pelindung sebelum layar dites menyala normal',
      'Untuk kepala charger fast-charging, beli dari Official Store (Anker, Ugreen, Baseus, atau resmi merek HP)',
    ],
    items: [
      {
        name: 'LCD Touchscreen Fullset (OLED / Original Grade Sesuai Tipe HP)',
        brand: 'Braderparts / Meetoo / Crown',
        estimatedPrice: 'Rp180.000 – Rp750.000',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Harga menyesuaikan jenis panel dan tipe ponsel — konfirmasikan seri lengkap via WhatsApp',
        shopeeKeyword: 'LCD Touchscreen Original Fullset',
      },
      {
        name: 'Baterai Smartphone Bergaransi Resmi (Rakkipanda / Hippo / Vizz)',
        brand: 'Rakkipanda / Hippo Official',
        estimatedPrice: 'Rp95.000 – Rp210.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Kapasitas sesuai spesifikasi dengan proteksi IC ganda',
        shopeeKeyword: 'Baterai HP Rakkipanda Official',
      },
      {
        name: 'Kepala Charger & Kabel GaN Fast Charging (Ugreen / Anker / Baseus)',
        brand: 'Ugreen / Anker Official',
        estimatedPrice: 'Rp110.000 – Rp290.000',
        storeType: 'Shopee Mall / Official Store',
        compatibilityNote: 'Arus stabil untuk menjaga kesehatan baterai dan IC pengisian',
        shopeeKeyword: 'Charger GaN Fast Charging Ugreen Official',
      },
    ],
  },
  {
    id: 'iot-smartfarm-parts',
    category: 'iot',
    keywords: ['iot', 'esp32', 'sensor', 'irigasi', 'pompa', 'tandon', 'emiter', 'smart farm', 'plant factory', 'arduino', 'solenoid'],
    deviceSummary: 'Komponen Prototipe IoT, Smart Farm & Irigasi Tetes',
    compatibleSpecs: [
      'Mikrokontroler standar: ESP32 DevKit Type-C (Wi-Fi + Bluetooth) untuk pemantauan & kendali otomatis',
      'Sensor kelembaban tanah disarankan tipe Capacitive v2.0 agar tahan korosi tanah',
      'Lahan berkontur miring membutuhkan Emiter PC (Pressure Compensating) 2–4 L/jam + filter 120 mesh',
    ],
    antiScamTips: [
      'Pilih toko elektronika spesialis bereputasi baik agar modul tidak cacat pin atau gagal program',
      'Cocokkan tegangan solenoid valve dan pompa (12V DC vs 220V AC) beserta arus adaptor',
      'Gunakan selang PE HD murni yang tahan paparan sinar matahari lapangan',
    ],
    items: [
      {
        name: 'ESP32 DevKitC / NodeMCU-32S Type-C WiFi Bluetooth',
        brand: 'Toko Elektronika Terpercaya',
        estimatedPrice: 'Rp55.000 – Rp85.000',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Pengendali utama untuk prototipe smart farm, plant factory, dan otomasi irigasi',
        shopeeKeyword: 'ESP32 Type C DevKit Original',
      },
      {
        name: 'Capacitive Soil Moisture Sensor v2.0 Anti Korosi',
        brand: 'Sensor IoT Pertanian',
        estimatedPrice: 'Rp18.000 – Rp35.000',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Lebih awet di tanah basah dibanding sensor garpu resistif biasa',
        shopeeKeyword: 'Capacitive Soil Moisture Sensor v2.0',
      },
      {
        name: 'Emiter Irigasi Tetes Pressure Compensating (PC) 2L/jam & Selang PE 16mm',
        brand: 'Perlengkapan Irigasi Presisi',
        estimatedPrice: 'Rp2.500/pcs · Selang Rp220.000/100m',
        storeType: 'Star+ / Trusted Seller',
        compatibilityNote: 'Menjaga debit air tetap seragam di lahan miring seperti lereng perbukitan',
        shopeeKeyword: 'Emitter PC Pressure Compensating Irigasi Tetes',
      },
    ],
  },
];

export const ECOFIXIT_PRESETS = [
  {
    label: 'HP EliteBook 845 G8 — Upgrade SSD 1TB',
    query: 'HP EliteBook 845 G8 upgrade SSD 1TB',
    category: 'laptop' as FixitCategory,
  },
  {
    label: 'HP EliteBook 845 G8 — Upgrade RAM 16GB',
    query: 'HP EliteBook 845 G8 upgrade RAM DDR4 16GB',
    category: 'laptop' as FixitCategory,
  },
  {
    label: 'Ganti Keyboard Laptop Backlit',
    query: 'Ganti keyboard HP EliteBook 845 G8 backlit',
    category: 'laptop' as FixitCategory,
  },
  {
    label: 'Layar LCD / Baterai Smartphone',
    query: 'Ganti layar LCD dan baterai smartphone original',
    category: 'smartphone' as FixitCategory,
  },
  {
    label: 'Komponen IoT & Irigasi',
    query: 'Komponen ESP32 sensor tanah dan emiter PC irigasi tetes',
    category: 'iot' as FixitCategory,
  },
];

export function matchCuratedFixit(query: string, category: FixitCategory): FixitSearchResult {
  const normalized = query.toLowerCase();

  let bestRule = CURATED_RULES[0];
  let bestScore = -1;

  for (const rule of CURATED_RULES) {
    let score = rule.category === category ? 2 : 0;
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(' ') ? 5 : 3;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  const customKeyword = query.trim();
  const recommendations: ShopeeRecommendation[] = bestRule.items.map((item) => {
    const keyword =
      bestScore >= 5 ? item.shopeeKeyword : `${customKeyword} ${item.brand.split(' ')[0]}`.trim();
    const isMall = item.storeType === 'Shopee Mall / Official Store';
    return {
      ...item,
      shopeeKeyword: keyword,
      shopeeUrl: isMall ? buildShopeeMallSearchUrl(keyword) : buildShopeeTrustedSearchUrl(keyword),
      shopeeAppUrl: buildShopeeDirectAppUrl(keyword),
      source: 'curated-official',
    };
  });

  const shopeeMallSearchUrl = buildShopeeMallSearchUrl(customKeyword || bestRule.items[0].shopeeKeyword);
  const shopeeDirectAppUrl = buildShopeeDirectAppUrl(customKeyword || bestRule.items[0].shopeeKeyword);
  const firstPrice = recommendations[0]?.estimatedPrice ?? 'menyesuaikan spesifikasi';
  const whatsappDraftMessage = [
    `Halo EcoFixit (Agrofisika), saya ingin konsultasi & nego jasa perbaikan/upgrade:`,
    `• Perangkat / Kebutuhan: ${customKeyword}`,
    `• Kategori: ${category.toUpperCase()}`,
    `• Referensi Part & Harga Shopee: ${recommendations[0]?.name} (${firstPrice})`,
    `Apakah slot konsultasi atau pemasangan tersedia?`,
  ].join('\n');

  return {
    query: customKeyword,
    category,
    mode: 'curated-smart-filter',
    deviceSummary: bestScore >= 5 ? bestRule.deviceSummary : `Rekomendasi Kompatibel untuk: ${customKeyword}`,
    compatibleSpecs: bestRule.compatibleSpecs,
    antiScamTips: bestRule.antiScamTips,
    recommendations,
    shopeeMallSearchUrl,
    shopeeDirectAppUrl,
    whatsappDraftMessage,
  };
}
