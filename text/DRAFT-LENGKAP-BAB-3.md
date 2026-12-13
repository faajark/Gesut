# DRAF PENYEMPURNAAN DAN KELENGKAPAN BAB 3
**Judul Tugas Akhir:** Perancangan Multimedia Interaktif untuk Kustomisasi Desain Produk Sablon Plastik Berbasis Web  
**Penulis:** Abiyyu Farras Asya Prasetya (NPM: 23010086)  
**Program Studi:** Teknik Informatika — FTBS Universitas Dharma Wacana Metro  

---

> [!NOTE]
> Dokumen ini berisi materi pelengkap dan perbaikan untuk naskah **BAB 3 (Metodologi Penelitian)** agar memenuhi standar penulisan skripsi akademik bidang Teknik Informatika. Anda dapat langsung menyalin bagian-bagian di bawah ini ke dalam dokumen Word tugas akhir Anda.

---

## 1. SISTEMATIKA PENOMORAN SUBBAB YANG BENAR
Pada naskah PDF saat ini, setelah subbab **3.6**, penomoran kembali mundur menjadi **3.5.1 s.d. 3.5.5**. Susunan subbab yang baku dan runtut adalah sebagai berikut:

- **3.1 Jenis Penelitian**
- **3.2 Objek dan Subjek Penelitian**
- **3.3 Teknik Pengumpulan Data**
- **3.4 Teknik Analisis Data**
- **3.5 Tahapan Pengembangan Sistem (Metode Luther-Sutopo)**
  - 3.5.1 Concept (Konsep)
  - 3.5.2 Design (Perancangan)
  - 3.5.3 Material Collecting (Pengumpulan Bahan)
  - 3.5.4 Assembly (Pembuatan/Implementasi)
  - 3.5.5 Testing (Pengujian)
  - 3.5.6 Distribution (Distribusi)
- **3.6 Analisis Kebutuhan Sistem** *(BAGIAN BARU - WAJIB ADA)*
  - 3.6.1 Kebutuhan Fungsional (Functional Requirements)
  - 3.6.2 Kebutuhan Non-Fungsional (Non-Functional Requirements)
- **3.7 Perancangan Sistem (System Design)**
  - 3.7.1 Flowchart Alur Sistem
  - 3.7.2 Use Case Diagram
  - 3.7.3 Activity Diagram (Pelanggan & Admin)
  - 3.7.4 Sequence Diagram
  - 3.7.5 Class Diagram
- **3.8 Perancangan Basis Data (Database Design)**
  - 3.8.1 Entity-Relationship Diagram (ERD)
  - 3.8.2 Kamus Data / Spesifikasi Tabel Basis Data
- **3.9 Perancangan Antarmuka (User Interface Design / Wireframe)**
  - 3.9.1 Wireframe Halaman Beranda & Katalog
  - 3.9.2 Wireframe Halaman Editor Desain 3D
  - 3.9.3 Wireframe Dialog Pratinjau & Checkout
  - 3.9.4 Wireframe Panel Admin Pesanan
- **3.10 Rencana dan Instrumen Pengujian**
  - 3.10.1 Kisi-kisi Rencana Pengujian Black Box Testing
  - 3.10.2 Instrumen Pengujian System Usability Scale (SUS)

---

## 2. MATERI KELENGKAPAN: ANALISIS KEBUTUHAN SISTEM (SUBBAB 3.6)

### 3.6.1 Kebutuhan Fungsional (Functional Requirements)
Kebutuhan fungsional mendefinisikan fitur dan layanan yang harus disediakan oleh sistem multimedia interaktif PlasticLove bagi pengguna:

