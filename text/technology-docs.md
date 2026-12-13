# Technology Stack - PlasticPrint Mockup Website

## 1. Frontend

### Framework
- **React** (v18+) - UI library untuk membangun halaman interaktif
- **TypeScript** - Type safety dan better developer experience
- **Vite** - Build tool dan development server (cepat)

### UI Components
- **Tailwind CSS** - Utility-first CSS framework untuk desain yang cepat
- **Radix UI** - Accessible primitive components
- **Lucide React** - Icon set

### 3D Mockup (Core Feature)
- **Three.js** - Library 3D untuk menampilkan visualisasi mockup plastik
- **@react-three/fiber** - React renderer untuk Three.js
- **@react-three/drei** - Helper components dan utilities
- **HTML2Canvas** - Konversi canvas ke gambar untuk download

### State Management
- **React Context API** - State global sederhana (pilihan produk, desain)
- **Zustand** - Alternatif lightweight state management
- **React Hook Form** - Form management (upload logo, input teks)

### Interactions
- **DND-kit** - Drag and drop untuk upload logo dan letak posisi elemen
- **Framer Motion** - Animasi interaktif saat menggeser/meresize elemen
- **ColorPicker** - Component pemilih warna untuk teks/background

### Testing
- **React Testing Library** - Unit testing komponen
- **Jest** - Test runner

---

## 2. Backend

### Runtime
- **Node.js** (v20+) - JavaScript runtime
- **Express** - Web framework untuk API

### Database
- **MySQL** (8.0+) - Database utama (sudah dibuat)
- **Sequelize** atau **Prisma** - ORM untuk query database

### File Storage
- **AWS S3** - Store uploaded logos dan design files
- **Multer** - Middleware Express untuk handle file upload
- **Sharp** - Image processing/resizing

### Authentication (jika dibutuhkan)
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

---

## 3. DevOps & Deployment

### Hosting
- **Vercel** - Deploy frontend (React + Three.js)
- **Railway/Render** - Deploy backend (Node.js + MySQL)
- **Supabase** - Alternatif (PostgreSQL + Auth + Storage dalam satu package)

### Domain & SSL
- **Domain registrar** (Namecheap/GoDaddy)
- **Let's Encrypt** - Free SSL certificate

### Development Tools
- **Git** - Version control
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks untuk menjalankan lint sebelum commit

---

## 4. Feature-Specific Technologies

### Mockup Visualization
```
Three.js Scene Setup:
- PlaneGeometry untuk surface plastik
- MeshStandardMaterial untuk realistic rendering
- HDRI Lighting untuk realistic lighting
- Texture mapping untuk logo dan teks
- Raycaster untuk interaction (click/drag pada mockup)
```

### Design Editor
```
Drag & Drop Flow:
1. User uploads logo → stored in S3 → displayed on canvas
2. User adds text → editable text overlay
3. User selects position (atas/tengah/bawah) → stored in DB
4. User selects color → color picker → applied to text/logo
5. User selects size → affects mockup scale
6. Preview generated → HTML2Canvas → download/continue to order
```

### Price Estimation
- Harga berdasarkan: jenis produk + ukuran + warna cetakan + finishing + jumlah
- Formula: `base_price × size_multiplier × color_multiplier × finishing_multiplier × quantity`

---

## 5. Project Structure (Saran)

```
plasticprint-mockup/
├── frontend/
│   ├── src/
│   │   ├── components/     # UI components (designer, product-list)
│   │   ├── pages/          # Halaman (home, designer, order, about)
│   │   ├── hooks/          # Custom hooks (useDesign, useProduct)
│   │   ├── utils/          # Helper functions
│   │   ├── types/          # TypeScript types/interfaces
│   │   ├── lib/            # API client/config
│   │   └── App.tsx         # Root component
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/
│   ├── src/
│   │   ├── routes/         # Express routes
│   │   ├── controllers/    # Route handlers
│   │   ├── models/         # Sequelize models
│   │   ├── middleware/     # Auth, error handling
│   │   ├── config/         # DB config, multer setup
│   │   └── app.js          # Entry point
│   ├── .env
│   ├── package.json
│   └── nodemon.json
│
├── database/
│   ├── schema.sql          # MySQL schema (sudah dibuat)
│   └── migrations/         # Prisma/migrations
│
├── .github/                # CI/CD workflows
├── .env.example
├── README.md               # Sudah ada
└── package.json            # Root package.json (monorepo opsional)
```

---

## 6. Development Workflow

1. **Setup**: `npm install` di frontend dan backend
2. **Database**: Jalankan `mysql -u root plasticlove` dan import schema
3. **Development**: `npm run dev` (Vite dev server + nodemon backend)
4. **Testing**: `npm test` untuk unit test
5. **Build**: `npm run build` untuk production
6. **Deploy**: `vercel deploy` untuk frontend, railway untuk backend

---

## 7. Alternative (Lighter) Stack

Jika ingin simpler tanpa Three.js:

```
- HTML5 Canvas (khusus 2D)
- Konversi desain ke SVG
- Canvas2Image untuk export gambar
- Kucil lebih, performance lebih baik di mobile
- Tapi kurang "wow effect" dari 3D mockup plastik
```

---

*Teknologi dipilih berdasarkan:
- Fitur interaktif yang dibutuhkan (3D mockup)
- Fleksibilitas pengembangan
- Database sudah dibuat MySQL
- Customer experience yang baik
- Mudah di-deploy dan maintain*