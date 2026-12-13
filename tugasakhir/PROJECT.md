# PlasticLove — Dokumen Proyek

**Proyek:** Perancangan Multimedia Interaktif untuk Kustomisasi Desain Produk Sablon Plastik Berbasis Web

| | |
|---|---|
| Penulis | Abiyyu Farras Asya Prasetya (23010086) |
| Program Studi | Teknik Informatika |
| Fakultas | Teknologi, Bisnis dan Sains (FTBS) |
| Institusi | Universitas Dharma Wacana Metro |
| Tahun | 2026 |
| Studi kasus | UMKM sablon plastik "Gesut Plastik" |
| Metode pengembangan | Luther-Sutopo (concept, design, material collecting, assembly, testing, distribution) |

---

## 1. Ringkasan

PlasticLove adalah situs web multimedia interaktif yang membantu pelanggan memvisualisasikan desain sablon plastik sebelum memesan. Pelanggan memilih produk plastik (HD, PE, PP, kemasan), warna, dan ukuran; mengunggah logo serta menambahkan teks; mengatur posisi, ukuran, rotasi, dan sisi (depan/belakang) elemen langsung pada mockup tiga dimensi; memeriksa dan mengunduh hasil mockup; lalu memesan melalui WhatsApp. Admin UMKM memantau pesanan, gambar mockup, dan statusnya melalui panel admin.

Alur sistem mengikuti pola multimedia interaktif **Input → Interaksi → Visualisasi → Output**:

```
Input:        pemilihan jenis plastik, warna, ukuran, unggah logo, penambahan teks
Interaksi:    geser, ubah ukuran, putar, pindah sisi — langsung di mockup 3D
Visualisasi:  mockup tiga dimensi (jaring poli), wireframe, pratinjau real-time, dialog hasil
Output:       gambar mockup depan + belakang (unduhan), data tersimpan ke basis data,
              pesanan via WhatsApp berisi tautan mockup, panel admin pemantau pesanan
```

Dua aktor sistem:

- **Pelanggan** — tanpa login; mengakses seluruh fitur kustomisasi, pratinjau, unduhan, dan pemesanan.
- **Admin UMKM** — memantau pesanan, mockup, dan status lewat `/admin`; login (JWT/Bcrypt) masih rencana.

## 2. Struktur folder

```
plasticlove/
├── frontend/                      Aplikasi React (Vite + TypeScript)
│   └── src/
│       ├── App.tsx                Routing (Beranda, Produk, Desain, Admin, Tentang)
│       ├── main.tsx               Titik masuk aplikasi
│       ├── index.css              Tailwind v4 + tema warna
│       ├── components/
│       │   ├── layout/            Layout (navbar + footer)
│       │   └── designer/          Viewer3D, ControlPanel, OrderSummary, PreviewDialog
│       ├── pages/                 Home, Products, ChooseProduct, Designer,
│       │                          AdminOrders, Placeholder
│       ├── models/ProductMesh.tsx Mesh dua sisi + interaksi drag/resize/rotate
│       ├── store/designStore.ts   State desain (Zustand)
│       ├── lib/                   api, products, frontTexture, pouchGeometry, order,
│       │                          draft, whatsapp, orderStatus, price, config,
│       │                          useProducts, viewerStore
│       └── types/                 Tipe data produk & elemen desain
│
├── backend/                       Server Express (Node.js)
│   ├── src/
│   │   ├── index.js               Aplikasi Express, CORS, static /uploads
│   │   ├── db/pool.js             Koneksi mysql2 (pool)
│   │   └── routes/                products.js, designs.js, orders.js
│   ├── uploads/
│   │   ├── logos/                 Logo pelanggan (PNG/JPG/WebP, maks 2 MB)
│   │   └── mockups/               Gambar mockup depan & belakang (PNG/JPG, maks 5 MB)
│   ├── .env                       Konfigurasi database & server (tidak masuk repo)
│   └── .env.example               Contoh konfigurasi
│
├── database/
│   ├── schema.sql                 Skema lengkap 5 tabel (dapat dibuat ulang)
│   ├── seed.sql                   Data awal 4 produk + 37 opsi warna/ukuran
│   ├── migrations/
│   │   ├── 001_restructure.sql    Restrukturisasi dari skema awal
│   │   └── 002_multi_elements_mockup.sql  Kolom side + mockup_front/back
│   └── backup-*.sql               Backup sebelum migrasi
│
├── docs/
│   ├── diagrams/                  Kode Mermaid versi lengkap (7 diagram)
│   ├── diagrams-simple/           Kode Mermaid versi ringkas (7 diagram)
│   └── build-*.py                 Skrip pembuat dokumen Word
│
├── text/                          Dokumen skripsi (proposal, revisi, diagram)
│   ├── Proposal Tugas Akhir.pdf
│   ├── saran dosen.pdf
│   ├── Revisi-Bab2-3-Tools.docx
│   ├── Diagram-UML-Skripsi.docx
│   ├── Diagram-UML-Simple.docx
│   └── database-docs.md, technology-docs.md, PROJECT-PLAN.md
│
└── PROJECT.md                     Dokumen ini
```

