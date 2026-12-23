# AIQTRA Customer Simulator

> **Test Your Business Idea Before You Invest.**

AIQTRA Customer Simulator adalah aplikasi web validasi ide bisnis berbasis simulasi pelanggan. Masukkan ide bisnis Anda, hasilkan 5 persona pelanggan yang berbeda, lakukan wawancara interaktif, uji tanggapan terhadap keberatan harga maupun kepercayaan, dan susun laporan validasi terstruktur.

> **Penting:** Seluruh persona, percakapan, dan laporan merupakan **simulasi berbasis AI atau data simulasi bawaan**, bukan riset pasar nyata. Gunakan hasilnya untuk mempertajam hipotesis sebelum mewawancarai calon pelanggan sesungguhnya.

## Fitur Utama

- **Landing page berbahasa Indonesia** dengan alur kerja jelas dan pemberitahuan transparansi simulasi.
- **Mode Demo bawaan (default)** yang berfungsi penuh tanpa API key.
- **Input Ide Bisnis** dengan validasi formulir dan 3 contoh ide siap uji.
- **5 Persona Pelanggan Simulasi** dengan profil, kebutuhan, motivasi beli, sensitivitas harga, keberatan, kanal utama, dan skor minat awal.
- **Simulasi Wawancara 1-on-1** lengkap dengan contoh pertanyaan penemuan pelanggan dan catatan sinyal di setiap balasan.
- **Laboratorium Uji Keberatan** untuk menilai efektivitas jawaban harga, garansi, uji coba gratis, atau bukti sosial terhadap tiap persona.
- **Laporan Validasi** berisi ringkasan eksekutif, distribusi minat beli, tabel perbandingan 5 persona, keberatan teratas, risiko & mitigasi, rekomendasi, rencana eksperimen lapangan, serta ekspor **Salin Ringkasan**, **Markdown**, **JSON**, dan **Cetak/PDF**.
- **Penyimpanan Lokal (`localStorage`)** untuk riwayat sesi dan pengaturan batas penggunaan tanpa database berbayar.
- **Mode AI Live (Server-Side Only)** menggunakan `@google/genai` (Interactions API) di backend sehingga API key tidak pernah terekspos ke browser.

## Teknologi

- React 19, TypeScript, Vite 8, Tailwind CSS v4
- Express (`server.ts`) untuk development & server Node.js
- Serverless API handlers (`api/*.ts`) + `vercel.json` siap deploy ke Vercel
- `@google/genai` (opsional, hanya dipanggil di sisi server)

## Menjalankan di Lokal

1. Salin file contoh environment:
   ```bash
   cp .env.example .env
   ```
   *(Opsional)* Biarkan `GEMINI_API_KEY` kosong jika hanya ingin menjalankan **Mode Demo**. Untuk mengaktifkan **Mode AI Live**, isi `GEMINI_API_KEY` di `.env` (server-side only).

2. Instal dependensi:
   ```bash
   npm install
   ```

3. Jalankan server development (port `3000`):
   ```bash
   npm run dev
   ```

4. Build produksi & typecheck:
   ```bash
   npm run lint
   npm run build
   ```

## Variabel Environment

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | Tidak | Kunci API Gemini sisi server untuk mengaktifkan Mode AI Live. |
| `GEMINI_MODEL` | Tidak | Nama model Gemini server-side (default: `gemini-helium`). |
| `MAX_AI_REQUESTS_PER_WINDOW` | Tidak | Batas permintaan AI Live per IP per jendela waktu (default: `25`). |
| `AI_RATE_WINDOW_MINUTES` | Tidak | Durasi jendela pembatasan laju dalam menit (default: `15`). |
| `APP_URL` | Tidak | URL aplikasi dari host. |

## Struktur Proyek

```text
├── api/                     # Serverless functions untuk Vercel (/api/*)
├── server/                  # Validasi input, rate limiter, & layanan Gemini server-side
├── server.ts                # Express server + Vite middleware untuk dev/Node host
├── src/
│   ├── components/          # Landing page, workspace shell, persona, chat, objection, report, history
│   ├── lib/                 # Demo engine, API client, localStorage helper, avatar mapping
│   ├── types.ts             # Tipe TypeScript bersama (client & server)
│   ├── App.tsx              # State & orkestrasi alur aplikasi
│   └── index.css            # Tailwind v4 & token tipografi
├── .env.example
├── vercel.json
└── README.md
```

## Deploy ke GitHub & Vercel

1. **Push ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: initial MVP AIQTRA Customer Simulator"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

2. **Deploy di Vercel:**
   - Buka [Vercel](https://vercel.com) → **Add New Project** → impor repositori GitHub Anda.
   - Vercel otomatis mendeteksi `vercel.json` (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`, dan route serverless `/api/*`).
   - *(Opsional)* Tambahkan `GEMINI_API_KEY`, `GEMINI_MODEL`, `MAX_AI_REQUESTS_PER_WINDOW`, dan `AI_RATE_WINDOW_MINUTES` di **Project Settings → Environment Variables** jika ingin mengaktifkan **Mode AI Live**.
   - Klik **Deploy**. Tanpa `GEMINI_API_KEY`, aplikasi tetap berjalan penuh menggunakan **Mode Demo**.

## Catatan Keamanan & Kontrol Biaya

- Tidak ada `GEMINI_API_KEY` atau kolom input API key di kode frontend.
- Semua endpoint `/api/simulate/*` memvalidasi input, membatasi ukuran payload (`120kb`), dan menerapkan pembatasan laju per IP.
- Tidak ada sistem langganan atau pembayaran pada MVP ini.
- Batas pembuatan persona, pesan chat per persona, uji keberatan, dan laporan per sesi dapat dikonfigurasi melalui menu **Riwayat & Batas**.
