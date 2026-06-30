import { useMemo, useState } from 'react'
import type { InventorySummary, NewProductData, Product } from '../types'
import { initialProducts } from '../data/initialInventory'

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
  const [products, setProducts] = useState<Product[]>(initialProducts)

  const summary = useMemo<InventorySummary>(() => {
    const totalValue = products.reduce((total, product) => total + product.price * product.stock, 0)
    const totalCount = products.reduce((total, product) => total + product.stock, 0)
    const lowStockCount = products.filter((product) => product.stock <= 5).length

    return {
      totalCount,
      totalValue,
      lowStockCount,
    }
  }, [products])

  function addProduct(data: NewProductData) {
    setProducts((current) => [createProduct(data), ...current])
  }

  function updateProduct(productId: string, changes: Partial<NewProductData>) {
    setProducts((current) =>
      current.map((product) => {
        if (product.id !== productId) return product

        return {
          ...product,
          ...changes,
          lastUpdated: todayLabel(),
        }
      }),
    )
  }

  function updateStock(productId: string, delta: number) {
    setProducts((current) =>
      current.map((product) => {
        if (product.id !== productId) return product

        const newStock = Math.max(product.stock + delta, 0)
        return {
          ...product,
          stock: newStock,
          lastUpdated: todayLabel(),
        }
      }),
    )
  }

  function restockProduct(productId: string) {
    updateStock(productId, 5)
  }

  function removeProduct(productId: string) {
    setProducts((current) => current.filter((product) => product.id !== productId))
  }

  return {
    products,
    summary,
    addProduct,
    updateProduct,
    updateStock,
    restockProduct,
    removeProduct,
  }
}
