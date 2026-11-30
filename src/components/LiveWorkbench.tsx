import React, { useEffect, useMemo, useState } from 'react';
import {
  Wrench,
  BarChart3,
  Settings2,
  Search,
  ExternalLink,
  ShoppingBag,
  MessageCircle,
  Send,
  Sliders,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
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

type WorkbenchTab = 'data' | 'fixit' | 'field';

const DATA_SCOPES = [
  'Bantuan Tugas & Konsultasi Karya Ilmiah',
  'Analisis Data SPSS & Microsoft Excel',
  'Desain Visual & Animasi Promosi Produk',
  'Konsultasi Kebutuhan Lainnya (Fleksibel)',
] as const;

const INSTALL_MODES = [
  { id: 'ringan', label: 'Skala Kecil / Kebun', ml: 350 },
  { id: 'standar', label: 'Intensif / Produksi', ml: 550 },
  { id: 'maksimal', label: 'Kebutuhan Puncak', ml: 650 },
] as const;

export default function LiveWorkbench({ initialTab = 'data' }: { initialTab?: WorkbenchTab }) {
  const [tab, setTab] = useState<WorkbenchTab>(initialTab);

  // --- TAB 1: TUGAS, ANALISIS DATA & KREATIF ---
  const [scope, setScope] = useState<string>(DATA_SCOPES[0]);
  const [topic, setTopic] = useState('');
  const [deadline, setDeadline] = useState('');

  // --- TAB 2: SERVIS PERANGKAT & CEK HARGA SHOPEE ---
  const [category, setCategory] = useState<FixitCategory>('laptop');
  const [query, setQuery] = useState('HP EliteBook 845 G8 upgrade SSD 1TB');
  const [loading, setLoading] = useState(false);
  const [fixitResult, setFixitResult] = useState<FixitSearchResult>(() =>
    matchCuratedFixit('HP EliteBook 845 G8 upgrade SSD 1TB', 'laptop')
  );
  const [selectedPart, setSelectedPart] = useState<ShopeeRecommendation | null>(null);

  // --- TAB 3: INSTALASI SISTEM & OTOMASI ---
  const [luasAre, setLuasAre] = useState(4);
  const [modeIdx, setModeIdx] = useState(1);
  const [emiterType, setEmiterType] = useState<'pc' | 'non-pc'>('pc');
  const [emiterRate, setEmiterRate] = useState<2 | 4>(2);

  const runFixitSearch = async (q: string, cat: FixitCategory) => {
    const clean = q.trim();
    if (!clean) return;
    setLoading(true);
    setSelectedPart(null);
    try {
      const res = await fetch('/api/ecofixit-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, category: cat }),
      });
      if (!res.ok) throw new Error('fallback');
      setFixitResult((await res.json()) as FixitSearchResult);
    } catch {
      setFixitResult(matchCuratedFixit(clean, cat));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('tab');
    if (t === 'data' || t === 'field' || t === 'fixit') {
      setTab(t);
    }
    const qParam = params.get('q');
    if (qParam && qParam.trim()) {
      setTab('fixit');
      setQuery(qParam);
      runFixitSearch(qParam, 'laptop');
    }

    const onSwitchTab = (e: Event) => {
      const detail = (e as CustomEvent<WorkbenchTab>).detail;
      if (detail === 'data' || detail === 'fixit' || detail === 'field') {
        setTab(detail);
      }
    };
    window.addEventListener('agrofisika:switch-tab', onSwitchTab);
    return () => window.removeEventListener('agrofisika:switch-tab', onSwitchTab);
  }, []);

  const dataWaUrl = buildWhatsAppUrl(
    `Halo Agrofisika, saya ingin konsultasi bantuan:\n• Kebutuhan: ${scope}\n• Detail Tugas / Data / Produk: ${topic.trim() || '(dijelaskan di chat)'}\n• Target Waktu: ${deadline.trim() || 'Fleksibel'}`
  );

  const activePart = selectedPart || fixitResult.recommendations[0];
  const fixitWaUrl = buildWhatsAppUrl(
    activePart
      ? `Halo EcoFixit (Agrofisika), saya ingin konsultasi servis/upgrade:\n• Perangkat: ${fixitResult.query}\n• Referensi Komponen Shopee: ${activePart.name} (${activePart.estimatedPrice})\nMohon info jadwal & estimasi jasanya.`
      : fixitResult.whatsappDraftMessage
  );

  const installCalc = useMemo(() => {
    const m = INSTALL_MODES[modeIdx];
    const points = Math.round(luasAre * 216);
    const liters = Math.round((points * m.ml) / 1000);
    const mins = Math.max(5, Math.round((liters / (points * emiterRate)) * 60));
    const tankA = Math.max(500, Math.ceil((liters * 1.2) / 250) * 250);
    const tankB = Math.max(250, Math.ceil((liters * 0.35) / 100) * 100);
    const eu = emiterType === 'pc' ? 93.4 : 74.8;
    return { points, liters, mins, tankA, tankB, eu, modeLabel: m.label };
  }, [luasAre, modeIdx, emiterType, emiterRate]);

  const installWaUrl = buildWhatsAppUrl(
    `Halo EcoOnField (Agrofisika), saya ingin konsultasi instalasi sistem:\n• Area Instalasi: ${luasAre} Are (~${installCalc.points} titik distribusi)\n• Mode Kebutuhan: ${installCalc.modeLabel} · Output ${emiterType.toUpperCase()} ${emiterRate} L/j\n• Estimasi Kapasitas Harian: ${installCalc.liters} L (~${installCalc.mins} mnt)\nMohon informasi konsultasi instalasi / mist-flow / otomasi.`
  );

  const tabConfigs = [
    {
      id: 'data' as const,
      label: 'Tugas & Data',
      icon: BarChart3,
      activeClass: 'border-[#B9D9CA] bg-[#EBF5F0] text-[#145541]',
      iconActive: 'text-[#16634D]',
    },
    {
      id: 'fixit' as const,
      label: 'Servis & Shopee',
      icon: Wrench,
      activeClass: 'border-[#BDD3E4] bg-[#ECF3F9] text-[#1A4E73]',
      iconActive: 'text-[#1D5B84]',
    },
    {
      id: 'field' as const,
      label: 'Instalasi Sistem',
      icon: Settings2,
      activeClass: 'border-[#E2CCA9] bg-[#FAF2E5] text-[#784818]',
      iconActive: 'text-[#8A5620]',
    },
  ];

  return (
    <div className="hairline-card overflow-hidden bg-white/95 shadow-[0_22px_54px_-24px_rgba(20,42,35,0.16)]">
      {/* Soft Pastel Tab Switcher (Inspired by Agrophysics Banner Pills) */}
      <div
        role="tablist"
        aria-label="Pilih Layanan Agrofisika"
        className="grid grid-cols-[0.88fr_1.06fr_1.06fr] gap-1 border-b border-hairline bg-[#F3F5F2]/90 p-1 sm:grid-cols-3 sm:gap-1.5 sm:p-1.5"
      >
        {tabConfigs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex min-w-0 items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-[10.5px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer sm:gap-1.5 sm:px-3 sm:py-2.5 sm:text-sm ${
                active
                  ? `${item.activeClass} shadow-[0_2px_10px_-4px_rgba(20,40,32,0.12)]`
                  : 'border-transparent text-muted hover:bg-white/70 hover:text-ink'
              }`}
            >
              <Icon className={`h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5 ${active ? item.iconActive : 'text-muted'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          PANEL 1: TUGAS, ANALISIS DATA & ANIMASI (SOFT MINT-SAGE ATMOSPHERE)
          ==================================================================== */}
      {tab === 'data' && (
        <div
          role="tabpanel"
          className="relative overflow-hidden bg-gradient-to-br from-[#F4FAF7]/90 via-white to-[#F9FBF9] p-4 sm:p-6"
        >
          {/* Soft Aesthetic Sine/Distribution Illustration Watermark */}
          <svg
            viewBox="0 0 360 120"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-4 h-36 w-80 opacity-45"
          >
            <path
              d="M0 95 C 70 95, 95 22, 165 22 C 235 22, 260 95, 360 95"
              stroke="#86C5AE"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M20 102 C 95 102, 125 38, 185 38 C 245 38, 275 102, 355 102"
              stroke="#5BA88D"
              strokeWidth="1.75"
              opacity="0.65"
            />
            <circle cx="165" cy="22" r="4" fill="#16634D" opacity="0.4" />
            <circle cx="185" cy="38" r="3.5" fill="#1D5B84" opacity="0.35" />
          </svg>

          <div className="relative mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-ink sm:text-base">
                Penyelesaian Tugas, Konsultasi Analisis Data (SPSS/Excel) &amp; Desain/Animasi
              </h2>
              <p className="text-xs text-muted">
                Pilih jenis bantuan yang Anda perlukan, tulis gambaran singkatnya, lalu diskusikan langsung via WhatsApp.
              </p>
            </div>
          </div>

          <div className="relative grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="grid gap-2 sm:grid-cols-2">
                {DATA_SCOPES.map((s) => {
                  const active = scope === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setScope(s)}
                      className={`flex items-start gap-2 rounded-xl border p-3 text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-[#8FC4B0] bg-[#E8F4EE] font-semibold text-[#134636] shadow-2xs'
                          : 'border-hairline bg-white/85 text-muted hover:border-[#B6CEC3] hover:text-ink'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? 'text-[#16634D]' : 'text-hairline'}`}
                      />
                      <span>{s}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  aria-label="Detail tugas, olah data, atau desain"
                  placeholder="Topik tugas, olah data, atau produk..."
                  className="w-full rounded-xl border border-hairline bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:border-[#16634D] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  aria-label="Target selesai"
                  placeholder="Target selesai (mis. 3 hari lagi)"
                  className="w-full rounded-xl border border-hairline bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:border-[#16634D] focus:bg-white focus:outline-none"
                />
              </div>

              <a
                href={dataWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn w-full bg-[#16634D] py-3 text-xs text-white hover:bg-[#114D3B] sm:text-sm"
              >
                <Send className="h-4 w-4" />
                <span>Konsultasi Tugas / Olah Data via WhatsApp</span>
              </a>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#D4E5DC] bg-[#F2F8F5]/85 p-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                  <span>CONTOH HASIL OLAH DATA</span>
                  <span className="font-semibold text-[#16634D]">SPSS &amp; Excel</span>
                </div>
                <div className="mt-2.5 overflow-hidden rounded-lg border border-[#D4E5DC] bg-white">
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="border-b border-[#E3EEE8] bg-[#F5FAF7] text-muted">
                      <tr>
                        <th className="px-3 py-1.5 font-medium">Perlakuan</th>
                        <th className="px-3 py-1.5 text-right font-medium">Rataan</th>
                        <th className="px-3 py-1.5 text-right font-medium">Notasi 5%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBF3EE] text-ink">
                      <tr>
                        <td className="px-3 py-1.5">Perlakuan Optimal</td>
                        <td className="px-3 py-1.5 text-right font-semibold">842,6</td>
                        <td className="px-3 py-1.5 text-right font-semibold text-[#16634D]">a</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-1.5">Perlakuan Menengah</td>
                        <td className="px-3 py-1.5 text-right">791,4</td>
                        <td className="px-3 py-1.5 text-right">ab</td>
                      </tr>
                      <tr>
                        <td className="px-3 py-1.5">Kontrol</td>
                        <td className="px-3 py-1.5 text-right">648,2</td>
                        <td className="px-3 py-1.5 text-right text-muted">c</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 pt-2">
                {['ANOVA / Uji Lanjut', 'Regresi & Korelasi', 'Excel Ber-rumus', 'Desain & Iklan 3D'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-[#D4E5DC] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#3E594E]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          PANEL 2: SERVIS & SHOPEE (SOFT ICE-SLATE ATMOSPHERE)
          ==================================================================== */}
      {tab === 'fixit' && (
        <div
          role="tabpanel"
          className="relative overflow-hidden bg-gradient-to-br from-[#F3F8FC]/95 via-white to-[#F9FBFC] p-4 sm:p-6"
        >
          {/* Soft Precision Circuit Contour Illustration Watermark */}
          <svg
            viewBox="0 0 320 120"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-2 h-32 w-72 opacity-40"
          >
            <path d="M40 20 H150 L175 45 H290" stroke="#8CB4D2" strokeWidth="1.5" />
            <path d="M90 10 H185 L215 40 H310" stroke="#A6C6DF" strokeWidth="1.25" strokeDasharray="3 3" />
            <rect x="142" y="37" width="16" height="16" rx="4" stroke="#5A8EB6" strokeWidth="1.5" />
            <circle cx="40" cy="20" r="3" fill="#1D5B84" opacity="0.4" />
          </svg>

          <div className="relative mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-ink sm:text-base">
                Servis Laptop &amp; HP, Instalasi Software, serta Cek Harga Komponen Shopee
              </h2>
              <p className="text-xs text-muted">
                Ketik seri perangkat Anda untuk melihat komponen yang cocok beserta perbandingan harga toko resmi di Shopee.
              </p>
            </div>
            <span className="rounded-full border border-[#C9DBE9] bg-[#EDF4FA] px-3 py-1 font-mono text-[11px] font-medium text-[#1D5B84]">
              Lokasi Servis: Denpasar, Bali
            </span>
          </div>

          <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'laptop', label: 'Laptop (SSD/RAM/Windows)' },
                  { id: 'smartphone', label: 'HP (Layar/Baterai)' },
                  { id: 'iot', label: 'Komponen Otomasi' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    category === c.id
                      ? 'bg-[#1D5B84] text-white'
                      : 'border border-hairline bg-white text-muted hover:text-ink'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ECOFIXIT_PRESETS.slice(0, 3).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCategory(preset.category);
                    setQuery(preset.query);
                    runFixitSearch(preset.query, preset.category);
                  }}
                  className="rounded-full border border-[#D3E1EC] bg-[#F4F8FB] px-2.5 py-0.5 text-[11px] text-[#3E5E75] hover:border-[#1D5B84] hover:text-[#1D5B84] cursor-pointer"
                >
                  {preset.label.replace('HP EliteBook 845 G8 — ', '845 G8 ')}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runFixitSearch(query, category);
            }}
            className="relative mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={200}
                aria-label="Ketik model laptop, ponsel, atau komponen"
                placeholder="Contoh: HP EliteBook 845 G8 upgrade SSD 1TB"
                className="w-full rounded-xl border border-hairline bg-white py-2.5 pl-10 pr-3 text-sm font-medium text-ink focus:border-[#1D5B84] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="editorial-btn shrink-0 bg-[#1D5B84] px-5 py-2.5 text-xs text-white hover:bg-[#154565] disabled:opacity-60 sm:text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memeriksa</span>
                </>
              ) : (
                <span>Cek Harga Shopee</span>
              )}
            </button>
          </form>

          <div className="relative mt-5 grid gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-[#D4E2EE] bg-[#F2F7FB]/90 p-4 lg:col-span-5">
              <div>
                <div className="font-mono text-[11px] text-[#1D5B84]">SPESIFIKASI COCOK</div>
                <h3 className="mt-1 font-editorial text-2xl leading-snug text-ink">
                  {fixitResult.deviceSummary}
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink/85">
                  {fixitResult.compatibleSpecs.slice(0, 3).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5B84]" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-[#DCE7F0] pt-3">
                <a
                  href={fixitWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn w-full bg-ink py-2.5 text-xs text-paper hover:bg-[#1D5B84]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Nego Jasa Servis / Pasang via WA</span>
                </a>
              </div>
            </div>

            <div className="space-y-2.5 lg:col-span-7">
              {fixitResult.recommendations.slice(0, 3).map((item, idx) => {
                const isSelected = activePart?.name === item.name;
                const appUrl = item.shopeeAppUrl || buildShopeeDirectAppUrl(item.shopeeKeyword);
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    onClick={() => setSelectedPart(item)}
                    className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#84AFCF] bg-[#EEF5FA]'
                        : 'border-hairline bg-white hover:border-[#B5CDDF]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="rounded-full bg-[#F7ECE6] px-2 py-0.5 font-medium text-[#9E4B31]">
                            {item.storeType}
                          </span>
                          <span className="truncate font-mono text-muted">{item.brand}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-ink">{item.name}</div>
                      </div>
                      <div className="shrink-0 font-mono text-xs font-semibold text-[#16634D]">
                        {item.estimatedPrice}
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <a
                        href={item.shopeeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-[#AD5438] px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#8E432B]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Cek Shopee (Tanpa Login)</span>
                      </a>
                      <a
                        href={appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-white px-3 py-1 text-[11px] font-medium text-ink hover:border-ink"
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>App Shopee</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          PANEL 3: INSTALASI SISTEM & OTOMASI (SOFT WARM SAND-APRICOT ATMOSPHERE)
          ==================================================================== */}
      {tab === 'field' && (
        <div
          role="tabpanel"
          className="relative overflow-hidden bg-gradient-to-br from-[#FBF6EC]/95 via-white to-[#FCFBF8] p-4 sm:p-6"
        >
          {/* Soft Hydraulic Wave & Dual-Tank Contour Watermark */}
          <svg
            viewBox="0 0 340 120"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-2 h-32 w-72 opacity-45"
          >
            <path
              d="M10 45 Q 85 15, 160 45 T 310 45"
              stroke="#D8B37C"
              strokeWidth="1.5"
            />
            <path
              d="M10 68 Q 85 38, 160 68 T 310 68"
              stroke="#C99B63"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
            <circle cx="160" cy="45" r="3.5" fill="#8A5620" opacity="0.35" />
          </svg>

          <div className="relative mb-4">
            <h2 className="text-sm font-bold text-ink sm:text-base">
              Konsultasi Instalasi Sistem Distribusi Air, Mist/Flow &amp; Perangkat Otomasi
            </h2>
            <p className="text-xs text-muted">
              Hitung cepat estimasi titik distribusi, kapasitas tandon, dan kebutuhan aliran untuk rencana instalasi Anda.
            </p>
          </div>

          <div className="relative grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/90 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <label htmlFor="wb-luas" className="flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5 text-[#8A5620]" />
                    <span>Luas Area Instalasi</span>
                  </label>
                  <span className="font-mono text-[#8A5620]">
                    {luasAre} Are ({luasAre * 100} m²)
                  </span>
                </div>
                <input
                  id="wb-luas"
                  type="range"
                  min={1}
                  max={20}
                  value={luasAre}
                  onChange={(e) => setLuasAre(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#8A5620] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {INSTALL_MODES.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModeIdx(idx)}
                    className={`rounded-lg border px-1.5 py-2 text-[11px] font-medium cursor-pointer sm:text-xs ${
                      modeIdx === idx
                        ? 'border-[#C99B63] bg-[#F7EBD9] font-semibold text-[#693F14]'
                        : 'border-hairline bg-white text-muted hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex gap-1">
                  {(['pc', 'non-pc'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setEmiterType(t)}
                      className={`flex-1 rounded-lg border py-2 font-mono text-xs font-semibold uppercase cursor-pointer ${
                        emiterType === t
                          ? 'border-[#784818] bg-[#784818] text-white'
                          : 'border-hairline bg-white text-muted'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  {([2, 4] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setEmiterRate(r)}
                      className={`flex-1 rounded-lg border py-2 font-mono text-xs font-semibold cursor-pointer ${
                        emiterRate === r
                          ? 'border-[#16634D] bg-[#16634D] text-white'
                          : 'border-hairline bg-white text-muted'
                      }`}
                    >
                      {r} L/j
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/75 p-3">
                  <div className="font-mono text-[10px] text-muted">TITIK OUTPUT</div>
                  <div className="mt-0.5 font-editorial text-2xl text-ink">{installCalc.points}</div>
                  <div className="text-[11px] text-muted">Titik instalasi</div>
                </div>
                <div className="rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/75 p-3">
                  <div className="font-mono text-[10px] text-muted">DEBIT HARIAN</div>
                  <div className="mt-0.5 font-editorial text-2xl text-[#16634D]">{installCalc.liters} L</div>
                  <div className="text-[11px] text-muted">~{installCalc.mins} mnt aktif</div>
                </div>
                <div className="rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/75 p-3">
                  <div className="font-mono text-[10px] text-muted">TANDON A / B</div>
                  <div className="mt-0.5 font-editorial text-2xl text-ink">
                    {installCalc.tankA}/{installCalc.tankB}L
                  </div>
                  <div className="text-[11px] text-muted">Utama / Campur</div>
                </div>
                <div className="rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/75 p-3">
                  <div className="font-mono text-[10px] text-muted">KESERAGAMAN</div>
                  <div className="mt-0.5 font-editorial text-2xl text-[#784818]">{installCalc.eu}%</div>
                  <div className="text-[11px] text-muted">
                    {emiterType === 'pc' ? 'Tekanan rata' : 'Bervariasi'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D6BE] bg-[#FAF4E8]/85 px-4 py-3">
                <a
                  href="/blueprint-bhuana-giri"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#784818] underline underline-offset-4 hover:text-ink"
                >
                  <span>Panduan Teknis &amp; Kalibrasi Instalasi</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={installWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn bg-[#784818] px-4 py-2 text-xs text-white hover:bg-[#5D3711]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Konsultasi Instalasi via WA</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
