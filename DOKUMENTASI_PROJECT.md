# Dokumentasi Teknis & Analisis Project: PlasticLove

Dokumen ini disusun sebagai referensi teknis lengkap bagi **IT Support**, **Developer**, maupun **AI Assistant** untuk memahami arsitektur, alur bisnis, struktur kode, skema basis data, kontrak API, mekanisme keamanan, serta cara operasional dan troubleshooting aplikasi **PlasticLove**.

---

## 1. Ringkasan Eksekutif

**PlasticLove** adalah aplikasi web **kustomisasi kemasan plastik 3D interaktif** beserta **sistem manajemen pesanan (admin dashboard)**.

### Alur Bisnis Utama
1. **Pelanggan (Publik — tanpa login):**
   - Memilih jenis produk plastik (`Plastik HD`, `Plastik PP`, atau `Kemasan` / *standing pouch*).
   - Mengatur warna plastik, mode pembelian (`Per Satuan (pcs)` vs `Per Bal / Per Pack`), ukuran, jumlah, dan catatan pesanan.
   - Menambahkan elemen desain (unggah hingga 5 logo dan hingga 5 teks) pada **sisi depan** (`front`) maupun **sisi belakang** (`back`), serta mengatur posisi, skala, dan rotasi langsung di atas model 3D maupun melalui slider presisi.
   - Melihat pratinjau hasil render mockup tampak depan dan belakang, mengunduh gambar PNG, lalu menekan **Pesan via WhatsApp**.
   - Sistem menyimpan desain + gambar mockup ke backend (`POST /api/designs`), mencatat pesanan (`POST /api/orders`), lalu membuka tautan WhatsApp (`wa.me`) berisi ringkasan pesanan dan tautan mockup. Jika server tidak tersedia, aplikasi tetap mengunduh mockup secara lokal dan membuka WhatsApp dengan catatan lampiran manual.
2. **Pengelola / Admin (`staff` & `owner`):**
   - Login ke `/admin/login` menggunakan akun yang dibuat melalui CLI (`create-admin`) atau oleh `owner`.
   - Melihat daftar pesanan masuk, memfilter berdasarkan status (`baru`, `diproses`, `selesai`, `batal`), memeriksa detail desain, melihat/mengunduh mockup & logo asli pelanggan, serta memperbarui status pesanan.
   - Khusus peran `owner`: menghapus pesanan (beserta file mockup & logo terkait) dan mengelola akun admin (`staff` / `owner`).

---

## 2. Tech Stack

### Frontend (`frontend/`)
- **Framework & Bahasa:** React `19.2.x`, TypeScript `~6.0.2`, Vite `8.3.x`
- **Routing:** `react-router-dom` `7.18.x`
- **State Management:** `zustand` `5.0.x`
- **3D & Grafis:** `three` `0.186.x`, `@react-three/fiber` `9.8.x`, `@react-three/drei` `10.7.x`, HTML5 2D Canvas API (pembuatan tekstur dinamis)
- **Styling & Ikon:** Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Linter:** `oxlint`

### Backend (`backend/`)
- **Runtime:** Node.js (ES Modules / `"type": "module"`)
- **Web Framework:** Express `5.3.x`
- **Database Driver:** `mysql2` `3.24.x` (`mysql2/promise` connection pool)
- **Upload File:** `multer` `2.4.x` (memory storage + validasi *magic bytes*)
- **Keamanan & Middleware:** `helmet` `8.3.x`, `cors`, `express-rate-limit` `8.7.x`, `cookie-parser`, `jsonwebtoken` `9.0.x`, `bcryptjs` `3.0.x`, `dotenv`

### Database (`database/`)
- **DBMS:** MariaDB 10.4 / MySQL (kompatibel XAMPP & Laragon), charset `utf8mb4_general_ci`, engine `InnoDB`.

---

## 3. Struktur Direktori & Peta File

