import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'

/** Buat token sesi. `csrf` ikut di klaim agar bisa dicocokkan dengan header X-CSRF-Token. */
export function signSession(user) {
  const csrf = crypto.randomBytes(24).toString('base64url')
  const token = jwt.sign({ tv: user.token_version, csrf }, config.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user.id),
    expiresIn: `${config.sessionHours}h`,
  })
  return { token, csrf }
}

/** Verifikasi token; algoritma dikunci ke HS256 agar tidak bisa diganti ke 'none'. */
export function verifySession(token) {
  try {
    const p = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
    const id = Number(p.sub)
    if (!Number.isInteger(id) || id <= 0 || typeof p.csrf !== 'string') return null
    return { id, tokenVersion: p.tv, csrf: p.csrf }
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  res.cookie(config.cookie.name, token, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: '/',
    maxAge: config.sessionHours * 3600 * 1000,
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(config.cookie.name, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: '/',
  })
}

/** Perbandingan waktu-konstan; false bila panjang berbeda. */
export function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ''))
  const y = Buffer.from(String(b ?? ''))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}
