import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'

const inputCls =
  'w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-3.5 pr-10 text-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none'

export function AdminPassword() {
  const user = useAuthStore((s) => s.user)
  const refreshCsrf = useAuthStore((s) => s.refreshCsrf)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext] = useState(false)
  const [showAgain, setShowAgain] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setDone(false)

    if (next.length < 10) {
      setError('Kata sandi baru minimal 10 karakter.')
      return
    }
    if (new TextEncoder().encode(next).length > 72) {
      setError('Kata sandi baru maksimal 72 byte.')
      return
    }
    if (user?.username && next.toLowerCase().includes(user.username.toLowerCase())) {
      setError('Kata sandi baru tidak boleh memuat username.')
      return
    }
    if (/^(.)\1+$/.test(next)) {
      setError('Kata sandi baru terlalu mudah ditebak.')
      return
    }
    if (next === current) {
      setError('Kata sandi baru harus berbeda dari kata sandi saat ini.')
      return
    }
    if (next !== again) {
      setError('Kata sandi baru dan pengulangannya tidak sama.')
      return
    }

    setBusy(true)
    try {
      const r = await api.changePassword(current, next)
      refreshCsrf(r.csrf)
      setCurrent('')
      setNext('')
      setAgain('')
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengganti kata sandi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-gray-200 bg-card p-6 shadow-xs sm:p-8">
        {/* Header di dalam kartu sesuai wireframe */}
        <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-4 text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound size={20} />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Form ganti kata sandi</h1>
          <p className="mt-1 text-xs text-gray-600">
            Perangkat lain akan keluar secara otomatis setelah sandi diganti.
          </p>
        </div>

        <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-4">
          {/* Input kata sandi saat ini */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="pw-current">
              Kata sandi saat ini
            </label>
            <div className="relative mt-1.5">
              <input
                id="pw-current"
                type={showCurrent ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Masukkan kata sandi saat ini"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                className={inputCls}
              />
              <button
                type="button"
                aria-label={showCurrent ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Input kata sandi baru + petunjuk persyaratan */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="pw-new">
              Kata sandi baru
            </label>
            <div className="relative mt-1.5">
              <input
                id="pw-new"
                type={showNext ? 'text' : 'password'}
                required
                autoComplete="new-password"
                placeholder="Minimal 10 karakter"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className={inputCls}
              />
              <button
                type="button"
                aria-label={showNext ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShowNext((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
              >
                {showNext ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              Minimal 10 karakter (maks 72 byte), tidak memuat username
              {user?.username ? ` (${user.username})` : ''}, dan bukan pengulangan satu karakter.
            </p>
          </div>

          {/* Input ulang kata sandi baru */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="pw-again">
              Ulangi kata sandi baru
            </label>
            <div className="relative mt-1.5">
              <input
                id="pw-again"
                type={showAgain ? 'text' : 'password'}
                required
                autoComplete="new-password"
                placeholder="Ketik ulang kata sandi baru"
                value={again}
                onChange={(e) => setAgain(e.target.value)}
                className={inputCls}
              />
              <button
                type="button"
                aria-label={showAgain ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShowAgain((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
              >
                {showAgain ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Tombol simpan */}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-primary/90 disabled:opacity-60"
          >
            {busy && <Loader2 size={15} className="animate-spin" />} Simpan kata sandi
          </button>

          {/* Area pesan validasi / berhasil (ditampilkan bila diperlukan, sesuai wireframe) */}
          {error && (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </p>
          )}
          {done && (
            <p className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-sm text-green-800">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Kata sandi berhasil diganti. Semua sesi di perangkat lain telah dicabut.</span>
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
