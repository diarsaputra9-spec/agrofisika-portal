# Panduan Deploy Cloudflare Pages, Domain Kustom & Sinkronisasi Zapier — AGROFISIKA

## 1. Personalisasi Cepat (2 Menit)
Sebelum *deploy*, ubah data personal Anda di satu tempat:
- Buka `src/data/site.config.ts`:
  - Ganti `whatsappNumber` (atau set `PUBLIC_WA_NUMBER` di Cloudflare Dashboard) ke nomor **WhatsApp Business** Anda (`628xxxxxxxxxx`).
  - Pastikan link `YouTube`, `Instagram`, dan `Facebook` Agrofisik sudah sesuai URL persis akun Anda.
- Letakkan foto pengalaman asli Anda (format `.webp` atau `.jpg` terkompresi < 300 KB) di `public/images/gallery/` lalu isi `imagePath` di `src/data/site.config.ts`.
- *(Opsional)* Jika ingin menautkan file HTML 95 KB mentah dari Google Sites *Agrofisika Presisi Bhuana Giri*, simpan sebagai `public/blueprint-bhuana-giri-full.html`.

---

## 2. Deploy ke Cloudflare Pages (Rp0/bulan + SSL & WAF Otomatis)

### Opsi A — Otomatis via GitHub (Direkomendasikan)
1. Push folder `agrofisika-web/` ke repository GitHub Anda.
2. Masuk ke **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Pilih repository, lalu atur:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Klik **Save and Deploy** → website langsung *live* di `https://agrofisika-portal.pages.dev`.

### Opsi B — Langsung dari Terminal
```powershell
cd agrofisika-web
npm.cmd run build
npx.cmd wrangler pages deploy dist --project-name=agrofisika-portal
```

---

## 3. Pasang Domain Kustom (`agrofisika.id` atau `agrofisika.com`)
- **Jika membeli `agrofisika.com` (~$10–$12/tahun):** Beli langsung di **Cloudflare Dashboard → Domain Registration → Register Domains** (harga modal tanpa markup).
- **Jika membeli `agrofisika.id` (~Rp220rb–Rp250rb/tahun):** Beli di registrar Indonesia terakreditasi PANDI, lalu tambahkan domain ke Cloudflare (Free Plan) dan arahkan *Nameserver* registrar ke Cloudflare.
- Hubungkan ke Pages: **Pages Project → Custom domains → Set up a custom domain** → ketik `agrofisika.id` → SSL/HTTPS otomatis aktif dalam hitungan menit!

---

## 4. Aktifkan Secrets & Cloudflare KV (Keamanan Server-Side)
Di **Cloudflare Dashboard → Pages Project → Settings**:
1. **Environment Variables (Encrypt sebagai Secret):**
   - `PUBLIC_WA_NUMBER` = `628xxxxxxxxxx`
   - `GEMINI_API_KEY` = *(API Key Gemini Anda — opsional; tanpa ini EcoFixit otomatis memakai Katalog Kurasi Cerdas)*
   - `SERPER_API_KEY` = *(API Key Serper.dev 2.500 gratis — opsional untuk indeks harga live Shopee)*
   - `ZAPIER_WEBHOOK_SECRET` = *(buat string acak panjang ≥ 32 karakter)*
2. **KV Namespace Binding (untuk Zapier Auto-Sync):**
   - Buat namespace baru di **Workers & Pages → KV** bernama `AGROFISIKA_KV`.
   - Di **Pages Project → Settings → Functions → KV namespace bindings**, tambahkan Variable Name: `AGROFISIKA_KV` → pilih namespace tersebut.

---

## 5. Hubungkan Zapier (YouTube, Instagram, Facebook → Website)
Di **Zapier**, buat 3 Zap sederhana (*Trigger:* New Video in YouTube Channel / New Media in Instagram / New Page Post in Facebook) → *Action:* **Webhooks by Zapier (POST)**:
- **URL:** `https://agrofisika.id/api/zapier-feed`
- **Payload Type:** `json`
- **Headers:**
  - `Authorization`: `Bearer <isi ZAPIER_WEBHOOK_SECRET Anda>`
  - `Content-Type`: `application/json`
- **Data JSON:**
```json
{
  "id": "{{id_post}}",
  "platform": "youtube",
  "title": "{{judul_video_atau_caption}}",
  "excerpt": "{{deskripsi_singkat}}",
  "url": "{{link_post}}",
  "publishedAt": "{{tanggal_publish}}",
  "tag": "Agrofisik"
}
```
Setiap kali Anda mengunggah konten baru, bagian **"Update Terbaru dari Kanal Agrofisik"** di halaman depan website akan terbarui otomatis!
