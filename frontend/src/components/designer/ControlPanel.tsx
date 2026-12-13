import { ImagePlus, Palette, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { getColorDisplayName, normalizeHex, searchColors } from '../../lib/colors'
import { formatRupiah, getSizeList, getUnitName } from '../../lib/price'
import { ACCEPTED_LOGO_TYPES, MAX_LOGOS, MAX_LOGO_BYTES, MAX_TEXTS, useDesignStore } from '../../store/designStore'
import type { ElementSide, OrderUnitMode } from '../../types'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-card p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">{title}</h3>
      {children}
    </section>
  )
}

function Slider(props: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (v: number) => void
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between text-gray-600">
        <span>{props.label}</span>
        <span>
          {Math.round(props.value * 100) / 100}
          {props.unit}
        </span>
      </span>
      <input
        type="range"
        className="w-full accent-primary"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  )
}

function ColorSection() {
  const productType = useDesignStore((s) => s.productType)
  const products = useDesignStore((s) => s.products)
  const color = useDesignStore((s) => s.color)
  const setColor = useDesignStore((s) => s.setColor)
  const [query, setQuery] = useState('')
  const [showCatalog, setShowCatalog] = useState(false)

  const presets = products[productType].colors
  const activeLabel = getColorDisplayName(color, presets)
  const allowCustomColor = productType !== 'hd'
  const matchedColors = searchColors(query)
  const typedHex = normalizeHex(query)

  return (
    <Section title="Warna plastik">
      {/* Pilihan warna bawaan produk */}
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((c) => {
          const active = color.toLowerCase() === c.hex.toLowerCase()
          return (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={active}
              onClick={() => setColor(c.hex)}
              className={`h-9 w-9 rounded-full border-2 transition ${
                active ? 'border-primary ring-2 ring-primary/30' : 'border-gray-300 hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          )
        })}

        {/* Pemilih warna bebas (hanya untuk produk selain HD) */}
        {allowCustomColor && (
          <label
            title="Pilih warna kustom bebas"
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-gray-400 bg-gradient-to-tr from-pink-500 via-amber-400 to-cyan-500 text-white shadow-xs transition hover:scale-105 hover:border-primary"
          >
            <Palette size={15} className="drop-shadow" />
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Pilih warna bebas"
              className="sr-only"
            />
          </label>
        )}
      </div>

      {/* Informasi warna aktif & tombol buka pencarian warna */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 truncate">
          <span
            className="h-4 w-4 shrink-0 rounded-full border border-gray-300"
            style={{ backgroundColor: color }}
          />
          <span className="truncate font-medium text-gray-700">{activeLabel}</span>
        </div>
        {allowCustomColor && (
          <button
            type="button"
            onClick={() => setShowCatalog((v) => !v)}
            className="shrink-0 font-medium text-primary hover:underline"
          >
            {showCatalog ? 'Tutup pencarian' : 'Cari warna lain'}
          </button>
        )}
      </div>

      {/* Panel pencarian nama warna / kode Hex */}
      {allowCustomColor && showCatalog && (
        <div className="mt-3 space-y-2.5 rounded-lg border border-gray-200 bg-white p-3">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari warna (mis. pink, navy, tosca, #ff6600)..."
              className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-7 text-xs focus:border-primary focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Jika user mengetik kode hex valid langsung */}
          {typedHex && (
            <button
              type="button"
              onClick={() => setColor(typedHex)}
              className="flex w-full items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-1.5 text-left text-xs font-medium text-primary hover:bg-primary/10"
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-gray-300"
                style={{ backgroundColor: typedHex }}
              />
              <span>Gunakan kode warna {typedHex}</span>
            </button>
          )}

          {/* Daftar warna hasil pencarian */}
          {matchedColors.length > 0 ? (
            <div className="grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
              {matchedColors.map((c) => {
                const active = color.toLowerCase() === c.hex.toLowerCase()
                return (
                  <button
                    key={c.hex + c.name}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition ${
                      active
                        ? 'border-primary bg-primary/10 font-medium text-primary'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-gray-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="truncate">{c.name}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            !typedHex && (
              <p className="py-2 text-center text-xs text-gray-500">
                Warna tidak ditemukan di daftar. Klik ikon palet warna di atas atau ketik kode Hex (contoh:{' '}
                <code>#ff6600</code>).
              </p>
            )
          )}
        </div>
      )}
    </Section>
  )
}

function SizeSection() {
  const productType = useDesignStore((s) => s.productType)
  const products = useDesignStore((s) => s.products)
  const unitMode = useDesignStore((s) => s.unitMode)
  const sizeId = useDesignStore((s) => s.sizeId)
  const quantity = useDesignStore((s) => s.quantity)
  const notes = useDesignStore((s) => s.notes)
  const setUnitMode = useDesignStore((s) => s.setUnitMode)
  const setSize = useDesignStore((s) => s.setSize)
  const setQuantity = useDesignStore((s) => s.setQuantity)
  const setNotes = useDesignStore((s) => s.setNotes)

  const product = products[productType]
  const bundleLabel = product.bundleUnitLabel === 'pack' ? 'Per Pack' : 'Per Bal'
  const unitName = getUnitName(product, unitMode)
  const activeSizes = getSizeList(product, unitMode)
  const activeSize = activeSizes.find((s) => s.id === sizeId) ?? activeSizes[0]
  const needSizeNote = Boolean(product.requireSizeNoteOnSatuan && unitMode === 'satuan')

  return (
    <Section title="Ukuran & jumlah">
      {/* Pilihan Mode Pembelian: Per Satuan vs Per Bal / Per Pack */}
      {product.bundleSizes && product.bundleSizes.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg bg-gray-100 p-1 text-xs font-medium">
          {([
            { mode: 'satuan' as OrderUnitMode, text: 'Per Satuan (pcs)' },
            { mode: 'paket' as OrderUnitMode, text: bundleLabel },
          ]).map((tab) => (
            <button
              key={tab.mode}
              type="button"
              onClick={() => setUnitMode(tab.mode)}
              className={`rounded-md px-3 py-1.5 transition ${
                unitMode === tab.mode
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-gray-700 hover:bg-white/70'
              }`}
            >
              {tab.text}
            </button>
          ))}
        </div>
      )}

      {/* Daftar Pilihan Ukuran */}
      <div className="grid grid-cols-1 gap-2">
        {activeSizes.map((s) => {
          const selected = activeSize?.id === s.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSize(s.id)}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                selected
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-300 bg-white text-gray-800 hover:border-primary'
              }`}
            >
              <div>
                <div className="font-medium">{s.label}</div>
                {s.detail && (
                  <div className={`text-xs ${selected ? 'text-white/85' : 'text-gray-500'}`}>{s.detail}</div>
                )}
              </div>
              {s.price !== undefined && (
                <div className={`shrink-0 text-xs font-semibold ${selected ? 'text-white' : 'text-primary'}`}>
                  {formatRupiah(s.price)} / {unitName}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Input Jumlah */}
      <label className="mt-3 block text-sm text-gray-600">
        Jumlah ({unitName})
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-gray-900"
        />
      </label>

      {/* Kolom Catatan Pesanan (Opsional) */}
      <div className="mt-3">
        <label className="block text-sm text-gray-600">
          <span>Catatan pesanan (opsional)</span>
          <textarea
            rows={2}
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              needSizeNote
                ? `Opsional: tulis ukuran yang dipilih (misal Ukuran ${activeSize?.label.replace('Uk. ', '').split(' / ')[0] ?? '17'}) atau catatan lain...`
                : 'Catatan tambahan untuk admin (opsional)...'
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900"
          />
        </label>
      </div>
    </Section>
  )
}

function LogoSection() {
  const logos = useDesignStore((s) => s.logos)
  const selectedId = useDesignStore((s) => s.selectedId)
  const addLogo = useDesignStore((s) => s.addLogo)
  const removeElement = useDesignStore((s) => s.removeElement)
  const selectElement = useDesignStore((s) => s.selectElement)
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  const onFile = (file: File | undefined) => {
    setError(null)
    if (!file) return
    if (!ACCEPTED_LOGO_TYPES.includes(file.type)) {
      setError('Format harus PNG, JPG, atau WebP.')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError('Ukuran file maksimal 2 MB.')
      return
    }
    if (logos.length >= MAX_LOGOS) {
      setError(`Maksimal ${MAX_LOGOS} logo.`)
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => addLogo(url, file.name, img.naturalWidth / img.naturalHeight, file)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setError('File gambar tidak bisa dibaca.')
    }
    img.src = url
  }

  return (
    <Section title={`Logo (${logos.length}/${MAX_LOGOS})`}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_LOGO_TYPES.join(',')}
        className="hidden"
        onChange={(e) => {
          onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {logos.length > 0 && (
        <ul className="mb-2 space-y-1">
          {logos.map((logo) => (
            <li
              key={logo.id}
              className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${
                selectedId === logo.id ? 'bg-primary/10 text-primary' : 'bg-gray-50'
              }`}
            >
              <img src={logo.url} alt="" className="h-6 w-6 rounded object-contain" />
              <button
                type="button"
                className="flex-1 truncate text-left"
                onClick={() => selectElement(logo.id)}
                title={logo.name}
              >
                {logo.name}
              </button>
              <button
                type="button"
                aria-label="Hapus logo"
                onClick={() => removeElement(logo.id)}
                className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-red-600"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={logos.length >= MAX_LOGOS}
        className="flex items-center gap-2 rounded-lg border border-dashed border-primary px-3 py-2 text-sm text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ImagePlus size={16} /> Tambah logo
      </button>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </Section>
  )
}

function TextSection() {
  const texts = useDesignStore((s) => s.texts)
  const selectedId = useDesignStore((s) => s.selectedId)
  const addText = useDesignStore((s) => s.addText)
  const selectElement = useDesignStore((s) => s.selectElement)
  const setTextContent = useDesignStore((s) => s.setTextContent)
  const setTextColor = useDesignStore((s) => s.setTextColor)
  const selected = texts.find((t) => t.id === selectedId)

  return (
    <Section title={`Teks (${texts.length}/${MAX_TEXTS})`}>
      {texts.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1">
          {texts.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => selectElement(t.id)}
                className={`max-w-[9rem] truncate rounded-full px-3 py-1 text-sm ${
                  selectedId === t.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {t.content.trim() || '(kosong)'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected ? (
        <div>
          <textarea
            value={selected.content}
            rows={2}
            maxLength={60}
            placeholder="Tulis nama toko / slogan"
            onChange={(e) => setTextContent(selected.id, e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <label className="mt-2 flex items-center gap-2 text-sm text-gray-600">
            Warna teks
            <input
              type="color"
              value={selected.color}
              onChange={(e) => setTextColor(selected.id, e.target.value)}
              className="h-8 w-10 cursor-pointer rounded border border-gray-300"
            />
          </label>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => addText()}
        disabled={texts.length >= MAX_TEXTS}
        className="mt-2 flex items-center gap-2 rounded-lg border border-dashed border-primary px-3 py-2 text-sm text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={16} /> Tambah teks
      </button>
    </Section>
  )
}

function TransformSection() {
  const selectedId = useDesignStore((s) => s.selectedId)
  const logos = useDesignStore((s) => s.logos)
  const texts = useDesignStore((s) => s.texts)
  const updateElementTransform = useDesignStore((s) => s.updateElementTransform)
  const resetElementTransform = useDesignStore((s) => s.resetElementTransform)
  const setElementSide = useDesignStore((s) => s.setElementSide)
  const removeElement = useDesignStore((s) => s.removeElement)

  const element = logos.find((l) => l.id === selectedId) ?? texts.find((t) => t.id === selectedId) ?? null

  return (
    <Section title="Atur elemen">
      <p className="mb-3 text-sm text-gray-600">
        Klik logo atau teks di mockup, lalu seret untuk memindah. Tarik kotak di sudut untuk mengubah ukuran dan
        lingkaran biru di atas untuk memutar (tahan Shift agar rotasi per 15°).
      </p>
      {!element ? (
        <p className="text-sm text-gray-500">
          {logos.length || texts.length
            ? 'Pilih elemen di daftar, atau klik langsung di mockup.'
            : 'Tambahkan logo atau teks terlebih dahulu.'}
        </p>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-600">Sisi:</span>
            {(['front', 'back'] as ElementSide[]).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setElementSide(element.id, side)}
                className={`rounded-lg px-3 py-1 ${
                  element.side === side ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {side === 'front' ? 'Depan' : 'Belakang'}
              </button>
            ))}
          </div>
          <details className="space-y-2">
            <summary className="cursor-pointer text-sm font-medium text-primary">Pengaturan presisi</summary>
            <Slider
              label="Ukuran"
              min={0.05}
              max={1}
              step={0.01}
              value={element.transform.scale}
              onChange={(v) => updateElementTransform(element.id, { scale: v })}
            />
            <Slider
              label="Posisi horizontal"
              min={-1}
              max={1}
              step={0.01}
              value={element.transform.x}
              onChange={(v) => updateElementTransform(element.id, { x: v })}
            />
            <Slider
              label="Posisi vertikal"
              min={-1}
              max={1}
              step={0.01}
              value={element.transform.y}
              onChange={(v) => updateElementTransform(element.id, { y: v })}
            />
            <Slider
              label="Rotasi"
              min={-180}
              max={180}
              step={1}
              unit="°"
              value={element.transform.rotation}
              onChange={(v) => updateElementTransform(element.id, { rotation: v })}
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => resetElementTransform(element.id)}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary"
              >
                <RotateCcw size={12} /> Reset posisi
              </button>
              <button
                type="button"
                onClick={() => removeElement(element.id)}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
              >
                <Trash2 size={12} /> Hapus elemen
              </button>
            </div>
          </details>
        </div>
      )}
    </Section>
  )
}

export function ControlPanel() {
  return (
    <div className="space-y-4">
      <ColorSection />
      <SizeSection />
      <LogoSection />
      <TextSection />
      <TransformSection />
    </div>
  )
}