```text
plasticlove/
├── PANDUAN_PINDAH_LAPTOP.md      # Panduan instalasi & migrasi ke laptop baru
├── DOKUMENTASI_PROJECT.md        # Dokumen ini (overview teknis untuk AI / IT Support)
├── database/
│   ├── schema.sql                # DDL seluruh tabel (7 tabel)
│   ├── seed.sql                  # Data awal produk (id 1=hd, 3=pp, 4=kemasan) & opsi warna/ukuran
│   ├── plasticlove_full.sql      # Gabungan schema + seed siap import
│   ├── backup-plasticlove-20261020.sql
│   └── migrations/               # Skrip migrasi inkremental (001, 002, 003)
├── docs/                         # Diagram sistem, wireframe admin (.svg) & skrip generator dokumen
├── backend/
│   ├── .env / .env.example       # Konfigurasi environment backend
│   ├── package.json
│   ├── scripts/
│   │   ├── create-admin.js       # CLI pembuat / reset akun admin
│   │   └── rename-legacy-uploads.js # Migrasi nama file upload lama ke hex acak 128-bit
│   ├── test/
│   │   └── security.test.js      # Suite test keamanan & API (butuh server & DB aktif)
│   ├── uploads/
│   │   ├── logos/                # File logo pelanggan (PRIVAT, hanya via /api/admin/logos/:name)
│   │   ├── mockups/              # Hasil render mockup depan/belakang (PUBLIK via /api/mockups/:name)
│   │   └── models/               # Opsional: berkas .glb/.gltf di backend (/api/models/:name)
│   └── src/
│       ├── index.js              # Entry point Express, Helmet, CORS, static serving mockup/model, router
│       ├── config.js             # Validasi & pembacaan env (JWT_SECRET, cookie, CORS, lockout)
│       ├── db/pool.js            # Pool koneksi MySQL (connectionLimit: 10)
│       ├── auth/
│       │   ├── middleware.js     # checkOrigin, requireAuth, requireRole, requireCsrf, adminOnly
│       │   ├── tokens.js         # Sign/verify JWT HS256, cookie session, safeEqual
│       │   ├── password.js       # Validasi kompleksitas sandi, bcrypt hash/verify, DUMMY_HASH
│       │   └── audit.js          # Pencatatan aksi admin ke tabel audit_logs
│       ├── lib/files.js          # Validasi magic bytes (sniffImage), saveImage, removeFile, regex nama
│       └── routes/
│           ├── products.js       # GET /api/products
│           ├── designs.js        # POST /api/designs (multipart upload + transaksi DB)
│           ├── orders.js         # POST/GET/PATCH/DELETE /api/orders
│           ├── auth.js           # Login, logout, /me, ganti sandi
│           ├── admin.js          # GET /api/admin/logos/:name
│           └── users.js          # CRUD user admin (khusus owner)
└── frontend/
    ├── .env / .env.example       # Konfigurasi Vite & variabel publik (VITE_*)
    ├── vite.config.ts            # Proxy /api -> VITE_PROXY_TARGET (hapus header Origin saat dev)
    ├── public/models/            # Aset 3D Blender: hd.glb (~15MB), pp.glb (~2.5MB), kemasan.glb (~89KB)
    └── src/
        ├── App.tsx               # Definisi route publik & terproteksi (/admin/*)
        ├── types/index.ts        # Tipe TypeScript inti (Product, DesignElement, dll.)
        ├── store/
        │   ├── designStore.ts    # State designer 3D, katalog produk, logo, teks, transformasi
        │   └── authStore.ts      # State sesi admin & CSRF token
        ├── lib/
        │   ├── api.ts            # Fetch wrapper (credentials: 'include', auto X-CSRF-Token, 401 handler)
        │   ├── config.ts         # Pembacaan env VITE_*, helper mockupSrc, modelSrc, isReachableUrl
        │   ├── products.ts       # Data produk fallback/bawaan (warna, ukuran satuan/paket, harga, shape)
        │   ├── useProducts.ts    # Hook sinkronisasi katalog API ke designStore
        │   ├── colors.ts         # Katalog warna searchable & normalisasi kode hex
        │   ├── price.ts          # Perhitungan estimasi harga & format Rupiah
        │   ├── pouchGeometry.ts  # Generator mesh 3D prosedural (fallback jika .glb tidak tersedia)
        │   ├── frontTexture.ts   # Renderer Canvas 2D (drawSide), hit-testing, transform handle
        │   ├── viewerStore.ts    # Bridge ke WebGLRenderer/Camera/Controls & fungsi captureMockup
        │   ├── draft.ts          # Auto-save & restore draf desain ke sessionStorage
        │   ├── order.ts          # Orkestrasi captureMockup + FormData + POST design & order
        │   └── whatsapp.ts       # Penyusun pesan & URL wa.me
        ├── models/
        │   └── ProductMesh.tsx   # Loader GLB (buildGlbSides) / mesh prosedural + interaksi drag/scale/rotate
        ├── components/
        │   ├── layout/Layout.tsx # Navbar & layout halaman publik
        │   ├── designer/
        │   │   ├── Viewer3D.tsx      # Canvas Three.js, pencahayaan, OrbitControls, ViewerBridge
        │   │   ├── ControlPanel.tsx  # Panel kontrol warna, ukuran/jumlah, logo, teks, slider presisi
        │   │   ├── OrderSummary.tsx  # Ringkasan harga & tombol pratinjau
        │   │   └── PreviewDialog.tsx # Modal pratinjau mockup, unduh PNG, & kirim ke WhatsApp
        │   └── admin/
        │       ├── RequireAuth.tsx   # Route guard berbasis sesi & role
        │       └── AdminLayout.tsx   # Navigasi panel admin & tombol logout
        └── pages/
            ├── Home.tsx, ChooseProduct.tsx, Designer.tsx, About.tsx, Placeholder.tsx
            └── AdminLogin.tsx, AdminOrders.tsx, AdminPassword.tsx, AdminUsers.tsx
```

