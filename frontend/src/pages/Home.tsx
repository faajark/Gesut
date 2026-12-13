import {
  ArrowRight,
  Box,
  Calculator,
  CheckCircle2,
  Layers,
  MessageCircle,
  Rotate3d,
  Upload,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { estimatePrice, formatRupiah, getSizeList, getUnitName } from '../lib/price'
import { PRODUCT_LIST, PRODUCTS } from '../lib/products'
import { useDesignStore } from '../store/designStore'
import type { OrderUnitMode, ProductType } from '../types'

const STEPS = [
  {
    icon: Box,
    step: '01',
    title: 'Pilih Plastik & Ukuran',
    desc: 'Tentukan jenis plastik (HD, PP, atau Kemasan), warna, serta mode pembelian satuan atau per bal/pack.',
  },
  {
    icon: Upload,
    step: '02',
    title: 'Pasang Logo & Teks',
    desc: 'Unggah logo brand Anda dan tambahkan teks slogan pada sisi depan maupun belakang.',
  },
  {
    icon: Rotate3d,
    step: '03',
    title: 'Putar & Atur di 3D',
    desc: 'Geser posisi, ubah ukuran, dan putar model 3D 360° untuk memastikan posisi sablon sudah pas.',
  },
  {
    icon: MessageCircle,
    step: '04',
    title: 'Unduh & Pesan via WA',
    desc: 'Lihat hasil mockup 2 sisi, unduh gambarnya, lalu kirim rincian pesanan langsung ke WhatsApp Admin.',
  },
]

export function Home() {
  const navigate = useNavigate()
  const setProduct = useDesignStore((s) => s.setProduct)
  const setColor = useDesignStore((s) => s.setColor)
  const setUnitMode = useDesignStore((s) => s.setUnitMode)
  const setSize = useDesignStore((s) => s.setSize)
  const setQuantity = useDesignStore((s) => s.setQuantity)

  // State untuk Kalkulator Estimasi Cepat
  const [calcType, setCalcType] = useState<ProductType>('hd')
  const [calcMode, setCalcMode] = useState<OrderUnitMode>('satuan')
  const [calcSizeId, setCalcSizeId] = useState<string>(PRODUCTS.hd.sizes[0].id)
  const [calcQty, setCalcQty] = useState<number>(100)

  // Kalkulator
  const calcProduct = PRODUCTS[calcType]
  const calcSizes = getSizeList(calcProduct, calcMode)
  const activeCalcSize = calcSizes.find((s) => s.id === calcSizeId) ?? calcSizes[0]
  const calcUnit = getUnitName(calcProduct, calcMode)
  const calcTotal = estimatePrice(calcProduct, calcMode, activeCalcSize.id, calcQty)

  const handleCalcTypeChange = (type: ProductType) => {
    setCalcType(type)
    const list = getSizeList(PRODUCTS[type], calcMode)
    setCalcSizeId(list[0].id)
  }

  const handleCalcModeChange = (mode: OrderUnitMode) => {
    setCalcMode(mode)
    const list = getSizeList(calcProduct, mode)
    setCalcSizeId(list[0].id)
    setCalcQty(mode === 'paket' ? 1 : 100)
  }

  const applyCalculatorAndOrder = () => {
    setProduct(calcType)
    setUnitMode(calcMode)
    setSize(activeCalcSize.id)
    setQuantity(calcQty)
    navigate(`/desain/${calcType}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#0052a3] to-[#003870] px-6 py-12 text-center text-white shadow-lg md:px-12 md:py-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
            Lihat Dulu Desain Plastikmu dalam <span className="text-secondary">3D Interaktif</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 md:text-base">
            Tidak perlu menebak hasil cetak. Pilih jenis plastik, atur warna, tempelkan logo &amp; teks toko Anda,
            lalu putar pratinjau 3D sebelum memesan langsung via WhatsApp.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/desain"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary shadow-md transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Mulai Desain Sekarang <ArrowRight size={17} />
            </Link>
            <a
              href="#kalkulator-harga"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              <Calculator size={16} /> Cek Estimasi Harga
            </a>
          </div>

          <div className="mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-6 border-t border-white/15 pt-6 text-xs text-blue-100 sm:text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-secondary" />
              <span>Pratinjau 2 Sisi</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-secondary" />
              <span>Satuan &amp; Per Bal</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-secondary" />
              <span>Unduh Mockup Gratis</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KATALOG PRODUK UNGGULAN */}
      <section>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Pilihan Kemasan</span>
            <h2 className="mt-1 text-2xl font-bold text-gray-900 md:text-3xl">Pilih Jenis Plastik Sesuai Kebutuhan</h2>
          </div>
          <Link to="/desain" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Lihat semua di halaman desain <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {PRODUCT_LIST.map((p) => {
            const minPrice = p.sizes[0]?.price
            const bundlePrice = p.bundleSizes?.[0]?.price
            const bundleUnit = p.bundleUnitLabel ?? 'bal'

            return (
              <div
                key={p.type}
                className="group flex flex-col justify-between rounded-2xl border border-gray-100 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                      <Layers size={22} />
                    </div>
                    {minPrice !== undefined && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-primary">
                        Mulai {formatRupiah(minPrice)} / pcs
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-gray-900">{p.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{p.description}</p>

                  {/* Daftar Ukuran */}
                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
                    <div>
                      <span className="font-semibold text-gray-800">Ukuran tersedia: </span>
                      {p.sizes.map((s) => s.label).join(' · ')}
                    </div>
                    {bundlePrice !== undefined && (
                      <div>
                        <span className="font-semibold text-gray-800">Paket grosir: </span>
                        Mulai {formatRupiah(bundlePrice)} / {bundleUnit}
                      </div>
                    )}
                  </div>

                  {/* Pilihan Warna */}
                  <div className="mt-4">
                    <span className="text-xs font-medium text-gray-500">Pilihan warna ({p.colors.length}):</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.colors.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          title={`Desain ${p.name} warna ${c.name}`}
                          onClick={() => {
                            setProduct(p.type)
                            setColor(c.hex)
                            navigate(`/desain/${p.type}`)
                          }}
                          className="h-5 w-5 rounded-full border border-gray-300 transition hover:scale-125 hover:border-primary"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to={`/desain/${p.type}`}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition group-hover:bg-primary group-hover:text-white"
                >
                  Desain {p.name} <ArrowRight size={16} />
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. ALUR CARA PEMESANAN */}
      <section className="rounded-3xl border border-gray-100 bg-card p-6 shadow-xs md:p-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Mudah &amp; Cepat</span>
          <h2 className="mt-1 text-2xl font-bold text-gray-900 md:text-3xl">4 Langkah Mudah Memesan Plastik Custom</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">
            Dari memilih ukuran hingga mengirim mockup ke WhatsApp Admin hanya butuh beberapa menit.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-gray-100 bg-gray-50/70 p-5 transition hover:border-primary/30 hover:bg-white hover:shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                    <Icon size={20} />
                  </div>
                  <span className="text-2xl font-black text-primary/20">{item.step}</span>
                </div>
                <h3 className="mt-4 font-bold text-gray-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. KALKULATOR SIMULASI HARGA INTERAKTIF */}
      <section
        id="kalkulator-harga"
        className="scroll-mt-28 rounded-3xl border border-primary/15 bg-gradient-to-br from-blue-50/80 via-white to-blue-50/40 p-6 shadow-xs md:p-10"
      >
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              <Calculator size={14} /> Simulasi Biaya
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900 md:text-3xl">Hitung Estimasi Harga Pesanan Anda</h2>
            <p className="mt-2 text-sm text-gray-600">
              Coba hitung perkiraan biaya cetak baik untuk pembelian eceran (per pcs) maupun grosir (per bal / per
              pack).
            </p>

            <div className="mt-6 space-y-4">
              {/* Pilih Jenis Plastik */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
                  1. Pilih Jenis Plastik
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {PRODUCT_LIST.map((p) => (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => handleCalcTypeChange(p.type)}
                      className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                        calcType === p.type
                          ? 'border-primary bg-primary text-white shadow-xs'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-primary'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pilih Mode Satuan vs Paket */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
                  2. Mode Pembelian
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCalcModeChange('satuan')}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                      calcMode === 'satuan'
                        ? 'border-primary bg-primary text-white shadow-xs'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-primary'
                    }`}
                  >
                    Per Satuan (pcs)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCalcModeChange('paket')}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                      calcMode === 'paket'
                        ? 'border-primary bg-primary text-white shadow-xs'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-primary'
                    }`}
                  >
                    {calcProduct.bundleUnitLabel === 'pack' ? 'Per Pack (50 pcs)' : 'Per Bal (Grosir)'}
                  </button>
                </div>
              </div>

              {/* Pilih Ukuran & Jumlah */}
              <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    3. Ukuran
                  </label>
                  <select
                    value={activeCalcSize.id}
                    onChange={(e) => setCalcSizeId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:border-primary focus:outline-none"
                  >
                    {calcSizes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label} {s.detail ? `(${s.detail})` : ''} —{' '}
                        {s.price ? `${formatRupiah(s.price)}/${calcUnit}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    4. Jumlah ({calcUnit})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={calcQty}
                    onChange={(e) => setCalcQty(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                    className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Kartu Hasil Perhitungan */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Ringkasan Simulasi</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Produk</span>
                <span className="font-semibold text-gray-900">{calcProduct.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ukuran</span>
                <span className="font-semibold text-gray-900">
                  {activeCalcSize.label} {activeCalcSize.detail ? `(${activeCalcSize.detail})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Harga per {calcUnit}</span>
                <span className="font-semibold text-gray-900">
                  {activeCalcSize.price ? formatRupiah(activeCalcSize.price) : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Jumlah</span>
                <span className="font-semibold text-gray-900">
                  {calcQty} {calcUnit}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-dashed border-gray-200 pt-4">
              <span className="text-xs text-gray-500">Estimasi Total Harga</span>
              <div className="mt-1 text-2xl font-extrabold text-primary">
                {calcTotal !== null ? formatRupiah(calcTotal) : 'Hubungi Admin'}
              </div>
            </div>

            <button
              type="button"
              onClick={applyCalculatorAndOrder}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90"
            >
              Lanjut Desain dengan Ukuran Ini <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
