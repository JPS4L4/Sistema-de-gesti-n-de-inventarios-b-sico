import { AlertTriangle, ArrowLeftRight, Boxes, CircleDollarSign, Layers, PackageCheck } from 'lucide-react'
import { KpiCard } from '../../../components/ui/KpiCard'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Movement } from '../hooks/useMovementHistory'
import { MOVEMENT_ICON } from '../movementMeta'
import { formatMoney, stockLabel, stockLevel } from '../productMeta'
import type { InventorySummary, Product } from '../types'

interface HomePageProps {
  products: Product[]
  summary: InventorySummary
  movements: Movement[]
  movementLabels: Record<Movement['type'], string>
  timeAgo: (date: Date) => string
}

export function HomePage({ products, summary, movements, movementLabels, timeAgo }: HomePageProps) {
  const lowStock = products
    .filter((p) => stockLevel(p.stock) !== 'ok')
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6)
  const recent = movements.slice(0, 6)

  return (
    <>
      <PageHeader
        title="Inicio"
        description="Resumen del estado del inventario."
        actions={
          <a className="btn" href="#/informes">
            Ver informes
          </a>
        }
      />

      <section className="kpi-grid" aria-label="Indicadores">
        <KpiCard label="Productos" value={products.length.toLocaleString('es-CO')} icon={Boxes} />
        <KpiCard label="Unidades en stock" value={summary.totalCount.toLocaleString('es-CO')} icon={Layers} />
        <KpiCard label="Valor del inventario" value={formatMoney(summary.totalValue)} icon={CircleDollarSign} />
        <KpiCard
          label="Con stock bajo"
          value={String(summary.lowStockCount)}
          icon={AlertTriangle}
          tone={summary.lowStockCount > 0 ? 'warning' : 'default'}
        />
      </section>

      <div className="panel-grid">
        <section className="card panel" aria-labelledby="home-low-stock">
          <div className="panel__head">
            <h2 id="home-low-stock">Stock bajo</h2>
            <a href="#/productos">Ver productos</a>
          </div>
          {lowStock.length === 0 ? (
            <div className="empty empty--compact">
              <span className="empty__icon">
                <PackageCheck size={20} aria-hidden="true" />
              </span>
              <p>Todos los productos tienen stock suficiente.</p>
            </div>
          ) : (
            <ul className="list">
              {lowStock.map((p) => (
                <li key={p.id} className="list__row">
                  <div className="list__main">
                    <span className="list__title">{p.name}</span>
                    <span className="list__meta mono">{p.sku}</span>
                  </div>
                  <span className={`badge ${stockLevel(p.stock) === 'out' ? 'badge--danger' : 'badge--warning'}`}>
                    {stockLabel(p.stock)}
                  </span>
                  <span className="list__value mono">{p.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card panel" aria-labelledby="home-recent">
          <div className="panel__head">
            <h2 id="home-recent">Movimientos recientes</h2>
            <a href="#/movimientos">Ver todos</a>
          </div>
          {recent.length === 0 ? (
            <div className="empty empty--compact">
              <span className="empty__icon">
                <ArrowLeftRight size={20} aria-hidden="true" />
              </span>
              <p>Los cambios de stock aparecerán aquí.</p>
            </div>
          ) : (
            <ul className="list">
              {recent.map((m) => {
                const Icon = MOVEMENT_ICON[m.type]
                return (
                  <li key={m.id} className="list__row">
                    <span className="list__icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <div className="list__main">
                      <span className="list__title">{m.productName}</span>
                      <span className="list__meta">
                        {movementLabels[m.type]}: {m.description}
                      </span>
                    </div>
                    <span className="list__meta">{timeAgo(m.timestamp)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
