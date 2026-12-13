# PANDUAN LENGKAP PINDAH LAPTOP & RUNNING PROJECT (PlasticLove)

Panduan ini digunakan jika project ingin dipindahkan atau dijalankan dari nol di laptop baru/laptop klien.

---

## 1. SOFTWARE YANG WAJIB DI-INSTALL DI LAPTOP BARU

Pastikan laptop tujuan sudah menginstal aplikasi berikut:

1. **Node.js (Versi LTS 20.x atau 22.x)**
   - Unduh di: https://nodejs.org
   - Saat instalasi, centang default (termasuk *Add to PATH* dan *npm*).
   - Cek instalasi via Command Prompt / PowerShell:
     ```bash
     node -v
     npm -v
     ```
2. **XAMPP** atau **Laragon** (Untuk Database MySQL)
   - Unduh XAMPP di: https://www.apachefriends.org
   - Yang wajib dijalankan nanti hanyalah modul **MySQL** (dan Apache untuk akses phpMyAdmin).
3. **Web Browser Modern**
   - Google Chrome, Microsoft Edge, atau Mozilla Firefox (yang mendukung WebGL / akselerasi grafis hardware).
4. **Visual Studio Code (VS Code)** (Disarankan)
   - Untuk mempermudah membuka folder dan membuka 2 terminal (Backend dan Frontend).

---

## 2. CARA MEMINDAHKAN FILE (PENTING!)

⚠️ **JANGAN MENYALIN FOLDER `node_modules`!**  
Folder `node_modules` ukurannya sangat besar (ratusan megabyte dan puluhan ribu file) serta rentan rusak/corrupt saat di-copy lewat flashdisk atau di-zip.

### Yang Harus Disalin:
Salin seluruh folder project `plasticlove`, **KECUALI**:
- ❌ `plasticlove/backend/node_modules/` (HAPUS/LEWATI)
- ❌ `plasticlove/frontend/node_modules/` (HAPUS/LEWATI)
- ❌ `plasticlove/frontend/dist/` (opsional, tidak perlu)

### Yang Wajib Ikut Terbawa:
- ✅ File `backend/.env`
- ✅ File `frontend/.env`
- ✅ File `database/plasticlove_full.sql`
- ✅ Folder `backend/uploads/` (beserta subfolder `logos`, `mockups`, `models`)
- ✅ Folder `frontend/public/`

---

## 3. LANGKAH-LANGKAH MENJALANKAN DI LAPTOP BARU (URUT)

### Langkah 1: Siapkan Database MySQL
1. Buka aplikasi **XAMPP Control Panel**.
2. Klik tombol **Start** pada **Apache** dan **MySQL** (pastikan warnanya hijau).
3. Buka browser dan buka: **`http://localhost/phpmyadmin`**
4. Klik menu **Databases** (Basis Data) di tab atas:
   - Buat database baru bernama: `plasticlove`
   - Klik **Create** (Buat).
5. Klik database `plasticlove` yang baru dibuat di sidebar kiri.
6. Buka tab **Import**:
   - Klik tombol **Choose File** (Pilih Berkas).
   - Arahkan ke file: `plasticlove/database/plasticlove_full.sql`
   - Gulir ke bawah lalu klik **Import**.
   - Pastikan muncul pesan sukses centang hijau (seluruh tabel berhasil dibuat).

---

### Langkah 2: Install Dependensi & Setup Backend
1. Buka folder `plasticlove/backend` di terminal (Command Prompt / PowerShell / Terminal VS Code).
2. Jalankan perintah untuk mengunduh package:
   ```bash
   npm install
   ```
   *(Tunggu sampai selesai)*

3. **Buat Akun Admin Pertama**:
   Jalankan perintah berikut:
   ```bash
   npm run create-admin -- admin "Administrator" owner
   ```
   - Ketik kata sandi (misal: `admin123` atau minimal 8 karakter).
   - Ketik ulang kata sandi untuk konfirmasi.
   - Muncul keterangan: `Akun owner "admin" dibuat.`

4. Jalankan server Backend:
   ```bash
   npm run dev
   ```
   *(Backend berjalan di `http://localhost:3000`)*. Biarkan terminal ini tetap menyala!

---

### Langkah 3: Install Dependensi & Jalankan Frontend
1. Buka jendela terminal BARU (jangan tutup terminal backend).
2. Arahkan ke folder `plasticlove/frontend`:
   ```bash
   cd plasticlove/frontend
   ```
3. Jalankan perintah install:
   ```bash
   npm install
   ```
   *(Tunggu sampai selesai)*

4. Jalankan dev server Frontend:
   ```bash
   npm run dev
   ```
   *(Frontend akan berjalan di `http://localhost:5173`)*.

---

### Langkah 4: Buka Aplikasi di Browser
Buka browser Anda dan akses:
- 🌐 **Halaman Pelanggan (Desain & Pesan):**  
  `http://localhost:5173`
- 🔐 **Halaman Login Admin:**  
  `http://localhost:5173/admin/login`  
  *(Login dengan username dan kata sandi yang Anda buat di Langkah 2)*.

---

## 4. CHECKLIST JIKA MENGALAMI KENDALA (TROUBLESHOOTING)

1. **Error: `connect ECONNREFUSED 127.0.0.1:3306`**
   - **Penyebab:** MySQL di XAMPP belum dinyalakan.
   - **Solusi:** Buka XAMPP Control Panel lalu Start MySQL.
2. **Error: "Origin tidak diizinkan" saat login admin**
   - **Penyebab:** Frontend berjalan di port selain 5173 (misal 5174).
   - **Solusi:** Tutup terminal frontend lalu jalankan ulang `npm run dev`, atau tambahkan port tersebut ke file `backend/.env` pada baris `CORS_ORIGIN`.
3. **Model 3D layar hitam / tidak muncul di browser:**
   - **Penyebab:** Hardware acceleration browser dimatikan.
   - **Solusi:** Masuk ke Settings browser -> cari *Hardware Acceleration* / *Akselerasi Grafis* -> pastikan aktif, lalu restart browser.

