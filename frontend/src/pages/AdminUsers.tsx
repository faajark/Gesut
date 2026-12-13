import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Plus,
  Unlock,
  UserCheck,
  UserX,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api, type ApiUser, type Role } from '../lib/api'
import { formatDate } from '../lib/orderStatus'
import { useAuthStore } from '../store/authStore'

const inputCls =
  'mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none'

function validatePasswordClient(pw: string, username: string): string | null {
  if (pw.length < 10) return 'Kata sandi minimal 10 karakter.'
  if (new TextEncoder().encode(pw).length > 72) return 'Kata sandi maksimal 72 byte.'
  if (username && pw.toLowerCase().includes(username.trim().toLowerCase())) {
    return 'Kata sandi tidak boleh memuat username.'
  }
  if (/^(.)\1+$/.test(pw)) return 'Kata sandi terlalu mudah ditebak.'
  return null
}

function CreateUserForm({ onCreated }: { onCreated: (username: string) => void }) {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [role, setRole] = useState<Role>('staff')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    const normalizedUser = username.trim().toLowerCase()
    const pwErr = validatePasswordClient(password, normalizedUser)
    if (pwErr) {
      setError(pwErr)
      return
    }
    setBusy(true)
    try {
      const created = await api.createUser({
        username: normalizedUser,
        displayName: displayName.trim(),
        password,
        role,
      })
      setUsername('')
      setDisplayName('')
      setPassword('')
      setRole('staff')
      setSuccess(`Pengguna @${created.username} (${created.role}) berhasil dibuat.`)
      onCreated(created.username)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pengguna.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="rounded-xl border border-gray-200 bg-card p-5 shadow-xs sm:p-6"
    >
      <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
        <Plus size={18} className="text-primary" /> Tambah Pengguna
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {/* Baris 1 Kiri: Username */}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="new-username">
            Username
          </label>
          <input
            id="new-username"
            required
            autoCapitalize="none"
            spellCheck={false}
            autoComplete="off"
            placeholder="mis. kasir.satu"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputCls}
          />
          <span className="mt-1 block text-xs text-gray-500">
            3–30 karakter: huruf kecil, angka, titik, garis bawah, atau strip.
          </span>
        </div>

        {/* Baris 1 Kanan: Nama tampilan */}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="new-display-name">
            Nama tampilan
          </label>
          <input
            id="new-display-name"
            required
            placeholder="mis. Budi Santoso"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Baris 2 Kiri: Kata sandi awal + petunjuk persyaratan */}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="new-password">
            Kata sandi awal
          </label>
          <div className="relative mt-1.5">
            <input
              id="new-password"
              required
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimal 10 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-3.5 pr-10 text-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            <button
              type="button"
              aria-label={showPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <span className="mt-1 block text-xs text-gray-500">
            Minimal 10 karakter, maks 72 byte, tidak memuat username, bukan 1 karakter berulang.
          </span>
        </div>

        {/* Baris 2 Kanan: Pilihan peran */}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="new-role">
            Peran pengguna
          </label>
          <select
            id="new-role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className={inputCls}
          >
            <option value="staff">Staff (lihat pesanan, ubah status)</option>
            <option value="owner">Owner (semua akses, kelola pengguna, hapus pesanan)</option>
          </select>
        </div>

        {/* Baris 3 Kiri: Tombol buat pengguna */}
        <div className="flex items-center">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Buat pengguna
          </button>
        </div>

        {/* Baris 3 Kanan: Area pesan validasi / berhasil */}
        <div className="flex items-center">
          {error ? (
            <p
              role="alert"
              className="flex w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </p>
          ) : success ? (
            <p className="flex w-full items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2 text-sm text-green-800">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{success}</span>
            </p>
          ) : (
            <p className="w-full rounded-lg border border-dashed border-gray-200 bg-gray-50/70 px-3.5 py-2 text-xs text-gray-400">
              Area pesan validasi / hasil pembuatan akun akan tampil di sini.
            </p>
          )}
        </div>
      </div>
    </form>
  )
}

interface ResetModalProps {
  user: ApiUser
  onClose: () => void
  onSubmit: (password: string) => Promise<void>
}

