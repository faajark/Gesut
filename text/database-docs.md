# Database Documentation - PlasticPrint Mockup Website

## Database: `plasticlove`

### Tabel: `products`

| Field | Type | Description |
|-------|------|-------------|
| `id` | INT (11) | Primary Key, Auto Increment |
| `name` | VARCHAR(50) | Nama produk |
| `type` | VARCHAR(20) | Tipe plastik (hd/pe/pp/kemasan) |

**Data Sample:**
- 1 | Plastik HD | hd
- 2 | Plastik PE | pe
- 3 | Plastik PP | pp
- 4 | Plastik Kemasan | kemasan

---

### Tabel: `designs`

| Field | Type | Description |
|-------|------|-------------|
| `id` | INT (11) | Primary Key, Auto Increment |
| `product_id` | INT (11) | FK → products.id |
| `user_logo` | VARCHAR(255) | Path/filename logo yang diupload |
| `user_text` | VARCHAR(255) | Teks yang dimasukkan |
| `text_color` | VARCHAR(7) | Warna teks (format hex tanpa #, contoh: #000000) |
| `ukuran` | VARCHAR(20) | Ukuran produk (A4, A5, custom dll) |
| `position` | VARCHAR(20) | Posisi desain (atas, tengah, kiri dll) |
| `created_at` | TIMESTAMP | Tanggal pembuatan |

---

### Tabel: `orders`

| Field | Type | Description |
|-------|------|-------------|
| `id` | INT (11) | Primary Key, Auto Increment |
| `design_id` | INT (11) | FK → designs.id |
| `quantity` | INT | Jumlah pesanan |
| `ukuran` | VARCHAR(20) | Ukuran ulangan |
| `warna_cetak` | VARCHAR(50) | Warna cetakan |
| `finishing` | VARCHAR(30) | Finishing (matte, glossy, uv coating dll) |
| `catatan` | TEXT | Catatan khusus dari pelanggan |
| `total_price` | DECIMAL(10,2) | Harga total estimasi |
| `status` | VARCHAR(20) | Status pesanan (baru, diproses, dikirim, selesai) |
| `whatsapp_contact` | VARCHAR(50) | Nomor WhatsApp pelanggan |
| `created_at` | TIMESTAMP | Tanggal pesanan |

---

## Alur Kerja (Workflow)

1. **Pilih Produk** → `products.type` (hd/pe/pp/kemasan)
2. **Desain Mockup** → `designs` (logo, teks, warna, posisi, ukuran)
3. **Buat Pesanan** → `orders` (quantity, ukuran cetak, warna, finishing, catatan, harga)
4. **Konfirmasi** → `orders.status` + `orders.whatsapp_contact`

---

## Teknologi Saran

- **Frontend**: React + TypeScript + Three.js (3D mockup) atau HTML/CSS/JS vanilla
- **Backend**: Node.js + Express + MySQL
- **ORM**: Prisma atau Sequelize
- **File Upload**: Multer + AWS S3 untuk menyimpan logo/desain

---

## Endpoint API Saran

```
GET    /api/products      -> Daftar produk plastik
POST   /api/designs       -> Simpan desain pelanggan
GET    /api/designs       -> Dapatkan desain berdasarkan user
POST   /api/orders        -> Buat pesanan baru
GET    /api/orders        -> Daftar pesanan
GET    /api/orders/:id    -> Detail pesanan beserta desain
```

---
*Generated for PlasticPrint Mockup Website*