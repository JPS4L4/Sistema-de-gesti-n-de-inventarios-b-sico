import type { Product } from '../types'

function escapeCSV(value: string | number): string {
  const str = String(value)
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str.replace(/"/g, '""')}"`
    : str
}

export function useExportCSV() {
  function exportProducts(products: Product[]) {
    const headers = ['ID', 'Nombre', 'Categoría', 'SKU', 'Proveedor', 'Precio', 'Stock', 'Valor total', 'Estado', 'Última actualización']

    const rows = products.map((p) => {
      const status = p.stock === 0 ? 'Agotado' : p.stock <= 5 ? 'Stock bajo' : 'En stock'
      return [
        p.id,
        p.name,
        p.category,
        p.sku,
        p.supplier,
        p.price,
        p.stock,
        p.price * p.stock,
        status,
        p.lastUpdated,
      ].map(escapeCSV).join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href     = url
    link.download = `inventario_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()

    URL.revokeObjectURL(url)
  }

  return { exportProducts }
}