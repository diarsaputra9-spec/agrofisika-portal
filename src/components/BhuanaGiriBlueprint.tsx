import React, { useMemo, useState } from 'react';
import { Droplets, Sliders, CheckSquare, MessageCircle, Gauge } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/site.config';

const PHASES = [
  { id: 'vegetatif', label: 'Vegetatif (0–35 HST)', kc: 0.65, et0: 3.8, targetMlPerPlant: 350 },
  { id: 'generatif', label: 'Generatif / Berbunga (36–70 HST)', kc: 0.95, et0: 4.1, targetMlPerPlant: 550 },
  { id: 'panen', label: 'Puncak Panen (71+ HST)', kc: 1.05, et0: 4.3, targetMlPerPlant: 650 },
] as const;

const CALIBRATION_STEPS = [
  'Ukur elevasi tandon dan beda tinggi lereng untuk memastikan tekanan kerja ≥ 0,5 bar pada emiter PC.',
  'Pasang filter disc/screen 120 mesh setelah tandon pupuk (Tandon B) sebelum masuk pipa utama.',
  'Lakukan pembilasan ujung manifold dan selang lateral 16 mm sebelum pemasangan emiter.',
  'Uji tangkap 5 menit pada 16 titik (emiter #1, #12, #24, #36 di 4 bedengan) untuk menghitung keseragaman (EU%).',
  'Verifikasi waktu tempuh larutan pupuk (Deret Harmonik H₃₆) agar pembilasan air bersih (Tandon A) tuntas.',
  'Pantau EC dan pH larutan Tandon B setiap pekan agar pertumbuhan perakaran tetap stabil.',
];

