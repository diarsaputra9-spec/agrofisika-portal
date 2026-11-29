import type { APIRoute } from 'astro';
import { SITE_CONFIG, type SocialFeedItem } from '../../data/site.config';
import { SOCIAL_FEED_KV_KEY } from '../../lib/zapier-feed';

export const prerender = false;

interface KVLike {
  get(key: string): Promise<string | null>;
}

export const GET: APIRoute = async ({ locals }) => {
  const kv = (locals as { runtime?: { env?: { AGROFISIKA_KV?: KVLike } } })?.runtime?.env
    ?.AGROFISIKA_KV;

  if (kv) {
    try {
      const raw = await kv.get(SOCIAL_FEED_KV_KEY);
      if (raw) {
        const items = JSON.parse(raw) as SocialFeedItem[];
        if (Array.isArray(items) && items.length > 0) {
          return new Response(JSON.stringify({ source: 'kv-live', items }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'public, max-age=120',
            },
          });
        }
      }
    } catch {
      // Fall through to seed items
    }
  }

  return new Response(
    JSON.stringify({
      source: 'seed',
      items: SITE_CONFIG.fallbackSocialFeed,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=120',
      },
    }
  );
};
