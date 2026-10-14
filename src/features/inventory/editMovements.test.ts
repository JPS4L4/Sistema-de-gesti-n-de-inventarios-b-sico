import { describe, expect, it } from 'vitest'
import { planEditMovements } from './editMovements'

const product = {
  name: 'Laptop',
  category: 'Computadoras',
  sku: 'LAP-001',
  supplier: 'Acme',
  price: 1000,
  stock: 10,
  imageUrl: undefined,
}

describe('planEditMovements', () => {
  it('registra una entrada cuando el stock sube y nada más cambia', () => {
    expect(planEditMovements(product, { ...product, imageUrl: '', stock: 15 })).toEqual([
      { type: 'stock_in', detail: '+5 unidades' },
    ])
  })

  it('registra una salida cuando el stock baja', () => {
    expect(planEditMovements(product, { stock: 4 })).toEqual([
      { type: 'stock_out', detail: '-6 unidades' },
    ])
  })

  it('registra solo "Datos editados" si el stock no cambia', () => {
    expect(planEditMovements(product, { ...product, imageUrl: '', name: 'Laptop Pro' })).toEqual([
      { type: 'update', detail: 'Datos del producto editados' },
    ])
  })

  it('registra ambos si cambian el stock y otros campos', () => {
    expect(planEditMovements(product, { price: 900, stock: 12 })).toEqual([
      { type: 'update', detail: 'Datos del producto editados' },
      { type: 'stock_in', detail: '+2 unidades' },
    ])
  })

  it('no registra nada si no hay cambios', () => {
    expect(planEditMovements(product, { ...product, imageUrl: '' })).toEqual([])
  })
})