| Kode | Kebutuhan Fungsional | Deskripsi | Aktor Terkait |
|:---:|:---|:---|:---:|
| **F-01** | Menampilkan Katalog Produk | Sistem menampilkan daftar jenis kantong plastik (HD, PE, PP, Kemasan) beserta deskripsi, pilihan warna, dan dimensi ukuran. | Pelanggan |
| **F-02** | Pemilihan Opsi Kemasan | Pelanggan dapat memilih variasi jenis produk, warna plastik dasar, ukuran kemasan, dan jumlah pesanan (kuantitas). | Pelanggan |
| **F-03** | Pengunggahan Logo Sablon | Sistem memvalidasi format berkas logo (PNG, JPG, WebP) dengan batas ukuran maksimal 5 MB dan verifikasi *magic bytes*. | Pelanggan |
| **F-04** | Penambahan Teks Sablon | Pelanggan dapat memasukkan teks sablon kustom dan memilih warna teks melalui pemilih warna (*color picker*). | Pelanggan |
| **F-05** | Manipulasi Transformasi 3D | Pelanggan dapat menggeser posisi (*drag*), memperbesar/memperkecil (*scale*), dan memutar (*rotate*) logo maupun teks langsung pada mockup 3D. | Pelanggan |
| **F-06** | Pemilihan Sisi Cetak | Sistem mendukung penempatan dan penyuntingan elemen desain pada dua sisi: tampak depan (*front*) dan tampak belakang (*back*). | Pelanggan |
| **F-07** | Visualisasi 3D Interaktif | Sistem menyajikan model 3D realistis menggunakan Three.js dengan kontrol putar 360°, zoom, pencahayaan lingkungan, serta mode jaring poli (*wireframe*). | Pelanggan |
| **F-08** | Pemuatan Model Blender (.glb) | Sistem mendukung pemuatan model kantong 3D kustom hasil export Blender (`.glb`) dengan fallback otomatis ke jaring poli prosedural. | Pelanggan |
| **F-09** | Pengambilan Mockup (*Capture*) | Sistem menangkap tampilan 3D kanvas WebGL tampak depan dan belakang ke format resolusi tinggi (PNG) tanpa menampilkan garis bantu / grid. | Pelanggan |
| **F-10** | Integrasi Pemesanan WhatsApp | Sistem menyimpan data desain ke basis data, menyusun pesan format pemesanan otomatis, dan membuka tautan `wa.me` langsung ke admin. | Pelanggan |
| **F-11** | Autentikasi Pengelola (Admin) | Pengelola dapat login melalui rute `/admin/login` menggunakan sistem verifikasi sesi JWT *HttpOnly Cookie*, token CSRF, dan enkripsi Bcrypt. | Admin UMKM |
| **F-12** | Manajemen Pesanan Sablon | Admin dapat melihat daftar pesanan, memfilter status (`baru`, `diproses`, `selesai`, `batal`), melihat detail elemen desain, dan mengunduh berkas mockup. | Admin UMKM |
| **F-13** | Manajemen Hak Akses Pengguna | Akun dengan peran *owner* dapat menambah staf admin baru, mereset kata sandi, dan menonaktifkan akun staf. | Admin (Owner) |
| **F-14** | Pencatatan Audit Trail | Sistem secara otomatis mencatat setiap perubahan data sensitif (status pesanan, perubahan sandi, mutasi akun) ke dalam tabel `audit_logs`. | Sistem |

### 3.6.2 Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kode | Parameter | Spesifikasi Kebutuhan |
|:---:|:---|:---|
| **NF-01** | *Performance* (Kinerja) | Visualisasi 3D Three.js mampu berjalan lancar pada kecepatan minimal 30 FPS pada peramban modern (*Chrome, Edge, Firefox, Safari*) tanpa memerlukan instalasi plugin tambahan. |
| **NF-02** | *Security* (Keamanan) | Mencegah celah keamanan web umum melalui: validasi *magic bytes* unggahan berkas (anti shell script), proteksi CSRF (*Cross-Site Request Forgery*) pada mutasi admin, enkripsi password Bcrypt cost 12, dan pembatasan *origin* CORS. |
| **NF-03** | *Usability* (Kebergunaan) | Antarmuka editor dirancang responsif, intuitif, dan tidak mewajibkan login bagi pelanggan umum guna meminimalkan hambatan pemesanan (*zero-barrier friction*). Skor SUS ditargetkan minimal kategori *Good* (> 68). |
| **NF-04** | *Reliability* (Keandalan) | Terdapat mekanisme penyimpanan draf otomatis (*autosave*) menggunakan `sessionStorage` sehingga desain pelanggan tidak hilang saat peramban tidak sengaja ter-refresh. |
| **NF-05** | *Portability* | Sistem berjalan di lingkungan multi-platform (Windows, Linux, macOS) dengan basis arsitektur modular: Frontend React (Vite) dan Backend Express.js REST API. |