> **Catatan Folder Tambahan:** Di dalam repositori terdapat folder `backend/backend/uploads` (sisa struktur lama) serta `tugasakhir/` dan `text/` (dokumen/referensi luar aplikasi). Aplikasi aktif menggunakan `backend/uploads/`.

---

### Wireframe Halaman Admin

Wireframe berikut menggambarkan halaman admin yang tersedia di aplikasi. Halaman pengguna hanya dapat diakses oleh `owner`; dialog detail pesanan merupakan state pada halaman pesanan.

- [Login admin (`/admin/login`)](./docs/wireframes/admin-login.svg)
- [Pesanan masuk dan dialog detail (`/admin`)](./docs/wireframes/admin-pesanan.svg)
- [Ganti kata sandi (`/admin/sandi`)](./docs/wireframes/admin-sandi.svg)
- [Pengguna admin (`/admin/pengguna`, owner)](./docs/wireframes/admin-pengguna.svg)

## 4. Arsitektur Sistem & Aliran Data

### A. Pola Komunikasi Frontend ↔ Backend (Same-Origin Proxy)
- Secara default (`VITE_API_URL` kosong), frontend memanggil `/api/...` pada origin yang sama.
- Saat **development/preview**, `frontend/vite.config.ts` meneruskan `/api` ke `VITE_PROXY_TARGET` (default `http://localhost:3000`) dan menghapus header `origin` pada request yang diproksi agar cookie sesi bersifat *first-party* serta terhindar dari penolakan port dev yang berbeda.
- Saat **produksi**, disarankan memakai *reverse proxy* (Nginx/Caddy) pada satu domain yang meneruskan `/api/*` ke Express (`:3000`) dan menyajikan `frontend/dist` sebagai root.

