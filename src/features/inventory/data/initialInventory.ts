interface Product {
  id: string
  name: string
  category: string
  price: number
  stock: number
  supplier: string
  sku: string
  lastUpdated: string
}


export async function fetchProducts(): Promise<Product[]> {
  const techCategories = ['smartphones', 'laptops', 'tablets', 'mobile-accessories']

  const responses = await Promise.all(
    techCategories.map((cat) =>
      fetch(`https://dummyjson.com/products/category/${cat}?limit=5&select=title,price,stock,brand,category,sku`)
        .then((res) => res.json())
    )
  )

  const allItems = responses.flatMap((data) => data.products)

  return allItems.map((item: any) => ({
    id: `prod-${String(item.id).padStart(3, '0')}`,
    name: item.title,
    category: item.category,
    price: item.price,
    stock: item.stock,
    supplier: item.brand,
    sku: item.sku,
    lastUpdated: new Date().toISOString().split('T')[0],
  }))
}