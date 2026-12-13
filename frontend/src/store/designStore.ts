import { create } from 'zustand'
import { isValidHexColor } from '../lib/colors'
import { getSizeList } from '../lib/price'
import { PRODUCTS } from '../lib/products'
import type {
  LogoElement,
  OrderUnitMode,
  Product,
  ProductType,
  TextElement,
  ElementSide,
  ElementTransform,
} from '../types'

const DEFAULT_LOGO_TRANSFORM: ElementTransform = { x: 0, y: 0.15, scale: 0.4, rotation: 0 }
const DEFAULT_TEXT_TRANSFORM: ElementTransform = { x: 0, y: -0.35, scale: 0.6, rotation: 0 }

export const MAX_LOGO_BYTES = 2 * 1024 * 1024
export const ACCEPTED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_LOGOS = 5
export const MAX_TEXTS = 5

interface DesignState {
  /** Katalog produk aktif (dari API atau data statis). */
  products: Record<ProductType, Product>
  /** id database per type, diisi saat katalog API berhasil dimuat */
  productIds: Partial<Record<ProductType, number>>
  /** Pesan bila katalog dari server gagal dimuat dan data statis dipakai. */
  catalogError: string | null
  productType: ProductType
  color: string
  unitMode: OrderUnitMode
  sizeId: string
  quantity: number
  notes: string

  logos: LogoElement[]
  texts: TextElement[]
  selectedId: string | null
  /** Sisi yang sedang diedit; elemen baru ditempatkan di sisi ini. */
  activeSide: ElementSide
  wireframe: boolean
  /** true setelah desain dipulihkan dari draf (banner ditampilkan sampai ditutup). */
  draftRestored: boolean

  setProduct: (type: ProductType) => void
  setProducts: (products: Record<ProductType, Product>) => void
  setProductIds: (ids: Partial<Record<ProductType, number>>) => void
  setCatalogError: (message: string | null) => void
  setColor: (hex: string) => void
  setUnitMode: (mode: OrderUnitMode) => void
  setSize: (id: string) => void
  setQuantity: (qty: number) => void
  setNotes: (notes: string) => void

  addLogo: (url: string, name: string, aspect: number, file: File | null) => boolean
  addText: () => string | null
  removeElement: (id: string) => void
  selectElement: (id: string | null) => void
  updateElementTransform: (id: string, patch: Partial<ElementTransform>) => void
  resetElementTransform: (id: string) => void
  setElementSide: (id: string, side: ElementSide) => void
  setActiveSide: (side: ElementSide) => void
  setTextContent: (id: string, content: string) => void
  setTextColor: (id: string, color: string) => void
  setWireframe: (value: boolean) => void
  /** Kosongkan kanvas desain (bukan katalog produknya). */
  resetDesign: () => void
  /** Pulihkan desain dari draf tersimpan. */
  restoreDesign: (draft: DesignDraft) => void
  /** Sembunyikan banner "draf dipulihkan". */
  dismissDraftRestored: () => void
}

/** Bentuk desain yang disimpan di sessionStorage. */
export interface DesignDraft {
  productType: ProductType
  color: string
  unitMode?: OrderUnitMode
  sizeId: string
  quantity: number
  notes?: string
  logos: LogoElement[]
  texts: TextElement[]
  activeSide: ElementSide
}


function initialFor(type: ProductType, products: Record<ProductType, Product> = PRODUCTS) {
  const product = products[type]
  return {
    productType: type,
    color: product.colors[0].hex,
    unitMode: 'satuan' as OrderUnitMode,
    sizeId: product.sizes[0].id,
    quantity: 100,
    notes: '',
  }
}

let counter = 0
const nextId = () => `el-${Date.now()}-${counter++}`