function ResetPasswordDialog({ user, onClose, onSubmit }: ResetModalProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, busy])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('Kata sandi baru dan konfirmasinya tidak sama.')
      return
    }
    const problem = validatePasswordClient(password, user.username)
    if (problem) {
      setError(problem)
      return
    }
    setBusy(true)
    try {
      await onSubmit(password)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-pw-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-card p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="reset-pw-title" className="text-lg font-bold text-gray-900">
              Atur ulang kata sandi
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Akun <span className="font-semibold">@{user.username}</span> ({user.displayName}). Semua sesi lamanya akan
              otomatis dicabut.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => void submit(e)} className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="reset-pw-input">
              Kata sandi baru
            </label>
            <div className="relative mt-1">
              <input
                id="reset-pw-input"
                type={showPw ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2 pl-3.5 pr-10 text-sm focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <span className="mt-1 block text-xs text-gray-500">
              Minimal 10 karakter, tidak memuat username.
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="reset-pw-confirm">
              Ulangi kata sandi baru
            </label>
            <input
              id="reset-pw-confirm"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputCls}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
            >
              {busy && <Loader2 size={14} className="animate-spin" />} Simpan sandi baru
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function AdminUsers() {
  const me = useAuthStore((s) => s.user)
  const clear = useAuthStore((s) => s.clear)
  const [users, setUsers] = useState<ApiUser[] | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionNotice, setActionNotice] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [resetTarget, setResetTarget] = useState<ApiUser | null>(null)

  const load = useCallback(async () => {
    try {
      setUsers(await api.users())
      setActionError(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memuat pengguna.')
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const act = async (u: ApiUser, fn: () => Promise<unknown>, okMessage: string) => {
    setBusyId(u.id)
    setActionError(null)
    setActionNotice(null)
    try {
      await fn()
      await load()
      setActionNotice(okMessage)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tindakan gagal.'
      setActionError(msg)
      throw err
    } finally {
      setBusyId(null)
    }
  }

  const toggleActive = (u: ApiUser) => {
    const msg = u.isActive
      ? `Nonaktifkan @${u.username}? Sesi login aktifnya langsung dicabut.`
      : `Aktifkan kembali @${u.username}?`
    if (!window.confirm(msg)) return
    void act(
      u,
      () => api.updateUser(u.id, { isActive: !u.isActive }),
      `Akun @${u.username} berhasil ${u.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
    ).catch(() => {})
  }

  const changeRole = (u: ApiUser, role: Role) => {
    if (role === u.role) return
    if (!window.confirm(`Ubah peran @${u.username} menjadi ${role}?`)) return
    void act(
      u,
      () => api.updateUser(u.id, { role }),
      `Peran @${u.username} diubah menjadi ${role}. Sesi lamanya dicabut.`,
    ).catch(() => {})
  }

  const unlockUser = (u: ApiUser) => {
    void act(
      u,
      () => api.updateUser(u.id, { unlock: true }),
      `Kunci login sementara untuk @${u.username} berhasil dibuka.`,
    ).catch(() => {})
  }

  const activeCount = users ? users.filter((u) => u.isActive).length : 0

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6">
      {/* 1. Judul halaman dan keterangan pengelolaan akun */}
      <div className="rounded-xl border border-gray-200 bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengguna Admin</h1>
            <p className="mt-1 text-sm text-gray-600">
              Kelola akun pengelola PlasticLove. Akun dinonaktifkan—tidak dihapus—agar jejak tindakannya pada log audit
              tetap utuh.
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Akses Khusus Owner
          </span>
        </div>
      </div>

      {/* 2. Form tambah pengguna */}
      <CreateUserForm
        onCreated={() => {
          void load()
        }}
      />

      {/* 3. Header Daftar pengguna */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-card px-5 py-3.5 shadow-xs">
        <h2 className="text-base font-bold text-gray-900">Daftar Pengguna</h2>
        {users !== null && (
          <span className="text-xs font-medium text-gray-500">
            {activeCount} aktif dari {users.length} total akun
          </span>
        )}
      </div>

      {/* 4. Baris pengguna berulang */}
      {users === null ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-card py-12 text-sm text-gray-500 shadow-xs">
          <Loader2 size={18} className="animate-spin" /> Memuat daftar pengguna...
        </div>
      ) : (
        <ul className="space-y-3">
          {users.map((u) => {
            const self = u.id === me?.id
            return (
              <li
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-card p-4 shadow-xs transition hover:border-gray-300 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-gray-900">{u.displayName}</p>
                    <span className="text-sm text-gray-500">@{u.username}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                        u.role === 'owner' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {u.role}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        u.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {u.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                    {u.isLocked && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        Terkunci sementara
                      </span>
                    )}
                    {self && (
                      <span className="rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        Anda
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Login terakhir: {u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Belum pernah'} &middot; Dibuat:{' '}
                    {formatDate(u.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Peran ${u.username}`}
                    value={u.role}
                    disabled={busyId === u.id || self}
                    onChange={(e) => changeRole(u, e.target.value as Role)}
                    className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="staff">Staff</option>
                    <option value="owner">Owner</option>
                  </select>

                  {u.isLocked && (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => unlockUser(u)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-60"
                    >
                      <Unlock size={14} /> Buka kunci
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => setResetTarget(u)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                  >
                    <KeyRound size={14} /> Atur ulang sandi
                  </button>

                  <button
                    type="button"
                    disabled={busyId === u.id || self}
                    title={self ? 'Anda tidak dapat menonaktifkan akun sendiri' : undefined}
                    onClick={() => toggleActive(u)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      u.isActive
                        ? 'border-gray-300 bg-white text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700'
                        : 'border-green-300 bg-green-50 text-green-800 hover:bg-green-100'
                    }`}
                  >
                    {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                    {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* 5. Area notifikasi tindakan akun (bagian bawah sesuai wireframe) */}
      <div className="rounded-xl border border-gray-200 bg-card p-4 shadow-xs">
        {actionError ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{actionError}</span>
          </p>
        ) : actionNotice ? (
          <p className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-sm text-green-800">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{actionNotice}</span>
          </p>
        ) : (
          <p className="text-center text-xs text-gray-400">
            Area notifikasi tindakan akun (perubahan peran, reset sandi, aktif/nonaktif, dan buka kunci).
          </p>
        )}
      </div>

      {resetTarget && (
        <ResetPasswordDialog
          user={resetTarget}
          onClose={() => setResetTarget(null)}
          onSubmit={async (pw) => {
            await act(
              resetTarget,
              async () => {
                const r = await api.resetPassword(resetTarget.id, pw)
                if (r.ownSessionRevoked) clear()
              },
              `Kata sandi @${resetTarget.username} diatur ulang. Semua sesi lamanya dicabut.`,
            )
          }}
        />
      )}
    </div>
  )
}
