import React, { useState } from 'react';
import { ArrowUpRight, Search, CheckCircle2 } from 'lucide-react';
import { buildShopeeMallSearchUrl } from '../data/ecofixit-catalog';

type TabId = 'ecoonfield' | 'ecofixit' | 'ecofreetask';

export default function HeroPortalSwitcher() {
  const [activeTab, setActiveTab] = useState<TabId>('ecoonfield');
  const [quickDevice, setQuickDevice] = useState('HP EliteBook 845 G8 upgrade SSD 1TB');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickDevice.trim();
    window.location.href = q ? `/ecofixit?q=${encodeURIComponent(q)}` : '/ecofixit';
  };

  return (
    <div className="hairline-card overflow-hidden bg-white shadow-[0_18px_48px_-24px_rgba(20,20,19,0.18)]">
      {/* Hallmark Segmented Pill Switcher */}
      <div className="flex items-center gap-1 border-b border-hairline bg-paper px-3 py-2.5">
        {(
          [
            { id: 'ecoonfield', label: 'EcoOnField' },
            { id: 'ecofixit', label: 'EcoFixit × Shopee' },
            { id: 'ecofreetask', label: 'EcoFreeTask' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-ink text-paper shadow-xs'
                  : 'text-muted hover:bg-paper-alt hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: EcoOnField Live Photo + Metrics */}
      {activeTab === 'ecoonfield' && (
        <div>
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper-alt">
            <img
              src="/images/hero-drip-irrigation.jpg"
              alt="Instalasi irigasi tetes cabai berlatar Gunung Agung Bali"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-3 left-3 rounded-full bg-obsidian/80 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-xs">
              Desa Bhuana Giri · 851 mdpl · 864 Tanaman
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-sm">
                <h3 className="font-editorial text-2xl text-ink">
                  Simulasi Irigasi Tetes 2 Tandon
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Uji langsung kebutuhan air harian, kapasitas tandon, dan keseragaman debit emiter untuk lahan miring.
                </p>
              </div>
              <a
                href="/blueprint-bhuana-giri"
                className="editorial-btn bg-forest px-4 py-2 text-xs text-white hover:bg-ink"
              >
                <span>Buka Simulasi</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: EcoFixit Real Photo + Live Shopee Lookup */}
      {activeTab === 'ecofixit' && (
        <div>
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper-alt">
            <img
              src="/images/portal-ecofixit.jpg"
              alt="Meja kerja upgrade SSD NVMe dan RAM laptop"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-3 left-3 rounded-full bg-obsidian/80 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-xs">
              Cek Kompatibilitas &amp; Harga Resmi Shopee
            </div>
          </div>
          <div className="p-5 sm:p-6 space-y-3.5">
            <form onSubmit={handleQuickSearch} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={quickDevice}
                  onChange={(e) => setQuickDevice(e.target.value)}
                  aria-label="Ketik model laptop atau HP"
                  className="w-full rounded-full border border-hairline bg-paper py-2 pl-8 pr-3 text-xs font-medium text-ink focus:border-ink focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="editorial-btn bg-ink px-4 py-2 text-xs text-paper hover:bg-forest shrink-0"
              >
                <span>Cek di EcoFixit</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-between border-t border-hairline pt-3 text-xs">
              <span className="text-muted">Lexar NM620 / Samsung 980 1TB</span>
              <a
                href={buildShopeeMallSearchUrl(quickDevice)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-forest underline underline-offset-4 hover:text-ink"
              >
                Lihat Harga Shopee ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: EcoFreeTask Live Academic & Studio Table Preview */}
      {activeTab === 'ecofreetask' && (
        <div>
          <div className="border-b border-hairline bg-paper p-5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted">
              <span>CONTOH OUTPUT · ANOVA RAK FAKTORIAL</span>
              <span className="text-forest font-semibold">KK = 6,42%</span>
            </div>
            <div className="mt-3 overflow-hidden rounded-lg border border-hairline bg-white">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="border-b border-hairline bg-paper-alt/60 text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">Perlakuan</th>
                    <th className="px-3 py-2 font-medium text-right">Rataan</th>
                    <th className="px-3 py-2 font-medium text-right">DMRT 5%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline/70 text-ink">
                  <tr>
                    <td className="px-3 py-2">T2 × P3 (Optimal)</td>
                    <td className="px-3 py-2 text-right font-semibold">842,6</td>
                    <td className="px-3 py-2 text-right text-forest font-semibold">a</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">T2 × P2</td>
                    <td className="px-3 py-2 text-right">791,4</td>
                    <td className="px-3 py-2 text-right">ab</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">T1 × P1 (Kontrol)</td>
                    <td className="px-3 py-2 text-right">648,2</td>
                    <td className="px-3 py-2 text-right text-muted">c</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 text-xs text-muted">
                <div className="flex items-center gap-1.5 text-ink font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-forest" />
                  <span>Olah Data SPSS &amp; Excel · Pendampingan Skripsi · Animasi Produk</span>
                </div>
                <p>Tabel rapi siap Bab IV, workbook ber-rumus, serta jasa desain &amp; animasi iklan.</p>
              </div>
              <a
                href="/ecofreetask"
                className="editorial-btn bg-ink px-4 py-2 text-xs text-paper hover:bg-forest"
              >
                <span>Susun Brief</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