### B. Arsitektur Desainer 3D (`Viewer3D.tsx`, `ProductMesh.tsx`, `frontTexture.ts`)
1. **Geometri Model 3D:**
   - `ProductMesh.tsx` memeriksa ketersediaan file `.glb` (default `/models/hd.glb`, `/models/pp.glb`, `/models/kemasan.glb` di `frontend/public/models/`) melalui `HEAD` request.
   - Jika valid (status 200 dan bukan `text/html`), komponen `BlenderModel` memuat GLB dengan `useGLTF`, lalu `buildGlbSides()` memusatkan mesh, menormalkan orientasi dan skala sesuai rasio dimensi produk (`width x height` dengan `WORLD_HEIGHT = 3`), membuat UV planar `0..1`, serta memisahkan segitiga menjadi sisi `front` dan `back`.
   - Jika `.glb` tidak tersedia, sistem otomatis menggunakan geometri prosedural `createPouchSide()` (`48 x 72` segmen).
2. **Tekstur Dinamis & Interaksi Langsung:**
   - Masing-masing sisi memiliki `THREE.CanvasTexture` beresolusi lebar `1024 px` (tinggi proporsional terhadap rasio ukuran produk).
   - `drawSide()` menggambar warna dasar, logo, teks, dan *bounding box + corner/rotate handles* elemen yang sedang dipilih. Tekstur sisi belakang digambar dengan `mirrored: true` agar terbaca normal saat kamera memandang sisi `-Z`.
   - Pointer event pada `<canvas>` menggunakan `THREE.Raycaster` ke mesh depan/belakang untuk mengizinkan **klik-pilih, geser (drag), ubah skala (corner handle), dan rotasi (rotate handle, snap 15° dengan Shift)** langsung di permukaan 3D, sambil menyinkronkan ke `useDesignStore`.
3. **Pengambilan Gambar Mockup (`capture`):**
   - `ViewerBridge` memposisikan kamera ke `[0, 0.3, 6]` (depan) dan `[0, 0.3, -6]` (belakang), menyembunyikan sementara seleksi & wireframe, merender kedua frame, mengecilkan hasil ke lebar maks `1024 px` (`downscalePng`), lalu mengembalikan posisi kamera pengguna seperti semula.

### C. Persistensi Draf Lokal (`draft.ts`)
- Setiap perubahan pada `useDesignStore` otomatis disimpan ke `window.sessionStorage` dengan key `plasticlove:draft` (*debounce* 600 ms).
- Batas aman ukuran payload adalah `3.500.000` karakter (`MAX_BYTES`); jika logo terlalu besar hingga melebihi batas, draf tetap disimpan tanpa logo.

### D. Alur Pemesanan (`order.ts` & `PreviewDialog.tsx`)
1. Pelanggan menekan **Pesan via WhatsApp**. Browser membuka tab awal WhatsApp (`WHATSAPP_START_URL`) secara sinkron di dalam event klik untuk menghindari *popup blocker*.
2. Frontend mengirim `FormData` ke `POST /api/designs` berisi `product_id`, `warna`, JSON `elements` (maks 10 elemen), file `logo` asli (maks 5), `mockup_front`, dan `mockup_back`.
3. Setelah mendapat `design.id`, frontend mengirim `POST /api/orders` berisi `design_id`, `quantity`, `ukuran_label`, `warna_label`, `catatan`, dan `total_price`.
4. URL tab WhatsApp diarahkan ke `https://wa.me/<VITE_WA_NUMBER>?text=...`. Tautan gambar `PUBLIC_URL/api/mockups/<filename>` **hanya** disisipkan jika `isReachableUrl(PUBLIC_URL)` bernilai `true` (bukan `localhost`, loopback, IP privat, atau `.local`).

---

## 5. Skema Basis Data (`database/schema.sql`)

Database `plasticlove` menggunakan 7 tabel `InnoDB`:

