import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { v2 as cloudinary } from 'cloudinary'
import { CloudinaryStorage } from 'multer-storage-cloudinary'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const uploadsRoot = path.join(__dirname, '..', '..', 'uploads')
export const mockupsDir = path.join(uploadsRoot, 'mockups')
export const logosDir = path.join(uploadsRoot, 'logos')
export const modelsDir = path.join(uploadsRoot, 'models')

/** Nama berkas sah: 32 heksa (128 bit) + ekstensi dari daftar putih. Mencegah path traversal. */
export const FILE_NAME_RE = /^[a-f0-9]{32}\.(png|jpg|webp)$/

/** Nama berkas model 3D (Blender GLB/GLTF). Aman dari path traversal. */
export const MODEL_NAME_RE = /^[a-zA-Z0-9_.-]+\.(glb|gltf|bin)$/i

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'plasticlove',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  },
})

/** Tentukan tipe gambar dari isi berkas (magic bytes), bukan dari nama atau mimetype kiriman klien. */
export function sniffImage(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  return null
}

/** Unggah buffer ke Cloudinary, kembalikan secure_url dan public_id. */
export async function uploadBufferToCloudinary(buffer, folder = 'plasticlove') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      },
    )
    uploadStream.end(buffer)
  })
}

/** Hapus berkas dari Cloudinary berdasarkan public_id. */
export async function deleteFromCloudinary(publicId) {
  try {
    return await cloudinary.uploader.destroy(publicId)
  } catch {
    return null
  }
}
