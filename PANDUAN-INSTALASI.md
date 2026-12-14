# Panduan Instalasi & Deployment — KNMPPEDULI-MANDANGIN (v1.2.0)

Panduan lengkap memasang aplikasi web **KNMPPEDULI-MANDANGIN** dengan arsitektur terpisah:
- **Backend**: Google Apps Script (`backend/*.gs` + `backend/appsscript.json`) + Google Sheets + Google Drive
- **Frontend**: Statis siap deploy ke **GitHub Pages** atau **Vercel** (`frontend/`)

---

## 1. Pasang Backend (Google Apps Script)

1. Buka [script.google.com](https://script.google.com/home/projects/create) menggunakan **akun Google pemilik utama** (misalnya `ronidwiriski99@gmail.com`).
2. Ganti nama proyek menjadi **KNMPPEDULI-MANDANGIN Backend**.
3. Buka menu **⚙ Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.
4. Kembali ke **< > Editor**, salin isi berkas berikut secara berurutan:
   1. `appsscript.json` (ganti isi file bawaan)
   2. `Config.gs` (**Ganti nama** `Kode.gs` bawaan menjadi `Config`)
   3. `Rahasia.gs`
   4. `Core.gs`
   5. `Auth.gs`
   6. `DriveFile.gs`
   7. `Operasional.gs`
   8. `PublikKonten.gs`
   9. `NotifAudit.gs`
   10. `Migrasi.gs`
   11. `Sistem.gs`
   12. `Seed.gs`
5. Simpan semua berkas (`Ctrl+S`), buka `Sistem.gs`, pilih fungsi **`setupAppEnvironment`**, lalu klik **▷ Jalankan**.
6. Berikan izin akses Google saat diminta (*Lanjutan → Buka ... (tidak aman) → Izinkan*).
7. Pada **Log eksekusi**, tunggu hingga muncul **`✅ Setup selesai`** dan **catat `Username` & `Password` Akses Darurat** (hanya muncul sekali di log ini; jika lupa, jalankan fungsi `resetAksesDarurat`).
8. *(Opsional)* Jalankan fungsi **`pasangTriggerMenit`** di `Sistem.gs` untuk memproses antrean email dan pemanasan cache otomatis tiap 1 menit.
   > **Catatan Kuota Trigger:** Akun Google gratis memiliki kuota eksekusi trigger harian (±90 menit/hari). Anda dapat mematikan pemanasan cache kapan saja dengan mengatur `KEEP_WARM = off` di Script Properties / Pengaturan.
9. Klik **Deploy → Deployment baru → Aplikasi web**:
   - **Jalankan sebagai**: `Saya` (*Me*)
   - **Yang memiliki akses**: `Siapa saja` (*Anyone*)
10. Salin **URL Aplikasi web** yang berakhiran `/exec`.

---

## 2. Pasang Frontend (GitHub → Vercel atau GitHub Pages)

1. Buka berkas `frontend/js/config.js` lalu ganti `TEMPEL_URL_EXEC_DARI_BAGIAN_A` dengan URL `/exec` Anda:
   ```javascript
   window.APP_CONFIG = {
     GAS_API_URL: 'https://script.google.com/macros/s/XXXX/exec',
     USE_DEMO_WHEN_UNCONFIGURED: false
   };
   ```
   *(Selama `GAS_API_URL` belum diisi, aplikasi otomatis berjalan dalam **Mode Pratinjau Demo** lokal agar tampilan bisa langsung diuji.)*

2. **Push folder `frontend/` ke GitHub**:
   ```powershell
   cd frontend
   git init
   git add .
   git commit -m "KNMPPEDULI-MANDANGIN v1.2.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/knmppeduli-mandangin.git
   git push -u origin main
   ```
   *(Saat diminta Password oleh Git, gunakan **Personal Access Token (PAT)** dengan scope `repo`.)*

3. **Deploy ke Vercel** *(Rekomendasi PRD)*:
   - Buka [vercel.com/new](https://vercel.com/new) → **Continue with GitHub** → pilih repository → **Framework Preset: `Other`** → **Deploy**.
   - Catat alamat situs Anda (mis. `https://knmppeduli-mandangin.vercel.app`).

4. **Alternatif: Deploy ke GitHub Pages**:
   - Di repository GitHub → **Settings → Pages → Source: Deploy from a branch → Branch `main` / `(root)` → Save**.

---

## 3. Aktifkan Google Sign-In (OAuth Client ID)

1. Buka [Google Cloud Console](https://console.cloud.google.com/projectcreate) → buat proyek **KNMPPEDULI-MANDANGIN**.
2. Buka **Google Auth Platform → Branding / Audience** → pilih **External** → **Publish app**.
3. Buka **Clients → Create client → Web application**.
4. Pada **Authorized JavaScript origins**, tambahkan domain Vercel/GitHub Pages Anda (tanpa `/` di akhir), misalnya:
   - `https://knmppeduli-mandangin.vercel.app`
   - `http://localhost:8080` *(jika diuji lokal)*
5. Salin **Client ID** (`...apps.googleusercontent.com`).
6. Buka aplikasi web Anda → masuk sementara lewat `#/login?darurat=1` (tab **Akses Darurat**) → menu **Pengaturan & Master Data → Sistem & Keamanan** → tempel **Google OAuth Client ID** → **Simpan**.
7. Setelah Client ID tersimpan, **`ronidwiriski99@gmail.com`** dapat langsung masuk lewat tombol **Masuk dengan Google** dan otomatis menjadi **Master Admin** aktif pertama.

---

## 4. Catatan Operasional Penting

- **Edit Langsung di Google Sheets:** Jika Anda mengubah data langsung di tab Spreadsheet (bukan lewat aplikasi), perubahan terlihat di aplikasi setelah cache kedaluwarsa (≤ 1 jam) atau langsung dengan menjalankan fungsi **`bersihkanCache()`** di `Core.gs` / menekan tombol **Segarkan** di Dashboard.
- **Migrasi Data Lama:** Buka **Pengaturan & Master Data → Migrasi Database**, masukkan ID/URL Spreadsheet lama, lalu klik **1. Pindai (Dry-Run)** sebelum **2. Jalankan Sinkronisasi**.
- **Pembaruan Kode Backend:** Jika mengubah `.gs`, pilih **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy** agar URL `/exec` tetap sama.
