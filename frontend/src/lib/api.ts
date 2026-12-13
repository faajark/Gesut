import { API_URL } from './config'

const BASE = API_URL

export type Role = 'owner' | 'staff'

export interface AuthUser {
  id: number
  username: string
  displayName: string
  role: Role
}

export interface ApiUser extends AuthUser {
  isActive: boolean
  isLocked: boolean
  lastLoginAt: string | null
  createdAt: string
}

export interface ApiColor {
  value: string
  label: string
}

export interface ApiProduct {
  id: number
  name: string
  type: string
  description: string | null
  model_file: string | null
  image_url: string | null
  colors: ApiColor[]
  sizes: ApiColor[]
}

export type OrderStatus = 'baru' | 'diproses' | 'selesai' | 'batal'

/** Baris pesanan pada daftar admin (GET /api/orders). */
export interface ApiOrder {
  id: number
  design_id: number | null
  quantity: number
  ukuran_label: string | null
  warna_label: string | null
  finishing: string | null
  catatan: string | null
  total_price: string | number | null
  status: OrderStatus
  whatsapp_contact: string | null
  created_at: string
  product_id: number | null
  product_name: string | null
  product_type: string | null
  design_warna: string | null
  mockup_front: string | null
  mockup_back: string | null
  logo_count: number | string
  text_count: number | string
}

/** Elemen desain pada detail pesanan. */
export interface ApiOrderElement {
  id: number
  type: 'logo' | 'text'
  side: 'front' | 'back'
  content: string | null
  color: string | null
  pos_x: string | number
  pos_y: string | number
  skala: string | number
  rotasi: string | number
}

export interface ApiOrderDetail extends ApiOrder {
  elements: ApiOrderElement[]
}

/** Token CSRF sesi admin; diisi authStore setelah login / pemulihan sesi. */
let csrfToken = ''
export const setCsrfToken = (token: string) => {
  csrfToken = token
}

/** Dipanggil saat server menjawab 401 pada rute admin (sesi habis/dicabut). */
let onUnauthorized: (() => void) | null = null
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}, opts: { silent401?: boolean } = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (method !== 'GET' && method !== 'HEAD' && csrfToken) headers.set('X-CSRF-Token', csrfToken)

  const res = await fetch(`${BASE}${path}`, { ...init, headers, credentials: 'include' })
  if (!res.ok) {
    let message = `Permintaan gagal (${res.status})`
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      /* abaikan */
    }
    if (res.status === 401 && !opts.silent401) onUnauthorized?.()
    throw new ApiError(message, res.status)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  products: () => request<ApiProduct[]>('/api/products'),
  createDesign: (form: FormData) =>
    request<{ id: number; mockup_front: string | null; mockup_back: string | null }>('/api/designs', {
      method: 'POST',
      body: form,
    }),
  createOrder: (body: Record<string, unknown>) => request<{ id: number }>('/api/orders', json('POST', body)),

  // --- auth ---
  login: (username: string, password: string) =>
    request<{ user: AuthUser; csrf: string }>('/api/auth/login', json('POST', { username, password }), {
      silent401: true,
    }),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }, { silent401: true }),
  me: () => request<{ user: AuthUser; csrf: string }>('/api/auth/me', {}, { silent401: true }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true; csrf: string }>('/api/auth/password', json('POST', { currentPassword, newPassword })),

  // --- pesanan (admin) ---
  orders: (status?: OrderStatus) => request<ApiOrder[]>(`/api/orders${status ? `?status=${status}` : ''}`),
  order: (id: number) => request<ApiOrderDetail>(`/api/orders/${id}`),
  updateOrderStatus: (id: number, status: OrderStatus) =>
    request<{ id: number; status: OrderStatus }>(`/api/orders/${id}/status`, json('PATCH', { status })),
  deleteOrder: (id: number) => request<void>(`/api/orders/${id}`, { method: 'DELETE' }),

  /** Logo pelanggan hanya bisa dibuka admin login; diunduh sebagai blob lalu dibuat object URL. */
  logoBlob: async (name: string): Promise<Blob> => {
    const res = await fetch(`${BASE}/api/admin/logos/${encodeURIComponent(name)}`, { credentials: 'include' })
    if (res.status === 401) onUnauthorized?.()
    if (!res.ok) throw new ApiError('Logo tidak dapat dimuat', res.status)
    return res.blob()
  },

  // --- pengguna (owner) ---
  users: () => request<ApiUser[]>('/api/users'),
  createUser: (body: { username: string; displayName: string; password: string; role: Role }) =>
    request<ApiUser>('/api/users', json('POST', body)),
  updateUser: (id: number, body: { displayName?: string; role?: Role; isActive?: boolean; unlock?: boolean }) =>
    request<ApiUser>(`/api/users/${id}`, json('PATCH', body)),
  resetPassword: (id: number, password: string) =>
    request<{ ok: true; ownSessionRevoked: boolean }>(`/api/users/${id}/reset-password`, json('POST', { password })),
}