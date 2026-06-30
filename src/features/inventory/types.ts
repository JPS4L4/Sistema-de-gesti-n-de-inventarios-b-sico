export interface Product {
  id: string
  name: string
  category: string
  price: number
  stock: number
  supplier: string
  sku: string
  imageUrl?: string
  lastUpdated: string
}

export interface InventorySummary {
  totalCount: number
  totalValue: number
  lowStockCount: number
}

export interface NewProductData {
  name: string
  category: string
  sku: string
  supplier: string
  price: number
  stock: number
  imageUrl?: string
}