---

## 3. MATERI KELENGKAPAN: KAMUS DATA SPESIFIKASI TABEL BASIS DATA (SUBBAB 3.8.2)

Basis data relasional sistem bernama `plasticlove` (MariaDB/MySQL) terdiri dari 7 tabel dengan spesifikasi struktur sebagai berikut:

### 1. Tabel `products`
Menyimpan data katalog jenis kemasan plastik yang tersedia.
- **Primary Key (PK):** `id`
- **Unique Key:** `type`

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier unik produk (Auto Increment, PK) |
| `name` | VARCHAR | 50 | No | Nama komersial produk (contoh: "Plastik HD") |
| `type` | VARCHAR | 20 | No | Kode unik produk (`hd`, `pe`, `pp`, `kemasan`) |
| `description` | VARCHAR | 255 | Yes | Penjelasan karakteristik bahan dan fungsi kemasan |
| `model_file` | VARCHAR | 255 | Yes | Nama berkas 3D model eksternal Blender (`.glb`) |
| `model_offset` | JSON | - | Yes | Koreksi posisi dan skala model 3D impor |
| `image_url` | VARCHAR | 255 | Yes | Tautan foto fisik contoh kemasan sablon |
| `is_active` | TINYINT | 1 | No | Status aktif katalog (1 = tampil, 0 = nonaktif) |
| `created_at` | TIMESTAMP | - | No | Waktu rekaman dibuat (DEFAULT CURRENT_TIMESTAMP) |

### 2. Tabel `product_options`
Menyimpan variasi warna plastik dasar dan dimensi ukuran per produk.
- **Primary Key (PK):** `id`
- **Foreign Key (FK):** `product_id` mereferensikan `products(id)` ON DELETE CASCADE

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier unik opsi produk (PK) |
| `product_id` | INT | 11 | No | ID produk induk (FK) |
| `kind` | ENUM | `'color','size'` | No | Jenis opsi (pilihan warna atau ukuran) |
| `value` | VARCHAR | 20 | No | Nilai teknis (contoh: `#f5f5f5` atau `20x30`) |
| `label` | VARCHAR | 50 | No | Label teks (contoh: "Putih", "20 x 30 cm") |
| `sort_order` | INT | 11 | No | Urutan tampilan pada antarmuka (default: 0) |

### 3. Tabel `designs`
Menyimpan data induk desain kustomisasi yang dirancang oleh pelanggan.
- **Primary Key (PK):** `id`
- **Foreign Key (FK):** `product_id` mereferensikan `products(id)` ON DELETE CASCADE

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier unik sesi desain (PK) |
| `product_id` | INT | 11 | No | ID jenis produk kemasan yang dipilih (FK) |
| `warna` | VARCHAR | 20 | Yes | Kode warna hex bahan plastik yang dipilih |
| `mockup_front` | VARCHAR | 255 | Yes | Nama berkas gambar tangkapan layar sisi depan |
| `mockup_back` | VARCHAR | 255 | Yes | Nama berkas gambar tangkapan layar sisi belakang |
| `created_at` | TIMESTAMP | - | No | Waktu penyimpanan desain |

