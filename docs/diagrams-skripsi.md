# Dokumentasi Diagram UML & ERD — Sistem PlasticLove

> [!NOTE]
> Dokumen ini disusun untuk kebutuhan bab analisis dan perancangan sistem pada penulisan Skripsi / Tugas Akhir (*Studi Kasus: UMKM Sablon Plastik "Gesut Plastik"*). Setiap diagram dilengkapi dengan sintaks visual Mermaid, narasi alur, dan penjelasan akademis yang siap disadur ke dalam laporan.

---

## 1. Use Case Diagram

Diagram ini memodelkan interaksi antara dua aktor utama dengan sistem:
- **Pelanggan** (pengguna umum tanpa kewajiban login)
- **Admin UMKM** (pengelola toko dengan hak akses berbasis sesi JWT/peran)

```mermaid
flowchart LR
    subgraph AKTOR["Aktor Sistem"]
        P(("👤 Pelanggan"))
        A(("👤 Admin UMKM"))
    end

    subgraph SYSTEM["Sistem Kustomisasi Desain Sablon Plastik (PlasticLove)"]
        UC1(["Melihat Katalog Produk"])
        UC2(["Memilih Produk, Warna & Ukuran"])
        UC3(["Mengunggah Logo & Menambah Teks"])
        UC4(["Mengatur Transformasi Elemen Mockup 3D"])
        UC5(["Melihat Pratinjau 3D & Unduh Gambar Mockup"])
        UC6(["Membuat Pesanan via WhatsApp"])

        UC7(["Login Admin (JWT Auth)"])
        UC8(["Melihat Daftar & Detail Pesanan"])
        UC9(["Mengubah Status Pesanan"])
        UC10(["Menghapus Pesanan"])
        UC11(["Mengubah Kata Sandi"])
        UC12(["Mengelola Akun Pengguna (Owner)"])
    end

    %% Relasi Pelanggan
    P --> UC1
    P --> UC2
    P --> UC3
    P --> UC4
    P --> UC5
    P --> UC6

    %% Relasi Include Pelanggan
    UC5 -. "<<include>>" .-> UC4
    UC6 -. "<<include>>" .-> UC5

    %% Relasi Admin
    A --> UC7
    A --> UC8
    A --> UC9
    A --> UC10
    A --> UC11
    A --> UC12

    %% Relasi Include Admin
    UC8 -. "<<include>>" .-> UC7
    UC9 -. "<<include>>" .-> UC8
    UC10 -. "<<include>>" .-> UC8
    UC12 -. "<<include>>" .-> UC7
```

### Penjelasan Akademis Use Case:
1. **Pelanggan (Tanpa Login)**: Dapat langsung menjelajahi katalog produk, memilih jenis plastik (HD, PE, PP, Kemasan), warna dan ukuran. Pelanggan mendesain langsung pada permukaan 3D dua sisi (depan/belakang), memvalidasi hasil melalui dialog mockup resolusi tinggi, mengunduh file PNG, dan mengirimkan draf pesanan ke WhatsApp admin UMKM.
2. **Admin UMKM (Wajib Login)**: Memiliki hak akses terproteksi melalui token JWT HttpOnly dan token CSRF. Admin dapat memantau pesanan yang masuk, melihat thumbnail mockup 2 sisi, mengubah status progres produksi (`baru` $\rightarrow$ `diproses` $\rightarrow$ `selesai` / `batal`), serta mengelola akun staf (khusus peran *owner*).
3. **Relasi `<<include>>`**:
   - `Melihat Pratinjau 3D` mewajibkan pelaksanaan `Mengatur Transformasi Elemen`.
   - `Membuat Pesanan via WhatsApp` mewajibkan `Melihat Pratinjau 3D` karena tangkapan layar mockup depan & belakang di-generate sebelum checkout.
   - Seluruh fungsionalitas admin mewajibkan `Login Admin`.

---

## 2. Activity Diagram

### A. Activity Diagram: Pelanggan (Kustomisasi Desain & Pemesanan)

Menggambarkan alur aktivitas pelanggan mulai dari pemilihan jenis kemasan, manipulasi elemen grafis 3D, validasi berkas, pengambilan tangkapan layar WebGL, hingga pengalihan ke WhatsApp.

