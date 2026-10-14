import type { Product } from './types'

/** Categories offered when creating a product (existing ones are added on top) */
export const DEFAULT_CATEGORIES = ['Computadoras', 'Monitores', 'Redes', 'Periféricos', 'Almacenamiento']

export const LOW_STOCK_THRESHOLD = 5

export type StockLevel = 'out' | 'low' | 'ok'

const STOCK_LABELS: Record<StockLevel, string> = {
  out: 'Agotado',
  low: 'Stock bajo',
  ok: 'En stock',
}

export function stockLevel(stock: number): StockLevel {
  if (stock === 0) return 'out'
  return stock <= LOW_STOCK_THRESHOLD ? 'low' : 'ok'
}

export function stockLabel(stock: number): string {
  return STOCK_LABELS[stockLevel(stock)]
}

export function formatMoney(value: number): string {
  return `$${value.toLocaleString('es-CO', { maximumFractionDigits: 2 })}`
}

/** "mobile-accessories" -> "Mobile accessories" */
export function categoryLabel(category: string): string {
  const text = category.replace(/-/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Default categories plus any category already used by a product */
export function categoryOptions(products: Pick<Product, 'category'>[], extra?: string): string[] {
  const set = new Set([...DEFAULT_CATEGORIES, ...products.map((p) => p.category)])
  if (extra) set.add(extra)
  return [...set]
}
