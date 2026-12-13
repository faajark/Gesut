import { Router } from 'express'
import multer from 'multer'
import { pool } from '../db/pool.js'
import { logosDir, mockupsDir, removeFile, saveImage, sniffImage } from '../lib/files.js'

const router = Router()

const MAX_LOGOS = 5
const MAX_ELEMENTS = 10

const isValidHex = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)
const clamp01 = (v) => Math.min(1, Math.max(-1, Number(v) || 0))
const clampScale = (v) => Math.min(1, Math.max(0.01, Number(v) || 0.5))
const validSide = (v) => (v === 'back' ? 'back' : 'front')

// Berkas ditahan di memori dulu; isinya diperiksa (magic bytes) sebelum ditulis ke disk.
const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_LOGOS + 2, fields: 20, fieldSize: 200 * 1024 },
}).fields([
  { name: 'logo', maxCount: MAX_LOGOS },
  { name: 'mockup_front', maxCount: 1 },
  { name: 'mockup_back', maxCount: 1 },
])

// POST /api/designs — simpan desain pelanggan (tanpa auth).
// body: { product_id, warna, elements?: [{ type: 'logo'|'text', side?, fileIndex?, ... }] }
router.post('/', (req, res, next) => {
  receive(req, res, (err) => {
    if (!err) return next()
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran berkas maksimal 5 MB' : 'Unggahan tidak valid atau terlalu banyak berkas'
    res.status(400).json({ error: message })
  })
}, async (req, res, next) => {
  const written = [] // { dir, name } — dibersihkan bila penyimpanan gagal
  let conn
  try {
    const { product_id, warna, elements } = req.body
    if (!product_id) return res.status(400).json({ error: 'product_id wajib diisi' })

    let parsedElements = elements
    if (typeof parsedElements === 'string') {
      try {
        parsedElements = JSON.parse(parsedElements)
      } catch {
        return res.status(400).json({ error: 'Format elements bukan JSON yang valid' })
      }
    }
    if (parsedElements !== undefined && !Array.isArray(parsedElements)) {
      return res.status(400).json({ error: 'elements harus berupa array' })
    }
    if (Array.isArray(parsedElements) && parsedElements.length > MAX_ELEMENTS) {
      return res.status(400).json({ error: `Maksimal ${MAX_ELEMENTS} elemen per desain` })
    }

    const [rows] = await pool.query('SELECT id FROM products WHERE id = ? AND is_active = 1', [product_id])
    if (rows.length === 0) return res.status(404).json({ error: 'Produk tidak ditemukan' })

    // Validasi isi semua berkas SEBELUM menulis apa pun.
    const files = req.files ?? {}
    const check = (list, allowed, label) => {
      for (const f of list) {
        const ext = sniffImage(f.buffer)
        if (!ext || !allowed.includes(ext)) return `${label} bukan gambar ${allowed.join('/').toUpperCase()} yang valid`
      }
      return null
    }
    const problem =
      check(files.logo ?? [], ['png', 'jpg', 'webp'], 'Logo') ||
      check([...(files.mockup_front ?? []), ...(files.mockup_back ?? [])], ['png', 'jpg'], 'Mockup')
    if (problem) return res.status(400).json({ error: problem })

    const saveOne = async (dir, file, allowed) => {
      const name = await saveImage(dir, file.buffer, allowed)
      written.push({ dir, name })
      return name
    }

    const logoNames = []
    for (const f of files.logo ?? []) logoNames.push(await saveOne(logosDir, f, ['png', 'jpg', 'webp']))
    const mockupFront = files.mockup_front?.[0] ? await saveOne(mockupsDir, files.mockup_front[0], ['png', 'jpg']) : null
    const mockupBack = files.mockup_back?.[0] ? await saveOne(mockupsDir, files.mockup_back[0], ['png', 'jpg']) : null

    const elementsToSave = []
    if (Array.isArray(parsedElements)) {
      for (const e of parsedElements) {
        if (!e || typeof e !== 'object') continue
        let item = null
        if (e.type === 'logo') {
          const name = logoNames[Number(e.fileIndex)]
          if (!name) continue
          item = { type: 'logo', side: validSide(e.side), content: name, color: null }
        } else if (e.type === 'text' && typeof e.content === 'string' && e.content.trim()) {
          item = {
            type: 'text',
            side: validSide(e.side),
            content: e.content.trim().slice(0, 255),
            color: isValidHex(e.color) ? e.color : '#000000',
          }
        }
        if (!item) continue
        item.pos_x = clamp01(e.pos_x)
        item.pos_y = clamp01(e.pos_y)
        item.skala = clampScale(e.skala)
        item.rotasi = Math.min(360, Math.max(-360, Number(e.rotation) || 0))
        elementsToSave.push(item)
      }
    }

    conn = await pool.getConnection()
    await conn.beginTransaction()
    const [designResult] = await conn.query(
      'INSERT INTO designs (product_id, warna, mockup_front, mockup_back) VALUES (?, ?, ?, ?)',
      [product_id, isValidHex(warna) ? warna : null, mockupFront, mockupBack],
    )
    const designId = designResult.insertId
    for (const e of elementsToSave) {
      await conn.query(
        `INSERT INTO design_elements (design_id, type, side, content, color, pos_x, pos_y, skala, rotasi)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [designId, e.type, e.side, e.content, e.color, e.pos_x, e.pos_y, e.skala, e.rotasi],
      )
    }
    await conn.commit()

    res.status(201).json({ id: designId, mockup_front: mockupFront, mockup_back: mockupBack })
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {})
    await Promise.all(written.map((w) => removeFile(w.dir, w.name).catch(() => {})))
    next(err)
  } finally {
    conn?.release()
  }
})

export default router

