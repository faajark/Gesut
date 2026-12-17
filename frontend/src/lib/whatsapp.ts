import { isReachableUrl, PUBLIC_URL, WA_NUMBER } from './config'

export interface OrderMessage {
  productName: string
  colorName: string
  sizeLabel: string
  quantity: number
  unitName?: string
  notes?: string
  text: string
  hasLogo: boolean
  estimate: string | null
  /** id baris di tabel orders; kosong bila gagal menyimpan ke server */
  orderId?: number | null
  /** nama berkas gambar mockup di server (bukan URL) */
  mockupFront?: string | null
  mockupBack?: string | null
  /** false = desain belum tercatat di server, gambar dilampirkan manual */
  savedToServer: boolean
}

export interface WhatsAppMessage {
  url: string
  text: string
}

/** URL publik gambar mockup; null bila backend masih di alamat lokal. */
export function mockupUrl(filename: string | null | undefined): string | null {
  if (!filename || !isReachableUrl(PUBLIC_URL)) return null
  return `${PUBLIC_URL}/api/mockups/${encodeURIComponent(filename)}`
}

/**
 * Susun baris teks pesanan WhatsApp yang singkat.
 * Admin dapat melihat detail lengkap (mockup, elemen desain, dll.) langsung di halaman admin.
 */
export function buildOrderLines(o: OrderMessage): string[] {
  const unit = o.unitName ?? 'pcs'
  return [
    'Halo, saya ingin memesan plastik print.',
    ...(o.orderId ? [`- No. pesanan: #${o.orderId}`] : []),
    `- Produk: ${o.productName}`,
    `- Ukuran: ${o.sizeLabel}`,
    `- Jumlah: ${o.quantity} ${unit}`,
    `- Estimasi harga: ${o.estimate ?? 'mohon info harga'}`,
  ]
}

/** Susun teks pesanan dan tautan wa.me ke admin. */
export function buildWhatsAppMessage(o: OrderMessage): WhatsAppMessage {
  const text = buildOrderLines(o).join('\n')
  const encoded = encodeURIComponent(text)
  return {
    url: WA_NUMBER ? `https://wa.me/${WA_NUMBER}?text=${encoded}` : `https://wa.me/?text=${encoded}`,
    text,
  }
}

/** Halaman awal WhatsApp; dipakai untuk membuka jendela lebih dulu agar tidak diblokir. */
export const WHATSAPP_START_URL = WA_NUMBER ? `https://wa.me/${WA_NUMBER}` : 'https://wa.me/'