## 3. Teknologi yang digunakan

Versi sesuai `package.json` dan server yang sebenarnya.

| Lapisan | Teknologi | Versi | Fungsi |
|---|---|---|---|
| Antarmuka | React | 19.2.8 | Pustaka UI berbasis komponen |
| | TypeScript | 6.0.x | Tipe statis, mencegah kesalahan kode |
| | Vite | 8.3.x | Build tool & dev server |
| | React Router | 7.18.4 | Routing halaman |
| Gaya & ikon | Tailwind CSS | 4.3.3 | Gaya utilitas (plugin `@tailwindcss/vite`) |
| | Lucide React | 1.59.0 | Ikon antarmuka |
| Visualisasi 3D | Three.js | 0.186.1 | Grafis 3D berbasis WebGL |
| | @react-three/fiber | 9.8.2 | Renderer React untuk Three.js |
| | @react-three/drei | 10.7.9 | Komponen bantu (OrbitControls, Environment, Lightformer, ContactShadows) |
| State | Zustand | 5.0.15 | Store desain & viewer |
| Server | Node.js | 22.0.0 | Runtime JavaScript |
| | Express | 5.3.0 | Kerangka REST API |
| | cors, dotenv | 2.8.6 / 18.0.8 | Cross-origin & konfigurasi .env |
| Basis data | MariaDB (XAMPP) | 10.4.32 | DBMS relasional (kompatibel MySQL) |
| | mysql2 | 3.24.6 | Penggerak kueri SQL (query langsung, tanpa ORM) |
| Upload berkas | Multer | 2.4.0 | Unggah logo & mockup ke `uploads/` |
| Pengujian & kualitas | oxlint | 1.81.0 | Pemeriksaan kode |
| | `tsc -b` | — | Pemeriksaan tipe saat build |
| Mermaid | mermaid.live / ekstensi VS Code | — | Render diagram UML |

### Tidak digunakan (disederhanakan dari proposal awal)

Proposal awal merencanakan sejumlah pustaka yang ternyata tidak diperlukan karena sudah ada pengganti yang lebih sederhana:

| Proposal awal | Pengganti yang dipakai |
|---|---|
| Radix UI | Komponen HTML + Tailwind langsung |
| React Hook Form | State Biasa + Zustand |
| DND-kit (drag and drop) | Pointer Events + Raycaster (interaksi langsung di permukaan 3D) |
| Framer Motion | Tanpa animasi khusus (transisi CSS Tailwind) |
| ColorPicker | `<input type="color">` bawaan peramban |
| HTML2Canvas | `canvas.toDataURL()` pada kanvas WebGL |
| Sequelize / Prisma (ORM) | mysql2 dengan kueri SQL parameterisasi |
| AWS S3 + Sharp | Penyimpanan lokal `backend/uploads/` |
| Jest + React Testing Library | Belum ada test otomatis (belum diinstal) |
| ESLint + Prettier + Husky | oxlint (satu perintah, tanpa konfigurasi) |
| PlaneGeometry | `BufferGeometry` prosedural dua sisi (jaring poli) |

## 4. Arsitektur sistem

