export type ProductType = 'hd' | 'pp' | 'kemasan'

/** Mode satuan pemesanan: per satuan (pcs) atau per paket (bal / pack). */
export type OrderUnitMode = 'satuan' | 'paket'

export interface ColorOption {
  name: string
  hex: string
}

export interface SizeOption {
  id: string
  label: string
  /** Lebar dalam cm (untuk rasio model 3D) */
  w: number
  /** Tinggi dalam cm (untuk rasio model 3D) */
  h: number
  /** Harga per unit (pcs / bal / pack) dalam Rupiah */
  price?: number
  /** Keterangan tambahan isi paket (mis. 'Isi 3.000 pcs', '1 kg/bal', '50 pcs/pack') */
  detail?: string
}

/** Parameter bentuk jaring poli (mesh) prosedural. */
export interface MeshShape {
  /** Tebal kantong relatif terhadap lebar (0-1) */
  depthRatio: number
  /** Seberapa menggembung bagian depan (0 = rata, 1 = sangat bulat) */
  bulge: number
  /** Seberapa menyempit bagian atas (0 = tidak, 1 = tertutup) */
  topPinch: number
  roughness: number
  clearcoat: number
}

export interface Product {
  type: ProductType
  name: string
  description: string
  colors: ColorOption[]
  /** Daftar ukuran untuk pembelian per satuan (pcs) */
  sizes: SizeOption[]
  /** Daftar ukuran untuk pembelian per bal / per pack */
  bundleSizes?: SizeOption[]
  /** Label satuan paket: 'bal' (HD & PP) atau 'pack' (Kemasan) */
  bundleUnitLabel?: 'bal' | 'pack'
  /** Menampilkan pengingat wajib catat ukuran spesifik saat memilih satuan */
  requireSizeNoteOnSatuan?: boolean
  shape: MeshShape
  /** Path atau nama file model 3D .glb (mis. '/models/hd.glb') */
  modelFile?: string | null
}

/** Transformasi elemen desain pada permukaan produk. */
export interface ElementTransform {
  /** Posisi horizontal, -1 (kiri) sampai 1 (kanan) */
  x: number
  /** Posisi vertikal, -1 (bawah) sampai 1 (atas) */
  y: number
  /** Lebar elemen relatif terhadap lebar produk (0.05 - 1) */
  scale: number
  /** Rotasi dalam derajat */
  rotation: number
}

export type EditTarget = 'logo' | 'text'

/** Sisi kantong tempat elemen desain ditampilkan. */
export type ElementSide = 'front' | 'back'

export interface DesignElement {
  id: string
  type: EditTarget
  /** sisi kantong tempat elemen ditampilkan */
  side: ElementSide
  transform: ElementTransform
}

export interface LogoElement extends DesignElement {
  type: 'logo'
  url: string
  name: string
  /** file asli untuk diunggah saat memesan */
  file: File | null
  /** lebar / tinggi gambar */
  aspect: number
}

export interface TextElement extends DesignElement {
  type: 'text'
  content: string
  color: string
}
