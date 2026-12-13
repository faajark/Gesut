import { useEffect } from 'react'
import { api, type ApiProduct } from './api'
import { PRODUCTS } from './products'
import type { Product, ProductType } from '../types'
import { useDesignStore } from '../store/designStore'

function toProduct(apiProduct: ApiProduct, fallback: Product): Product {
  const apiColors = apiProduct.colors.map((c) => ({ name: c.label, hex: c.value }))
  // Gabungkan warna bawaan produk (fallback) yang belum ada di database agar opsi baru tetap tampil
  const mergedColors =
    apiProduct.type === 'hd'
      ? fallback.colors
      : apiColors.length > 0
        ? [
            ...apiColors,
            ...fallback.colors.filter(
              (fc) => !apiColors.some((ac) => ac.hex.toLowerCase() === fc.hex.toLowerCase()),
            ),
          ]
        : fallback.colors
  return {
    ...fallback,
    name: apiProduct.name,
    description: apiProduct.description ?? fallback.description,
    modelFile: apiProduct.model_file ?? fallback.modelFile,
    colors: mergedColors,
    sizes: fallback.sizes,
  }
}

/**
 * Memuat katalog produk dari API ke store (dipanggil sekali di App).
 * Gagal (backend mati) -> pakai data statis dan catat pesannya di store.
 */
export function useProducts() {
  const setProducts = useDesignStore((s) => s.setProducts)
  const setProductIds = useDesignStore((s) => s.setProductIds)
  const setCatalogError = useDesignStore((s) => s.setCatalogError)

  useEffect(() => {
    let cancelled = false
    api
      .products()
      .then((list) => {
        if (cancelled) return
        const next: Record<ProductType, Product> = { ...PRODUCTS }
        const ids: Record<string, number> = {}
        for (const apiProduct of list) {
          const fallback = PRODUCTS[apiProduct.type as ProductType]
          if (!fallback) continue
          next[apiProduct.type as ProductType] = toProduct(apiProduct, fallback)
          ids[apiProduct.type] = apiProduct.id
        }
        setProducts(next)
        setProductIds(ids)
        setCatalogError(null)
      })
      .catch((err: Error) => {
        if (!cancelled) setCatalogError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [setProducts, setProductIds, setCatalogError])
}
