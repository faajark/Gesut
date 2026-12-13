import type { OrderUnitMode, Product, SizeOption } from '../types'

/**
 * Mengembalikan daftar ukuran sesuai mode pembelian (satuan vs per bal/pack).
 */
export function getSizeList(product: Product, unitMode: OrderUnitMode): SizeOption[] {
  if (unitMode === 'paket' && product.bundleSizes && product.bundleSizes.length > 0) {
    return product.bundleSizes
  }
  return product.sizes
}

/**
 * Mengembalikan opsi ukuran aktif untuk produk & mode saat ini.
 */
export function getActiveSize(product: Product, unitMode: OrderUnitMode, sizeId: string): SizeOption {
  const list = getSizeList(product, unitMode)
  return list.find((s) => s.id === sizeId) ?? list[0]
}

/**
 * Mengembalikan nama satuan: 'pcs' (mode satuan), atau 'bal' / 'pack' (mode paket).
 */
export function getUnitName(product: Product, unitMode: OrderUnitMode): string {
  if (unitMode === 'paket') return product.bundleUnitLabel ?? 'bal'
  return 'pcs'
}

/**
 * Menghitung estimasi total harga berdasarkan opsi ukuran aktif dan jumlah.
 */
export function estimatePrice(
  product: Product,
  unitMode: OrderUnitMode,
  sizeId: string,
  quantity: number,
): number | null {
  const size = getActiveSize(product, unitMode, sizeId)
  if (!size || size.price === undefined) return null
  return size.price * Math.max(1, quantity)
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}