### 4. Tabel `design_elements`
Menyimpan rincian setiap elemen grafis (logo atau teks) yang ditempatkan pada desain.
- **Primary Key (PK):** `id`
- **Foreign Key (FK):** `design_id` mereferensikan `designs(id)` ON DELETE CASCADE

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier unik elemen desain (PK) |
| `design_id` | INT | 11 | No | ID desain induk pemilik elemen (FK) |
| `type` | ENUM | `'logo','text'` | No | Jenis elemen sablon |
| `side` | ENUM | `'front','back'` | No | Sisi penempatan elemen pada kemasan plastik |
| `content` | VARCHAR | 255 | Yes | Berkas gambar (logo) atau untaian string (teks) |
| `color` | VARCHAR | 7 | Yes | Kode warna hex khusus untuk elemen teks |
| `pos_x` | DECIMAL | 5,4 | No | Posisi horizontal relatif (-1.0000 s.d. 1.0000) |
| `pos_y` | DECIMAL | 5,4 | No | Posisi vertikal relatif (-1.0000 s.d. 1.0000) |
| `skala` | DECIMAL | 5,4 | No | Faktor perbesaran elemen (0.0500 s.d. 1.0000) |
| `rotasi` | DECIMAL | 6,2 | No | Sudut kemiringan rotasi (-360.00° s.d. 360.00°) |

### 5. Tabel `orders`
Menyimpan rekapitulasi data pesanan yang diteruskan oleh pelanggan.
- **Primary Key (PK):** `id`
- **Foreign Key (FK):** `design_id` mereferensikan `designs(id)` ON DELETE SET NULL

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Nomor registrasi pesanan (PK) |
| `design_id` | INT | 11 | Yes | Relasi ke ID desain kemasan (FK) |
| `quantity` | INT | 11 | No | Jumlah pesanan kantong plastik (minimal 1) |
| `ukuran_label` | VARCHAR | 50 | Yes | Snapshot teks ukuran saat dipesan (contoh: "20 x 30 cm") |
| `warna_label` | VARCHAR | 50 | Yes | Snapshot teks warna saat dipesan (contoh: "Putih") |
| `finishing` | VARCHAR | 30 | Yes | Pilihan jenis pegangan/finishing kemasan |
| `catatan` | TEXT | - | Yes | Catatan instruksi khusus dari pemesan |
| `total_price` | DECIMAL | 10,2 | Yes | Estimasi total biaya pesanan sablon |
| `status` | ENUM | `'baru','diproses','selesai','batal'` | No | Status progres pengerjaan (Default: `'baru'`) |
| `whatsapp_contact` | VARCHAR | 50 | Yes | Nomor kontak WhatsApp pemesan |
| `created_at` | TIMESTAMP | - | No | Waktu formulir pesanan dikirimkan |

### 6. Tabel `users`
Menyimpan akun kredensial pengelola toko UMKM dengan sistem otorisasi berbasis peran.
- **Primary Key (PK):** `id`
- **Unique Key:** `username`

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier pengguna admin (PK) |
| `username` | VARCHAR | 50 | No | Nama pengguna unik untuk proses login |
| `password_hash` | VARCHAR | 100 | No | Hash kata sandi terenkripsi algoritma Bcrypt (cost 12) |
| `display_name` | VARCHAR | 100 | No | Nama lengkap admin pengelola |
| `role` | ENUM | `'owner','staff'` | No | Peran otorisasi (owner memiliki akses penuh) |
| `is_active` | TINYINT | 1 | No | Status aktif akun (1 = aktif, 0 = dinonaktifkan) |
| `token_version` | INT | 11 | No | Versi token JWT untuk mekanisme pencabutan sesi (*revoke*) |
| `failed_attempts` | INT | 11 | No | Penghitung gagal login untuk mitigasi *brute-force* |
| `locked_until` | DATETIME | - | Yes | Waktu penguncian sementara jika salah sandi $\ge 5$ kali |
| `last_login_at` | DATETIME | - | Yes | Waktu terakhir kali berhasil login |
| `created_at` | TIMESTAMP | - | No | Waktu pembuatan akun admin |

