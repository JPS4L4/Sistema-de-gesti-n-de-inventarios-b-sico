import type { MovementType } from './hooks/useMovementHistory'
import type { NewProductData, Product } from './types'

export interface PlannedMovement {
  type: MovementType
  detail: string
}

const DATA_FIELDS = ['name', 'category', 'sku', 'supplier', 'price', 'imageUrl'] as const

/**
 * Decide qué movimientos registrar al guardar una edición en línea:
 * - "Datos editados" solo si cambia algún campo distinto del stock.
 * - Entrada/salida de stock con la diferencia, si el stock cambió.
 */
export function planEditMovements(
  product: Pick<Product, 'stock' | 'name' | 'category' | 'sku' | 'supplier' | 'price' | 'imageUrl'>,
  changes: Partial<NewProductData>
): PlannedMovement[] {
  const movements: PlannedMovement[] = []

  const dataChanged = DATA_FIELDS.some((field) => {
    if (!(field in changes)) return false
    return (changes[field] ?? '') !== (product[field] ?? '')
  })
  if (dataChanged) {
    movements.push({ type: 'update', detail: 'Datos del producto editados' })
  }

  const delta = (changes.stock ?? product.stock) - product.stock
  if (delta !== 0) {
    movements.push({
      type: delta > 0 ? 'stock_in' : 'stock_out',
      detail: `${delta > 0 ? '+' : ''}${delta} unidades`,
    })
  }

  return movements
}
