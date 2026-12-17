import { Router } from 'express'
import { pool } from '../db/pool.js'
import { audit } from '../auth/audit.js'
import { adminOnly, requireRole } from '../auth/middleware.js'
import { deleteFromCloudinary } from '../lib/files.js'

const router = Router()

const STATUSES = ['baru', 'diproses', 'selesai', 'batal']
const MAX_QUANTITY = 1_000_000
const DESIGN_WINDOW_MINUTES = 30

/** Ekstrak public_id dari URL Cloudinary (format: .../upload/<folder>/<public_id>.<ext>). */
const cloudinaryPublicId = (url) => {
  try {
    const m = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.\w+)?$/)
    return m ? m[1] : null
  } catch {
    return null
  }
}
const parseId = (value) => {
  // Hanya angka atau string digit; array/objek (mis. [1]) tidak boleh lolos lewat konversi Number().
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d{1,10}$/.test(value))) return null
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

// POST /api/orders — buat pesanan baru (tanpa auth)
// body: { design_id, quantity, ukuran_label, warna_label, finishing?, catatan?, whatsapp_contact? }
router.post('/', async (req, res, next) => {
  try {
    const { design_id, quantity, ukuran_label, warna_label, finishing, catatan, total_price, whatsapp_contact } =
      req.body ?? {}
    const designId = parseId(design_id)
    if (designId === null) return res.status(400).json({ error: 'design_id wajib diisi dan harus valid' })
    const qty = Math.min(MAX_QUANTITY, Math.max(1, Math.floor(Number(quantity)) || 1))
    const parsedPrice =
      total_price !== undefined && total_price !== null && Number.isFinite(Number(total_price)) && Number(total_price) >= 0
        ? Math.min(99_999_999.99, Number(total_price))
        : null

    // Id desain berurutan sehingga bisa ditebak: hanya terima desain baru yang belum punya pesanan,
    // agar pesanan orang lain tidak bisa ditempeli atau diduplikasi.
    const [rows] = await pool.query(
      `SELECT d.id,
              (SELECT COUNT(*) FROM orders o WHERE o.design_id = d.id) AS used,
              (d.created_at >= DATE_SUB(NOW(), INTERVAL ${DESIGN_WINDOW_MINUTES} MINUTE)) AS fresh
       FROM designs d WHERE d.id = ?`,
      [designId],
    )
    if (rows.length === 0) return res.status(404).json({ error: 'Desain tidak ditemukan' })
    if (Number(rows[0].used) > 0 || !Number(rows[0].fresh)) {
      return res.status(409).json({ error: 'Desain ini sudah dipakai atau kedaluwarsa. Buat ulang desain.' })
    }


    const [result] = await pool.query(
      `INSERT INTO orders (design_id, quantity, ukuran_label, warna_label, finishing, catatan, total_price, status, whatsapp_contact)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'baru', ?)`,
      [
        designId,
        qty,
        typeof ukuran_label === 'string' ? ukuran_label.slice(0, 50) : null,
        typeof warna_label === 'string' ? warna_label.slice(0, 50) : null,
        typeof finishing === 'string' ? finishing.slice(0, 30) : null,
        typeof catatan === 'string' ? catatan.slice(0, 2000) : null,
        parsedPrice,
        typeof whatsapp_contact === 'string' ? whatsapp_contact.slice(0, 50) : null,
      ],
    )
    res.status(201).json({ id: result.insertId })
  } catch (err) {
    next(err)
  }
})

