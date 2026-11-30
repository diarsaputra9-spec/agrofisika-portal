import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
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
    label: 'Tugas & Data — Konsultasi Tugas, SPSS/Excel & Animasi',
    sub: 'Penyelesaian tugas, olah data penelitian & pembuatan desain/animasi',
    href: '/?tab=data#workbench',
    tag: 'Layanan',
    icon: 'task',
  },
  {
    id: 'ecofixit',
    label: 'Servis & Shopee — Upgrade Laptop, Ponsel & Cek Harga Part',
    sub: 'Servis software/hardware & perbandingan harga toko resmi Shopee',
    href: '/?tab=fixit#workbench',
    tag: 'Layanan',
    icon: 'fixit',
  },
  {
    id: 'ecoonfield',
    label: 'Instalasi Sistem — Distribusi Air, Mist/Flow & Otomasi',
    sub: 'Konsultasi instalasi jaringan lapangan & estimasi kapasitas tandon',
    href: '/?tab=field#workbench',
    tag: 'Instalasi',
    icon: 'field',
  },
  {
    id: 'blueprint',
    label: 'Checklist Kalibrasi Lapangan — Desa Bhuana Giri',
    sub: 'Panduan lengkap 6 langkah verifikasi instalasi sistem',
    href: '/blueprint-bhuana-giri',
    tag: 'Studi',
    icon: 'field',
  },
  {
    id: 'ekofismartfarm',
    label: 'Ekofismartfarm — ekofismartfarm.vercel.app',
    sub: 'Buka langsung pratinjau sistem Smart Farm & Plant Factory',
    href: 'https://ekofismartfarm.vercel.app',
    tag: 'Web ↗',
    icon: 'rd',
  },
  {
    id: 'youtube-channel',
    label: 'YouTube Agrophysics — @agrophysics',
    sub: 'Video edukasi sains 3D & karya visual EcoStudio',
    href: 'https://www.youtube.com/@agrophysics',
    tag: 'YouTube ↗',
    icon: 'rd',
  },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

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
        aria-label="Menu cepat dan pencarian"
        className="flex items-center gap-1.5 rounded-full border border-hairline bg-white px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink cursor-pointer sm:px-3"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Cari</span>
        <kbd className="hidden font-mono text-[10px] text-muted sm:inline">⌘K</kbd>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-16 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi & Pencarian Cepat"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-hairline bg-paper px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik layanan (SPSS, Instalasi) atau tipe laptop (EliteBook 845 G8)..."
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

              <div className="max-h-[65vh] overflow-y-auto p-2 space-y-1">
                {trimmed.length >= 3 && (
                  <a
                    href={`/?q=${encodeURIComponent(trimmed)}#workbench`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-xl bg-forest-soft p-3 text-left transition-colors hover:bg-forest/15"
                  >
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        Cek harga Shopee untuk &ldquo;{trimmed}&rdquo;
                      </div>
                      <div className="text-xs text-muted">
                        Langsung jalankan di konsol Servis &amp; Shopee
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
          </div>,
          document.body
        )}
    </>
  );
}
