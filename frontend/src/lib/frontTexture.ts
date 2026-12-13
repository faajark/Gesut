import type { ElementTransform, LogoElement, TextElement } from '../types'

export interface SideTextureOptions {
  background: string
  logos: LogoElement[]
  texts: TextElement[]
  /** Elemen yang sedang dipilih; kotak dan handle digambar di atasnya. */
  selectedId: string | null
}

export interface DrawSideOptions extends SideTextureOptions {
  /** sisi ini dilihat dari belakang (kamera memandang -z) */
  mirrored?: boolean
}

/** Isi desain yang dibutuhkan untuk menghitung kotak elemen (tanpa menggambar). */
export interface ElementContent {
  logos: LogoElement[]
  texts: TextElement[]
}

/** Kotak elemen dalam piksel tekstur. (cx, cy) = pusat, rotation dalam derajat (searah jarum jam). */
export interface ElementBounds {
  cx: number
  cy: number
  w: number
  h: number
  rotation: number
}

export type HitZone = 'rotate' | 'corner' | 'body'

export interface Point {
  x: number
  y: number
}

const TEXT_FONT = '700 100px "Segoe UI", Arial, sans-serif'

const HANDLE_HALF = 14
const HANDLE_HIT = 34
const ROTATE_OFFSET = 60
const BODY_PAD = 8
const GUIDE_COLOR = '#0066cc'

let measureCtx: CanvasRenderingContext2D | null = null
function getMeasureCtx() {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  return measureCtx
}

function layoutText(ctx: CanvasRenderingContext2D, text: string, scale: number, W: number) {
  const lines = text.split('\n')
  ctx.font = TEXT_FONT
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 1)
  const fontPx = (100 * scale * W) / widest
  return { lines, fontPx, lineHeight: fontPx * 1.15 }
}

function centerOf(t: ElementTransform, W: number, H: number): Point {
  return { x: ((t.x + 1) / 2) * W, y: ((1 - t.y) / 2) * H }
}

/** Mengubah piksel tekstur menjadi koordinat elemen (-1..1, y positif ke atas). */
export function pxToElementPos(p: Point, W: number, H: number) {
  return { x: (p.x / W) * 2 - 1, y: 1 - (p.y / H) * 2 }
}

export function getBounds(el: LogoElement | TextElement, W: number, H: number): ElementBounds | null {
  if (el.type === 'logo') {
    const logo = el as LogoElement
    if (!logo.url || !logo.aspect) return null
    const w = logo.transform.scale * W
    const { x, y } = centerOf(logo.transform, W, H)
    return { cx: x, cy: y, w, h: w / Math.max(logo.aspect, 0.01), rotation: logo.transform.rotation }
  }
  const text = el as TextElement
  const value = text.content.trim()
  if (!value) return null
  const ctx = getMeasureCtx()
  if (!ctx) return null
  const layout = layoutText(ctx, value, text.transform.scale, W)
  const { x, y } = centerOf(text.transform, W, H)
  return {
    cx: x,
    cy: y,
    w: text.transform.scale * W,
    h: layout.lines.length * layout.lineHeight,
    rotation: text.transform.rotation,
  }
}

/** Titik dunia (piksel tekstur) -> bingkai lokal elemen (pusat di 0,0, sumbu ikut rotasi). */
function toLocal(p: Point, b: ElementBounds): Point {
  const rad = (b.rotation * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const dx = p.x - b.cx
  const dy = p.y - b.cy
  return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos }
}

/**
 * Menentukan bagian elemen yang terkena titik p.
 * Handle rotasi dan sudut hanya dicek bila `withHandles` (elemen sedang dipilih).
 */
export function hitTest(p: Point, b: ElementBounds, withHandles: boolean): HitZone | null {
  const l = toLocal(p, b)
  if (withHandles) {
    if (Math.hypot(l.x, l.y - (-b.h / 2 - ROTATE_OFFSET)) <= HANDLE_HIT) return 'rotate'
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        if (Math.hypot(l.x - (sx * b.w) / 2, l.y - (sy * b.h) / 2) <= HANDLE_HIT) return 'corner'
      }
    }
  }
  if (Math.abs(l.x) <= b.w / 2 + BODY_PAD && Math.abs(l.y) <= b.h / 2 + BODY_PAD) return 'body'
  return null
}

