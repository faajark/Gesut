import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { config } from '../config.js'
import { pool } from '../db/pool.js'
import { audit } from '../auth/audit.js'
import { adminOnly, requireAuth } from '../auth/middleware.js'
import { checkPassword, DUMMY_HASH, hashPassword, normalizeUsername, verifyPassword } from '../auth/password.js'
import { clearSessionCookie, setSessionCookie, signSession } from '../auth/tokens.js'

const router = Router()

const FAIL_MESSAGE = 'Username atau kata sandi salah, atau akun terkunci sementara'

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  // Hanya percobaan gagal yang dihitung, sehingga login sah berulang tidak menghabiskan kuota.
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan login. Coba lagi beberapa menit lagi.' },
})

const publicUser = (u) => ({ id: u.id, username: u.username, displayName: u.displayName, role: u.role })

// POST /api/auth/login  body: { username, password }
router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const username = normalizeUsername(req.body?.username)
    const password = req.body?.password
    if (!username || typeof password !== 'string' || password.length === 0 || password.length > 200) {
      return res.status(400).json({ error: 'Username dan kata sandi wajib diisi' })
    }

    const [rows] = await pool.query(
      `SELECT id, username, password_hash, display_name, role, is_active, token_version, failed_attempts,
              (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked,
              (locked_until IS NOT NULL AND locked_until <= NOW()) AS lock_expired
       FROM users WHERE username = ?`,
      [username],
    )
    const user = rows[0]

    // Bandingkan selalu, agar waktu respons sama untuk pengguna yang ada maupun tidak.
    const passwordOk = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH)

    if (!user || !user.is_active || user.is_locked) {
      if (user) await audit(req, 'login_blocked', 'user', user.id, null, { id: user.id, username: user.username })
      return res.status(401).json({ error: FAIL_MESSAGE })
    }

    if (!passwordOk) {
      // Penghitung gagal bertambah atomik; setelah masa kunci lewat, hitungan mulai dari awal.
      await pool.query(
        `UPDATE users
         SET failed_attempts = IF(?, 1, failed_attempts + 1),
             locked_until = IF(failed_attempts >= ?, DATE_ADD(NOW(), INTERVAL ? MINUTE), NULL)
         WHERE id = ?`,
        [user.lock_expired ? 1 : 0, config.maxFailedAttempts, config.lockMinutes, user.id],
      )
      await audit(req, 'login_failed', 'user', user.id, null, { id: user.id, username: user.username })
      return res.status(401).json({ error: FAIL_MESSAGE })
    }

    await pool.query(
      'UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?',
      [user.id],
    )
    const { token, csrf } = signSession(user)
    setSessionCookie(res, token)
    const me = { id: user.id, username: user.username, displayName: user.display_name, role: user.role }
    await audit(req, 'login', 'user', user.id, null, me)
    res.json({ user: me, csrf })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/logout — hanya menghapus cookie; aman dipanggil tanpa sesi.
router.post('/logout', (req, res) => {
  clearSessionCookie(res)
  res.status(204).end()
})

// GET /api/auth/me — pulihkan sesi saat halaman dimuat ulang; mengembalikan token CSRF.
router.get('/me', requireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store')
  res.json({ user: publicUser(req.user), csrf: req.csrf })
})

// POST /api/auth/password  body: { currentPassword, newPassword }
router.post('/password', adminOnly, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {}
    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ error: 'Kata sandi saat ini wajib diisi' })
    }
    const problem = checkPassword(newPassword, req.user.username)
    if (problem) return res.status(400).json({ error: problem })
    if (newPassword === currentPassword) {
      return res.status(400).json({ error: 'Kata sandi baru harus berbeda dari yang lama' })
    }

    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id])
    if (!rows[0] || !(await verifyPassword(currentPassword, rows[0].password_hash))) {
      return res.status(400).json({ error: 'Kata sandi saat ini salah' })
    }

    await pool.query(
      'UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
      [await hashPassword(newPassword), req.user.id],
    )
    // Naikkan token_version mencabut semua sesi lama; terbitkan sesi baru untuk perangkat ini.
    const [fresh] = await pool.query('SELECT id, token_version FROM users WHERE id = ?', [req.user.id])
    const { token, csrf } = signSession(fresh[0])
    setSessionCookie(res, token)
    await audit(req, 'password_changed', 'user', req.user.id)
    res.json({ ok: true, csrf })
  } catch (err) {
    next(err)
  }
})

export default router