```mermaid
flowchart TD
    subgraph PELANGGAN["Pelanggan"]
        A1([Mulai]) --> A2["Pilih jenis plastik, warna, dan ukuran"]
        A2 --> A3["Unggah logo atau ketik teks sablon"]
        A3 --> A4["Atur posisi, skala, rotasi pada mockup 3D"]
        A4 --> A5["Klik tombol 'Lihat Hasil Mockup'"]
        A5 --> A6{"Hasil mockup sesuai?"}
        A6 -- "Tidak (Edit lagi)" --> A4
        A6 -- "Ya" --> A7["Unduh gambar PNG (opsional)"]
        A7 --> A8["Klik tombol 'Pesan via WhatsApp'"]
        A8 --> A9([Buka percakapan WhatsApp & kirim])
    end

    subgraph FRONTEND["Frontend (React + Three.js)"]
        F1["Muat katalog produk via API"]
        F2["Validasi ekstensi & ukuran berkas logo"]
        F3["Render tekstur kanvas 2D ke permukaan 3D"]
        F4["Kamera Three.js capture tampak depan & belakang"]
        F5["Tampilkan dialog pratinjau mockup resolusi tinggi"]
        F6["Siapkan FormData (desain, berkas logo, mockup PNG)"]
    end

    subgraph BACKEND["Backend (Express.js)"]
        B1["POST /api/designs (sniff magic bytes & simpan berkas)"]
        B2["POST /api/orders (validasi kuantitas & id desain)"]
        B3["Generate tautan publik mockup & susun teks wa.me"]
    end

    subgraph DATABASE["Basis Data (MariaDB)"]
        D1["INSERT INTO designs & design_elements"]
        D2["INSERT INTO orders (status = 'baru')"]
    end

    A2 -.-> F1
    A3 --> F2
    F2 -- "Valid" --> F3
    F3 -.-> A4
    A5 --> F4
    F4 --> F5
    F5 --> A6
    A8 --> F6
    F6 --> B1
    B1 --> D1
    D1 --> B2
    B2 --> D2
    D2 --> B3
    B3 --> A9
```

---

### B. Activity Diagram: Admin UMKM (Pengelolaan Pesanan)

Menggambarkan alur autentikasi admin, verifikasi sesi JWT, penyaringan data pesanan, pembaruan status pengerjaan, dan pencatatan riwayat audit.

```mermaid
flowchart TD
    subgraph ADMIN["Admin UMKM"]
        AD1([Mulai]) --> AD2["Buka halaman /admin/login"]
        AD2 --> AD3["Masukkan username dan kata sandi"]
        AD3 --> AD4["Buka daftar pesanan di dashboard"]
        AD4 --> AD5{"Pilih tindakan"}
        AD5 -- "Filter status" --> AD6["Pilih tab status (baru/diproses/selesai)"]
        AD5 -- "Lihat detail" --> AD7["Buka modal rincian & cetak mockup"]
        AD5 -- "Update progres" --> AD8["Ubah status pesanan"]
        AD8 --> AD9([Selesai])
    end

    subgraph SYSTEM_BE["Server & Autentikasi"]
        SB1["POST /api/auth/login"]
        SB2{"Verifikasi Bcrypt & status aktif"}
        SB3["Terbitkan JWT HttpOnly Cookie + CSRF Token"]
        SB4["Tolak akses (401 Unauthorized)"]
        SB5["Middleware requireAuth & checkOrigin"]
        SB6["PATCH /api/orders/:id/status"]
        SB7["Catat jejak aksi ke audit_logs"]
    end

    subgraph DB_ADMIN["Basis Data (MariaDB)"]
        DBA1["SELECT users WHERE username = ?"]
        DBA2["SELECT orders JOIN designs JOIN products"]
        DBA3["UPDATE orders SET status = ?"]
        DBA4["INSERT INTO audit_logs"]
    end

    AD3 --> SB1
    SB1 --> DBA1
    DBA1 --> SB2
    SB2 -- "Gagal" --> SB4
    SB4 --> AD2
    SB2 -- "Berhasil" --> SB3
    SB3 --> AD4
    AD4 --> SB5
    SB5 --> DBA2
    DBA2 --> AD4
    AD8 --> SB6
    SB6 --> DBA3
    DBA3 --> SB7
    SB7 --> DBA4
    DBA4 --> AD9
```

