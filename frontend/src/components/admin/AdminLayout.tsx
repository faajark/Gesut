import { KeyRound, LogOut, ShieldCheck, ShoppingBag, Users } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-primary text-white shadow-xs'
      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
  }`

/** Kerangka halaman admin: tab navigasi sesuai hak akses, identitas pengguna, dan tombol keluar. */
export function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout().catch(() => {})
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 pr-2 sm:border-r sm:border-gray-200">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck size={18} />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold text-gray-900">Gesut2 Screen Printing</p>
                <p className="text-[11px] font-medium text-gray-500">Panel Admin</p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Navigasi admin">
              <NavLink to="/admin" end className={tabClass}>
                <ShoppingBag size={16} /> Pesanan
              </NavLink>
              {user?.role === 'owner' && (
                <NavLink to="/admin/pengguna" className={tabClass}>
                  <Users size={16} /> Pengguna
                </NavLink>
              )}
              <NavLink to="/admin/sandi" className={tabClass}>
                <KeyRound size={16} /> Kata sandi
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm">
              <span className="font-medium text-gray-800">{user?.displayName}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                  user?.role === 'owner'
                    ? 'bg-primary/10 text-primary'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {user?.role}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut size={15} /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="pb-12">
        <Outlet />
      </main>
    </div>
  )
}
