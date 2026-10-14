import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../types'
import { fetchProducts } from '../data/initialInventory'
import { useInventory } from './useInventory'

vi.mock('../data/initialInventory', () => ({
  fetchProducts: vi.fn(),
}))

const STORAGE_KEY = 'inventory-products'

const sample: Product = {
  id: 'prod-001',
  name: 'Laptop',
  category: 'laptops',
  price: 1000,
  stock: 3,
  supplier: 'Acme',
  sku: 'LAP-001',
  lastUpdated: '2026-01-01',
}

describe('useInventory', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(fetchProducts).mockReset()
  })

  it('carga los productos desde la API cuando no hay datos guardados', async () => {
    vi.mocked(fetchProducts).mockResolvedValue([sample])

    const { result } = renderHook(() => useInventory())

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.products).toEqual([sample])
    expect(result.current.summary.totalCount).toBe(3)
  })

  it('usa localStorage y no llama a la API si hay datos guardados', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([sample]))

    const { result } = renderHook(() => useInventory())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(fetchProducts).not.toHaveBeenCalled()
    expect(result.current.products).toEqual([sample])
  })

  it('updateStock no baja de cero', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([sample]))
    const { result } = renderHook(() => useInventory())

    act(() => result.current.updateStock(sample.id, -10))

    expect(result.current.products[0].stock).toBe(0)
  })
})