### 7. Tabel `audit_logs`
Menyimpan rekam jejak aktivitas operasional admin untuk keamanan sistem.
- **Primary Key (PK):** `id`
- **Foreign Key (FK):** `user_id` mereferensikan `users(id)` ON DELETE SET NULL

| Nama Kolom | Tipe Data | Panjang/Nilai | Null | Keterangan |
|:---|:---|:---:|:---:|:---|
| `id` | INT | 11 | No | Identifier catatan audit (PK) |
| `user_id` | INT | 11 | Yes | ID pengguna yang melakukan aksi (FK) |
| `username` | VARCHAR | 50 | Yes | Salinan username saat aksi dilakukan |
| `action` | VARCHAR | 50 | No | Nama tindakan (`order_status`, `password_changed`, dll) |
| `target_type` | VARCHAR | 30 | Yes | Tipe objek yang dimodifikasi (`order`, `user`) |
| `target_id` | INT | 11 | Yes | ID entitas target |
| `detail` | TEXT | - | Yes | Payload data perubahan dalam format string JSON |
| `ip` | VARCHAR | 45 | Yes | Alamat IP komputer klien pengeksekusi |
| `created_at` | TIMESTAMP | - | No | Waktu pencatatan rekam jejak audit |

---

## 4. MATERI KELENGKAPAN: RANCANGAN ANTARMUKA / WIREFRAME (SUBBAB 3.9)

Perancangan tata letak antarmuka pengguna (*User Interface Layout*) mengacu pada tata visual aplikasi yang telah dibangun:

### 1. Wireframe Halaman Editor Desain 3D (Halaman Utama Kustomisasi)
Halaman ini merupakan inti dari aplikasi multimedia interaktif, dibagi menjadi 3 zona fungsional:
```
+-------------------------------------------------------------------------+
| [Logo PlasticLove]    Beranda   Produk   Mulai Desain   Tentang Kami    |
+-------------------------------------------------------------------------+
| [HD] [PE] [PP] [Kemasan]                            [Reset Desain Baru] |
+-------------------------------------+-----------------------------------+
|                                     | [Panel Pengaturan Desain]         |
|                                     | Pilihan Sisi: (o) Depan  ( ) Belakang
|            CANVAS 3D                |-----------------------------------|
|          (THREE.JS VIEW)            | Pilihan Warna Bahan:              |
|                                     | [Putih] [Hitam] [Merah] [Biru] .. |
|     [ Model Kantong Plastik ]       |-----------------------------------|
|   Interaksi: Drag, Rotate, Zoom     | Pilihan Ukuran & Jumlah:          |
|                                     | Ukuran: [ 20 x 30 cm v ]          |
|                                     | Jumlah: [ 100 ] pcs               |
|                                     |-----------------------------------|
|                                     | Elemen Desain Sablon:             |
|                                     | [+ Unggah Logo]  [+ Tambah Teks]  |
|                                     | - Daftar Logo aktif               |
|                                     | - Input Teks & Color picker       |
|                                     |-----------------------------------|
|                                     | [Estimasi Harga: Rp 150.000]      |
| [ ] Tampilkan Jaring Poli           | [LIHAT HASIL MOCKUP & PESAN]      |
+-------------------------------------+-----------------------------------+
| (c) 2026 PlasticLove - Panel Admin                                      |
+-------------------------------------------------------------------------+
```

