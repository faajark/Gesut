import bcrypt from 'bcryptjs'
import { config } from '../config.js'

export const MIN_PASSWORD = 10
export const MAX_PASSWORD_BYTES = 72 // batas bcrypt; lebih dari ini dipotong diam-diam

/** Kembalikan pesan error bila sandi tidak memenuhi syarat, atau null bila valid. */
export function checkPassword(password, username = '') {
  if (typeof password !== 'string') return 'Kata sandi wajib diisi'
  if (password.length < MIN_PASSWORD) return `Kata sandi minimal ${MIN_PASSWORD} karakter`
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) return `Kata sandi maksimal ${MAX_PASSWORD_BYTES} byte`
  if (username && password.toLowerCase().includes(username.toLowerCase())) return 'Kata sandi tidak boleh memuat username'
  if (/^(.)\1+$/.test(password)) return 'Kata sandi terlalu mudah ditebak'
  return null
}

export const hashPassword = (password) => bcrypt.hash(password, config.bcryptCost)
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash)

/** Hash asli untuk sandi acak; dipakai agar waktu respons login sama bila pengguna tidak ada. */
export const DUMMY_HASH = bcrypt.hashSync(`dummy-${Math.random()}-${Date.now()}`, config.bcryptCost)

/** username disimpan huruf kecil; 3-30 karakter huruf/angka/titik/garis. */
export const USERNAME_RE = /^[a-z0-9._-]{3,30}$/
export const normalizeUsername = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '')
