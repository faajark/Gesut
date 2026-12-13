import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const uploadsRoot = path.join(__dirname, '..', '..', 'uploads')
export const mockupsDir = path.join(uploadsRoot, 'mockups')
export const logosDir = path.join(uploadsRoot, 'logos')
export const modelsDir = path.join(uploadsRoot, 'models')

/** Nama berkas sah: 32 heksa (128 bit) + ekstensi dari daftar putih. Mencegah path traversal. */
export const FILE_NAME_RE = /^[a-f0-9]{32}\.(png|jpg|webp)$/

/** Nama berkas model 3D (Blender GLB/GLTF). Aman dari path traversal. */
export const MODEL_NAME_RE = /^[a-zA-Z0-9_.-]+\.(glb|gltf|bin)$/i

/**
 * Tentukan tipe gambar dari isi berkas (magic bytes), bukan dari nama atau mimetype kiriman klien.
 * Mengembalikan ekstensi atau null bila bukan PNG/JPEG/WebP.
 */
export function sniffImage(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  return null
}

/** Tulis berkas dengan nama acak; mengembalikan nama berkas. `wx` menolak menimpa berkas yang ada. */
export async function saveImage(dir, buf, allowed) {
  const ext = sniffImage(buf)
  if (!ext || !allowed.includes(ext)) return null
  const name = `${crypto.randomBytes(16).toString('hex')}.${ext}`
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, name), buf, { flag: 'wx', mode: 0o640 })
  return name
}

/** Hapus berkas bila namanya sah; diam bila tidak ada. */
export async function removeFile(dir, name) {
  if (typeof name !== 'string' || !FILE_NAME_RE.test(name)) return
  await fs.rm(path.join(dir, name), { force: true })
}
