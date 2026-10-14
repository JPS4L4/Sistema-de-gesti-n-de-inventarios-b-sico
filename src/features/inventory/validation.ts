import type { NewProductData, Product } from './types'

export type ProductField = 'name' | 'sku' | 'supplier' | 'price' | 'stock'
export type ProductErrors = Partial<Record<ProductField, string>>

interface ValidationContext {
  /** Todos los productos, para comprobar que el SKU sea único */
  products: Pick<Product, 'id' | 'sku'>[]
  /** Producto que se está editando (se ignora al comparar SKU) */
  currentId?: string
}

function isBlank(value: unknown) {
  return typeof value !== 'string' || value.trim() === ''
}

export function validateProduct(
  data: Partial<NewProductData>,
  { products, currentId }: ValidationContext
): ProductErrors {
  const errors: ProductErrors = {}

  if (isBlank(data.name)) errors.name = 'El nombre es obligatorio.'
  if (isBlank(data.supplier)) errors.supplier = 'El proveedor es obligatorio.'

  if (isBlank(data.sku)) {
    errors.sku = 'El SKU es obligatorio.'
  } else {
    const sku = data.sku!.trim().toLowerCase()
    const duplicated = products.some(
      (p) => p.id !== currentId && p.sku.trim().toLowerCase() === sku
    )
    if (duplicated) errors.sku = 'Ya existe un producto con este SKU.'
  }

  if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price < 0) {
    errors.price = 'El precio debe ser un número mayor o igual a 0.'
  }

  if (typeof data.stock !== 'number' || !Number.isInteger(data.stock) || data.stock < 0) {
    errors.stock = 'El stock debe ser un entero mayor o igual a 0.'
  }

  return errors
}

export function hasErrors(errors: ProductErrors) {
  return Object.keys(errors).length > 0
}