| Tabel | Fungsi Utama | Kolom & Catatan Penting |
| :--- | :--- | :--- |
| `products` | Katalog jenis produk | `id`, `name`, `type` (`UNIQUE`: `hd`, `pp`, `kemasan`), `description`, `model_file`, `model_offset` (JSON), `image_url`, `is_active` |
| `product_options` | Opsi warna & ukuran per produk | `product_id` (FK CASCADE), `kind` (`'color' \| 'size'`), `value`, `label`, `sort_order` |
| `designs` | Header desain yang disimpan | `id`, `product_id` (FK CASCADE), `warna` (hex), `ukuran_option_id`, `mockup_front`, `mockup_back`, `created_at` |
| `design_elements` | Elemen logo/teks pada desain | `design_id` (FK CASCADE), `type` (`'logo' \| 'text'`), `side` (`'front' \| 'back'`), `content` (nama file logo atau isi teks), `color`, `pos_x`, `pos_y`, `skala`, `rotasi` |
| `orders` | Transaksi pesanan pelanggan | `id`, `design_id` (FK `ON DELETE SET NULL`), `quantity`, `ukuran_label`, `warna_label`, `finishing`, `catatan`, `total_price`, `status` (`'baru' \| 'diproses' \| 'selesai' \| 'batal'`), `whatsapp_contact`, `created_at` |
| `users` | Akun admin (`owner` / `staff`) | `id`, `username` (UNIQUE), `password_hash`, `display_name`, `role`, `is_active`, `token_version`, `failed_attempts`, `locked_until`, `last_login_at` |
| `audit_logs` | Jejak aktivitas admin | `id`, `user_id` (FK SET NULL), `username` (salinan teks), `action`, `target_type`, `target_id`, `detail` (JSON string maks 2000 char), `ip`, `created_at` |

### Aturan Penting pada Data
- **Snapshot label di `orders`:** `ukuran_label` dan `warna_label` disimpan sebagai teks agar data pesanan historis tidak rusak jika master produk berubah.
- **Anti-duplikasi & kedaluwarsa `design_id`:** Satu `design_id` hanya dapat dipakai untuk **1 pesanan**, dan harus dipesan maksimal **30 menit** setelah dibuat (`DESIGN_WINDOW_MINUTES = 30`). Jika lewat atau sudah terpakai, `POST /api/orders` mengembalikan `409 Conflict`.
- **Pembersihan otomatis saat hapus pesanan:** `DELETE /api/orders/:id` menghapus row `orders`, menghapus `designs` (dan `design_elements` via `ON DELETE CASCADE`) jika tidak dirujuk pesanan lain, lalu menghapus file fisik mockup & logo dari disk.

---

## 6. Kontrak API Backend (`backend/src/routes/`)

### Endpoint Publik (Tanpa Login)
| Method & Path | Deskripsi | Catatan Validasi / Respons |
| :--- | :--- | :--- |
| `GET /api/health` | Health check server | `{ ok: true }` |
| `GET /api/products` | Katalog produk aktif + warna & ukuran | Hanya `is_active = 1` |
| `POST /api/designs` | Simpan desain & upload file | `multipart/form-data`: maks 5 logo (`png/jpg/webp`), `mockup_front` & `mockup_back` (`png/jpg`), maks 5 MB/file, maks 10 elemen |
| `POST /api/orders` | Buat pesanan baru | Wajib `design_id` valid & segar (<= 30 menit, belum terpakai); `quantity` diclamp `1..1.000.000`; `total_price` diclamp `0..99.999.999,99` |
| `GET /api/mockups/:name` | Akses file gambar mockup publik | Alias lama `/uploads/mockups/:name` masih aktif; hanya nama hex 32-char + `png/jpg/webp` |
| `GET /api/models/:name` | Akses file model 3D `.glb/.gltf/.bin` | Alias `/uploads/models/:name`; membaca dari `backend/uploads/models/` |

### Endpoint Autentikasi (`/api/auth`)
| Method & Path | Akses | Deskripsi |
| :--- | :--- | :--- |
| `POST /api/auth/login` | Publik (Rate Limit) | Verifikasi username/password, set cookie sesi `httpOnly`, kembalikan `{ user, csrf }` |
| `POST /api/auth/logout` | Publik | Menghapus cookie sesi (`204 No Content`) |
| `GET /api/auth/me` | Login (`requireAuth`) | Memulihkan sesi & mengembalikan `{ user, csrf }` (`Cache-Control: no-store`) |
| `POST /api/auth/password` | Login + CSRF | Ganti sandi sendiri; menaikkan `token_version` untuk mencabut sesi perangkat lain |

