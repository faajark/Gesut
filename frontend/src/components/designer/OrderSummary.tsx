import { Eye } from 'lucide-react'
import { getColorDisplayName } from '../../lib/colors'
import { estimatePrice, formatRupiah, getActiveSize, getUnitName } from '../../lib/price'
import { WA_NUMBER } from '../../lib/config'
import { useDesignStore } from '../../store/designStore'

export function OrderSummary({ onPreview }: { onPreview: () => void }) {
  const productType = useDesignStore((s) => s.productType)
  const products = useDesignStore((s) => s.products)
  const color = useDesignStore((s) => s.color)
  const unitMode = useDesignStore((s) => s.unitMode)
  const sizeId = useDesignStore((s) => s.sizeId)
  const quantity = useDesignStore((s) => s.quantity)
  const notes = useDesignStore((s) => s.notes)
  const logos = useDesignStore((s) => s.logos)
  const texts = useDesignStore((s) => s.texts)

  const product = products[productType]
  const size = getActiveSize(product, unitMode, sizeId)
  const unitName = getUnitName(product, unitMode)
  const sizeDisplay = unitMode === 'paket' && size.detail ? `${size.label} (${size.detail})` : size.label
  const colorName = getColorDisplayName(color, product.colors)
  const total = estimatePrice(product, unitMode, size.id, quantity)
  const estimate = total === null ? null : formatRupiah(total)

  return (
    <div className="rounded-xl bg-card p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Ringkasan</h3>
      <dl className="space-y-1 text-sm">
        <Row label="Produk" value={product.name} />
        <Row label="Warna" value={colorName} />
        <Row label="Ukuran" value={sizeDisplay} />
        <Row label="Jumlah" value={`${quantity} ${unitName}`} />
        {size.price !== undefined && (
          <Row label={`Harga / ${unitName}`} value={formatRupiah(size.price)} />
        )}
        <Row label="Logo" value={`${logos.length} logo`} />
        <Row label="Teks" value={`${texts.filter((t) => t.content.trim()).length} teks`} />
        {notes.trim() && <Row label="Catatan" value={notes.trim()} />}
        <Row label="Estimasi total" value={estimate ?? 'Konfirmasi ke admin'} />
      </dl>
      {!WA_NUMBER && (
        <p className="mt-2 text-xs text-amber-700">
          Nomor WhatsApp admin belum diatur (VITE_WA_NUMBER).
        </p>
      )}
      <button
        type="button"
        onClick={onPreview}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-white hover:bg-primary/90"
      >
        <Eye size={18} /> Lihat Hasil Mockup
      </button>
      <p className="mt-2 text-center text-xs text-gray-500">
        Pratinjau, unduh gambar, lalu lanjutkan pemesanan lewat WhatsApp admin.
      </p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}
