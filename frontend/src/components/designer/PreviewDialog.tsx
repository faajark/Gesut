import { Download, ImageOff, Loader2, MessageCircle, PencilLine, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import { getColorDisplayName } from '../../lib/colors'
import { WA_NUMBER } from '../../lib/config'
import { captureMockup, downloadDataUrl, mockupFileName, saveOrder, type MockupImages } from '../../lib/order'
import { estimatePrice, formatRupiah, getActiveSize, getUnitName } from '../../lib/price'
import { buildWhatsAppMessage } from '../../lib/whatsapp'
import { useDesignStore } from '../../store/designStore'

interface Props {
  onClose: () => void
}

type Phase = 'idle' | 'capturing' | 'saving'

/** Dialog pratinjau hasil mockup. Dipasang (mount) hanya saat dibuka agar capture selalu baru. */
export function PreviewDialog({ onClose }: Props) {
  const productType = useDesignStore((s) => s.productType)
  const products = useDesignStore((s) => s.products)
  const color = useDesignStore((s) => s.color)
  const unitMode = useDesignStore((s) => s.unitMode)
  const sizeId = useDesignStore((s) => s.sizeId)
  const quantity = useDesignStore((s) => s.quantity)
  const notes = useDesignStore((s) => s.notes)
  const logos = useDesignStore((s) => s.logos)
  const texts = useDesignStore((s) => s.texts)

  const [images, setImages] = useState<MockupImages | null>(null)
  const [phase, setPhase] = useState<Phase>('capturing')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [waUrl, setWaUrl] = useState<string | null>(null)
  const [waText, setWaText] = useState<string | null>(null)
  const [savedOrderId, setSavedOrderId] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const product = products[productType]
  const size = getActiveSize(product, unitMode, sizeId)
  const unitName = getUnitName(product, unitMode)
  const sizeDisplay = unitMode === 'paket' && size.detail ? `${size.label} (${size.detail})` : size.label
  const colorName = getColorDisplayName(color, product.colors)
  const total = estimatePrice(product, unitMode, size.id, quantity)
  const estimate = total === null ? null : formatRupiah(total)

  // Ambil gambar saat dialog pertama kali tampil.
  useEffect(() => {
    let cancelled = false
    captureMockup()
      .then((result) => {
        if (!cancelled) setImages(result)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setPhase('idle')
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Fokus awal + tutup dengan Esc + kunci scroll latar.
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'saving') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, phase])

  const download = useCallback(
    (side: 'front' | 'back') => {
      if (!images) return
      downloadDataUrl(images[side], mockupFileName(side, productType))
    },
    [images, productType],
  )

  const downloadBoth = useCallback(() => {
    download('front')
    download('back')
  }, [download])

  const sendToWhatsApp = async () => {
    if (!images) return
    setError(null)
    setNotice(null)
    setWaUrl(null)
    setWaText(null)

    // Bangun pesan WhatsApp secara sinkron (menggunakan savedOrderId jika sudah tersedia)
    const orderMsg = {
      productName: product.name,
      colorName,
      sizeLabel: sizeDisplay,
      quantity,
      unitName,
      notes,
      text: texts.map((t) => t.content.trim()).filter(Boolean).join(' / '),
      hasLogo: logos.length > 0,
      estimate,
      orderId: savedOrderId,
      mockupFront: null,
      mockupBack: null,
      savedToServer: savedOrderId !== null,
    }

    const { url: waUrlVal, text: waTextVal } = buildWhatsAppMessage(orderMsg)

    // Buka WhatsApp di tab baru secara sinkron
    window.open(waUrlVal, '_blank')

    // Salin pesan ke clipboard agar dapat dipaste di WhatsApp jika tidak terisi otomatis
    try {
      await navigator.clipboard.writeText(waTextVal)
    } catch {
      // Clipboard API tidak tersedia (mis. non-HTTPS), abaikan
    }

    // Simpan pesan untuk ditampilkan di layar (dapat disalin)
    setWaUrl(waUrlVal)
    setWaText(waTextVal)

    // Simpan pesanan ke server secara asinkron di latar belakang
    let saved: Awaited<ReturnType<typeof saveOrder>> | null = null
    let saveError: string | null = null

    setPhase('saving')
    try {
      saved = await saveOrder(
        images,
        { quantity, sizeLabel: sizeDisplay, colorName, notes, totalPrice: total },
        api,
      )
    } catch (err) {
      saveError = err instanceof Error ? err.message : 'Desain gagal disimpan ke server.'
    }

    if (saved) {
      const newOrderId = saved.orderId ?? saved.designId
      setSavedOrderId(newOrderId)
      setNotice(
        `Pesanan #${newOrderId} tersimpan. Pesan WhatsApp telah terbuka di jendela baru.`
      )
    } else {
      downloadBoth()
      setNotice(
        `Desain belum tercatat di server (${saveError ?? 'tidak diketahui'}). WhatsApp telah terbuka — salin pesan di bawah ini jika perlu.`
      )
    }
    setPhase('idle')
  }

  const busy = phase !== 'idle'

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div className="w-full max-w-3xl rounded-xl bg-card p-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="preview-title" className="text-lg font-bold">
              Hasil mockup
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Periksa gambar berikut. Kalau sudah sesuai, lanjutkan ke WhatsApp admin; kalau belum, kembali mengedit.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              WhatsApp hanya menerima teks lewat tautan wa.me, jadi admin akan menerima tautan gambar mockup (dan
              gambar juga bisa Anda lampirkan manual).
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Tutup pratinjau"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(['front', 'back'] as const).map((side) => (
            <figure key={side} className="rounded-lg border border-gray-200 bg-gray-50 p-2">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded bg-white">
                {images ? (
                  <img
                    src={images[side]}
                    alt={`Mockup tampak ${side === 'front' ? 'depan' : 'belakang'}`}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : phase === 'capturing' ? (
                  <Loader2 size={28} className="animate-spin text-gray-400" />
                ) : (
                  <ImageOff size={28} className="text-gray-400" />
                )}
              </div>
              <figcaption className="mt-2 flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-600">Tampak {side === 'front' ? 'depan' : 'belakang'}</span>
                <button
                  type="button"
                  onClick={() => download(side)}
                  disabled={!images}
                  className="flex items-center gap-1 rounded px-2 py-1 text-primary hover:bg-primary/10 disabled:opacity-40"
                >
                  <Download size={14} /> Unduh
                </button>
              </figcaption>
            </figure>
          ))}
        </div>

        <dl className="mt-4 space-y-1 rounded-lg bg-gray-50 p-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Produk</dt>
            <dd className="text-right font-semibold">
              {product.name} · {colorName} · {sizeDisplay}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Jumlah</dt>
            <dd className="text-right font-semibold">
              {quantity} {unitName}
            </dd>
          </div>
          {notes.trim() && (
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">Catatan</dt>
              <dd className="text-right font-medium">{notes.trim()}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Estimasi harga</dt>
            <dd className="text-right font-semibold">{estimate ?? 'Konfirmasi ke admin'}</dd>
          </div>
        </dl>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {notice && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{notice}</p>}
        {waUrl && waText && (
          <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <p className="mb-1">Salin pesan berikut ke WhatsApp admin:</p>
            <textarea
              readOnly
              rows={3}
              className="w-full mb-2 rounded border border-gray-300 bg-gray-50 p-2 text-sm font-mono select-all"
              value={waText}
            ></textarea>
            <button
              type="button"
              onClick={() => window.open(waUrl, '_blank')}
              className="flex items-center gap-1 rounded-lg border border-primary/50 bg-white px-3 py-2 text-xs font-medium text-primary hover:bg-primary/5"
            >
              <MessageCircle size={14} /> Buka WhatsApp secara manual
            </button>
          </div>
        )}
        {!WA_NUMBER && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Nomor WhatsApp admin belum diatur (VITE_WA_NUMBER). WhatsApp akan terbuka tanpa tujuan.
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <PencilLine size={16} /> Edit lagi
            </button>
            <button
              type="button"
              onClick={downloadBoth}
              disabled={!images || busy}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <Download size={16} /> Unduh keduanya
            </button>
          </div>
          <button
            type="button"
            onClick={sendToWhatsApp}
            disabled={!images || busy}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 font-medium text-white hover:bg-green-700 disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> {phase === 'saving' ? 'Menyimpan pesanan...' : 'Membuka WhatsApp...'}
              </>
            ) : (
              <>
                <MessageCircle size={18} /> Pesan via WhatsApp
              </>
            )}
          </button>
          {savedOrderId && (
            <button
              type="button"
              onClick={sendToWhatsApp}
              disabled={busy}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <MessageCircle size={18} /> Kirim Ulang WhatsApp (#{savedOrderId})
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
