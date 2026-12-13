import { useDesignStore } from '../store/designStore'
import { dataUrlToFile, useViewerStore } from '../lib/viewerStore'
import type { ProductType } from '../types'

export interface MockupImages {
  front: string
  back: string
}

export interface OrderContext {
  productName: string
  productId: number | undefined
  color: string
  colorName: string
  sizeLabel: string
  quantity: number
  unitName?: string
  notes?: string
  totalPrice?: number | null
  text: string
  hasLogo: boolean
  estimate: string | null
}

export interface SavedOrder {
  orderId: number | null
  designId: number
  mockupFront: string | null
  mockupBack: string | null
}

/** Ambil gambar mockup tampak depan dan belakang dari viewer 3D. */
export async function captureMockup(): Promise<MockupImages> {
  const { capture } = useViewerStore.getState()
  if (!capture) throw new Error('Viewer 3D belum siap. Muat ulang halaman lalu coba lagi.')
  return capture()
}

function buildForm(images: MockupImages): FormData {
  const state = useDesignStore.getState()
  const form = new FormData()
  form.append('product_id', String(state.productIds[state.productType] ?? ''))
  form.append('warna', state.color)

  const elements: Record<string, unknown>[] = [
    ...state.logos.map((l, i) => ({
      type: 'logo',
      fileIndex: i,
      side: l.side,
      pos_x: l.transform.x,
      pos_y: l.transform.y,
      skala: l.transform.scale,
      rotation: l.transform.rotation,
    })),
    ...state.texts
      .filter((t) => t.content.trim())
      .map((t) => ({
        type: 'text',
        content: t.content,
        color: t.color,
        side: t.side,
        pos_x: t.transform.x,
        pos_y: t.transform.y,
        skala: t.transform.scale,
        rotation: t.transform.rotation,
      })),
  ]
  form.append('elements', JSON.stringify(elements))

  state.logos.forEach((l) => {
    if (l.file) form.append('logo', l.file, l.file.name)
  })
  form.append('mockup_front', dataUrlToFile(images.front, 'mockup-depan.png'))
  form.append('mockup_back', dataUrlToFile(images.back, 'mockup-belakang.png'))
  return form
}

/**
 * Simpan desain dan pesanan ke server.
 * Melempar error bila backend tidak tersedia; pemanggil memutuskan apakah tetap lanjut ke WhatsApp.
 */
export async function saveOrder(
  images: MockupImages,
  order: Pick<OrderContext, 'quantity' | 'sizeLabel' | 'colorName' | 'notes' | 'totalPrice'>,
  api: {
    createDesign: (form: FormData) => Promise<{ id: number; mockup_front?: string | null; mockup_back?: string | null }>
    createOrder: (body: Record<string, unknown>) => Promise<{ id: number }>
  },
): Promise<SavedOrder> {
  const state = useDesignStore.getState()
  const productId = state.productIds[state.productType]
  if (!productId) throw new Error('Katalog produk belum termuat dari server.')

  const design = await api.createDesign(buildForm(images))
  const saved = await api.createOrder({
    design_id: design.id,
    quantity: order.quantity,
    ukuran_label: order.sizeLabel,
    warna_label: order.colorName,
    catatan: order.notes?.trim() ? order.notes.trim() : null,
    total_price: order.totalPrice ?? null,
  })
  return {
    orderId: saved.id ?? null,
    designId: design.id,
    mockupFront: design.mockup_front ?? null,
    mockupBack: design.mockup_back ?? null,
  }
}

/** Nama berkas unduhan mockup. */
export function mockupFileName(side: 'front' | 'back', productType: ProductType): string {
  const stamp = new Date().toISOString().slice(0, 10)
  return `mockup-${productType}-${side === 'front' ? 'depan' : 'belakang'}-${stamp}.png`
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}