---

## 3. Sequence Diagram

### Sequence Diagram: Skenario Pemesanan & Mockup 3D

Menampilkan urutan kronologis pesan dan pemanggilan fungsi antar komponen: Pelanggan, Frontend React, 3D Canvas WebGL, Backend API, Database MariaDB, dan WhatsApp Gateway.

```mermaid
sequenceDiagram
    autonumber
    actor Pelanggan as 👤 Pelanggan
    participant FE as Frontend (React)
    participant V3D as Viewer3D (Three.js)
    participant BE as Backend (Express)
    participant DB as MariaDB
    participant WA as WhatsApp API
    actor Admin as 👤 Admin UMKM

    Pelanggan->>FE: Klik "Lihat Hasil Mockup"
    FE->>V3D: captureMockup()
    activate V3D
    V3D->>V3D: Matikan helper & set kamera tampak depan (Z=6)
    V3D->>V3D: gl.render() & toDataURL("image/png")
    V3D->>V3D: Putar kamera tampak belakang (Z=-6)
    V3D->>V3D: gl.render() & toDataURL("image/png")
    V3D-->>FE: Return { frontPng, backPng }
    deactivate V3D

    FE->>FE: Kompresi gambar (maks. 1024px)
    FE-->>Pelanggan: Tampilkan modal hasil mockup depan & belakang

    Pelanggan->>FE: Klik "Pesan via WhatsApp"
    FE->>WA: window.open("about:blank") (cegah popup blocker)

    rect rgb(240, 248, 255)
        Note over FE,DB: Proses Penyimpanan Data Desain & Pesanan
        FE->>BE: POST /api/designs (FormData: logo, mockup front/back, elements JSON)
        activate BE
        BE->>BE: Validasi magic bytes (PNG/JPG/WebP) & simpan ke /uploads
        BE->>DB: INSERT INTO designs & design_elements
        DB-->>BE: Return design_id
        BE-->>FE: 201 Created { design_id, mockup_front, mockup_back }
        deactivate BE

        FE->>BE: POST /api/orders { design_id, quantity, ukuran_label, warna_label }
        activate BE
        BE->>DB: INSERT INTO orders (status = 'baru')
        DB-->>BE: Return order_id
        BE-->>FE: 201 Created { order_id }
        deactivate BE
    end

    FE->>WA: Redirect window ke https://wa.me/62xxx?text=Halo+saya+pesan...
    Pelanggan->>Admin: Mengirim pesan WhatsApp (berisi rincian & tautan mockup)

    Admin->>FE: Buka Panel /admin
    FE->>BE: GET /api/orders (Cookie JWT)
    BE->>DB: SELECT orders JOIN designs
    DB-->>BE: Data pesanan terbaru
    BE-->>FE: Render daftar pesanan + thumbnail mockup
```

---

## 4. Class Diagram

Menyajikan struktur kelas, tipe data, dan dependensi perangkat lunak baik pada sisi antarmuka (*client-side*) maupun pelayan (*server-side*).

