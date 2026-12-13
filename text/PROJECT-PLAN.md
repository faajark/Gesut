# Project Plan - PlasticPrint Mockup Website

## 1. Overview
Website yang membantu customer mendapatkan gambaran mockup produk plastik print dengan fitur desain interaktif dan visualisasi 3D.

## 2. Fitur Utama

### 2.1. Role-Based Authentication (Saran Dosen Point 2)
- **Pengguna Umum**: Tidak perlu login, langsung akses fitur desain
- **Admin UMKM (Pengelola)**: Harus login untuk mengelola produk dan pesanan
- Implementasi: Middleware role-based access control dengan JWT

### 2.2. Roadmap SUS (Saran Dosen Point 1)
- **Fase 1 (MVP)**: Fitur desain dasar, visualisasi 3D, sistem pesanan
- **Fase 2 (SUS Menambahkan)**: Fitur advanced yang akan ditambahkan kemudian
- Daftar fitur SUS akan disiapkan untuk pengembangan selanjutnya

### 2.3. Model Jaring POLI 3D Mesh (Saran Dosen Point 3)
- Menggunakan Three.js untuk menampilkan model 3D jaring poli
- Customer bisa memutar, zoom, dan interaktif dengan model plastik
- Visualisasi realistis sebelum memesan

### 2.4. Fitur Desain Interaktif (Tambahan User)
- **Pemilihan Warna Plastik**: Palette warna tersedia per tipe produk
- **Pemilihan Ukuran**: Opsi size per tipe plastik (HD/PE/PP/Kemasan)
- **Pemilihan Model**: Model 3D jaring poli sudah tersedia dalam database
- **Edit Ukuran Logo/Teks**: Scale, position, dan resize elemen desain

## 3. Alur Pengguna Lengkap

```
Customer (tidak login):
  ↓
  Memilih produk (HD/PE/PP/Kemasan)
  ↓
  Memilih warna plastik (palette warna)
  ↓
  Memilih ukuran produk
  ↓
  Memilih model 3D jaring poli
  ↓
  Memasukkan logo dan teks
  ↓
  Mengedit ukuran logo/teks (scale/position)
  ↓
  Melihat visualisasi 3D interaktif (Three.js)
  ↓
  Estimate harga & pesan via WhatsApp

Admin UMKM (login):
  ↓
  Kelola produk (CRUD)
  ↓
  Lihat daftar pesanan
  ↓
  Update status pembayaran
  ↓
  Export data desain
```

## 4. Teknologi Stack

| Komponen | Teknologi |
|----------|-----------|
| **Frontend** | React + TypeScript + Vite |
| **3D Visualization** | Three.js + @react-three/fiber + @react-three/drei |
| **Styling** | Tailwind CSS |
| **State Management** | React Context API + Zustand |
| **Form Management** | React Hook Form |
| **Backend** | Node.js + Express |
| **Database** | MySQL (sudah ada) dengan Sequelize/Prisma |
| **Auth** | JWT + Role Middleware |
| **File Storage** | AWS S3 (untuk logo/design files) |
| **Deployment** | Vercel (frontend) + Railway/Render (backend) |

## 5. Struktur Database (Sudah ada di database-docs.md)

### Tabel `products`
- id, name, type (hd/pe/pp/kemasan)

### Tabel `designs`
- id, product_id, user_logo, user_text, text_color, ukuran, position, created_at

### Tabel `orders`
- id, design_id, quantity, ukuran_cetak, warna_cetak, finishing, catatan, total_price, status, whatsapp_contact, created_at

## 6. API Endpoints Saran

```
GET    /api/products      -> Daftar produk plastik
POST   /api/designs       -> Simpan desain pelanggan (tanpa auth untuk user umum)
GET    /api/designs       -> Dapatkan desain (hanya admin)
POST   /api/orders        -> Buat pesanan baru (tanpa auth untuk user umum)
GET    /api/orders        -> Daftar pesanan (hanya admin)
GET    /api/orders/:id    -> Detail pesanan beserta desain
POST   /api/auth/login    -> Login admin UMKM
POST   /api/auth/register -> Register admin UMKM
```

## 7. Fase Development

### Fase 1 - MVP (Saat Ini)
- [x] Struktur database (sudah ada)
- [ ] Frontend desain interaktif
- [ ] Integrasi Three.js untuk 3D mesh jaring poli
- [ ] Sistem auth role-based (admin only)
- [ ] Fitur pemilihan warna, ukuran, model
- [ ] Edit ukuran logo/teks
- [ ] Preview desain sebelum pesan
- [] Integrasi WhatsApp untuk pemesanan

### Fase 2 - SUS (Depan)
- [ ] Fitur SUS yang ditambahkan
- [ ] Enhancements UI/UX
- [ ] Additional 3D model features
- [ ] Advanced analytics

## 8. Catatan Penting

1. **Tidak ada login untuk user umum**: Fitur utama bisa digunakan tanpa akun
2. **Hanya admin UMKM yang login**: Untuk keamanan data produk dan pesanan
3. **Model 3D jaring POLI**: Fokus utama visualisasi, bukan rendering fotorealistik sempurna
4. **Roadmap SUS**: Fitur akan ditingkatkan setelah MVP berhasil dilarang