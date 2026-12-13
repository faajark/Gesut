import {
  CheckCircle2,
  Download,
  ExternalLink,
  ImageOff,
  Info,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, type ApiOrder, type ApiOrderDetail, type OrderStatus } from '../lib/api'
import { mockupSrc } from '../lib/config'
import { formatDate, STATUS_CLASS, STATUS_LABEL, STATUS_ORDER } from '../lib/orderStatus'
import { formatRupiah } from '../lib/price'
import { useAuthStore } from '../store/authStore'

type Filter = 'semua' | OrderStatus

function unitLabelFor(ukuranLabel: string | null): string {
  if (!ukuranLabel) return 'pcs'
  if (/\bbal\b/i.test(ukuranLabel)) return 'bal'
  if (/\bpack\b/i.test(ukuranLabel)) return 'pack'
  return 'pcs'
}

function formatTotal(value: string | number | null): string | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? formatRupiah(num) : null
}

function Badge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_CLASS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}

function downloadFile(url: string, filename: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** Logo pelanggan privat: diambil lewat rute admin (butuh login) lalu ditampilkan & bisa diunduh dari blob. */
function LogoAsset({ name, index }: { name: string; index: number }) {
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let url: string | null = null
    let cancelled = false
    api
      .logoBlob(name)
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setSrc(url)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [name])

  if (failed) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-gray-400">
        <ImageOff size={14} /> Gagal dimuat
      </span>
    )
  }
  if (!src) return <Loader2 size={14} className="animate-spin text-gray-400" />

  const ext = name.split('.').pop() || 'png'
  return (
    <div className="flex items-center gap-2">
      <a href={src} target="_blank" rel="noreferrer" title="Buka logo ukuran penuh">
        <img src={src} alt={`Logo ${index + 1}`} className="h-9 w-9 rounded border border-gray-200 bg-white object-contain" />
      </a>
      <button
        type="button"
        onClick={() => downloadFile(src, `logo-${index + 1}.${ext}`)}
        className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-primary hover:bg-primary/5"
      >
        <Download size={12} /> Unduh logo
      </button>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-1.5 last:border-none">
      <dt className="shrink-0 text-gray-500">{label}</dt>
      <dd className="break-words text-right font-medium text-gray-900">{value}</dd>
    </div>
  )
}

interface DetailProps {
  orderId: number
  isOwner: boolean
  onClose: () => void
  onChanged: () => void
  onDeleted: (id: number) => void
}