```
┌──────────────────────────────────────────────┐
│  Peramban                                    │
│  React + Tailwind + Zustand                  │
│  Three.js (mockup 3D, capture gambar)        │
│        │  REST API (fetch JSON/multipart)    │
│        │  http://localhost:3000/api/*        │
├────────▼─────────────────────────────────────┤
│  Express (Node.js) — port 3000               │
│  routes: products, designs, orders           │
│  Multer → uploads/logos, uploads/mockups     │
│        │  mysql2 (pool, parameterisasi)      │
├────────▼─────────────────────────────────────┤
│  MariaDB 10.4 (XAMPP) — db: plasticlove      │
│  products, product_options, designs,         │
│  design_elements, orders                     │
└──────────────────────────────────────────────┘

        │  alur keluar (tanpa integrasi API)
        ▼
   WhatsApp (wa.me) — teks pesanan + 2 gambar mockup
```

Prinsip:

- Peramban **tidak pernah** tersambung langsung ke basis data; seluruh akses melalui REST API Express.
- Data katalog dimuat dari API; bila API mati, frontend otomatis memakai data statis (`lib/products.ts`) sebagai fallback.
- Autentikasi admin memakai JWT + Bcrypt — **direncanakan**, belum diimplementasikan. Endpoint pesanan/desain saat ini terbuka untuk pelanggan tanpa login sesuai rancangan alur.

## 5. Basis data (`plasticlove`)

### products
| Kolom | Tipe | Ket |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| name | VARCHAR(50) | Contoh: "Plastik HD" |
| type | VARCHAR(20) UNIQUE | hd, pe, pp, kemasan |
| description | VARCHAR(255) | Teks katalog |
| model_file | VARCHAR(255) NULL | Berkas `.glb` untuk model 3D (belum dipakai) |
| model_offset | JSON NULL | Koreksi posisi/rotasi model impor |
| image_url | VARCHAR(255) NULL | Foto produk (belum dipakai) |
| is_active | TINYINT(1) | Produk tampil/sembunyi |
| created_at | TIMESTAMP | |

### product_options
| Kolom | Tipe | Ket |
|---|---|---|
| id | PK | |
| product_id | FK → products (CASCADE) | |
| kind | ENUM('color','size') | Jenis opsi |
| value | VARCHAR(20) | Warna: `#RRGGBB`; Ukuran: `20x30` |
| label | VARCHAR(50) | Label tampilan |
| sort_order | INT | Urutan tampil |

### designs
| Kolom | Tipe | Ket |
|---|---|---|
| id | PK | |
| product_id | FK → products (CASCADE) | |
| warna | VARCHAR(20) | Warna terpilih (snapshot) |
| ukuran_option_id | INT NULL | Opsi ukuran terpilih |
| mockup_front | VARCHAR(255) NULL | Berkas mockup tampak depan |
| mockup_back | VARCHAR(255) NULL | Berkas mockup tampak belakang |
| created_at | TIMESTAMP | |

### design_elements
| Kolom | Tipe | Ket |
|---|---|---|
| id | PK | |
| design_id | FK → designs (CASCADE) | |
| type | ENUM('logo','text') | Jenis elemen |
| side | ENUM('front','back') | Sisi penempatan |
| content | VARCHAR(255) | Nama berkas logo atau isi teks |
| color | VARCHAR(7) NULL | Warna teks (hex) |
| pos_x | DECIMAL(5,4) | Posisi horizontal −1..1 |
| pos_y | DECIMAL(5,4) | Posisi vertikal −1..1 |
| skala | DECIMAL(5,4) | Skala relatif 0..1 |
| rotasi | DECIMAL(6,2) | Derajat |

### orders
| Kolom | Tipe | Ket |
|---|---|---|
| id | PK | |
| design_id | FK → designs (SET NULL) | |
| quantity | INT | Jumlah pesanan |
| ukuran_label | VARCHAR(50) | Snapshot ukuran |
| warna_label | VARCHAR(50) | Snapshot warna |
| finishing | VARCHAR(30) NULL | |
| catatan | TEXT NULL | |
| total_price | DECIMAL(10,2) NULL | Estimasi (belum dihitung) |
| status | ENUM('baru','diproses','selesai','batal') | Default: `baru` |
| whatsapp_contact | VARCHAR(50) NULL | |
| created_at | TIMESTAMP | |

### Alasan rancangan