export default function BhuanaGiriBlueprint({ compact = false }: { compact?: boolean }) {
  const [luasAre, setLuasAre] = useState(4);
  const [emiterRate, setEmiterRate] = useState<2 | 4>(2);
  const [emiterType, setEmiterType] = useState<'pc' | 'non-pc'>('pc');
  const [phaseIdx, setPhaseIdx] = useState(1);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([0, 1]);

  const phase = PHASES[phaseIdx];

  const calc = useMemo(() => {
    const totalPlants = Math.round(luasAre * 216);
    const dailyLiters = Math.round((totalPlants * phase.targetMlPerPlant) / 1000);
    const totalFlowLph = totalPlants * emiterRate;
    const durationMinutes = Math.max(5, Math.round((dailyLiters / totalFlowLph) * 60));
    const tankALiters = Math.max(500, Math.ceil((dailyLiters * 1.2) / 250) * 250);
    const tankBLiters = Math.max(250, Math.ceil((dailyLiters * 0.35) / 100) * 100);
    const estimatedEU = emiterType === 'pc' ? 93.4 : 74.8;
    const yieldTargetKg = Math.round(luasAre * 200);
    const travelSec36 = emiterRate === 2 ? 142 : 76;

    return {
      totalPlants,
      dailyLiters,
      durationMinutes,
      tankALiters,
      tankBLiters,
      estimatedEU,
      yieldTargetKg,
      travelSec36,
    };
  }, [luasAre, emiterRate, emiterType, phase]);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const waInquiry = [
    `Halo Yuda, saya baru mencoba simulasi irigasi dua tandon:`,
    `• Luas Lahan: ${luasAre} Are (${calc.totalPlants} titik tanam)`,
    `• Fase Acuan: ${phase.label}`,
    `• Emiter: ${emiterType === 'pc' ? 'Pressure Compensating (PC)' : 'Non-PC'} ${emiterRate} L/jam`,
    `• Estimasi Air Harian: ${calc.dailyLiters} Liter (~${calc.durationMinutes} menit/hari)`,
    `Saya ingin berdiskusi mengenai perancangan irigasi tetes atau sistem mist/flow untuk lahan saya.`,
  ].join('\n');

  return (
    <div className="clean-card overflow-hidden bg-white">
      <div className="border-b border-hairline bg-sky-soft p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="font-medium text-sky-dark">
            Desa Bhuana Giri · Bebandem, Karangasem
          </span>
          <span>Regosol Kelabu</span>
        </div>

        <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Simulasi Irigasi Tetes Cabai 2 Tandon Semi-Otomatis
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Sesuaikan luas lahan, fase pertumbuhan, dan tipe emiter untuk melihat estimasi kebutuhan air harian, ukuran dua tandon, dan keseragaman debit di lahan berlereng.
        </p>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-hairline bg-paper-alt p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="luas-slider" className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Sliders className="h-3.5 w-3.5 text-sky-dark" />
                <span>Luas Lahan</span>
              </label>
              <span className="font-mono text-xs font-semibold text-sky-dark">
                {luasAre} Are ({luasAre * 100} m²)
              </span>
            </div>
            <input
              id="luas-slider"
              type="range"
              min={1}
              max={20}
              step={1}
              value={luasAre}
              onChange={(e) => setLuasAre(Number(e.target.value))}
              className="mt-3 w-full accent-[#2C9FDC] cursor-pointer"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>1 Are</span>
              <span>4 Are (Acuan)</span>
              <span>20 Are</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-ink">
              Fase Pertumbuhan Cabai
            </div>
            <div className="mt-2 space-y-1.5">
              {PHASES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhaseIdx(idx)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                    phaseIdx === idx
                      ? 'border-sky bg-sky-soft text-ink font-semibold'
                      : 'border-hairline bg-paper-alt/60 text-muted hover:border-sky hover:text-ink'
                  }`}
                >
                  <span>{p.label}</span>
                  <span className="font-mono text-[10px] text-muted">
                    ET₀ {p.et0} · Kc {p.kc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-semibold text-ink">Tipe Emiter</div>
              <div className="mt-2 flex gap-1.5">
                {(['pc', 'non-pc'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEmiterType(t)}
                    className={`flex-1 rounded-full border py-2 font-mono text-xs font-semibold uppercase cursor-pointer ${
                      emiterType === t
                        ? 'border-ink bg-ink text-white'
                        : 'border-hairline bg-paper-alt text-muted hover:text-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-ink">Debit Emiter</div>
              <div className="mt-2 flex gap-1.5">
                {([2, 4] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setEmiterRate(rate)}
                    className={`flex-1 rounded-full border py-2 font-mono text-xs font-semibold cursor-pointer ${
                      emiterRate === rate
                        ? 'border-sky bg-sky text-white'
                        : 'border-hairline bg-paper-alt text-muted hover:text-ink'
                    }`}
                  >
                    {rate} L/j
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-hairline bg-paper-alt p-4">
              <div className="font-mono text-[10px] text-muted">POPULASI</div>
              <div className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl text-ink">{calc.totalPlants}</div>
              <div className="text-[11px] text-muted">Titik tanam</div>
            </div>
            <div className="rounded-xl border border-hairline bg-paper-alt p-4">
              <div className="font-mono text-[10px] text-muted">AIR / HARI</div>
              <div className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl text-sky-dark">{calc.dailyLiters} L</div>
              <div className="text-[11px] text-muted">~{calc.durationMinutes} mnt siram</div>
            </div>
            <div className="rounded-xl border border-hairline bg-paper-alt p-4">
              <div className="font-mono text-[10px] text-muted">UNIFORMITY</div>
              <div className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl text-ink">{calc.estimatedEU}%</div>
              <div className="text-[11px] text-muted">
                {emiterType === 'pc' ? 'Layak lereng' : 'Rawan timpang'}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-paper-alt p-4">
              <div className="font-mono text-[10px] text-muted">TARGET PANEN</div>
              <div className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl text-ink">{calc.yieldTargetKg} kg</div>
              <div className="text-[11px] text-muted">Basis 20 ton/ha</div>
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-paper-alt p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink">
              <span className="flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-sky-dark" />
                <span>Rekomendasi Dua Tandon &amp; Waktu Tempuh Lateral</span>
              </span>
              <span className="font-mono text-[11px] text-sky-dark">
                Emiter #36 ≈ {calc.travelSec36} dtk
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-hairline bg-white p-3.5">
                <div className="font-mono text-[10px] text-muted">TANDON A · AIR BERSIH &amp; BILAS</div>
                <div className="mt-1 text-lg font-semibold tracking-tight sm:text-xl text-ink">Min. {calc.tankALiters} Liter</div>
                <p className="mt-1 text-xs text-muted">
                  Untuk penyiraman rutin dan pembilasan jalur pipa setelah fertigasi agar emiter tetap bersih.
                </p>
              </div>
              <div className="rounded-lg border border-hairline bg-white p-3.5">
                <div className="font-mono text-[10px] text-sky-dark">TANDON B · LARUTAN HARA / POC</div>
                <div className="mt-1 text-lg font-semibold tracking-tight sm:text-xl text-ink">Min. {calc.tankBLiters} Liter</div>
                <p className="mt-1 text-xs text-muted">
                  Larutan nutrisi tersaring 120 mesh untuk mencegah penyumbatan saluran labirin emiter.
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between font-mono text-[11px] text-muted">
                <span>Keseragaman Emisi ({emiterType.toUpperCase()})</span>
                <span>{calc.estimatedEU}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-hairline">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${calc.estimatedEU}%`,
                    backgroundColor: emiterType === 'pc' ? '#2C9FDC' : '#E53935',
                  }}
                />
              </div>
            </div>
          </div>

          {!compact && (
            <div className="rounded-xl border border-hairline bg-paper-alt p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <CheckSquare className="h-4 w-4 text-sky-dark" />
                <span>Daftar Periksa Kalibrasi Lapangan</span>
              </div>
              <div className="mt-3 space-y-2">
                {CALIBRATION_STEPS.map((step, i) => {
                  const done = checkedSteps.includes(i);
                  return (
                    <label
                      key={i}
                      className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed cursor-pointer ${
                        done ? 'border-sky bg-sky-soft text-ink' : 'border-hairline bg-white text-muted'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleStep(i)}
                        className="mt-0.5 accent-[#2C9FDC]"
                      />
                      <span>{step}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={buildWhatsAppUrl(waInquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="clean-btn bg-accent px-5 py-2.5 text-xs text-white hover:bg-accent-hover sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Diskusikan Hasil Simulasi via WhatsApp</span>
            </a>

            {compact && (
              <a
                href="/blueprint-bhuana-giri"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-dark underline underline-offset-4 hover:text-sky"
              >
                <Droplets className="h-3.5 w-3.5" />
                <span>Buka Mode Lengkap + Checklist ↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