export const useDesignStore = create<DesignState>((set, get) => ({
  products: PRODUCTS,
  productIds: {},
  catalogError: null,
  ...initialFor('hd'),

  logos: [],
  texts: [],
  selectedId: null,
  activeSide: 'front',
  wireframe: false,
  draftRestored: false,

  setProduct: (type) => {
    if (get().productType === type) return
    set(initialFor(type, get().products))
  },
  setProducts: (products) => {
    // Pertahankan warna/ukuran yang sedang dipilih bila masih valid untuk produk ini
    // (misalnya pilihan yang dipulihkan dari draf sebelum katalog API selesai dimuat).
    const current = get()
    const product = products[current.productType]
    const fallback = initialFor(current.productType, products)
    const colorValid =
      current.productType === 'hd'
        ? product.colors.some((c) => c.hex.toLowerCase() === current.color.toLowerCase())
        : isValidHexColor(current.color)
    const activeSizes = getSizeList(product, current.unitMode)
    set({
      products,
      color: colorValid ? current.color : fallback.color,
      sizeId: activeSizes.some((s) => s.id === current.sizeId) ? current.sizeId : activeSizes[0].id,
    })
  },
  setProductIds: (ids) => set({ productIds: ids }),
  setCatalogError: (message) => set({ catalogError: message }),
  setColor: (hex) => set({ color: hex }),
  setUnitMode: (mode) => {
    const s = get()
    if (s.unitMode === mode) return
    const product = s.products[s.productType]
    const list = getSizeList(product, mode)
    set({
      unitMode: mode,
      sizeId: list[0]?.id ?? product.sizes[0].id,
      quantity: mode === 'paket' ? 1 : 100,
    })
  },
  setSize: (id) => set({ sizeId: id }),
  setQuantity: (qty) => set({ quantity: Math.max(1, Math.floor(qty) || 1) }),
  setNotes: (notes) => set({ notes }),

  addLogo: (url, name, aspect, file) => {
    if (get().logos.length >= MAX_LOGOS) return false
    const logo: LogoElement = {
      id: nextId(),
      type: 'logo',
      side: get().activeSide,
      transform: { ...DEFAULT_LOGO_TRANSFORM },
      url,
      name,
      file,
      aspect,
    }
    set((s) => ({ logos: [...s.logos, logo], selectedId: logo.id }))
    return true
  },
  addText: () => {
    if (get().texts.length >= MAX_TEXTS) return null
    const existing = new Set(get().texts.map((t) => t.content.trim().toLowerCase()))
    let content = 'Teks baru'
    let n = 2
    while (existing.has(content.toLowerCase())) content = `Teks baru ${n++}`
    const text: TextElement = {
      id: nextId(),
      type: 'text',
      side: get().activeSide,
      transform: { ...DEFAULT_TEXT_TRANSFORM },
      content,
      color: '#000000',
    }
    set((s) => ({ texts: [...s.texts, text], selectedId: text.id }))
    return text.id
  },
  removeElement: (id) =>
    set((s) => {
      const logo = s.logos.find((l) => l.id === id)
      if (logo) URL.revokeObjectURL(logo.url)
      return {
        logos: s.logos.filter((l) => l.id !== id),
        texts: s.texts.filter((t) => t.id !== id),
        selectedId: s.selectedId === id ? null : s.selectedId,
      }
    }),
  selectElement: (id) => set({ selectedId: id }),
  updateElementTransform: (id, patch) =>
    set((s) => ({
      logos: s.logos.map((l) => (l.id === id ? { ...l, transform: { ...l.transform, ...patch } } : l)),
      texts: s.texts.map((t) => (t.id === id ? { ...t, transform: { ...t.transform, ...patch } } : t)),
    })),
  resetElementTransform: (id) => {
    const defaults = get().logos.some((l) => l.id === id) ? DEFAULT_LOGO_TRANSFORM : DEFAULT_TEXT_TRANSFORM
    get().updateElementTransform(id, { ...defaults })
  },
  setElementSide: (id, side) =>
    set((s) => ({
      logos: s.logos.map((l) => (l.id === id ? { ...l, side } : l)),
      texts: s.texts.map((t) => (t.id === id ? { ...t, side } : t)),
      activeSide: side,
    })),
  setActiveSide: (side) => set({ activeSide: side, selectedId: null }),
  setTextContent: (id, content) =>
    set((s) => ({ texts: s.texts.map((t) => (t.id === id ? { ...t, content } : t)) })),
  setTextColor: (id, color) =>
    set((s) => ({ texts: s.texts.map((t) => (t.id === id ? { ...t, color } : t)) })),
  setWireframe: (value) => set({ wireframe: value }),
  resetDesign: () =>
    set({
      logos: [],
      texts: [],
      notes: '',
      selectedId: null,
      activeSide: 'front',
      wireframe: false,
      draftRestored: false,
    }),
  restoreDesign: (draft) => {
    const { products } = get()
    const product = products[draft.productType] ?? products[get().productType]
    const unitMode: OrderUnitMode = draft.unitMode === 'paket' ? 'paket' : 'satuan'
    const activeSizes = getSizeList(product, unitMode)
    const colorOk =
      draft.productType === 'hd'
        ? product.colors.some((c) => c.hex.toLowerCase() === draft.color.toLowerCase())
        : isValidHexColor(draft.color)
    const sizeOk = activeSizes.some((s) => s.id === draft.sizeId)
    set({
      productType: draft.productType,
      color: colorOk ? draft.color : product.colors[0].hex,
      unitMode,
      sizeId: sizeOk ? draft.sizeId : activeSizes[0].id,
      quantity: Math.max(1, Math.floor(draft.quantity) || 1),
      notes: typeof draft.notes === 'string' ? draft.notes : '',
      logos: draft.logos.map((l) => ({ ...l, side: l.side === 'back' ? 'back' : 'front' })),
      texts: draft.texts.map((t) => ({ ...t, side: t.side === 'back' ? 'back' : 'front' })),
      activeSide: draft.activeSide === 'back' ? 'back' : 'front',
      selectedId: null,
      draftRestored: draft.logos.length > 0 || draft.texts.length > 0,
    })
  },
  dismissDraftRestored: () => set({ draftRestored: false }),
}))
