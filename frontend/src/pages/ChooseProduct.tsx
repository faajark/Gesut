import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRODUCT_LIST } from '../lib/products'
import { useDesignStore } from '../store/designStore'

/** Langkah pertama sebelum masuk editor: pelanggan memilih jenis plastik. */
export function ChooseProduct() {
  const products = useDesignStore((s) => s.products)
  const list = PRODUCT_LIST.map((p) => products[p.type] ?? p)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold md:text-3xl">Pilih jenis plastik</h1>
      <p className="mt-2 max-w-2xl text-gray-600">
        Pilih jenis plastik yang ingin didesain. Warna dan ukuran bisa diubah lagi di halaman berikutnya.
      </p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {list.map((p) => (
          <li key={p.type}>
            <Link
              to={`/desain/${p.type}`}
              className="flex h-full flex-col rounded-xl bg-card p-5 shadow-sm transition hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-primary">{p.name}</h2>
              <p className="mt-1 flex-1 text-sm text-gray-600">{p.description}</p>
              <p className="mt-3 text-xs text-gray-500">Ukuran: {p.sizes.map((s) => s.label).join(', ')}</p>
              <div className="mt-2 flex gap-1.5">
                {p.colors.map((c) => (
                  <span
                    key={c.hex}
                    title={c.name}
                    className="h-5 w-5 rounded-full border border-gray-300"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                Mulai desain <ArrowRight size={16} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
