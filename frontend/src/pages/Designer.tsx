import { RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ControlPanel } from '../components/designer/ControlPanel'
import { OrderSummary } from '../components/designer/OrderSummary'
import { PreviewDialog } from '../components/designer/PreviewDialog'
import { Viewer3D } from '../components/designer/Viewer3D'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { isProductType, PRODUCT_LIST } from '../lib/products'
import { useDesignStore } from '../store/designStore'
import type { ElementSide } from '../types'

const AUTOSAVE_DELAY = 600

export function Designer() {
  const { type } = useParams()
  const navigate = useNavigate()
  const productType = useDesignStore((s) => s.productType)
  const setProduct = useDesignStore((s) => s.setProduct)
  const wireframe = useDesignStore((s) => s.wireframe)
  const setWireframe = useDesignStore((s) => s.setWireframe)
  const activeSide = useDesignStore((s) => s.activeSide)
  const setActiveSide = useDesignStore((s) => s.setActiveSide)
  const resetDesign = useDesignStore((s) => s.resetDesign)
  const restoreDesign = useDesignStore((s) => s.restoreDesign)
  const draftRestored = useDesignStore((s) => s.draftRestored)
  const dismissDraftRestored = useDesignStore((s) => s.dismissDraftRestored)
  const catalogError = useDesignStore((s) => s.catalogError)

  const valid = isProductType(type)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Pulihkan draf saat editor dibuka untuk jenis plastik yang sama.
  useEffect(() => {
    if (!isProductType(type)) return
    const draft = loadDraft()
    if (!draft || draft.productType !== type) return
    restoreDesign(draft)
  }, [type, restoreDesign])

  useEffect(() => {
    if (isProductType(type)) setProduct(type)
  }, [type, setProduct])

  // Simpan draf otomatis setiap ada perubahan desain.
  useEffect(() => {
    let timer = 0
    const unsubscribe = useDesignStore.subscribe(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        void saveDraft(useDesignStore.getState())
      }, AUTOSAVE_DELAY)
    })
    return () => {
      window.clearTimeout(timer)
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [message])

  if (type === undefined) return <Navigate to="/desain" replace />
  if (!valid) return <Navigate to="/desain" replace />

  const startNew = () => {
    if (!window.confirm('Hapus semua logo dan teks pada desain ini?')) return
    resetDesign()
    clearDraft()
    setMessage('Kanvas desain dikosongkan.')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PRODUCT_LIST.map((p) => (
          <button
            key={p.type}
            type="button"
            onClick={() => navigate(`/desain/${p.type}`)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              productType === p.type ? 'bg-primary text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {p.name}
          </button>
        ))}
        <button
          type="button"
          onClick={startNew}
          className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
        >
          <RotateCcw size={14} /> Desain baru
        </button>
      </div>

      {draftRestored && (
        <div className="mb-3 flex items-start justify-between gap-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <span>Draf desain sebelumnya dipulihkan.</span>
          <button
            type="button"
            onClick={dismissDraftRestored}
            className="shrink-0 font-medium underline hover:no-underline"
          >
            Tutup
          </button>
        </div>
      )}

      {message && (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{message}</p>
      )}

      {catalogError && (
        <p className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">
          Katalog server tidak termuat ({catalogError}). Menggunakan data produk bawaan; pesanan tidak dapat
          disimpan ke server, tetapi tetap bisa dikirim lewat WhatsApp.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="sticky top-24 z-10 h-[45vh] min-h-[280px] overflow-hidden rounded-xl shadow-sm lg:top-24 lg:h-[calc(100vh-7.5rem)] lg:max-h-[680px]">
          <Viewer3D />
          <div className="absolute left-3 top-3 flex flex-col gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-white/90 p-1 text-sm shadow">
              {(['front', 'back'] as ElementSide[]).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setActiveSide(side)}
                  className={`rounded px-3 py-1 font-medium ${
                    activeSide === side ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {side === 'front' ? 'Sisi depan' : 'Sisi belakang'}
                </button>
              ))}
            </div>
            <label className="flex w-fit items-center gap-2 rounded-lg bg-white/90 px-3 py-1.5 text-sm shadow">
              <input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} />
              Tampilkan jaring poli
            </label>
          </div>
          <p className="absolute bottom-3 left-3 rounded bg-white/80 px-2 py-1 text-xs text-gray-600">
            Klik logo/teks untuk mengedit. Seret area kosong untuk memutar model, scroll untuk zoom
          </p>
        </div>

        <div className="space-y-4">
          <ControlPanel />
          <OrderSummary onPreview={() => setPreviewOpen(true)} />
        </div>
      </div>

      {previewOpen && <PreviewDialog onClose={() => setPreviewOpen(false)} />}
    </div>
  )
}