function OrderDetailDialog({ orderId, isOwner, onClose, onChanged, onDeleted }: DetailProps) {
  const [detail, setDetail] = useState<ApiOrderDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .order(orderId)
      .then((data) => {
        if (!cancelled) setDetail(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [orderId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, deleting])

  const changeStatus = async (status: OrderStatus) => {
    if (!detail) return
    setBusy(true)
    setError(null)
    setStatusNotice(null)
    try {
      await api.updateOrderStatus(detail.id, status)
      setDetail({ ...detail, status })
      setStatusNotice(`Status diperbarui menjadi "${STATUS_LABEL[status]}".`)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!detail || !isOwner) return
    if (!window.confirm(`Hapus pesanan #${detail.id} beserta desain dan berkas mockups/logonya?`)) return
    setDeleting(true)
    setError(null)
    try {
      await api.deleteOrder(detail.id)
      onDeleted(detail.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus pesanan.')
      setDeleting(false)
    }
  }

  const front = mockupSrc(detail?.mockup_front)
  const back = mockupSrc(detail?.mockup_back)
  const priceText = detail ? formatTotal(detail.total_price) : null
  const unit = detail ? unitLabelFor(detail.ukuran_label) : 'pcs'
  let logoIdx = 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-6 sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose()
      }}
    >
      <div className="w-full max-w-5xl rounded-2xl border border-gray-200 bg-card p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="detail-title" className="text-xl font-bold text-gray-900">
                Detail Pesanan #{orderId}
              </h2>
              {detail && <Badge status={detail.status} />}
            </div>
            {detail && (
              <p className="mt-1 text-sm text-gray-600">
                {detail.product_name ?? 'Produk tidak diketahui'} &middot;{' '}
                {detail.warna_label ?? detail.design_warna ?? '-'} &middot; {detail.ukuran_label ?? '-'} &middot;{' '}
                {detail.quantity} {unit}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Tutup detail"
            disabled={deleting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        )}

        {!detail && !error ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <Loader2 size={18} className="animate-spin" /> Memuat detail pesanan...
          </div>
        ) : (
          detail && (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {/* 1. Pratinjau mockup depan dan belakang */}
              <section className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
                  Pratinjau Mockup Depan &amp; Belakang
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {(['front', 'back'] as const).map((side) => {
                    const src = side === 'front' ? front : back
                    const label = side === 'front' ? 'depan' : 'belakang'
                    return (
                      <figure key={side} className="rounded-lg border border-gray-200 bg-white p-2">
                        <div className="flex aspect-square items-center justify-center overflow-hidden rounded bg-gray-50">
                          {src ? (
                            <a href={src} target="_blank" rel="noreferrer" title="Buka ukuran penuh">
                              <img
                                src={src}
                                alt={`Mockup tampak ${label}`}
                                className="max-h-full max-w-full object-contain"
                              />
                            </a>
                          ) : (
                            <span className="flex flex-col items-center gap-1 text-xs text-gray-400">
                              <ImageOff size={24} />
                              Belum ada gambar
                            </span>
                          )}
                        </div>
                        <figcaption className="mt-2 flex items-center justify-between gap-1 text-xs">
                          <span className="font-medium text-gray-600">Tampak {label}</span>
                          {src && (
                            <span className="flex gap-1">
                              <a
                                href={src}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-primary hover:bg-primary/10"
                              >
                                <ExternalLink size={12} /> Buka
                              </a>
                              <button
                                type="button"
                                onClick={() => downloadFile(src, `mockup-${orderId}-${label}.png`)}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-primary hover:bg-primary/10"
                              >
                                <Download size={12} /> Unduh
                              </button>
                            </span>
                          )}
                        </figcaption>
                      </figure>
                    )
                  })}
                </div>
              </section>

              {/* 2. Informasi pesanan dan catatan */}
              <section className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
                  Informasi Pesanan &amp; Catatan
                </h3>
                <dl className="mt-3 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm">
                  <Row label="Status" value={STATUS_LABEL[detail.status]} />
                  <Row label="Tanggal Dibuat" value={formatDate(detail.created_at)} />
                  <Row label="Produk" value={detail.product_name ?? '-'} />
                  <Row label="Warna" value={detail.warna_label ?? detail.design_warna ?? '-'} />
                  <Row label="Ukuran" value={detail.ukuran_label ?? '-'} />
                  <Row label="Jumlah" value={`${detail.quantity} ${unit}`} />
                  <Row label="Estimasi Harga" value={priceText ?? 'Belum ditentukan'} />
                  <Row label="WhatsApp Pelanggan" value={detail.whatsapp_contact ?? '-'} />
                  <Row label="Desain ID" value={detail.design_id ? `#${detail.design_id}` : '-'} />
                  <Row label="Finishing" value={detail.finishing ?? '-'} />
                </dl>
                <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Catatan Pelanggan</p>
                  <p className="mt-1 whitespace-pre-wrap text-gray-800">{detail.catatan?.trim() || 'Tidak ada catatan.'}</p>
                </div>
              </section>

              {/* 3. Daftar elemen desain */}
              <section className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
                  Daftar Elemen Desain ({detail.elements.length})
                </h3>
                {detail.elements.length === 0 ? (
                  <p className="mt-3 rounded-lg border border-dashed border-gray-300 bg-white p-4 text-center text-sm text-gray-500">
                    Desain polos tanpa elemen logo atau teks.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1 text-sm">
                    {detail.elements.map((el) => {
                      const currentLogoIdx = el.type === 'logo' ? logoIdx++ : 0
                      return (
                        <li
                          key={el.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                              {el.type === 'logo' ? 'Logo' : 'Teks'}
                            </span>
                            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                              {el.side === 'front' ? 'Depan' : 'Belakang'}
                            </span>
                            {el.type === 'logo' && el.content ? (
                              <LogoAsset name={el.content} index={currentLogoIdx} />
                            ) : (
                              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-gray-800">
                                {el.color && (
                                  <span
                                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-gray-300"
                                    style={{ backgroundColor: el.color }}
                                    title={el.color}
                                  />
                                )}
                                <span className="truncate">{el.content ?? '(kosong)'}</span>
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            x {Number(el.pos_x).toFixed(2)} &middot; y {Number(el.pos_y).toFixed(2)} &middot; skala{' '}
                            {Number(el.skala).toFixed(2)} &middot; {Number(el.rotasi).toFixed(0)}&deg;
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>

              {/* 4. Kontrol perubahan status */}
              <section className="flex flex-col justify-between rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
                    Kontrol Perubahan Status
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Setiap perubahan status tercatat pada jejak audit (`audit_logs`).
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {STATUS_ORDER.map((s) => {
                      const active = detail.status === s
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={busy || deleting || active}
                          onClick={() => void changeStatus(s)}
                          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                            active
                              ? 'bg-primary text-white shadow-xs'
                              : 'border border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-primary'
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                          {STATUS_LABEL[s]}
                        </button>
                      )
                    })}
                  </div>
                  {busy && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-500">
                      <Loader2 size={14} className="animate-spin" /> Menyimpan perubahan status...
                    </p>
                  )}
                  {statusNotice && (
                    <p className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800">
                      <CheckCircle2 size={14} /> {statusNotice}
                    </p>
                  )}
                </div>

                {isOwner && (
                  <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                    <span className="text-xs text-gray-500">Akses Owner: hapus permanen pesanan &amp; file</span>
                    <button
                      type="button"
                      disabled={deleting || busy}
                      onClick={() => void handleDelete()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Hapus Pesanan
                    </button>
                  </div>
                )}
              </section>
            </div>
          )
        )}
      </div>
    </div>
  )
}

export function AdminOrders() {
  const isOwner = useAuthStore((s) => s.user?.role === 'owner')
  const [orders, setOrders] = useState<ApiOrder[] | null>(null)
  const [filter, setFilter] = useState<Filter>('semua')
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [openId, setOpenId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await api.orders()
      setOrders(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pesanan.')
    }
  }, [])

  const refresh = async () => {
    setLoading(true)
    await load()
    setLoading(false)
  }

  useEffect(() => {
    let cancelled = false
    api
      .orders()
      .then((data) => {
        if (!cancelled) {
          setOrders(data)
          setError(null)
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Gagal memuat pesanan.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const remove = async (order: ApiOrder) => {
    if (!window.confirm(`Hapus pesanan #${order.id}? Tindakan ini tidak bisa dibatalkan.`)) return
    setDeleting(order.id)
    setError(null)
    try {
      await api.deleteOrder(order.id)
      setOrders((prev) => prev?.filter((o) => o.id !== order.id) ?? null)
      if (openId === order.id) setOpenId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus pesanan.')
    } finally {
      setDeleting(null)
    }
  }

  const counts = orders
    ? STATUS_ORDER.reduce<Record<OrderStatus, number>>(
        (acc, s) => {
          acc[s] = orders.filter((o) => o.status === s).length
          return acc
        },
        { baru: 0, diproses: 0, selesai: 0, batal: 0 },
      )
    : { baru: 0, diproses: 0, selesai: 0, batal: 0 }

  const q = query.trim().toLowerCase()
  const visible = orders
    ? orders.filter((o) => {
        if (filter !== 'semua' && o.status !== filter) return false
        if (!q) return true
        return (
          `#${o.id}`.includes(q) ||
          (o.product_name ?? '').toLowerCase().includes(q) ||
          (o.warna_label ?? '').toLowerCase().includes(q) ||
          (o.ukuran_label ?? '').toLowerCase().includes(q) ||
          (o.catatan ?? '').toLowerCase().includes(q)
        )
      })
    : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* Kolom Utama */}
        <div className="space-y-4">
          {/* Header halaman + Tombol muat ulang */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-card p-5 shadow-xs">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Pesanan Masuk</h1>
              <p className="mt-1 text-sm text-gray-600">
                Daftar pesanan pelanggan beserta pratinjau mockup 3D dan rincian elemen sablon.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Muat ulang
            </button>
          </div>

          {/* Filter status + pencarian */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-card p-3.5 shadow-xs">
            <div className="flex flex-wrap gap-1.5">
              {(['semua', ...STATUS_ORDER] as Filter[]).map((f) => {
                const count = f === 'semua' ? (orders?.length ?? 0) : counts[f]
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      filter === f
                        ? 'bg-primary text-white shadow-xs'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200/70'
                    }`}
                  >
                    {f === 'semua' ? 'Semua' : STATUS_LABEL[f]}
                    {orders !== null && <span className="ml-1.5 text-xs opacity-80">({count})</span>}
                  </button>
                )
              })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari #ID, produk, warna..."
                className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Daftar pesanan */}
          {orders === null ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-card py-12 text-sm text-gray-500 shadow-xs">
              <Loader2 size={18} className="animate-spin" /> Memuat daftar pesanan...
            </div>
          ) : visible && visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-card p-10 text-center text-sm text-gray-500">
              {query
                ? 'Tidak ada pesanan yang cocok dengan pencarian.'
                : filter === 'semua'
                  ? 'Belum ada pesanan masuk.'
                  : `Belum ada pesanan dengan status ${STATUS_LABEL[filter].toLowerCase()}.`}
            </div>
          ) : (
            <ul className="space-y-3">
              {visible?.map((o) => {
                const front = mockupSrc(o.mockup_front)
                const priceText = formatTotal(o.total_price)
                const unit = unitLabelFor(o.ukuran_label)
                return (
                  <li
                    key={o.id}
                    className="rounded-xl border border-gray-200 bg-card p-4 shadow-xs transition hover:border-gray-300"
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      <button
                        type="button"
                        onClick={() => setOpenId(o.id)}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 transition hover:opacity-90"
                        title="Lihat detail pesanan"
                      >
                        {front ? (
                          <img src={front} alt={`Mockup #${o.id}`} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-gray-300">
                            <ImageOff size={22} />
                          </span>
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenId(o.id)}
                            className="text-base font-bold text-primary hover:underline"
                          >
                            #{o.id}
                          </button>
                          <Badge status={o.status} />
                          <span className="text-xs text-gray-500">{formatDate(o.created_at)}</span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {o.product_name ?? 'Produk tidak diketahui'} &middot;{' '}
                          {o.warna_label ?? o.design_warna ?? '-'} &middot; {o.ukuran_label ?? '-'} &middot;{' '}
                          {o.quantity} {unit}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                          <span>
                            {Number(o.logo_count)} logo &middot; {Number(o.text_count)} teks
                          </span>
                          {priceText && <span className="font-semibold text-gray-700">Estimasi: {priceText}</span>}
                          {o.whatsapp_contact && <span>WA: {o.whatsapp_contact}</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenId(o.id)}
                          className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary"
                        >
                          Detail
                        </button>
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => void remove(o)}
                            disabled={deleting === o.id}
                            aria-label={`Hapus pesanan ${o.id}`}
                            title="Hapus pesanan"
                            className="rounded-lg border border-transparent p-2 text-gray-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            {deleting === o.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Sidebar Kanan: Fungsi halaman & ringkasan status */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-gray-200 bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 text-gray-900">
              <Info size={18} className="text-primary" />
              <h2 className="text-base font-bold">Ringkasan</h2>
            </div>
            <p className="mt-2 rounded-lg bg-blue-50/80 px-3 py-2 text-xs leading-relaxed text-blue-900">
              Dialog detail terbuka setelah memilih tombol <strong>Detail</strong> pada kartu pesanan untuk melihat
              mockup, catatan, elemen sablon, dan mengubah status.
            </p>

            <div className="mt-4 border-t border-gray-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Ringkasan Status</h3>
              <dl className="mt-2.5 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-600">Total dimuat</dt>
                  <dd className="font-bold text-gray-900">{orders?.length ?? '-'}</dd>
                </div>
                {STATUS_ORDER.map((s) => (
                  <div key={s} className="flex items-center justify-between">
                    <dt>
                      <Badge status={s} />
                    </dt>
                    <dd className="font-semibold text-gray-800">{orders ? counts[s] : '-'}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
              {isOwner
                ? 'Peran Owner dapat mengubah status dan menghapus pesanan permanen.'
                : 'Peran Staff dapat melihat detail, mengunduh aset, dan mengubah status pesanan.'}
            </p>
          </div>
        </aside>
      </div>

      {openId !== null && (
        <OrderDetailDialog
          orderId={openId}
          isOwner={isOwner}
          onClose={() => setOpenId(null)}
          onChanged={() => void load()}
          onDeleted={(deletedId) => {
            setOrders((prev) => prev?.filter((o) => o.id !== deletedId) ?? null)
          }}
        />
      )}
    </div>
  )
}
