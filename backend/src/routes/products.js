import { Router } from 'express'
import { pool } from '../db/pool.js'

const router = Router()

// GET /api/products — daftar produk aktif beserta opsi warna dan ukuran
router.get('/', async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT id, name, type, description, model_file, model_offset, image_url
       FROM products WHERE is_active = 1 ORDER BY id`,
    )
    const [options] = await pool.query(
      `SELECT product_id, kind, value, label, sort_order
       FROM product_options ORDER BY product_id, kind, sort_order`,
    )
    const byProduct = new Map()
    for (const o of options) {
      if (!byProduct.has(o.product_id)) byProduct.set(o.product_id, { colors: [], sizes: [] })
      const bucket = byProduct.get(o.product_id)
      const item = { value: o.value, label: o.label }
      if (o.kind === 'color') bucket.colors.push(item)
      else bucket.sizes.push(item)
    }
    res.json(
      products.map((p) => ({
        ...p,
        model_offset: p.model_offset ? JSON.parse(p.model_offset) : null,
        colors: byProduct.get(p.id)?.colors ?? [],
        sizes: byProduct.get(p.id)?.sizes ?? [],
      })),
    )
  } catch (err) {
    next(err)
  }
})

export default router
