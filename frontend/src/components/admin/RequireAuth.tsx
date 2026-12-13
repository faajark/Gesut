import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../../lib/api'
import { useAuthStore } from '../../store/authStore'

/**
 * Guard sisi klien hanya demi kenyamanan (pengalihan). Penegakan hak akses
 * yang sebenarnya selalu di backend.
 */
export function RequireAuth({ role }: { role?: Role }) {
  const user = useAuthStore((s) => s.user)
  const loading = useAuthStore((s) => s.loading)
  const restore = useAuthStore((s) => s.restore)
  const location = useLocation()

  useEffect(() => {
    if (loading) void restore()
  }, [loading, restore])

  if (loading) {
    return (
      <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-10 text-sm text-gray-500">
        <Loader2 size={16} className="animate-spin" /> Memeriksa sesi
      </p>
    )
  }
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Akses ditolak</h1>
        <p className="mt-2 text-sm text-gray-600">Halaman ini hanya untuk peran {role}.</p>
      </div>
    )
  }
  return <Outlet />
}