```mermaid
classDiagram
    direction TD

    %% Entities
    class Product {
        +int id
        +string name
        +ProductType type
        +string description
        +string modelFile
        +ColorOption[] colors
        +SizeOption[] sizes
        +MeshShape shape
    }

    class ColorOption {
        +string name
        +string hex
    }

    class SizeOption {
        +string id
        +string label
        +int w
        +int h
    }

    class DesignElement {
        <<abstract>>
        +string id
        +ElementSide side
        +ElementTransform transform
    }

    class LogoElement {
        +string url
        +string name
        +File file
        +float aspect
    }

    class TextElement {
        +string content
        +string color
    }

    class ElementTransform {
        +float x
        +float y
        +float scale
        +float rotation
    }

    %% State Management
    class DesignStore {
        +Record products
        +ProductType productType
        +string color
        +string sizeId
        +int quantity
        +LogoElement[] logos
        +TextElement[] texts
        +string selectedId
        +boolean wireframe
        +setProduct(type) void
        +addLogo(url, name, aspect, file) boolean
        +addText() string
        +updateElementTransform(id, patch) void
        +setElementSide(id, side) void
    }

    class ViewerStore {
        +WebGLRenderer gl
        +Camera camera
        +OrbitControls controls
        +CaptureFn capture
        +setViewer(v) void
    }

    %% Utility & 3D Helpers
    class FrontTexture {
        <<utility>>
        +drawSide(canvas, options) void
        +pickElement(p, content, selectedId, W, H) PickResult
    }

    class PouchGeometry {
        <<utility>>
        +createPouchSide(width, height, shape, side) BufferGeometry
    }

    %% Backend Controllers
    class DesignsRouter {
        <<express>>
        +POST /api/designs
    }

    class OrdersRouter {
        <<express>>
        +POST /api/orders
        +GET /api/orders
        +PATCH /api/orders/:id/status
        +DELETE /api/orders/:id
    }

    class AuthRouter {
        <<express>>
        +POST /api/auth/login
        +POST /api/auth/logout
        +GET /api/auth/me
    }

    %% Relationships
    Product "1" *-- "many" ColorOption : contains
    Product "1" *-- "many" SizeOption : contains
    DesignElement <|-- LogoElement : extends
    DesignElement <|-- TextElement : extends
    DesignElement "1" *-- "1" ElementTransform : has

    DesignStore "1" o-- "many" LogoElement : manages
    DesignStore "1" o-- "many" TextElement : manages

    FrontTexture ..> DesignStore : reads elements
    PouchGeometry ..> Product : creates mesh

    OrdersRouter ..> DesignsRouter : references
```

---

## 5. Entity-Relationship Diagram (ERD)

Struktur relasi basis data relasional (*MariaDB*) yang terdiri dari 7 tabel dengan relasi ketergantungan antar entitas:

```mermaid
erDiagram
    PRODUCTS ||--o{ PRODUCT_OPTIONS : "memiliki opsi (1:N)"
    PRODUCTS ||--o{ DESIGNS : "dijadikan basis (1:N)"
    DESIGNS ||--o{ DESIGN_ELEMENTS : "memiliki rincian (1:N)"
    DESIGNS ||--o{ ORDERS : "dipesan pada (1:N)"
    USERS ||--o{ AUDIT_LOGS : "mencatat jejak (1:N)"

    PRODUCTS {
        int id PK "Kunci Utama"
        varchar name "Nama Produk Plastik"
        varchar type "Tipe unik: hd, pe, pp, kemasan"
        varchar description "Deskripsi Produk"
        varchar model_file "Path file model 3D .glb"
        json model_offset "Offset koordinat 3D"
        varchar image_url "Foto thumbnail produk"
        tinyint is_active "Status aktif katalog"
        timestamp created_at "Waktu pembuatan"
    }

    PRODUCT_OPTIONS {
        int id PK "Kunci Utama"
        int product_id FK "Relasi ke tabel products"
        enum kind "Jenis opsi: 'color' atau 'size'"
        varchar value "Nilai teknis (#hex atau WxH)"
        varchar label "Label terbaca: Merah, 20x30 cm"
        int sort_order "Urutan penampilan"
    }

    DESIGNS {
        int id PK "Kunci Utama"
        int product_id FK "Relasi ke tabel products"
        varchar warna "Warna dasar kantong (#hex)"
        varchar mockup_front "Nama berkas gambar tampak depan"
        varchar mockup_back "Nama berkas gambar tampak belakang"
        timestamp created_at "Waktu pembuatan"
    }

    DESIGN_ELEMENTS {
        int id PK "Kunci Utama"
        int design_id FK "Relasi ke tabel designs (CASCADE)"
        enum type "'logo' atau 'text'"
        enum side "'front' (depan) atau 'back' (belakang)"
        varchar content "Nama file logo atau teks string"
        varchar color "Warna teks sablon (#hex)"
        decimal pos_x "Koordinat horizontal (-1 sampai 1)"
        decimal pos_y "Koordinat vertikal (-1 sampai 1)"
        decimal skala "Skala perbesaran elemen (0.05-1.0)"
        decimal rotasi "Sudut putar derajat (-360 sampai 360)"
    }

    ORDERS {
        int id PK "Kunci Utama"
        int design_id FK "Relasi ke tabel designs"
        int quantity "Jumlah pemesanan (pcs)"
        varchar ukuran_label "Snapshot label ukuran"
        varchar warna_label "Snapshot label warna"
        varchar finishing "Jenis finishing (jinjing, plong, klip)"
        text catatan "Catatan instruksi pelanggan"
        decimal total_price "Estimasi total harga"
        enum status "'baru', 'diproses', 'selesai', 'batal'"
        varchar whatsapp_contact "Nomor WhatsApp pemesan"
        timestamp created_at "Waktu pesanan masuk"
    }

    USERS {
        int id PK "Kunci Utama"
        varchar username "Nama akun admin (unik)"
        varchar password_hash "Hash Bcrypt salt 12"
        varchar display_name "Nama lengkap admin"
        enum role "'owner' atau 'staff'"
        tinyint is_active "Status keaktifan akun"
        int token_version "Versi token sesi JWT"
        int failed_attempts "Jumlah percobaan gagal"
        datetime locked_until "Masa kunci akun jika brute-force"
        datetime last_login_at "Waktu login terakhir"
        timestamp created_at "Waktu registrasi akun"
    }

    AUDIT_LOGS {
        int id PK "Kunci Utama"
        int user_id FK "ID admin pelaksana (SET NULL jika dihapus)"
        varchar username "Nama pengguna saat aksi"
        varchar action "Jenis aksi (order_status, user_created)"
        varchar target_type "Entitas target (order, user)"
        int target_id "ID data target"
        text detail "Rincian perubahan data JSON"
        varchar ip "Alamat IP klien"
        timestamp created_at "Waktu eksekusi aksi"
    }
```

