import { Router } from 'express'
import { pool } from '../db/pool.js'
import { audit } from '../auth/audit.js'
import { adminOnly, requireRole } from '../auth/middleware.js'
import { checkPassword, hashPassword, normalizeUsername, USERNAME_RE } from '../auth/password.js'

const router = Router()
router.use(adminOnly, requireRole('owner'))

const ROLES = ['owner', 'staff']

const parseId = (value) => {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

const COLUMNS = 'id, username, display_name, role, is_active, last_login_at, created_at, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked'

const shape = (u) => ({
  id: u.id,
  username: u.username,
  displayName: u.display_name,
  role: u.role,
  isActive: Boolean(u.is_active),
  isLocked: Boolean(Number(u.is_locked)),
  lastLoginAt: u.last_login_at,
  createdAt: u.created_at,
})

/** Jumlah owner aktif selain `exceptId`; dipakai agar owner terakhir tidak bisa hilang. */
async function otherActiveOwners(exceptId) {
  const [rows] = await pool.query(
    "SELECT COUNT(*) AS n FROM users WHERE role = 'owner' AND is_active = 1 AND id <> ?",
    [exceptId],
  )
  return Number(rows[0].n)
}

// GET /api/users
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(`SELECT ${COLUMNS} FROM users ORDER BY created_at, id`)
    res.json(rows.map(shape))
  } catch (err) {
    next(err)
  }
})

// POST /api/users  body: { username, displayName, password, role }
router.post('/', async (req, res, next) => {
  try {
    const username = normalizeUsername(req.body?.username)
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim().slice(0, 100) : ''
    const role = req.body?.role
    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({ error: 'Username 3-30 karakter: huruf kecil, angka, titik, garis bawah, atau strip' })
    }
    if (!displayName) return res.status(400).json({ error: 'Nama tampilan wajib diisi' })
    if (!ROLES.includes(role)) return res.status(400).json({ error: 'Peran harus owner atau staff' })
    const problem = checkPassword(req.body?.password, username)
    if (problem) return res.status(400).json({ error: problem })

    const [exists] = await pool.query('SELECT id FROM users WHERE username = ?', [username])
    if (exists.length > 0) return res.status(409).json({ error: 'Username sudah dipakai' })

    const [result] = await pool.query(
      'INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
      [username, await hashPassword(req.body.password), displayName, role],
    )
    await audit(req, 'user_created', 'user', result.insertId, { username, role })
    const [rows] = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [result.insertId])
    res.status(201).json(shape(rows[0]))
  } catch (err) {
    next(err)
  }
})

// PATCH /api/users/:id  body: { displayName?, role?, isActive?, unlock? }
router.patch('/:id', async (req, res, next) => {
  const id = parseId(req.params.id)
  if (id === null) return res.status(400).json({ error: 'id pengguna tidak valid' })
  try {
    const [rows] = await pool.query(
      'SELECT id, username, role, is_active, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked FROM users WHERE id = ?',
      [id],
    )
    const target = rows[0]
    if (!target) return res.status(404).json({ error: 'Pengguna tidak ditemukan' })

    const sets = []
    const params = []
    const changes = {}

    if (req.body?.displayName !== undefined) {
      const name = typeof req.body.displayName === 'string' ? req.body.displayName.trim().slice(0, 100) : ''
      if (!name) return res.status(400).json({ error: 'Nama tampilan tidak boleh kosong' })
      sets.push('display_name = ?')
      params.push(name)
      changes.displayName = name
    }

    const newRole = req.body?.role ?? target.role
    const newActive = req.body?.isActive === undefined ? Boolean(target.is_active) : Boolean(req.body.isActive)
    if (!ROLES.includes(newRole)) return res.status(400).json({ error: 'Peran harus owner atau staff' })

    const losesOwner = target.role === 'owner' && Boolean(target.is_active) && (newRole !== 'owner' || !newActive)
    if (losesOwner) {
      if (id === req.user.id) {
        return res.status(400).json({ error: 'Anda tidak dapat menurunkan atau menonaktifkan akun sendiri' })
      }
      if ((await otherActiveOwners(id)) === 0) {
        return res.status(400).json({ error: 'Harus tersisa minimal satu owner aktif' })
      }
    }
    if (id === req.user.id && !newActive) {
      return res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun sendiri' })
    }

    if (newRole !== target.role) {
      sets.push('role = ?')
      params.push(newRole)
      changes.role = newRole
    }
    if (newActive !== Boolean(target.is_active)) {
      sets.push('is_active = ?')
      params.push(newActive ? 1 : 0)
      changes.isActive = newActive
    }
    // Peran/status berubah: cabut sesi lama agar hak lama tidak bertahan sampai token kedaluwarsa.
    if (changes.role !== undefined || changes.isActive !== undefined) sets.push('token_version = token_version + 1')
    if (changes.isActive === true || (req.body?.unlock === true && Boolean(Number(target.is_locked)))) {
      sets.push('failed_attempts = 0', 'locked_until = NULL')
      if (req.body?.unlock === true) changes.unlocked = true
    }

    if (sets.length === 0) return res.status(400).json({ error: 'Tidak ada perubahan' })

    await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...params, id])
    await audit(req, 'user_updated', 'user', id, { username: target.username, ...changes })
    const [fresh] = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id])
    res.json(shape(fresh[0]))
  } catch (err) {
    next(err)
  }
})

// POST /api/users/:id/reset-password  body: { password }
router.post('/:id/reset-password', async (req, res, next) => {
  const id = parseId(req.params.id)
  if (id === null) return res.status(400).json({ error: 'id pengguna tidak valid' })
  try {
    const [rows] = await pool.query('SELECT id, username FROM users WHERE id = ?', [id])
    if (!rows[0]) return res.status(404).json({ error: 'Pengguna tidak ditemukan' })
    const problem = checkPassword(req.body?.password, rows[0].username)
    if (problem) return res.status(400).json({ error: problem })

    await pool.query(
      `UPDATE users SET password_hash = ?, token_version = token_version + 1, failed_attempts = 0, locked_until = NULL
       WHERE id = ?`,
      [await hashPassword(req.body.password), id],
    )
    await audit(req, 'user_password_reset', 'user', id, { username: rows[0].username })
    res.json({ ok: true, ownSessionRevoked: id === req.user.id })
  } catch (err) {
    next(err)
  }
})

export default router
