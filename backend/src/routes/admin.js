import { Router } from 'express'
import { adminOnly } from '../auth/middleware.js'

const router = Router()

// GET /api/admin/logos/:name - logo pelanggan disajikan via Cloudinary URL.
// Dengan Cloudinary, berkas tidak lagi disimpan di server lokal. Frontend harus
// menggunakan secure_url dari Cloudinary (disimpan di desain elemen) langsung.
router.get('/logos/:name', adminOnly, (_req, res) => {
  res.status(410).json({
    error: 'Layanan file lokal telah dinonaktifkan. Gunakan secure_url Cloudinary dari data desain untuk menampilkan logo.',
  })
})

export default router
