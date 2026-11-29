import {
  buildShopeeMallSearchUrl,
  buildShopeeTrustedSearchUrl,
  matchCuratedFixit,
  type FixitCategory,
  type FixitSearchResult,
  type ShopeeRecommendation,
} from '../data/ecofixit-catalog';

export interface EcoFixitEnv {
  GEMINI_API_KEY?: string;
  SERPER_API_KEY?: string;
}

const VALID_CATEGORIES = new Set<FixitCategory>(['laptop', 'smartphone', 'iot']);

export function validateFixitInput(body: unknown): {
  ok: true;
  query: string;
  category: FixitCategory;
} | {
  ok: false;
  error: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Payload JSON tidak valid.' };
  }
  const rawQuery = (body as Record<string, unknown>).query;
  const rawCat = (body as Record<string, unknown>).category;

  if (typeof rawQuery !== 'string' || rawQuery.trim().length < 2) {
    return { ok: false, error: 'Masukkan minimal 2 karakter model perangkat atau part.' };
  }
  const query = rawQuery.trim().slice(0, 200);
  const category: FixitCategory =
    typeof rawCat === 'string' && VALID_CATEGORIES.has(rawCat as FixitCategory)
      ? (rawCat as FixitCategory)
      : 'laptop';

  return { ok: true, query, category };
}

interface GeminiFixitJson {
  deviceSummary: string;
  compatibleSpecs: string[];
  antiScamTips: string[];
  recommendations: Array<{
    name: string;
    brand: string;
    estimatedPrice: string;
    storeType?: string;
    compatibilityNote: string;
    shopeeKeyword: string;
  }>;
}

async function queryGeminiSpecs(
  query: string,
  category: FixitCategory,
  apiKey: string,
  fetchImpl: typeof fetch
): Promise<GeminiFixitJson | null> {
  const prompt = `Kamu adalah teknisi hardware & spesialis komponen elektronik Indonesia (EcoFixit Agrofisika).
Analisis permintaan user: "${query}" (kategori: ${category}).
Jawab HANYA dalam JSON valid (bahasa Indonesia baku dan ringkas) dengan struktur:
{
  "deviceSummary": "ringkasan 1 baris model perangkat & jenis upgrade/perbaikan",
  "compatibleSpecs": ["3 poin spesifikasi kompatibel presisi"],
  "antiScamTips": ["3 tips praktis menghindari barang KW/bodong di Shopee"],
  "recommendations": [
    {
      "name": "nama produk resmi/spesifik yang direkomendasikan",
      "brand": "nama merek resmi",
      "estimatedPrice": "kisaran harga wajar IDR mis. Rp850.000 – Rp1.050.000",
      "storeType": "Shopee Mall / Official Store" atau "Star+ / Trusted Seller",
      "compatibilityNote": "alasan singkat produk ini cocok",
      "shopeeKeyword": "kata kunci pencarian presisi untuk Shopee Indonesia"
    }
  ]
}
Berikan tepat 3 rekomendasi produk yang benar-benar ada di pasar Indonesia.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.25,
      },
    }),
  });

  if (!res.ok) return null;
  const payload = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  try {
    const parsed = JSON.parse(rawText) as GeminiFixitJson;
    if (!parsed.deviceSummary || !Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function lookupSerperShopee(
  keyword: string,
  serperApiKey: string,
  fetchImpl: typeof fetch
): Promise<{ link?: string; priceSnippet?: string } | null> {
  const res = await fetchImpl('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': serperApiKey,
    },
    body: JSON.stringify({
      q: `site:shopee.co.id ${keyword}`,
      gl: 'id',
      hl: 'id',
      num: 3,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    organic?: Array<{ link?: string; snippet?: string; title?: string }>;
  };
  const hit = data.organic?.find(
    (item) => typeof item.link === 'string' && item.link.startsWith('https://shopee.co.id/')
  );
  if (!hit?.link) return null;

  const priceMatch = `${hit.title ?? ''} ${hit.snippet ?? ''}`.match(/Rp\s?[\d.,]+/i);
  return {
    link: hit.link,
    priceSnippet: priceMatch ? priceMatch[0] : undefined,
  };
}

export async function resolveEcoFixitSearch(
  query: string,
  category: FixitCategory,
  env: EcoFixitEnv,
  fetchImpl: typeof fetch = fetch
): Promise<FixitSearchResult> {
  const curated = matchCuratedFixit(query, category);

  // Tier 3: Zero-key curated fallback
  if (!env.GEMINI_API_KEY) {
    return curated;
  }

  try {
    const aiData = await queryGeminiSpecs(query, category, env.GEMINI_API_KEY, fetchImpl);
    if (!aiData) {
      return curated;
    }

    let usedLiveIndex = false;
    const recommendations: ShopeeRecommendation[] = await Promise.all(
      aiData.recommendations.slice(0, 3).map(async (item) => {
        const storeType: ShopeeRecommendation['storeType'] =
          item.storeType === 'Shopee Mall / Official Store'
            ? 'Shopee Mall / Official Store'
            : 'Star+ / Trusted Seller';
        const kw = item.shopeeKeyword || item.name;
        let shopeeUrl =
          storeType === 'Shopee Mall / Official Store'
            ? buildShopeeMallSearchUrl(kw)
            : buildShopeeTrustedSearchUrl(kw);
        let estimatedPrice = item.estimatedPrice;
        let source: ShopeeRecommendation['source'] = 'curated-official';

        // Tier 1: Enrich with live indexed Shopee links if SERPER_API_KEY is configured
        if (env.SERPER_API_KEY) {
          try {
            const live = await lookupSerperShopee(kw, env.SERPER_API_KEY, fetchImpl);
            if (live?.link) {
              shopeeUrl = live.link;
              source = 'live-index';
              usedLiveIndex = true;
              if (live.priceSnippet) {
                estimatedPrice = `${live.priceSnippet} (terindeks)`;
              }
            }
          } catch {
            // Keep deterministic Smart Filter URL on Serper failure
          }
        }

        return {
          name: item.name,
          brand: item.brand,
          estimatedPrice,
          storeType,
          compatibilityNote: item.compatibilityNote,
          shopeeKeyword: kw,
          shopeeUrl,
          source,
        };
      })
    );

    const first = recommendations[0];
    const whatsappDraftMessage = [
      `Halo EcoFixit (Agrofisika), saya ingin konsultasi & nego pemasangan/servis:`,
      `• Perangkat/Kebutuhan: ${query}`,
      `• Kategori: ${category.toUpperCase()}`,
      `• Referensi Part Shopee: ${first.name} (${first.estimatedPrice})`,
      `Mohon info ketersediaan jadwal & estimasi jasanya.`,
    ].join('\n');

    return {
      query,
      category,
      mode: usedLiveIndex ? 'gemini-live-index' : 'gemini-smart-filter',
      deviceSummary: aiData.deviceSummary,
      compatibleSpecs: aiData.compatibleSpecs.slice(0, 5),
      antiScamTips: aiData.antiScamTips.slice(0, 5),
      recommendations,
      shopeeMallSearchUrl: buildShopeeMallSearchUrl(first.shopeeKeyword || query),
      whatsappDraftMessage,
    };
  } catch {
    return curated;
  }
}
