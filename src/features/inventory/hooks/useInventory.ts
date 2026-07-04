import { useEffect, useMemo, useState } from 'react'
import type { InventorySummary, NewProductData, Product } from '../types'
import { fetchProducts } from '../data/initialInventory'

function createProduct(data: NewProductData): Product {
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `prod-${Date.now()}`

  return {
    id,
    ...data,
    lastUpdated: new Date().toISOString().slice(0, 10),
  }
}

function todayLabel() {
  return new Date().toISOString().slice(0, 10)
}

export function useInventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setIsLoading(false))
  }, [])

  const summary = useMemo<InventorySummary>(() => {
    const totalValue = products.reduce((total, p) => total + p.price * p.stock, 0)
    const totalCount = products.reduce((total, p) => total + p.stock, 0)
    const lowStockCount = products.filter((p) => p.stock <= 5).length
    return { totalCount, totalValue, lowStockCount }
  }, [products])

  function addProduct(data: NewProductData) {
    setProducts((current) => [createProduct(data), ...current])
  }

  function updateProduct(productId: string, changes: Partial<NewProductData>) {
    setProducts((current) =>
      current.map((product) =>
        product.id !== productId
          ? product
          : { ...product, ...changes, lastUpdated: todayLabel() }
      )
    )
  }

  function updateStock(productId: string, delta: number) {
    setProducts((current) =>
      current.map((product) => {
        if (product.id !== productId) return product
        return {
          ...product,
          stock: Math.max(product.stock + delta, 0),
          lastUpdated: todayLabel(),
        }
      })
    )
  }

  function restockProduct(productId: string) {
    updateStock(productId, 5)
  }

  function removeProduct(productId: string) {
    setProducts((current) => current.filter((p) => p.id !== productId))
  }

  return {
    products,
    summary,
    isLoading,   // <-- nuevo
    error,       // <-- nuevo
    addProduct,
    updateProduct,
    updateStock,
    restockProduct,
    removeProduct,
  }
}