import fs from 'node:fs'
import path from 'node:path'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { checkOrigin } from './auth/middleware.js'
import { config } from './config.js'
import { FILE_NAME_RE, MODEL_NAME_RE, mockupsDir, modelsDir } from './lib/files.js'
import adminRouter from './routes/admin.js'
import authRouter from './routes/auth.js'
import designsRouter from './routes/designs.js'
import ordersRouter from './routes/orders.js'
import productsRouter from './routes/products.js'
import usersRouter from './routes/users.js'

const app = express()

app.disable('x-powered-by')
// Di belakang reverse proxy, req.ip dan rate limit harus memakai IP klien asli, bukan IP proxy.
if (config.trustProxy > 0) app.set('trust proxy', config.trustProxy)

app.use(
  helmet({
    // Mockup ditampilkan di situs frontend (origin berbeda) dan lewat tautan WhatsApp.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: config.cookie.secure ? { maxAge: 15552000, includeSubDomains: true } : false,
  }),
)
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || config.corsOrigins.includes(origin)),
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    maxAge: 600,
  }),
)
app.use(cookieParser())
app.use(express.json({ limit: '1mb' }))
app.use(checkOrigin)

// Mockup publik (tautan dikirim lewat WhatsApp). Nama acak 128-bit, hanya PNG/JPG/WebP,
// dan header ketat agar berkas tidak pernah dieksekusi sebagai halaman.
const TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }
const serveMockup = (req, res) => {
  const { name } = req.params
  if (!FILE_NAME_RE.test(name)) return res.status(404).json({ error: 'Berkas tidak ditemukan' })
  const file = path.join(mockupsDir, name)
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Berkas tidak ditemukan' })
  res.set({
    'Content-Type': TYPES[name.split('.').pop()],
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  })
  fs.createReadStream(file).pipe(res)
}
app.get('/api/mockups/:name', serveMockup)
app.get('/uploads/mockups/:name', serveMockup) // alias untuk tautan lama

// Model 3D publik (berkas .glb / .gltf hasil Blender).
const MODEL_MIMES = { glb: 'model/gltf-binary', gltf: 'model/gltf+json', bin: 'application/octet-stream' }
const serveModel = (req, res) => {
  const { name } = req.params
  if (!MODEL_NAME_RE.test(name)) return res.status(404).json({ error: 'Nama berkas model tidak valid' })
  const file = path.join(modelsDir, name)
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Berkas model tidak ditemukan' })
  const ext = name.split('.').pop()?.toLowerCase() ?? 'glb'
  res.set({
    'Content-Type': MODEL_MIMES[ext] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=86400',
  })
  fs.createReadStream(file).pipe(res)
}
app.get('/api/models/:name', serveModel)
app.get('/uploads/models/:name', serveModel)

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/api/products', productsRouter)
app.use('/api/designs', designsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/admin', adminRouter)
app.use('/api/users', usersRouter)

app.use((req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }))
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Format JSON tidak valid' })
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Permintaan terlalu besar' })
  console.error(err)
  res.status(500).json({ error: 'Kesalahan server internal' })
})

app.listen(config.port, () => console.log(`Backend PlasticLove berjalan di http://localhost:${config.port}`))
