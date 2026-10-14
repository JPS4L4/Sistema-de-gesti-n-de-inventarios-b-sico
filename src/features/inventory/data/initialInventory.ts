import type { Product } from '../types'

/** Forma del producto devuelto por dummyjson.com */
interface ApiProduct {
  id: number
  title: string
  category: string
  price: number
  stock: number
  brand: string
  sku: string
  thumbnail?: string
}

export async function fetchProducts(): Promise<Product[]> {
  const techCategories = ['smartphones', 'laptops', 'tablets', 'mobile-accessories']

  const responses = await Promise.all(
    techCategories.map((cat) =>
      fetch(`https://dummyjson.com/products/category/${cat}?limit=5&select=title,price,stock,brand,category,sku,thumbnail`)
        .then((res) => res.json() as Promise<{ products: ApiProduct[] }>)
    )
  )

  const allItems = responses.flatMap((data) => data.products)

  return allItems.map((item) => ({
    id: `prod-${String(item.id).padStart(3, '0')}`,
    name: item.title,
    category: item.category,
    price: item.price,
    stock: item.stock,
    supplier: item.brand,
    sku: item.sku,
    imageUrl: item.thumbnail,
    lastUpdated: new Date().toISOString().split('T')[0],
  }))
}