### Endpoint Admin (`/api/orders`, `/api/admin`, `/api/users`)
Semua endpoint di bawah ini memerlukan **Cookie Sesi Valid** + header **`X-CSRF-Token`** (untuk non-GET).

| Method & Path | Role Minimum | Deskripsi |
| :--- | :--- | :--- |
| `GET /api/orders?status=...` | `staff` / `owner` | Daftar hingga 200 pesanan terbaru (opsional filter status) |
| `GET /api/orders/:id` | `staff` / `owner` | Detail pesanan beserta daftar `design_elements` |
| `PATCH /api/orders/:id/status` | `staff` / `owner` | Ubah status pesanan (`baru`, `diproses`, `selesai`, `batal`) + catat audit log |
| `DELETE /api/orders/:id` | **`owner` only** | Hapus pesanan, desain yatim, file mockup & file logo fisik + catat audit log |
| `GET /api/admin/logos/:name` | `staff` / `owner` | Unduh/tampilkan file logo asli pelanggan secara privat (`Cache-Control: private, no-store`) |
| `GET /api/users` | **`owner` only** | Daftar semua akun admin (tanpa `password_hash`) |
| `POST /api/users` | **`owner` only** | Tambah akun `staff` atau `owner` |
| `PATCH /api/users/:id` | **`owner` only** | Ubah `displayName`, `role`, atau `isActive` (otomatis cabut sesi via `token_version++`) |
| `POST /api/users/:id/reset-password` | **`owner` only** | Reset sandi pengguna lain & cabut seluruh sesi lamanya |

---

## 7. Arsitektur Keamanan

1. **Sesi & JWT (`tokens.js` & `middleware.js`):**
   - JWT ditandatangani dengan `HS256` (algoritma dikunci agar kebal serangan `alg=none`) menggunakan `JWT_SECRET` (wajib >= 32 karakter).
   - Disimpan di cookie `httpOnly` bernama `pl_session` (atau `__Host-pl_session` saat `COOKIE_SECURE=true`).
   - `requireAuth` selalu memeriksa tabel `users` pada setiap request untuk memastikan `is_active = 1`, `role` terkini, dan `token_version` cocok (pencabutan sesi instan tanpa menunggu token kedaluwarsa).
2. **Brute-Force & Kebijakan Kata Sandi (`auth.js` & `password.js`):**
   - `loginLimiter`: maks 20 percobaan gagal per 15 menit per IP (`skipSuccessfulRequests: true`).
   - **Account Lockout:** 5 kali gagal berturut-turut mengunci akun selama 15 menit.
   - **Timing-safe login:** Selalu menjalankan `bcrypt.compare` terhadap `DUMMY_HASH` jika username tidak ditemukan agar tidak membocorkan eksistensi username lewat waktu respons.
   - **Syarat sandi:** Minimal **10 karakter**, maksimal **72 byte**, tidak boleh memuat username, dan bukan pengulangan 1 karakter saja. Hash menggunakan `bcrypt` cost `12`.
3. **Proteksi CSRF & Origin:**
   - `checkOrigin` menolak request pengubah data (`POST`/`PATCH`/`DELETE`) yang membawa header `Origin` di luar `CORS_ORIGIN`.
   - `requireCsrf` mencocokkan header `X-CSRF-Token` dengan klaim `csrf` di dalam JWT memakai `crypto.timingSafeEqual`.
4. **Keamanan File Upload:**
   - File ditahan di RAM (`multer.memoryStorage()`), lalu tipe sebenarnya diverifikasi lewat **magic bytes** (`sniffImage` di `files.js`). SVG dan file HTML/skrip yang menyamar ditolak.
   - Disimpan dengan nama acak 128-bit hex (`[a-f0-9]{32}.(png|jpg|webp)`) menggunakan flag eksklusif `wx`.
   - Disajikan dengan header `X-Content-Type-Options: nosniff` dan `Content-Security-Policy: default-src 'none'; sandbox` untuk mencegah eksekusi XSS lewat file gambar.
   - Folder `uploads/logos/` tidak diekspos secara publik; hanya dapat diakses admin terautentikasi lewat `/api/admin/logos/:name`.
