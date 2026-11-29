import React, { useEffect, useMemo, useState } from 'react';
import {
  Wrench,
  BarChart3,
  Droplets,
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

type WorkbenchTab = 'fixit' | 'data' | 'field';

const DATA_SCOPES = [
  'Olah Data SPSS / Excel (ANOVA, BNT, DMRT, Regresi)',
  'Pendampingan & Konsultasi Karya Ilmiah',
  'Desain Visual / Video Animasi Iklan Produk',
  'Kebutuhan Khusus (Diskusi Ruang Lingkup)',
] as const;

const FIELD_PHASES = [
  { id: 'veg', label: 'Vegetatif', kc: 0.65, ml: 350 },
  { id: 'gen', label: 'Generatif', kc: 0.95, ml: 550 },
  { id: 'panen', label: 'Puncak Panen', kc: 1.05, ml: 650 },
] as const;

export default function LiveWorkbench({ initialTab = 'fixit' }: { initialTab?: WorkbenchTab }) {
  const [tab, setTab] = useState<WorkbenchTab>(initialTab);

  // --- TAB 1: ECOFIXIT STATE ---
  const [category, setCategory] = useState<FixitCategory>('laptop');
  const [query, setQuery] = useState('HP EliteBook 845 G8 upgrade SSD 1TB');
  const [loading, setLoading] = useState(false);
  const [fixitResult, setFixitResult] = useState<FixitSearchResult>(() =>
    matchCuratedFixit('HP EliteBook 845 G8 upgrade SSD 1TB', 'laptop')
  );
  const [selectedPart, setSelectedPart] = useState<ShopeeRecommendation | null>(null);

  // --- TAB 2: ECOFREETASK STATE ---
  const [scope, setScope] = useState<string>(DATA_SCOPES[0]);
  const [topic, setTopic] = useState('');
  const [deadline, setDeadline] = useState('');

  // --- TAB 3: ECOONFIELD STATE ---
  const [luasAre, setLuasAre] = useState(4);
  const [phaseIdx, setPhaseIdx] = useState(1);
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
  }, []);

  // --- COMPUTED OUTPUTS ---
  const activePart = selectedPart || fixitResult.recommendations[0];
  const fixitWaUrl = buildWhatsAppUrl(
    activePart
      ? `Halo EcoFixit (Agrofisika), saya ingin konsultasi & nego perbaikan/upgrade:\n• Perangkat: ${fixitResult.query}\n• Part Pilihan: ${activePart.name} (${activePart.estimatedPrice})\nMohon info jadwal & estimasi jasanya.`
      : fixitResult.whatsappDraftMessage
  );

  const dataWaUrl = buildWhatsAppUrl(
    `Halo EcoFreeTask (Agrofisika), saya ingin berkonsultasi:\n• Layanan: ${scope}\n• Topik / Produk: ${topic.trim() || '(dijelaskan di chat)'}\n• Perkiraan Tenggat: ${deadline.trim() || 'Fleksibel'}`
  );

  const fieldCalc = useMemo(() => {
    const p = FIELD_PHASES[phaseIdx];
    const plants = Math.round(luasAre * 216);
    const liters = Math.round((plants * p.ml) / 1000);
    const mins = Math.max(5, Math.round((liters / (plants * emiterRate)) * 60));
    const tankA = Math.max(500, Math.ceil((liters * 1.2) / 250) * 250);
    const tankB = Math.max(250, Math.ceil((liters * 0.35) / 100) * 100);
    const eu = emiterType === 'pc' ? 93.4 : 74.8;
    return { plants, liters, mins, tankA, tankB, eu, phaseLabel: p.label };
  }, [luasAre, phaseIdx, emiterType, emiterRate]);

  const fieldWaUrl = buildWhatsAppUrl(
    `Halo EcoOnField (Agrofisika), saya ingin konsultasi irigasi lahan:\n• Luas: ${luasAre} Are (${fieldCalc.plants} tanaman)\n• Fase: ${fieldCalc.phaseLabel} · Emiter ${emiterType.toUpperCase()} ${emiterRate} L/j\n• Estimasi Air: ${fieldCalc.liters} L/hari (~${fieldCalc.mins} mnt)`
  );

  return (
    <div className="hairline-card overflow-hidden bg-white shadow-[0_20px_50px_-24px_rgba(20,20,19,0.16)]">
      {/* Dub / Linear Notched 3-Tab Switcher (Single-Line Safe on 390px Mobile) */}
      <div
        role="tablist"
        aria-label="Pilih Layanan Interaktif"
        className="grid grid-cols-3 border-b border-hairline bg-paper p-1.5 gap-1"
      >
        {(
          [
            { id: 'fixit', label: 'Fixit × Shopee', icon: Wrench },
            { id: 'data', label: 'Data & Kreatif', icon: BarChart3 },
            { id: 'field', label: 'Irigasi Lahan', icon: Droplets },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer sm:text-sm ${
                active
                  ? 'bg-white text-ink shadow-xs border border-hairline'
                  : 'text-muted hover:text-ink hover:bg-paper-alt/60 border border-transparent'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-forest' : 'text-muted'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          PANEL 1: ECOFIXIT × SHOPEE LIVE RADAR
          ==================================================================== */}
      {tab === 'fixit' && (
        <div role="tabpanel" className="p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'laptop', label: 'Laptop' },
                  { id: 'smartphone', label: 'Smartphone' },
                  { id: 'iot', label: 'Komponen IoT' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    category === c.id
                      ? 'bg-ink text-paper'
                      : 'bg-paper text-muted border border-hairline hover:text-ink'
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
                  className="rounded-full border border-hairline bg-paper px-2.5 py-0.5 text-[11px] text-muted hover:border-ink hover:text-ink cursor-pointer"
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
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={200}
                aria-label="Ketik model laptop, ponsel, atau komponen"
                placeholder="Ketik tipe laptop/HP & kebutuhan (mis. HP EliteBook 845 G8 upgrade SSD 1TB)"
                className="w-full rounded-xl border border-hairline bg-paper py-2.5 pl-10 pr-3 text-sm font-medium text-ink focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="editorial-btn bg-forest px-5 py-2.5 text-xs text-white hover:bg-ink sm:text-sm shrink-0 disabled:opacity-60"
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

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Specs Summary */}
            <div className="rounded-xl border border-hairline bg-paper p-4 lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="font-mono text-[11px] text-forest">SPESIFIKASI KOMPATIBEL</div>
                <h3 className="mt-1 font-editorial text-2xl text-ink leading-snug">
                  {fixitResult.deviceSummary}
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink/85">
                  {fixitResult.compatibleSpecs.slice(0, 3).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-hairline pt-3">
                <a
                  href={fixitWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn w-full bg-ink py-2.5 text-xs text-paper hover:bg-forest"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Nego Jasa &amp; Konsultasi WA</span>
                </a>
              </div>
            </div>

            {/* Shopee Reference List */}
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
                        ? 'border-forest bg-forest-soft/35'
                        : 'border-hairline bg-white hover:border-ink/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="rounded-full bg-[#FFF1E6] px-2 py-0.5 font-medium text-[#C2410C]">
                            {item.storeType}
                          </span>
                          <span className="font-mono text-muted truncate">{item.brand}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-ink">{item.name}</div>
                      </div>
                      <div className="font-mono text-xs font-semibold text-forest shrink-0">
                        {item.estimatedPrice}
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <a
                        href={item.shopeeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#C2410C]"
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
          PANEL 2: ECOFREETASK — ANALITIK DATA, RISET & ANIMASI PRODUK
          ==================================================================== */}
      {tab === 'data' && (
        <div role="tabpanel" className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-1.5 sm:grid-cols-2">
              {DATA_SCOPES.map((s) => {
                const active = scope === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScope(s)}
                    className={`flex items-start gap-2 rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-forest bg-forest-soft font-semibold text-ink'
                        : 'border-hairline bg-paper text-muted hover:text-ink'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? 'text-forest' : 'text-hairline'}`}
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
                aria-label="Topik riset atau nama produk"
                placeholder="Topik riset / metode / nama produk..."
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                aria-label="Perkiraan tenggat waktu"
                placeholder="Perkiraan tenggat (mis. 5 hari / pekan depan)"
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>

            <a
              href={dataWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-btn w-full bg-ink py-3 text-xs text-paper hover:bg-forest sm:text-sm"
            >
              <Send className="h-4 w-4" />
              <span>Kirim Ringkasan Konsultasi ke WhatsApp</span>
            </a>
          </div>

          {/* Right: Live Output Standard Preview */}
          <div className="rounded-xl border border-hairline bg-paper p-4 lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                <span>STANDAR KELUARAN ANALITIK</span>
                <span className="text-forest font-semibold">KK = 6,42%</span>
              </div>
              <div className="mt-2.5 overflow-hidden rounded-lg border border-hairline bg-white">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="border-b border-hairline bg-paper-alt/60 text-muted">
                    <tr>
                      <th className="px-3 py-1.5 font-medium">Perlakuan</th>
                      <th className="px-3 py-1.5 font-medium text-right">Rataan</th>
                      <th className="px-3 py-1.5 font-medium text-right">Uji 5%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline/70 text-ink">
                    <tr>
                      <td className="px-3 py-1.5">T2 × P3 (Optimal)</td>
                      <td className="px-3 py-1.5 text-right font-semibold">842,6</td>
                      <td className="px-3 py-1.5 text-right text-forest font-semibold">a</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1.5">T2 × P2</td>
                      <td className="px-3 py-1.5 text-right">791,4</td>
                      <td className="px-3 py-1.5 text-right">ab</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1.5">T1 × P1 (Kontrol)</td>
                      <td className="px-3 py-1.5 text-right">648,2</td>
                      <td className="px-3 py-1.5 text-right text-muted">c</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 pt-2">
              {['Excel Ber-rumus', 'Output SPSS', 'Tabel Siap Saji', 'Animasi 3D Produk'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-hairline bg-white px-2.5 py-0.5 text-[11px] font-medium text-muted"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          PANEL 3: ECOONFIELD — SIMULATOR IRIGASI TETES LANGSUNG
          ==================================================================== */}
      {tab === 'field' && (
        <div role="tabpanel" className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-hairline bg-paper p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-ink">
                <label htmlFor="wb-luas" className="flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5 text-forest" />
                  <span>Luas Lahan</span>
                </label>
                <span className="font-mono text-forest">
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
                className="mt-2.5 w-full accent-[#0F5C48] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {FIELD_PHASES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhaseIdx(idx)}
                  className={`rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                    phaseIdx === idx
                      ? 'border-forest bg-forest-soft font-semibold text-ink'
                      : 'border-hairline bg-paper text-muted hover:text-ink'
                  }`}
                >
                  {p.label}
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
                        ? 'border-ink bg-ink text-paper'
                        : 'border-hairline bg-paper text-muted'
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
                        ? 'border-forest bg-forest text-white'
                        : 'border-hairline bg-paper text-muted'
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
              <div className="rounded-xl border border-hairline bg-paper p-3">
                <div className="font-mono text-[10px] text-muted">POPULASI</div>
                <div className="mt-0.5 font-editorial text-2xl text-ink">{fieldCalc.plants}</div>
                <div className="text-[11px] text-muted">Tanaman</div>
              </div>
              <div className="rounded-xl border border-hairline bg-paper p-3">
                <div className="font-mono text-[10px] text-muted">AIR / HARI</div>
                <div className="mt-0.5 font-editorial text-2xl text-forest">{fieldCalc.liters} L</div>
                <div className="text-[11px] text-muted">~{fieldCalc.mins} mnt</div>
              </div>
              <div className="rounded-xl border border-hairline bg-paper p-3">
                <div className="font-mono text-[10px] text-muted">TANDON A / B</div>
                <div className="mt-0.5 font-editorial text-2xl text-ink">
                  {fieldCalc.tankA}/{fieldCalc.tankB}L
                </div>
                <div className="text-[11px] text-muted">Bilas / Hara</div>
              </div>
              <div className="rounded-xl border border-hairline bg-paper p-3">
                <div className="font-mono text-[10px] text-muted">UNIFORMITY</div>
                <div className="mt-0.5 font-editorial text-2xl text-ink">{fieldCalc.eu}%</div>
                <div className="text-[11px] text-muted">
                  {emiterType === 'pc' ? 'Stabil lereng' : 'Timpang'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-paper px-4 py-3">
              <a
                href="/blueprint-bhuana-giri"
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest underline underline-offset-4 hover:text-ink"
              >
                <span>Checklist Kalibrasi 6 Langkah</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={fieldWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn bg-ink px-4 py-2 text-xs text-paper hover:bg-forest"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Konsultasi Lahan via WA</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
