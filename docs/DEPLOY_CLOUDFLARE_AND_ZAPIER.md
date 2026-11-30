# Panduan Operasional AGROFISIKA (Cloudflare Pages + GitHub)

**Website live:** https://agrofisika.pages.dev/
**Repository:** https://github.com/diarsaputra9-spec/agrofisika-portal (branch `main`)
**Proyek Cloudflare Pages:** `agrofisika` (terhubung ke GitHub → setiap `git push` otomatis deploy ±30 detik)

---

## 1. Alur Kerja Harian
```powershell
cd agrofisika-web
npm.cmd run dev        # pratinjau lokal di http://127.0.0.1:4321
npm.cmd run test       # 8 tes unit
npm.cmd run build      # build produksi ke dist/
git add -A
git commit -m "pesan perubahan"
git push origin main   # → Cloudflare otomatis deploy
```
Tidak perlu lagi mengunggah ZIP secara manual.

## 2. Tempat Mengubah Konten (semua di `src/data/`)
| Kebutuhan | File |
| :--- | :--- |
| Nomor WhatsApp, lokasi, profil, tautan YouTube/IG/Facebook | `site.config.ts` |
| Kartu karya & teks layanan EcoFreeTask | `projects.ts` |
| Katalog komponen & harga referensi EcoFixit | `ecofixit-catalog.ts` |
| Gambar | `public/images/` (kompres < 400 KB, format `.jpg`/`.webp`) |

Kartu "Rekam jejak proyek" di beranda ada di `src/pages/index.astro` (konstanta `SELECTED_WORKS`).

## 3. Variabel Lingkungan (Cloudflare → Pages → agrofisika → Settings → Variables and Secrets)
| Nama | Jenis | Fungsi | Status |
| :--- | :--- | :--- | :--- |
| `PUBLIC_WA_NUMBER` | Plain text | Nomor WhatsApp `6285168956056` | Sudah terpasang |
| `AGROFISIKA_KV` | KV binding | Penyimpanan feed Zapier | Sudah terikat |
| `ZAPIER_WEBHOOK_SECRET` | **Secret** | Token otorisasi webhook Zapier (≥ 32 karakter acak) | **Belum diisi** |
| `GEMINI_API_KEY` | **Secret** | Pencocokan spesifikasi AI di EcoFixit | Opsional |
| `SERPER_API_KEY` | **Secret** | Indeks harga Shopee live | Opsional |
| `TURNSTILE_SECRET_KEY` | **Secret** | Anti-bot untuk `/api/ecofixit-search` | Opsional |

Tanpa kunci opsional, EcoFixit tetap berfungsi penuh memakai katalog kurasi + tautan Shopee.
Setelah menambah/mengubah variabel, lakukan *Retry deployment* agar terbaca.

## 4. Sinkronisasi Zapier (opsional)
Endpoint penerima feed sudah aktif: `POST https://agrofisika.pages.dev/api/zapier-feed`
(`GET /api/social-feed` membacanya). Saat ini beranda **tidak menampilkan** strip feed agar halaman tetap ringkas; data tetap tersimpan dan siap dipakai bila nanti ingin ditampilkan lagi.

Pengaturan di Zapier (Webhooks by Zapier → POST):
- URL: `https://agrofisika.pages.dev/api/zapier-feed`
- Payload type: `json`
- Header: `Authorization: Bearer <ZAPIER_WEBHOOK_SECRET>`
- Data:
```json
{
  "id": "{{id_post}}",
  "platform": "youtube",
  "title": "{{judul}}",
  "excerpt": "{{deskripsi}}",
  "url": "{{link}}",
  "publishedAt": "{{tanggal}}",
  "tag": "Agrofisik"
}
```
`platform` bernilai `youtube`, `instagram`, atau `facebook`. Maksimal 12 item terbaru disimpan.

## 5. Tautan Resmi Terpasang
- YouTube: https://www.youtube.com/@agrophysics
- Instagram: https://www.instagram.com/agrofisika.id/
- Facebook: https://www.facebook.com/profile.php?id=61596696404988
- Ekofismartfarm: https://ekofismartfarm.vercel.app

**Catatan Instagram:** Instagram Web mengunci kolom *Links*. Tautan portal hanya tertulis di teks bio. Agar menjadi tautan biru yang bisa diklik: aplikasi Instagram → Edit profil → Tautan → Tambahkan tautan eksternal → `https://agrofisika.pages.dev`.

## 6. Domain Kustom (opsional, berbayar)
Saat ini memakai domain gratis `agrofisika.pages.dev`. Jika kelak membeli domain: tambahkan di Pages → Custom domains, lalu perbarui `site` di `astro.config.mjs` dan `domain` di `site.config.ts`.
