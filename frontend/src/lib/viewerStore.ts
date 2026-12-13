import { create } from 'zustand'
import type { Camera, WebGLRenderer } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

/** Lebar maksimum gambar mockup yang dikirim/disimpan. */
export const MOCKUP_MAX_WIDTH = 1024

/** Snapshot tampilan mockup tampak depan dan belakang, sudah diperkecil ke MOCKUP_MAX_WIDTH. */
export type CaptureFn = () => Promise<{ front: string; back: string }>

interface ViewerState {
  gl: WebGLRenderer | null
  camera: Camera | null
  controls: OrbitControlsImpl | null
  /** Mengambil gambar mockup tampak depan atau belakang (tanpa kotak seleksi). */
  capture: CaptureFn | null
  setViewer: (v: Partial<Pick<ViewerState, 'gl' | 'camera' | 'controls' | 'capture'>>) => void
}

export const useViewerStore = create<ViewerState>((set) => ({
  gl: null,
  camera: null,
  controls: null,
  capture: null,
  setViewer: (v) => set(v),
}))

/** Menkecilkan dataURL PNG ke lebar maksimum; mengembalikan dataURL baru. */
export function downscalePng(dataUrl: string, maxWidth = MOCKUP_MAX_WIDTH): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.naturalWidth * scale)
      canvas.height = Math.round(img.naturalHeight * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas tidak tersedia'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => reject(new Error('Gagal membaca gambar mockup'))
    img.src = dataUrl
  })
}

export function dataUrlToFile(dataUrl: string, filename: string): File {
  const [meta, b64] = dataUrl.split(',')
  const mime = meta.match(/:(.*?);/)?.[1] ?? 'image/png'
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new File([bytes], filename, { type: mime })
}
