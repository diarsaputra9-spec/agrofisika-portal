import { describe, expect, it } from 'vitest';
import {
  buildShopeeDirectAppUrl,
  buildShopeeMallSearchUrl,
  matchCuratedFixit,
} from '../../data/ecofixit-catalog';
import { buildWhatsAppUrl } from '../../data/site.config';
import { resolveEcoFixitSearch, validateFixitInput } from '../ecofixit-service';
import {
  MAX_FEED_ITEMS,
  mergeZapierFeedItem,
  validateZapierPayload,
  verifyBearerToken,
} from '../zapier-feed';

describe('EcoFixit Catalog & 3-Tier Shopee Search Service', () => {
  it('matches HP EliteBook 845 G8 SSD upgrade with working Shopee index & direct app URLs', () => {
    const res = matchCuratedFixit('HP EliteBook 845 G8 upgrade SSD 1TB', 'laptop');
    expect(res.mode).toBe('curated-smart-filter');
    expect(res.deviceSummary).toContain('HP EliteBook 845 G8');
    expect(res.recommendations.length).toBeGreaterThanOrEqual(2);
    expect(res.shopeeMallSearchUrl).toContain('https://www.google.com/search?q=site%3Ashopee.co.id');
    expect(res.shopeeDirectAppUrl).toContain('https://shopee.co.id/search?keyword=');
    expect(res.whatsappDraftMessage).toContain('HP EliteBook 845 G8');
  });

  it('rejects empty or invalid EcoFixit inputs', () => {
    expect(validateFixitInput(null).ok).toBe(false);
    expect(validateFixitInput({ query: 'a', category: 'laptop' }).ok).toBe(false);
    const valid = validateFixitInput({ query: 'Ganti layar Redmi Note 12', category: 'smartphone' });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.category).toBe('smartphone');
    }
  });

  it('falls back cleanly to Tier 3 curated catalog when no API keys are provided', async () => {
    const res = await resolveEcoFixitSearch('ESP32 sensor tanah irigasi', 'iot', {});
    expect(res.mode).toBe('curated-smart-filter');
    expect(res.category).toBe('iot');
    expect(res.recommendations[0].shopeeUrl).toContain('shopee.co.id');
  });

  it('uses Tier 1 Gemini + Serper live index when both keys are provided', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes('generativelanguage.googleapis.com')) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        deviceSummary: 'HP EliteBook 845 G8 — SSD NVMe Gen3',
                        compatibleSpecs: ['M.2 2280 NVMe Single-Sided'],
                        antiScamTips: ['Beli hanya di Official Store'],
                        recommendations: [
                          {
                            name: 'Samsung 980 1TB NVMe',
                            brand: 'Samsung',
                            estimatedPrice: 'Rp1.200.000',
                            storeType: 'Shopee Mall / Official Store',
                            compatibilityNote: 'Cocok 100%',
                            shopeeKeyword: 'Samsung 980 1TB NVMe Official',
                          },
                        ],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          organic: [
            {
              title: 'Samsung 980 1TB NVMe Official Store Rp1.189.000',
              link: 'https://shopee.co.id/Samsung-980-1TB-Official-i.123.456',
              snippet: 'Garansi resmi 5 tahun Rp1.189.000',
            },
          ],
        }),
        { status: 200 }
      );
    };

    const res = await resolveEcoFixitSearch(
      'HP EliteBook 845 G8 SSD 1TB',
      'laptop',
      { GEMINI_API_KEY: 'test-gemini', SERPER_API_KEY: 'test-serper' },
      mockFetch
    );
    expect(res.mode).toBe('gemini-live-index');
    expect(res.recommendations[0].source).toBe('live-index');
    expect(res.recommendations[0].shopeeUrl).toBe(
      'https://shopee.co.id/Samsung-980-1TB-Official-i.123.456'
    );
    expect(res.recommendations[0].estimatedPrice).toContain('Rp1.189.000');
  });

  it('builds safe encoded Shopee & WhatsApp Business links', () => {
    expect(buildShopeeMallSearchUrl('Lexar NM620 1TB')).toBe(
      'https://www.google.com/search?q=site%3Ashopee.co.id+Lexar+NM620+1TB+official+OR+mall'
    );
    expect(buildShopeeDirectAppUrl('Lexar NM620 1TB')).toBe(
      'https://shopee.co.id/search?keyword=Lexar+NM620+1TB'
    );
    expect(buildWhatsAppUrl('Halo Agrofisika', '6285168956056')).toBe(
      'https://wa.me/6285168956056?text=Halo%20Agrofisika'
    );
  });
});

describe('Zapier Webhook Auth & Social Feed Merge', () => {
  it('enforces Bearer token security strictly', () => {
    const secret = 'super-secret-zapier-token-2026';
    expect(verifyBearerToken(`Bearer ${secret}`, secret)).toBe(true);
    expect(verifyBearerToken('Bearer wrong-token', secret)).toBe(false);
    expect(verifyBearerToken(null, secret)).toBe(false);
    expect(verifyBearerToken(`Bearer ${secret}`, 'short')).toBe(false);
  });

  it('rejects XSS javascript: URLs and validates canonical Zapier payloads', () => {
    const bad = validateZapierPayload({
      platform: 'youtube',
      title: 'Video Baru',
      url: 'javascript:alert(1)',
    });
    expect(bad.ok).toBe(false);

    const good = validateZapierPayload({
      id: 'yt-99',
      platform: 'youtube',
      title: 'Eksperimen Irigasi 2 Tandon',
      url: 'https://youtube.com/watch?v=abc123',
      excerpt: 'Uji keseragaman debit di lereng Gunung Agung.',
      publishedAt: '2026-11-29',
    });
    expect(good.ok).toBe(true);
  });

  it('deduplicates by id/url and caps feed at MAX_FEED_ITEMS', () => {
    const existing = Array.from({ length: MAX_FEED_ITEMS }, (_, i) => ({
      id: `item-${i}`,
      platform: 'instagram' as const,
      title: `Post ${i}`,
      excerpt: 'Summary',
      url: `https://instagram.com/p/${i}`,
      publishedAt: '2026-11-01',
      tag: 'Agrofisik',
    }));

    const merged = mergeZapierFeedItem(existing, {
      id: 'new-post',
      platform: 'youtube',
      title: 'Newest Video',
      excerpt: 'Fresh upload',
      url: 'https://youtube.com/watch?v=fresh',
      publishedAt: '2026-11-29',
      tag: 'Reels',
    });

    expect(merged.length).toBe(MAX_FEED_ITEMS);
    expect(merged[0].id).toBe('new-post');
  });
});
