import type { Product, ProductType } from '../types'

const baseColors = [
  { name: 'Putih', hex: '#f5f5f5' },
  { name: 'Hitam', hex: '#1f1f1f' },
  { name: 'Merah', hex: '#d62828' },
  { name: 'Biru', hex: '#1d4ed8' },
  { name: 'Hijau', hex: '#15803d' },
  { name: 'Kuning', hex: '#facc15' },
]

const hdColors = [
  { name: 'Bening', hex: '#e6f1f7' },
  { name: 'Putih', hex: '#f5f5f5' },
  { name: 'Hitam', hex: '#1f1f1f' },
  { name: 'Merah', hex: '#d62828' },
  { name: 'Kuning', hex: '#facc15' },
  { name: 'Hijau', hex: '#15803d' },
  { name: 'Biru', hex: '#1d4ed8' },
  { name: 'Ungu', hex: '#7e22ce' },
  { name: 'Pink', hex: '#f472b6' },
  { name: 'Orange', hex: '#f97316' },
]

export const PRODUCTS: Record<ProductType, Product> = {
  hd: {
    type: 'hd',
    name: 'Plastik HD',
    description: 'Kantong High Density, tipis tapi kuat. Cocok untuk kantong belanja dan toko.',
    modelFile: '/models/hd.glb',
    colors: hdColors,
    bundleUnitLabel: 'bal',
    requireSizeNoteOnSatuan: true,
    sizes: [
      { id: '17-24', label: 'Uk. 17 / 24', w: 20, h: 30, price: 135, detail: 'Pilih Uk. 17 atau 24 di catatan' },
      { id: '28-35', label: 'Uk. 28 / 35', w: 28, h: 38, price: 165, detail: 'Pilih Uk. 28 atau 35 di catatan' },
      { id: '40-50', label: 'Uk. 40 / 50', w: 40, h: 52, price: 195, detail: 'Pilih Uk. 40 atau 50 di catatan' },
    ],
    bundleSizes: [
      { id: 'bal-17', label: 'Uk. 17', w: 17, h: 26, price: 405000, detail: 'Isi 3.000 pcs / bal' },
      { id: 'bal-24', label: 'Uk. 24', w: 24, h: 34, price: 337500, detail: 'Isi 2.500 pcs / bal' },
      { id: 'bal-28', label: 'Uk. 28', w: 28, h: 38, price: 330000, detail: 'Isi 2.000 pcs / bal' },
      { id: 'bal-35', label: 'Uk. 35', w: 35, h: 46, price: 206250, detail: 'Isi 1.250 pcs / bal' },
    ],
    shape: { depthRatio: 0.3, bulge: 0.7, topPinch: 0.5, roughness: 0.6, clearcoat: 0.1 },
  },
  pp: {
    type: 'pp',
    name: 'Plastik PP',
    description: 'Polypropylene mengkilap dan kaku. Cocok untuk kemasan yang ingin terlihat rapi.',
    modelFile: '/models/pp.glb',
    colors: [{ name: 'Bening', hex: '#eaf6fb' }, ...baseColors.slice(0, 5)],
    bundleUnitLabel: 'pack',
    sizes: [
      { id: '15x30', label: '15 x 30 cm', w: 15, h: 30, price: 400 },
      { id: '20x35', label: '20 x 35 cm', w: 20, h: 35, price: 500 },
      { id: '23x35', label: '23 x 35 cm', w: 23, h: 35, price: 530 },
    ],
    bundleSizes: [
      { id: 'bal-15x30', label: '15 x 30 cm', w: 15, h: 30, price: 160000, detail: 'isi 450 pcs / pack' },
      { id: 'bal-20x35', label: '20 x 35 cm', w: 20, h: 35, price: 130000, detail: 'isi 300 pcs / pack' },
      { id: 'bal-23x35', label: '23 x 35 cm', w: 23, h: 35, price: 125000, detail: 'isi 250 pcs / pack' },
    ],
    shape: { depthRatio: 0.12, bulge: 0.55, topPinch: 0.2, roughness: 0.15, clearcoat: 0.8 },
  },
  kemasan: {
    type: 'kemasan',
    name: 'Kemasan',
    description: 'Kemasan berdiri (standing pouch) untuk produk UMKM seperti makanan dan kopi.',
    modelFile: '/models/kemasan.glb',
    colors: [...baseColors, { name: 'Cokelat', hex: '#7c4a21' }],
    bundleUnitLabel: 'pack',
    sizes: [
      { id: '15x30', label: '15 x 30 cm', w: 15, h: 30, price: 1100 },
      { id: '20x35', label: '20 x 35 cm', w: 20, h: 35, price: 1400 },
      { id: '23x35', label: '23 x 35 cm', w: 23, h: 35, price: 1800 },
    ],
    bundleSizes: [
      { id: 'pack-15x30', label: '15 x 30 cm', w: 15, h: 30, price: 55000, detail: '1 pack / 50 pcs' },
      { id: 'pack-20x35', label: '20 x 35 cm', w: 20, h: 35, price: 70000, detail: '1 pack / 50 pcs' },
      { id: 'pack-23x35', label: '23 x 35 cm', w: 23, h: 35, price: 90000, detail: '1 pack / 50 pcs' },
    ],
    shape: { depthRatio: 0.35, bulge: 0.35, topPinch: 0.1, roughness: 0.3, clearcoat: 0.5 },
  },
}

export const PRODUCT_LIST: Product[] = Object.values(PRODUCTS)

export function isProductType(value: string | undefined): value is ProductType {
  return value !== undefined && value in PRODUCTS
}
