import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  PanelLeft,
  X,
  BarChart3,
  Wrench,
  Settings2,
  Layers,
  MapPin,
  ArrowUpRight,
} from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppUrl } from '../data/site.config';
import { YouTubeLogo, InstagramLogo, FacebookLogo, WhatsAppLogo } from './SocialIcons';

type WorkbenchTab = 'data' | 'fixit' | 'field';

export default function QuickSidebar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const jumpToWorkbench = (tab: WorkbenchTab) => {
    setDrawerOpen(false);
    if (window.location.pathname === '/') {
      window.dispatchEvent(new CustomEvent('agrofisika:switch-tab', { detail: tab }));
      const el = document.getElementById('workbench');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.href = `/?tab=${tab}#workbench`;
    }
  };

  const waUrl = buildWhatsAppUrl(
    'Halo Agrofisika, saya mengunjungi website Anda dan ingin berkonsultasi.'
  );

  return (
    <>
      {/* Header Trigger Button (Compact, Unobtrusive) */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label="Buka panel navigasi samping"
        aria-expanded={drawerOpen}
        className="flex items-center justify-center rounded-lg border border-hairline bg-white/85 p-1.5 text-muted transition-colors hover:border-ink/40 hover:text-ink cursor-pointer shrink-0"
      >
        <PanelLeft className="h-4 w-4" />
      </button>

      {/* Portal floating dock & slide-over drawer to document.body so header backdrop-blur never traps fixed positioning */}
      {mounted &&
        createPortal(
          <>
            {/* Desktop Floating Soft Glass Dock (2xl+ only — zero layout shift!) */}
            <aside
              aria-label="Navigasi Cepat Samping"
              className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1.5 rounded-2xl border border-[#DDD5C7] bg-[#FAF7F2]/90 p-2 shadow-[0_12px_32px_-12px_rgba(24,22,20,0.14)] backdrop-blur-md 2xl:flex"
            >
              <button
                type="button"
                onClick={() => jumpToWorkbench('data')}
                title="Tugas & Analisis Data"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#E6EFEA] hover:text-[#2E5741] cursor-pointer"
              >
                <BarChart3 className="h-4 w-4" />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Tugas &amp; Data
                </span>
              </button>

              <button
                type="button"
                onClick={() => jumpToWorkbench('fixit')}
                title="Servis & Cek Harga Shopee"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#E6EDF3] hover:text-[#32556E] cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Servis &amp; Shopee
                </span>
              </button>

              <button
                type="button"
                onClick={() => jumpToWorkbench('field')}
                title="Instalasi Sistem & Otomasi"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#F3EAE5] hover:text-[#8C4B36] cursor-pointer"
              >
                <Settings2 className="h-4 w-4" />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Instalasi Sistem
                </span>
              </button>

              <a
                href="/#karya"
                title="Rekam Jejak Proyek"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#EDE8DD] hover:text-ink"
              >
                <Layers className="h-4 w-4" />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Rekam Proyek
                </span>
              </a>

              <div className="my-0.5 h-px w-full bg-[#E2DACB]" />

              <a
                href="https://www.youtube.com/@agrophysics"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Agrophysics"
                title="YouTube @agrophysics"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#F5E8E6] hover:text-[#B33A2E]"
              >
                <YouTubeLogo className="h-4 w-4" />
              </a>

              <a
                href="https://www.instagram.com/agrofisika.id/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Agrofisika"
                title="Instagram @agrofisika.id"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#F4EAEB] hover:text-[#9E425A]"
              >
                <InstagramLogo className="h-4 w-4" />
              </a>

              <a
                href="https://www.facebook.com/profile.php?id=61596696404988"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Agrophysics"
                title="Facebook Agrophysics"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-[#E7EEF5] hover:text-[#2D5480]"
              >
                <FacebookLogo className="h-4 w-4" />
              </a>
            </aside>

            {/* Slide-Over Calm Sidebar Drawer (Full-Viewport Portal) */}
            {drawerOpen && (
              <div
                className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-xs"
                role="dialog"
                aria-modal="true"
                aria-label="Menu Samping Agrofisika"
                onClick={() => setDrawerOpen(false)}
              >
                <div
                  className="flex h-dvh w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r border-[#DDD5C7] bg-[#F7F4EC] p-5 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#E3DCCF] pb-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#16634D] font-mono text-[11px] font-semibold text-white">
                          AF
                        </span>
                        <span className="text-xs font-bold tracking-[0.14em] text-ink">AGROFISIKA</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label="Tutup menu"
                        className="rounded-lg p-1 text-muted hover:bg-[#EAE4D7] hover:text-ink cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 rounded-lg bg-[#EDE8DC] px-3 py-2 text-xs font-medium text-ink/85">
                      <MapPin className="h-3.5 w-3.5 text-[#2E5741]" />
                      <span>{SITE_CONFIG.location}</span>
                    </div>

                    <div className="mt-5">
                      <div className="px-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                        Konsol Layanan
                      </div>
                      <div className="mt-2 space-y-1">
                        <button
                          type="button"
                          onClick={() => jumpToWorkbench('data')}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink transition-colors hover:bg-[#E5EEE8] cursor-pointer"
                        >
                          <BarChart3 className="h-4 w-4 text-[#2E5741]" />
                          <span>Tugas &amp; Analisis Data</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToWorkbench('fixit')}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink transition-colors hover:bg-[#E6EEF4] cursor-pointer"
                        >
                          <Wrench className="h-4 w-4 text-[#32556E]" />
                          <span>Servis Laptop/HP &amp; Shopee</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToWorkbench('field')}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink transition-colors hover:bg-[#F3EAE5] cursor-pointer"
                        >
                          <Settings2 className="h-4 w-4 text-[#8C4B36]" />
                          <span>Instalasi Sistem &amp; Otomasi</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="px-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                        Proyek &amp; Halaman
                      </div>
                      <div className="mt-2 space-y-1 text-xs font-medium text-muted">
                        <a
                          href="https://ekofismartfarm.vercel.app"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-[#EAE4D7] hover:text-ink"
                        >
                          <span>Ekofismartfarm</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href="/blueprint-bhuana-giri"
                          onClick={() => setDrawerOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-[#EAE4D7] hover:text-ink"
                        >
                          <span>Panduan Instalasi Bhuana Giri</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href="/#karya"
                          onClick={() => setDrawerOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-[#EAE4D7] hover:text-ink"
                        >
                          <span>Rekam Jejak Karya</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Channels with Official Logos */}
                  <div className="mt-6 border-t border-[#E3DCCF] pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <a
                        href="https://www.youtube.com/@agrophysics"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube"
                        className="flex flex-1 items-center justify-center rounded-xl border border-[#DCD4C6] bg-white py-2 text-muted transition-colors hover:text-[#B33A2E]"
                      >
                        <YouTubeLogo className="h-4 w-4" />
                      </a>
                      <a
                        href="https://www.instagram.com/agrofisika.id/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="flex flex-1 items-center justify-center rounded-xl border border-[#DCD4C6] bg-white py-2 text-muted transition-colors hover:text-[#9E425A]"
                      >
                        <InstagramLogo className="h-4 w-4" />
                      </a>
                      <a
                        href="https://www.facebook.com/profile.php?id=61596696404988"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Facebook"
                        className="flex flex-1 items-center justify-center rounded-xl border border-[#DCD4C6] bg-white py-2 text-muted transition-colors hover:text-[#2D5480]"
                      >
                        <FacebookLogo className="h-4 w-4" />
                      </a>
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-btn w-full bg-ink py-2.5 text-xs text-paper hover:bg-forest"
                    >
                      <WhatsAppLogo className="h-3.5 w-3.5" />
                      <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>,
          document.body
        )}
    </>
  );
}