/** Memilih elemen di titik p. Elemen terpilih diprioritaskan (untuk handle), lalu urutan gambar (teks di atas logo). */
export function pickElement(
  p: Point,
  c: ElementContent,
  selectedId: string | null,
  W: number,
  H: number,
): { element: LogoElement | TextElement; zone: HitZone } | null {
  if (selectedId) {
    const el = [...c.logos, ...c.texts].find((e) => e.id === selectedId)
    if (el) {
      const b = getBounds(el, W, H)
      if (b) {
        const zone = hitTest(p, b, true)
        if (zone) return { element: el, zone }
      }
    }
  }
  // urutan gambar: teks digambar setelah logo, jadi teks lebih dulu dicek
  const ordered: (LogoElement | TextElement)[] = [...c.texts].reverse()
  ordered.push(...[...c.logos].reverse())
  for (const el of ordered) {
    const b = getBounds(el, W, H)
    if (!b) continue
    const zone = hitTest(p, b, false)
    if (zone) return { element: el, zone }
  }
  return null
}

function drawGuides(ctx: CanvasRenderingContext2D, b: ElementBounds) {
  ctx.save()
  ctx.translate(b.cx, b.cy)
  ctx.rotate((b.rotation * Math.PI) / 180)

  ctx.lineWidth = 3
  ctx.strokeStyle = GUIDE_COLOR
  ctx.setLineDash([12, 8])
  ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h)
  ctx.setLineDash([])

  const rotY = -b.h / 2 - ROTATE_OFFSET
  ctx.beginPath()
  ctx.moveTo(0, -b.h / 2)
  ctx.lineTo(0, rotY)
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const x = (sx * b.w) / 2
      const y = (sy * b.h) / 2
      ctx.fillRect(x - HANDLE_HALF, y - HANDLE_HALF, HANDLE_HALF * 2, HANDLE_HALF * 2)
      ctx.strokeRect(x - HANDLE_HALF, y - HANDLE_HALF, HANDLE_HALF * 2, HANDLE_HALF * 2)
    }
  }

  ctx.beginPath()
  ctx.arc(0, rotY, HANDLE_HALF, 0, Math.PI * 2)
  ctx.fillStyle = GUIDE_COLOR
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

/**
 * Menggambar satu sisi produk (warna dasar + elemen + kotak seleksi) ke canvas.
 * Koordinat elemen: x,y dalam -1..1 (y positif ke atas), scale = lebar relatif.
 * Saat mirrored (sisi belakang dilihat dari luar), gambar elemen terbalik secara horizontal
 * agar terbaca normal dari belakang.
 */
export function drawSide(canvas: HTMLCanvasElement, opts: DrawSideOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width
  const H = canvas.height

  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = opts.background
  ctx.fillRect(0, 0, W, H)

  const place = (t: ElementTransform) => {
    const c = centerOf(t, W, H)
    ctx.translate(c.x, c.y)
    ctx.rotate((t.rotation * Math.PI) / 180)
    if (opts.mirrored) ctx.scale(-1, 1)
  }

  const candidates: (LogoElement | TextElement)[] = [...opts.logos, ...opts.texts]
  const selected = candidates.find((e) => e.id === opts.selectedId) ?? null

  for (const logo of opts.logos) {
    if (!logo.url) continue
    const img = imageCache.get(logo.id)
    if (!img) continue
    const lw = logo.transform.scale * W
    const lh = lw * (img.naturalHeight / img.naturalWidth)
    ctx.save()
    place(logo.transform)
    ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh)
    ctx.restore()
  }

  for (const text of opts.texts) {
    const value = text.content.trim()
    if (!value) continue
    const { lines, fontPx, lineHeight } = layoutText(ctx, value, text.transform.scale, W)
    ctx.save()
    place(text.transform)
    ctx.font = TEXT_FONT.replace('100px', `${fontPx}px`)
    ctx.fillStyle = text.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const top = (-(lines.length - 1) * lineHeight) / 2
    lines.forEach((line, i) => ctx.fillText(line, 0, top + i * lineHeight))
    ctx.restore()
  }

  if (selected) {
    const bounds = getBounds(selected, W, H)
    if (bounds) drawGuides(ctx, bounds)
  }
}

/** Cache gambar logo berdasarkan id elemen; diisi oleh ProductMesh. */
export const imageCache = new Map<string, HTMLImageElement>()
