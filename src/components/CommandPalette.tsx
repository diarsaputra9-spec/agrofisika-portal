import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, Wrench, BarChart3, Droplets, Layers, X } from 'lucide-react';

interface QuickDestination {
  id: string;
  label: string;
  sub: string;
  href: string;
  tag: string;
  icon: 'task' | 'fixit' | 'field' | 'rd';
}

const DESTINATIONS: QuickDestination[] = [
  {
    id: 'ecofreetask',
    label: 'EcoFreeTask — Analisis Skripsi, SPSS, Excel & Animasi',
    sub: 'Pendampingan olah data penelitian & produksi animasi iklan produk',
    href: '/ecofreetask',
    tag: 'Layanan',
    icon: 'task',
  },
  {
    id: 'ecofixit',
    label: 'EcoFixit — Upgrade SSD, RAM, Keyboard & Servis HP',
    sub: 'Pencocokan spesifikasi perangkat & perbandingan harga Shopee resmi',
    href: '/ecofixit',
    tag: 'Shopee',
    icon: 'fixit',
  },
  {
    id: 'ecoonfield',
    label: 'EcoOnField — Konsultasi Irigasi Tetes & Mist/Flow',
    sub: 'Perancangan instalasi irigasi kebun & diskusi otomasi lapangan',
    href: '/ecoonfield',
    tag: 'Lapangan',
    icon: 'field',
  },
  {
    id: 'blueprint',
    label: 'Simulasi Irigasi Cabai 4 Are — Desa Bhuana Giri',
    sub: 'Kalkulator kuota air harian, 2 tandon & kalibrasi emiter lereng',
    href: '/blueprint-bhuana-giri',
    tag: 'Simulasi',
    icon: 'field',
  },
  {
    id: 'ekofismartfarm',
    label: 'Ekofismartfarm — ekofismartfarm.vercel.app',
    sub: 'Buka langsung website proyek Ekofismartfarm & Smart Farm',
    href: 'https://ekofismartfarm.vercel.app',
    tag: 'Website ↗',
    icon: 'rd',
  },
  {
    id: 'youtube-channel',
    label: 'YouTube Agrophysics — youtube.com/@agrophysics',
    sub: 'Tonton video edukasi sains 3D & karya EcoStudio di YouTube',
    href: 'https://www.youtube.com/@agrophysics',
    tag: 'YouTube ↗',
    icon: 'rd',
  },
  {
    id: 'instagram-profile',
    label: 'Instagram Agrofisika — @agrofisika.id',
    sub: 'Lihat reels & dokumentasi karya di Instagram',
    href: 'https://www.instagram.com/agrofisika.id/',
    tag: 'Instagram ↗',
    icon: 'rd',
  },
  {
    id: 'facebook-page',
    label: 'Facebook Agrophysics — Halaman Resmi',
    sub: 'Buka komunitas & unggahan Agrophysics di Facebook',
    href: 'https://www.facebook.com/profile.php?id=61596696404988',
    tag: 'Facebook ↗',
    icon: 'rd',
  },
  {
    id: 'karya',
    label: 'Etalase Karya — Jarvis, Ekofismartfarm & EcoStudio 3D',
    sub: 'Pratinjau proyek sistem otonom, smart farm & studio animasi',
    href: '/#karya',
    tag: 'Karya',
    icon: 'rd',
  },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const trimmed = query.trim();
  const filtered = DESTINATIONS.filter(
    (d) =>
      !trimmed ||
      d.label.toLowerCase().includes(trimmed.toLowerCase()) ||
      d.sub.toLowerCase().includes(trimmed.toLowerCase())
  );

  const renderIcon = (type: QuickDestination['icon']) => {
    switch (type) {
      case 'task':
        return <BarChart3 className="h-4 w-4 text-[#0F5C48]" />;
      case 'fixit':
        return <Wrench className="h-4 w-4 text-ink" />;
      case 'field':
        return <Droplets className="h-4 w-4 text-[#B45309]" />;
      default:
        return <Layers className="h-4 w-4 text-ink" />;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari layanan atau komponen"
        className="flex items-center gap-2 rounded-full border border-hairline bg-white px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink cursor-pointer"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Cari</span>
        <kbd className="hidden font-mono text-[10px] text-muted sm:inline">⌘K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian Cepat Agrofisika"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-hairline bg-paper px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari layanan (SPSS, Irigasi) atau tipe laptop (EliteBook 845 G8)..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="rounded-full p-1 text-muted hover:bg-paper-alt hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {trimmed.length >= 3 && (
                <a
                  href={`/ecofixit?q=${encodeURIComponent(trimmed)}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-forest-soft p-3 text-left transition-colors hover:bg-forest/15"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      Cari referensi Shopee untuk &ldquo;{trimmed}&rdquo;
                    </div>
                    <div className="text-xs text-muted">
                      Buka kecocokan spesifikasi &amp; daftar harga di EcoFixit
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
                </a>
              )}

              {filtered.map((item) => {
                const isExternal = item.href.startsWith('http');
                return (
                <a
                  key={item.id}
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-xl p-2.5 transition-colors hover:bg-paper"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-paper">
                      {renderIcon(item.icon)}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-ink">{item.label}</div>
                      <div className="text-xs text-muted">{item.sub}</div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-paper-alt px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    {item.tag}
                  </span>
                </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
