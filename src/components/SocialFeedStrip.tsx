import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Radio, Youtube, Instagram, Facebook } from 'lucide-react';
import type { SocialFeedItem } from '../data/site.config';
import { SITE_CONFIG } from '../data/site.config';

export default function SocialFeedStrip() {
  const [items, setItems] = useState<SocialFeedItem[]>(SITE_CONFIG.fallbackSocialFeed);
  const [filter, setFilter] = useState<'all' | 'youtube' | 'instagram' | 'facebook'>('all');
  const [sourceMode, setSourceMode] = useState<'seed' | 'kv-live'>('seed');

  useEffect(() => {
    let active = true;
    fetch('/api/social-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.items) || data.items.length === 0) return;
        setItems(data.items);
        setSourceMode(data.source === 'kv-live' ? 'kv-live' : 'seed');
      })
      .catch(() => {
        // Keep graceful fallback items
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = items.filter((it) => filter === 'all' || it.platform === filter);

  const platformBadge = (platform: SocialFeedItem['platform']) => {
    if (platform === 'youtube') {
      return { label: 'YouTube', bg: 'bg-red-100 text-red-800', icon: <Youtube className="h-3.5 w-3.5" /> };
    }
    if (platform === 'instagram') {
      return { label: 'Instagram', bg: 'bg-orange-100 text-orange-800', icon: <Instagram className="h-3.5 w-3.5" /> };
    }
    return { label: 'Facebook', bg: 'bg-blue-100 text-blue-800', icon: <Facebook className="h-3.5 w-3.5" /> };
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="tactile-badge bg-red-100 text-red-900">
            <Radio className="h-3.5 w-3.5 text-[#DC2626]" />
            <span>
              {sourceMode === 'kv-live' ? 'Zapier Auto-Sync Aktif (Live KV)' : 'Zapier Auto-Sync Siap · Feed Agrofisik'}
            </span>
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Update Terbaru dari Kanal <span className="marker-underline">Agrofisik</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'youtube', 'instagram', 'facebook'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full border-[1.5px] border-ink px-3.5 py-1.5 text-xs font-extrabold capitalize transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-ink text-white shadow-[0_2px_0_#52525B]'
                  : 'bg-white text-ink shadow-[0_2px_0_#141413] hover:bg-amber-100'
              }`}
            >
              {tab === 'all' ? 'Semua Kanal' : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {visible.map((item) => {
          const badge = platformBadge(item.platform);
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-card tactile-card-interactive flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border border-ink px-2.5 py-0.5 text-[11px] font-extrabold ${badge.bg}`}
                  >
                    {badge.icon}
                    {badge.label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-zinc-500">
                    {item.publishedAt}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display text-lg font-extrabold leading-snug text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.excerpt}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs font-extrabold text-ink">
                <span className="font-mono text-[11px] text-[#0D7A5F]">#{item.tag}</span>
                <span className="inline-flex items-center gap-1">
                  Buka Post <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