---

## 6. Tabel Referensi & Ringkasan untuk Bab 3 Skripsi

| No | Jenis Diagram | Tujuan Pemodelan | Letak File Proyek |
|:---:|:---|:---|:---|
| 1 | **Use Case Diagram** | Menggambarkan batas sistem serta fungsionalitas yang tersedia untuk Pelanggan (tanpa login) dan Admin UMKM (login JWT). | [`docs/diagrams/02-usecase.mmd`](file:///e:/plasticlove/docs/diagrams/02-usecase.mmd) |
| 2 | **Activity Diagram: Pelanggan** | Memodelkan alur kerja kustomisasi desain 3D, validasi kanvas, rendering tekstur dua sisi, dan pemesanan WhatsApp. | [`docs/diagrams/03-activity-desain-pesan.mmd`](file:///e:/plasticlove/docs/diagrams/03-activity-desain-pesan.mmd) |
| 3 | **Activity Diagram: Admin** | Memodelkan proses autentikasi Bcrypt/JWT, pemantauan pesanan, pembaruan status pengerjaan, dan audit trail. | [`docs/diagrams/04-activity-admin.mmd`](file:///e:/plasticlove/docs/diagrams/04-activity-admin.mmd) |
| 4 | **Sequence Diagram** | Memetakan urutan pengiriman pesan antar-objek (*lifecycle*) saat pelanggan menekan tombol checkout pesanan. | [`docs/diagrams/05-sequence-pemesanan.mmd`](file:///e:/plasticlove/docs/diagrams/05-sequence-pemesanan.mmd) |
| 5 | **Class Diagram** | Menjelaskan struktur arsitektur berorientasi objek: entitas data, state management Zustand, Three.js renderer, dan router Express. | [`docs/diagrams/06-class-diagram.mmd`](file:///e:/plasticlove/docs/diagrams/06-class-diagram.mmd) |
| 6 | **Entity-Relationship Diagram (ERD)** | Menjelaskan relasi 7 tabel relasional MariaDB lengkap dengan *primary key*, *foreign key*, dan kardinalitas 1-ke-banyak. | [`docs/diagrams/07-erd.mmd`](file:///e:/plasticlove/docs/diagrams/07-erd.mmd) |
