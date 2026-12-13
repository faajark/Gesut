import type { ColorOption } from '../types'

export interface SearchableColor extends ColorOption {
  keywords: string[]
}

/**
 * Katalog warna lengkap yang dapat dicari pelanggan berdasarkan nama (Indonesia / umum)
 * maupun kode Hex.
 */
export const COLOR_CATALOG: SearchableColor[] = [
  // Netral & Dasar
  { name: 'Putih Susu', hex: '#f5f5f5', keywords: ['putih', 'white', 'susu', 'netral', 'terang'] },
  { name: 'Putih Bersih', hex: '#ffffff', keywords: ['putih', 'white', 'polos'] },
  { name: 'Bening / Transparan', hex: '#e6f1f7', keywords: ['bening', 'transparan', 'clear', 'tembus'] },
  { name: 'Abu-abu Muda', hex: '#d1d5db', keywords: ['abu', 'grey', 'gray', 'silver', 'perak', 'muda'] },
  { name: 'Abu-abu Tua', hex: '#4b5563', keywords: ['abu', 'grey', 'gray', 'charcoal', 'tua', 'gelap'] },
  { name: 'Hitam Pekat', hex: '#1f1f1f', keywords: ['hitam', 'black', 'gelap', 'pekat'] },

  // Merah & Pink
  { name: 'Merah Cabai', hex: '#d62828', keywords: ['merah', 'red', 'cabai', 'terang'] },
  { name: 'Merah Maroon', hex: '#800020', keywords: ['merah', 'maroon', 'marun', 'burgundy', 'tua', 'gelap'] },
  { name: 'Merah Bata / Terracotta', hex: '#c85a32', keywords: ['merah', 'bata', 'terracotta', 'cokelat'] },
  { name: 'Pink Pastel / Baby Pink', hex: '#f4a2b8', keywords: ['pink', 'merah muda', 'pastel', 'baby', 'soft'] },
  { name: 'Pink Fanta / Magenta', hex: '#e11d74', keywords: ['pink', 'fanta', 'magenta', 'hot pink', 'cerah'] },
  { name: 'Peach / Coral', hex: '#fb8569', keywords: ['peach', 'coral', 'salmon', 'persik', 'pink', 'oranye'] },

  // Oranye & Kuning
  { name: 'Oranye Cerah', hex: '#f97316', keywords: ['oranye', 'orange', 'jingga', 'cerah'] },
  { name: 'Oranye Pastel', hex: '#fdba74', keywords: ['oranye', 'orange', 'jingga', 'pastel', 'muda'] },
  { name: 'Kuning Cerah', hex: '#facc15', keywords: ['kuning', 'yellow', 'cerah', 'lemon'] },
  { name: 'Kuning Mustard', hex: '#ca8a04', keywords: ['kuning', 'mustard', 'emas', 'gold', 'tua'] },
  { name: 'Kuning Pastel', hex: '#fef08a', keywords: ['kuning', 'yellow', 'pastel', 'muda', 'lembut'] },
  { name: 'Emas / Gold', hex: '#d4af37', keywords: ['emas', 'gold', 'mewah', 'kuning'] },

  // Hijau & Tosca
  { name: 'Hijau Daun', hex: '#15803d', keywords: ['hijau', 'green', 'daun'] },
  { name: 'Hijau Muda / Lime', hex: '#84cc16', keywords: ['hijau', 'green', 'lime', 'stabilo', 'muda', 'cerah'] },
  { name: 'Hijau Sage / Pastel', hex: '#9caf88', keywords: ['hijau', 'green', 'sage', 'pastel', 'soft'] },
  { name: 'Hijau Mint', hex: '#6ee7b7', keywords: ['hijau', 'green', 'mint', 'pastel', 'segar'] },
  { name: 'Hijau Botol / Emerald', hex: '#065f46', keywords: ['hijau', 'green', 'botol', 'emerald', 'tua', 'gelap'] },
  { name: 'Hijau Olive / Army', hex: '#556b2f', keywords: ['hijau', 'green', 'olive', 'army', 'lumut'] },
  { name: 'Tosca / Teal', hex: '#0d9488', keywords: ['tosca', 'toska', 'teal', 'turquoise', 'biru', 'hijau'] },

  // Biru
  { name: 'Biru Elektrik', hex: '#1d4ed8', keywords: ['biru', 'blue', 'elektrik', 'bca', 'tua'] },
  { name: 'Biru Navy / Dongker', hex: '#1e3a5f', keywords: ['biru', 'blue', 'navy', 'dongker', 'gelap', 'tua'] },
  { name: 'Biru Muda / Sky Blue', hex: '#38bdf8', keywords: ['biru', 'blue', 'muda', 'langit', 'sky', 'cerah'] },
  { name: 'Biru Pastel / Baby Blue', hex: '#93c5fd', keywords: ['biru', 'blue', 'pastel', 'baby', 'soft', 'muda'] },
  { name: 'Cyan / Aqua', hex: '#06b6d4', keywords: ['cyan', 'aqua', 'biru', 'tosca', 'cerah'] },

  // Ungu
  { name: 'Ungu Royal', hex: '#7e22ce', keywords: ['ungu', 'purple', 'violet', 'royal', 'tua'] },
  { name: 'Ungu Lavender / Lilac', hex: '#c084fc', keywords: ['ungu', 'purple', 'lavender', 'lilac', 'pastel', 'muda'] },
  { name: 'Ungu Taro', hex: '#9d7bb0', keywords: ['ungu', 'purple', 'taro', 'pastel', 'soft'] },
  { name: 'Ungu Plum', hex: '#581c87', keywords: ['ungu', 'purple', 'plum', 'gelap', 'tua'] },

  // Cokelat & Krem
  { name: 'Cokelat Kopi', hex: '#7c4a21', keywords: ['cokelat', 'coklat', 'brown', 'kopi', 'coffee', 'kraft'] },
  { name: 'Cokelat Muda / Caramel', hex: '#b47b44', keywords: ['cokelat', 'coklat', 'brown', 'caramel', 'muda', 'mocca'] },
  { name: 'Krem / Beige', hex: '#f5e6d3', keywords: ['krem', 'cream', 'beige', 'ivory', 'gading', 'khaki'] },
]

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value)
}

/**
 * Mengubah input teks hex (#rgb, rgb, #rrggbb, rrggbb) menjadi #rrggbb huruf kecil,
 * atau null bila belum valid.
 */
export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const [r, g, b] = clean.toLowerCase().split('')
    return `#${r}${r}${g}${g}${b}${b}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toLowerCase()}`
  }
  return null
}

/**
 * Cari warna dari katalog berdasarkan kata kunci nama atau kode hex.
 */
export function searchColors(query: string): SearchableColor[] {
  const q = query.trim().toLowerCase()
  if (!q) return COLOR_CATALOG
  const qNoHash = q.replace(/^#/, '')
  return COLOR_CATALOG.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.hex.toLowerCase().includes(qNoHash) ||
      c.keywords.some((k) => k.includes(q)),
  )
}

/**
 * Mengembalikan nama tampilan warna yang ramah pengguna untuk ringkasan pesanan & WhatsApp.
 */
export function getColorDisplayName(hex: string, productColors: ColorOption[] = []): string {
  const lower = hex.toLowerCase()
  const preset = productColors.find((c) => c.hex.toLowerCase() === lower)
  if (preset) return preset.name
  const catalog = COLOR_CATALOG.find((c) => c.hex.toLowerCase() === lower)
  if (catalog) return `${catalog.name} (${lower})`
  return `Kustom (${lower})`
}
