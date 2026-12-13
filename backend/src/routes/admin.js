import fs from 'node:fs'
import path from 'node:path'
import { Router } from 'express'
import { adminOnly } from '../auth/middleware.js'
import { FILE_NAME_RE, logosDir } from '../lib/files.js'

const router = Router()

const TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }

// GET /api/admin/logos/:name - logo pelanggan; hanya admin yang sudah login.
router.get('/logos/:name', adminOnly, (req, res) => {
  const { name } = req.params
  if (!FILE_NAME_RE.test(name)) return res.status(400).json({ error: 'Nama berkas tidak valid' })
  const file = path.join(logosDir, name)
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Berkas tidak ditemukan' })
  res.set({
    'Content-Type': TYPES[name.split('.').pop()],
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  })
  fs.createReadStream(file).pipe(res)
})

export default router
