/**
 * Nomor WhatsApp tujuan pemesanan, format internasional tanpa "+" (contoh: 6281234567890).
 * Isi lewat file .env: VITE_WA_NUMBER=62xxxxxxxxxx
 * Jika kosong, tautan WhatsApp tetap dibuat tanpa nomor tujuan (pengguna memilih kontak sendiri).
 */
export const WA_NUMBER: string = import.meta.env.VITE_WA_NUMBER ?? ''

/**
 * Base URL API. Kosong (bawaan) = origin yang sama: Vite/reverse proxy meneruskan /api ke backend,
 * sehingga cookie sesi first-party dan tidak perlu CORS. Isi hanya bila API di domain lain.
 */
export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

/**
 * Alamat publik situs untuk tautan gambar mockup di pesan WhatsApp, misal https://plasticlove.id.
 * Bila kosong dipakai origin halaman ini; tautan hanya disertakan bila alamatnya bisa dibuka admin
 * dari perangkat lain (bukan localhost / IP privat).
 */
export const PUBLIC_URL: string = (import.meta.env.VITE_PUBLIC_URL ?? '').replace(/\/$/, '') || window.location.origin

/** URL gambar mockup (publik). */
export function mockupSrc(filename: string | null | undefined): string | null {
  if (!filename) return null
  if (/^https?:\/\//i.test(filename)) return filename
  return `${API_URL}/api/mockups/${encodeURIComponent(filename)}`
}

/** URL berkas model 3D publik (.glb/.gltf dari Blender). */
export function modelSrc(filename: string | null | undefined): string | null {
  if (!filename) return null
  if (/^https?:\/\//i.test(filename)) return filename
  if (filename.startsWith('/')) return filename
  return `/models/${filename}`
}

const PRIVATE_HOST =
  /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i

/**
 * Apakah URL bisa dibuka dari perangkat lain?
 * Alamat loopback, IP privat, dan hostname *.local dianggap tidak dapat diakses admin,
 * sehingga tautan gambar tidak berguna bila disertakan.
 */
export function isReachableUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url)
    if (!hostname) return false
    if (PRIVATE_HOST.test(hostname)) return false
    if (/\.local$/i.test(hostname)) return false
    // hostname tanpa titik (mis. "serverumkm") hanya bisa diresolusi di jaringan lokal
    if (!hostname.includes('.') && !hostname.includes(':')) return false
    return true
  } catch {
    return false
  }
}
