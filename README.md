# FreshNote — v2.0

Aplikasi web untuk mencatat bahan makanan, memantau masa kadaluarsa, dan mendapat pengingat otomatis.  
Dibangun dengan HTML + CSS + JavaScript murni dan Supabase sebagai backend.

---

## 📁 Struktur File

```
FreshNote/
├── index.html          ← Entry point (sudah include PWA manifest)
├── manifest.json       ← PWA manifest (install ke homescreen)
├── sw.js               ← Service Worker (offline support)
├── css/
│   └── style.css       ← Semua styling
├── js/
│   ├── config.js       ← ⚠️ ISI DI SINI: Supabase URL & anon key
│   ├── data.js         ← Data katalog bahan (39 segar + 30 makanan/minuman)
│   └── app.js          ← Logika aplikasi lengkap
├── assets/
│   ├── logo.png
│   └── promo1.png
└── schema.sql          ← ⚠️ Jalankan ini di Supabase SQL Editor dulu!
```

---

## 🚀 Cara Setup (langkah per langkah)

### 1. Setup Supabase

1. Buka [supabase.com](https://supabase.com) → buat project baru (gratis).
2. Buka **SQL Editor** → paste seluruh isi `schema.sql` → klik **Run**.
3. Pastikan 3 tabel terbuat: `profiles`, `items`, `upgrade_requests`.
4. Pastikan **RLS aktif** (ikon hijau) di tiap tabel di Table Editor.

### 2. Isi Config

Buka `js/config.js` dan isi:

```js
export const SUPABASE_URL      = 'https://xxxxx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJxxxxx...';
```

Dapatkan dari: **Supabase Dashboard → Project Settings → API**.

### 3. Matikan Confirm Email (opsional tapi disarankan)

Supaya user bisa langsung masuk setelah register tanpa verifikasi email:  
**Authentication → Providers → Email → matikan "Confirm email"**

### 4. Deploy

**Vercel (disarankan):**
1. Upload folder ke GitHub.
2. Login [vercel.com](https://vercel.com) → Import repository → Deploy.
3. Setelah dapat domain (misal: `freshnote-xxx.vercel.app`), masukkan ke Supabase:  
   **Authentication → URL Configuration → Site URL** dan **Redirect URLs**.

**Netlify / hosting statis lainnya juga bisa.**

---

## ✅ Fitur

| Fitur | Gratis | Premium |
|---|---|---|
| Katalog bahan (39 segar + 30 makanan) | ✅ | ✅ |
| Simpan pengingat | ✅ maks 8 | ✅ unlimited |
| Pengingat H-N custom | ✅ | ✅ |
| Peringatan bahan mau habis di beranda | ✅ | ✅ |
| Filter & sort item | ✅ | ✅ |
| Tandai favorit | ✅ | ✅ |
| Upload foto bahan | ❌ | ✅ |
| Export CSV | ❌ | ✅ |
| Notifikasi browser | ❌ | ✅ |
| Install ke homescreen (PWA) | ✅ | ✅ |
| Offline support | ✅ | ✅ |

---

## ⭐ Upgrade Premium

Saat ini upgrade menggunakan dua metode:

1. **Simulasi** — tombol "Aktifkan Premium (Simulasi)" langsung mengubah plan di database. Gunakan untuk demo/testing.
2. **Transfer Manual** — user dikasih info rekening, lalu admin ubah manual di Supabase:
   ```sql
   UPDATE profiles SET plan = 'premium' WHERE id = 'USER_UUID_DISINI';
   ```

Untuk integrasi payment gateway sungguhan (Midtrans/Xendit), tambahkan webhook yang otomatis update kolom `plan`.

---

## 🔒 Keamanan

- **Row Level Security (RLS)** sudah diaktifkan di semua tabel via `schema.sql`.
- Setiap user hanya bisa melihat dan mengubah data milik sendiri.
- Anon key Supabase aman di-expose di frontend karena RLS yang melindungi data.
- Image disimpan sebagai base64 langsung di database (tidak butuh Storage bucket).

---

## 📱 PWA (Install ke Homescreen)

Aplikasi ini sudah mendukung PWA. Di browser mobile:
- Chrome Android: ketuk **"Tambahkan ke layar utama"** di menu browser.
- Safari iOS: ketuk **Share → Add to Home Screen**.

---

## 🐛 Troubleshooting

| Masalah | Solusi |
|---|---|
| Login gagal "Invalid credentials" | Pastikan email sudah diverifikasi atau matikan Confirm Email di Supabase |
| Register berhasil tapi tidak bisa masuk | Cek apakah ada email verifikasi di kotak masuk |
| Item tidak tersimpan | Cek RLS policy di Supabase Table Editor |
| Google login tidak muncul | Set `GOOGLE_OAUTH_ENABLED = true` di config.js dan aktifkan provider Google di Supabase |
| Notifikasi tidak muncul | Pastikan plan Premium aktif dan izin notifikasi sudah diberikan di browser |
