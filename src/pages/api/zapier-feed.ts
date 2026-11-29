import type { APIRoute } from 'astro';
import type { SocialFeedItem } from '../../data/site.config';
import {
  SOCIAL_FEED_KV_KEY,
  mergeZapierFeedItem,
  validateZapierPayload,
  verifyBearerToken,
} from '../../lib/zapier-feed';

export const prerender = false;

interface KVLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface CloudflareRuntimeEnv {
  ZAPIER_WEBHOOK_SECRET?: string;
  AGROFISIKA_KV?: KVLike;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv =
    ((locals as { runtime?: { env?: CloudflareRuntimeEnv } })?.runtime?.env) || {};
  const secret = runtimeEnv.ZAPIER_WEBHOOK_SECRET || import.meta.env.ZAPIER_WEBHOOK_SECRET;

  if (!verifyBearerToken(request.headers.get('authorization'), secret)) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Bearer token tidak valid.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const parsed = validateZapierPayload(body);
  if (!parsed.ok) {
    return new Response(JSON.stringify({ error: parsed.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const kv = runtimeEnv.AGROFISIKA_KV;
  if (!kv) {
    return new Response(
      JSON.stringify({
        ok: true,
        stored: false,
        note: 'Payload valid, tetapi binding AGROFISIKA_KV belum diaktifkan di Cloudflare Pages.',
        item: parsed.item,
      }),
      {
        status: 202,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const rawExisting = await kv.get(SOCIAL_FEED_KV_KEY);
  let existing: SocialFeedItem[] = [];
  if (rawExisting) {
    try {
      const arr = JSON.parse(rawExisting);
      if (Array.isArray(arr)) existing = arr;
    } catch {
      existing = [];
    }
  }

  const updated = mergeZapierFeedItem(existing, parsed.item);
  await kv.put(SOCIAL_FEED_KV_KEY, JSON.stringify(updated));

  return new Response(
    JSON.stringify({
      ok: true,
      stored: true,
      totalItems: updated.length,
      latest: parsed.item,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
