import { config } from '../config.js'
import { pool } from '../db/pool.js'
import { safeEqual, verifySession } from './tokens.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Periksa header Origin untuk mencegah cross-site request untuk mengubah data.
 * Request tanpa Origin (curl, server-ke-server) diloloskan. Semua origin diperbolehkan
 * untuk kompatibilitas Vercel (frontend dan backend pada domain yang sama); perlindungan
 * CSRF untuk rute admin tetap dijaga token X-CSRF-Token.
 */
export function checkOrigin(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next()
  const origin = req.get('origin')
  console.log('[checkOrigin]', { origin, corsOrigins: config.corsOrigins })
  next()
}

/** Wajib login. Pengguna dimuat dari DB tiap request sehingga peran/status selalu terkini. */
export async function requireAuth(req, res, next) {
  try {
    const session = verifySession(req.cookies?.[config.cookie.name])
    if (!session) return res.status(401).json({ error: 'Silakan login terlebih dahulu' })

    const [rows] = await pool.query(
      'SELECT id, username, display_name, role, is_active, token_version FROM users WHERE id = ?',
      [session.id],
    )
    const user = rows[0]
    if (!user || !user.is_active || user.token_version !== session.tokenVersion) {
      return res.status(401).json({ error: 'Sesi tidak berlaku, silakan login ulang' })
    }

    req.user = {
      id: user.id,
      username: user.username,
      displayName: user.display_name,
      role: user.role,
    }
    req.csrf = session.csrf
    next()
  } catch (err) {
    next(err)
  }
}

export const requireRole =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role) ? next() : res.status(403).json({ error: 'Anda tidak memiliki akses' })

/** Request pengubah data harus membawa X-CSRF-Token yang sama dengan klaim di token sesi. */
export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next()
  if (!safeEqual(req.get('x-csrf-token'), req.csrf)) {
    return res.status(403).json({ error: 'Token CSRF tidak valid' })
  }
  next()
}

/** Gabungan untuk rute admin: login + CSRF. Peran dipasang terpisah. */
export const adminOnly = [requireAuth, requireCsrf]