- **product_options dipisah** dari `products` agar penambahan warna/ukuran tidak perlu mengubah struktur.
- **design_elements berupa tabel sendiri** karena satu desain boleh memuat banyak logo dan teks (maksimal 5 masing-masing) dengan posisi, skala, rotasi, dan sisi sendiri.
- **orders menyimpan snapshot label** (`ukuran_label`, `warna_label`) agar riwayat pesanan tetap terbaca walau opsi produk berubah.
- **model_file** disediakan agar model `.glb` hasil Blender dapat dimuat di iterasi berikutnya tanpa mengubah skema.

## 6. API

Base URL: `http://localhost:3000` (dapat diubah lewat `VITE_API_URL`).

### `GET /api/health`
Respons: `{"ok": true}`

### `GET /api/products`
Katalog produk beserta warna dan ukuran.

```json
[
  {
    "id": 1,
    "name": "Plastik HD",
    "type": "hd",
    "description": "Kantong High Density, tipis tapi kuat.",
    "model_file": null,
    "model_offset": null,
    "image_url": null,
    "colors": [{ "value": "#f5f5f5", "label": "Putih" }],
    "sizes": [{ "value": "20x30", "label": "20 x 30 cm" }]
  }
]
```

### `POST /api/designs`
Multipart/form-data.

| Field | Jenis | Ket |
|---|---|---|
| product_id | teks | wajib |
| warna | teks | hex `#RRGGBB` |
| elements | teks | JSON array (lihat di bawah) |
| logo | berkas | opsional, maks 5, PNG/JPG/WebP ≤ 2 MB |
| mockup_front | berkas | opsional, PNG/JPG ≤ 5 MB |
| mockup_back | berkas | opsional, PNG/JPG ≤ 5 MB |

Bentuk tiap item `elements`:

```json
[
  { "type": "logo", "fileIndex": 0, "side": "front", "pos_x": 0, "pos_y": 0.15, "skala": 0.4, "rotation": 0 },
  { "type": "text", "content": "Toko Maju", "color": "#d62828", "side": "back", "pos_x": 0, "pos_y": -0.3, "skala": 0.6, "rotation": 0 }
]
```

Respons `201`:
```json
{ "id": 7, "mockup_front": "mockup-1792516502601-368526447.png", "mockup_back": "mockup-1792516502602-881615991.png" }
```

### `POST /api/orders`

```json
{ "design_id": 7, "quantity": 250, "ukuran_label": "20 x 30 cm", "warna_label": "Merah" }
```

Respons `201`: `{ "id": 1 }`

### `GET /api/orders`
Daftar pesanan terbaru (maks 200), bergabung dengan `designs` dan `products`.
Query opsional `?status=baru|diproses|selesai|batal`. Kolom tambahan: `design_warna`, `mockup_front`, `mockup_back`, `logo_count`, `text_count`.
> Belum dibatasi login; hanya untuk admin pada tahap implementasi JWT.

### `GET /api/orders/:id`
Detail satu pesanan beserta array `elements` (logo dan teks) dari `design_elements`.

### `PATCH /api/orders/:id/status`
```json
{ "status": "diproses" }
```
Respons `200`: `{ "id": 3, "status": "diproses" }`. Status di luar daftar → `400`.

### `DELETE /api/orders/:id`
Menghapus pesanan. Respons `204`, atau `404` bila tidak ada.

### `GET /uploads/<logos|mockups>/<nama-berkas>`
Penyajian berkas statis (logo dan gambar mockup).

### Kode kegagalan
| Status | Arti |
|---|---|
| 400 | Data wajib tidak ada / berkas tidak valid / id atau status tidak valid |
| 404 | Produk, desain, atau pesanan tidak ditemukan |
| 500 | Kesalahan server internal |

## 7. Fitur frontend

### Halaman
| Rute | Halaman | Status |
|---|---|---|
| `/` | Beranda | Berfungsi |
| `/produk` | Daftar produk | Berfungsi |
| `/desain` | Pilih jenis plastik | Berfungsi |
| `/desain/:type` | Editor desain + mockup 3D | Berfungsi |
| `/admin` | Panel admin: daftar pesanan, detail, ubah status, unduh mockup | Berfungsi (tanpa login) |
| `/tentang` | Profil UMKM | Placeholder |