### 2. Wireframe Dialog Pratinjau Mockup & Konfirmasi WhatsApp
Muncul setelah pelanggan menekan tombol "Lihat Hasil Mockup":
```
+-------------------------------------------------------------------------+
| Pratinjau Hasil Desain Sablon                             [Tutup (X)]   |
+-------------------------------------------------------------------------+
|    [ Gambar Mockup Sisi Depan ]      [ Gambar Mockup Sisi Belakang ]    |
|             (Resolusi Tinggi)                 (Resolusi Tinggi)         |
|                                                                         |
|    [Unduh Tampak Depan]              [Unduh Tampak Belakang]            |
|-------------------------------------------------------------------------|
| Ringkasan Pesanan:                                                      |
| - Produk : Plastik HD 20 x 30 cm (Warna: Putih)                        |
| - Jumlah : 500 pcs                                                      |
| - Estimasi Total : Rp 325.000                                           |
|-------------------------------------------------------------------------|
| [ Kembali Menyunting ]                    [ PESAN SEKARANG VIA WHATSAPP ]|
+-------------------------------------------------------------------------+
```

### 3. Wireframe Dashboard Admin Pengelolaan Pesanan (`/admin`)
Halaman panel khusus pengelola UMKM tanpa navbar pengguna:
```
+-------------------------------------------------------------------------+
| [PlasticLove Admin]  [Pesanan]  [Pengguna (Owner)]  [Kata Sandi]  Keluar|
+-------------------------------------------------------------------------+
| Daftar Pesanan Masuk                                                    |
| Filter Status: [ Semua ]  [ Baru (3) ]  [ Diproses (2) ]  [ Selesai ]   |
+-------------------------------------------------------------------------+
| ID | Mockup Depan/Belakang | Produk | Warna/Ukuran | Jumlah | Status   | Aksi
|----|-----------------------|--------|--------------|--------|----------|-----
| #1 | [Img-Front] [Img-Back]| HD     | Putih / 20x30| 500 pcs| [Baru v] | [Detail]
| #2 | [Img-Front] [Img-Back]| PE     | Bening/ 25x35| 1000pcs| [Prosesv]| [Detail]
+-------------------------------------------------------------------------+
```

---

## 5. MATERI KELENGKAPAN: RENCANA & INSTRUMEN PENGUJIAN (SUBBAB 3.10)

### 3.10.1 Kisi-Kisi Rencana Pengujian Black Box Testing
Pengujian fungsional *black box* berfokus pada masukan (*input*) dan keluaran (*output*) antarmuka aplikasi:

| No | Modul / Fitur yang Diuji | Skenario Pengujian | Hasil yang Diharapkan | Kriteria Keberhasilan |
|:---:|:---|:---|:---|:---:|
| 1 | Pemilihan Produk & Variasi | Mengklik tombol tipe plastik (HD, PE, PP, Kemasan) dan memilih warna/ukuran. | Model 3D pada viewport berubah tekstur warnanya secara seketika dan opsi ukuran ter-update. | Sesuai / Tidak |
| 2 | Unggah Berkas Logo Valid | Mengunggah gambar berekstensi PNG/JPG dengan ukuran < 5 MB. | Logo berhasil dimuat ke kanvas 2D dan langsung muncul pada permukaan 3D kemasan. | Sesuai / Tidak |
| 3 | Validasi Berkas Tidak Valid | Mengunggah berkas non-gambar (misal file .exe, .pdf, atau gambar > 5 MB). | Sistem menampilkan pesan kesalahan dan menolak pemrosesan berkas. | Sesuai / Tidak |
| 4 | Manipulasi Elemen 3D | Mengklik dan menyeret (*drag*) logo/teks, mengubah skala perbesaran, dan memutar sudut. | Elemen berpindah posisi, membesar/mengecil, dan berputar pada permukaan 3D sesuai kursor. | Sesuai / Tidak |
| 5 | Pergantian Sisi Depan/Belakang | Memilih radio button sisi belakang dan menempatkan teks. | Elemen hanya tampil pada sisi belakang model 3D dan tidak tembus ke sisi depan. | Sesuai / Tidak |
| 6 | Visualisasi Jaring Poli (Wireframe) | Mengaktifkan saklar (*toggle switch*) "Tampilkan jaring poli". | Model 3D beralih ke mode wireframe transparan memperlihatkan struktur poligon mesh. | Sesuai / Tidak |
| 7 | Pengambilan Mockup (*Capture*) | Menekan tombol "Lihat Hasil Mockup". | Sistem otomatis me-render tampak depan dan belakang tanpa garis bantu menjadi 2 file PNG. | Sesuai / Tidak |
| 8 | Checkout & Integrasi WhatsApp | Menekan tombol "Pesan via WhatsApp". | Desain tersimpan ke basis data MariaDB dan browser otomatis membuka tautan `wa.me` ke admin. | Sesuai / Tidak |
| 9 | Autentikasi Admin Login | Memasukkan username dan kata sandi yang terdaftar di halaman `/admin/login`. | Sistem memvalidasi kredensial, menyimpan cookie sesi JWT, dan mengalihkan ke dashboard. | Sesuai / Tidak |
| 10 | Mitigasi Brute Force Admin | Memasukkan kata sandi salah sebanyak 5 kali berturut-turut. | Akun dikunci sementara (*locked*) selama 15 menit dan aksi dicatat pada `audit_logs`. | Sesuai / Tidak |
| 11 | Pembaruan Status Pesanan | Admin mengganti status pesanan dari `baru` menjadi `diproses`. | Status pesanan pada database terbarukan dan antarmuka menampilkan label status yang sesuai. | Sesuai / Tidak |

