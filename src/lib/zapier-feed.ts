import type { SocialFeedItem } from '../data/site.config';

export const SOCIAL_FEED_KV_KEY = 'social_feed_v1';
export const MAX_FEED_ITEMS = 12;

const ALLOWED_PLATFORMS = new Set<SocialFeedItem['platform']>([
  'youtube',
  'instagram',
  'facebook',
]);

export function verifyBearerToken(
  authHeader: string | null | undefined,
  expectedSecret: string | undefined
): boolean {
  if (!expectedSecret || expectedSecret.trim().length < 8) return false;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const provided = authHeader.slice('Bearer '.length).trim();
  if (provided.length !== expectedSecret.length) return false;

  // Constant-time string comparison
  let diff = 0;
  for (let i = 0; i < expectedSecret.length; i++) {
    diff |= provided.charCodeAt(i) ^ expectedSecret.charCodeAt(i);
  }
  return diff === 0;
}

export function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateZapierPayload(body: unknown): {
  ok: true;
  item: SocialFeedItem;
} | {
  ok: false;
  error: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Body JSON wajib berupa objek.' };
  }
  const obj = body as Record<string, unknown>;
  const platform = String(obj.platform || '').toLowerCase() as SocialFeedItem['platform'];

  if (!ALLOWED_PLATFORMS.has(platform)) {
    return { ok: false, error: 'Field "platform" wajib salah satu dari: youtube, instagram, facebook.' };
  }

  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 160) : '';
  if (title.length < 3) {
    return { ok: false, error: 'Field "title" minimal 3 karakter.' };
  }

  if (!isSafeHttpUrl(obj.url)) {
    return { ok: false, error: 'Field "url" wajib URL https:// atau http:// yang valid.' };
  }

  const excerpt =
    typeof obj.excerpt === 'string' && obj.excerpt.trim().length > 0
      ? obj.excerpt.trim().slice(0, 260)
      : `Unggahan terbaru dari kanal ${platform} Agrofisik.`;

  const publishedAt =
    typeof obj.publishedAt === 'string' && obj.publishedAt.trim().length > 0
      ? obj.publishedAt.trim().slice(0, 32)
      : new Date().toISOString().slice(0, 10);

  const id =
    typeof obj.id === 'string' && obj.id.trim().length > 0
      ? obj.id.trim().slice(0, 100)
      : `${platform}-${obj.url.trim()}`;

  const thumbnail = isSafeHttpUrl(obj.thumbnail) ? obj.thumbnail.trim() : undefined;
  const tag =
    typeof obj.tag === 'string' && obj.tag.trim().length > 0
      ? obj.tag.trim().slice(0, 32)
      : 'Agrofisik Update';

  return {
    ok: true,
    item: {
      id,
      platform,
      title,
      excerpt,
      url: obj.url.trim(),
      publishedAt,
      thumbnail,
      tag,
    },
  };
}

export function mergeZapierFeedItem(
  existing: SocialFeedItem[],
  incoming: SocialFeedItem
): SocialFeedItem[] {
  const deduped = existing.filter(
    (it) => it.id !== incoming.id && it.url !== incoming.url
  );
  return [incoming, ...deduped].slice(0, MAX_FEED_ITEMS);
}