### Editor desain
- **Pilih produk, warna, ukuran, jumlah** — data dari API, opsi warna/ukuran tampil sebagai chip berwarna dan label.
- **Multi elemen** — hingga 5 logo dan 5 teks; setiap elemen muncul sebagai daftar chip, dapat dipilih, dihapus, dan diubah satu per satu.
- **Sisi depan/belakang** — tiap elemen dapat ditempatkan di sisi mana pun; sisi belakang digambar terbalik horizontal agar terbaca normal dari luar.
- **Interaksi langsung** — seret badan elemen untuk memindah, sudut untuk mengubah ukuran, lingkaran untuk memutar (Shift = snap 15°). Klik area kosong membatalkan pilihan sekaligus memutar model.
- **Validasi unggah** — hanya PNG/JPG/WebP, maksimal 2 MB; pesan error tampil di bawah tombol.
- **Pengaturan presisi** — slider ukuran/posisi/rotasi tersedia dalam bagian lipat.
- **Wireframe** — saklar "Tampilkan jaring poli" untuk memperlihatkan struktur mesh.
- **Mockup 3D** — mesh prosedural dua sisi per tipe produk, material `MeshPhysicalMaterial` (kekasaran + clearcoat), pencahayaan `Lightformer`, bayangan kontak, `OrbitControls`.

### Pemesanan
1. Pelanggan menyelesaikan desain, lalu klik **Lihat Hasil Mockup**.
2. Dialog pratinjau menampilkan hasil tampak depan dan belakang. Kotak seleksi disembunyikan, wireframe dimatikan sementara, kamera dipulihkan setelah render, lalu kedua PNG dikecilkan ke lebar maksimal 1024 px.
3. Dari dialog: **Unduh** per sisi / **Unduh keduanya**, **Edit lagi**, atau **Pesan via WhatsApp**.
4. Saat memesan: `POST /api/designs` (desain + logo + 2 mockup) lalu `POST /api/orders`; jendela `wa.me` sudah dibuka lebih dulu agar tidak diblokir popup blocker.
5. Teks pesanan memuat nomor pesanan, produk, warna, ukuran, jumlah, logo, teks, estimasi, dan **tautan gambar mockup** (`VITE_PUBLIC_URL` + `/uploads/mockups/...`).
6. Bila penyimpanan ke server gagal: kedua PNG diunduh otomatis, WhatsApp tetap terbuka dengan catatan "desain belum tersimpan di server".

> **Batasan `wa.me`:** Click-to-Chat hanya mendukung parameter nomor dan `text`. Lampiran media tidak didukung protokolnya, sehingga gambar dikirim sebagai tautan yang dapat diklik admin. Tautan hanya disertakan bila `VITE_PUBLIC_URL` mengarah ke alamat publik (loopback, IP privat, dan `*.local` otomatis dilewati).

### Panel admin (`/admin`)
- Daftar pesanan dengan thumbnail mockup depan, badge status, produk/warna/ukuran/jumlah, jumlah logo & teks.
- Filter status (Semua, Baru, Diproses, Selesai, Batal) beserta hitungan per status.
- Dialog detail: kedua gambar mockup (buka ukuran penuh / unduh), data pesanan, daftar elemen desain (sisi, posisi, skala, rotasi), dan tombol ubah status.
- Hapus pesanan dengan konfirmasi.
- Belum dilindungi login — rencana JWT + Bcrypt.

### Konfigurasi
**`backend/.env`**

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=plasticlove
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

**`frontend/.env` (opsional)**

```
VITE_API_URL=http://localhost:3000
VITE_WA_NUMBER=628xxxxxxxxxx
VITE_PUBLIC_URL=
```

> Bila `VITE_WA_NUMBER` kosong, tautan WhatsApp dibuka tanpa nomor tujuan.
> `VITE_PUBLIC_URL` diisi domain publik backend (mis. `https://api.plasticlove.id`) agar tautan mockup ikut dalam pesan WhatsApp; bila kosong dipakai `VITE_API_URL`, dan tautan dilewati selama alamatnya masih lokal.
> Estimasi harga: tabel `UNIT_PRICES` di `frontend/src/lib/price.ts` masih kosong → tampil "Konfirmasi ke admin".

## 8. Menjalankan proyek

### Prasyarat
- Node.js ≥ 22.12 (rekomendasi; saat ini 22.0.0 — masih berjalan, hanya muncul peringatan Vite).
- XAMPP dengan MariaDB aktif di port 3306.
- Klien MySQL: `C:\xampp\mysql\bin\mysql.exe`.

