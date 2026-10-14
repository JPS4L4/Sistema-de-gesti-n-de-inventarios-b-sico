import { describe, expect, it } from 'vitest'
import type { NewProductData } from './types'
import { hasErrors, validateProduct } from './validation'

const valid: NewProductData = {
  name: 'Laptop',
  category: 'Computadoras',
  sku: 'LAP-001',
  supplier: 'Acme',
  price: 100,
  stock: 5,
}

const products = [
  { id: 'a', sku: 'LAP-001' },
  { id: 'b', sku: 'MON-002' },
]

describe('validateProduct', () => {
  it('acepta un producto válido con SKU nuevo', () => {
    const errors = validateProduct({ ...valid, sku: 'NEW-1' }, { products })
    expect(errors).toEqual({})
    expect(hasErrors(errors)).toBe(false)
  })

  it.each(['name', 'sku', 'supplier'] as const)('%s es obligatorio (también solo espacios)', (field) => {
    expect(validateProduct({ ...valid, [field]: '' }, { products: [] })[field]).toBeDefined()
    expect(validateProduct({ ...valid, [field]: '   ' }, { products: [] })[field]).toBeDefined()
  })

  it('rechaza precios negativos, NaN e infinitos; acepta 0', () => {
    expect(validateProduct({ ...valid, price: -1 }, { products: [] }).price).toBeDefined()
    expect(validateProduct({ ...valid, price: NaN }, { products: [] }).price).toBeDefined()
    expect(validateProduct({ ...valid, price: Infinity }, { products: [] }).price).toBeDefined()
    expect(validateProduct({ ...valid, price: 0 }, { products: [] }).price).toBeUndefined()
  })

  it('rechaza stock negativo, decimal o NaN; acepta 0', () => {
    expect(validateProduct({ ...valid, stock: -1 }, { products: [] }).stock).toBeDefined()
    expect(validateProduct({ ...valid, stock: 1.5 }, { products: [] }).stock).toBeDefined()
    expect(validateProduct({ ...valid, stock: NaN }, { products: [] }).stock).toBeDefined()
    expect(validateProduct({ ...valid, stock: 0 }, { products: [] }).stock).toBeUndefined()
  })

  it('rechaza SKU duplicado ignorando mayúsculas y espacios', () => {
    expect(validateProduct({ ...valid, sku: ' lap-001 ' }, { products }).sku).toBeDefined()
  })

  it('permite conservar el SKU propio al editar', () => {
    expect(validateProduct({ ...valid, sku: 'LAP-001' }, { products, currentId: 'a' }).sku).toBeUndefined()
    expect(validateProduct({ ...valid, sku: 'MON-002' }, { products, currentId: 'a' }).sku).toBeDefined()
  })

  it('trata campos ausentes como inválidos', () => {
    const errors = validateProduct({}, { products: [] })
    expect(Object.keys(errors).sort()).toEqual(['name', 'price', 'sku', 'stock', 'supplier'])
  })
})