5. **Integritas Owner Terakhir:**
   - Sistem mencegah `owner` menonaktifkan/menurunkan perannya sendiri maupun menonaktifkan/menurunkan satu-satunya `owner` aktif yang tersisa.

---

## 8. Konfigurasi Environment (`.env`)

### Backend (`backend/.env`)
| Variabel | Default / Contoh | Keterangan |
| :--- | :--- | :--- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `127.0.0.1`, `3306`, `root`, `""`, `plasticlove` | Kredensial koneksi MariaDB/MySQL |
| `PORT` | `3000` | Port HTTP server Express |
| `CORS_ORIGIN` | `http://localhost:5173` | Daftar origin frontend yang diizinkan (pisahkan dengan koma) |
| `JWT_SECRET` | *(wajib >= 32 char)* | Server akan langsung exit (`process.exit(1)`) bila kurang dari 32 karakter |
| `JWT_EXPIRES_HOURS` | `8` | Masa berlaku cookie sesi (1–72 jam) |
| `COOKIE_SAMESITE` | `lax` | `lax`, `strict`, atau `none` (`none` mewajibkan `COOKIE_SECURE=true`) |
| `COOKIE_SECURE` | `false` | Set `true` di produksi HTTPS (mengaktifkan HSTS & awalan cookie `__Host-`) |
| `TRUST_PROXY` | `0` | Set `1` jika berada di belakang 1 reverse proxy agar `req.ip` & rate-limit akurat |

### Frontend (`frontend/.env`)
| Variabel | Default / Contoh | Keterangan |
| :--- | :--- | :--- |
| `VITE_API_URL` | *(kosong)* | Kosong = panggil `/api` di origin yang sama |
| `VITE_WA_NUMBER` | `6281234567890` | Nomor WhatsApp admin tanpa tanda `+` |
| `VITE_PUBLIC_URL` | *(opsional)* | Domain publik situs agar link mockup disertakan di pesan WhatsApp |
| `VITE_PROXY_TARGET` | `http://localhost:3000` | Target proxy Vite `/api` saat `npm run dev` / `npm run preview` |

---

## 9. Perintah Operasional & Pengujian

### Backend (`cd backend`)
- `npm run dev` — Jalankan server dengan `node --watch src/index.js`
- `npm start` — Jalankan server mode normal (`node src/index.js`)
- `npm run create-admin -- <username> "<Nama Tampilan>" [owner|staff]` — Buat akun admin baru atau reset sandi akun yang sudah ada
- `npm run migrate-uploads` — Simulasi migrasi nama file upload lama ke hex acak 128-bit (tambahkan `-- --apply` untuk menerapkan)
- `npm test` — Jalankan suite uji keamanan (`test/security.test.js`). **Prasyarat:** Database MySQL dan server backend harus sudah menyala di `http://localhost:3000` (atau `TEST_BASE_URL`).

### Frontend (`cd frontend`)
- `npm run dev` — Jalankan Vite dev server di `http://localhost:5173`
- `npm run build` — Type-check (`tsc -b`) dan build produksi ke `frontend/dist`
- `npm run lint` — Jalankan `oxlint`
- `npm run preview` — Preview hasil build di `http://localhost:4173`

---

## 10. Catatan Penting & Area Perhatian (Untuk Analisis AI / Developer)

1. **Katalog Produk Terbelah (DB vs Frontend Statis):**
   - `GET /api/products` mengambil nama, deskripsi, `model_file`, dan opsi warna/ukuran dari database.
   - Namun di `frontend/src/lib/useProducts.ts`, data API digabung dengan `PRODUCTS` di `frontend/src/lib/products.ts`. Properti **`sizes`**, **`bundleSizes`**, **`bundleUnitLabel`**, **`price`**, **`shape`** (parameter material 3D), serta warna **`hd`** tetap bersumber dari `frontend/src/lib/products.ts`.
   - **Implikasi:** Jika ingin mengubah harga, menambah ukuran, atau mengubah warna `Plastik HD`, edit `frontend/src/lib/products.ts` (bukan hanya database).