### 3.10.2 Instrumen Pengujian System Usability Scale (SUS)
Evaluasi pengalaman dan kemudahan pengguna dilakukan dengan menyebarkan kuesioner berskala Likert 1 s.d. 5 (1 = Sangat Tidak Setuju, 5 = Sangat Setuju) berdasarkan 10 butir pertanyaan standar SUS:

| No | Butir Pernyataan Instrumen SUS | 1 (STS) | 2 (TS) | 3 (N) | 4 (S) | 5 (SS) |
|:---:|:---|:---:|:---:|:---:|:---:|:---:|
| Q1 | Saya merasa ingin sering menggunakan aplikasi kustomisasi sablon plastik ini kembali. | | | | | |
| Q2 | Saya merasa antarmuka aplikasi ini terlalu rumit untuk digunakan. | | | | | |
| Q3 | Saya merasa aplikasi ini mudah digunakan untuk mendesain sablon kemasan. | | | | | |
| Q4 | Saya membutuhkan bantuan dari orang teknis agar dapat menggunakan aplikasi ini. | | | | | |
| Q5 | Saya merasa berbagai fitur (3D, penempatan logo, pilihan warna) terintegrasi dengan sangat baik. | | | | | |
| Q6 | Saya merasa ada terlalu banyak hal yang tidak konsisten pada aplikasi ini. | | | | | |
| Q7 | Saya rasa kebanyakan orang akan dapat mempelajari aplikasi ini dengan sangat cepat. | | | | | |
| Q8 | Saya merasa aplikasi ini sangat membingungkan saat memanipulasi posisi desain. | | | | | |
| Q9 | Saya merasa sangat percaya diri saat mengoperasikan fitur-fitur pada aplikasi ini. | | | | | |
| Q10 | Saya perlu membiasakan diri terlebih dahulu sebelum saya merasa nyaman menggunakan aplikasi ini. | | | | | |

**Aturan Penilaian Skor SUS:**
- Untuk pertanyaan bernomor **ganjil** (Q1, Q3, Q5, Q7, Q9): Skor Butir = `Nilai Skala - 1`
- Untuk pertanyaan bernomor **genap** (Q2, Q4, Q6, Q8, Q10): Skor Butir = `5 - Nilai Skala`
- **Total Skor SUS Pengguna** = `(Jumlah Skor Butir Q1 s.d. Q10) x 2.5` (Rentang nilai: 0 s.d. 100).
- Kategori kelayakan skor: Skor $> 68$ masuk dalam kategori *Above Average / Acceptable (Good)*.

