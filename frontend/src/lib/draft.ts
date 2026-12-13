import { dataUrlToFile } from './viewerStore'
import type { DesignDraft, useDesignStore } from '../store/designStore'
import type { LogoElement } from '../types'

const KEY = 'plasticlove:draft'
const VERSION = 1
/** Batas aman sebelum kuota sessionStorage (~5 MB) terlampaui. */
const MAX_BYTES = 3_500_000

interface StoredLogo extends Omit<LogoElement, 'file' | 'url'> {
  /** Isi berkas logo sebagai data URL agar bisa dipulihkan tanpa File asli. */
  dataUrl: string
}

interface StoredDraft {
  version: number
  productType: DesignDraft['productType']
  color: string
  unitMode?: DesignDraft['unitMode']
  sizeId: string
  quantity: number
  notes?: string
  activeSide: DesignDraft['activeSide']
  logos: StoredLogo[]
  texts: DesignDraft['texts']
}

export type SaveResult = 'saved' | 'saved-without-logos' | 'skipped'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Gagal membaca berkas logo'))
    reader.readAsDataURL(file)
  })
}

async function toStoredLogo(logo: LogoElement): Promise<StoredLogo | null> {
  const { file, url, ...rest } = logo
  if (!file) {
    // logo hasil pemulihan draf: `url` sudah berupa data URL
    return url.startsWith('data:') ? { ...rest, dataUrl: url } : null
  }
  return { ...rest, dataUrl: await readFileAsDataUrl(file) }
}

function fromStoredLogo(stored: StoredLogo): LogoElement {
  const { dataUrl, ...rest } = stored
  return {
    ...rest,
    url: dataUrl,
    file: dataUrlToFile(dataUrl, rest.name || 'logo.png'),
  }
}

function write(payload: StoredDraft): boolean {
  const json = JSON.stringify(payload)
  if (json.length > MAX_BYTES) return false
  window.sessionStorage.setItem(KEY, json)
  return true
}

/** Simpan desain aktif ke sessionStorage. Logo besar dilepas lebih dulu bila kuota tidak cukup. */
export async function saveDraft(state: ReturnType<typeof useDesignStore.getState>): Promise<SaveResult> {
  const logos: StoredLogo[] = []
  for (const logo of state.logos) {
    const stored = await toStoredLogo(logo)
    if (!stored) continue
    logos.push(stored)
  }

  const base: StoredDraft = {
    version: VERSION,
    productType: state.productType,
    color: state.color,
    unitMode: state.unitMode,
    sizeId: state.sizeId,
    quantity: state.quantity,
    notes: state.notes,
    activeSide: state.activeSide,
    logos,
    texts: state.texts,
  }

  try {
    if (write(base)) return 'saved'
    // Kuota tidak cukup untuk logo: simpan teks & pengaturan saja.
    if (write({ ...base, logos: [] })) return logos.length > 0 ? 'saved-without-logos' : 'saved'
  } catch {
    // sessionStorage penuh atau diblokir peramban
    try {
      if (write({ ...base, logos: [] })) return logos.length > 0 ? 'saved-without-logos' : 'saved'
    } catch {
      /* abaikan, draf tidak tersimpan */
    }
  }
  return 'skipped'
}

export function loadDraft(): DesignDraft | null {
  let raw: string | null = null
  try {
    raw = window.sessionStorage.getItem(KEY)
  } catch {
    return null
  }
  if (!raw) return null
  try {
    const stored = JSON.parse(raw) as StoredDraft
    if (stored.version !== VERSION) return null
    return {
      productType: stored.productType,
      color: stored.color,
      unitMode: stored.unitMode,
      sizeId: stored.sizeId,
      quantity: stored.quantity,
      notes: stored.notes,
      activeSide: stored.activeSide,
      logos: stored.logos.map(fromStoredLogo),
      texts: stored.texts,
    }
  } catch {
    return null
  }
}

export function clearDraft() {
  try {
    window.sessionStorage.removeItem(KEY)
  } catch {
    /* abaikan */
  }
}