2. **Perhitungan Harga di Client:**
   - `total_price` dihitung oleh `estimatePrice()` di frontend lalu dikirim ke `POST /api/orders`. Backend memvalidasi tipe dan batas maksimum (`<= 99.999.999,99`), namun **belum menghitung ulang harga di sisi server** (karena tabel harga belum ada di database).
3. **Batas Ukuran Upload Logo Frontend vs Backend:**
   - Frontend (`designStore.ts`) membatasi logo maksimal **2 MB**, sedangkan backend (`designs.js`) membatasi **5 MB** per berkas.
4. **Kolom Database yang Belum Dipakai Aktif di UI:**
   - `products.model_offset`, `products.image_url`, `designs.ukuran_option_id`, `orders.finishing`, dan `orders.whatsapp_contact` tersedia di skema DB (`schema.sql`) dan sebagian dibaca di admin panel, tetapi form pemesanan pelanggan saat ini tidak mengisi kolom `finishing` maupun `whatsapp_contact`.
5. **Aset 3D Besar (`hd.glb`):**
   - File `frontend/public/models/hd.glb` berukuran ~15 MB. Saat koneksi lambat, model bisa membutuhkan waktu unduh sebelum tampil di `Viewer3D` (dengan fallback `Suspense fallback={null}` dan jika gagal/404 akan fallback ke `createPouchSide`).
6. **Perbedaan Dokumentasi Lama:**
   - Pada `PANDUAN_PINDAH_LAPTOP.md` tertulis syarat sandi minimal 8 karakter sebagai contoh, namun implementasi aktual pada `backend/src/auth/password.js` mewajibkan **minimal 10 karakter** (`MIN_PASSWORD = 10`).

---

## 11. Panduan Cepat Troubleshooting (IT Support)

| Gejala / Error | Kemungkinan Penyebab | Solusi |
| :--- | :--- | :--- |
| `JWT_SECRET wajib diisi (minimal 32 karakter)` saat start backend | `backend/.env` belum memiliki `JWT_SECRET` atau panjangnya < 32 | Generate secret dengan `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` lalu isi ke `backend/.env` |
| `connect ECONNREFUSED 127.0.0.1:3306` | Service MySQL/MariaDB (XAMPP/Laragon) belum berjalan | Jalankan modul MySQL di XAMPP/Laragon |
| `403 Origin tidak diizinkan` | Akses frontend dari port/domain yang tidak ada di `CORS_ORIGIN`, atau tidak melewati proxy `/api` | Tambahkan origin ke `CORS_ORIGIN` di `backend/.env` atau pastikan `VITE_API_URL` kosong agar memakai proxy `/api` |
| `401` atau gagal login padahal sandi benar | Akun terkunci sementara (5x gagal -> kunci 15 menit) atau `is_active = 0` | Tunggu 15 menit, atau reset sandi lewat `npm run create-admin` / panel `Owner -> Pengguna` |
| `409 Desain ini sudah dipakai atau kedaluwarsa` | Pelanggan menekan pesan ulang untuk `design_id` yang sama atau jeda antara simpan desain & order > 30 menit | Minta pelanggan mengulang proses pratinjau/kirim agar terbentuk `design_id` baru |
| Tautan mockup tidak muncul di teks WhatsApp | `VITE_PUBLIC_URL` / `window.location.origin` masih berupa `localhost` atau IP LAN privat | Normal pada mode lokal (`isReachableUrl` menyaring alamat privat). Di produksi, deploy ke domain publik HTTPS dan atur `VITE_PUBLIC_URL` |
| Model 3D tidak muncul / layar kanvas kosong | WebGL / Hardware Acceleration browser mati, atau GPU driver bermasalah | Aktifkan *Hardware Acceleration* di pengaturan browser lalu restart browser |

