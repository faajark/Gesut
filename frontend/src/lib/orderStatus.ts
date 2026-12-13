import type { OrderStatus } from './api'

export const STATUS_ORDER: OrderStatus[] = ['baru', 'diproses', 'selesai', 'batal']

export const STATUS_LABEL: Record<OrderStatus, string> = {
  baru: 'Baru',
  diproses: 'Diproses',
  selesai: 'Selesai',
  batal: 'Batal',
}

/** Kelas warna badge status, dipakai di panel admin. */
export const STATUS_CLASS: Record<OrderStatus, string> = {
  baru: 'bg-blue-100 text-blue-800',
  diproses: 'bg-amber-100 text-amber-800',
  selesai: 'bg-green-100 text-green-800',
  batal: 'bg-gray-200 text-gray-700',
}

const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : DATE_FORMAT.format(date)
}
