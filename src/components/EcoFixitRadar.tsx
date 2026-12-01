import React, { useEffect, useState } from 'react';
import {
  Search,
  Laptop,
  Smartphone,
  Cpu,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  Loader2,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import {
  ECOFIXIT_PRESETS,
  buildShopeeDirectAppUrl,
  matchCuratedFixit,
  type FixitCategory,
  type FixitSearchResult,
  type ShopeeRecommendation,
} from '../data/ecofixit-catalog';
import { buildWhatsAppUrl } from '../data/site.config';

export default function EcoFixitRadar() {
  const [category, setCategory] = useState<FixitCategory>('laptop');
  const [query, setQuery] = useState('HP EliteBook 845 G8 upgrade SSD 1TB');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FixitSearchResult>(() =>
    matchCuratedFixit('HP EliteBook 845 G8 upgrade SSD 1TB', 'laptop')
  );
  const [selectedPart, setSelectedPart] = useState<ShopeeRecommendation | null>(null);

  const runSearch = async (searchQuery: string, searchCategory: FixitCategory) => {
    const clean = searchQuery.trim();
    if (!clean) return;
    setLoading(true);
    setSelectedPart(null);

    try {
      const res = await fetch('/api/ecofixit-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, category: searchCategory }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as FixitSearchResult;
      setResult(data);
    } catch {
      setResult(matchCuratedFixit(clean, searchCategory));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    if (qParam && qParam.trim().length > 0) {
      const lower = qParam.toLowerCase();
      const inferred: FixitCategory =
        lower.includes('hp') && (lower.includes('layar') || lower.includes('lcd') || lower.includes('baterai'))
          ? 'smartphone'
          : lower.includes('esp32') || lower.includes('sensor') || lower.includes('irigasi')
            ? 'iot'
            : 'laptop';
      setCategory(inferred);
      setQuery(qParam);
      runSearch(qParam, inferred);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, category);
  };

  const activePart = selectedPart || result.recommendations[0];
  const waMessage = activePart
    ? [
        `Halo EcoFixit (Agrofisika), saya ingin konsultasi & nego perbaikan/upgrade:`,
        `• Perangkat / Kebutuhan: ${result.query}`,
        `• Kategori: ${result.category.toUpperCase()}`,
        `• Part Pilihan: ${activePart.name}`,
        `• Estimasi Harga Shopee: ${activePart.estimatedPrice} (${activePart.storeType})`,
        `Mohon informasi jadwal dan estimasi biaya jasanya.`,
      ].join('\n')
    : result.whatsappDraftMessage;

  return (
    <div className="space-y-8">
      {/* Search Console */}
      <div className="clean-card bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs text-forest">Pencarian Kompatibilitas &amp; Harga Shopee</p>
          <span className="font-mono text-xs font-medium text-ink">Lokasi Servis: Denpasar, Bali</span>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'laptop', label: 'Laptop (Windows, SSD, RAM, Keyboard)', icon: Laptop },
              { id: 'smartphone', label: 'Smartphone (Layar, Baterai, Charger)', icon: Smartphone },
              { id: 'iot', label: 'Komponen IoT & Irigasi', icon: Cpu },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-hairline bg-paper text-muted hover:border-ink/40 hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={200}
              placeholder="Ketik model perangkat & kebutuhan (contoh: HP EliteBook 845 G8 upgrade SSD 1TB)"
              className="w-full rounded-full border border-hairline bg-paper py-3 pl-11 pr-4 text-sm font-medium text-ink focus:border-ink focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="clean-btn bg-forest px-6 py-3 text-sm text-white hover:bg-ink shrink-0 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Cari Referensi</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Contoh cepat:</span>
          {ECOFIXIT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setCategory(preset.category);
                setQuery(preset.query);
                runSearch(preset.query, preset.category);
              }}
              className="rounded-full border border-hairline bg-paper px-3 py-1 text-xs font-medium text-ink/80 transition-colors hover:border-ink hover:bg-paper-alt cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Compatibility + Shopee Cards */}
        <div className="space-y-6 lg:col-span-8">
          <div className="clean-card bg-white p-6">
            <p className="font-mono text-xs text-forest">Spesifikasi Kompatibel</p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl text-ink">
              {result.deviceSummary}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink/85">
              {result.compatibleSpecs.map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-semibold tracking-tight sm:text-2xl text-ink">
                Referensi Produk &amp; Harga Shopee
              </h3>
              <a
                href={result.shopeeMallSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-forest underline underline-offset-4 hover:text-ink"
              >
                Lihat Semua Daftar Shopee ↗
              </a>
            </div>

            <div className="space-y-4">
              {result.recommendations.map((item, idx) => {
                const isSelected = activePart?.name === item.name;
                const directAppUrl = item.shopeeAppUrl || buildShopeeDirectAppUrl(item.shopeeKeyword);
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    className={`clean-card p-5 transition-colors ${
                      isSelected ? 'border-forest bg-forest-soft/40' : 'bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="max-w-lg">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-full bg-[#FFF1E6] px-2.5 py-0.5 font-medium text-[#C2410C]">
                            {item.storeType}
                          </span>
                          <span className="font-mono text-[11px] text-muted">{item.brand}</span>
                        </div>
                        <h4 className="mt-2 text-base font-bold text-ink">{item.name}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {item.compatibilityNote}
                        </p>
                      </div>

                      <div className="shrink-0 text-left sm:text-right">
                        <div className="font-mono text-sm font-semibold text-forest">
                          {item.estimatedPrice}
                        </div>
                        <div className="text-[11px] text-muted">Estimasi pasar resmi</div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                      <a
                        href={item.shopeeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="clean-btn bg-[#EA580C] px-4 py-2 text-xs text-white hover:bg-[#C2410C]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Cek Harga Shopee (Tanpa Login)</span>
                      </a>
                      <a
                        href={directAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="clean-btn border border-hairline bg-white px-4 py-2 text-xs text-ink hover:border-ink"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Buka App Shopee</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedPart(item)}
                        className={`clean-btn px-4 py-2 text-xs ${
                          isSelected
                            ? 'bg-ink text-white'
                            : 'border border-hairline bg-paper text-muted hover:text-ink'
                        }`}
                      >
                        {isSelected ? '✓ Dipilih untuk Nego' : 'Pilih Part Ini'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Anti-Scam + WhatsApp Nego */}
        <div className="space-y-6 lg:col-span-4">
          <div className="clean-card bg-paper-alt/70 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-forest" />
              <span>Panduan Hindari Barang Rekondisi</span>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
              {result.antiScamTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-forest">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="clean-card bg-white p-6">
            <p className="font-mono text-xs text-forest">Konsultasi &amp; Negosiasi Jasa</p>
            <h3 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl text-ink">
              Lanjut ke WhatsApp
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Anda bebas memesan komponen sendiri dari toko resmi Shopee lalu saya bantu pasangkan, atau konsultasikan dulu keluhan perangkat Anda.
            </p>

            <div className="mt-4 rounded-xl border border-hairline bg-paper p-3.5 text-[11px] leading-relaxed text-ink/85">
              <pre className="whitespace-pre-wrap font-sans">{waMessage}</pre>
            </div>

            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="clean-btn mt-4 w-full bg-ink py-3 text-sm text-white hover:bg-forest"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Nego &amp; Tanya Jadwal via WA</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