### Langkah

```powershell
# 1. Buat database + tabel + data awal
Get-Content E:\plasticlove\database\schema.sql, E:\plasticlove\database\seed.sql -Raw |
  & 'C:\xampp\mysql\bin\mysql.exe' -u root -h 127.0.0.1

# 2. Backend
cd E:\plasticlove\backend
npm install
npm run dev          # node --watch src/index.js, port 3000

# 3. Frontend (terminal terpisah)
cd E:\plasticlove\frontend
npm install
npm run dev          # Vite, port 5173
```

Buka `http://localhost:5173/desain/hd`.

### Perintah berguna

| Perintah | Fungsi |
|---|---|
| `npm run build` (frontend) | `tsc -b` + produksi build |
| `npm run lint` (frontend) | oxlint |
| `npm start` (backend) | Jalankan tanpa auto-restart |
| `npm run dev` (backend) | Auto-restart saat file berubah |

## 9. Diagram UML

Kode Mermaid tersedia di dua versi, siap di-render di https://mermaid.live atau ekstensi Mermaid VS Code:

| Versi | Lokasi | Isi |
|---|---|---|
| Lengkap | `docs/diagrams/` (7 file) | Flowchart alur sistem, use case, 2 activity, sequence pemesanan, class diagram, ERD |
| Ringkas | `docs/diagrams-simple/` (7 file) | Versi inti dari ketujuh diagram di atas |
| Dokumen Word | `text/Diagram-UML-Skripsi.docx`, `text/Diagram-UML-Simple.docx` | Penjelasan + kode per diagram |

## 10. Status pengembangan

### Selesai
- [x] Perencanaan dan dokumentasi (proposal, saran dosen, revisi Bab 2–3)
- [x] Restrukturisasi basis data (5 tabel, 2 migrasi, backup, seed)
- [x] REST API: produk, desain (multipart), pesanan, static uploads
- [x] Editor desain 3D: multi logo/teks, dua sisi, drag/resize/rotate langsung
- [x] Mockup wireframe "jaring poli", warna, ukuran, jumlah
- [x] Halaman pilih jenis plastik, pratinjau hasil mockup, unduh PNG, dan draf `sessionStorage`
- [x] Capture 2 mockup (depan/belakang), pesan WhatsApp berisi tautan mockup, fallback unduh
- [x] Penyimpanan desain, elemen, mockup, dan pesanan ke basis data
- [x] Panel admin: daftar & filter pesanan, detail mockup, ubah status, hapus pesanan
- [x] Dokumen revisi tools (Tabel 3.1, 2.1.3, 2.1.6, testing, autentikasi)

### Belum / direncanakan
- [ ] Login admin (JWT + Bcrypt), middleware role, endpoint CRUD produk
- [ ] Halaman `/tentang` (masih placeholder)
- [ ] Estimasi harga (tabel `UNIT_PRICES` kosong) — butuh daftar harga UMKM
- [ ] `VITE_WA_NUMBER` belum diisi; `VITE_PUBLIC_URL` belum ada domain publik
- [ ] Lampiran gambar langsung di WhatsApp (butuh WhatsApp Cloud API)
- [ ] Pengujian: skenario black box + kuesioner SUS (untuk skripsi)
- [ ] Test otomatis (belum ada framework terpasang)
- [ ] Model `.glb` hasil pemodelan Blender (kolom `model_file` sudah siap)
- [ ] Deployment (Vercel/VPS) dan domain

### Catatan teknis
- Vite 8.3 meminta Node ≥ 22.12; versi terpasang 22.0.0 → peringatan, build tetap berjalan.
- Bundle produksi ± 1,31 MB (368 KB gzip) karena Three.js terbundel; dapat dioptimalkan dengan code-splitting.
- `GET /api/orders` dan seluruh endpoint panel admin masih terbuka tanpa autentikasi — akan dibatasi saat login admin diimplementasikan.
- Logo hanya disimpan di server melalui pemesanan; belum ada endpoint untuk mengganti logo desain tersimpan.

---

*Dokumen ini dibuat otomatis dari kondisi kode dan basis data proyek — diperbarui 21 Oktober 2026.*
