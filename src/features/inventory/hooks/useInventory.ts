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

const STORAGE_KEY = 'inventory-products'

export function useInventory() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  // Solo se consulta la API si al montar no había datos guardados
  const [needsFetch] = useState(() => products.length === 0)
  const [isLoading, setIsLoading] = useState(needsFetch)
  const [error, setError] = useState<string | null>(null)

  // Sincronizar a localStorage en cada cambio
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  }, [products])

  // Cargar API solo si no hay datos guardados
  useEffect(() => {
    if (!needsFetch) return

    fetchProducts()
      .then(setProducts)
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setIsLoading(false))
  }, [needsFetch])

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

  // Útil para testing o botón "Resetear datos"
  function resetProducts() {
    localStorage.removeItem(STORAGE_KEY)
    setError(null)
    setIsLoading(true)
    fetchProducts()
      .then(setProducts)
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setIsLoading(false))
  }

  return {
    products,
    summary,
    isLoading,
    error,
    addProduct,
    updateProduct,
    updateStock,
    restockProduct,
    removeProduct,
    resetProducts, // opcional, útil para el demo
  }
}