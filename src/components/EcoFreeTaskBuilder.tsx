import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/site.config';

const SCOPE_OPTIONS = [
  { id: 'spss-excel', label: 'Olah Data SPSS / Excel (ANOVA, BNT, DMRT, Regresi)' },
  { id: 'skripsi', label: 'Pendampingan & Konsultasi Skripsi / Tugas' },
  { id: 'animasi-iklan', label: 'Desain / Video Animasi Iklan Produk' },
  { id: 'opsional', label: 'Kebutuhan Khusus (Opsional — Diskusikan Dulu)' },
] as const;

export default function EcoFreeTaskBuilder() {
  const [scope, setScope] = useState<string>(SCOPE_OPTIONS[0].label);
  const [topic, setTopic] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');

  const draftMessage = [
    `Halo EcoFreeTask (Agrofisika), saya ingin berkonsultasi mengenai:`,
    `• Layanan: ${scope}`,
    `• Topik / Rancangan / Produk: ${topic.trim() || '(akan dijelaskan di chat)'}`,
    `• Perkiraan Tenggat: ${deadline.trim() || '(fleksibel)'}`,
    `• Catatan: ${notes.trim() || '-'}`,
    `Apakah sesuai dengan keahlian dan jadwal ketersediaan Anda?`,
  ].join('\n');

  const waUrl = buildWhatsAppUrl(draftMessage);

  return (
    <div className="clean-card bg-white p-6 sm:p-8">
      <p className="font-mono text-xs text-forest">Formulir Ringkas · WhatsApp Business</p>
      <h3 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl text-ink">
        Susun ringkasan kebutuhan Anda
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Isi beberapa rincian singkat agar saat terhubung ke WhatsApp, topik dan data Anda bisa langsung dibahas.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-ink">
            1. Pilih Kategori Layanan
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {SCOPE_OPTIONS.map((opt) => {
              const active = scope === opt.label;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScope(opt.label)}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-forest bg-forest-soft text-ink font-semibold'
                      : 'border-hairline bg-paper text-muted hover:border-ink/40 hover:text-ink'
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-forest' : 'text-hairline'}`}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ft-topic" className="block text-xs font-semibold text-ink">
              2. Topik / Rancangan / Nama Produk
            </label>
            <input
              id="ft-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Contoh: RAK Faktorial 2 faktor / Iklan produk"
              className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ft-deadline" className="block text-xs font-semibold text-ink">
              3. Perkiraan Tenggat
            </label>
            <input
              id="ft-deadline"
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="Contoh: 5 hari lagi / pekan depan"
              className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ft-notes" className="block text-xs font-semibold text-ink">
            4. Catatan Tambahan (Opsional)
          </label>
          <textarea
            id="ft-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ceritakan data yang sudah tersedia, aplikasi yang diminta (SPSS/Excel), atau referensi visual..."
            className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-hairline bg-paper p-4">
          <div className="font-mono text-[11px] text-muted">Pratinjau Pesan WhatsApp</div>
          <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink/85">
            {draftMessage}
          </pre>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="clean-btn w-full bg-ink py-3 text-sm text-white hover:bg-forest"
        >
          <Send className="h-4 w-4" />
          <span>Kirim Ringkasan ke WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
