import { useMemo, useState } from 'react'
import { InventoryForm } from './InventoryForm'
import { InventoryStats } from './InventoryStats'
import { InventoryTable } from './InventoryTable'
import { useInventory } from '../hooks/useInventory'

type ViewMode = 'home' | 'dashboard' | 'analytics'

export function InventoryDashboard() {
  const { products, summary, isLoading, error, addProduct, updateProduct, updateStock, removeProduct } = useInventory()
  const [activeView, setActiveView] = useState<ViewMode>('home')

  const recentProducts = products.slice(0, 4)
  const lowStockProducts = products.filter((product) => product.stock <= 5)

  const categoryData = useMemo(() => {
    const grouped = products.reduce<Record<string, { name: string; count: number; value: number; stock: number }>>((acc, product) => {
      if (!acc[product.category]) {
        acc[product.category] = {
          name: product.category,
          count: 0,
          value: 0,
          stock: 0,
        }
      }

      acc[product.category].count += 1
      acc[product.category].value += product.price * product.stock
      acc[product.category].stock += product.stock

      return acc
    }, {})

    return Object.values(grouped).sort((a, b) => b.value - a.value)
  }, [products])

  const stockChartData = useMemo(() => {
    return [...products]
      .sort((a, b) => b.stock - a.stock)
      .slice(0, 6)
  }, [products])

  const maxCategoryValue = Math.max(...categoryData.map((item) => item.value), 1)
  const maxStockValue = Math.max(...stockChartData.map((item) => item.stock), 1)

  if (isLoading) return (
  <main className="inventory-dashboard">
    <p className="loading-state">Cargando productos desde la API...</p>
  </main>
)

if (error) return (
  <main className="inventory-dashboard">
    <p className="error-state">{error}</p>
  </main>
)
  
  return (
    <main className="inventory-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="subtitle">Gestión de inventario</p>
          <h1>Sistema para empresa de tecnología</h1>
        </div>

        <div className="dashboard-toggle" role="tablist" aria-label="Alternar vistas del sistema">
          <button
            type="button"
            className={activeView === 'home' ? 'toggle-pill active' : 'toggle-pill'}
            onClick={() => setActiveView('home')}
          >
            Entrada principal
          </button>
          <button
            type="button"
            className={activeView === 'dashboard' ? 'toggle-pill active' : 'toggle-pill'}
            onClick={() => setActiveView('dashboard')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={activeView === 'analytics' ? 'toggle-pill active' : 'toggle-pill'}
            onClick={() => setActiveView('analytics')}
          >
            Gráficos
          </button>
        </div>
      </header>

      {activeView === 'home' ? (
        <section className="home-view">
          <div className="hero-panel">
            <div>
              <p className="hero-eyebrow">Inicio</p>
              <h2>Tu inventario, visible desde una vista de bienvenida</h2>
              <p>
                Alterna entre la entrada principal y el panel de operaciones para revisar
                el estado actual de tus productos y gestionar los movimientos en tiempo real.
              </p>
              <div className="hero-actions">
                <button type="button" className="primary-action" onClick={() => setActiveView('dashboard')}>
                  Abrir dashboard
                </button>
              </div>
            </div>

            <div className="hero-metrics">
              <div className="mini-stat">
                <strong>{summary.totalCount}</strong>
                <span>Unidades activas</span>
              </div>
              <div className="mini-stat">
                <strong>{summary.lowStockCount}</strong>
                <span>Productos con poco stock</span>
              </div>
              <div className="mini-stat">
                <strong>${summary.totalValue.toLocaleString()}</strong>
                <span>Valor total del inventario</span>
              </div>
            </div>
          </div>

          <div className="home-grid">
            <article className="home-card">
              <div className="card-header">
                <h3>Productos recientes</h3>
                <button type="button" onClick={() => setActiveView('dashboard')}>
                  Ver todos
                </button>
              </div>
              {recentProducts.length > 0 ? (
                <ul className="preview-list">
                  {recentProducts.map((product) => (
                    <li key={product.id}>
                      <span>{product.name}</span>
                      <small>{product.stock} en stock</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">Aún no hay productos registrados.</p>
              )}
            </article>

            <article className="home-card">
              <div className="card-header">
                <h3>Alertas rápidas</h3>
              </div>
              {lowStockProducts.length > 0 ? (
                <ul className="preview-list alert-list">
                  {lowStockProducts.map((product) => (
                    <li key={product.id}>
                      <span>{product.name}</span>
                      <small>Stock bajo: {product.stock}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">No hay alertas por el momento.</p>
              )}
            </article>
          </div>
        </section>
      ) : activeView === 'dashboard' ? (
        <>
          <div className="dashboard-stack">
            <InventoryForm onAdd={addProduct} />
            <InventoryTable
              products={products}
              onAdjustStock={(id, delta) => updateStock(id, delta)}
              onUpdate={updateProduct}
              onRemove={removeProduct}
            />
          </div>
        </>
      ) : (

        <section className="analytics-view">
          <div className="hero-panel analytics-hero">
            <div>
              <p className="hero-eyebrow">Análisis</p>
              <h2>Indicadores claros del estado del inventario</h2>
              <p>
                Estos gráficos se alimentan directamente de los productos visibles en el dashboard,
                por lo que reflejan cambios reales al registrar, editar o mover stock.
              </p>
            </div>

            <div className="hero-metrics">
              <div className="mini-stat">
                <strong>{summary.lowStockCount}</strong>
                <span>Productos en alerta</span>
              </div>
              <div className="mini-stat">
                <strong>${summary.totalValue.toLocaleString()}</strong>
                <span>Valor total</span>
              </div>
            </div>
          </div>

          <InventoryStats summary={summary} products={products}/>

          <div className="analytics-grid">
            <article className="home-card chart-card">
              <div className="card-header">
                <h3>Valor por categoría</h3>
              </div>
              <div className="chart-list">
                {categoryData.map((item) => (
                  <div className="chart-row" key={item.name}>
                    <div className="chart-meta">
                      <span>{item.name}</span>
                      <small>{item.count} productos</small>
                    </div>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill"
                        style={{ width: `${(item.value / maxCategoryValue) * 100}%` }}
                      />
                    </div>
                    <strong>${item.value.toLocaleString()}</strong>
                  </div>
                ))}
              </div>
            </article>

            <article className="home-card chart-card">
              <div className="card-header">
                <h3>Stock destacado</h3>
              </div>
              <div className="chart-list">
                {stockChartData.map((product) => (
                  <div className="chart-row" key={product.id}>
                    <div className="chart-meta">
                      <span>{product.name}</span>
                      <small>{product.category}</small>
                    </div>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill secondary"
                        style={{ width: `${(product.stock / maxStockValue) * 100}%` }}
                      />
                    </div>
                    <strong>{product.stock}</strong>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
      )}
    </main>
  )
}
