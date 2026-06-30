import type { InventorySummary } from '../types'

interface InventoryStatsProps {
  summary: InventorySummary
}

export function InventoryStats({ summary }: InventoryStatsProps) {
  return (
    <section className="inventory-stats">
      <article className="inventory-card">
        <strong>Total de ítems</strong>
        <p>{summary.totalCount}</p>
      </article>
      <article className="inventory-card">
        <strong>Valor total</strong>
        <p>${summary.totalValue.toLocaleString()}</p>
      </article>
      <article className="inventory-card low-stock-card">
        <strong>Artículos con stock bajo</strong>
        <p>{summary.lowStockCount}</p>
      </article>
    </section>
  )
}
