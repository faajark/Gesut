import { create } from 'zustand'
import { api, setCsrfToken, setUnauthorizedHandler, type AuthUser } from '../lib/api'

interface AuthState {
  user: AuthUser | null
  /** true selama pemulihan sesi awal (GET /api/auth/me) belum selesai */
  loading: boolean
  /** Pulihkan sesi dari cookie; dipanggil sekali saat panel admin dibuka. */
  restore: () => Promise<void>
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  /** Dipanggil setelah ganti sandi: server menerbitkan token CSRF baru. */
  refreshCsrf: (csrf: string) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,

  restore: async () => {
    try {
      const { user, csrf } = await api.me()
      setCsrfToken(csrf)
      set({ user, loading: false })
    } catch {
      setCsrfToken('')
      set({ user: null, loading: false })
    }
  },

  login: async (username, password) => {
    const { user, csrf } = await api.login(username, password)
    setCsrfToken(csrf)
    set({ user, loading: false })
  },

  logout: async () => {
    try {
      await api.logout()
    } finally {
      get().clear()
    }
  },

  refreshCsrf: (csrf) => setCsrfToken(csrf),

  clear: () => {
    setCsrfToken('')
    set({ user: null, loading: false })
  },
}))

// Sesi dicabut/kedaluwarsa di tengah pemakaian: kosongkan state, RequireAuth otomatis mengarahkan ke login.
setUnauthorizedHandler(() => useAuthStore.getState().clear())