// GET /api/orders — daftar pesanan (sementara terbuka; akan dibatasi admin saat auth dibuat)
// query: ?status=baru|diproses|selesai|batal
router.get('/', adminOnly, async (req, res, next) => {
  try {
    const { status } = req.query
    const filter = STATUSES.includes(status) ? status : null
    const [rows] = await pool.query(
      `SELECT o.id, o.design_id, o.quantity, o.ukuran_label, o.warna_label, o.finishing, o.catatan,
              o.total_price, o.status, o.whatsapp_contact, o.created_at,
              d.product_id, d.warna AS design_warna,
              d.mockup_front, d.mockup_back,
              p.name AS product_name, p.type AS product_type,
              (SELECT COUNT(*) FROM design_elements de WHERE de.design_id = d.id AND de.type = 'logo') AS logo_count,
              (SELECT COUNT(*) FROM design_elements de WHERE de.design_id = d.id AND de.type = 'text') AS text_count
       FROM orders o
       LEFT JOIN designs d ON d.id = o.design_id
       LEFT JOIN products p ON p.id = d.product_id
       ${filter ? 'WHERE o.status = ?' : ''}
       ORDER BY o.created_at DESC LIMIT 200`,
      filter ? [filter] : [],
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
})

// GET /api/orders/:id — detail pesanan beserta desain dan elemennya
router.get('/:id', adminOnly, async (req, res, next) => {
  const id = parseId(req.params.id)
  if (id === null) return res.status(400).json({ error: 'id pesanan tidak valid' })
  try {
    const [orders] = await pool.query(
      `SELECT o.*, d.product_id, d.warna AS design_warna, d.mockup_front, d.mockup_back, d.created_at AS design_created_at,
              p.name AS product_name, p.type AS product_type
       FROM orders o
       LEFT JOIN designs d ON d.id = o.design_id
       LEFT JOIN products p ON p.id = d.product_id
       WHERE o.id = ?`,
      [id],
    )
    if (orders.length === 0) return res.status(404).json({ error: 'Pesanan tidak ditemukan' })

    const order = orders[0]
    const [elements] = order.design_id
      ? await pool.query(
          `SELECT id, type, side, content, color, pos_x, pos_y, skala, rotasi
           FROM design_elements WHERE design_id = ? ORDER BY id`,
          [order.design_id],
        )
      : [[]]

    res.json({ ...order, elements })
  } catch (err) {
    next(err)
  }
})

// PATCH /api/orders/:id/status — ubah status pesanan (panel admin)
router.patch('/:id/status', adminOnly, async (req, res, next) => {
  const id = parseId(req.params.id)
  if (id === null) return res.status(400).json({ error: 'id pesanan tidak valid' })
  try {
    const { status } = req.body
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status harus salah satu dari: ${STATUSES.join(', ')}` })
    }
    const [before] = await pool.query('SELECT status FROM orders WHERE id = ?', [id])
    if (before.length === 0) return res.status(404).json({ error: 'Pesanan tidak ditemukan' })
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id])
    await audit(req, 'order_status', 'order', id, { from: before[0].status, to: status })
    res.json({ id, status })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/orders/:id — hapus pesanan beserta desain, elemen, dan berkasnya (owner)
router.delete('/:id', adminOnly, requireRole('owner'), async (req, res, next) => {
  const id = parseId(req.params.id)
  if (id === null) return res.status(400).json({ error: 'id pesanan tidak valid' })
  let conn
  try {
    const [rows] = await pool.query(
      `SELECT o.design_id, d.mockup_front, d.mockup_back
       FROM orders o LEFT JOIN designs d ON d.id = o.design_id WHERE o.id = ?`,
      [id],
    )
    if (rows.length === 0) return res.status(404).json({ error: 'Pesanan tidak ditemukan' })
    const { design_id: designId, mockup_front: front, mockup_back: back } = rows[0]

    let logos = []
    conn = await pool.getConnection()
    await conn.beginTransaction()
    if (designId) {
      ;[logos] = await conn.query("SELECT content FROM design_elements WHERE design_id = ? AND type = 'logo'", [designId])
    }
    await conn.query('DELETE FROM orders WHERE id = ?', [id])
    // Desain ikut dihapus (elemennya lewat ON DELETE CASCADE) bila tidak dipakai pesanan lain.
    if (designId) {
      await conn.query('DELETE FROM designs WHERE id = ? AND NOT EXISTS (SELECT 1 FROM orders WHERE design_id = ?)', [
        designId,
        designId,
      ])
    }
    await conn.commit()

    // Berkas Cloudinary dihapus setelah commit; kegagalan di sini tidak membatalkan penghapusan data.
    await Promise.all([
      front ? deleteFromCloudinary(cloudinaryPublicId(front)) : null,
      back ? deleteFromCloudinary(cloudinaryPublicId(back)) : null,
      ...logos.map((l) => l.content ? deleteFromCloudinary(cloudinaryPublicId(l.content)) : null),
    ]).catch((e) => console.error('Gagal menghapus berkas Cloudinary:', e.message))

    await audit(req, 'order_deleted', 'order', id, { design_id: designId })
    res.status(204).end()
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {})
    next(err)
  } finally {
    conn?.release()
  }
})

export default router


